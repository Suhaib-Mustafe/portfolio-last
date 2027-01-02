import { useEffect, useState } from 'react'
import { Eye, EyeOff, LockKeyhole, ArrowLeft } from 'lucide-react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export default function Login() {
  const { admin, setAdmin } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    if (admin) navigate('/admin', { replace: true })
  }, [admin, navigate])

  const submit = async (event) => {
    event.preventDefault()
    setStatus('loading')
    setError('')
    try {
      const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')
      const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to sign in.')
      setAdmin(data.data)
      navigate('/admin', { replace: true })
    } catch (detail) {
      setStatus('error')
      setError(detail.message)
    }
  }

  return (
    <main className="admin-login">
      <section className="admin-login-card" aria-labelledby="login-heading">
        <div className="admin-brand-mark">SM</div>
        <h1 id="login-heading">Welcome back, Suhaib.</h1>
        <p>Sign in to manage your portfolio.</p>
        <form onSubmit={submit}>
          <label htmlFor="admin-email">Email</label>
          <input id="admin-email" type="email" autoComplete="username" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} required />
          <label htmlFor="admin-password">Password</label>
          <div className="password-field">
            <input id="admin-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} required />
            <button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {error && <div className="admin-alert error" role="alert">{error}</div>}
          <button className="admin-primary" type="submit" disabled={status === 'loading'}>
            <LockKeyhole size={17} /> {status === 'loading' ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to Portfolio</Link>
      </section>
    </main>
  )
}
