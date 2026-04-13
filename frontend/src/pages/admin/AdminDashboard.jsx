import { useState, useEffect } from 'react'
import { adminAPI } from '../../api/index'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { format } from 'date-fns'
import { StatusBadge } from '../../components/complaint/StatusBadge'
import toast from 'react-hot-toast'

const COLORS = ['#16a34a','#f59e0b','#0ea5e9','#ef4444','#8b5cf6','#f97316','#06b6d4','#ec4899']

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px', fontSize: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
      <div style={{ fontWeight: 700, color: '#374151', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => <div key={i} style={{ color: p.color }}>{p.name}: <b>{p.value}</b></div>)}
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminAPI.getStats()
      .then(r => setStats(r.data.stats))
      .catch(() => toast.error('Failed to load statistics'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <div className="spinner" style={{ width: 32, height: 32, border: '3px solid #e5e7eb', borderTopColor: '#16a34a' }} />
    </div>
  )
  if (!stats) return <div style={{ textAlign: 'center', color: '#9ca3af', padding: 60 }}>Failed to load statistics</div>

  const statCards = [
    { label: 'Total Complaints', value: stats.total,      color: 'blue',   sub: `${stats.today} today` },
    { label: 'Pending',          value: stats.pending,    color: 'amber',  sub: 'Awaiting action' },
    { label: 'In Progress',      value: stats.inProgress, color: 'purple', sub: 'Being handled' },
    { label: 'Resolved',         value: stats.resolved,   color: 'green',  sub: `${stats.resolutionRate}% rate` },
    { label: 'Rejected',         value: stats.rejected,   color: 'red',    sub: 'Marked invalid' },
    { label: 'Citizens',         value: stats.totalUsers, color: 'gray',   sub: `${stats.totalAdmins} admins` },
  ]

  return (
    <div className="anim-up" style={{ maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Administration</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0, letterSpacing: '-0.4px' }}>Dashboard Overview</h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{format(new Date(), 'EEEE, MMMM d yyyy · h:mm a')}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 18px', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Resolution</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#15803d', marginTop: 2 }}>{stats.resolutionRate}%</div>
          </div>
          {stats.avgResolutionHours !== null && (
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '10px 18px', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#2563eb', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Avg Resolve</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#1d4ed8', marginTop: 2 }}>{stats.avgResolutionHours}h</div>
            </div>
          )}
        </div>
      </div>

      {/* Stat grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
        {statCards.map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value ?? '—'}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Today/Week/Month strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
        {[['Today', stats.today], ['This Week', stats.thisWeek], ['This Month', stats.thisMonth]].map(([l, v]) => (
          <div key={l} className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{l}</span>
            <span style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>{v}</span>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 16, marginBottom: 20 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Monthly Trend</span></div>
          <div style={{ padding: '20px 20px 10px' }}>
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={stats.monthlyTrend} margin={{ right: 8 }}>
                <defs>
                  <linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.15}/><stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/></linearGradient>
                  <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#16a34a" stopOpacity={0.15}/><stop offset="95%" stopColor="#16a34a" stopOpacity={0}/></linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTip />} />
                <Area type="monotone" dataKey="total" name="Total" stroke="#0ea5e9" fill="url(#gT)" strokeWidth={2} />
                <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#16a34a" fill="url(#gR)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">By Category</span></div>
          <div style={{ padding: '12px 0' }}>
            <ResponsiveContainer width="100%" height={210}>
              <PieChart>
                <Pie data={stats.categoryStats.map(c => ({ name: c._id.split(' ')[0], value: c.count }))}
                  cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {stats.categoryStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<ChartTip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 5 }}>
              {stats.categoryStats.slice(0, 4).map((c, i) => (
                <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                  <span style={{ color: '#6b7280', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c._id}</span>
                  <span style={{ fontWeight: 700, color: '#374151' }}>{c.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Priority + Recent */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: 16 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Priority Breakdown</span></div>
          <div style={{ padding: '16px 20px' }}>
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={stats.priorityStats.map(p => ({ name: p._id, count: p.count }))} layout="vertical" margin={{ right: 10 }}>
                <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#374151' }} axisLine={false} tickLine={false} width={60} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="count" name="Complaints" radius={[0, 5, 5, 0]}>
                  {stats.priorityStats.map((p, i) => (
                    <Cell key={i} fill={p.name === 'Critical' ? '#ef4444' : p.name === 'High' ? '#f97316' : p.name === 'Medium' ? '#f59e0b' : '#9ca3af'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Recent Complaints</span></div>
          <div>
            {stats.recentComplaints?.map((c, i) => (
              <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 20px', borderBottom: i < stats.recentComplaints.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                <div style={{ width: 3, height: 36, borderRadius: 2, flexShrink: 0, background: c.priority === 'Critical' ? '#ef4444' : c.priority === 'High' ? '#f97316' : c.priority === 'Medium' ? '#f59e0b' : '#d1d5db' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{c.user?.name} · {c.location?.city || 'N/A'}</div>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
