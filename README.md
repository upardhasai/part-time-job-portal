# Part-Time Job Portal

A production-ready MERN starter that helps users discover, apply for, and manage part-time job opportunities. The repository is now split into a clean two-app structure so each side can be installed and deployed independently.

## 🚀 Features
- Secure authentication (JWT + role-based guards)
- Job CRUD with text search and smart filtering
- Job seeker dashboard with saved jobs
- Employer tooling for postings and application management
- Vite + Tailwind UI with protected routes and toast feedback

## 🗂 Project Structure
```
part-time-job-portal/
├── backend/   # Express API (MongoDB models, routes, middleware)
├── frontend/  # React + Vite client
├── README.md  # This file
└── LICENSE
```

## ⚙️ Setup
Clone the repo and install dependencies for both apps:

```bash
git clone https://github.com/<your-username>/part-time-job-portal.git
cd part-time-job-portal

# Backend
cd backend
cp env.example .env   # update secrets + DB URI
npm install
npm run dev           # http://localhost:5001

# Frontend
cd ../frontend
cp .env.example .env  # optional mock toggle
npm install
npm run dev           # http://localhost:3000 (set VITE_API_URL / VITE_USE_MOCK)
```

The backend expects MongoDB running locally at `mongodb://127.0.0.1:27017/part_time_job_portal` unless overridden in `.env`.

## 📄 License
This project is licensed under the [MIT License](LICENSE).
# part-time-job-portal
