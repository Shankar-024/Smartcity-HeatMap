import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import { complaintAPI } from '../../api/index'
import toast from 'react-hot-toast'

function HeatLayer({ points, visible }) {
  const map = useMap(); const ref = useRef(null)
  useEffect(() => {
    if (!visible) { if(ref.current){map.removeLayer(ref.current);ref.current=null}; return }
    if (!points.length) return
    const load = () => new Promise(r => {
      if (window.L?.heatLayer) return r()
      const s = document.createElement('script'); s.src='https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js'; s.onload=r; document.head.appendChild(s)
    })
    load().then(() => {
      if(ref.current) map.removeLayer(ref.current)
      ref.current = window.L.heatLayer(points.map(p=>[p.lat,p.lng,p.intensity||0.5]),
        { radius:40, blur:30, maxZoom:17, gradient:{0.1:'#86efac',0.35:'#3b82f6',0.6:'#f59e0b',0.8:'#f97316',1:'#ef4444'} }).addTo(map)
    })
    return () => { if(ref.current){map.removeLayer(ref.current);ref.current=null} }
  }, [points, visible, map])
  return null
}

const PRI_COLORS = { Critical:'#ef4444', High:'#f97316', Medium:'#f59e0b', Low:'#9ca3af' }
const CAT_COLORS = { 'Roads & Potholes':'#f59e0b','Water Supply':'#3b82f6','Garbage & Sanitation':'#16a34a','Electricity':'#f97316','Drainage & Sewage':'#8b5cf6','Public Safety':'#ef4444','Parks & Recreation':'#22c55e','Noise Pollution':'#ec4899','Other':'#9ca3af' }

export default function HeatmapView() {
  const [points, setPoints] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('heat')
  const [catFilter, setCatFilter] = useState('all')
  const [priFilter, setPriFilter] = useState('all')
  const [stats, setStats] = useState({ byCat:{}, byPri:{}, byStatus:{} })

  useEffect(() => {
    complaintAPI.getHeatmap().then(r => {
      const d = r.data.points; setPoints(d); setFiltered(d)
      const byCat={},byPri={},byStatus={}
      d.forEach(p => { byCat[p.category]=(byCat[p.category]||0)+1; byPri[p.priority]=(byPri[p.priority]||0)+1; byStatus[p.status]=(byStatus[p.status]||0)+1 })
      setStats({byCat,byPri,byStatus})
    }).catch(()=>toast.error('Failed to load heatmap')).finally(()=>setLoading(false))
  },[])

  useEffect(()=>{
    setFiltered(points.filter(p=>(catFilter==='all'||p.category===catFilter)&&(priFilter==='all'||p.priority===priFilter)))
  },[catFilter,priFilter,points])

  return (
    <div className="anim-up" style={{ maxWidth: 1100 }}>
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Analytics</div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>City Issue Heatmap</h1>
        <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{points.length} complaints mapped · Showing {filtered.length}</p>
      </div>

      {/* Top stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
        {[
          { l:'Total',    v:points.length,                    color:'blue' },
          { l:'Critical', v:stats.byPri['Critical']||0,      color:'red' },
          { l:'Pending',  v:stats.byStatus['Pending']||0,    color:'amber' },
          { l:'Resolved', v:stats.byStatus['Resolved']||0,   color:'green' },
        ].map(s => (
          <div key={s.l} className={`stat-card ${s.color}`}>
            <div className="stat-label">{s.l}</div>
            <div className="stat-value">{s.v}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'220px 1fr', gap:16 }}>
        {/* Sidebar */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {/* Mode */}
          <div className="card card-body">
            <div style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'#9ca3af', marginBottom:10 }}>View Mode</div>
            {[{id:'heat',label:'🌡️ Heatmap',desc:'Density gradient'},{id:'dots',label:'📍 Dot Map',desc:'Individual points'}].map(m=>(
              <button key={m.id} onClick={()=>setMode(m.id)} style={{ display:'flex', alignItems:'center', gap:10, width:'100%', padding:'9px 11px', marginBottom:5, border:`1.5px solid ${mode===m.id?'#16a34a':'#e5e7eb'}`, borderRadius:9, background:mode===m.id?'#f0fdf4':'#fff', cursor:'pointer', fontFamily:'inherit', textAlign:'left' }}>
                <span style={{ fontSize:15 }}>{m.label.split(' ')[0]}</span>
                <div>
                  <div style={{ fontSize:12.5, fontWeight:600, color:mode===m.id?'#16a34a':'#374151' }}>{m.label.slice(2)}</div>
                  <div style={{ fontSize:11, color:'#9ca3af' }}>{m.desc}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Category */}
          <div className="card card-body">
            <div style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'#9ca3af', marginBottom:8 }}>Category</div>
            {['all',...Object.keys(CAT_COLORS)].map(cat=>(
              <button key={cat} onClick={()=>setCatFilter(cat)} style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'6px 8px', marginBottom:2, borderRadius:7, border:'none', background:catFilter===cat?'#f0fdf4':'transparent', cursor:'pointer', fontFamily:'inherit', textAlign:'left' }}>
                {cat!=='all'&&<div style={{ width:8,height:8,borderRadius:'50%',background:CAT_COLORS[cat],flexShrink:0 }}/>}
                <span style={{ fontSize:11.5, flex:1, color:catFilter===cat?'#15803d':'#374151' }}>{cat==='all'?'All Categories':cat}</span>
                {cat!=='all'&&<span style={{ fontSize:10.5, color:'#9ca3af', fontWeight:600 }}>{stats.byCat[cat]||0}</span>}
              </button>
            ))}
          </div>

          {/* Priority */}
          <div className="card card-body">
            <div style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'#9ca3af', marginBottom:8 }}>Priority</div>
            {['all','Critical','High','Medium','Low'].map(p=>(
              <button key={p} onClick={()=>setPriFilter(p)} style={{ display:'block', width:'100%', padding:'6px 10px', marginBottom:4, borderRadius:7, border:`1.5px solid ${priFilter===p?(PRI_COLORS[p]||'#16a34a'):'#e5e7eb'}`, background:priFilter===p?((PRI_COLORS[p]||'#16a34a')+'18'):'#fff', cursor:'pointer', fontSize:12.5, fontWeight:600, color:priFilter===p?(PRI_COLORS[p]||'#16a34a'):'#374151', fontFamily:'inherit', textAlign:'left' }}>
                {p==='all'?'All Priorities':p}
              </button>
            ))}
          </div>

          {/* Legend */}
          <div className="card card-body">
            <div style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'#9ca3af', marginBottom:8 }}>Heat Legend</div>
            <div className="heat-legend" style={{ height:10, borderRadius:99 }} />
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, color:'#9ca3af', marginTop:5 }}>
              <span>Low</span><span>High</span>
            </div>
          </div>
        </div>

        {/* Map */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div style={{ height:500, borderRadius:12, overflow:'hidden', border:'1px solid #e5e7eb', boxShadow:'0 1px 3px rgba(0,0,0,0.06)', position:'relative' }}>
            {loading ? (
              <div style={{ height:'100%', background:'#f9fafb', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <div className="spinner" style={{ width:28,height:28,border:'3px solid #e5e7eb',borderTopColor:'#16a34a' }}/>
              </div>
            ) : (
              <MapContainer center={[20.5937,78.9629]} zoom={5} style={{ height:'100%',width:'100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                <HeatLayer points={filtered} visible={mode==='heat'}/>
                {mode==='dots'&&filtered.map((p,i)=>(
                  <CircleMarker key={i} center={[p.lat,p.lng]} radius={p.priority==='Critical'?9:p.priority==='High'?7:5} fillColor={PRI_COLORS[p.priority]||'#9ca3af'} color="#fff" weight={1} fillOpacity={0.85}>
                    <Popup><div style={{ fontSize:12 }}><b>{p.category}</b><br/>Priority: {p.priority}<br/>Status: {p.status}</div></Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            )}
          </div>

          {/* Category breakdown */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:10 }}>
            {Object.entries(stats.byCat).sort(([,a],[,b])=>b-a).slice(0,5).map(([cat,cnt])=>(
              <button key={cat} onClick={()=>setCatFilter(cat===catFilter?'all':cat)}
                className="card" style={{ padding:'12px 14px', border:`1.5px solid ${catFilter===cat?'#16a34a':'#e5e7eb'}`, background:catFilter===cat?'#f0fdf4':'#fff', cursor:'pointer', fontFamily:'inherit', textAlign:'left', transition:'all 0.15s' }}>
                <div style={{ display:'flex',alignItems:'center',gap:6,marginBottom:6 }}>
                  <div style={{ width:8,height:8,borderRadius:'50%',background:CAT_COLORS[cat]||'#9ca3af' }}/>
                  <span style={{ fontSize:10.5,color:'#6b7280',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{cat.split(' ')[0]}</span>
                </div>
                <div style={{ fontSize:20,fontWeight:800,color:'#111827' }}>{cnt}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
