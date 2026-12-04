// Loads Firebase and the ratings module for radio.html, then sets window.RadioRatings and
// fires "radio:ratings-ready". Visitors who never signed in get an anonymous Firebase ID the
// first time they rate (radio.html); radio-admin.html uses the same loader. If Firebase can't load, "radio:ratings-failed" fires instead.
import { createRatings, keyFor, upgradeToGoogle } from "./radio-ratings-core.js?v=4";

const cfg = window.FIREBASE_CONFIG;
try {
  if (!cfg || !cfg.apiKey) throw new Error("no Firebase config");
  const V = "10.12.2";
  const [App, A, F] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
  ]);
  // radio-sync.js uses the same default app; whichever module runs first creates it
  const app = App.getApps().length ? App.getApp() : App.initializeApp(cfg);
  const auth = A.getAuth(app);
  const R = createRatings({ auth, db: F.getFirestore(app), A, F });
  R.keyFor = keyFor;
  // for the approval page: who is signed in, and Google sign-in / out
  R.account = async () => {
    await auth.authStateReady();
    const u = auth.currentUser;
    return u ? { uid: u.uid, anonymous: u.isAnonymous } : null;
  };
  R.signInGoogle = () => {
    const provider = new A.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    return upgradeToGoogle(auth, A, provider);
  };
  R.signOut = () => A.signOut(auth);
  // owner page: the latest requests, feature ideas and thank-you notes (the rules let only the owner read them)
  R.requests = async (n = 60) => {
    const db = F.getFirestore(app);
    const snap = await F.getDocs(F.query(F.collection(db, "requests"), F.orderBy("ts", "desc"), F.limit(n)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  };
  // owner page (2.10): moods & eras listeners suggested, his approvals, and styles he adds to a language's list
  R.tagSuggestions = async (n = 300) => {
    const db = F.getFirestore(app);
    const snap = await F.getDocs(F.query(F.collection(db, "tagSuggest"), F.orderBy("ts", "desc"), F.limit(n)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  };
  // adds tags to a station's approved list (keeps the ones it has); key like "malayalam~radiomango"
  R.approveTags = async (key, tags) => {
    const db = F.getFirestore(app), ref = F.doc(db, "tags", key);
    const old = await F.getDoc(ref);
    const all = [...new Set([...(old.exists() ? old.data().tags || [] : []), ...tags])].slice(0, 12);
    await F.setDoc(ref, { tags: all, updated: F.serverTimestamp() });
    return all;
  };
  R.addToMoodList = async (lang, tag) => {
    const db = F.getFirestore(app), ref = F.doc(db, "moodlist", lang);
    const old = await F.getDoc(ref);
    const all = [...new Set([...(old.exists() ? old.data().tags || [] : []), tag])].slice(0, 40);
    await F.setDoc(ref, { tags: all, updated: F.serverTimestamp() });
  };
  // every station's approved moods & eras (tags/<collection~station>), for the bulk screen
  R.allTags = async () => {
    const db = F.getFirestore(app), snap = await F.getDocs(F.collection(db, "tags")), out = {};
    snap.docs.forEach((d) => { out[d.id] = d.data().tags || []; });
    return out;
  };
  R.setTags = async (key, tags) => {
    const db = F.getFirestore(app);
    await F.setDoc(F.doc(db, "tags", key), { tags: [...new Set(tags)].slice(0, 12), updated: F.serverTimestamp() });
  };
  R.dropSuggestions = async (ids) => {
    const db = F.getFirestore(app), b = F.writeBatch(db);
    ids.forEach((id) => b.delete(F.doc(db, "tagSuggest", id)));
    await b.commit();
  };
  window.RadioRatings = R;
  // an open station panel reloads when someone signs in or out
  let firstAuth = true;
  A.onAuthStateChanged(auth, () => {
    if (firstAuth) { firstAuth = false; return; }
    window.dispatchEvent(new CustomEvent("radio:ratings-account"));
  });
  window.dispatchEvent(new CustomEvent("radio:ratings-ready"));
} catch (e) {
  console.warn("Ratings unavailable:", e);
  window.dispatchEvent(new CustomEvent("radio:ratings-failed"));
}
