# PilotPrep

Free pilot aptitude test practice: CUT-E (Aon) and ADAPT (Symbiotics) style modules for Air India Cadet and IndiGo Cadet aspirants.

## Local setup

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Before you deploy

Open `lib/storage.js` and change the `NAMESPACE` constant to something unique to you (any random string). This isolates your visitor counter from anyone else who might use the same code.

## Deploy to Vercel

1. Push this folder to a new GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "PilotPrep initial"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/pilotprep.git
   git push -u origin main
   ```

2. Go to https://vercel.com, sign in with GitHub, click "Add New Project", select the repo, click Deploy. You'll get a live URL in about 90 seconds.

3. After the first deploy, edit `app/sitemap.js` and `app/robots.js` and replace `YOUR-DOMAIN.com` with your real Vercel URL (or custom domain if you add one), then push again.

## Routes

- `/` — the app dashboard with all 11 games
- `/cut-e` — SEO landing page for CUT-E searches
- `/adapt` — SEO landing page for ADAPT / IndiGo Cadet searches
- `/about` — brand info and disclaimer
- `/sitemap.xml` — auto-generated
- `/robots.txt` — auto-generated

## Features

- Best scores persist in `localStorage` (per device, no signup)
- Visitor counter in the bottom-right corner (shared total across all users)
- Server-rendered landing pages for Google indexing
- Metadata and OpenGraph tags on every page
