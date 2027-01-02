import { useEffect, useState } from 'react'
import { adminRequest } from '../services/adminApi.js'

export default function Profile() {
  const [profile, setProfile] = useState({})
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    adminRequest('/api/admin/profile').then((response) => setProfile(response.data || {})).catch((error) => setFeedback(error.message))
  }, [])

  const save = async (event) => {
    event.preventDefault()
    try {
      const response = await adminRequest('/api/admin/profile', { method: 'PATCH', body: JSON.stringify(profile) })
      setProfile(response.data)
      setFeedback('Profile saved.')
    } catch (error) {
      setFeedback(error.message)
    }
  }
  const uploadImage = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const allowed = new Set(['image/jpeg', 'image/png', 'image/webp'])
    if (!allowed.has(file.type)) {
      setFeedback('Select a JPG, PNG, or WEBP image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback('The profile image must be 5 MB or smaller.')
      return
    }
    const form = new FormData()
    form.append('file', file)
    form.append('kind', 'profile')
    try {
      const result = await adminRequest('/api/admin/upload', { method: 'POST', body: form })
      setProfile((value) => ({ ...value, profileImage: result.data.url }))
      setFeedback('Profile image uploaded.')
    } catch (error) {
      setFeedback(error.message)
    }
  }
  const fields = ['fullName', 'displayName', 'professionalTitle', 'biography', 'detailedBiography', 'availabilityStatus', 'email', 'phone', 'location', 'profileImage', 'githubUrl', 'linkedinUrl', 'whatsappUrl', 'languages']

  return (
    <div className="admin-page"><div className="admin-page-head"><div><p>Personal</p><h1>Profile</h1></div></div>
      {feedback && <div className="admin-alert" role="status">{feedback}</div>}
      <form className="admin-panel admin-profile-form" onSubmit={save}>
        <label className="admin-upload">Profile image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadImage} /></label>
        {profile.profileImage && <button type="button" className="admin-danger" onClick={() => {
          if (!window.confirm('Remove the profile image?')) return
          setProfile((value) => ({ ...value, profileImage: null }))
          setFeedback('Profile image removed from the form. Save changes to apply.')
        }}>Remove profile image</button>}
        <div className="admin-form-grid">{fields.map((field) => <label key={field}>{field}<textarea rows={field === 'biography' ? 5 : 1} value={profile[field] || ''} onChange={(event) => setProfile({ ...profile, [field]: event.target.value })} /></label>)}</div>
        <div className="admin-editor-actions"><button type="button" onClick={() => window.location.reload()}>Cancel</button><button className="admin-primary" type="submit">Save Changes</button></div>
      </form>
    </div>
  )
}
