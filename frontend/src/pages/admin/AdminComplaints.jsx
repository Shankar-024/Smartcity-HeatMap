import { useState, useEffect, useCallback } from 'react'
import { adminAPI } from '../../api/index'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { StatusBadge, PriorityBadge } from '../../components/complaint/StatusBadge'

function UpdateModal({ c, onClose, onDone }) {
  const [status,   setStatus]   = useState(c.status)
  const [priority, setPriority] = useState(c.priority)
  const [comment,  setComment]  = useState('')
  const [loading,  setLoading]  = useState(false)
  const [err,      setErr]      = useState('')

  const statusOpts = [
    { v: 'Pending',     bg: '#fffbeb', border: '#fde68a', color: '#92400e', dot: '#f59e0b' },
    { v: 'In Progress', bg: '#eff6ff', border: '#bfdbfe', color: '#1e40af', dot: '#3b82f6' },
    { v: 'Resolved',    bg: '#f0fdf4', border: '#bbf7d0', color: '#14532d', dot: '#16a34a' },
    { v: 'Rejected',    bg: '#fef2f2', border: '#fecaca', color: '#991b1b', dot: '#ef4444' },
  ]
  const priOpts = [
    { v: 'Low', color: '#6b7280', bg: '#f9fafb' },
    { v: 'Medium', color: '#d97706', bg: '#fffbeb' },
    { v: 'High', color: '#c2410c', bg: '#fff7ed' },
    { v: 'Critical', color: '#dc2626', bg: '#fef2f2' },
  ]

  const submit = async () => {
    if (!comment.trim() || comment.trim().length < 5) { setErr('Comment is required (min 5 characters)'); return }
    setLoading(true)
    try {
      await adminAPI.updateStatus(c._id, { status, priority, comment: comment.trim() })
      toast.success(`Complaint marked as "${status}"`)
      onDone(); onClose()
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1, minWidth: 0, paddingRight: 16 }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af', marginBottom: 5 }}>Update Complaint</div>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: '#111827', lineHeight: 1.35 }}>{c.title}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <StatusBadge status={c.status} /><PriorityBadge priority={c.priority} />
              <span style={{ fontSize: 11, color: '#9ca3af', display: 'flex', alignItems: 'center' }}>{c.category}</span>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: 4, flexShrink: 0, fontSize: 18, lineHeight: 1 }}>×</button>
        </div>

        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Citizen info */}
          <div style={{ background: '#f9fafb', borderRadius: 8, padding: '12px 14px', fontSize: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px', color: '#6b7280' }}>
              <div><span style={{ color: '#9ca3af' }}>Citizen: </span><b style={{ color: '#374151' }}>{c.user?.name}</b></div>
              <div><span style={{ color: '#9ca3af' }}>Phone: </span><b style={{ color: '#374151' }}>{c.user?.phone || '—'}</b></div>
              <div><span style={{ color: '#9ca3af' }}>City: </span><b style={{ color: '#374151' }}>{c.location?.city || '—'}</b></div>
              <div><span style={{ color: '#9ca3af' }}>Pincode: </span><b style={{ color: '#374151', fontFamily: 'JetBrains Mono, monospace' }}>{c.location?.pincode || '—'}</b></div>
              {c.location?.landmark && <div className="col-span-2"><span style={{ color: '#9ca3af' }}>Landmark: </span><b style={{ color: '#374151' }}>Near {c.location.landmark}</b></div>}
            </div>
          </div>

          {/* Status picker */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#6b7280', marginBottom: 8 }}>New Status</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {statusOpts.map(o => (
                <button key={o.v} onClick={() => setStatus(o.v)}
                  style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '10px 13px', border: `1.5px solid ${status === o.v ? o.border : '#e5e7eb'}`, borderRadius: 9, background: status === o.v ? o.bg : '#fff', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.12s' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: o.dot, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: status === o.v ? o.color : '#374151' }}>{o.v}</span>
                  {status === o.v && <span style={{ marginLeft: 'auto', fontSize: 14, color: o.color }}>✓</span>}
                </button>
              ))}
            </div>
            {status === 'Resolved' && <div style={{ marginTop: 8, padding: '8px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 7, fontSize: 12, color: '#16a34a' }}>✓ This will mark the complaint as fully resolved and notify the citizen.</div>}
            {status === 'Rejected' && <div style={{ marginTop: 8, padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 7, fontSize: 12, color: '#dc2626' }}>⚠ Rejection requires a clear reason. Please explain in the comment below.</div>}
          </div>

          {/* Priority */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#6b7280', marginBottom: 8 }}>Priority Level</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {priOpts.map(o => (
                <button key={o.v} onClick={() => setPriority(o.v)}
                  style={{ flex: 1, padding: '8px 6px', border: `1.5px solid ${priority === o.v ? o.color + '60' : '#e5e7eb'}`, borderRadius: 8, background: priority === o.v ? o.bg : '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 700, color: priority === o.v ? o.color : '#6b7280', fontFamily: 'inherit', transition: 'all 0.12s' }}>
                  {o.v}
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#6b7280', marginBottom: 8 }}>
              Response / Reason <span style={{ color: '#ef4444' }}>*</span>
            </div>
            <textarea value={comment} onChange={e => { setComment(e.target.value); setErr('') }}
              className={`form-input ${err ? 'error' : ''}`}
              placeholder={status === 'Resolved' ? 'Describe what action was taken to resolve this issue…' : status === 'Rejected' ? 'Explain clearly why this complaint is being rejected…' : 'Add an official note or update for the citizen…'}
              style={{ resize: 'none', height: 90, lineHeight: 1.5 }} />
            {err && <span className="form-error" style={{ marginTop: 6 }}>⚠ {err}</span>}
            <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4, textAlign: 'right' }}>{comment.length}/500 · This message will be shown to the citizen</div>
          </div>
        </div>

        <div style={{ padding: '14px 24px', borderTop: '1px solid #f3f4f6', display: 'flex', gap: 10 }}>
          <button onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
          <button onClick={submit} disabled={loading}
            className={`btn ${status === 'Resolved' ? 'btn-success' : status === 'Rejected' ? 'btn-danger' : 'btn-primary'}`}
            style={{ flex: 2 }}>
            {loading ? <div className="spinner" style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> : null}
            {loading ? 'Updating…' : `Mark as ${status}`}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', page: 1 })
  const [selected, setSelected] = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const r = await adminAPI.getAllComplaints(filters)
      setComplaints(r.data.complaints); setPagination(r.data.pagination)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }, [filters])

  useEffect(() => { fetch() }, [fetch])
  const setF = (k, v) => setFilters(p => ({ ...p, [k]: v, page: 1 }))

  return (
    <div className="anim-up" style={{ maxWidth: 1100 }}>
      {selected && <UpdateModal c={selected} onClose={() => setSelected(null)} onDone={fetch} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Complaint Management</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>All Complaints</h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{pagination.total || 0} total in system</p>
        </div>
        <button onClick={fetch} className="btn btn-secondary">↻ Refresh</button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ padding: '14px 16px', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <input className="form-input" placeholder="Search title, address, city, pincode…"
              value={filters.search} onChange={e => setF('search', e.target.value)}
              style={{ paddingLeft: 36 }} />
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 14 }}>🔍</span>
          </div>
          <select className="form-input" style={{ width: 160 }} value={filters.status} onChange={e => setF('status', e.target.value)}>
            <option value="">All Statuses</option>
            {['Pending','In Progress','Resolved','Rejected'].map(s => <option key={s}>{s}</option>)}
          </select>
          <select className="form-input" style={{ width: 150 }} value={filters.priority} onChange={e => setF('priority', e.target.value)}>
            <option value="">All Priorities</option>
            {['Low','Medium','High','Critical'].map(p => <option key={p}>{p}</option>)}
          </select>
          {(filters.status || filters.priority || filters.search) && (
            <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ status:'', priority:'', search:'', page:1 })}>✕ Clear</button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Complaint</th>
                <th>Citizen</th>
                <th>Location</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Filed</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? [...Array(7)].map((_, i) => (
                <tr key={i}>{[...Array(7)].map((_, j) => <td key={j}><div className="skeleton" style={{ height: 16 }} /></td>)}</tr>
              )) : complaints.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '48px 20px', color: '#9ca3af' }}>No complaints match your filters</td></tr>
              ) : complaints.map(c => (
                <tr key={c._id} className={c.priority === 'Critical' ? 'critical-row' : ''}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {c.priority === 'Critical' && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ef4444', flexShrink: 0 }} className="pulse" />}
                      <div>
                        <div style={{ fontWeight: 600, color: '#111827', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }}>{c.title}</div>
                        <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{c.category}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: 12.5, fontWeight: 500, color: '#374151' }}>{c.user?.name}</div>
                    <div style={{ fontSize: 11, color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace' }}>{c.user?.phone}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{c.location?.city || '—'}</div>
                    {c.location?.pincode && <div style={{ fontSize: 11, color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace' }}>PIN {c.location.pincode}</div>}
                    {c.location?.landmark && <div style={{ fontSize: 11, color: '#9ca3af' }}>Near {c.location.landmark}</div>}
                  </td>
                  <td><StatusBadge status={c.status} /></td>
                  <td><PriorityBadge priority={c.priority} /></td>
                  <td style={{ fontSize: 11.5, color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace' }}>{format(new Date(c.createdAt), 'dd MMM yy')}</td>
                  <td style={{ textAlign: 'center' }}>
                    <button onClick={() => setSelected(c)} className="btn btn-secondary btn-sm">Update ↓</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pagination.pages > 1 && (
          <div style={{ padding: '12px 20px', borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f9fafb' }}>
            <span style={{ fontSize: 12, color: '#6b7280' }}>{Math.min((filters.page-1)*15+1, pagination.total)}–{Math.min(filters.page*15, pagination.total)} of {pagination.total}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" disabled={filters.page<=1} onClick={() => setFilters(p => ({...p, page:p.page-1}))}>← Prev</button>
              <button className="btn btn-secondary btn-sm" disabled={filters.page>=pagination.pages} onClick={() => setFilters(p => ({...p, page:p.page+1}))}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
