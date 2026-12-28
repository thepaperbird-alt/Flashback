# RetroTube

**by Mahesh Ravi**

A nostalgic, skeuomorphic CRT television console that plays curated YouTube playlists by decade (`1980`–`2020`) with a built-in analog side tuner, synthesized static transitions, scanline/glare effects, and a bottom-left broadcast title super.

## Quick Deploy (GitHub + Vercel)

No environment variables or backend server are required.

1. **Push to GitHub** (use the AI Studio GitHub button, or push this folder to a new GitHub repository).
2. **Import into Vercel:**
   - Go to [vercel.com/new](https://vercel.com/new) and select your GitHub repository.
   - Vercel automatically detects Vite via `vercel.json` (`npm run build` → `dist`).
   - Click **Deploy**.

## Local Development

```bash
npm install
npm run dev
```

## Editing Playlists

Open `src/App.tsx` and edit the `DECADE_PLAYLISTS` object at the top of the file. RetroTube automatically rotates a fresh slice of clips into each decade and category every 3 days while retiring older entries from the active lineup. Each entry supports:

```ts
{
  id: "YOUTUBE_VIDEO_ID",
  title: "Show / Movie / Ad / Song Title",
  category: "TV Show" | "Movie Scene" | "Trailer" | "Commercial" | "Stand-Up" | "Comedy Skit" | "News" | "Music Video" | "Gag Reel",
  start: 0 // Start timestamp in seconds
}
```
