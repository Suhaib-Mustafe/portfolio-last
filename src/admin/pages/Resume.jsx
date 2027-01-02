import { useEffect, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { adminRequest } from '../services/adminApi.js'

export default function Resume() {
  const [profile, setProfile] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [uploading, setUploading] = useState(false)
  useEffect(() => {
    adminRequest('/api/admin/upload/resume')
      .then((response) => setProfile(response.data))
      .catch(() => setProfile(null))
  }, [])
  const remove = async () => {
    if (!window.confirm('Remove the current resume?')) return
    try {
      await adminRequest('/api/admin/upload/resume', { method: 'DELETE' })
      setProfile(null)
      setFeedback('Resume removed.')
    } catch (error) {
      setFeedback(error.message)
    }
  }

  const upload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.type !== 'application/pdf') {
      setFeedback('Select a PDF resume.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback('The resume must be 5 MB or smaller.')
      return
    }
    setUploading(true)
    setFeedback('')
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('kind', 'resume')
      await adminRequest('/api/admin/upload', { method: 'POST', body: form })
      const metadata = await adminRequest('/api/admin/upload/resume')
      setProfile(metadata.data)
      setFeedback('CV replaced successfully.')
    } catch (error) {
      setFeedback(error.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="admin-page"><div className="admin-page-head"><div><p>Personal</p><h1>Resume / CV</h1></div></div>
      {feedback && <div className="admin-alert" role="status">{feedback}</div>}
      <article className="admin-panel">
        <div className="admin-panel-head"><h2>Suhaib-Mustafe-CV.pdf</h2></div>
        {profile ? <div className="admin-resume-current"><p>{profile.filename || 'Suhaib-Mustafe-CV.pdf'}</p>{profile.uploadedAt && <small>Updated {new Date(profile.uploadedAt).toLocaleString()}</small>}{profile.size && <small>{(profile.size / 1024 / 1024).toFixed(2)} MB</small>}{profile.previewUrl && <a href={profile.previewUrl} target="_blank" rel="noreferrer"><Download size={16} /> Download CV</a>}<button type="button" className="admin-danger" onClick={remove}>Remove Resume</button></div> : <div className="admin-empty">No CV is published.</div>}
        <label className="admin-upload"><Upload size={18} /><span>{uploading ? 'Uploading...' : 'Replace PDF'}</span><input type="file" accept=".pdf,application/pdf" onChange={upload} disabled={uploading} /></label>
      </article>
    </div>
  )
}
