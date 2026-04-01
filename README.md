# VoiceScribe PWA

**Offline-first conversation transcription, buffering, and AI summarization.**

---

## Features

- 🎙 **Real-time transcription** via Web Speech API (on-device, no cloud)
- 🛡 **Zero-loss audio buffering** — 1-second chunks stored in memory; no data lost if feed drops
- ⏸ **Pause / Resume** support with accurate timer
- 🤖 **Local AI summarization** — tries Chrome built-in AI → Transformers.js (distilbart) → extractive fallback
- 📦 **ZIP export** — each session packages: `recording.webm`, `transcript.txt`, `summary.txt`, `metadata.json`
- 📴 **Works fully offline** after first load (Service Worker caches all assets)
- 📱 **Installable PWA** — add to home screen on Android/iOS/desktop

---

## File Structure

```
VoiceScribe-PWA/
├── index.html      ← Main app (single file)
├── sw.js           ← Service Worker (offline cache)
├── manifest.json   ← PWA manifest
├── icon-192.png    ← App icon
├── icon-512.png    ← App icon (large)
└── README.md       ← This file
```
