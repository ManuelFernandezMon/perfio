# My Perfumes

A small app for keeping track of your perfumes: collection, ratings (1-10 in 0.5 steps), occasion
tags, a wishlist, video ideas, and an occasion recommender. It runs as a website, an installable
web app (PWA), and an Android APK. No framework, no backend, free to host.

Everything you enter is stored on your own device (browser storage). Use **More → Copy backup**
to save it, and **More → Restore** to load it again. The app starts empty.

## Recommend

- **Recommend** ranks your own collection by occasion tags, ratings and notes, offline.
- **Ask AI** (optional) sends your occasion and collection to Google Gemini using your own free
  key from https://aistudio.google.com/apikey. The key stays on the device and is left out of backups.

## Run it

```
python3 -m http.server 4173 --directory public
```

Then open http://localhost:4173. Deploy `public/` on any static host (Vercel, Netlify, GitHub Pages).

## Android APK

GitHub Actions builds a debug APK on every push that touches `public/` or `mobile/` and publishes it
as the **`apk-latest`** release. Open the APK on your phone and allow "Install unknown apps".
Each build is signed with the key in `mobile/debug.keystore` (a debug key, not secret, not for the
Play Store), so newer builds install over older ones and keep your data. The app shows an
"update available" banner when a newer build exists.
