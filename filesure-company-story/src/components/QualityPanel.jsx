import {AlertTriangle,Info,ShieldAlert,CheckCircle2} from 'lucide-react'
const icons={critical:ShieldAlert,warning:AlertTriangle,info:Info}
export default function QualityPanel({warnings}) {
  return <section className="panel quality-panel" id="data-quality">
    <div className="section-heading"><div><div className="eyebrow">READ THE FINE PRINT</div><h2>Data quality &amp; things to check</h2><p>Issues detected in the supplied filing set, with the treatment applied.</p></div><span className="issue-count">{warnings.length} {warnings.length===1?'finding':'findings'}</span></div>
    {warnings.length ? <div className="issue-list">{warnings.map(w=>{const Icon=icons[w.severity]||Info;return <article className={`issue-card ${w.severity}`} key={w.id}>
      <div className="issue-icon"><Icon size={18}/></div><div className="issue-body"><div className="issue-top"><h3>{w.title}</h3><span className={`severity ${w.severity}`}>{w.severity}</span></div><p>{w.detail}</p><div className="treatment"><CheckCircle2 size={15}/><span><b>How it was handled:</b> {w.action}</span></div></div>
    </article>})}</div> : <div className="empty-state"><CheckCircle2/><b>No data quality issues detected</b><span>That does not guarantee the source records are complete or correct.</span></div>}
  </section>
}
