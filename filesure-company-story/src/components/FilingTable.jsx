import {useMemo,useState} from 'react'
import {Search,Download,FileJson} from 'lucide-react'
import {formatDate} from '../utils/format'
export default function FilingTable({records,onDownload}) {
  const [query,setQuery]=useState('')
  const filtered=useMemo(()=>records.filter(r=>[r.id,r.form,r.financial_year,r.name,r.lender].filter(Boolean).join(' ').toLowerCase().includes(query.toLowerCase())),[records,query])
  return <section className="panel filings-panel" id="filings">
    <div className="section-heading"><div><div className="eyebrow">SOURCE RECORDS</div><h2>Filing register</h2><p>Search the unique filing records used in the analysis.</p></div><button className="button secondary small" onClick={onDownload}><Download size={15}/> Download original JSON</button></div>
    <div className="table-toolbar"><label className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search form, filing ID, year…"/></label><span>{filtered.length} of {records.length} records</span></div>
    <div className="table-scroll"><table><thead><tr><th>Filing ID</th><th>Form</th><th>Filed on</th><th>Financial year</th><th>Details</th></tr></thead><tbody>
      {filtered.map((r,i)=><tr key={`${r.id}-${i}`}><td><span className="id-chip">{r.id}</span></td><td>{r.form}</td><td>{formatDate(r.normalizedDate)}</td><td>{r.financial_year||'—'}</td><td>{r.note||r.name||r.lender||(r.shareholders!=null?`${r.shareholders} shareholders`:r.revenue!=null?`${r.revenue} ${r.unit}`:'—')}</td></tr>)}
      {!filtered.length&&<tr><td colSpan="5" className="no-results">No filings match “{query}”. Try another search.</td></tr>}
    </tbody></table></div>
    <div className="table-bottom"><FileJson size={15}/> Original download preserves the source data, including duplicate entries.</div>
  </section>
}
