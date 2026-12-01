# Smart Study Buddy — Server

Express + Mongoose + Gemini AI backend for Smart Study Buddy.

## Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Configure environment variables in `.env` (see `.env.example`):
   - `PORT=5000`
   - `CLIENT_URL=http://localhost:5173`
   - `MONGODB_URI=...` (local MongoDB or MongoDB Atlas connection string)
   - `FIREBASE_PROJECT_ID=smart-study-buddy-32240`
   - `GEMINI_API_KEY=...` (optional — falls back to deterministic local study notes/tutor/quizzes if unset)
3. Start development server:
   ```bash
   pnpm run dev
   ```

## API Endpoints

- `GET /api/health` — Server and MongoDB status
- `POST /api/auth/sync` — Sync Firebase user profile to MongoDB
- `GET /api/users/me`, `PATCH /api/users/me` — Profile and settings preferences
- `GET /api/dashboard` — Dashboard overview stats, continue learning, weekly progress, recent activity
- `GET /api/progress` — Detailed learning progress & subject breakdown
- `GET /api/materials`, `POST /api/materials`, `GET /api/materials/:id`, `PATCH /api/materials/:id/progress`, `POST /api/materials/:id/summarize`, `DELETE /api/materials/:id`
- `GET /api/tutor/chats`, `POST /api/tutor/chats`, `GET /api/tutor/chats/:id`, `POST /api/tutor/chats/:id/messages`, `DELETE /api/tutor/chats/:id`, `DELETE /api/tutor/chats`
- `GET /api/quizzes`, `POST /api/quizzes/generate`, `GET /api/quizzes/:id`, `POST /api/quizzes/:id/submit`, `DELETE /api/quizzes/:id`

