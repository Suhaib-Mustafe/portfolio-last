import { useEffect, useState } from 'react'
import { Star, Archive, Mail, Send } from 'lucide-react'
import { adminRequest } from '../services/adminApi.js'

export default function Messages() {
  const [items, setItems] = useState([])
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [reply, setReply] = useState({ subject: '', body: '' })
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const load = () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filter) params.set('filter', filter)
    if (search) params.set('search', search)
    adminRequest(`/api/admin/messages?${params}`).then((response) => setItems(response.data.items)).catch((error) => setFeedback(error.message)).finally(() => setLoading(false))
  }

  useEffect(() => {
    const params = new URLSearchParams()
    if (filter) params.set('filter', filter)
    if (search) params.set('search', search)
    adminRequest(`/api/admin/messages?${params}`)
      .then((response) => setItems(response.data.items))
      .catch((error) => setFeedback(error.message))
  }, [filter, search])

  const openMessage = async (item) => {
    try {
      const response = await adminRequest(`/api/admin/messages/${item._id}`)
      setSelected(response.data)
      setReply({ subject: `Re: ${response.data.inquiryType} — Suhaib.tech`, body: '' })
      load()
    } catch (error) {
      setFeedback(error.message)
    }
  }

  const updateSelected = async (updates) => {
    const response = await adminRequest(`/api/admin/messages/${selected._id}`, { method: 'PATCH', body: JSON.stringify(updates) })
    setSelected(response.data)
    load()
  }

  const archive = async () => {
    if (!window.confirm('Archive this message?')) return
    await adminRequest(`/api/admin/messages/${selected._id}`, { method: 'DELETE' })
    setSelected(null)
    load()
  }

  const sendReply = async (event) => {
    event.preventDefault()
    if (!window.confirm('Send this reply to the original sender?')) return
    if (sending) return
    setSending(true)
    setFeedback('')
    try {
      await adminRequest(`/api/admin/messages/${selected._id}/reply`, { method: 'POST', body: JSON.stringify(reply) })
      setFeedback('Reply sent.')
      setReply((value) => ({ ...value, body: '' }))
      load()
    } catch (error) {
      setFeedback(error.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head"><div><p>Communication</p><h1>Messages</h1></div></div>
      {feedback && <div className="admin-alert" role="status">{feedback}</div>}
      <div className="admin-inbox">
        <aside className="admin-inbox-list">
          <div className="admin-table-tools">
            <input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && load()} placeholder="Search messages" aria-label="Search messages" />
            <select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">Inbox</option><option value="unread">Unread</option><option value="read">Read</option><option value="starred">Starred</option><option value="replied">Replied</option><option value="archived">Archived</option></select>
          </div>
          {loading ? <div className="admin-empty">Loading...</div> : items.length ? items.map((item) => (
            <button type="button" className={`admin-message-list-row ${selected?._id === item._id ? 'active' : ''}`} key={item._id} onClick={() => openMessage(item)}>
              <strong>{item.name}</strong><span>{item.inquiryType}</span><small>{item.message.slice(0, 80)}</small>
            </button>
          )) : <div className="admin-empty">No messages found.</div>}
        </aside>
        <section className="admin-message-detail">
          {selected ? (
            <>
              <div className="admin-detail-actions">
                <button type="button" onClick={() => updateSelected({ isStarred: !selected.isStarred })} aria-label="Star message"><Star size={17} fill={selected.isStarred ? 'currentColor' : 'none'} /></button>
                <button type="button" onClick={() => updateSelected({ isRead: !selected.isRead })}><Mail size={17} /> {selected.isRead ? 'Mark unread' : 'Mark read'}</button>
                <button type="button" onClick={archive}><Archive size={17} /> Archive</button>
              </div>
              <h2>{selected.inquiryType}</h2>
              <dl className="admin-message-meta"><div><dt>From</dt><dd>{selected.name} &lt;{selected.email}&gt;</dd></div><div><dt>Received</dt><dd>{new Date(selected.createdAt).toLocaleString('en-US', { timeZone: 'Africa/Mogadishu' })} EAT</dd></div><div><dt>Notification</dt><dd>{selected.notificationStatus}</dd></div></dl>
              <p className="admin-message-body">{selected.message}</p>
              <form className="admin-reply-form" onSubmit={sendReply}>
                <label htmlFor="reply-subject">Subject</label><input id="reply-subject" value={reply.subject} onChange={(event) => setReply({ ...reply, subject: event.target.value })} maxLength={200} />
                <label htmlFor="reply-body">Reply</label><textarea id="reply-body" value={reply.body} onChange={(event) => setReply({ ...reply, body: event.target.value })} maxLength={10000} rows={7} />
                <button className="admin-primary" type="submit" disabled={!reply.body.trim() || sending}><Send size={16} /> {sending ? 'Sending...' : 'Send Reply'}</button>
              </form>
            </>
          ) : <div className="admin-empty">Select a message to read it.</div>}
        </section>
      </div>
    </div>
  )
}
