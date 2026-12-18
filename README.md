# MediMind - Medicine Reminder Application (MERN Stack)

> **Educational project only.** This is a college academic project. It is **not** a medical product and must not be used for real treatment decisions. Use sample data only, never real health details.

## Project Description
MediMind is a full-stack web application where multiple users can register, log in, add their medicines with dosage, date, time and notes, see today's medicines on a dashboard with reminder labels, mark medicines as Taken, and edit or delete them. Every user sees only their own data.

## Project Objective
To build a secure, working MERN Stack application using React, Node.js, Express.js, MongoDB Atlas, Mongoose, bcrypt and JWT, developed with responsible AI assistance.

## Features
- Register / Login / Logout with JWT authentication
- Passwords hashed with bcryptjs
- Protected frontend pages and protected API routes
- Add, view, edit, delete medicines
- Dashboard showing **today's** medicines in time order
- Summary cards: Total Medicines, Due Now, Upcoming, Missed
- Reminder labels (Due Now / Upcoming / Missed / Taken) refreshed every minute
- Mark as Taken (saved in the database)
- Form validation, loading states, error and success messages
- Modern responsive healthcare UI (white + light-blue) with sidebar navigation, top bar and a mobile menu drawer
- Dashboard with welcome banner, statistic cards, Today's Schedule, Next Reminder, Today's Progress and Missed Reminders
- **All Medicines** page showing every date, with search (name, dosage, notes), status filters and sorting
- Loading skeletons and spinners, toast messages, and confirmation dialogs for Delete and Logout
- Automatic logout when the login token expires

## Technologies Used
| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), HTML5, CSS3, JavaScript, React Router, `useState`, `useEffect` |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Security | bcryptjs, JSON Web Token (jsonwebtoken) |
| Communication | REST API, Fetch API, async/await |
| Tools | VS Code, Postman, GitHub |

Extra small packages: `cors` (lets the frontend call the backend) and `dotenv` (reads `.env`).

## Folder Structure
```
medicine-reminder/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/   AppLayout, Sidebar, Navbar, Logo, Icon, ProtectedRoute, ConfirmDialog,
│   │   │                 InputField, PasswordInput, MedicineForm, MedicineCard, MedicineToolbar,
│   │   │                 SummaryCard, StatusBadge, EmptyState, LoadingSkeleton, Spinner
│   │   ├── pages/        Login, Register, AuthShell, Dashboard, AllMedicines, AddMedicine, EditMedicine
│   │   ├── context/      AuthContext.jsx, ToastContext.jsx
│   │   ├── utils/        api.js, reminder.js, helpers.js, useMedicines.js, useNow.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env
│   └── package.json
├── server/
│   ├── config/           db.js
│   ├── models/           User.js, Medicine.js
│   ├── routes/           authRoutes.js, medicineRoutes.js
│   ├── controllers/      authController.js, medicineController.js
│   ├── middleware/       authMiddleware.js
│   ├── server.js
│   ├── .env
│   └── package.json
├── docs/                 Postman guide, AI documentation, viva questions, checklist, deployment
├── .gitignore
└── README.md
```

## Pages
| Route | Page | Access |
|---|---|---|
| `/login` | Login | Public |
| `/register` | Register (with password strength indicator) | Public |
| `/dashboard` | Dashboard: stats, today's schedule, next reminder, progress, missed reminders | Protected |
| `/medicines` | All Medicines: search, filter by status, sort | Protected |
| `/add-medicine` | Add Medicine | Protected |
| `/edit-medicine/:id` | Edit Medicine | Protected |

## Installation

### Prerequisites
Node.js 18+, npm, Git, a free MongoDB Atlas account, Postman.

### Backend Setup
```bash
cd server
npm install
```
Edit `server/.env` (see `.env.example`):
```
PORT=5000
MONGO_URI=<your MongoDB Atlas connection string>
JWT_SECRET=<a long random secret>
```
In Atlas: create a free cluster, create a database user, under **Network Access** allow your IP (or `0.0.0.0/0` for learning), then copy the connection string and add a database name, for example `...mongodb.net/medicine-reminder?retryWrites=true&w=majority`.

Run:
```bash
npm run dev
```
Expected output:
```
Server running on port 5000
MongoDB connected: <cluster-host>
```

### Frontend Setup
```bash
cd client
npm install
npm run dev
```
`client/.env`:
```
VITE_API_URL=http://localhost:5000/api
```
Open http://localhost:5173

## Environment Variables (names only)
| File | Variable |
|---|---|
| server/.env | `PORT`, `MONGO_URI`, `JWT_SECRET` |
| client/.env | `VITE_API_URL` |

`.env` files are listed in `.gitignore` and must never be uploaded to GitHub.

## API Endpoints
Base URL: `http://localhost:5000/api`

| Method | Endpoint | Auth | Description | Success |
|---|---|---|---|---|
| POST | `/auth/register` | No | Register a user | 201 |
| POST | `/auth/login` | No | Login, returns JWT | 200 |
| POST | `/medicines` | Yes | Add medicine | 201 |
| GET | `/medicines` | Yes | List own medicines | 200 |
| GET | `/medicines/:id` | Yes | Get one own medicine | 200 |
| PUT | `/medicines/:id` | Yes | Update own medicine | 200 |
| DELETE | `/medicines/:id` | Yes | Delete own medicine | 200 |
| PATCH | `/medicines/:id/taken` | Yes | Mark as Taken | 200 |

Protected routes need the header `Authorization: Bearer <token>`. Error codes used: 400 bad input, 401 not authenticated / wrong credentials, 404 not found (also used for another user's medicine), 409 duplicate email, 500 server error.

## Database Information
**User:** `name` (String, required), `email` (String, required, unique), `password` (String, required, hashed; never returned by queries).

**Medicine:** `medicineName`, `dosage` (String, required), `date` (Date, required), `time` (String "HH:mm", required), `notes` (String, optional), `status` ("Pending" or "Taken", default Pending), `user` (ObjectId ref User, required).

## Authentication and Security
- Passwords are hashed with **bcryptjs** (10 salt rounds) before saving.
- Login returns a **JWT** (valid 1 day) signed with `JWT_SECRET`.
- `authMiddleware` verifies the token on every medicine route and sets `req.userId` from the **verified token**. The user id is never taken from the request body or URL.
- Every medicine query filters by **both** `_id` and `user`, so changing an id in the URL cannot expose another user's data (the API replies 404).
- `status` and `user` cannot be changed through the update API.
- Password hashes are excluded from all API responses.
- The frontend stores the token in `localStorage` (simple, beginner-friendly; a production app might use httpOnly cookies).

## Reminder Logic
Only `Pending` / `Taken` is stored. The labels are calculated in `client/src/utils/reminder.js` from the **full scheduled date and time** compared with the user's local current time:

| Condition | Label |
|---|---|
| status is Taken | **Taken** (always wins) |
| scheduled time is in the future | **Upcoming** |
| scheduled time arrived, within the last 60 minutes | **Due Now** |
| scheduled time passed more than 60 minutes ago | **Missed** |

The 60-minute window is the constant `DUE_WINDOW_MINUTES` and can be changed. The dashboard re-checks every minute using `useEffect` + `setInterval`. Labels are app notifications only, not medical advice. No email/SMS/push notifications are used.

## Screenshots
Add 4-6 screenshots in a `screenshots/` folder and reference them here:
1. Login page
2. Registration page
3. Dashboard with Due Now / Upcoming / Missed labels
4. Add Medicine page
5. Edit Medicine page
6. Medicine marked as Taken

## Test Login Information (sample, created by registering)
There are no hardcoded users. Register these sample accounts yourself to test:

| Name | Email | Password |
|---|---|---|
| Anu | anu@example.com | Test@1234 |
| Priya | priya@example.com | Test@1234 |

Sample medicines: Anu - Paracetamol, Vitamin C. Priya - Calcium, Sample Medicine.

## Deployment Links
- GitHub repository: `<add link>`
- Live frontend: `<add link>`
- Live backend API: `<add link>`

See `docs/DEPLOYMENT.md` for the steps.

## Disclaimer
This project is for **educational purposes only**. It is not a medical device, gives no medical advice and must not be used to make real treatment decisions.
#   M E D I T R A C K  
 #   M E D I T R A C K  
 #   m e d i t r a c k  
 #   m e d i t r a c k  
 #   m e d i t r a c k  
 