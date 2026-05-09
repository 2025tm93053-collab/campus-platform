# Architecture — CampusHub

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                        │
│                                                                 │
│   React + Vite + Tailwind CSS                                   │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│   │  Pages   │  │ Layouts  │  │ Context  │  │   Services   │  │
│   │ Landing  │  │Dashboard │  │ AuthCtx  │  │  api.js      │  │
│   │ Login    │  │ AuthLayout│  │          │  │  (Axios)     │  │
│   │ Register │  │          │  │          │  │              │  │
│   │ Dashboard│  └──────────┘  └──────────┘  └──────────────┘  │
│   │ Clubs    │                                                  │
│   │ Events   │  ┌──────────────────────────────────────────┐   │
│   │ Admin    │  │           React Router v6                │   │
│   │ Profile  │  │  ProtectedRoute  │  AdminRoute           │   │
│   └──────────┘  └──────────────────────────────────────────┘   │
└──────────────────────────────┬──────────────────────────────────┘
                               │ HTTPS / REST API (JSON)
                               │ Authorization: Bearer <JWT>
┌──────────────────────────────▼──────────────────────────────────┐
│                      SERVER (Node.js / Express)                 │
│                                                                 │
│   app.js                                                        │
│   ├── CORS middleware                                           │
│   ├── Morgan (request logging)                                  │
│   ├── express.json()                                            │
│   ├── Swagger UI  (/api/docs)                                   │
│   │                                                             │
│   ├── /api/auth   → authRoutes   → authController              │
│   ├── /api/clubs  → clubRoutes   → clubController              │
│   ├── /api/events → eventRoutes  → eventController             │
│   └── /api/admin  → adminRoutes  → adminController             │
│                                                                 │
│   Middleware Pipeline:                                          │
│   Request → CORS → JSON Parse → protect() → authorize() → Ctrl │
│                                                                 │
│   Error Flow:                                                   │
│   Controller → next(err) → errorHandler middleware              │
└──────────────────────────────┬──────────────────────────────────┘
                               │ Mongoose ODM
┌──────────────────────────────▼──────────────────────────────────┐
│                        MongoDB Atlas                            │
│                                                                 │
│   Collections: users │ clubs │ events                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## Authentication Flow

```
1. User submits login form
         │
         ▼
2. POST /api/auth/login
   → Validate email/password (express-validator)
   → Find user by email (select +password)
   → bcrypt.compare(password, hash)
   → jwt.sign({ id }, JWT_SECRET, { expiresIn })
         │
         ▼
3. Server returns { token, user }
         │
         ▼
4. Client stores token in localStorage
   Sets axios default header: Authorization: Bearer <token>
   Stores user in AuthContext state
         │
         ▼
5. Subsequent requests:
   axios interceptor → reads token → adds header
         │
         ▼
6. Server middleware (protect):
   → Extracts token from header
   → jwt.verify(token, JWT_SECRET)
   → User.findById(decoded.id)
   → Attaches to req.user
   → Calls next()
```

---

## Frontend Component Hierarchy

```
App
├── AuthLayout (Outlet)
│   ├── LoginPage
│   └── RegisterPage
│
├── ProtectedRoute
│   └── DashboardLayout (Outlet)
│       ├── Dashboard
│       ├── ClubsPage
│       ├── ClubDetailPage
│       ├── CreateClubPage
│       ├── EventsPage
│       ├── EventDetailPage
│       ├── CreateEventPage
│       ├── ProfilePage
│       └── AdminRoute (Outlet)          ← superAdmin only
│           ├── AdminDashboard
│           ├── AdminUsersPage
│           └── AdminClubsPage
│
├── LandingPage
└── NotFoundPage
```

---

## Request/Response Format

### Success Response
```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Human-readable error"
}
```

### Validation Error Response
```json
{
  "success": false,
  "errors": [
    { "field": "email", "msg": "Valid email is required" }
  ]
}
```

---

## Deployment Architecture

```
GitHub Repository
      │
      ├──── client/ ──────→ Vercel
      │                      (Auto-deploy on push to main)
      │                      VITE_API_URL=https://api.render.com/api
      │
      └──── server/ ──────→ Render
                             (Web Service, Node 18)
                             MONGODB_URI=mongodb+srv://...
                             JWT_SECRET=...
```
