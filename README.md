# 🎓 SMART CAMPUS LOST & FOUND — AI-POWERED PLATFORM

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini-8E75FF?logo=google&logoColor=white)](https://ai.google.dev/)
[![Firebase](https://img.shields.io/badge/Backend-Firebase-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Design-Tailwind%20CSS-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

An intelligent, full-stack, production-quality college campus Lost & Found web application.

---

## 🌟 The Core Feature: Automated AI Notification Engine

> **WHEN A PERSON REPORTS THAT THEY FOUND AN ITEM, THE AI AUTOMATICALLY ANALYZES THAT FOUND ITEM, COMPARES IT WITH EXISTING LOST-ITEM REPORTS, IDENTIFIES POTENTIAL MATCHES, AND AUTOMATICALLY NOTIFIES/MESSAGES THE PERSON WHO REPORTED THE ITEM LOST.**

- 🚫 **The finder does NOT have to manually search for the owner.**
- 🚫 **The finder does NOT have to manually message the lost person.**
- ⚡ **The application automatically performs the matching and notification workflow.**

```
FOUND REPORT (Student B)
       ↓
GEMINI MULTIMODAL AI ANALYSIS (Extracts brand, colors, damage, markings)
       ↓
QUERY ACTIVE LOST REPORTS
       ↓
CANDIDATE COMPARISON & WEIGHTED SCORING (Visual 35%, Semantic 25%, Features 15%, Location 15%, Time 10%)
       ↓
MATCH SCORE >= 80%?
       ↓
AUTOMATIC SYSTEM IN-APP NOTIFICATION TO LOST PERSON (Student A)
       ↓
STUDENT A REVIEWS SIDE-BY-SIDE MATCH & AI REASONING
       ↓
OWNERSHIP VERIFICATION QUESTIONNAIRE (Distinctive proof & safe chat)
       ↓
ITEM RETURNED & CASE RESOLVED
```

---

## 🚀 Key Features

1. **Multimodal AI Item Analysis**:
   - Analyzes item descriptions and photos using Google Gemini (`gemini-1.5-flash` / `gemini-2.0-flash`).
   - Extracts structured characteristics: `itemType`, `category`, `colors`, `brand`, `model`, `visibleText`, `distinctiveFeatures`, `visualCharacteristics`.
2. **Conservative & Explainable AI Matching**:
   - Multi-signal weighted algorithm: Visual (35%), Semantic (25%), Distinctive Details (15%), Campus Location (15%), Time Delta (10%).
   - Conservative confidence scoring: Generic matching items (e.g. two plain black bags) receive conservative scores (<70%), while unique markings, tears, stickers, and brand overlap create strong matches (80-98%).
   - Returns detailed reasoning list ("Why we think this may match") and discrepancies list.
3. **Instant Automated In-App Notifications**:
   - Directly created for the owner of the matching lost report.
   - Harmonic audio chime and real-time floating toast alerts.
4. **Ownership Verification & Claim Workflow**:
   - Structured verification questions (distinctive marks, secret inside contents, serial numbers, loss circumstances).
   - Status progression lifecycle: `PENDING` → `UNDER REVIEW` → `APPROVED` → `RETURNED` → `RESOLVED`.
5. **Private Safe Chat**:
   - Internal messaging between claimant and finder/security without exposing personal phone numbers or email addresses.
6. **Campus Admin Control Center**:
   - Moderate reports, audit AI matches, review claim verification answers, and manage campus zones.
7. **AI Natural Language Search & Quality Assistant**:
   - Natural language search query parsing (e.g. *"lost black backpack in library yesterday"*).
   - Quality assistant widget providing live tips for vague descriptions.
8. **Resilient Offline / Fallback Architecture**:
   - Deterministic Jaccard token similarity & feature-weighted fallback engine ensuring the app never crashes even if AI API quota is exhausted.

---

## 🏗️ System Architecture

```
promptwar/
├── server/                       # Node.js + Express Backend (AI Proxy & Engine)
│   ├── geminiService.ts          # Server-Side Google Gemini Multimodal Integration
│   ├── fallbackMatching.ts       # Deterministic Feature & Jaccard Fallback Engine
│   ├── matchingService.ts        # Central Automated Matching & Notification Pipeline
│   └── index.ts                  # Express REST API Endpoints (/api/ai/*, /api/matching/*)
├── src/                          # Frontend (React 18 + TypeScript + Vite)
│   ├── components/
│   │   ├── layout/               # Navbar, Footer
│   │   ├── common/               # ConfidenceMeter, PhotoUploader, AIQualityTip, ReportCard, Toast
│   │   └── claims/               # VerificationClaimModal
│   ├── context/
│   │   ├── AuthContext.tsx       # Auth & 1-Click Demo Persona Switcher (Student A, Student B, Admin)
│   │   ├── NotificationContext.tsx# Real-Time Notifications, Web Audio Chime, Toast Alert
│   │   └── ReportContext.tsx     # State Manager for Reports, Matches, Claims & Chat
│   ├── lib/
│   │   ├── api.ts                # Frontend client calling backend AI endpoints
│   │   ├── clientMatchingFallback.ts # Client-side fallback pipeline
│   │   ├── firebase.ts           # Firebase SDK setup + offline bridge
│   │   └── mockData.ts           # Campus locations, categories, demo users, seed dataset
│   ├── pages/                    # Home, ReportLost, ReportFound, Browse, Matches, Claims, Admin, etc.
│   ├── types/                    # Domain models (Report, Match, Claim, Notification, User)
│   └── __tests__/                # Vitest Automated Test Suite (Matching engine, Negative tests, Auth)
├── firestore.rules               # Production Firestore Security Rules
├── storage.rules                 # Production Storage Security Rules
├── firebase.json                 # Firebase Hosting & Database configuration
└── .env.example                  # Environment Variables template
```

---

## 🔑 Security Highlights

- 🔒 **Zero Client Secret Leakage**: The Google Gemini API key is isolated strictly on the backend server (`server/index.ts`) and is **never** bundled or exposed in client JavaScript.
- 🛡️ **Role-Based Access Control**: Normal students cannot access admin pages or modify admin roles.
- 📜 **Strict Firestore Security Rules**: Enforces report ownership, private notifications, authenticated claim reviews, and protected conversations.

---

## ⚙️ Setup & Local Development

### 1. Prerequisites
- Node.js v18+ (v20+ recommended)
- Google Gemini API Key (Free tier from [Google AI Studio](https://aistudio.google.com/))
- (Optional) Firebase Project for live cloud deployment

### 2. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Populate your server-side Gemini API key in `.env`:
```env
PORT=3001
GEMINI_API_KEY=your_actual_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
AI_AUTO_NOTIFY_THRESHOLD=80
```

> **Note**: If `GEMINI_API_KEY` is not provided or quota is exceeded, the application automatically runs in transparent deterministic fallback mode with zero crashes.

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Automated Tests
```bash
npm test
```

### 5. Start Development Servers
Run both frontend and backend concurrently:
```bash
npm run dev:all
```
- Frontend UI: `http://localhost:5173`
- Backend AI Server: `http://localhost:3001`

---

## 🧪 Testing the Complete Demo Workflow

Follow these steps to demonstrate the mandatory end-to-end user journey:

1. **Step 1 — Switch to Student A (Alex Rivera)**:
   - Click the user avatar in the top navbar and ensure **Alex Rivera (Student A)** is selected.
2. **Step 2 — Submit LOST Report**:
   - Go to **I Lost Something** (`/report/lost`).
   - Title: `Black Nike Backpack`
   - Category: `Bags & Luggage`
   - Location: `Central Library`
   - Description: `Black Nike backpack with a small tear near the left pocket and a red keychain.`
   - Photo: Select the sample photo **"🎒 Black Nike Backpack"**.
   - Click **Submit Lost Report**.
   - Status shows: *"Lost report saved. No strong match yet in existing found reports. AI will keep monitoring."*
3. **Step 3 — Switch to Student B (Sarah Chen)**:
   - In the top navbar user menu, switch persona to **Sarah Chen (Student B)**.
4. **Step 4 — Submit FOUND Report**:
   - Go to **I Found Something** (`/report/found`).
   - Title: `Black Nike Backpack`
   - Category: `Bags & Luggage`
   - Location: `Central Library`
   - Description: `Found a black Nike backpack on 1st floor desk with a small tear near the pocket.`
   - Photo: Select the sample photo **"🎒 Black Nike Backpack"**.
   - Click **Submit Found Item**.
5. **Step 5 — Automatic AI Matching & Alert**:
   - The AI engine analyzes the found item, queries active lost reports, and identifies Student A's report as a **94% Strong Potential Match**.
   - The system **automatically generates an in-app notification for Student A**!
   - Finder Sarah Chen sees: *"Potential owner automatically identified! System has notified Alex Rivera."* (Sarah does **not** need to search or message Alex).
6. **Step 6 — Student A Receives Notification**:
   - Switch back to **Alex Rivera (Student A)** in the user menu.
   - An audio chime rings and a real-time toast alert pops up: **"🤖 Potential Match Found"**.
   - Notification center badge increments.
7. **Step 7 — Review Match Intelligence**:
   - Open **Review Match** (`/matches/:id`).
   - View side-by-side photo comparison, 94% Confidence Meter, weighted factor breakdown, and AI reasons list.
8. **Step 8 — Ownership Verification Claim**:
   - Click **Start Verification Claim**.
   - Enter distinctive proof details (e.g. *"Contains calculus notebook and initials AR on pouch"*).
   - Submit claim.
9. **Step 9 — Safe Chat & Return Handover**:
   - Use the in-app chat (`/messages`) to coordinate handover at the Campus Security Post.
   - Switch to **Officer Davis (Campus Security Admin)** or **Sarah Chen** to click **Confirm Item Returned** → **Mark Case Resolved**.
   - Both reports are updated to `RESOLVED`!

---

## ☁️ Production Deployment & Firebase Setup

1. **Firebase Authentication**: Enable Email/Password and Google Sign-in in Firebase Console.
2. **Cloud Firestore**: Deploy `firestore.rules` using Firebase CLI:
   ```bash
   firebase deploy --only firestore:rules
   ```
3. **Firebase Storage**: Deploy `storage.rules`:
   ```bash
   firebase deploy --only storage:rules
   ```
4. **Deploy Frontend & Server**:
   - Build frontend: `npm run build`
   - Deploy frontend to Firebase Hosting / Vercel.
   - Deploy backend (`server/index.ts`) as a Node.js web service (Render, Railway, or Google Cloud Run / Firebase Cloud Functions).

---

## 📄 License
MIT License. Built for University Campus Lost & Found recovery.
