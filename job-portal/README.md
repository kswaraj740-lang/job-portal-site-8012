# 🚀 TalentFlow — Full-Stack Job Portal

A modern job portal with role-based access, admin approvals, resume uploads, and more.

## 🏗️ Project Structure

```
job-portal/
├── backend/          # Node.js + Express + MongoDB API
│   ├── config/       # Database connection
│   ├── models/       # Mongoose schemas (User, Job, Application)
│   ├── routes/       # API endpoints
│   ├── middleware/   # Auth, upload, role guards
│   └── server.js     # Entry point
│
└── frontend/         # React application
    └── src/
        ├── components/   # Navbar, JobCard, ProtectedRoute
        ├── context/      # Auth context
        ├── pages/        # All page components
        ├── styles/       # Global CSS
        └── utils/        # API helper functions
```

---

## ✨ Features

| Feature | Details |
|---------|---------|
| **Roles** | Job Seeker, Recruiter, Admin |
| **Auth** | JWT-based login/register with role selection |
| **Admin Approval** | Recruiters need admin approval; jobs need admin approval |
| **Job Posting** | Recruiters post jobs with full details, salary, skills |
| **Resume Upload** | Job seekers upload PDF/DOC resumes to profile |
| **Apply/Withdraw** | Apply with cover letter + resume, withdraw anytime |
| **Applicant Review** | Recruiters view applicants, update status |
| **Admin Panel** | Approve/reject recruiters, approve/reject/delete jobs, manage users |
| **Job Search** | Filter by location, category, type, experience level |
| **Pagination** | Server-side pagination for job listings |

---

## 🛠️ Technology Stack

- **Frontend**: React 18, React Router v6, Axios, React Toastify
- **Backend**: Node.js, Express.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (jsonwebtoken) + bcryptjs
- **File Upload**: Multer (PDF/DOC resumes, max 5MB)
- **Styling**: Custom CSS with CSS Variables (dark theme)

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js v16+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Backend Setup

```bash
cd backend
npm install

# Copy and edit environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

npm run dev   # Development with nodemon
# or
npm start     # Production
```

Backend runs on: `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Jobs
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/jobs` | Public — approved jobs |
| GET | `/api/jobs/my` | Recruiter — own jobs |
| GET | `/api/jobs/all` | Admin — all jobs |
| GET | `/api/jobs/:id` | Public |
| POST | `/api/jobs` | Recruiter |
| PUT | `/api/jobs/:id` | Recruiter |
| DELETE | `/api/jobs/:id` | Recruiter/Admin |
| PATCH | `/api/jobs/:id/status` | Admin |

### Applications
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/applications/:jobId` | Job Seeker |
| DELETE | `/api/applications/:jobId` | Job Seeker (withdraw) |
| GET | `/api/applications/my/list` | Job Seeker |
| GET | `/api/applications/job/:jobId` | Recruiter/Admin |
| PATCH | `/api/applications/:id/status` | Recruiter/Admin |

### Resume
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/resume/upload` | Job Seeker |
| GET | `/api/resume/:filename` | Authenticated |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Platform statistics |
| GET | `/api/admin/users` | All users |
| PATCH | `/api/admin/users/:id/approve` | Approve/reject recruiter |
| DELETE | `/api/admin/users/:id` | Delete user |

---

## 👤 Default Admin Setup

To create the first admin, register normally and then update the user role in MongoDB:

```javascript
// In MongoDB shell or Compass:
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin", isApproved: true } }
)
```

---

## 🎨 Design

- **Theme**: Dark UI with purple/pink accent gradient
- **Font**: Syne (headings) + DM Sans (body)
- **Responsive**: Mobile-friendly with hamburger nav
- **Animations**: Subtle hover effects and page load animations
