import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ChartNoAxesCombined, MessageSquare, FolderKanban, BrainCircuit,
  BriefcaseBusiness, GraduationCap, BadgeCheck, Award, UserRound, FileText,
  Settings, ScrollText, ExternalLink, LogOut, Menu, X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { adminRequest } from '../services/adminApi.js'

const groups = [
  { title: 'Overview', items: [['Dashboard', '/admin/dashboard', LayoutDashboard], ['Analytics', '/admin/analytics', ChartNoAxesCombined]] },
  { title: 'Communication', items: [['Messages', '/admin/messages', MessageSquare]] },
  { title: 'Portfolio', items: [
    ['Projects', '/admin/projects', FolderKanban],
    ['Skills', '/admin/skills', BrainCircuit],
    ['Services', '/admin/services', BriefcaseBusiness],
    ['Education', '/admin/education', GraduationCap],
    ['Experience', '/admin/experience', Award],
    ['Certificates', '/admin/certificates', BadgeCheck],
  ] },
  { title: 'Personal', items: [['Profile', '/admin/profile', UserRound], ['Resume / CV', '/admin/resume', FileText]] },
  { title: 'System', items: [['Settings', '/admin/settings', Settings], ['Activity Log', '/admin/activity', ScrollText]] },
]

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const { admin, setAdmin } = useAuth()
  const navigate = useNavigate()

  const logout = async () => {
    try { await adminRequest('/api/auth/logout', { method: 'POST' }) } catch {}
    setAdmin(null)
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className={`admin-shell ${collapsed ? 'collapsed' : ''}`}>
      <aside className={`admin-sidebar ${open ? 'open' : ''}`}>
        <div className="admin-sidebar-head">
          <div className="admin-brand-mark small">SM</div>
          <span>SUHAIB.TECH</span>
          <button className="admin-mobile-close" type="button" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav aria-label="Admin navigation">
          {groups.map((group) => (
            <div className="admin-nav-group" key={group.title}>
              <div className="admin-nav-title">{group.title}</div>
              {group.items.map(([label, path, Icon]) => (
                <NavLink key={path} to={path} end={path === '/admin'} onClick={() => setOpen(false)} title={collapsed ? label : undefined}>
                  <Icon size={18} /><span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
          <a href="/" target="_blank" rel="noreferrer"><ExternalLink size={18} /><span>View Portfolio</span></a>
          <button type="button" onClick={logout}><LogOut size={18} /><span>Logout</span></button>
        </nav>
        <button className="admin-collapse" type="button" onClick={() => setCollapsed((value) => !value)}>{collapsed ? '»' : '«'}</button>
      </aside>
      {open && <button className="admin-backdrop" type="button" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <div className="admin-main">
        <header className="admin-navbar">
          <button className="admin-menu-button" type="button" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="admin-navbar-title">Portfolio Administration</div>
          <div className="admin-user">{admin?.name || 'Administrator'}</div>
        </header>
        <main className="admin-content"><Outlet /></main>
      </div>
    </div>
  )
}
