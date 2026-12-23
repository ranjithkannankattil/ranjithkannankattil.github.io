// Firestore rules for radio ratings, comments and limits. Run under the emulator:
//   npx firebase emulators:exec --only firestore --project demo-radio "node --test rules.test.mjs"
import { test, before, after, beforeEach } from "node:test";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import {
  doc, setDoc, getDoc, updateDoc, writeBatch, serverTimestamp, Timestamp, collection,
  query, where, getDocs, getCountFromServer, increment, collectionGroup, deleteDoc,
} from "firebase/firestore";
import assert from "node:assert/strict";

const RULES = readFileSync(new URL("../../firestore.rules", import.meta.url), "utf8");
function withOwner(uid, rules = RULES) {
  const out = rules.replace(/return '[^']*';(\s*\}\s*\/\/ OWNER_UID)/, `return '${uid}';$1`);
  if (out === rules) throw new Error("OWNER_UID line not found in firestore.rules");
  return out;
}
const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080").split(":");
const K = "malayalam~club-fm";

let env, bare;
before(async () => {
  env = await initializeTestEnvironment({ projectId: "demo-radio", firestore: { rules: withOwner("owner"), host, port: +port } });
  bare = await initializeTestEnvironment({ projectId: "demo-radio-noowner", firestore: { rules: RULES, host, port: +port } });
});
after(async () => { await env.cleanup(); await bare.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); await bare.clearFirestore(); });

const db = (uid, e = env) => (uid ? e.authenticatedContext(uid) : e.unauthenticatedContext()).firestore();
const seed = (fn, e = env) => e.withSecurityRulesDisabled((c) => fn(c.firestore()));
const ago = (s) => Timestamp.fromMillis(Date.now() - s * 1000);

function rateBatch(d, uid, stars, key = K) {
  const b = writeBatch(d);
  b.set(doc(d, `ratings/${key}/votes/${uid}`), { stars, ts: serverTimestamp() });
  b.set(doc(d, `limits/${uid}`), { last: serverTimestamp() });
  return b.commit();
}
const comment = (uid, extra = {}, key = K) =>
  ({ key, uid, stars: 4, text: "Lovely station", ts: serverTimestamp(), status: "waiting", ...extra });
const seedComment = (uid, status, key = K) =>
  seed((d) => setDoc(doc(d, `comments/${key}__${uid}`), { key, uid, stars: 4, text: "Seeded", ts: ago(60), status }));

test("anon can rate 1-5", async () => {
  for (const [i, s] of [1, 2, 3, 4, 5].entries()) await assertSucceeds(rateBatch(db(`u${i}`), `u${i}`, s));
});

test("stars outside 1-5 refused", async () => {
  for (const s of [0, 6, 3.5, "4"]) await assertFails(rateBatch(db("anon1"), "anon1", s));
});

test("cannot write another uid's vote", async () => {
  const d = db("anon1");
  const b = writeBatch(d);
  b.set(doc(d, `ratings/${K}/votes/anon2`), { stars: 4, ts: serverTimestamp() });
  b.set(doc(d, "limits/anon1"), { last: serverTimestamp() });
  await assertFails(b.commit());
});

test("rating too fast refused", async () => {
  await seed((d) => setDoc(doc(d, "limits/anon1"), { last: ago(5) }));
  await assertFails(rateBatch(db("anon1"), "anon1", 4));
  await seed((d) => setDoc(doc(d, "limits/anon1"), { last: ago(20) }));
  await assertSucceeds(rateBatch(db("anon1"), "anon1", 4));
});

test("vote without limits update refused", async () => {
  await assertFails(setDoc(doc(db("anon1"), `ratings/${K}/votes/anon1`), { stars: 4, ts: serverTimestamp() }));
});

test("anyone can read and aggregate votes", async () => {
  await seed((d) => setDoc(doc(d, `ratings/${K}/votes/x`), { stars: 5, ts: ago(60) }));
  const snap = await assertSucceeds(getCountFromServer(collection(db(null), `ratings/${K}/votes`)));
  if (snap.data().count !== 1) throw new Error("count " + snap.data().count);
});

test("comment starts waiting", async () => {
  await assertSucceeds(commentBatch(db("anon1"), "anon1", comment("anon1")));
  await assertFails(commentBatch(db("anon2"), "anon2", comment("anon2", { status: "approved" })));
});

test("comment id must match key and uid", async () => {
  await assertFails(commentBatch(db("anon1"), "anon1", comment("anon1"), K, `${K}__anon2`));
  await assertFails(commentBatch(db("anon1"), "anon1", comment("anon2")));
});

test("over 300 chars refused", async () => {
  await assertFails(commentBatch(db("anon1"), "anon1", comment("anon1", { text: "x".repeat(301) })));
  await assertSucceeds(commentBatch(db("anon1"), "anon1", comment("anon1", { text: "x".repeat(300) })));
});

test("extra fields refused", async () => {
  await assertFails(commentBatch(db("anon1"), "anon1", comment("anon1", { name: "Me" })));
});

test("waiting comment hidden from others", async () => {
  await seedComment("anon1", "waiting");
  await assertFails(getDoc(doc(db("anon2"), `comments/${K}__anon1`)));
  await assertFails(getDoc(doc(db(null), `comments/${K}__anon1`)));
  await assertSucceeds(getDoc(doc(db("anon1"), `comments/${K}__anon1`)));
  await assertSucceeds(getDoc(doc(db("owner"), `comments/${K}__anon1`)));
});

test("missing own comment can be checked", async () => {
  await assertSucceeds(getDoc(doc(db("anon1"), `comments/${K}__anon1`)));
});

test("approved comment readable by anyone", async () => {
  await seedComment("anon1", "approved");
  await assertSucceeds(getDoc(doc(db(null), `comments/${K}__anon1`)));
  await assertSucceeds(getDocs(query(collection(db(null), "comments"), where("key", "==", K), where("status", "==", "approved"))));
  await assertFails(getDocs(query(collection(db(null), "comments"), where("key", "==", K))));
});

test("owner can approve and reject", async () => {
  await seedComment("anon1", "waiting");
  const ref = doc(db("owner"), `comments/${K}__anon1`);
  await assertSucceeds(updateDoc(ref, { status: "approved" }));
  await assertSucceeds(updateDoc(ref, { status: "rejected" }));
  await assertFails(updateDoc(ref, { status: "waiting" }));
  await assertFails(updateDoc(ref, { text: "Edited by owner" }));
  await assertSucceeds(getDocs(query(collection(db("owner"), "comments"), where("status", "==", "waiting"))));
});

test("author edit resets to waiting", async () => {
  await seedComment("anon1", "approved");
  const ref = doc(db("anon1"), `comments/${K}__anon1`);
  await assertFails(setDoc(ref, comment("anon1", { text: "Changed", status: "approved" })));
  await assertSucceeds(commentBatch(db("anon1"), "anon1", comment("anon1", { text: "Changed" })));
});

test("non-owner cannot change status", async () => {
  await seedComment("anon1", "waiting");
  await assertFails(updateDoc(doc(db("anon2"), `comments/${K}__anon1`), { status: "approved" }));
  await assertFails(updateDoc(doc(db("anon1"), `comments/${K}__anon1`), { status: "approved" }));
  await assertFails(getDocs(query(collection(db("anon2"), "comments"), where("status", "==", "waiting"))));
});

test("no approver before uid is set", async () => {
  await seed((d) => setDoc(doc(d, `comments/${K}__anon1`), { key: K, uid: "anon1", stars: 4, text: "x", ts: ago(60), status: "waiting" }), bare);
  await assertFails(updateDoc(doc(db("owner", bare), `comments/${K}__anon1`), { status: "approved" }));
  await assertFails(getDocs(query(collection(db("owner", bare), "comments"), where("status", "==", "waiting"))));
  // the comment itself is still fine to write and read back for its author
  await assertSucceeds(getDoc(doc(db("anon1", bare), `comments/${K}__anon1`)));
});

test("existing users and stats rules unchanged", async () => {
  await assertSucceeds(setDoc(doc(db("anon1"), "users/anon1"), { favs: [], def: "x", updated: serverTimestamp() }));
  await assertFails(setDoc(doc(db("anon1"), "users/anon2"), { favs: [] }));
  await seed((d) => setDoc(doc(d, "stats/site"), { visits: 5 }));
  await assertSucceeds(updateDoc(doc(db(null), "stats/site"), { visits: increment(1) }));
  await assertFails(setDoc(doc(db(null), "other/x"), { a: 1 }));
});

// ---- found in the final review
function commentBatch(d, uid, data, key = K, id = `${key}__${uid}`) {
  const b = writeBatch(d);
  b.set(doc(d, `comments/${id}`), data);
  b.set(doc(d, `limits/${uid}`), { lastComment: serverTimestamp() }, { merge: true });
  return b.commit();
}

test("comment without limits update refused", async () => {
  await assertFails(setDoc(doc(db("anon1"), `comments/${K}__anon1`), comment("anon1")));
  await assertSucceeds(commentBatch(db("anon1"), "anon1", comment("anon1")));
});

test("comment too fast refused", async () => {
  await seed((d) => setDoc(doc(d, "limits/anon1"), { lastComment: ago(10) }));
  await assertFails(commentBatch(db("anon1"), "anon1", comment("anon1")));
  await seed((d) => setDoc(doc(d, "limits/anon1"), { lastComment: ago(40) }));
  await assertSucceeds(commentBatch(db("anon1"), "anon1", comment("anon1")));
});

test("rating then commenting straight away is fine", async () => {
  await assertSucceeds(rateBatch(db("anon1"), "anon1", 4));
  await assertSucceeds(commentBatch(db("anon1"), "anon1", comment("anon1")));
  await assertFails(rateBatch(db("anon1"), "anon1", 5));   // the vote limit still holds
});

test("comment key must look like a station key", async () => {
  for (const bad of ["x", "a b~c", "~station", "malayalam~"]) {
    await assertFails(commentBatch(db("anon1"), "anon1", comment("anon1", { key: bad }), bad));
  }
});

test("limits fields cannot be backdated", async () => {
  await assertFails(setDoc(doc(db("anon1"), "limits/anon1"), { last: ago(100) }));
  await assertFails(setDoc(doc(db("anon1"), "limits/anon1"), { lastComment: ago(100) }));
  await assertFails(setDoc(doc(db("anon1"), "limits/anon1"), { other: serverTimestamp() }));
});

test("harness still works once the real owner ID is filled in", () => {
  const filled = RULES.replace(/return '[^']*';(\s*\}\s*\/\/ OWNER_UID)/, "return 'RealOwnerId123';$1");
  const prev = RULES;
  if (!/return 'RealOwnerId123';/.test(filled)) throw new Error("could not fill");
  if (!/return 'owner';/.test(withOwner("owner", filled))) throw new Error("harness did not replace a filled-in ID");
  void prev;
});

test("rating cannot wipe the comment limit", async () => {
  await seed((d) => setDoc(doc(d, "limits/anon1"), { last: ago(60), lastComment: ago(5) }));
  await assertFails(rateBatch(db("anon1"), "anon1", 4));              // overwrite without lastComment
  const d = db("anon1"), b = writeBatch(d);
  b.set(doc(d, `ratings/${K}/votes/anon1`), { stars: 4, ts: serverTimestamp() });
  b.set(doc(d, "limits/anon1"), { last: serverTimestamp() }, { merge: true });
  await assertSucceeds(b.commit());
});

test("anyone can read the Velvet Selection; only the owner can set them", async () => {
  await assertSucceeds(getDoc(doc(db(null), "picks/ranjith")));
  await assertSucceeds(setDoc(doc(db("owner"), "picks/ranjith"), { favs: [K.replace("~", ":")], updated: serverTimestamp() }));
  await assertFails(setDoc(doc(db("someone"), "picks/ranjith"), { favs: [] }));
  await assertFails(setDoc(doc(db("owner"), "picks/other"), { favs: [] }));
  await assertFails(setDoc(doc(db("owner"), "picks/ranjith"), { favs: [], extra: 1 }));
});

test("listening: per-device map on your own account; anonymous total grows by at most 30 minutes", async () => {
  await assertSucceeds(setDoc(doc(db("someone"), "users/someone"), { favs: [], listen: { a1: { total: 1000 } } }));
  await assertFails(setDoc(doc(db("someone"), "users/someone"), { favs: [], listen: "x" }));
  await assertSucceeds(setDoc(doc(db(null), "stats/listening"), { minutes: 5 }));
  await assertSucceeds(getDoc(doc(db(null), "stats/listening")));
  await assertFails(setDoc(doc(db(null), "stats/listening"), { minutes: 500 }));
  await assertSucceeds(setDoc(doc(db(null), "stats/listening"), { minutes: 30 }));
  await assertFails(setDoc(doc(db(null), "stats/listening"), { minutes: 10 }));
});

test("listens: anonymous minutes per station per day, 1-30 at a time, nothing else", async () => {
  const today = new Date().toISOString().slice(0, 10);
  const d = (u) => doc(db(u), `listens/${today}/s/malayalam:radiomango`);
  await assertSucceeds(setDoc(d(null), { m: 3 }));
  await assertSucceeds(getDoc(d(null)));
  await assertSucceeds(setDoc(d(null), { m: 30 }));
  await assertFails(setDoc(d(null), { m: 100 }));
  await assertFails(setDoc(d(null), { m: 20 }));
  await assertFails(setDoc(d(null), { m: 31, who: "x" }));
  await assertFails(setDoc(doc(db(null), "listens/yesterday/s/malayalam:radiomango"), { m: 1 }));
  await assertFails(setDoc(doc(db(null), `listens/${today}/s/nocolon`), { m: 1 }));
  await assertFails(setDoc(doc(db(null), "listens/2026-11-14/s/malayalam:radiomango"), { m: 1 }));   // an old day
  await assertFails(setDoc(doc(db(null), "listens/2099-01-01/s/malayalam:radiomango"), { m: 1 }));   // a future day
});

test("votes: one collection-group read for the nightly stats; still nobody else's to write", async () => {
  await seed((d) => setDoc(doc(d, `ratings/${K}/votes/u1`), { stars: 4, ts: ago(100) }));
  await assertSucceeds(getDocs(query(collectionGroup(db(null), "votes"))));
  await assertFails(setDoc(doc(db("u2"), `ratings/${K}/votes/u1`), { stars: 5, ts: serverTimestamp() }));
});

test("requests: send one a minute, only the owner reads", async () => {
  const send = (uid, n, extra = {}) => {
    const f = db(uid), b = writeBatch(f);
    b.set(doc(f, `requests/${uid}__${n}`), { uid, name: "Radio Macfast", place: "Changanassery", from: "app", ts: serverTimestamp(), ...extra });
    b.set(doc(f, `limits/${uid}`), { lastRequest: serverTimestamp() }, { merge: true });
    return b.commit();
  };
  await assertSucceeds(send("u1", 1));
  await assertFails(send("u1", 2));                                  // too soon
  await assertFails(send("u2", 1, { phone: "123" }));               // unknown field
  await assertFails(send("u3", 1, { name: "x" }));                  // name too short
  await assertFails(getDoc(doc(db("u1"), "requests/u1__1")));
  await assertSucceeds(getDoc(doc(db("owner"), "requests/u1__1")));
  await assertFails(setDoc(doc(db(null), "requests/x__1"), { uid: "x", name: "Abc", from: "web", ts: serverTimestamp() }));
});

test("crashes: create-only crash reports, only the owner reads", async () => {
  const send = (uid, n, extra = {}) => {
    const f = db(uid), b = writeBatch(f);
    b.set(doc(f, `crashes/${uid}__${n}`), { app: "Radio Velvet", version: "2.5.0", phone: "Samsung A14", android: 34,
      error: "IllegalStateException", trace: "at x.y", at: 1, ts: serverTimestamp(), ...extra });
    b.set(doc(f, `limits/${uid}`), { lastCrash: serverTimestamp() }, { merge: true });
    return b.commit();
  };
  await assertSucceeds(send("u1", 1));
  await assertFails(send("u1", 2));
  await assertFails(send("u2", 1, { trace: "x".repeat(5000) }));
  await assertFails(getDoc(doc(db("u1"), "crashes/u1__1")));
  await assertSucceeds(getDoc(doc(db("owner"), "crashes/u1__1")));
});

test("hearts: your own heart per station, public to count, nobody else's to write", async () => {
  await assertSucceeds(setDoc(doc(db("fan1"), `hearts/${K}/fans/fan1`), { ts: serverTimestamp() }));
  await assertFails(setDoc(doc(db("fan1"), `hearts/${K}/fans/fan2`), { ts: serverTimestamp() }));
  await assertFails(setDoc(doc(db("fan1"), `hearts/${K}/fans/fan1`), { ts: serverTimestamp(), name: "Ranjith" }));
  await assertFails(setDoc(doc(db("fan1"), `hearts/not-a-key/fans/fan1`), { ts: serverTimestamp() }));
  await assertSucceeds(getDocs(collectionGroup(db(null), "fans")));
  await assertFails(deleteDoc(doc(db("fan2"), `hearts/${K}/fans/fan1`)));
  await assertSucceeds(deleteDoc(doc(db("fan1"), `hearts/${K}/fans/fan1`)));
});

test("listening now: one record per listener, refreshed at most every 4 minutes unless the station changes", async () => {
  const d = db("l1");
  await assertSucceeds(setDoc(doc(d, "live/l1"), { key: K, ts: serverTimestamp() }));
  await assertFails(setDoc(doc(d, "live/l1"), { key: K, ts: serverTimestamp() }));                // same station, at once
  await assertSucceeds(setDoc(doc(d, "live/l1"), { key: "malayalam~radio-mango", ts: serverTimestamp() }));  // new station
  await seed((x) => setDoc(doc(x, "live/l1"), { key: K, ts: ago(300) }));
  await assertSucceeds(setDoc(doc(d, "live/l1"), { key: K, ts: serverTimestamp() }));            // 5 min later
  await assertFails(setDoc(doc(db("l2"), "live/l1"), { key: K, ts: serverTimestamp() }));
  await assertFails(setDoc(doc(db("l2"), "live/l2"), { key: K, ts: serverTimestamp(), name: "x" }));
  const n = await getDocs(query(collection(db(null), "live"), where("ts", ">", ago(360))));
  assert.equal(n.size, 1);
  await assertSucceeds(deleteDoc(doc(d, "live/l1")));
});

test("moods & eras: suggest one every 30 s, only the owner reads; only the owner sets a station's tags", async () => {
  const send = (uid, extra = {}) => {
    const d = db(uid); const b = writeBatch(d);
    b.set(doc(d, `tagSuggest/${uid}__${Date.now()}`), { uid, key: K, tags: ["Retro", "90s"], other: "Mappila songs", from: "app", ts: serverTimestamp(), ...extra });
    b.set(doc(d, `limits/${uid}`), { lastTag: serverTimestamp() }, { merge: true });
    return b.commit();
  };
  await assertSucceeds(send("t1"));
  await assertFails(send("t1"));                                       // too soon
  await assertFails(send("t2", { tags: Array(13).fill("x") }));
  await assertFails(send("t3", { other: "x".repeat(31) }));
  await assertFails(getDocs(collection(db("t1"), "tagSuggest")));
  await assertSucceeds(getDocs(collection(db("owner"), "tagSuggest")));
  await assertFails(setDoc(doc(db("t1"), `tags/${K}`), { tags: ["Retro"], updated: serverTimestamp() }));
  await assertSucceeds(setDoc(doc(db("owner"), `tags/${K}`), { tags: ["Retro"], updated: serverTimestamp() }));
  await assertSucceeds(getDoc(doc(db(null), `tags/${K}`)));
});

test("moodlist: only the owner adds styles to a language's list; anyone reads it", async () => {
  await assertFails(setDoc(doc(db("x1"), "moodlist/malayalam"), { tags: ["Mappila songs"], updated: serverTimestamp() }));
  await assertSucceeds(setDoc(doc(db("owner"), "moodlist/malayalam"), { tags: ["Mappila songs"], updated: serverTimestamp() }));
  await assertSucceeds(getDoc(doc(db(null), "moodlist/malayalam")));
});
