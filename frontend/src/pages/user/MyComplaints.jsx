import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { complaintAPI } from '../../api/index'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { StatusBadge, PriorityBadge } from '../../components/complaint/StatusBadge'

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status:'', category:'', search:'', page:1 })

  const fetch = async () => {
    setLoading(true)
    try {
      const p = Object.fromEntries(Object.entries(filters).filter(([,v]) => v !== '' && v !== 0))
      const r = await complaintAPI.getAll(p)
      setComplaints(r.data.complaints); setPagination(r.data.pagination)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }
  useEffect(() => { fetch() }, [filters])
  const setF = (k,v) => setFilters(p => ({...p,[k]:v,page:1}))

  const del = async (id, e) => {
    e.preventDefault()
    if (!confirm('Delete this complaint permanently?')) return
    try { await complaintAPI.delete(id); toast.success('Deleted'); fetch() }
    catch { toast.error('Delete failed') }
  }

  return (
    <div className="anim-up" style={{ maxWidth: 960 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Citizen Portal</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>My Complaints</h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{pagination.total || 0} total complaints filed</p>
        </div>
        <Link to="/submit" className="btn btn-primary">+ New Complaint</Link>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ padding: '13px 16px', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <input className="form-input" placeholder="Search title, address, pincode…"
              value={filters.search} onChange={e => setF('search', e.target.value)} style={{ paddingLeft: 34 }} />
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 13 }}>🔍</span>
          </div>
          <select className="form-input" style={{ width: 160 }} value={filters.status} onChange={e => setF('status', e.target.value)}>
            <option value="">All Statuses</option>
            {['Pending','In Progress','Resolved','Rejected'].map(s => <option key={s}>{s}</option>)}
          </select>
          <select className="form-input" style={{ width: 200 }} value={filters.category} onChange={e => setF('category', e.target.value)}>
            <option value="">All Categories</option>
            {['Roads & Potholes','Water Supply','Garbage & Sanitation','Electricity','Drainage & Sewage','Public Safety','Parks & Recreation','Noise Pollution','Other'].map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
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
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? [...Array(5)].map((_, i) => (
                <tr key={i}>{[...Array(7)].map((_, j) => <td key={j}><div className="skeleton" style={{ height: 16 }} /></td>)}</tr>
              )) : complaints.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <div style={{ fontSize: 32, marginBottom: 10 }}>📭</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>No complaints found</div>
                    <div style={{ fontSize: 13, color: '#9ca3af', marginTop: 4 }}>Try adjusting your filters or file a new complaint</div>
                  </td>
                </tr>
              ) : complaints.map(c => (
                <tr key={c._id} style={{ cursor: 'pointer' }} onClick={() => window.location.href = `/complaints/${c._id}`}>
                  <td>
                    <div style={{ fontWeight: 600, color: '#111827', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                  </td>
                  <td style={{ fontSize: 12, color: '#6b7280' }}>{c.category}</td>
                  <td>
                    <div style={{ fontSize: 12, color: '#374151' }}>{c.location?.city || '—'}</div>
                    {c.location?.pincode && <div style={{ fontSize: 11, color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace' }}>{c.location.pincode}</div>}
                  </td>
                  <td><PriorityBadge priority={c.priority} /></td>
                  <td><StatusBadge status={c.status} /></td>
                  <td style={{ fontSize: 11.5, color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace' }}>{format(new Date(c.createdAt), 'dd MMM yy')}</td>
                  <td>
                    <button onClick={e => del(c._id, e)} className="btn btn-danger btn-sm"
                      onMouseEnter={e => e.stopPropagation()} style={{ fontSize: 11 }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pagination.pages > 1 && (
          <div style={{ padding: '12px 20px', borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', background: '#f9fafb' }}>
            <span style={{ fontSize: 12, color: '#6b7280' }}>Page {filters.page} of {pagination.pages}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" disabled={filters.page<=1} onClick={() => setFilters(p=>({...p,page:p.page-1}))}>← Prev</button>
              <button className="btn btn-secondary btn-sm" disabled={filters.page>=pagination.pages} onClick={() => setFilters(p=>({...p,page:p.page+1}))}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
