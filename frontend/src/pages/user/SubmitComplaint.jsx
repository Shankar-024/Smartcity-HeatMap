import { useState, useCallback, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import { complaintAPI, geoAPI } from '../../api/index'
import toast from 'react-hot-toast'
import L from 'leaflet'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const CATS=['Roads & Potholes','Water Supply','Garbage & Sanitation','Electricity','Drainage & Sewage','Public Safety','Parks & Recreation','Noise Pollution','Other']
const PRIS=['Low','Medium','High','Critical']

function FlyTo({ pos }) {
  const map = useMap(); const p = useRef(null)
  useEffect(() => { if (pos && pos !== p.current) { map.flyTo([pos.lat,pos.lng],17,{duration:1}); p.current=pos } }, [pos])
  return null
}

function MapClicker({ onPick }) {
  useMapEvents({ click: e => onPick(e.latlng) })
  return null
}

export default function SubmitComplaint() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [geocoding, setGeocoding] = useState(false)
  const [pincodeLoading, setPincodeLoading] = useState(false)
  const [pos, setPos] = useState(null)
  const [images, setImages] = useState([])
  const [pincodeVal, setPincodeVal] = useState('')
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({ title:'', description:'', category:'', priority:'Medium', address:'', landmark:'', pincode:'', city:'', district:'', state:'' })
  const set = k => e => { setForm(p=>({...p,[k]:e.target.value})); setErrors(p=>({...p,[k]:''})) }

  const fillGeo = (components) => {
    const road = [components.road,components.suburb].filter(Boolean).join(', ')
    setForm(p => ({...p, address:p.address||road, landmark:p.landmark||components.landmark||'', pincode:components.pincode||p.pincode||'', city:components.city||p.city||'', district:components.district||p.district||'', state:components.state||p.state||'' }))
    if (components.pincode) setPincodeVal(components.pincode)
  }

  const revGeo = async (lat,lng) => {
    setGeocoding(true)
    try { const r = await geoAPI.reverse(lat,lng); if(r.data.success) fillGeo(r.data.components) }
    catch {} finally { setGeocoding(false) }
  }

  const handleMapClick = async latlng => { setPos(latlng); setErrors(p=>({...p,location:''})); await revGeo(latlng.lat,latlng.lng) }

  const handleGPS = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported')
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      async p => { const ll={lat:p.coords.latitude,lng:p.coords.longitude}; setPos(ll); setErrors(e=>({...e,location:''})); toast.success('GPS location captured!'); await revGeo(ll.lat,ll.lng); setGpsLoading(false) },
      err => { setGpsLoading(false); toast.error({1:'Location permission denied. Allow in browser settings.',2:'Location unavailable.',3:'Location request timed out.'}[err.code]||'GPS error') },
      { enableHighAccuracy:true, timeout:15000, maximumAge:0 }
    )
  }

  const handlePincode = async () => {
    if (!/^\d{6}$/.test(pincodeVal.trim())) return toast.error('Enter a valid 6-digit pincode')
    setPincodeLoading(true)
    try {
      const r = await geoAPI.pincode(pincodeVal.trim())
      if (r.data.success) {
        const ll={lat:r.data.lat,lng:r.data.lng}; setPos(ll); setErrors(e=>({...e,location:''}))
        setForm(p=>({...p,pincode:pincodeVal.trim(),city:r.data.city||p.city,district:r.data.district||p.district,state:r.data.state||p.state}))
        toast.success(`Located: ${r.data.city||r.data.display?.split(',')[0]}`); await revGeo(r.data.lat,r.data.lng)
      }
    } catch(err) { toast.error(err.response?.data?.message||'Pincode not found') }
    finally { setPincodeLoading(false) }
  }

  const onDrop = useCallback(files => { setImages(p => [...p,...files.map(f=>Object.assign(f,{preview:URL.createObjectURL(f)}))].slice(0,5)) }, [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept:{'image/*':[]}, maxFiles:5 })
  const removeImg = i => { URL.revokeObjectURL(images[i].preview); setImages(p=>p.filter((_,j)=>j!==i)) }

  const validate = () => {
    const e = {}
    if (!form.title.trim()||form.title.trim().length<10) e.title='Title must be at least 10 characters'
    if (!form.description.trim()||form.description.trim().length<20) e.description='Description must be at least 20 characters'
    if (!form.category) e.category='Please select a category'
    if (!pos) e.location='Please pin your location on the map, use GPS, or search by pincode'
    if (!form.address.trim()) e.address='Street address is required'
    if (form.pincode&&!/^\d{6}$/.test(form.pincode)) e.pincode='Pincode must be 6 digits'
    setErrors(e); return !Object.keys(e).length
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!validate()) { toast.error('Please fix the errors'); return }
    setSubmitting(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k,v]) => { if(v) fd.append(k,v) })
      fd.append('latitude',pos.lat); fd.append('longitude',pos.lng)
      images.forEach(img => fd.append('images',img))
      await complaintAPI.create(fd)
      toast.success('Complaint submitted successfully!')
      navigate('/complaints')
    } catch(err) { toast.error(err.response?.data?.message||'Submission failed') }
    finally { setSubmitting(false) }
  }

  const P = form.priority

  return (
    <div className="anim-up" style={{ maxWidth: 1000 }}>
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Citizen Portal</div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>Submit a Complaint</h1>
        <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>Report a civic issue with precise location for faster resolution</p>
      </div>

      {P === 'Critical' && (
        <div style={{ marginBottom: 16, padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 18 }}>🚨</span>
          <div><div style={{ fontSize: 13, fontWeight: 700, color: '#dc2626' }}>Critical Priority</div><div style={{ fontSize: 12, color: '#ef4444', marginTop: 2 }}>This will send an immediate alert beep to all admins.</div></div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* LEFT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div className="card-header"><span className="card-title">Complaint Details</span></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input className={`form-input ${errors.title?'error':''}`} placeholder="Clear and specific title (min 10 chars)" value={form.title} onChange={set('title')} maxLength={120} />
                  <div style={{ display:'flex', justifyContent:'space-between' }}>
                    {errors.title ? <span className="form-error">⚠ {errors.title}</span> : <span/>}
                    <span className="form-hint">{form.title.length}/120</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select className={`form-input ${errors.category?'error':''}`} value={form.category} onChange={set('category')}>
                      <option value="">Select…</option>
                      {CATS.map(c => <option key={c}>{c}</option>)}
                    </select>
                    {errors.category && <span className="form-error">⚠ {errors.category}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority *</label>
                    <select className="form-input" value={P} onChange={set('priority')} style={{ borderColor: P==='Critical'?'#ef4444':P==='High'?'#f97316':undefined }}>
                      {PRIS.map(p => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea className={`form-input ${errors.description?'error':''}`}
                    placeholder="Describe the issue in detail — when it started, severity, who is affected…"
                    value={form.description} onChange={set('description')} maxLength={2000}
                    style={{ resize:'none', height:120, lineHeight:1.6 }} />
                  <div style={{ display:'flex', justifyContent:'space-between' }}>
                    {errors.description ? <span className="form-error">⚠ {errors.description}</span> : <span/>}
                    <span className="form-hint">{form.description.length}/2000</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Location fields */}
            <div className="card">
              <div className="card-header"><span className="card-title">Location Details</span></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {/* Pincode search */}
                <div className="form-group">
                  <label className="form-label">Locate by Pincode</label>
                  <div style={{ display:'flex', gap:8 }}>
                    <input className="form-input" placeholder="6-digit pincode e.g. 560001" maxLength={6}
                      value={pincodeVal} onChange={e => setPincodeVal(e.target.value.replace(/\D/g,'').slice(0,6))}
                      onKeyDown={e => e.key==='Enter'&&(e.preventDefault(),handlePincode())} />
                    <button type="button" onClick={handlePincode} disabled={pincodeLoading} className="btn btn-secondary" style={{ flexShrink:0, minWidth:80 }}>
                      {pincodeLoading ? <div className="spinner" style={{ width:13,height:13,border:'2px solid #e5e7eb',borderTopColor:'#374151' }} /> : 'Search'}
                    </button>
                  </div>
                  <span className="form-hint">Enter area PIN code to auto-locate on map</span>
                </div>

                <div className="form-group">
                  <label className="form-label">Street Address *</label>
                  <input className={`form-input ${errors.address?'error':''}`} placeholder="House no., street, road name…" value={form.address} onChange={set('address')} />
                  {errors.address && <span className="form-error">⚠ {errors.address}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Landmark <span style={{ fontWeight:400, textTransform:'none', color:'#9ca3af' }}>(optional)</span></label>
                  <input className="form-input" placeholder="Near hospital, school, bus stop, signal…" value={form.landmark} onChange={set('landmark')} />
                </div>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }}>
                  <div className="form-group">
                    <label className="form-label">Pincode</label>
                    <input className={`form-input ${errors.pincode?'error':''}`} placeholder="560001" maxLength={6} value={form.pincode} onChange={set('pincode')} onKeyPress={e=>{if(!/[0-9]/.test(e.key))e.preventDefault()}} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input className="form-input" placeholder="City" value={form.city} onChange={set('city')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input className="form-input" placeholder="State" value={form.state} onChange={set('state')} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {/* Map */}
            <div className="card">
              <div className="card-header">
                <span className="card-title">Pin Location *</span>
                <button type="button" onClick={handleGPS} disabled={gpsLoading} className="btn btn-primary btn-sm">
                  {gpsLoading ? <div className="spinner" style={{ width:12,height:12,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff' }} /> : '📍'}
                  {gpsLoading ? 'Getting GPS…' : 'Live GPS'}
                </button>
              </div>
              <div className="card-body">
                {errors.location && <div style={{ marginBottom:10, padding:'8px 12px', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:8, fontSize:12, color:'#dc2626' }}>⚠ {errors.location}</div>}
                <div style={{ height:260, borderRadius:10, overflow:'hidden', border:'2px solid', borderColor:errors.location?'#ef4444':'#e5e7eb', transition:'border-color 0.15s', position:'relative' }}>
                  <MapContainer center={pos?[pos.lat,pos.lng]:[12.9716,77.5946]} zoom={pos?16:12} style={{ height:'100%',width:'100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                    <MapClicker onPick={handleMapClick}/>
                    {pos && <><FlyTo pos={pos}/><Marker position={[pos.lat,pos.lng]}><Popup>{form.address||'Selected location'}</Popup></Marker></>}
                  </MapContainer>
                  {geocoding && (
                    <div style={{ position:'absolute',inset:0,background:'rgba(255,255,255,0.75)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000,borderRadius:10 }}>
                      <div style={{ display:'flex',alignItems:'center',gap:8,background:'#fff',padding:'8px 16px',borderRadius:8,boxShadow:'0 2px 8px rgba(0,0,0,0.1)',fontSize:13,color:'#374151' }}>
                        <div className="spinner" style={{ width:14,height:14,border:'2px solid #e5e7eb',borderTopColor:'#16a34a' }}/>Fetching address…
                      </div>
                    </div>
                  )}
                </div>
                <div style={{ marginTop:8, fontSize:12, color:pos?'#16a34a':'#9ca3af', display:'flex', alignItems:'center', gap:6 }}>
                  <span>{pos ? '✓' : '○'}</span>
                  {pos ? `${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)} · Click map to reposition` : 'Click map to pin · Use GPS · Or search pincode above'}
                </div>
              </div>
            </div>

            {/* Photos */}
            <div className="card">
              <div className="card-header"><span className="card-title">Evidence Photos <span style={{ fontWeight:400,color:'#9ca3af' }}>(up to 5)</span></span></div>
              <div className="card-body">
                <div {...getRootProps()} style={{ border:`2px dashed ${isDragActive?'#16a34a':'#d1d5db'}`, borderRadius:10, padding:'24px 16px', textAlign:'center', cursor:'pointer', background:isDragActive?'#f0fdf4':'#f9fafb', transition:'all 0.15s' }}>
                  <input {...getInputProps()} />
                  <div style={{ fontSize:24, marginBottom:6 }}>📷</div>
                  <div style={{ fontSize:13, fontWeight:500, color:isDragActive?'#16a34a':'#6b7280' }}>{isDragActive?'Drop here…':'Drag & drop or click to upload'}</div>
                  <div style={{ fontSize:11.5, color:'#9ca3af', marginTop:4 }}>JPG, PNG, WebP — max 5 MB each</div>
                </div>
                {images.length > 0 && (
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginTop:12 }}>
                    {images.map((img,i) => (
                      <div key={i} style={{ position:'relative', aspectRatio:'1', borderRadius:9, overflow:'hidden', border:'1px solid #e5e7eb' }}>
                        <img src={img.preview} style={{ width:'100%',height:'100%',objectFit:'cover' }} />
                        <button type="button" onClick={()=>removeImg(i)} style={{ position:'absolute',top:5,right:5,background:'rgba(0,0,0,0.6)',border:'none',borderRadius:'50%',width:22,height:22,cursor:'pointer',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontFamily:'inherit' }}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={submitting}>
              {submitting ? <div className="spinner" style={{ width:16,height:16,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff' }}/> : '📤'}
              {submitting ? 'Submitting…' : 'Submit Complaint'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
