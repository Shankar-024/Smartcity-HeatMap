import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { complaintAPI } from '../../api/index'
import { format } from 'date-fns'
import { StatusBadge, PriorityBadge } from '../../components/complaint/StatusBadge'

export default function Dashboard() {
  const { user } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    complaintAPI.getAll({ limit: 100, sort: '-createdAt' })
      .then(r => { setComplaints(r.data.complaints); setTotal(r.data.pagination.total) })
      .finally(() => setLoading(false))
  }, [])

  const counts = {
    total,
    pending:    complaints.filter(c => c.status === 'Pending').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    resolved:   complaints.filter(c => c.status === 'Resolved').length,
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const stats = [
    { label: 'Total Filed',  value: counts.total,      color: 'blue',   icon: '📋' },
    { label: 'Pending',      value: counts.pending,    color: 'amber',  icon: '⏳' },
    { label: 'In Progress',  value: counts.inProgress, color: 'purple', icon: '🔄' },
    { label: 'Resolved',     value: counts.resolved,   color: 'green',  icon: '✅' },
  ]

  return (
    <div className="anim-up" style={{ maxWidth: 960 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, gap: 16 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>
            {format(new Date(), 'EEEE, MMMM d yyyy')}
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', letterSpacing: '-0.4px', margin: 0 }}>
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>Here's an overview of your civic complaints</p>
        </div>
        <Link to="/submit" className="btn btn-primary btn-lg" style={{ flexShrink: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
          New Complaint
        </Link>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {stats.map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{loading ? '—' : s.value}</div>
            <div style={{ position: 'absolute', top: 14, right: 14, fontSize: 22, opacity: 0.25 }}>{s.icon}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { to: '/submit',     icon: '📝', label: 'File a Complaint',   desc: 'Report a new civic issue',            bg: '#f0fdf4', border: '#bbf7d0', color: '#16a34a' },
          { to: '/complaints', icon: '🔍', label: 'Track Complaints',   desc: 'View all your filed complaints',      bg: '#eff6ff', border: '#bfdbfe', color: '#2563eb' },
          { to: '/heatmap',   icon: '🗺️', label: 'City Issue Map',     desc: 'Explore complaints across the city',  bg: '#fdf4ff', border: '#e9d5ff', color: '#7c3aed' },
        ].map(q => (
          <Link key={q.to} to={q.to}
            style={{ background: q.bg, border: `1px solid ${q.border}`, borderRadius: 12, padding: '18px 20px', textDecoration: 'none', display: 'block', transition: 'transform 0.15s, box-shadow 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.08)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
            <div style={{ fontSize: 22, marginBottom: 10 }}>{q.icon}</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: q.color }}>{q.label}</div>
            <div style={{ fontSize: 12, color: '#6b7280', marginTop: 3 }}>{q.desc}</div>
          </Link>
        ))}
      </div>

      {/* Recent complaints */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Activity</span>
          <Link to="/complaints" style={{ fontSize: 12, color: '#16a34a', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
            View all →
          </Link>
        </div>
        {loading ? (
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 44 }} />)}
          </div>
        ) : complaints.length === 0 ? (
          <div style={{ padding: '40px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>📭</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>No complaints yet</div>
            <div style={{ fontSize: 13, color: '#9ca3af', marginTop: 4 }}>Start by filing your first complaint</div>
            <Link to="/submit" className="btn btn-primary btn-sm" style={{ marginTop: 14, display: 'inline-flex' }}>
              File a Complaint
            </Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {complaints.slice(0, 6).map(c => (
                  <tr key={c._id} style={{ cursor: 'pointer' }} onClick={() => window.location.href = `/complaints/${c._id}`}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#111827', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                    </td>
                    <td style={{ color: '#6b7280', fontSize: 12 }}>{c.category}</td>
                    <td style={{ fontSize: 12, color: '#6b7280' }}>
                      {c.location?.city || '—'} {c.location?.pincode ? `(${c.location.pincode})` : ''}
                    </td>
                    <td><PriorityBadge priority={c.priority} /></td>
                    <td><StatusBadge status={c.status} /></td>
                    <td style={{ fontSize: 12, color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace' }}>
                      {format(new Date(c.createdAt), 'dd MMM')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
