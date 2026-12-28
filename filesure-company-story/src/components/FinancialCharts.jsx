import {ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, ReferenceLine} from 'recharts'
import {compactMoney} from '../utils/format'

function ChartTooltip({active,payload,label}) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><strong>FY {label}</strong>{payload.map(p=><div key={p.dataKey}>{p.name}: {compactMoney(p.value)}</div>)}</div>
}
export default function FinancialCharts({data}) {
  const chartData = data.map(x=>({year:x.year,revenue:x.revenue,profit:x.profit}))
  return <div className="charts-grid">
    <section className="panel chart-panel">
      <div className="panel-heading"><div><div className="eyebrow">TOP LINE</div><h2>Revenue over time</h2><p>Reported revenue, normalized to ₹ lakh</p></div><span className="chart-legend"><i className="legend-dot blue-dot"/> Revenue</span></div>
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{top:12,right:8,left:0,bottom:0}}>
            <defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4269e8" stopOpacity={0.22}/><stop offset="100%" stopColor="#4269e8" stopOpacity={0.01}/></linearGradient></defs>
            <CartesianGrid stroke="#edf0f5" vertical={false}/>
            <XAxis dataKey="year" tick={{fontSize:11,fill:'#818ba0'}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:11,fill:'#818ba0'}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}`}/>
            <Tooltip content={<ChartTooltip/>}/>
            <Area connectNulls={false} type="monotone" dataKey="revenue" name="Revenue" stroke="#4269e8" strokeWidth={2.5} fill="url(#revenueFill)" dot={{r:3,fill:'#4269e8',strokeWidth:0}} activeDot={{r:5}}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="chart-footnote">A gap means no accounts filing was present for that year.</div>
    </section>
    <section className="panel chart-panel">
      <div className="panel-heading"><div><div className="eyebrow">BOTTOM LINE</div><h2>Profit &amp; loss</h2><p>Profit after the reported expenses, ₹ lakh</p></div><span className="chart-legend"><i className="legend-dot green-dot"/> Profit</span></div>
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{top:12,right:8,left:0,bottom:0}}>
            <CartesianGrid stroke="#edf0f5" vertical={false}/>
            <XAxis dataKey="year" tick={{fontSize:11,fill:'#818ba0'}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:11,fill:'#818ba0'}} axisLine={false} tickLine={false}/>
            <ReferenceLine y={0} stroke="#9aa4b5"/>
            <Tooltip content={<ChartTooltip/>}/>
            <Bar dataKey="profit" name="Profit" radius={[5,5,0,0]} fill="#16a477"/>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="chart-footnote">Bars below zero indicate a reported loss.</div>
    </section>
  </div>
}
