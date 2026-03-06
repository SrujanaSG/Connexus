# Connexus — MERN Social Media App

## Prerequisites
- Node.js v18+
- MongoDB Compass (or MongoDB running locally)

---

## Step 1 — MongoDB Setup

1. Open **MongoDB Compass**
2. Connect to: `mongodb://localhost:27017`
3. The `connexus` database is created automatically on first use

**OR use MongoDB Atlas (cloud):**
Replace `MONGO_URI` in `backend/.env` with your Atlas connection string:
```
mongodb+srv://<user>:<password>@cluster.mongodb.net/connexus
```

---

## Step 2 — Start the Backend

```bash
cd backend
npm install
npm run dev
```

You should see:
```
Server on http://localhost:5000
✅ MongoDB Connected: localhost
```

---

## Step 3 — Start the Frontend

Open a **new terminal**:

```bash
cd frontend
npm install
npm start
```

App opens at → **http://localhost:3000**

---

## How It Works

| Layer     | Tech         | Port |
|-----------|-------------|------|
| Frontend  | React (CRA)  | 3000 |
| Backend   | Express.js   | 5000 |
| Database  | MongoDB      | 27017|

The `"proxy": "http://localhost:5000"` in `frontend/package.json` auto-routes all `/api/*` calls to the backend — no CORS config needed on the frontend.

---

## Project Structure

```
connexus/
├── backend/
│   ├── config/db.js
│   ├── middleware/auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Story.js
│   │   └── Message.js
│   ├── routes/
│   │   ├── auth.js      → /api/auth/*
│   │   ├── posts.js     → /api/posts/*
│   │   ├── stories.js   → /api/stories/*
│   │   └── messages.js  → /api/messages/*
│   ├── .env
│   └── server.js
│
└── frontend/
    ├── public/index.html
    └── src/
        ├── api.js
        ├── context/
        │   ├── AuthContext.js
        │   └── ThemeContext.js
        ├── components/
        │   ├── StoryViewer.js
        │   ├── PostModal.js
        │   └── SettingsPanel.js
        ├── pages/
        │   ├── AuthPage.js
        │   └── Home.js
        ├── App.js
        ├── App.css
        └── index.js
```

---

## Features

- ✅ JWT Authentication (signup / login / persistent sessions)
- ✅ MongoDB persistence — all data saved to DB
- ✅ Posts — create, like, comment, delete, infinite scroll
- ✅ Reels — upload videos, like, infinite scroll
- ✅ Stories — grouped, 10s timer, per-slide delete, 24h expiry
- ✅ Direct Messages — real-time text + share posts to DMs
- ✅ Profile — edit username, profile photo
- ✅ 6 Themes (Dark, Light, Cute, Aesthetic, Minimal, Gnarly) — saved per user in DB
- ✅ Custom Backgrounds (18 solid colors + image upload, Feed only / Whole page) — saved per user in DB
- ✅ Glassmorphism sidebar when whole-page BG active
