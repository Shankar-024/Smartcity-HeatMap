import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const validateEmail = e => /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(e)
const validatePhone = p => /^[6-9]\d{9}$/.test(p.replace(/[\s\-+]/g,'').replace(/^91/,''))
const pwRules = pwd => ({ length:pwd.length>=8, upper:/[A-Z]/.test(pwd), lower:/[a-z]/.test(pwd), num:/[0-9]/.test(pwd) })
const DEPTS = ['Roads & Infrastructure','Water & Sanitation','Electricity & Lighting','Solid Waste Management','Drainage & Sewage','Parks & Horticulture','Public Safety','Revenue & Administration','Health Department','Other']

export default function AdminRegister() {
  const { registerAdmin } = useAuth(); const navigate = useNavigate()
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', confirm:'', department:'', employeeId:'', inviteCode:'' })
  const [showPw, setShowPw] = useState(false); const [showCode, setShowCode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({}); const [touched, setTouched] = useState({})
  const set = k => e => { setForm(p=>({...p,[k]:e.target.value})); setErrors(p=>({...p,[k]:''})) }
  const touch = k => () => setTouched(p=>({...p,[k]:true}))

  const validate = () => {
    const e = {}
    if (!form.name.trim()||form.name.trim().length<2) e.name='Name must be at least 2 characters'
    if (!form.email) e.email='Official email is required'
    else if (!validateEmail(form.email)) e.email='Enter a valid email address'
    if (!form.phone) e.phone='Official phone number is required'
    else if (!validatePhone(form.phone)) e.phone='Valid 10-digit Indian mobile required (starts 6–9)'
    if (!form.department) e.department='Please select your department'
    if (!form.password) e.password='Password is required'
    else { const r=pwRules(form.password); if(!r.length)e.password='Min 8 characters'; else if(!r.upper)e.password='Include an uppercase letter'; else if(!r.lower)e.password='Include a lowercase letter'; else if(!r.num)e.password='Include a number' }
    if (form.password!==form.confirm) e.confirm='Passwords do not match'
    if (!form.inviteCode.trim()) e.inviteCode='Admin invite code is required'
    setErrors(e); return !Object.keys(e).length
  }

  const submit = async e => {
    e.preventDefault(); setTouched({name:true,email:true,phone:true,department:true,password:true,confirm:true,inviteCode:true})
    if (!validate()) return; setLoading(true)
    try { await registerAdmin({name:form.name,email:form.email,phone:form.phone,password:form.password,department:form.department,employeeId:form.employeeId,inviteCode:form.inviteCode}); toast.success('Admin account created!'); navigate('/admin') }
    catch(err) { toast.error(err.response?.data?.message||'Registration failed') }
    finally { setLoading(false) }
  }

  const rules = pwRules(form.password)

  return (
    <div className="auth-page">
      <div className="auth-left" style={{ background:'linear-gradient(145deg,#1c1107,#3d2908,#4a3210)' }}>
        <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(circle at 1px 1px,rgba(255,255,255,0.04) 1px,transparent 0)',backgroundSize:'28px 28px' }}/>
        <div style={{ position:'relative' }}>
          <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:52 }}>
            <div style={{ width:38,height:38,background:'#d97706',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div><div style={{ fontSize:14,fontWeight:700,color:'#fff' }}>SmartCity Admin</div><div style={{ fontSize:10,color:'rgba(255,255,255,0.35)',textTransform:'uppercase',letterSpacing:'0.06em',marginTop:1 }}>Government Officials Only</div></div>
          </div>
          <h1 style={{ fontSize:32,fontWeight:800,color:'#fff',lineHeight:1.2,letterSpacing:'-0.5px',margin:0 }}>Admin<br/><span style={{ color:'#fbbf24' }}>Registration</span><br/>Portal</h1>
          <p style={{ fontSize:13.5,color:'rgba(255,255,255,0.45)',lineHeight:1.7,marginTop:16,maxWidth:280 }}>For authorized government officials only. An invite code from your department is required.</p>
        </div>
        <div style={{ position:'relative',padding:'18px',background:'rgba(251,191,36,0.1)',border:'1px solid rgba(251,191,36,0.2)',borderRadius:12 }}>
          <div style={{ fontSize:11,fontWeight:700,color:'#fbbf24',textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:8 }}>Demo Invite Code</div>
          <div style={{ fontSize:20,fontWeight:800,color:'#fbbf24',fontFamily:'JetBrains Mono,monospace',letterSpacing:'0.1em' }}>ADMIN2024</div>
          <div style={{ fontSize:11.5,color:'rgba(255,255,255,0.4)',marginTop:6 }}>Use this code to test admin registration. In production, obtain the code from your IT department.</div>
        </div>
      </div>

      <div className="auth-right" style={{ background:'#f9fafb' }}>
        <div className="auth-card anim-up" style={{ maxWidth:460 }}>
          <div className="auth-card-header" style={{ background:'linear-gradient(135deg,#fffbeb,#fef3c7)', borderBottom:'1px solid #fde68a' }}>
            <h2 style={{ fontSize:18,fontWeight:800,color:'#92400e',margin:0 }}>Government Admin Registration</h2>
            <p style={{ fontSize:13,color:'#b45309',marginTop:4 }}>Fill all required fields accurately</p>
          </div>

          <form onSubmit={submit} className="auth-card-body" style={{ display:'flex',flexDirection:'column',gap:13 }}>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12 }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className={`form-input ${errors.name&&touched.name?'error':''}`} placeholder="Official name" value={form.name} onChange={set('name')} onBlur={touch('name')} />
                {errors.name&&touched.name&&<span className="form-error">⚠ {errors.name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Employee ID</label>
                <input className="form-input" placeholder="BBMP-0123 (optional)" value={form.employeeId} onChange={set('employeeId')} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Department *</label>
              <select className={`form-input ${errors.department&&touched.department?'error':''}`} value={form.department} onChange={set('department')} onBlur={touch('department')}>
                <option value="">Select your department</option>
                {DEPTS.map(d=><option key={d}>{d}</option>)}
              </select>
              {errors.department&&touched.department&&<span className="form-error">⚠ {errors.department}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Official Email *</label>
              <input type="email" className={`form-input ${errors.email&&touched.email?'error':''}`} placeholder="yourname@dept.gov.in" value={form.email} onChange={set('email')} onBlur={touch('email')} />
              {errors.email&&touched.email&&<span className="form-error">⚠ {errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Official Phone *</label>
              <div style={{ display:'flex',gap:6 }}>
                <span style={{ display:'flex',alignItems:'center',padding:'0 10px',background:'#f3f4f6',border:'1.5px solid #d1d5db',borderRadius:8,fontSize:12.5,color:'#6b7280',fontWeight:600,whiteSpace:'nowrap' }}>+91</span>
                <input className={`form-input ${errors.phone&&touched.phone?'error':''}`} placeholder="9845012345" maxLength={10} value={form.phone} onChange={set('phone')} onBlur={touch('phone')} style={{ flex:1,minWidth:0 }} onKeyPress={e=>{if(!/[0-9]/.test(e.key))e.preventDefault()}} />
              </div>
              {errors.phone&&touched.phone&&<span className="form-error">⚠ {errors.phone}</span>}
            </div>

            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12 }}>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <div style={{ position:'relative' }}>
                  <input type={showPw?'text':'password'} className={`form-input ${errors.password&&touched.password?'error':''}`} placeholder="Create password" value={form.password} onChange={set('password')} onBlur={touch('password')} style={{ paddingRight:40 }} />
                  <button type="button" onClick={()=>setShowPw(!showPw)} style={{ position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#9ca3af',fontSize:13 }}>👁</button>
                </div>
                {form.password&&(
                  <div style={{ marginTop:6,display:'flex',flexDirection:'column',gap:2 }}>
                    {[['length','≥ 8 chars'],['upper','Uppercase'],['lower','Lowercase'],['num','Number']].map(([k,l])=>(
                      <span key={k} style={{ fontSize:10.5,color:rules[k]?'#16a34a':'#9ca3af',display:'flex',alignItems:'center',gap:4 }}><span>{rules[k]?'✓':'○'}</span>{l}</span>
                    ))}
                  </div>
                )}
                {errors.password&&touched.password&&<span className="form-error">⚠ {errors.password}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <input type="password" className={`form-input ${errors.confirm&&touched.confirm?'error':''}`} placeholder="Re-enter" value={form.confirm} onChange={set('confirm')} onBlur={touch('confirm')} />
                {errors.confirm&&touched.confirm&&<span className="form-error">⚠ {errors.confirm}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color:'#92400e' }}>🔑 Admin Invite Code *</label>
              <div style={{ position:'relative' }}>
                <input type={showCode?'text':'password'} className={`form-input ${errors.inviteCode&&touched.inviteCode?'error':''}`} placeholder="Enter your invite code" value={form.inviteCode} onChange={set('inviteCode')} onBlur={touch('inviteCode')} style={{ paddingRight:40,fontFamily:'JetBrains Mono,monospace',letterSpacing:'0.1em',background:'#fffbeb',borderColor:'#fde68a' }} />
                <button type="button" onClick={()=>setShowCode(!showCode)} style={{ position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#9ca3af',fontSize:13 }}>👁</button>
              </div>
              {errors.inviteCode&&touched.inviteCode?<span className="form-error">⚠ {errors.inviteCode}</span>:<span className="form-hint" style={{ color:'#b45309' }}>Contact your IT department for the invite code. Demo: ADMIN2024</span>}
            </div>

            <button type="submit" className="btn btn-full btn-lg" disabled={loading} style={{ background:'#d97706',color:'#fff',border:'1px solid #b45309',borderRadius:9,marginTop:4 }}>
              {loading?<div className="spinner" style={{ width:15,height:15,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff' }}/>:null}
              {loading?'Registering…':'Register Admin Account'}
            </button>
          </form>

          <div className="auth-card-footer" style={{ textAlign:'center',display:'flex',flexDirection:'column',gap:5 }}>
            <p style={{ fontSize:12.5,color:'#6b7280',margin:0 }}>Citizen? <Link to="/register" style={{ color:'#16a34a',fontWeight:700,textDecoration:'none' }}>Register here</Link></p>
            <p style={{ fontSize:12.5,color:'#6b7280',margin:0 }}>Already registered? <Link to="/login" style={{ color:'#d97706',fontWeight:700,textDecoration:'none' }}>Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
