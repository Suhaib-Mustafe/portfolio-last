import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { adminRequest } from '../services/adminApi.js'

export default function Analytics() {
  const [days, setDays] = useState(30)
  const [data, setData] = useState(null)
  useEffect(() => {
    adminRequest(`/api/admin/analytics?days=${days}`).then((response) => setData(response.data)).catch(() => setData(null))
  }, [days])

  return (
    <div className="admin-page">
      <div className="admin-page-head"><div><p>Analytics</p><h1>Portfolio traffic</h1></div><select value={days} onChange={(event) => setDays(Number(event.target.value))}><option value={1}>Today</option><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select></div>
      <section className="admin-panel">
        <div className="admin-panel-head"><h2>Events over time</h2></div>
        {data?.daily?.length ? <div className="admin-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.daily}><XAxis dataKey="_id" /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="count" stroke="#72E1C1" strokeWidth={2} /></LineChart></ResponsiveContainer></div> : <div className="admin-empty">No analytics events in this period.</div>}
      </section>
      <section className="admin-grid-two">
        <article className="admin-panel"><div className="admin-panel-head"><h2>Event totals</h2></div>{data?.byType?.length ? data.byType.map((item) => <div className="admin-activity-row" key={item._id}><strong>{item._id.replaceAll('_', ' ')}</strong><small>{item.count}</small></div>) : <div className="admin-empty">No event totals.</div>}</article>
        <article className="admin-panel"><div className="admin-panel-head"><h2>Most viewed projects</h2></div>{data?.projects?.length ? data.projects.map((item) => <div className="admin-activity-row" key={item._id}><strong>{item._id || 'Unknown project'}</strong><small>{item.count} views</small></div>) : <div className="admin-empty">No project views.</div>}</article>
      </section>
    </div>
  )
}
