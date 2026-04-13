import { useState, useEffect } from 'react'
import { adminAPI } from '../../api/index'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [admins, setAdmins] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [tab, setTab] = useState('user')

  const fetch = async () => {
    setLoading(true)
    try {
      const [u, a] = await Promise.all([
        adminAPI.getUsers({ search, page, limit: 20, role: 'user' }),
        adminAPI.getUsers({ search, page: 1, limit: 50, role: 'admin' }),
      ])
      setUsers(u.data.users); setPagination(u.data.pagination); setAdmins(a.data.users)
    } catch { toast.error('Failed to load users') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [search, page])

  const toggle = async (id, name, isActive) => {
    if (!confirm(`${isActive ? 'Deactivate' : 'Activate'} "${name}"?`)) return
    try { const r = await adminAPI.toggleUser(id); toast.success(r.data.message); fetch() }
    catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const list = tab === 'user' ? users : admins

  return (
    <div className="anim-up" style={{ maxWidth: 1000 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>User Management</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>Users</h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{pagination.total || 0} citizens · {admins.length} admins</p>
        </div>
        <button onClick={fetch} className="btn btn-secondary">↻ Refresh</button>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { l: 'Total Citizens',   v: pagination.total || 0, color: 'blue' },
          { l: 'Active',           v: users.filter(u => u.isActive).length, color: 'green' },
          { l: 'Deactivated',      v: users.filter(u => !u.isActive).length, color: 'red' },
          { l: 'Administrators',   v: admins.length, color: 'amber' },
        ].map(s => (
          <div key={s.l} className={`stat-card ${s.color}`}>
            <div className="stat-label">{s.l}</div>
            <div className="stat-value">{s.v}</div>
          </div>
        ))}
      </div>

      <div className="card">
        {/* Tab bar + search */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', background: '#f3f4f6', padding: 3, borderRadius: 9, gap: 2 }}>
            {[{id:'user',label:'Citizens'},{id:'admin',label:'Administrators'}].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                style={{ padding: '6px 14px', borderRadius: 7, border: 'none', fontFamily: 'inherit', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, transition: 'all 0.15s', background: tab === t.id ? '#fff' : 'transparent', color: tab === t.id ? '#111827' : '#6b7280', boxShadow: tab === t.id ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}>
                {t.label}
              </button>
            ))}
          </div>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <input className="form-input" placeholder="Search name, email or phone…"
              value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              style={{ paddingLeft: 36 }} />
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 14 }}>🔍</span>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{tab === 'admin' ? 'Administrator' : 'Citizen'}</th>
                <th>Contact</th>
                {tab === 'admin' && <th>Department</th>}
                <th>Joined</th>
                <th>Status</th>
                {tab === 'user' && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? [...Array(6)].map((_, i) => (
                <tr key={i}>{[...Array(tab === 'admin' ? 5 : 5)].map((_, j) => <td key={j}><div className="skeleton" style={{ height: 16 }} /></td>)}</tr>
              )) : list.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>No {tab === 'admin' ? 'administrators' : 'citizens'} found</td></tr>
              ) : list.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 9, background: tab === 'admin' ? '#fffbeb' : '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: tab === 'admin' ? '#d97706' : '#16a34a', flexShrink: 0 }}>
                        {u.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{u.name}</div>
                        <div style={{ fontSize: 11, color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace', marginTop: 1 }}>{u._id.slice(-8).toUpperCase()}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: 12, color: '#374151' }}>{u.email}</div>
                    {u.phone && <div style={{ fontSize: 11, color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace', marginTop: 2 }}>+91 {u.phone}</div>}
                  </td>
                  {tab === 'admin' && <td><span style={{ fontSize: 12, fontWeight: 600, color: '#92400e', background: '#fffbeb', border: '1px solid #fde68a', padding: '3px 9px', borderRadius: 99 }}>{u.department || 'Admin'}</span></td>}
                  <td style={{ fontSize: 12, color: '#9ca3af' }}>{format(new Date(u.createdAt), 'dd MMM yyyy')}</td>
                  <td>
                    <span className={u.isActive ? 'badge badge-resolved' : 'badge badge-rejected'}>
                      {u.isActive ? '● Active' : '● Inactive'}
                    </span>
                  </td>
                  {tab === 'user' && (
                    <td>
                      <button onClick={() => toggle(u._id, u.name, u.isActive)}
                        className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}>
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {tab === 'user' && pagination.pages > 1 && (
          <div style={{ padding: '12px 20px', borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f9fafb' }}>
            <span style={{ fontSize: 12, color: '#6b7280' }}>Page {page} of {pagination.pages}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" disabled={page<=1} onClick={() => setPage(p=>p-1)}>← Prev</button>
              <button className="btn btn-secondary btn-sm" disabled={page>=pagination.pages} onClick={() => setPage(p=>p+1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
