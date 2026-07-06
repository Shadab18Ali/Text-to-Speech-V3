# VoiceCraft v3

Premium static text-to-speech studio for GitHub Pages.

## What's new

- 3D glassmorphism interface with animated particles, aurora glow, cursor glow, hover tilt, and premium cards
- Chunked speech playback for long text
- Pause, resume, and stop controls
- Voice search and language filtering
- Speed, pitch, and volume controls
- Character count, word count, and duration estimate
- Saved presets with localStorage
- Favorite voices
- Recent text history
- Dark/light theme toggle
- PWA support with manifest and service worker
- Safer download/fallback messaging

## Files

```text
voicecraft-v3/
├── index.html
├── manifest.json
├── service-worker.js
├── assets/icon.svg
├── css/base.css
├── css/effects.css
├── css/components.css
├── css/responsive.css
├── js/storage.js
├── js/effects.js
├── js/speech.js
└── js/app.js
```

## Deploy

Upload all files/folders to your GitHub Pages repository root and enable Pages from Settings > Pages.

## Note about audio download

Browser `speechSynthesis` audio cannot be reliably recorded directly in every browser. VoiceCraft v3 provides a short-text Google Translate TTS fallback link for quick MP3 preview/download, but a production-grade export feature should use a proper server-side TTS provider.
