# 🏛️ SmartCity v3 — Professional Civic Complaint Portal

A clean, professional, light-themed full-stack system for citizen complaint management with separate admin registration, real-time GPS/pincode location, admin resolve workflow, and validated forms throughout.

---

## ✅ Everything Fixed & Added in v3

| Feature | Details |
|---|---|
| **Separate Admin Registration** | `/admin-register` with invite code, department, employee ID |
| **Light Professional UI** | Plus Jakarta Sans font, clean whites/slates, no dark theme |
| **Email Validation** | Regex validation with real-time error messages |
| **Phone Validation** | 10-digit Indian mobile (starts 6–9), server + client side |
| **Password Strength** | 8+ chars, uppercase, lowercase, number — live visual indicators |
| **Live GPS** | High-accuracy geolocation, proper error messages for each failure case |
| **Pincode Search** | 6-digit PIN → map flies to location + auto-fills address details |
| **Reverse Geocoding** | Map click → auto-fills address, city, state, pincode, landmark |
| **Landmarks** | "Near hospital / junction / bus stop" field |
| **Admin Resolve** | 4-status modal: Pending / In Progress / Resolved / Rejected |
| **Admin Comment** | Required comment for every status update |
| **Real Dashboard Stats** | Today / This Week / This Month / Avg resolution time (real DB data) |
| **Beep Alert** | 3-tone audio alert when new Critical complaints arrive |
| **Bell Notifications** | 30-second polling, dropdown with complaint list |
| **Admin/Citizen Tabs** | Users page shows both in separate tabs |

---

## 🚀 Quick Start

### 1. Install

```bash
# Backend
cd smartcity3/backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure `.env`

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/smartcity3
JWT_SECRET=your_very_long_random_secret_min_32_characters
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
ADMIN_INVITE_CODE=ADMIN2024
```

### 3. Seed Demo Data

```bash
cd backend
node seed.js
```

### 4. Run

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Open **http://localhost:5173**

---

## 👤 Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@smartcity.gov.in | Admin@123 |
| Admin 2 | priya.admin@smartcity.gov.in | Admin@123 |
| Citizen | ravi@gmail.com | Citizen@123 |
| Citizen 2 | anitha@gmail.com | Citizen@123 |

**Admin Invite Code (for /admin-register):** `ADMIN2024`

---

## 🗺️ Location Features

### Live GPS
- Click "Use Live GPS" → browser asks for permission → high-accuracy fix
- Map flies to location, all address fields auto-fill via OpenStreetMap Nominatim
- Error messages: permission denied / position unavailable / timeout

### Pincode Search
- Type 6-digit Indian PIN → press Enter or click Find
- Map flies to pincode area, city/state/district auto-fill

### Map Click
- Click anywhere on map → pin drops → address auto-fills via reverse geocode

### Landmark Field
- Free-text: "Near Apollo Hospital", "Opposite Brigade Junction signal"
- Shown in admin complaint table and citizen complaint detail

---

## 🔐 Validation Rules

### Email
- Format: `user@domain.tld`
- Validated both client-side and server-side

### Phone
- Must be 10-digit Indian mobile number
- First digit must be 6, 7, 8, or 9
- Accepts formats: `9876543210`, `+91 9876543210`, `+919876543210`

### Password
- Minimum 8 characters
- At least 1 uppercase letter (A–Z)
- At least 1 lowercase letter (a–z)
- At least 1 number (0–9)
- Live strength indicator shown during registration

---

## 🔌 API Reference

### Auth
```
POST /api/auth/register          → citizen registration
POST /api/auth/register-admin    → admin registration (requires inviteCode)
POST /api/auth/login             → both roles
GET  /api/auth/me                → get current user
PUT  /api/auth/profile           → update name/phone
PUT  /api/auth/change-password   → change password
```

### Complaints
```
GET  /api/complaints/heatmap     → public heatmap data
GET  /api/complaints             → my complaints (auth)
POST /api/complaints             → create (multipart/form-data)
GET  /api/complaints/:id         → detail
DEL  /api/complaints/:id         → delete
POST /api/complaints/:id/upvote  → toggle upvote
```

### Admin
```
GET /api/admin/stats             → real dashboard statistics
GET /api/admin/alerts            → critical/high pending complaints
GET /api/admin/complaints        → all complaints with filters
PUT /api/admin/complaints/:id/status → update status + comment
GET /api/admin/users?role=user   → citizen list
GET /api/admin/users?role=admin  → admin list
PUT /api/admin/users/:id/toggle  → activate/deactivate
```

### Geocoding (no auth)
```
GET /api/geo/reverse?lat=12.97&lng=77.59  → address from coordinates
GET /api/geo/pincode?code=560001          → coordinates from PIN
```

---

## 🚀 Deployment

### Backend → Railway / Render
- Set all `.env` variables in dashboard
- Build: `npm install`
- Start: `npm start`

### Frontend → Vercel
```bash
cd frontend && npm run build
# upload dist/ to Vercel
```

Add `vercel.json`:
```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

Update `vite.config.js` proxy target to deployed backend URL for production.
