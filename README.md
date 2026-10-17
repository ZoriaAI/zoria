<div align="center">

<img src="public/logo.png" alt="ZoriaAI Logo" width="72" height="72" />

# ZoriaAI

**One workspace. Build. Create. Ship.**

ZoriaAI gives developers and creators one place to debug AI-generated code, produce content, and ship — without switching between ten tools.

[![Next.js](https://img.shields.io/badge/Next.js_15-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-a78bfa?style=flat-square)](LICENSE)

[🌐 Live Demo](https://zoriaai.vercel.app) · [🐛 Report a Bug](https://github.com/yourusername/zoriaai/issues) · [✨ Request a Feature](https://github.com/yourusername/zoriaai/issues)

</div>

---

## What is ZoriaAI?

ZoriaAI is an AI-powered workspace built for two kinds of builders:

- **Developers** — paste any error (TypeScript, Python, Next.js, anything), get a plain-English diagnosis and a working fix, with the *reasoning* behind it so you actually understand your own code.
- **Content creators** — drop one idea, get it formatted for every platform (Twitter/X, LinkedIn, Instagram, newsletters, YouTube scripts) in under 2 minutes.

No more jumping between ChatGPT, Notion, Canva, and Buffer. Everything lives in one place.

---

## Features

### ⚡ ZoriaAI Build — for developers
- **Error diagnosis in plain English** — paste any stack trace, get a clear explanation of what broke and why
- **Targeted, explained fixes** — not just the solution, but the reasoning behind it
- **Codebase health check** — upload a file or component, get a full bug and improvement review
- **Deployment failure triage** — Vercel build failed? CI broken? Paste the log, get a step-by-step fix

### ✦ ZoriaAI Create — for content creators
- **Write in your voice** — train ZoriaAI on your tone and brand
- **One idea, every platform** — one input → tweet, LinkedIn post, Instagram caption, newsletter intro, YouTube hook
- **AI image generation** — create thumbnails, social covers, and brand visuals without leaving your workspace
- **Video script & scene planning** — full short-form video scripts with b-roll ideas and CTA suggestions

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org) (App Router) |
| Language | [TypeScript](https://www.typescriptlang.org) |
| Styling | [Tailwind CSS](https://tailwindcss.com) |
| Animations | [Framer Motion](https://www.framer.com/motion) |
| 3D / WebGL | [Three.js](https://threejs.org) |
| AI | [OpenAI API](https://platform.openai.com) / [Anthropic Claude](https://anthropic.com) |
| Auth & DB | [Supabase](https://supabase.com) |
| Deployment | [Vercel](https://vercel.com) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, or pnpm

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/zoriaai.git
cd zoriaai

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Fill in your API keys (see Environment Variables section below)

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

Create a `.env.local` file in the root of the project and add the following:

```env
# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Anthropic (Claude)
ANTHROPIC_API_KEY=your_anthropic_api_key

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> **Never commit your `.env.local` file.** It is already in `.gitignore`.

---

## Project Structure

```
zoriaai/
├── app/                  # Next.js App Router pages
│   ├── page.tsx          # Landing page
│   ├── login/            # Auth — login page
│   ├── signup/           # Auth — signup page
│   └── dashboard/        # Main app dashboard
├── components/           # Reusable React components
│   ├── ZoriaLogo.tsx     # Custom SVG logo component
│   ├── HeroCanvas.tsx    # Three.js 3D hero background
│   └── ...
├── lib/                  # Utility functions and API clients
├── public/               # Static assets
└── styles/               # Global styles
```

---

## Deployment

The easiest way to deploy ZoriaAI is on [Vercel](https://vercel.com):

1. Push your code to GitHub
2. Import your repo on [vercel.com/new](https://vercel.com/new)
3. Add your environment variables in the Vercel dashboard
4. Deploy — Vercel auto-deploys on every push to `main`

---

## Roadmap

- [x] Landing page
- [x] Custom ZoriaAI logo
- [ ] Authentication (login / signup)
- [ ] User dashboard
- [ ] ZoriaAI Build — AI error debugger
- [ ] ZoriaAI Create — AI content generator
- [ ] Pro plan + billing
- [ ] API access for developers
- [ ] Team workspaces

---

## Contributing

Contributions are welcome! Please open an issue first to discuss what you'd like to change.

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for more information.

---
<!-- 
<div align="center">

Built with ♥ in Nigeria 🇳🇬

</div> -->
