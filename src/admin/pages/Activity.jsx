import { useEffect, useState } from 'react'
import { adminRequest } from '../services/adminApi.js'

export default function Activity() {
  const [items, setItems] = useState([])
  const [action, setAction] = useState('')
  const load = () => {
    const params = action ? `?action=${encodeURIComponent(action)}` : ''
    adminRequest(`/api/admin/activity${params}`).then((response) => setItems(response.data.items)).catch(() => setItems([]))
  }
  useEffect(load, [action])
  return (
    <div className="admin-page"><div className="admin-page-head"><div><p>System</p><h1>Activity Log</h1></div><select value={action} onChange={(event) => setAction(event.target.value)}><option value="">All actions</option><option value="login">Login</option><option value="password_change">Password change</option><option value="message_reply">Message reply</option><option value="project_create">Project creation</option></select></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Action</th><th>Resource</th><th>Outcome</th><th>Time</th></tr></thead><tbody>{items.length ? items.map((item) => <tr key={item._id}><td>{item.action.replaceAll('_', ' ')}</td><td>{item.resourceType || '-'}</td><td>{item.outcome}</td><td>{new Date(item.createdAt).toLocaleString('en-US', { timeZone: 'Africa/Mogadishu' })}</td></tr>) : <tr><td colSpan={4}>No activity found.</td></tr>}</tbody></table></div>
    </div>
  )
}
