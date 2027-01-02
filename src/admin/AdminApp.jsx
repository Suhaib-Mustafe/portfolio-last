import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import './styles/admin.css'
import { useAuth } from './hooks/useAuth.js'

const Login = lazy(() => import('./pages/Login.jsx'))
const AdminLayout = lazy(() => import('./components/AdminLayout.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Messages = lazy(() => import('./pages/Messages.jsx'))
const ContentPage = lazy(() => import('./pages/ContentPage.jsx'))
const Analytics = lazy(() => import('./pages/Analytics.jsx'))
const Activity = lazy(() => import('./pages/Activity.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const Resume = lazy(() => import('./pages/Resume.jsx'))
const Settings = lazy(() => import('./pages/Settings.jsx'))

function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth()
  if (loading) return <div className="admin-loading">Loading dashboard...</div>
  if (!admin) return <Navigate to="/admin/login" replace />
  return children
}

export default function AdminApp() {
  return (
    <Suspense fallback={<div className="admin-loading">Loading...</div>}>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="messages" element={<Messages />} />
          <Route path="projects" element={<ContentPage kind="projects" title="Projects" />} />
          <Route path="skills" element={<ContentPage kind="skills" title="Skills" />} />
          <Route path="services" element={<ContentPage kind="services" title="Services" />} />
          <Route path="education" element={<ContentPage kind="education" title="Education" />} />
          <Route path="experience" element={<ContentPage kind="experience" title="Experience" />} />
          <Route path="certificates" element={<ContentPage kind="certificates" title="Certificates" />} />
          <Route path="profile" element={<Profile />} />
          <Route path="resume" element={<Resume />} />
          <Route path="activity" element={<Activity />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </Suspense>
  )
}
