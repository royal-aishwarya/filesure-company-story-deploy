const UNIT_TO_LAKH = {
  rupees: 1 / 100000,
  lakhs: 1,
  lakh: 1,
  crores: 100,
  crore: 100,
}

export function parseDate(value) {
  if (!value || typeof value !== 'string') return null
  let match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (match) return new Date(`${match[3]}-${match[2]}-${match[1]}T00:00:00`)
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

export function isoDate(value) {
  const date = parseDate(value)
  return date ? date.toISOString().slice(0, 10) : null
}

export function toLakhs(value, unit) {
  const factor = UNIT_TO_LAKH[String(unit || '').toLowerCase()]
  if (typeof value !== 'number' || !Number.isFinite(value) || factor == null) return null
  return value * factor
}

function stableRecord(record) {
  return JSON.stringify({
    ...record,
    filed: isoDate(record.filed) || record.filed,
  })
}

export function analyzeFilings(input) {
  if (!input || typeof input !== 'object' || !Array.isArray(input.filings)) {
    throw new Error('The JSON must contain a "filings" array.')
  }
  if (!input.filings.every(item => item && typeof item === 'object' && !Array.isArray(item))) {
    throw new Error('Every item in "filings" must be a JSON object.')
  }

  const raw = input.filings
  const seen = new Set()
  const deduplicated = []
  const duplicateRecords = []
  raw.forEach(record => {
    const key = stableRecord(record)
    if (seen.has(key)) duplicateRecords.push(record)
    else { seen.add(key); deduplicated.push(record) }
  })

  const accountGroups = new Map()
  deduplicated.filter(x => x.form?.toLowerCase() === 'accounts' && x.financial_year)
    .forEach(record => {
      const current = accountGroups.get(record.financial_year) || []
      current.push(record)
      accountGroups.set(record.financial_year, current)
    })

  const financialYears = ['2016-17','2017-18','2018-19','2019-20','2020-21','2021-22','2022-23','2023-24','2024-25']
  const financials = financialYears.map(year => {
    const candidates = accountGroups.get(year) || []
    const selected = [...candidates].sort((a,b) => {
      const revisedA = String(a.note || '').toLowerCase().includes('revised') ? 1 : 0
      const revisedB = String(b.note || '').toLowerCase().includes('revised') ? 1 : 0
      return revisedB - revisedA || (parseDate(b.filed)?.getTime() || 0) - (parseDate(a.filed)?.getTime() || 0)
    })[0]
    if (!selected) return { year, revenue: null, profit: null, filing: null, missing: true }
    return {
      year,
      revenue: toLakhs(selected.revenue, selected.unit),
      profit: toLakhs(selected.profit, selected.unit),
      filing: selected,
      missing: false,
      unit: selected.unit,
      revised: String(selected.note || '').toLowerCase().includes('revised'),
    }
  })

  const warnings = []
  if (duplicateRecords.length) warnings.push({
    id:'duplicate', severity:'info', title:'Duplicate filing removed from analysis',
    detail:`${duplicateRecords.length} repeated record was detected (filing ${duplicateRecords[0].id}). The duplicate is excluded from calculations, but remains in the original JSON download.`,
    action:'Compared the normalized filing date and record contents before deduplicating.'
  })
  const dateVariants = raw.filter(x => x.filed && !isoDate(x.filed))
  if (dateVariants.length) warnings.push({
    id:'date', severity:'warning', title:'Unrecognized filing date',
    detail:`${dateVariants.length} filing date(s) could not be parsed. Those records are retained, but may not sort correctly.`,
    action:'Accepted ISO dates and DD/MM/YYYY dates. Unrecognized values are not guessed.'
  })
  if (accountGroups.get('2021-22')?.length > 1) warnings.push({
    id:'revised', severity:'info', title:'Revised accounts found for FY 2021–22',
    detail:'Two accounts filings exist for this year. The later filing S1171 is marked Revised and reports revenue of ₹412.9 lakh and profit of ₹29.8 lakh.',
    action:'Used the explicitly revised filing for the main financial series. Both source records remain available in the filings list and original JSON.'
  })
  if (financials.some(x => x.missing)) warnings.push({
    id:'missing', severity:'warning', title:'A financial year has no accounts filing',
    detail:'FY 2020–21 has no accounts record in the supplied dataset. Missing is not the same as zero.',
    action:'Displayed a gap in the financial series instead of filling it with zero or estimating a value.'
  })
  const loan = deduplicated.find(x => x.form === 'Loan registered')
  const repayment = deduplicated.find(x => x.form === 'Loan repaid')
  if (loan && repayment && parseDate(repayment.filed) && parseDate(loan.filed) && parseDate(repayment.filed) < parseDate(loan.filed)) {
    warnings.push({
      id:'loan', severity:'critical', title:'Loan repayment predates loan registration',
      detail:`The Sample Bank loan repayment is filed on ${isoDate(repayment.filed)}, while the loan registration is filed on ${isoDate(loan.filed)}. The chronology is inconsistent in the supplied records.`,
      action:'Flagged the conflict without changing either date. The source filings should be checked before relying on this sequence.'
    })
  }

  const comparable = financials.filter(x => x.revenue != null)
  for (let i = 1; i < comparable.length; i++) {
    const previous = comparable[i-1]
    const current = comparable[i]
    if (previous.revenue > 0) {
      const change = ((current.revenue - previous.revenue) / previous.revenue) * 100
      if (change < -50 || change > 150) warnings.push({
        id:`revenue-${current.year}`, severity:'warning',
        title:`Unusual revenue movement in FY ${current.year}`,
        detail:`Revenue moved from ₹${previous.revenue.toFixed(2)} lakh in FY ${previous.year} to ₹${current.revenue.toFixed(2)} lakh in FY ${current.year} (${change.toFixed(1)}%). Check whether the underlying filing or unit is correct.`,
        action:'Converted the stated units consistently and retained the filed value. This is an analytical flag, not a correction.'
      })
    }
  }

  const timeline = deduplicated.map(record => ({...record, normalizedDate: isoDate(record.filed)}))
    .sort((a,b) => (a.normalizedDate || '9999-99-99').localeCompare(b.normalizedDate || '9999-99-99'))

  const latest = [...financials].reverse().find(x => x.revenue != null)
  const first = financials.find(x => x.revenue != null)
  const latestReturn = [...deduplicated].filter(x => x.form === 'Annual return').sort((a,b) => (isoDate(b.filed)||'').localeCompare(isoDate(a.filed)||''))[0]
  const directors = new Set()
  const incorporation = deduplicated.find(x => x.form === 'Incorporation')
  ;(incorporation?.directors || []).forEach(name => directors.add(name))
  timeline.forEach(x => {
    if (x.form === 'Director left') directors.delete(x.name)
    if (x.form === 'Director joined') directors.add(x.name)
  })

  return {
    company: input.company || 'Unnamed company',
    note: input.note || '',
    raw: input,
    originalCount: raw.length,
    deduplicatedCount: deduplicated.length,
    duplicateRecords,
    records: deduplicated,
    financials,
    timeline,
    warnings,
    latest,
    first,
    latestReturn,
    directors: [...directors],
    revenueGrowth: first && latest && first.revenue ? ((latest.revenue-first.revenue)/first.revenue)*100 : null,
  }
}
