import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const validateEmail = e => /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(e)
const validatePhone = p => /^[6-9]\d{9}$/.test(p.replace(/[\s\-+]/g,'').replace(/^91/,''))
const pwRules = pwd => ({ length:pwd.length>=8, upper:/[A-Z]/.test(pwd), lower:/[a-z]/.test(pwd), num:/[0-9]/.test(pwd) })

export default function Register() {
  const { registerUser } = useAuth(); const navigate = useNavigate()
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', confirm:'' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({}); const [touched, setTouched] = useState({})
  const set = k => e => { setForm(p=>({...p,[k]:e.target.value})); setErrors(p=>({...p,[k]:''})) }
  const touch = k => () => setTouched(p=>({...p,[k]:true}))

  const validate = () => {
    const e = {}
    if (!form.name.trim()||form.name.trim().length<2) e.name='Name must be at least 2 characters'
    if (!form.email) e.email='Email is required'
    else if (!validateEmail(form.email)) e.email='Enter a valid email address'
    if (!form.phone) e.phone='Phone number is required'
    else if (!validatePhone(form.phone)) e.phone='Valid 10-digit Indian mobile number required (starts 6–9)'
    if (!form.password) e.password='Password is required'
    else { const r=pwRules(form.password); if(!r.length)e.password='Min 8 characters'; else if(!r.upper)e.password='Include an uppercase letter (A–Z)'; else if(!r.lower)e.password='Include a lowercase letter (a–z)'; else if(!r.num)e.password='Include a number (0–9)' }
    if (!form.confirm) e.confirm='Please confirm your password'
    else if (form.password!==form.confirm) e.confirm='Passwords do not match'
    setErrors(e); return !Object.keys(e).length
  }

  const submit = async e => {
    e.preventDefault(); setTouched({name:true,email:true,phone:true,password:true,confirm:true})
    if (!validate()) return; setLoading(true)
    try { await registerUser({name:form.name,email:form.email,phone:form.phone,password:form.password}); toast.success('Account created! Welcome.'); navigate('/dashboard') }
    catch(err) { toast.error(err.response?.data?.message||'Registration failed') }
    finally { setLoading(false) }
  }

  const rules = pwRules(form.password)

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(circle at 1px 1px,rgba(255,255,255,0.04) 1px,transparent 0)',backgroundSize:'28px 28px' }}/>
        <div style={{ position:'absolute',top:-100,right:-100,width:350,height:350,borderRadius:'50%',background:'rgba(22,163,74,0.12)' }}/>
        <div style={{ position:'relative' }}>
          <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:52 }}>
            <div style={{ width:38,height:38,background:'#16a34a',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            </div>
            <div><div style={{ fontSize:14,fontWeight:700,color:'#fff' }}>SmartCity Portal</div><div style={{ fontSize:10,color:'rgba(255,255,255,0.35)',textTransform:'uppercase',letterSpacing:'0.06em',marginTop:1 }}>Government of India</div></div>
          </div>
          <h1 style={{ fontSize:32,fontWeight:800,color:'#fff',lineHeight:1.2,letterSpacing:'-0.5px',margin:0 }}>Join the<br/><span style={{ color:'#4ade80' }}>SmartCity</span><br/>community.</h1>
          <p style={{ fontSize:13.5,color:'rgba(255,255,255,0.45)',lineHeight:1.7,marginTop:16,maxWidth:280 }}>File civic complaints, track their status, and help build a better city for everyone.</p>
        </div>
        <div style={{ position:'relative' }}>
          {[['📝','File complaints easily'],['📍','Precise GPS location'],['🔔','Get status updates'],['✅','See issues resolved']].map(([i,l])=>(
            <div key={l} style={{ display:'flex',alignItems:'center',gap:10,marginBottom:12 }}>
              <div style={{ width:30,height:30,background:'rgba(255,255,255,0.08)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,flexShrink:0 }}>{i}</div>
              <span style={{ fontSize:13,color:'rgba(255,255,255,0.55)' }}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card anim-up" style={{ maxWidth:440 }}>
          <div className="auth-card-header">
            <h2 style={{ fontSize:18,fontWeight:800,color:'#111827',margin:0 }}>Create Citizen Account</h2>
            <p style={{ fontSize:13,color:'#6b7280',marginTop:4 }}>Register to submit and track civic complaints</p>
          </div>

          <form onSubmit={submit} className="auth-card-body" style={{ display:'flex',flexDirection:'column',gap:14 }}>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12 }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className={`form-input ${errors.name&&touched.name?'error':''}`} placeholder="Ravi Kumar" value={form.name} onChange={set('name')} onBlur={touch('name')} />
                {errors.name&&touched.name&&<span className="form-error">⚠ {errors.name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <div style={{ display:'flex',gap:6 }}>
                  <span style={{ display:'flex',alignItems:'center',padding:'0 10px',background:'#f3f4f6',border:'1.5px solid #d1d5db',borderRadius:8,fontSize:12.5,color:'#6b7280',fontWeight:600,whiteSpace:'nowrap' }}>+91</span>
                  <input className={`form-input ${errors.phone&&touched.phone?'error':''}`} placeholder="9876543210" maxLength={10} value={form.phone} onChange={set('phone')} onBlur={touch('phone')} style={{ flex:1,minWidth:0 }} onKeyPress={e=>{if(!/[0-9]/.test(e.key))e.preventDefault()}} />
                </div>
                {errors.phone&&touched.phone&&<span className="form-error">⚠ {errors.phone}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input type="email" className={`form-input ${errors.email&&touched.email?'error':''}`} placeholder="name@example.com" value={form.email} onChange={set('email')} onBlur={touch('email')} />
              {errors.email&&touched.email?<span className="form-error">⚠ {errors.email}</span>:<span className="form-hint">We'll never share your email with anyone.</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Password *</label>
              <div style={{ position:'relative' }}>
                <input type={showPw?'text':'password'} className={`form-input ${errors.password&&touched.password?'error':''}`} placeholder="Create a strong password" value={form.password} onChange={set('password')} onBlur={touch('password')} style={{ paddingRight:40 }} />
                <button type="button" onClick={()=>setShowPw(!showPw)} style={{ position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#9ca3af',padding:0,fontSize:14 }}>👁</button>
              </div>
              {form.password&&(
                <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'3px 12px',marginTop:8 }}>
                  {[['length','≥ 8 characters'],['upper','Uppercase (A–Z)'],['lower','Lowercase (a–z)'],['num','Number (0–9)']].map(([k,l])=>(
                    <span key={k} style={{ fontSize:11,color:rules[k]?'#16a34a':'#9ca3af',display:'flex',alignItems:'center',gap:5 }}>
                      <span>{rules[k]?'✓':'○'}</span>{l}
                    </span>
                  ))}
                </div>
              )}
              {errors.password&&touched.password&&<span className="form-error" style={{ marginTop:6 }}>⚠ {errors.password}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input type="password" className={`form-input ${errors.confirm&&touched.confirm?'error':''}`} placeholder="Re-enter password" value={form.confirm} onChange={set('confirm')} onBlur={touch('confirm')} />
              {errors.confirm&&touched.confirm&&<span className="form-error">⚠ {errors.confirm}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop:4 }}>
              {loading?<div className="spinner" style={{ width:15,height:15,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff' }}/>:null}
              {loading?'Creating…':'Create Account'}
            </button>
          </form>

          <div className="auth-card-footer" style={{ textAlign:'center',display:'flex',flexDirection:'column',gap:5 }}>
            <p style={{ fontSize:12.5,color:'#6b7280',margin:0 }}>Already registered? <Link to="/login" style={{ color:'#16a34a',fontWeight:700,textDecoration:'none' }}>Sign in</Link></p>
            <p style={{ fontSize:12.5,color:'#6b7280',margin:0 }}>Government official? <Link to="/admin-register" style={{ color:'#d97706',fontWeight:700,textDecoration:'none' }}>Register as Admin →</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
