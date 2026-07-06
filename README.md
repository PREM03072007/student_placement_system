# Student Placement Management System (SPS)

An AI-Powered Student Placement Management System built on the MERN stack (React, Node, Express, MongoDB) with secure Role-Based Access Control, automated smart eligibility screening, and local AI modules (Resume keyword parsing, ATS scoring, Career recommendations, and Placement predictions).

---

## Technical Architecture

* **Frontend**: React.js + Vite + Tailwind CSS + Lucide Icons + Recharts
* **Backend**: Node.js + Express.js
* **Database**: MongoDB (Mongoose ODM)
* **Auth**: JSON Web Tokens (JWT) + Role-Based Access Control
* **File Uploads**: Multer (Local PDF storage)
* **AI Modules**: Local heuristic & scoring algorithms (Resume analyzer, Gap matching, and Placement predictions)

---

## Project Structure

```text
SPS/
├── backend/            # Express REST API, Mongoose Models, Multer uploads
│   ├── config/         # DB connection config
│   ├── controllers/    # API Request handlers (Auth, Students, Jobs, Recruiter HR, Admin)
│   ├── middleware/     # Auth checks, Multer PDF checks, Errors handler
│   ├── models/         # MongoDB Schemas
│   ├── routes/         # Express endpoint routes
│   └── services/       # AI Heuristics Engine
├── frontend/           # React SPA Scaffold
│   ├── src/
│   │   ├── components/ # Shared Layout UI elements
│   │   ├── context/    # Global Context Providers (Auth, Theme, Toast)
│   │   ├── layouts/    # Auth and Dashboard layouts
│   │   ├── pages/      # View pages (dashboards, list/details, profiles)
│   │   └── services/   # Client fetch wrapper
│   └── index.html      # HTML root template
└── README.md           # Instructions documentation
```

---

## Setup & Startup Instructions

### 1. Prerequisite: Database
Make sure **MongoDB** is running locally on your computer at `mongodb://127.0.0.1:27017/placement_db`, or configure an external MongoDB Atlas connection URI inside the `backend/.env` file:
```env
MONGODB_URI=your_mongodb_atlas_connection_string
```

### 2. Start the Backend API Server
Navigate to the `backend/` directory, install packages, and start the development server:
```bash
cd backend
npm install
npm run dev
```
* The backend API server will run on port `5000`.
* The server automatically checks and **seeds a default Placement Officer (Admin)** account if none exists.

### 3. Start the Frontend React App
Navigate to the `frontend/` directory, install packages, and start the Vite dev server:
```bash
cd ../frontend
npm install
npm run dev
```
* The frontend Vite server will start on port `5173` (or the next available port) and open in the browser.

---

## Default Administrative Login Credentials

Use the following pre-seeded credentials to log in as the Placement Officer:

* **Role**: Admin (Placement Officer)
* **Email**: `admin@sps.com`
* **Password**: `admin123`

---

## System Workflows

1. **Placement Officer (Admin)**: Logs in, reviews analytics charts, generates reports, and approves newly registered Company HR accounts.
2. **Company HR**: Creates profile details, posts job drives (with min CGPA, allowed departments, and maximum backlogs), reviews candidate applications, shortlists profiles, schedules interviews, and publishes hired selections.
3. **Student**: Creates account, updates profile (skills, projects, certifications), uploads a PDF resume, checks their local ATS resume score, reads AI career recommendations, checks placement prediction chances, and applies to eligible placement job drives (verified by the smart eligibility checker).
