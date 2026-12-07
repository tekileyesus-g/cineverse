# CineVerse

A full-stack movie discovery, rating, review, and collection platform built with **Express 5 + MongoDB + Mongoose** on the backend and **React 19 + Vite + Tailwind CSS v4** on the frontend.

---

## Features

- **Movie Discovery & Filtering:** Full-text search across title, director, and synopsis, genre filtering, release year range, minimum rating slider, sorting (`newest`, `oldest`, `title`, `rating`, `popularity`), and pagination.
- **Ratings & Reviews:** 1–10 rating scale with automatic `averageRating` and `ratingCount` aggregation, plus full review creation, editing, and deletion (one review per user per movie).
- **Personal Library:** Track films in your **Watchlist**, mark them as **Watched** (with timestamps), and manage **My Reviews**.
- **Custom Lists:** Create public or private themed collections, add/remove films, and share public list URLs.
- **Personalized Recommendations:** Content-based genre recommendations derived from your highest-rated films, with a popular-movies fallback for new users.
- **User Profiles:** Editable profile bio and avatar URL, plus public member profile pages (`/u/:username`).
- **Admin Dashboard:** Role-protected (`/admin`) catalog management for creating, editing, and deleting movies and genres.

---

## Tech Stack

- **Backend:** Node.js, Express 5, MongoDB, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `dotenv`
- **Frontend:** React 19, Vite 6, React Router v7, Tailwind CSS v4, Lucide React

---

## Project Structure

```text
cineverse/
├── backend/
│   ├── config/          # MongoDB connection (db.js)
│   ├── controllers/     # Route handlers for auth, movies, ratings, reviews, lists, etc.
│   ├── data/            # Seed dataset (134 real movies & 19 genres)
│   ├── middleware/      # JWT protect & adminOnly guards
│   ├── models/          # Mongoose schemas (User, Movie, Genre, Rating, Review, UserMovie, CustomList)
│   ├── routes/          # Express route definitions
│   ├── scripts/         # Seed & test scripts (seedMovies.js)
│   ├── utils/           # JWT helper
│   └── server.js        # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── api/         # Fetch client & endpoint helpers
│   │   ├── components/  # Navbar, MovieCard, PosterImage, StarRatingInput, Modals
│   │   ├── context/     # AuthContext, LibraryContext, ToastContext
│   │   ├── pages/       # Home, Discover, MovieDetail, Library, Lists, Profile, Admin, Auth
│   │   ├── App.jsx      # Router & layout
│   │   └── index.css    # Tailwind v4 Dark Cinema theme
│   ├── index.html
│   └── vite.config.js   # Dev proxy (/api -> http://127.0.0.1:5000)
├── docs/                # Requirements & API testing artifacts
├── .env.example
└── package.json
```

---

## Getting Started

### 1. Prerequisites

- **Node.js** v18+ (tested on v24)
- **MongoDB** (local instance or MongoDB Atlas URI)

### 2. Configure Environment Variables

Copy `.env.example` to `.env` in the project root:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your MongoDB connection string and JWT secret:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/cineverse
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
```

Optional: copy `frontend/.env.example` to `frontend/.env` for production builds pointing to an external API URL (in development, Vite proxies `/api` to `http://127.0.0.1:5000`).

### 3. Install Dependencies

```powershell
# Backend dependencies
npm install

# Frontend dependencies
npm run frontend:install
```

### 4. Seed Real Movie Data (Optional, Recommended)

Populate MongoDB with **134 real movies**, **19 genres**, verified poster URLs, demo critic ratings, and sample reviews (idempotent—safe to run multiple times):

```powershell
npm run seed
```

### 5. Run Locally

Open two terminals from the project root:

```powershell
# Terminal 1 — Backend API (http://127.0.0.1:5000)
npm run dev

# Terminal 2 — Frontend App (http://localhost:5173)
npm run frontend:dev
```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start backend with `nodemon` |
| `npm start` | Start backend with `node` |
| `npm run seed` | Seed 134 movies, 19 genres, ratings, and reviews into MongoDB |
| `npm run frontend:install` | Install frontend dependencies |
| `npm run frontend:dev` | Start Vite frontend dev server |
| `npm run frontend:build` | Build frontend production bundle (`frontend/dist`) |

---

## API Overview

| Prefix | Capabilities |
| --- | --- |
| `/api/auth` | Register, login, current user (`/me`) |
| `/api/movies` | List, discover/search/filter/paginate (`/discover`), get by ID, admin CRUD |
| `/api/genres` | List genres, get by ID, admin CRUD |
| `/api/ratings` | Get movie ratings, create/update/delete user rating (0–10) |
| `/api/reviews` | Get movie reviews, get my reviews, create/update/delete own review |
| `/api/user-movies` | Manage personal watchlist & watched movies |
| `/api/lists` | Create, view, update, delete custom lists & add/remove movies |
| `/api/users` | Get/update own profile (`/me`) & view public profiles (`/:username`) |
| `/api/recommendations` | Personalized content-based or popular movie recommendations |
