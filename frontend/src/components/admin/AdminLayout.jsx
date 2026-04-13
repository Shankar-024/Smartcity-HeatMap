import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useState, useEffect, useRef } from 'react'
import { adminAPI } from '../../api/index'

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const play = (freq, start, dur) => {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.connect(g); g.connect(ctx.destination)
      o.frequency.value = freq; o.type = 'sine'
      g.gain.setValueAtTime(0.3, ctx.currentTime + start)
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur)
      o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur)
    }
    play(880, 0, 0.15); play(1100, 0.2, 0.15); play(1320, 0.4, 0.25)
  } catch {}
}

const nav = [
  { to: '/admin',            label: 'Dashboard',  end: true, icon: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' },
  { to: '/admin/complaints', label: 'Complaints',           icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { to: '/admin/users',      label: 'Users',                icon: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [alerts, setAlerts] = useState([])
  const [showAlerts, setShowAlerts] = useState(false)
  const [bellAnim, setBellAnim] = useState(false)
  const knownIds = useRef(new Set())

  useEffect(() => {
    const check = async () => {
      try {
        const r = await adminAPI.getAlerts()
        const list = r.data.alerts || []
        setAlerts(list)
        const newCrit = list.filter(a => a.priority === 'Critical' && !knownIds.current.has(a._id))
        if (newCrit.length) { newCrit.forEach(a => knownIds.current.add(a._id)); beep(); setBellAnim(true); setTimeout(() => setBellAnim(false), 900) }
        else list.forEach(a => knownIds.current.add(a._id))
      } catch {}
    }
    check()
    const iv = setInterval(check, 30000)
    return () => clearInterval(iv)
  }, [])

  const critCount = alerts.filter(a => a.priority === 'Critical').length

  return (
    <div style={{ display: 'flex' }}>
      {/* Admin Sidebar - amber accent */}
      <aside className="sidebar" style={{ '--sidebar-active': '#f59e0b' }}>
        <div>
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon" style={{ background: '#d97706' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div>
              <div className="sidebar-logo-text">Admin Panel</div>
              <div className="sidebar-logo-sub" style={{ color: '#fbbf24', opacity: 1 }}>SmartCity Gov.</div>
            </div>
          </div>

          {critCount > 0 && (
            <div style={{ margin: '12px 12px 4px', padding: '10px 12px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 9 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#ef4444' }} className="pulse" />
                <span style={{ fontSize: 11.5, fontWeight: 700, color: '#fca5a5' }}>{critCount} Critical Alert{critCount > 1 ? 's' : ''}</span>
              </div>
              <div style={{ fontSize: 10.5, color: 'rgba(252,165,165,0.6)', marginTop: 3 }}>Immediate action required</div>
            </div>
          )}

          <div className="sidebar-section-label">Management</div>
          {nav.map(n => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => isActive ? { color: '#fbbf24', background: 'rgba(251,191,36,0.15)' } : {}}>
              <span className="sl-dot" />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d={n.icon} /></svg>
              {n.label}
            </NavLink>
          ))}

          <div className="sidebar-section-label" style={{ marginTop: 8 }}>Portal</div>
          <button onClick={() => navigate('/dashboard')} className="sidebar-link" style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}>
            <span className="sl-dot" />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            Citizen View
          </button>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-user-card" style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.15)' }}>
            <div className="sidebar-avatar" style={{ background: '#d97706' }}>{user?.name?.charAt(0)?.toUpperCase()}</div>
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-user-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div className="sidebar-user-role" style={{ color: '#fbbf24' }}>{user?.department || 'Administrator'}</div>
            </div>
          </div>
          <button onClick={() => { logout(); navigate('/login') }}
            style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', marginTop: 8, padding: '7px 10px', borderRadius: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.35)', fontSize: 12, fontFamily: 'inherit' }}
            onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main-content" style={{ flex: 1 }}>
        <div className="topbar">
          <div style={{ flex: 1 }} />

          {/* Bell */}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setShowAlerts(!showAlerts)}
              className={`btn btn-secondary btn-sm ${bellAnim ? 'bell-ring' : ''}`}
              style={{ position: 'relative', gap: 6 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>
              </svg>
              Alerts
              {alerts.length > 0 && (
                <span style={{ position: 'absolute', top: -4, right: -4, width: 16, height: 16, background: '#ef4444', color: '#fff', borderRadius: '50%', fontSize: 9, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {alerts.length > 9 ? '9+' : alerts.length}
                </span>
              )}
            </button>

            {showAlerts && (
              <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: 6, width: 300, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, boxShadow: '0 10px 32px rgba(0,0,0,0.12)', zIndex: 200, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f9fafb' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#374151' }}>Priority Alerts</span>
                  {alerts.length > 0 && <span className="badge badge-critical" style={{ fontSize: 10 }}>{alerts.length}</span>}
                </div>
                <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                  {alerts.length === 0 ? (
                    <div style={{ padding: 20, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>No active alerts</div>
                  ) : alerts.map(a => (
                    <button key={a._id} onClick={() => { setShowAlerts(false); navigate('/admin/complaints') }}
                      style={{ width: '100%', padding: '10px 16px', borderBottom: '1px solid #f9fafb', background: a.priority === 'Critical' ? '#fef2f2' : '#fff', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                      onMouseLeave={e => e.currentTarget.style.background = a.priority === 'Critical' ? '#fef2f2' : '#fff'}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</div>
                      <div style={{ fontSize: 11, color: '#6b7280', marginTop: 3, display: 'flex', gap: 8 }}>
                        <span className={`badge ${a.priority === 'Critical' ? 'badge-critical' : 'badge-high'}`} style={{ fontSize: 10 }}>{a.priority}</span>
                        <span>{a.location?.city || 'Unknown'}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 12, borderLeft: '1px solid #e5e7eb' }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{user?.name}</div>
          </div>
        </div>

        <div className="page-content anim-up">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
