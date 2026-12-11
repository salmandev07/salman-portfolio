# Salman Khan — Portfolio

Personal portfolio for Salman Khan, built with Next.js 15 (App Router), React 18,
Tailwind CSS and Framer Motion.

## Tech stack

- **Framework:** Next.js 15.5 (App Router, JavaScript)
- **UI:** React 18, Tailwind CSS 3, shadcn-style glass UI, Lucide icons
- **Animation:** Framer Motion, Lenis (desktop smooth scroll only)
- **Notifications:** Sonner
- **Backend:** Next.js Route Handlers
  - `nodemailer` for the contact form
  - GitHub REST + GraphQL APIs for profile and contribution data
- **Images:** `next/image` (AVIF/WebP optimization)
- **Package manager:** Yarn 1

## Requirements

- Node.js 18.18+ (Node 20 recommended)
- Yarn (`npm install -g yarn`)

## Setup

```bash
yarn install
cp .env.example .env
yarn dev
```

Open http://localhost:3000.

## Environment variables

```bash
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# GitHub token with read:user access (for the contribution graph)
GITHUB_TOKEN=

# Gmail account + App Password used by the contact form
EMAIL_USER=
EMAIL_PASS=

# Optional recipient override (defaults to salmandevxofficial@gmail.com)
EMAIL_TO=
```

Only the contact form and GitHub contribution graph require credentials. The
rest of the site works without them.

## Scripts

```bash
yarn dev     # development server on 0.0.0.0:3000
yarn build   # production build
yarn start   # production server
```

## Structure

```
app/
  api/[[...path]]/route.js   # contact, GitHub profile + contributions, health
  globals.css                # theme, glass effects, base styles
  layout.js                  # fonts, metadata, theme bootstrap
  page.js                    # page sections
  ThemeProvider.jsx          # light/dark theme context
public/
  salman_profile.jpg         # optimized portrait
next.config.js
tailwind.config.js
```

## Deployment

Deploy to Vercel (recommended) or any Node host. Set the environment variables
above in the host dashboard before deploying.

```bash
yarn build
yarn start
```
