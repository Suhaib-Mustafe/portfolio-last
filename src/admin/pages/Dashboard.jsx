import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderKanban, Mail, BrainCircuit, Award, Eye, Users, BriefcaseBusiness } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { adminRequest } from '../services/adminApi.js'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    adminRequest('/api/admin/dashboard').then((response) => setData(response.data)).catch((detail) => setError(detail.message))
  }, [])

  if (error) return <div className="admin-alert error">{error}</div>
  if (!data) return <div className="admin-skeleton">Loading dashboard...</div>

  const stats = data.statistics
  const cards = [
    ['Total projects', stats.totalProjects, FolderKanban],
    ['Published projects', stats.publishedProjects, FolderKanban],
    ['Draft projects', stats.draftProjects, FolderKanban],
    ['Messages', stats.totalMessages, Mail],
    ['Unread messages', stats.unreadMessages, Mail],
    ['Skills', stats.totalSkills, BrainCircuit],
    ['Certificates', stats.totalCertificates, Award],
    ['Services', stats.totalServices, BriefcaseBusiness],
    ['Page views', stats.totalPageViews, Eye],
    ['Unique visitors', stats.estimatedUniqueVisitors, Users],
  ]

  return (
    <div className="admin-page">
      <div className="admin-page-head"><div><p>Overview</p><h1>Welcome back, Suhaib</h1></div></div>
      <section className="admin-stat-grid">
        {cards.map(([label, value, Icon]) => (
          <article className="admin-stat-card" key={label}><div><span>{label}</span><strong>{value}</strong></div><Icon size={20} /></article>
        ))}
      </section>
      <section className="admin-grid-two">
        <article className="admin-panel">
          <div className="admin-panel-head"><h2>Monthly inquiries</h2></div>
          {data.monthlyInquiryTrends.length ? (
            <div className="admin-chart"><ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthlyInquiryTrends.map((item) => ({ date: item._id.slice(5), count: item.count }))}>
                <XAxis dataKey="date" /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="count" stroke="#72E1C1" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer></div>
          ) : <div className="admin-empty">No inquiries this month.</div>}
        </article>
        <article className="admin-panel">
          <div className="admin-panel-head"><h2>Quick actions</h2></div>
          <div className="admin-action-grid">
            <Link to="/admin/projects">Add Project</Link>
            <Link to="/admin/resume">Upload CV</Link>
            <Link to="/admin/certificates">Add Certificate</Link>
            <Link to="/admin/messages">View Messages</Link>
            <Link to="/admin/profile">Edit Profile</Link>
            <a href="/" target="_blank" rel="noreferrer">View Portfolio</a>
          </div>
        </article>
      </section>
      <section className="admin-grid-two">
        <article className="admin-panel">
          <div className="admin-panel-head"><h2>Recent messages</h2><Link to="/admin/messages">View all</Link></div>
          {data.recentMessages.length ? data.recentMessages.map((item) => (
            <Link className="admin-message-row" to="/admin/messages" key={item._id}>
              <span><strong>{item.name}</strong><small>{item.inquiryType}</small></span>
              <small>{new Date(item.createdAt).toLocaleDateString('en-US', { timeZone: 'Africa/Mogadishu' })}</small>
            </Link>
          )) : <div className="admin-empty">No messages yet.</div>}
        </article>
        <article className="admin-panel">
          <div className="admin-panel-head"><h2>Recent activity</h2><Link to="/admin/activity">View all</Link></div>
          {data.recentActivity.length ? data.recentActivity.map((item) => (
            <div className="admin-activity-row" key={item._id}><strong>{item.action.replaceAll('_', ' ')}</strong><small>{new Date(item.createdAt).toLocaleString('en-US', { timeZone: 'Africa/Mogadishu' })}</small></div>
          )) : <div className="admin-empty">No administrative activity yet.</div>}
        </article>
      </section>
    </div>
  )
}
