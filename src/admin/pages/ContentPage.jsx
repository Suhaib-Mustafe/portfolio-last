import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { adminRequest } from '../services/adminApi.js'
import MediaUploader from '../components/MediaUploader.jsx'
import ProjectGalleryManager from '../components/ProjectGalleryManager.jsx'

const fieldSets = {
  projects: ['title', 'slug', 'category', 'shortDescription', 'description', 'problem', 'solution', 'challenges', 'results', 'role', 'technologies', 'githubUrl', 'liveUrl', 'visualType', 'displayOrder', 'published', 'featured'],
  skills: ['name', 'category', 'icon', 'description', 'proficiencyLevel', 'displayOrder', 'published'],
  services: ['title', 'slug', 'description', 'detailedDescription', 'icon', 'visualType', 'features', 'contactCta', 'displayOrder', 'published'],
  education: ['institution', 'qualification', 'degreeOrDiploma', 'description', 'startDate', 'endDate', 'status', 'displayOrder', 'published'],
  experience: ['company', 'position', 'employmentType', 'description', 'responsibilities', 'achievements', 'technologies', 'startDate', 'endDate', 'location', 'current', 'published'],
  certificates: ['title', 'issuer', 'issueDate', 'expirationDate', 'credentialId', 'verificationUrl', 'status', 'published', 'displayOrder'],
}

export default function ContentPage({ kind, title }) {
  const [items, setItems] = useState([])
  const [editing, setEditing] = useState(null)
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    adminRequest(`/api/admin/${kind}?search=${encodeURIComponent(search)}`).then((response) => setItems(response.data.items)).catch((error) => setFeedback(error.message)).finally(() => setLoading(false))
  }
  useEffect(() => {
    adminRequest(`/api/admin/${kind}?search=${encodeURIComponent(search)}`)
      .then((response) => setItems(response.data.items))
      .catch((error) => setFeedback(error.message))
      .finally(() => setLoading(false))
  }, [kind, search])

  const openNew = () => setEditing({ _id: null, published: false, displayOrder: 0 })
  const save = async (event) => {
    event.preventDefault()
    setFeedback('')
    const payload = { ...editing }
    delete payload._id
    delete payload.createdAt
    delete payload.updatedAt
    for (const key of ['technologies', 'responsibilities', 'features', 'contributions']) {
      if (typeof payload[key] === 'string') payload[key] = payload[key].split(',').map((value) => value.trim()).filter(Boolean)
    }
    try {
      if (editing._id) await adminRequest(`/api/admin/${kind}/${editing._id}`, { method: 'PATCH', body: JSON.stringify(payload) })
      else {
        const created = await adminRequest(`/api/admin/${kind}`, { method: 'POST', body: JSON.stringify(payload) })
        setEditing(created.data)
        setFeedback('Draft created. Add media, then publish when ready.')
        load()
        return
      }
      setEditing(null)
      setFeedback('Changes saved.')
      load()
    } catch (error) {
      setFeedback(error.data?.message || error.message)
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete this ${title.toLowerCase().replace(/s$/, '')}?`)) return
    try {
      await adminRequest(`/api/admin/${kind}/${item._id}`, { method: 'DELETE' })
      setFeedback('Record deleted.')
      load()
    } catch (error) {
      setFeedback(error.message)
    }
  }

  const updateField = (key, value) => setEditing((current) => ({ ...current, [key]: value }))

  return (
    <div className="admin-page">
      <div className="admin-page-head"><div><p>Portfolio</p><h1>{title}</h1></div><button className="admin-primary" type="button" onClick={openNew}><Plus size={16} /> Add {title.replace(/s$/, '')}</button></div>
      {feedback && <div className="admin-alert" role="status">{feedback}</div>}
      <div className="admin-table-tools"><input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && load()} placeholder={`Search ${title.toLower}`} aria-label={`Search ${title}`} /><button type="button" onClick={load}>Search</button></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name / title</th><th>Status</th><th>Order</th><th>Actions</th></tr></thead><tbody>
        {loading ? <tr><td colSpan={4}>Loading...</td></tr> : items.length ? items.map((item) => (
          <tr key={item._id}>
            <td>{item.title || item.name || item.institution || item.company || item.issuer || item.qualification}</td>
            <td><span className={`admin-status ${item.published ? 'published' : 'draft'}`}>{item.published ? 'Published' : 'Draft'}</span></td>
            <td>{item.displayOrder ?? '-'}</td>
            <td><button type="button" onClick={() => setEditing(item)} aria-label="Edit"><Pencil size={16} /></button><button type="button" onClick={() => remove(item)} aria-label="Delete"><Trash2 size={16} /></button></td>
          </tr>
        )) : <tr><td colSpan={4}>No records found.</td></tr>}
      </tbody></table></div>
      {editing && (
        <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setEditing(null)}>
          <form className="admin-editor" onSubmit={save}>
            <div className="admin-panel-head"><h2>{editing._id ? 'Edit' : 'Create'} {title.replace(/s$/, '')}</h2><button type="button" onClick={() => setEditing(null)}>Close</button></div>
            <div className="admin-form-grid">
              {fieldSets[kind].map((field) => {
                const booleanField = ['published', 'featured', 'current'].includes(field)
                if (booleanField) return <label className="admin-checkbox" key={field}><input type="checkbox" checked={Boolean(editing[field])} onChange={(event) => updateField(field, event.target.checked)} /> {field}</label>
                const dateField = field.toLowerCase().includes('date')
                const value = editing[field] ?? ''
                const normalizedValue = dateField && value ? new Date(value).toISOString().slice(0, 10) : (Array.isArray(value) ? value.join(', ') : value)
                return <label key={field}>{field}<input type={dateField ? 'date' : field === 'displayOrder' ? 'number' : 'text'} value={normalizedValue} onChange={(event) => updateField(field, field === 'displayOrder' ? Number(event.target.value) : event.target.value)} /></label>
              })}
            </div>
            {kind === 'projects' && editing._id && (
              <div className="admin-media-section">
                <div className="admin-panel-head"><h3>Cover image</h3></div>
                {editing.coverImage && <img className="admin-media-preview" src={editing.coverImage} alt="Current project cover" />}
                <MediaUploader
                  kind="project"
                  ownerId={editing._id}
                  label="Upload or replace cover"
                  onUploaded={(uploads) => {
                    const uploaded = uploads[0]
                    if (uploaded?.url) updateField('coverImage', uploaded.url)
                  }}
                />
                {editing.coverImage && (
                  <button type="button" className="admin-danger" onClick={() => {
                    if (!window.confirm('Remove the project cover image?')) return
                    updateField('coverImage', null)
                  }}>Remove cover</button>
                )}
                <ProjectGalleryManager
                  project={editing}
                  onChange={(gallery) => updateField('screenshots', gallery)}
                />
              </div>
            )}
            {kind === 'certificates' && editing._id && (
              <div className="admin-media-section">
                <div className="admin-panel-head"><h3>Certificate file</h3></div>
                {editing.certificateImage && <img className="admin-media-preview" src={editing.certificateImage} alt="Current certificate" />}
                <MediaUploader
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  kind="certificate"
                  ownerId={editing._id}
                  label="Upload or replace certificate"
                  onUploaded={() => setFeedback('Certificate file uploaded.')}
                />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const preview = await adminRequest(`/api/admin/media/certificates/${editing._id}/preview`)
                      if (preview.data.previewUrl) window.open(preview.data.previewUrl, '_blank', 'noopener,noreferrer')
                    } catch (error) {
                      setFeedback(error.message)
                    }
                  }}
                >
                  Preview existing certificate
                </button>
                <button
                  type="button"
                  className="admin-danger"
                  onClick={async () => {
                    if (!window.confirm('Remove the certificate file?')) return
                    try {
                      await adminRequest(`/api/admin/media/certificates/${editing._id}`, { method: 'DELETE' })
                      setFeedback('Certificate file removed.')
                    } catch (error) {
                      setFeedback(error.message)
                    }
                  }}
                >
                  Remove certificate file
                </button>
              </div>
            )}
            <div className="admin-editor-actions"><button type="button" onClick={() => setEditing(null)}>Cancel</button><button className="admin-primary" type="submit">Save Changes</button></div>
          </form>
        </div>
      )}
    </div>
  )
}
