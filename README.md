# SchemeSaathi — Your Gateway to Government Benefits

> **"The Right Scheme. The Right Guidance. For Everyone."**  
> Generative AI Internship Capstone Project aligned with **UN SDG 1 – No Poverty**.

SchemeSaathi is a full-stack, multilingual, RAG-powered government welfare scheme discovery platform focused on **Indian Central Government** and **Maharashtra State Government** schemes. Citizens can describe their situation in **English, Hindi (हिंदी), or Marathi (मराठी)** to discover relevant schemes, check preliminary eligibility, track required documents, simplify complex guidelines, and follow verified links to official government portals.

---

## Core Principles & Responsible AI

- **Grounded RAG Only:** Uses a curated knowledge base of **18 verified Central & Maharashtra government schemes** across 8 categories. The LLM never invents schemes, deadlines, or URLs.
- **No Guaranteed Approval:** All assessments clearly distinguish preliminary AI guidance (*Likely Eligible*, *More Information Required*, *Likely Not Eligible*) from official government verification. No arbitrary AI confidence percentages.
- **Transparent Demo Mode:** If `GEMINI_API_KEY` or `MONGODB_URI` is not configured, the platform runs in clearly labelled **Demo Mode** and never pretends simulated responses are live AI results.
- **Privacy First:** API keys live strictly on the backend. Accidental 12-digit ID numbers and PAN-like patterns are redacted before AI processing. SchemeSaathi never collects or stores Aadhaar or bank account numbers.

---

## Verified Scheme Knowledge Base (18 Schemes)

| Category | Level | Schemes Included |
| :--- | :--- | :--- |
| **Agriculture** | Central / MH | PM-KISAN, Namo Shetkari Mahasanman Nidhi (NSMNY), PM Fasal Bima Yojana (PMFBY) |
| **Healthcare** | Central / MH | Ayushman Bharat PM-JAY, Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY) |
| **Education** | Central / MH | MahaDBT Rajarshi Shahu EBC Scholarship, NSP PM-USP Central Sector Scholarship (CSSS) |
| **Housing** | Central | PM Awas Yojana – Urban (PMAY-U 2.0), PM Awas Yojana – Gramin (PMAY-G) |
| **Women Empowerment** | Central / MH | Mukhyamantri Majhi Ladki Bahin Yojana, Sukanya Samriddhi Yojana (SSY), Lek Ladki Yojana |
| **Financial Assistance** | Central | PM MUDRA Yojana (PMMY), PM SVANidhi |
| **Employment** | Central / MH | Maharashtra CMEGP, PM Vishwakarma Yojana |
| **Social Welfare** | Central / MH | PM Ujjwala Yojana (PMUY), Sanjay Gandhi Niradhar Anudan Yojana |

Every scheme record stores its official application URL, official information source, eligibility rules, required documents (with where to obtain each), application steps, limitations, helpline, and last verified date.

---

## Technology Stack

**Frontend (`frontend/`)**
- React 18 + Vite + Tailwind CSS
- React Router v6
- Lucide React Icons
- Recharts (category analytics)
- Static EN / HI / MR translation dictionary (`src/utils/translations.js`)

**Backend (`backend/`)**
- Node.js + Express.js
- MongoDB + Mongoose (6 collections: `Users`, `Schemes`, `SavedSchemes`, `EligibilityAssessments`, `DocumentChecklists`, `ChatHistory`)
- Google Gemini REST API (`gemini-2.0-flash` configurable via `GEMINI_MODEL`)
- Retrieval-Augmented Generation (NLP signal extraction + semantic/tag scoring + rule filtering + strict grounded prompts)
- JWT Authentication + `bcryptjs`, `helmet`, `cors`, `express-rate-limit`

---

## Project Structure

```
SchemeSaathi/
├── .env.example
├── package.json
├── README.md
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── assets/            # HeroIllustration.jsx
│       ├── components/        # Logo, StatusBadge, SchemeCard, ModeBanner, LoadingSpinner
│       ├── contexts/          # LanguageContext, AuthContext, AppDataContext
│       ├── hooks/             # useDebounce
│       ├── layouts/           # DashboardLayout (Sidebar + Top Nav + Mobile Drawer)
│       ├── pages/             # Landing, Dashboard, SchemeFinder, Explorer, Detail,
│       │                      # EligibilityChecker, DocumentChecklist, ApplicationGuide,
│       │                      # Assistant (Saathi AI), SavedSchemes, ProfileSettings, AuthModal
│       ├── services/          # api.js
│       └── utils/             # schemesData.js, translations.js, localRagEngine.js, helpers.js
└── backend/
    ├── server.js
    ├── config/                # env.js, db.js
    ├── data/                  # verifiedSchemes.js
    ├── scripts/               # seed.js
    ├── models/                # User, Scheme, SavedScheme, EligibilityAssessment, DocumentChecklist, ChatHistory
    ├── middleware/            # auth.js, errorHandler.js
    ├── services/
    │   ├── eligibilityService.js
    │   ├── schemeRepository.js
    │   └── ai/                # geminiClient.js, prompts.js, ragService.js, aiOrchestrator.js
    ├── controllers/           # Modular request handlers
    ├── routes/                # Express routers
    └── utils/                 # sanitize.js (privacy redaction)
```

---

## Installation & Running Locally

### 1. Install Dependencies
```bash
npm --prefix frontend install
npm --prefix backend install
```

### 2. Configure Environment Variables (Optional for Demo Mode)
Copy `backend/.env.example` to `backend/.env` and fill in your values:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/schemesaathi
JWT_SECRET=your_long_random_secret_here
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```
> Leaving `GEMINI_API_KEY` or `MONGODB_URI` blank automatically runs the app in **Demo Mode** using verified local data.

### 3. Seed MongoDB (When MongoDB is Running)
```bash
npm run seed
```

### 4. Start Backend & Frontend
In Terminal 1:
```bash
npm run dev:backend
```
In Terminal 2:
```bash
npm run dev:frontend
```
Open **http://localhost:5173** in your browser.

### 5. Build Frontend for Production
```bash
npm run build
```

---

## Backend API Documentation

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health, DB connection status, and AI mode (`live` / `demo`) |
| `POST` | `/api/auth/register` | Public | Create user account (requires MongoDB) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/schemes` | Public | List/filter schemes (`?q=&level=&category=`) |
| `GET` | `/api/schemes/categories` | Public | Category counts |
| `GET` | `/api/schemes/:id` | Public | Retrieve single verified scheme |
| `POST` | `/api/ai/find-schemes` | Optional | Multilingual RAG discovery (`query`, `profile`, `language`) |
| `POST` | `/api/ai/check-eligibility` | Optional | Deterministic eligibility assessment (`schemeId`, `answers`) |
| `POST` | `/api/ai/explain-scheme` | Optional | AI Simplifier in EN / HI / MR (`schemeId`, `language`) |
| `POST` | `/api/ai/chat` | Optional | Saathi AI RAG conversational endpoint |
| `GET` | `/api/saved-schemes` | JWT | Get authenticated user's saved schemes |
| `POST` | `/api/saved-schemes` | JWT | Bookmark a scheme |
| `DELETE` | `/api/saved-schemes/:id` | JWT | Remove bookmarked scheme |
| `GET` | `/api/documents/:schemeId` | Optional | Get document checklist for a scheme |
| `PATCH` | `/api/documents/:id/status` | JWT | Update document status (`available` / `pending`) |
| `GET` | `/api/dashboard/stats` | Optional | Live dashboard statistics |
| `GET/PUT/DELETE` | `/api/profile` | JWT | Read, update, or delete citizen profile & data |

---

## Disclaimer

SchemeSaathi is an educational Generative AI capstone project and **not** an official government website. It does not guarantee scheme eligibility or benefit approval. Always verify current guidelines, deadlines, and submit applications exclusively through the linked official government portals.
