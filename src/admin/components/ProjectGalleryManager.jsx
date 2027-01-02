import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Trash2, Star, RefreshCw } from 'lucide-react'
import MediaUploader from './MediaUploader.jsx'
import { adminRequest } from '../services/adminApi.js'

export default function ProjectGalleryManager({ project, onChange }) {
  const [images, setImages] = useState(project?.screenshots || [])
  const replaceIndexRef = useRef(null)
  const replaceInputRef = useRef(null)


  const persist = async (next) => {
    setImages(next)
    if (!project?._id) return
    await adminRequest(`/api/admin/projects/${project._id}/gallery`, {
      method: 'PATCH',
      body: JSON.stringify({ gallery: next }),
    })
    onChange?.(next)
  }

  const move = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= images.length) return
    const next = [...images]
    ;[next[index], next[target]] = [next[target], next[index]]
    persist(next).catch(() => setImages(project?.screenshots || []))
  }

  const remove = async (index) => {
    if (!window.confirm('Remove this gallery image?')) return
    await persist(images.filter((_, itemIndex) => itemIndex !== index)).catch(() => setImages(project?.screenshots || []))
  }
  const replaceImage = async (event) => {
    const file = event.target.files?.[0]
    const index = replaceIndexRef.current
    if (!file || index === null) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      return
    }
    const form = new FormData()
    form.append('file', file)
    form.append('kind', 'project')
    form.append('ownerId', project._id)
    form.append('gallery', 'true')
    try {
      const response = await adminRequest('/api/admin/media', { method: 'POST', body: form })
      if (response.data.url) {
        const next = [...images]
        next[index] = response.data.url
        await persist(next)
      }
    } finally {
      replaceIndexRef.current = null
      event.target.value = ''
    }
  }

  return (
    <section className="admin-gallery">
      <div className="admin-panel-head"><h3>Project gallery</h3><span>{images.length} / 10 images</span></div>
      {project?._id ? (
        <MediaUploader
          kind="project"
          ownerId={project._id}
          gallery
          multiple
          label="Upload gallery images"
          onUploaded={(uploads) => {
            persist([...images, ...uploads.map((item) => item.url).filter(Boolean)].slice(0, 10))
              .catch(() => setImages(project?.screenshots || []))
          }}
        />
      ) : <div className="admin-empty">Save the project draft before uploading media.</div>}
      {images.length > 0 && (
        <div className="admin-gallery-grid">
          {images.map((url, index) => (
            <article className="admin-gallery-item" key={`${url}-${index}`}>
              <img src={url} alt={`Project gallery image ${index + 1}`} />
              <div>
                <button type="button" onClick={() => { replaceIndexRef.current = index; replaceInputRef.current?.click() }} aria-label="Replace image"><RefreshCw size={15} /></button>
                <button type="button" onClick={() => move(index, -1)} aria-label="Move image left" disabled={index === 0}><ArrowLeft size={15} /></button>
                <button type="button" onClick={() => move(index, 1)} aria-label="Move image right" disabled={index === images.length - 1}><ArrowRight size={15} /></button>
                {index === 0 && <span title="Cover image"><Star size={15} fill="currentColor" /></span>}
                <button type="button" onClick={() => remove(index)} aria-label="Remove image"><Trash2 size={15} /></button>
              </div>
            </article>
          ))}
        </div>
      )}
      <input ref={replaceInputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={replaceImage} />
    </section>
  )
}
