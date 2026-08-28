# Karigar Setu — Artisan & Buyer App

This is the mobile-first app for artisans and buyers — the 6 core flows from the brief — built to
run against your existing `backend-api` (the one from `karigar-setu-fullstack.zip`) with **zero
backend changes required**.

## The 6 screens

| # | Screen | File | Closes |
|---|---|---|---|
| 1 | Onboarding (language + voice-first) | `src/pages/Onboarding.jsx` | English-first, typing-heavy signup on all 4 platforms |
| 2 | Home dashboard | `src/pages/Home.jsx` | Unfade/Kreate's siloed, single-platform view |
| 3 | AI cataloguing capture | `src/pages/Capture.jsx` | Fully manual listing creation |
| 4 | AI draft review & edit | `src/pages/DraftReview.jsx` | No pricing guidance, no AI drafting anywhere |
| 5 | Publish everywhere | `src/pages/Publish.jsx` | Siloed platforms, missing authenticity signal |
| 6 | Buyer discovery | `src/pages/Discovery.jsx` + `ProductDetail.jsx` | India Handmade's static catalog, Etsy's authenticity dilution |

Plus `src/pages/CertificateVerify.jsx` — the public, no-login page a QR code resolves to.

## How it talks to your backend

Every call goes through `src/api.js`, matching the exact endpoint table in your backend's own
README. Nothing was guessed — I read `backend-api/src/routes/*.js` directly and matched request/
response shapes field-for-field (e.g. `finalTags`, `aiPriceLow`/`aiPriceHigh`, the `channelNames`
array shape for publish, the certificate's `qrDataUrl`).

## Design decisions worth knowing

- **Photos are sent as data URLs, not file uploads.** Your backend's `Product.photoUrls[]` is just
  an array of strings, and there's no upload/storage endpoint wired up yet (the `@fastify/multipart`
  plugin is registered but unused). Converting the photo to a `data:` URL client-side needs zero
  backend changes and works perfectly for a demo. When you're ready for real cloud storage, swap
  `fileToDataUrl()` in `src/lib/media.js` for an actual upload call.
- **Voice-to-text on the onboarding form and buyer search uses the browser's built-in
  SpeechRecognition** (Chrome/Android WebView) — separate from the voice-note recording in Capture,
  which still goes through your backend's AI pipeline (currently stubbed, per your own README).
  This gets you a working voice-first *feel* today without waiting on the Indic ASR integration.
- **Buyer search degrades gracefully.** It tries real semantic search first
  (`GET /api/search`), and if that errors or returns nothing — which it will until pgvector is set
  up — it automatically falls back to client-side filtering over `GET /api/products?status=live`.
  Browsing never breaks either way.

## Running it

Same pattern as your `admin-dashboard`:

```bash
npm install
npm run dev
```

Runs on **http://localhost:5174** (chosen deliberately — different from the admin dashboard's
5173 — so you can run both at once). Make sure `backend-api` is running on `:4000` first.

If your backend runs somewhere else, set `VITE_API_BASE` (e.g. in a `.env` file, same pattern as
the admin dashboard's `VITE_API_BASE`).

## What's genuinely working vs. still a stub (inherited from your backend)

Same honesty table as your backend README — this app doesn't paper over anything:

- AI listing/pricing: real if you've set `ANTHROPIC_API_KEY`, otherwise a template
- CV category detection: heuristic, not a trained model
- Voice note transcription: placeholder text until `ASR_SERVICE_URL` is configured
- Buyer search: real once pgvector + indexing are set up; falls back gracefully until then
- Certificate, fee computation, native marketplace publish: all real
