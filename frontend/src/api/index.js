import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 30000 })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('sc_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sc_token')
      localStorage.removeItem('sc_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  registerUser:  d => api.post('/auth/register', d),
  registerAdmin: d => api.post('/auth/register-admin', d),
  login:         d => api.post('/auth/login', d),
  getMe:         () => api.get('/auth/me'),
  updateProfile: d => api.put('/auth/profile', d),
  changePassword:d => api.put('/auth/change-password', d),
}

export const complaintAPI = {
  create:     fd => api.post('/complaints', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll:     p => api.get('/complaints', { params: p }),
  getOne:     id => api.get(`/complaints/${id}`),
  delete:     id => api.delete(`/complaints/${id}`),
  upvote:     id => api.post(`/complaints/${id}/upvote`),
  getHeatmap: () => api.get('/complaints/heatmap'),
}

export const adminAPI = {
  getStats:         () => api.get('/admin/stats'),
  getAlerts:        () => api.get('/admin/alerts'),
  getAllComplaints:  p => api.get('/admin/complaints', { params: p }),
  updateStatus:     (id, d) => api.put(`/admin/complaints/${id}/status`, d),
  getUsers:         p => api.get('/admin/users', { params: p }),
  toggleUser:       id => api.put(`/admin/users/${id}/toggle`),
}

export const geoAPI = {
  reverse: (lat, lng) => api.get('/geo/reverse', { params: { lat, lng } }),
  pincode: code => api.get('/geo/pincode', { params: { code } }),
}

export default api
