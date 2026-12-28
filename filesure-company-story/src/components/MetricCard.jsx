export default function MetricCard({label,value,sub,icon:Icon,tone='blue'}) {
  return <article className="metric-card">
    <div className={`metric-icon ${tone}`}><Icon size={19}/></div>
    <div className="metric-label">{label}</div>
    <div className="metric-value">{value}</div>
    <div className="metric-sub">{sub}</div>
  </article>
}
