# KnockMedic Admin Panel

Production-grade Operations and Control Panel for the KnockMedic Healthcare Platform.

Built with **Next.js 15 (App Router)**, **TypeScript** (strict mode), **Tailwind CSS v4**, **shadcn/ui**, **Recharts**, and **Firebase Auth**.

---

## 🛠️ Stack & Technologies

- **Frontend Framework**: Next.js 15 (App Router, Server Components & Client Boundaries)
- **Language**: TypeScript (Strict Mode Enforced)
- **Styling**: Tailwind CSS v4 + Dark/Light Theme System
- **UI Component Base**: shadcn/ui + Lucide Icons
- **Charts**: Recharts (Custom themed)
- **Auth**: Firebase Auth (gated by `role: admin` check)
- **API Integration**: Express Backend (`/api/v1/admin/*`) via Centralized API Client

---

## 📁 Project & Folder Structure

```
knockmedic-admin/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/             → Admin Firebase Auth login page
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx         → Protected layout (Sidebar + Header + Role Guard)
│   │   │   ├── page.tsx           → Dashboard Overview & KPI Metrics
│   │   │   ├── loading.tsx        → Route Skeleton Loading state
│   │   │   ├── error.tsx          → Route Group Error Boundary
│   │   │   └── verification/      → Module 2 Preview (Doctor/Lab/Hospital Verification)
│   │   ├── api/
│   │   │   └── health/            → Admin Frontend Health Check Endpoint
│   │   ├── globals.css            → Design system CSS variables & theme tokens
│   │   └── layout.tsx             → Root layout (ThemeProvider + AuthProvider)
│   ├── components/
│   │   ├── ui/                    → shadcn/ui primitives (button, card, input, table, etc.)
│   │   └── shared/                → AdminSidebar, AdminHeader, PageHeader, StatCard, DataTable, ThemeToggle
│   ├── lib/
│   │   ├── api/                   → client.ts (central API client with auth bearer injection)
│   │   ├── auth/                  → firebase.ts, AuthContext.tsx (admin role check)
│   │   ├── config/                → env.ts (Zod environment variable validator)
│   │   └── utils.ts               → cn utility, currency & date formatting
│   ├── types/                     → TypeScript definitions (admin.ts, auth.ts, api.ts)
├── .env.example                   → Template environment variables
├── .env.local                     → Local development environment variables
├── next.config.ts                 → Next.js config with Cloudinary & Google photo domains
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Fill in your Firebase web app config and backend API base URL (`http://localhost:5000/api/v1`).

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
npm run build
```
