import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { complaintAPI } from '../../api/index'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { StatusBadge, PriorityBadge } from '../../components/complaint/StatusBadge'
import L from 'leaflet'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

export default function ComplaintDetail() {
  const { id } = useParams(); const navigate = useNavigate()
  const [c, setC] = useState(null); const [loading, setLoading] = useState(true)
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    complaintAPI.getOne(id).then(r => setC(r.data.complaint))
      .catch(() => { toast.error('Not found'); navigate('/complaints') })
      .finally(() => setLoading(false))
  }, [id])

  const upvote = async () => {
    try { const r = await complaintAPI.upvote(id); setC(p => ({...p, upvotes: Array(r.data.upvotes).fill(null)})); toast.success(r.data.upvoted ? 'Upvoted!' : 'Removed') }
    catch { toast.error('Failed') }
  }

  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:300 }}><div className="spinner" style={{ width:28, height:28, border:'3px solid #e5e7eb', borderTopColor:'#16a34a' }} /></div>
  if (!c) return null

  const lat = c.location?.coordinates?.[1], lng = c.location?.coordinates?.[0]

  return (
    <div className="anim-up" style={{ maxWidth: 900 }}>
      {lightbox !== null && (
        <div onClick={() => setLightbox(null)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.88)', zIndex:300, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <img src={c.images[lightbox]?.url} style={{ maxWidth:'100%', maxHeight:'100%', borderRadius:12, objectFit:'contain' }} />
        </div>
      )}

      {/* Back + title */}
      <div style={{ marginBottom: 20 }}>
        <button onClick={() => navigate(-1)} style={{ background:'none', border:'none', cursor:'pointer', color:'#16a34a', fontSize:13, fontWeight:600, fontFamily:'inherit', padding:0, display:'flex', alignItems:'center', gap:5, marginBottom:12 }}>
          ← Back to complaints
        </button>
        <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:10 }}>
          <StatusBadge status={c.status} />
          <PriorityBadge priority={c.priority} />
          <span style={{ fontSize:11.5, color:'#9ca3af', display:'flex', alignItems:'center' }}>{c.category}</span>
          <span style={{ fontSize:11, color:'#9ca3af', fontFamily:'JetBrains Mono, monospace', marginLeft:'auto' }}>#{c._id.slice(-8).toUpperCase()}</span>
        </div>
        <h1 style={{ fontSize:20, fontWeight:800, color:'#111827', margin:0, letterSpacing:'-0.3px' }}>{c.title}</h1>
        <div style={{ display:'flex', gap:16, marginTop:8, fontSize:12, color:'#9ca3af' }}>
          <span>👁 {c.viewCount} views</span>
          <span>👍 {c.upvotes?.length || 0} upvotes</span>
          <span>🕐 {format(new Date(c.createdAt), 'MMM d, yyyy · h:mm a')}</span>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {/* LEFT */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div className="card">
            <div className="card-header"><span className="card-title">Description</span></div>
            <div className="card-body">
              <p style={{ fontSize:13.5, color:'#374151', lineHeight:1.7, margin:0 }}>{c.description}</p>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><span className="card-title">Location</span></div>
            <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:10 }}>
              <div style={{ fontSize:13, color:'#374151' }}>📍 {c.location?.address}</div>
              {c.location?.landmark && <div style={{ fontSize:12.5, color:'#6b7280' }}>📌 Near {c.location.landmark}</div>}
              <div style={{ display:'flex', flexWrap:'wrap', gap:7, marginTop:2 }}>
                {c.location?.pincode && <span style={{ fontSize:11.5, fontFamily:'JetBrains Mono, monospace', fontWeight:700, color:'#16a34a', background:'#f0fdf4', border:'1px solid #bbf7d0', padding:'3px 9px', borderRadius:99 }}>{c.location.pincode}</span>}
                {[c.location?.city, c.location?.district, c.location?.state].filter(Boolean).map(v => (
                  <span key={v} style={{ fontSize:11.5, color:'#6b7280', background:'#f9fafb', border:'1px solid #e5e7eb', padding:'3px 9px', borderRadius:99 }}>{v}</span>
                ))}
              </div>
              {lat && lng && (
                <div style={{ height:160, borderRadius:10, overflow:'hidden', border:'1px solid #e5e7eb', marginTop:6 }}>
                  <MapContainer center={[lat,lng]} zoom={16} style={{ height:'100%', width:'100%' }} zoomControl={false} dragging={false} scrollWheelZoom={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                    <Marker position={[lat,lng]}><Popup>{c.location?.address}</Popup></Marker>
                  </MapContainer>
                </div>
              )}
            </div>
          </div>

          {c.adminComment && (
            <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:12, padding:'14px 18px' }}>
              <div style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'#16a34a', marginBottom:8 }}>Official Admin Response</div>
              <p style={{ fontSize:13, color:'#15803d', lineHeight:1.65, margin:0 }}>{c.adminComment}</p>
            </div>
          )}

          <button onClick={upvote} className="btn btn-secondary" style={{ alignSelf:'flex-start' }}>
            👍 Upvote ({c.upvotes?.length || 0})
          </button>
        </div>

        {/* RIGHT */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {c.images?.length > 0 && (
            <div className="card">
              <div className="card-header"><span className="card-title">Photos ({c.images.length})</span></div>
              <div className="card-body">
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                  {c.images.map((img,i) => (
                    <img key={i} src={img.url} onClick={() => setLightbox(i)} style={{ width:'100%', height:120, objectFit:'cover', borderRadius:9, border:'1px solid #e5e7eb', cursor:'pointer', transition:'opacity 0.15s' }}
                      onMouseEnter={e => e.target.style.opacity='0.8'} onMouseLeave={e => e.target.style.opacity='1'} />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header"><span className="card-title">Status Timeline</span></div>
            <div className="card-body">
              <div className="timeline">
                {c.statusHistory?.map((h,i) => (
                  <div key={i} className="timeline-item">
                    <div className="timeline-dot"><div className="timeline-dot-inner" /></div>
                    <div style={{ flex:1, paddingBottom:4 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                        <StatusBadge status={h.status} />
                        <span style={{ fontSize:11, color:'#9ca3af', fontFamily:'JetBrains Mono, monospace' }}>{format(new Date(h.timestamp), 'dd MMM · h:mm a')}</span>
                      </div>
                      {h.comment && <p style={{ fontSize:12.5, color:'#6b7280', lineHeight:1.5, margin:0 }}>{h.comment}</p>}
                      {h.updatedBy && <p style={{ fontSize:11, color:'#9ca3af', marginTop:3 }}>by {h.updatedBy.name} ({h.updatedBy.department || h.updatedBy.role})</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
