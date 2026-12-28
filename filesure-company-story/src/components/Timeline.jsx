import {Building2,Users,Wallet,Landmark,FileText,UserRoundPlus,UserRoundMinus} from 'lucide-react'
import {formatDate} from '../utils/format'
const iconFor=form=>form==='Incorporation'?Building2:form==='Director joined'?UserRoundPlus:form==='Director left'?UserRoundMinus:form==='Share allotment'?Wallet:form.toLowerCase().includes('loan')?Landmark:form==='Annual return'?Users:FileText
const description=record=>{
  switch(record.form){
    case 'Incorporation': return `Company incorporated with ${record.directors?.join(' and ') || 'founding directors'}. Initial capital: ₹${(record.capital_inr||0).toLocaleString('en-IN')}.`
    case 'Accounts': return `Accounts filed for FY ${record.financial_year}${record.note?` (${record.note})`:''}.`
    case 'Annual return': return `Annual return filed; reported ${record.shareholders} shareholders.`
    case 'Share allotment': return `${record.shares?.toLocaleString('en-IN')} shares allotted; ₹${(record.raised_inr||0).toLocaleString('en-IN')} raised.`
    case 'Loan registered': return `Loan of ₹${(record.amount_inr||0).toLocaleString('en-IN')} registered with ${record.lender||'a lender'}.`
    case 'Loan repaid': return `Repayment of ₹${(record.amount_inr||0).toLocaleString('en-IN')} recorded for ${record.lender||'the lender'}.`
    case 'Director left': return `${record.name} ceased to be a director.`
    case 'Director joined': return `${record.name} joined the board.`
    default:return 'Company filing recorded.'
  }
}
export default function Timeline({items}) {
  return <section className="panel timeline-panel" id="timeline">
    <div className="section-heading"><div><div className="eyebrow">THE COMPANY STORY</div><h2>Milestones, year by year</h2><p>A chronological view of the events recorded in the supplied filings.</p></div><span className="issue-count">{items.length} events</span></div>
    <div className="timeline">{items.map((item,index)=>{const Icon=iconFor(item.form);return <article className="timeline-item" key={`${item.id}-${index}`}>
      <div className="timeline-marker"><Icon size={16}/></div><div className="timeline-content"><div className="timeline-meta"><span>{formatDate(item.normalizedDate)}</span><span className="filing-id">{item.id}</span></div><h3>{item.form}{item.financial_year?` · FY ${item.financial_year}`:''}</h3><p>{description(item)}</p></div>
    </article>})}</div>
  </section>
}
