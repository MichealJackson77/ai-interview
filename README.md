# InterviewAI – AI-Powered Mock Interview Platform

Build, practice, and master technical, coding, and HR interviews with AI-generated questions and personalized feedback.

## Tech Stack

- **Backend:** FastAPI (Python)
- **Frontend:** React + Vite + TypeScript + Tailwind CSS
- **Database:** PostgreSQL
- **Auth:** JWT
- **AI:** Google Gemini API

## Project Structure

```
├── backend/
│   ├── main.py                # FastAPI entrypoint
│   ├── config.py              # Settings (env)
│   ├── database.py            # SQLAlchemy engine & session
│   ├── requirements.txt       # Python dependencies
│   ├── models/                # SQLAlchemy models
│   ├── schemas/               # Pydantic schemas
│   ├── routers/               # API route handlers
│   ├── services/              # Business logic + AI
│   └── utils/                 # Security helpers
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── pages/             # Login, Register, Dashboard, Interview, Feedback, Profile
│       ├── components/        # Navbar
│       ├── lib/               # API client + Auth context
│       └── types/             # TypeScript interfaces
└── README.md
```

## Setup Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

## Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Create `.env` in the backend folder:

```env
DATABASE_URL=postgresql://user:password@localhost/interviewai_db
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
GEMINI_API_KEY=your-google-gemini-api-key
UPLOAD_DIR=uploads
```

## Deploy

- **Backend:** Railway / Render (Python + PostgreSQL)
- **Frontend:** Vercel / Netlify (static build)

## Features

- User authentication (register/login)
- Resume upload & AI analysis
- Technical, coding, HR, and mixed interviews
- AI-generated personalized questions
- Real-time answer evaluation
- Comprehensive performance reports
- Progress tracking over time
- Learning recommendations
