import { useState } from 'react'
import { adminRequest } from '../services/adminApi.js'
import { useAuth } from '../hooks/useAuth.js'

export default function Settings() {
  const { admin } = useAuth()
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })
  const [feedback, setFeedback] = useState('')
  const [sessions, setSessions] = useState([])

  const loadSessions = () => {
    adminRequest('/api/admin/settings/sessions').then((response) => setSessions(response.data)).catch((error) => setFeedback(error.message))
  }

  const changePassword = async (event) => {
    event.preventDefault()
    try {
      await adminRequest('/api/auth/change-password', { method: 'PATCH', body: JSON.stringify(passwords) })
      setFeedback('Password changed. Please sign in again.')
      setPasswords({ currentPassword: '', newPassword: '' })
    } catch (error) {
      setFeedback(error.message)
    }
  }

  const logoutAll = async () => {
    if (!window.confirm('Sign out all active devices?')) return
    await adminRequest('/api/auth/logout-all', { method: 'POST' })
    window.location.href = '/admin/login'
  }

  return (
    <div className="admin-page"><div className="admin-page-head"><div><p>System</p><h1>Settings</h1></div></div>
      {feedback && <div className="admin-alert" role="status">{feedback}</div>}
      <section className="admin-grid-two">
        <article className="admin-panel"><div className="admin-panel-head"><h2>Account</h2></div><dl className="admin-message-meta"><div><dt>Name</dt><dd>{admin?.name}</dd></div><div><dt>Email</dt><dd>{admin?.email}</dd></div></dl></article>
        <article className="admin-panel"><div className="admin-panel-head"><h2>Change password</h2></div><form className="admin-settings-form" onSubmit={changePassword}><label>Current password<input type="password" autoComplete="current-password" value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} /></label><label>New password<input type="password" autoComplete="new-password" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} /></label><button className="admin-primary" type="submit">Change Password</button></form></article>
      </section>
      <article className="admin-panel"><div className="admin-panel-head"><h2>Active sessions</h2><button type="button" onClick={loadSessions}>Refresh</button></div>{sessions.length ? sessions.map((session) => <div className="admin-activity-row" key={session.id}><strong>{session.revokedAt ? 'Revoked' : 'Active'}</strong><small>{session.userAgent || 'Unknown device'} — {new Date(session.createdAt).toLocaleString()}</small></div>) : <div className="admin-empty">Load active sessions to review devices.</div>}<button className="admin-danger" type="button" onClick={logoutAll}>Logout from all devices</button></article>
    </div>
  )
}
