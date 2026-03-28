# MERN Auth System — Week 5
### Backend API Integration & Authentication

Full-stack: React + Node.js + Express + MongoDB + JWT

---

## Quick Start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # then edit .env with your MongoDB URI
npm run dev            # runs on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm start              # runs on http://localhost:3000
```

---

## Project Structure

```
mern-auth/
├── backend/
│   ├── config/db.js               # MongoDB connection
│   ├── middleware/authMiddleware.js # JWT protect middleware
│   ├── models/User.js              # Mongoose schema + bcrypt
│   ├── routes/authRoutes.js        # /api/auth/register, /login
│   ├── routes/userRoutes.js        # /api/user/profile (protected)
│   ├── server.js                   # Express entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js           # Auth-aware nav
    │   │   ├── PrivateRoute.js     # Route guard
    │   │   └── Spinner.js
    │   ├── context/AuthContext.js  # Global state (Context API)
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   └── DashboardPage.js    # Protected
    │   ├── services/api.js         # Axios instance
    │   ├── styles/index.css
    │   ├── App.js
    │   └── index.js
    └── package.json
```

## API Endpoints

| Method | Route                  | Access  | Description           |
|--------|------------------------|---------|-----------------------|
| POST   | /api/auth/register     | Public  | Create account        |
| POST   | /api/auth/login        | Public  | Login, returns JWT    |
| GET    | /api/user/profile      | Private | Get user info (JWT)   |
