"use strict";
// Optional accounts: Google sign-in plus one private Firestore document per user (users/{uid}).
// Does nothing until cloud-config.js holds a Firebase web config. The Firebase SDK is fetched from
// Google's CDN only when that config exists, so the app stays a plain static site with no build step.
(function (root) {
  const VERSION = "11.10.0";
  const CDN = `https://www.gstatic.com/firebasejs/${VERSION}/`;
  const cfg = root.PERFUME_CLOUD || null;
  const enabled = !!(cfg && cfg.apiKey && cfg.projectId && cfg.appId);
  let sdkPromise = null;

  function load() {
    if (!sdkPromise) sdkPromise = init().catch((e) => { sdkPromise = null; throw e; }); // retry after a network failure
    return sdkPromise;
  }
  async function init() {
    const [appMod, authMod, fsMod] = await Promise.all([
      import(CDN + "firebase-app.js"), import(CDN + "firebase-auth.js"), import(CDN + "firebase-firestore.js"),
    ]);
    const app = appMod.initializeApp({
      apiKey: cfg.apiKey, authDomain: cfg.authDomain || `${cfg.projectId}.firebaseapp.com`, projectId: cfg.projectId, appId: cfg.appId,
    });
    return { a: authMod, f: fsMod, auth: authMod.getAuth(app), db: fsMod.getFirestore(app) };
  }

  const slim = (u) => (u ? { uid: u.uid, name: u.displayName || "", email: u.email || "", photo: u.photoURL || "" } : null);
  const ref = (s, uid) => s.f.doc(s.db, "users", uid);

  root.Cloud = {
    enabled,
    // Calls cb(user | null) now and whenever sign-in state changes (including a restored session).
    async onUser(cb) {
      const s = await load();
      s.a.onAuthStateChanged(s.auth, (u) => cb(slim(u)));
    },
    async signIn() {
      const s = await load();
      const provider = new s.a.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      try { await s.a.signInWithPopup(s.auth, provider); }
      catch (e) {
        if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) return s.a.signInWithRedirect(s.auth, provider);
        if (e && (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request")) return; // user backed out
        throw e;
      }
    },
    async signOut() { const s = await load(); await s.a.signOut(s.auth); },
    // The whole app database is stored as one JSON string, so no Firestore schema limits apply.
    async load(uid) {
      const s = await load();
      const snap = await s.f.getDoc(ref(s, uid));
      if (!snap.exists()) return null;
      const d = snap.data();
      return { db: JSON.parse(d.payload), updatedAt: d.updatedAt || 0 };
    },
    async save(uid, db) {
      const s = await load();
      const updatedAt = Date.now();
      await s.f.setDoc(ref(s, uid), { payload: JSON.stringify(db), updatedAt });
      return updatedAt;
    },
  };
})(window);
