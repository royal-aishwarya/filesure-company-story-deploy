import {useEffect,useMemo,useState} from 'react'
import {Activity,ArrowDownRight,ArrowUpRight,Building2,CalendarDays,CheckCircle2,ChevronRight,Download,FileUp,Menu,ShieldCheck,TrendingUp,Users,Wallet,X,AlertCircle,RefreshCw} from 'lucide-react'
import MetricCard from './components/MetricCard'
import FinancialCharts from './components/FinancialCharts'
import QualityPanel from './components/QualityPanel'
import Timeline from './components/Timeline'
import FilingTable from './components/FilingTable'
import {analyzeFilings} from './utils/normalizeData'
import {money} from './utils/format'

function App(){
  const [source,setSource]=useState(null)
  const [error,setError]=useState('')
  const [mobileOpen,setMobileOpen]=useState(false)
  const [loading,setLoading]=useState(true)
  const [uploadName,setUploadName]=useState('')
  useEffect(()=>{fetch('/filings.json').then(r=>{if(!r.ok)throw new Error('Could not load the sample filings file.');return r.json()}).then(data=>{setSource(data);setLoading(false)}).catch(e=>{setError(e.message);setLoading(false)})},[])
  const analysis=useMemo(()=>{if(!source)return null;try{return analyzeFilings(source)}catch(e){return {error:e.message}}},[source])
  const downloadOriginal=()=>{if(!source)return;const blob=new Blob([JSON.stringify(source,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='filings-original.json';a.click();URL.revokeObjectURL(url)}
  const handleUpload=async event=>{const file=event.target.files?.[0];if(!file)return;try{const text=await file.text();const parsed=JSON.parse(text);if(!parsed||!Array.isArray(parsed.filings))throw new Error('Expected a JSON object containing a filings array.');setSource(parsed);setError('');setUploadName(file.name)}catch(e){setError(`Could not use ${file.name}: ${e.message}`)}event.target.value=''}
  const reset=async()=>{setError('');setUploadName('');setLoading(true);try{const r=await fetch('/filings.json');if(!r.ok)throw new Error('Sample data could not be loaded.');setSource(await r.json())}catch(e){setError(e.message)}finally{setLoading(false)}}
  const nav=[['Overview','#overview'],['Financials','#financials'],['Company timeline','#timeline'],['Data quality','#data-quality'],['Filings','#filings']]
  if(loading)return <div className="full-state"><div className="loader"/><p>Preparing the company story…</p></div>
  if(!analysis&&!error)return <div className="full-state">Loading sample filings…</div>
  const data=analysis&&!analysis.error?analysis:null
  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#overview"><span className="brand-mark"><ShieldCheck size={20}/></span><span>filesure<span className="brand-dot">.</span></span><span className="brand-divider"/> <small>COMPANY INTELLIGENCE</small></a>
      <nav className="desktop-nav">{nav.map(([label,href])=><a key={href} href={href}>{label}</a>)}</nav>
      <div className="top-actions"><label className="button secondary upload-button"><FileUp size={16}/> Upload JSON<input type="file" accept=".json,application/json" onChange={handleUpload} hidden/></label><button className="icon-button mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen?<X/>:<Menu/>}</button></div>
    </header>
    {mobileOpen&&<nav className="mobile-nav">{nav.map(([label,href])=><a key={href} href={href} onClick={()=>setMobileOpen(false)}>{label}<ChevronRight size={15}/></a>)}</nav>}
    <main className="main-content">
      <div className="breadcrumb"><span>Companies</span><ChevronRight size={13}/><span className="current">Company story</span><span className="sample-tag">SAMPLE DATA</span></div>
      {error&&<div className="error-banner"><AlertCircle size={18}/><div><b>We couldn't load that data.</b><span>{error}</span></div><button onClick={()=>setError('')} aria-label="Dismiss error"><X size={16}/></button></div>}
      {!data?<div className="empty-state large"><AlertCircle size={30}/><h2>We couldn't read this filing set</h2><p>{analysis?.error||error||'Upload a valid JSON file containing a filings array.'}</p><button className="button primary" onClick={reset}><RefreshCw size={16}/> Restore sample data</button></div>:<>
        <section className="hero" id="overview"><div className="hero-copy"><div className="company-label"><span className="status-dot"/> PRIVATE LIMITED COMPANY <span className="sample-label">FICTIONAL DATASET</span></div><h1>{data.company}</h1><p className="hero-description">A clear view of the company’s filings, financial performance and key milestones.</p><div className="hero-meta"><span><Building2 size={15}/> Incorporated 11 Jul 2016</span><span><FileUp size={15}/> {data.originalCount} source filings</span><span><CalendarDays size={15}/> FY 2016–17 to FY 2024–25</span></div></div><div className="hero-actions"><button className="button primary" onClick={downloadOriginal}><Download size={16}/> Download filings JSON</button><div className="data-note"><ShieldCheck size={15}/> Source data preserved</div></div></section>
        {uploadName&&<div className="loaded-file"><CheckCircle2 size={15}/> Showing uploaded file: <b>{uploadName}</b><button onClick={reset}>Restore sample</button></div>}
        <section className="metric-grid">
          <MetricCard label="Latest reported revenue" value={money(data.latest?.revenue)} sub={`FY ${data.latest?.year||'—'} · normalized to ₹ lakh`} icon={TrendingUp} tone="blue"/>
          <MetricCard label="Latest reported profit" value={money(data.latest?.profit)} sub={`FY ${data.latest?.year||'—'} · ${data.latest?.profit<0?'reported loss':'reported profit'}`} icon={Activity} tone={data.latest?.profit<0?'red':'green'}/>
          <MetricCard label="Revenue change" value={data.revenueGrowth==null?'—':`${data.revenueGrowth>=0?'+':''}${data.revenueGrowth.toFixed(1)}%`} sub="First to latest available year" icon={data.revenueGrowth>=0?ArrowUpRight:ArrowDownRight} tone={data.revenueGrowth>=0?'green':'orange'}/>
          <MetricCard label="Current directors" value={data.directors.length} sub={data.directors.join(', ')||'No director data'} icon={Users} tone="purple"/>
          <MetricCard label="Data quality findings" value={data.warnings.length} sub={`${data.duplicateRecords.length} duplicate record(s) excluded`} icon={ShieldCheck} tone={data.warnings.some(x=>x.severity==='critical')?'red':'orange'}/>
        </section>
        <div className="quick-story panel"><div className="story-icon"><Activity size={19}/></div><div><b>The short version</b><p>Revenue grew from {money(data.first?.revenue)} in FY {data.first?.year} to {money(data.latest?.revenue)} in FY {data.latest?.year}. The supplied records also contain {data.warnings.length} data-quality finding(s), including issues that should be checked before relying on the figures.</p></div></div>
        <section id="financials" className="section-block"><div className="section-heading standalone"><div><div className="eyebrow">FINANCIAL PERFORMANCE</div><h2>Growth, with the context included</h2><p>Annual figures from accounts filings. All values are converted to ₹ lakh.</p></div></div><FinancialCharts data={data.financials}/></section>
        <QualityPanel warnings={data.warnings}/>
        <Timeline items={data.timeline}/>
        <FilingTable records={data.timeline} onDownload={downloadOriginal}/>
        <footer className="footer"><div className="footer-brand"><span className="brand-mark"><ShieldCheck size={17}/></span><b>filesure<span className="brand-dot">.</span></b></div><span>Company story demo · Built from the supplied fictional dataset</span><span>Figures are not real company records.</span></footer>
      </>}
    </main>
  </div>
}
export default App
