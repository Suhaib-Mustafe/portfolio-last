import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'

export default function MediaUploader({
  accept = 'image/jpeg,image/png,image/webp',
  label = 'Select a file',
  kind = 'project',
  ownerId,
  gallery = false,
  multiple = false,
  onUploaded,
}) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [feedback, setFeedback] = useState('')

  const uploadFiles = async (files) => {
    if (uploading) return
    setFeedback('')
    const selected = [...files]
    if (!multiple) selected.splice(1)
    if (!selected.length) return
    setUploading(true)
    const results = []
    for (const file of selected) {
      const allowed = accept.includes('pdf')
        ? file.type === 'application/pdf'
        : ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      if (!allowed) {
        setFeedback('Unsupported file type.')
        continue
      }
      if (file.size > 5 * 1024 * 1024) {
        setFeedback('The file must be 5 MB or smaller.')
        continue
      }
      const form = new FormData()
      form.append('file', file)
      form.append('kind', kind)
      if (ownerId) form.append('ownerId', ownerId)
      if (gallery) form.append('gallery', 'true')
      try {
        const { adminRequest } = await import('../services/adminApi.js')
        const response = await adminRequest('/api/admin/media', { method: 'POST', body: form })
        results.push(response.data)
      } catch (error) {
        setFeedback(error.message)
      }
    }
    setUploading(false)
    if (results.length) onUploaded?.(results)
  }

  return (
    <div>
      <button
        type="button"
        className={`admin-upload ${dragging ? 'dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          uploadFiles(event.dataTransfer.files)
        }}
      >
        <Upload size={18} /><span>{uploading ? 'Uploading...' : label}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(event) => uploadFiles(event.target.files)}
      />
      {feedback && <div className="admin-alert" role="status">{feedback}</div>}
    </div>
  )
}
