# 📄 Smart Document Assistant

> AI-powered PDF analysis platform with text extraction, merge, compress, summarization, key points, Q&A, translation, and RAG chat — built with **Next.js 15** frontend and **FastAPI** backend.

![Python](https://img.shields.io/badge/Python-3.12-blue?logo=python)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi)
![Gemini](https://img.shields.io/badge/Gemini_AI-3.5_Flash-4285F4?logo=google)

## ✨ Features

### 🔓 Free Tools (No Login Required)
- **PDF Text Extraction** — Extract text from any PDF
- **PDF Compression** — Reduce PDF file sizes
- **PDF Merger** — Merge multiple PDFs with drag-and-drop reordering

### 🔐 AI Tools (Login Required)
- **Document Summary** — Executive and one-page summaries
- **Key Points** — Top 10 insights extraction
- **Q&A** — Ask questions about your document
- **Translation** — Summarize in Hindi, Marathi, Tamil
- **RAG Chat** — Chat with your document using FAISS vectors

### 👤 Authentication & Limits
- **Admin**: Full access, no restrictions
- **Normal User**: 2 AI tool uses per day, max 5 unique logins/day
- **PDF Upload**: Max 25MB, up to 50 pages

---

## 📁 Project Structure

```
smart-document-assistant/
├── backend/               # FastAPI Python backend
│   ├── app.py             # Main application entry
│   ├── core/              # Config & settings
│   ├── models/            # Pydantic response models
│   ├── routes/            # API route handlers
│   ├── services/          # Business logic & AI service
│   ├── utils/             # Helpers (prompts, file utils)
│   ├── render.yaml        # Render deployment config
│   └── requirements.txt   # Python dependencies
├── frontend/              # Next.js 15 frontend
│   ├── app/               # App router pages
│   ├── components/        # Reusable UI components
│   ├── lib/               # API client & utilities
│   ├── vercel.json        # Vercel deployment config
│   └── package.json       # Node dependencies
├── .gitignore
├── .env.example           # Environment template
└── README.md
```

---

## 🚀 Prerequisites

- **Python** 3.12+
- **Node.js** 20+
- **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey)

---

## 🛠️ Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/smart-document-assistant.git
cd smart-document-assistant
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env from example
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

Start the backend:
```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

API docs: `http://localhost:8000/docs`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local from example
cp .env.example .env.local

# Start development server
npm run dev
```

Open: `http://localhost:3000`

### 4. Default Admin Login
- **Username:** `admin`
- **Password:** `admin123`

---

## ☁️ Deployment

This project uses a **split deployment** architecture:
- **Frontend** → Vercel (free)
- **Backend** → Render (free)

### Step 1: Deploy Backend on Render

1. Go to [render.com](https://render.com) and sign up / log in
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repo
4. Configure:
   - **Name:** `smart-document-assistant-backend`
   - **Root Directory:** `backend`
   - **Environment:** `Python`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app:app --host 0.0.0.0 --port $PORT`
5. Add **Environment Variables:**
   - `GEMINI_API_KEY` = your API key
   - `GEMINI_MODEL` = `gemini-3.5-flash`
   - `GEMINI_EMBEDDING_MODEL` = `text-embedding-004`
   - `FRONTEND_URL` = (add after Vercel deploy, e.g., `https://your-app.vercel.app`)
6. Click **"Deploy Web Service"**
7. Wait for deployment → Copy the Render URL (e.g., `https://smart-document-assistant-backend.onrender.com`)

### Step 2: Deploy Frontend on Vercel

See detailed step-by-step guide below ⬇️

---

## 🔷 Vercel Deployment — Step-by-Step Guide

### Prerequisites
- GitHub account with the project pushed
- A Render backend URL from Step 1 above

### Step 1: Sign Up / Log In to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click **"Sign Up"** → Choose **"Continue with GitHub"**
3. Authorize Vercel to access your GitHub account

### Step 2: Import Your Project
1. From the Vercel dashboard, click **"Add New..."** → **"Project"**
2. Find your `smart-document-assistant` repository and click **"Import"**

### Step 3: Configure Project Settings
1. **Framework Preset:** Vercel auto-detects Next.js ✅
2. **Root Directory:** Click **"Edit"** → Type `frontend` → Click **"Continue"**
   > ⚠️ This is critical! Your Next.js app is inside the `frontend/` folder, not the root.
3. **Build & Output Settings:** Leave defaults (Vercel reads `vercel.json`)

### Step 4: Add Environment Variable
1. Expand **"Environment Variables"** section
2. Add:
   | Key | Value |
   |-----|-------|
   | `NEXT_PUBLIC_API_BASE_URL` | `https://YOUR-RENDER-URL.onrender.com/api` |
   
   > Replace `YOUR-RENDER-URL` with your actual Render backend URL from Step 1.

### Step 5: Deploy
1. Click **"Deploy"**
2. Wait 1-2 minutes for the build to complete
3. Vercel gives you a URL like `https://smart-document-assistant.vercel.app` 🎉

### Step 6: Update Render CORS (Important!)
1. Go back to your **Render dashboard**
2. Go to your backend service → **Environment**
3. Update `FRONTEND_URL` to your Vercel URL (e.g., `https://smart-document-assistant.vercel.app`)
4. Click **"Save Changes"** — Render will auto-redeploy

### Step 7: Verify
1. Open your Vercel URL
2. Upload a PDF → Try Extract, Compress, Merge (no login needed)
3. Log in as `admin` / `admin123` → Try Summary, Key Points, Chat

---

## 🔄 Redeployment

After pushing code changes to GitHub:
- **Vercel**: Auto-deploys on `git push` to `main` branch
- **Render**: Auto-deploys on `git push` to `main` branch

---

## 🔐 Security Notes

- `.env` files with API keys are **NOT** pushed to GitHub (`.gitignore`)
- Only `.env.example` files with placeholder values are committed
- Admin credentials are hashed with SHA-256
- SQLite database and uploaded files stay local / on Render

---

## 📝 Notes

- PDF tools (extract, compress, merge) work without Gemini API
- AI features require a valid Gemini API key
- Vector stores for RAG chat are stored in `backend/vectors/` and reused
- Free Render tier spins down after 15min of inactivity (first request may be slow)
