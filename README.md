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


## Accounts and cloud sync (Google sign-in)

By default the app keeps everything in the browser. To let people sign in with Google and keep their own
private collection, connect a free Firebase project. Each person's data is one document, `users/{their uid}`,
and `firestore.rules` lets only that person read or write it.

1. Create a project at https://console.firebase.google.com (Spark plan is free, no card).
2. **Build > Authentication > Get started > Sign-in method > Google > Enable.**
3. **Build > Firestore Database > Create database** (production mode). Open the **Rules** tab, paste in
   `firestore.rules` from this repo, and **Publish**.
4. **Authentication > Settings > Authorized domains > Add domain**: your site's domain
   (for example `tufrenperfumero-app.vercel.app`). `localhost` is already allowed.
5. **Project settings > Your apps > Web (</>)**: register an app and copy the `firebaseConfig` values into
   `public/cloud-config.js` (`apiKey`, `authDomain`, `projectId`, `appId`). These identify the project and are
   safe to commit. The rules are what protect the data.

Behavior: new users start with an empty collection. Signing in uploads what is on that device (or merges it if the
account already has data). Signing out clears the device so the next person starts clean. Sign-in works in the
browser and the installed web app, not in the Android APK (Google blocks sign-in inside embedded browsers).
