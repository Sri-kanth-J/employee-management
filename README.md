# 🏢 Employee Management System (EMS)

A simplified, beginner-friendly full-stack employee management platform built using a Node.js/Express backend REST API, a hosted Supabase PostgreSQL database, and a high-fidelity single-page web administration application.

This project is optimized for developers learning JavaScript backend development. The code is heavily annotated with educational comments.

---

## 🛠️ Technology Stack & Simplified Architecture

To make learning easy, the complex multi-server layout has been simplified into a single, unified codebase:

| Layer | Technology | Role |
|---|---|---|
| **Frontend UI (Admin)** | HTML5 + CSS3 + Vanilla JavaScript | Hosted directly inside the `server/public` folder. Served statically on the same port as the backend. |
| **Backend API** | Express.js (Node.js REST API) | Serves endpoints for auth, attendance, leaves, salaries, and dashboard analytics. |
| **Database** | PostgreSQL (Hosted on **Supabase**) | Zero local database setup required. Connects to your free hosted database cluster. |

---

## 📁 Repository Structure

```
employee-management/
├── server/                 # Express.js backend & static web administration client
│   ├── middleware/         # Authentication & Authorization middlewares (JWT verification)
│   ├── public/             # Web administration dashboard (index.html, styles, JS logic)
│   ├── routes/             # Express API route modules (annotated with explanations)
│   │   ├── attendance.js   # Clock-in / clock-out & attendance log API
│   │   ├── auth.js         # User registration, login, & credentials verification API
│   │   ├── dashboard.js    # Metric aggregates & department analysis API
│   │   ├── employees.js    # Employees registry (CRUD actions)
│   │   ├── leaves.js       # Leave request submission & approval API
│   │   └── salaries.js     # Payroll slip generation & payment status API
│   ├── db.js               # PostgreSQL connection pool manager
│   ├── schema.sql          # DB initialization tables, indices, and seed data
│   ├── .env                # Port, Database URL, and Secret Keys variables
│   └── package.json        # Node.js dependencies configuration
└── README.md               # Main repository documentation (this file)
```

---

## 📂 File-by-File Breakdown

- **`server/index.js`**: Starts the Express server, registers global middleware (cors, express.json), and mounts API endpoints.
- **`server/db.js`**: Connects to the database and replaces the password placeholder dynamically from the environment.
- **`server/init-db.js`**: Script that reads `schema.sql` and loads all tables and seed data automatically.
- **`server/schema.sql`**: Database structure layout containing tables, indexes, and initial seeds.
- **`server/middleware/auth.js`**: Security middleware verifying user tokens (JWT) and authorization roles (Admin vs Employee).
- **`server/routes/auth.js`**: Controls user accounts, credential checks, password hashing, and login token signing.
- **`server/routes/employees.js`**: Manages the employee profile registry (Create, Read, Update, and Delete endpoints).
- **`server/routes/attendance.js`**: Tracks employee clock-in and clock-out logs, calculating lateness automatically.
- **`server/routes/leaves.js`**: Submits leave requests and lets admins review/approve/reject them.
- **`server/routes/salaries.js`**: Computes monthly payrolls and applies deductions for attendance absences.
- **`server/routes/dashboard.js`**: Retrieves analytics aggregates (active counts, present rate, total salaries) and summaries.
- **`server/public/index.html`**: Static web administration dashboard client interfacing with the backend APIs.

---

## 🚀 REST API Reference

All requests and responses use JSON. Authenticated routes require a `Authorization: Bearer <JWT_TOKEN>` header.

### 🔑 Authentication Routes (`/api/auth`)
* **`POST /register`**: Register a new admin or employee user.
* **`POST /login`**: Login user. Returns signed JWT token.
* **`GET /me`**: Fetch credentials and profile data for the current user.

### 👥 Employee Management (`/api/employees`)
* **`GET /`**: List all employees (supports `search`, `department`, `status` parameters).
* **`GET /:id`**: Fetch detailed info for a single employee.
* **`POST /`** *[Admin Only]*: Create a new employee record.
* **`PUT /:id`** *[Admin Only]*: Update an employee record.
* **`DELETE /:id`** *[Admin Only]*: Delete an employee record (cascades associated data).

### ⏰ Attendance Tracker (`/api/attendance`)
* **`GET /`**: Retrieve attendance records.
* **`POST /check-in`**: Register check-in time for today (status set to `Late` if after `09:30 AM`).
* **`POST /check-out`**: Register check-out time for today.
* **`PUT /:id`** *[Admin Only]*: Manually update attendance log status.

### 📅 Leave Operations (`/api/leaves`)
* **`GET /`**: Retrieve leave requests (regular employees only see their own requests).
* **`POST /`**: Submit a new leave request.
* **`PUT /:id`** *[Admin Only]*: Approve or Reject a leave request.

### 💵 Salary & Payroll (`/api/salaries`)
* **`GET /`**: List salary slips.
* **`POST /generate`** *[Admin Only]*: Bulk generate monthly payroll slips. Calculates deductions automatically (deducts 1/30th of base salary per `Absent` day).
* **`PUT /:id`** *[Admin Only]*: Update payment status (`Paid` vs `Pending`).

---

## 🏃 Local Setup & Running Guide

### 1. Configure Environment Variables
In your local files, open and edit the environment variables in `server/.env`:

**`server/.env`**
```env
PORT=5000
DB_PASSWORD=YOUR_SUPABASE_PASSWORD_HERE
DATABASE_URL=postgresql://postgres:${DB_PASSWORD}@db.mrymycvomftvkuryajlr.supabase.co:5432/postgres
JWT_SECRET=super_secret_employee_management_key_2026
```
*(Replace `YOUR_SUPABASE_PASSWORD_HERE` with your actual Supabase database password).*

### 2. Database Setup (Automatic)
We have provided an automatic setup script. After updating your `.env` file, run the following commands to create and seed all tables automatically on Supabase:
```bash
cd server
npm install
npm run init-db
```
*(Alternatively, you can copy the contents of [server/schema.sql](file:///d:/Code/EmployMange/server/schema.sql) and execute it manually in the **SQL Editor** of your Supabase console dashboard).*

### 3. Launch the Server
Start the development server:
```bash
npm run dev
```

The Express server will start up. Open your browser and go to:
👉 **[http://localhost:5000](http://localhost:5000)**

You can now log in using:
* **Username**: `admin`
* **Password**: `admin123`
