import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const set = k => e => { setForm(p => ({ ...p, [k]: e.target.value })); setErrors(p => ({ ...p, [k]: '' })) }

  const validate = () => {
    const e = {}
    if (!form.email) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address'
    if (!form.password) e.password = 'Password is required'
    setErrors(e); return !Object.keys(e).length
  }

  const submit = async e => {
    e.preventDefault(); if (!validate()) return
    setLoading(true)
    try { const u = await login(form); toast.success(`Welcome back, ${u.name.split(' ')[0]}!`); navigate(u.role === 'admin' ? '/admin' : '/dashboard') }
    catch (err) { toast.error(err.response?.data?.message || 'Incorrect email or password') }
    finally { setLoading(false) }
  }

  const demoLogin = async (email, pw) => {
    setLoading(true)
    try { const u = await login({ email, password: pw }); navigate(u.role === 'admin' ? '/admin' : '/dashboard') }
    catch { toast.error('Demo failed — run: node seed.js') }
    finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      {/* LEFT */}
      <div className="auth-left">
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        <div style={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, borderRadius: '50%', background: 'rgba(22,163,74,0.12)' }} />

        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 52 }}>
            <div style={{ width: 38, height: 38, background: '#16a34a', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>SmartCity Portal</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 1 }}>Government of India</div>
            </div>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgba(22,163,74,0.2)', border: '1px solid rgba(22,163,74,0.35)', borderRadius: 99, padding: '4px 12px', marginBottom: 18 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80' }} />
            <span style={{ fontSize: 10, fontWeight: 700, color: '#4ade80', letterSpacing: '0.07em', textTransform: 'uppercase' }}>Civic Complaint System</span>
          </div>

          <h1 style={{ fontSize: 38, fontWeight: 800, color: '#fff', lineHeight: 1.15, letterSpacing: '-0.8px', margin: 0 }}>
            Report. Track.<br /><span style={{ color: '#4ade80' }}>Resolve.</span>
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', lineHeight: 1.7, marginTop: 16, maxWidth: 310 }}>
            A transparent platform connecting citizens with city authorities to resolve civic issues quickly and accountably.
          </p>
        </div>

        <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { n: '12,400+', l: 'Issues Resolved' },
            { n: '8,200+',  l: 'Active Citizens' },
            { n: '4.2 days', l: 'Avg. Resolution' },
            { n: '15+',     l: 'Cities Covered'  },
          ].map(s => (
            <div key={s.l} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '14px 16px' }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#fff', letterSpacing: '-0.3px' }}>{s.n}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 3 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT */}
      <div className="auth-right">
        <div style={{ width: '100%', maxWidth: 400 }} className="anim-up">
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: '#111827', letterSpacing: '-0.4px', margin: 0 }}>Sign in</h2>
            <p style={{ fontSize: 13.5, color: '#6b7280', marginTop: 5 }}>Access your SmartCity account</p>
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="you@example.com" value={form.email} onChange={set('email')} />
              {errors.email && <span className="form-error">⚠ {errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} className={`form-input ${errors.password ? 'error' : ''}`}
                  placeholder="Your password" value={form.password} onChange={set('password')} style={{ paddingRight: 42 }} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: 0, display: 'flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
              </div>
              {errors.password && <span className="form-error">⚠ {errors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 4 }}>
              {loading ? <div className="spinner" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> : null}
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />
            <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Demo accounts</span>
            <div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: 'Citizen', email: 'ravi@gmail.com', pw: 'Citizen@123', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
              { label: 'Admin',   email: 'admin@smartcity.gov.in', pw: 'Admin@123', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
            ].map(d => (
              <button key={d.email} onClick={() => demoLogin(d.email, d.pw)} disabled={loading}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: d.bg, border: `1px solid ${d.border}`, borderRadius: 9, cursor: 'pointer', fontFamily: 'inherit', transition: 'opacity 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: d.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: '#fff' }}>
                    {d.label.charAt(0)}
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>{d.label} Account</div>
                    <div style={{ fontSize: 11, color: '#6b7280', fontFamily: 'JetBrains Mono, monospace', marginTop: 1 }}>{d.email}</div>
                  </div>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={d.color} strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            ))}
          </div>

          <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 5, textAlign: 'center' }}>
            <p style={{ fontSize: 12.5, color: '#6b7280' }}>New citizen? <Link to="/register" style={{ color: '#16a34a', fontWeight: 700, textDecoration: 'none' }}>Create account</Link></p>
            <p style={{ fontSize: 12.5, color: '#6b7280' }}>Government official? <Link to="/admin-register" style={{ color: '#d97706', fontWeight: 700, textDecoration: 'none' }}>Register as Admin →</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
