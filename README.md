# PCI Compliance Tracker

A production-ready SaaS application for PCI compliance tracking. Built with React + Vite and Supabase backend.

## Features

- 🔐 **Authentication** — Email/password signup & login
- 🏢 **Company Management** — Track merchant details
- 📅 **Quarterly Tracking** — Manage PCI scan cycles
- 📄 **Document Storage** — Upload SAQ and scan PDFs
- 📦 **PDF Packaging** — Download zipped compliance documents
- 📧 **Developer Nudge** — Quick email link for follow-ups
- 🔒 **Multi-Tenancy** — Users only see their own data

## Tech Stack

- **Frontend**: React 19, React Router 6, Vite
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Styling**: Vanilla CSS with modern dark theme

## Quick Start

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd pci-tracker
npm install
```

### 2. Configure Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Copy your credentials to `.env.local`:
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Run Database Schema
1. Go to SQL Editor in Supabase dashboard
2. Paste contents of `supabase_schema.sql`
3. Click Run

### 4. Start Development
```bash
npm run dev
```

## Deployment

Build for production:
```bash
npm run build
```

Deploy `dist/` folder to Vercel, Netlify, or Cloudflare Pages.

## License

MIT
