# 🎓 CampusHub — Campus Event & Club Management Platform

A production-quality full-stack web application for managing campus clubs and events, built with **React + Vite** (frontend) and **Node.js + Express + MongoDB** (backend).

---

## 📸 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| State | Context API + Axios |
| Backend | Node.js, Express.js, MVC architecture |
| Auth | JWT + bcryptjs |
| Database | MongoDB Atlas + Mongoose |
| Docs | Swagger / OpenAPI 3.0 |
| Deploy | Vercel (frontend) + Render (backend) |

---

## 🗂️ Project Structure

```
campus-platform/
├── client/                   # React frontend
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route-level page components
│   │   ├── layouts/          # AuthLayout, DashboardLayout
│   │   ├── routes/           # ProtectedRoute, AdminRoute guards
│   │   ├── services/         # Axios API instance
│   │   ├── context/          # AuthContext (global auth state)
│   │   ├── hooks/            # Custom React hooks
│   │   └── utils/            # Helper utilities
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── server/                   # Express backend
    ├── controllers/          # Business logic
    ├── routes/               # Express route definitions
    ├── models/               # Mongoose schemas
    ├── middleware/            # auth.js, errorHandler.js
    ├── config/               # db.js, swagger.js
    ├── validators/           # express-validator rules
    └── app.js                # Entry point
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas account (free tier works)
- Git

---

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/campus-platform.git
cd campus-platform
```

---

### 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/campus-platform
JWT_SECRET=your_very_long_random_secret_string
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev       # development (nodemon)
npm start         # production
```

API will be live at: `http://localhost:5000`  
Swagger docs at: `http://localhost:5000/api/docs`

---

### 3. Frontend Setup

```bash
cd ../client
npm install
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

App will be live at: `http://localhost:5173`

---

## 👥 User Roles

| Role | Capabilities |
|---|---|
| **student** | Browse/join clubs, register for events, manage profile |
| **clubAdmin** | All student permissions + create clubs, create/manage events |
| **superAdmin** | All permissions + approve/reject clubs, manage all users, view analytics |

---

## 🔑 API Overview

### Auth
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/profile` | Private |
| PUT | `/api/auth/profile` | Private |
| PUT | `/api/auth/change-password` | Private |

### Clubs
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/clubs` | Public |
| GET | `/api/clubs/:id` | Public |
| POST | `/api/clubs` | clubAdmin+ |
| PUT | `/api/clubs/:id` | Owner / superAdmin |
| DELETE | `/api/clubs/:id` | Owner / superAdmin |
| POST | `/api/clubs/join/:id` | Private |
| GET | `/api/clubs/my-clubs` | Private |

### Events
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/events` | Public |
| GET | `/api/events/:id` | Public |
| POST | `/api/events` | clubAdmin+ |
| PUT | `/api/events/:id` | Owner / superAdmin |
| DELETE | `/api/events/:id` | Owner / superAdmin |
| POST | `/api/events/register/:id` | Private |
| GET | `/api/events/my-events` | Private |

### Admin
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/admin/analytics` | superAdmin |
| GET | `/api/admin/users` | superAdmin |
| PUT | `/api/admin/users/:id` | superAdmin |
| DELETE | `/api/admin/users/:id` | superAdmin |
| GET | `/api/admin/clubs` | superAdmin |
| PUT | `/api/admin/clubs/:id/approval` | superAdmin |
| DELETE | `/api/admin/clubs/:id` | superAdmin |

Full interactive docs available at `/api/docs` (Swagger UI).

---

## 🗃️ Database Schema

### User
```js
{ name, email, password(hashed), role, avatar, bio,
  department, year, joinedClubs[], registeredEvents[], isActive }
```

### Club
```js
{ clubName, description, category, logo, coverImage,
  createdBy(ref:User), members[], approvalStatus,
  rejectionReason, socialLinks, isActive }
```

### Event
```js
{ title, description, date, endDate, venue, category,
  banner, capacity, registrationFee, createdBy(ref:User),
  club(ref:Club), registrations[{user,registeredAt}],
  status, tags[], isPublic }
```

---

## 🚀 Deployment

### Backend → Render

1. Push `server/` to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Set build command: `npm install`
4. Set start command: `node app.js`
5. Add environment variables from `.env`

### Frontend → Vercel

1. Push `client/` to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Framework preset: **Vite**
4. Add environment variable: `VITE_API_URL=https://your-render-url.onrender.com/api`

---

## 🔀 Git Commit History (Recommended)

```
feat: initialize project structure
feat: setup express backend with MVC
feat: connect mongodb atlas with mongoose
feat: add user, club, event mongoose models
feat: implement jwt authentication (register/login)
feat: add club CRUD APIs with validation
feat: implement event CRUD and registration flow
feat: add admin APIs (users, clubs, analytics)
feat: add swagger/openapi documentation
feat: initialize react frontend with vite + tailwind
feat: implement auth context and protected routes
feat: build landing page and auth pages
feat: create dashboard layout with sidebar navigation
feat: build clubs page with search and filtering
feat: build events page with status filters
feat: create club detail and event detail pages
feat: add admin dashboard with recharts analytics
feat: add admin user management table
feat: add club approval workflow with rejection modal
feat: build user profile page with edit form
fix: resolve jwt token expiry redirect loop
fix: handle empty states and loading skeletons
refactor: extract reusable card and badge components
docs: update README with deployment instructions
```

---

## 🤖 AI Usage

This project used **Claude (Anthropic)** for:
- Generating boilerplate (models, controllers, routes)
- Tailwind UI component structure
- Swagger JSDoc annotation templates
- Debugging Mongoose virtuals and populate queries

See `AI_USAGE_LOG.md` for detailed prompt log and reflection.

---

## 📄 License

MIT — free to use for academic and personal projects.
