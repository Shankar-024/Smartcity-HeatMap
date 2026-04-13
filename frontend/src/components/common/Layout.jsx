import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useState } from 'react'

const IC = ({ d, ...p }) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>

const nav = [
  { to: '/dashboard',  label: 'Dashboard',     icon: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' },
  { to: '/complaints', label: 'My Complaints',  icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { to: '/submit',     label: 'New Complaint',  icon: 'M12 5v14M5 12h14' },
  { to: '/heatmap',   label: 'City Heatmap',   icon: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7' },
]

export default function Layout() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [mOpen, setMOpen] = useState(false)

  return (
    <div style={{ display: 'flex' }}>
      {/* Sidebar */}
      <aside className={`sidebar ${mOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <div>
              <div className="sidebar-logo-text">SmartCity</div>
              <div className="sidebar-logo-sub">Civic Portal</div>
            </div>
          </div>

          <div className="sidebar-section-label">Main</div>
          {nav.map(n => (
            <NavLink key={n.to} to={n.to} end={n.to === '/dashboard'}
              onClick={() => setMOpen(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <span className="sl-dot" />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={n.icon} />
              </svg>
              {n.label}
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div className="sidebar-section-label" style={{ marginTop: 8 }}>Admin</div>
              <button onClick={() => { navigate('/admin'); setMOpen(false) }}
                className="sidebar-link"
                style={{ background: 'rgba(251,191,36,0.12)', color: '#fbbf24', width: '100%', border: 'none', textAlign: 'left' }}>
                <span className="sl-dot" style={{ background: '#fbbf24' }} />
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                Admin Panel
              </button>
            </>
          )}
        </div>

        <div className="sidebar-user">
          <div className="sidebar-user-card">
            <div className="sidebar-avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="sidebar-user-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div className="sidebar-user-role capitalize">{user?.role}</div>
            </div>
          </div>
          <button onClick={() => { logout(); navigate('/login') }}
            style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', marginTop: 8, padding: '7px 10px', borderRadius: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 12, fontFamily: 'inherit' }}
            onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
            Sign Out
          </button>
        </div>
      </aside>

      {mOpen && <div onClick={() => setMOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }} />}

      {/* Main */}
      <div className="main-content" style={{ flex: 1 }}>
        <div className="topbar">
          <button onClick={() => setMOpen(!mOpen)} style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#374151' }} className="mobile-menu-btn">☰</button>
          <div style={{ flex: 1 }} />
          {isAdmin && (
            <button onClick={() => navigate('/admin')} className="btn btn-sm" style={{ background: '#fffbeb', color: '#92400e', border: '1px solid #fde68a', gap: 6 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              Admin Panel
            </button>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 12, borderLeft: '1px solid #e5e7eb' }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div style={{ display: 'none' }} className="user-name-topbar">
              <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{user?.name}</div>
            </div>
          </div>
        </div>

        <div className="page-content anim-up">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
