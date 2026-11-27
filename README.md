# EcoTrack Frontend

Pure frontend web application for **EcoTrack** — an AI-powered carbon footprint monitoring platform built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4**, **shadcn/ui**, and **shadcn Charts**.

> Backend services and APIs live in a separate repository; this repo contains only the Next.js frontend.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI & Runtime:** React 19, TypeScript 5.9
- **Styling:** Tailwind CSS 4 (`@tailwindcss/postcss`, `tw-animate-css`)
- **UI Component Library:** shadcn/ui (Radix UI primitives, `lucide-react`, `sonner`)
- **Charts:** shadcn/ui Charts (`ChartContainer`, `ChartTooltip`, `ChartLegend`)
- **Client State & Validation:** TanStack Query v5, React Hook Form, Zod v4

## Scripts

```bash
npm run dev     # Start Next.js dev server on http://0.0.0.0:3000
npm run build   # Create production Next.js build
npm run start   # Start production server on port 3000
npm run lint    # Run ESLint
```
