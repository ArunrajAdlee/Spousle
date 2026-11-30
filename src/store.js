// Data storage. One document per session (same shape in both modes):
//   sessions/{id} = { date: "2026-11-30", startedAt: 1764500000000,
//                     results: { wordle: { p1: { score: "4" }, p2: { skip: true } }, ... } }
import { FIREBASE_CONFIG } from "./config";

export function createStore() {
  return FIREBASE_CONFIG ? firebaseStore(FIREBASE_CONFIG) : Promise.resolve(localStore());
}

async function firebaseStore(cfg) {
  // Loaded on demand so demo mode doesn't download Firebase.
  const [{ initializeApp }, fs] = await Promise.all([import("firebase/app"), import("firebase/firestore")]);
  const db = fs.getFirestore(initializeApp(cfg));
  const sessions = fs.collection(db, "sessions");

  return {
    mode: "firebase",
    subscribeAll(cb, onError) {
      return fs.onSnapshot(
        sessions,
        (snap) => {
          const out = {};
          snap.forEach((d) => (out[d.id] = d.data()));
          cb(out);
        },
        onError
      );
    },
    createSession(date) {
      return fs.addDoc(sessions, { date, startedAt: Date.now(), results: {} });
    },
    setResult(sessionId, gameId, key, value) {
      return fs.setDoc(
        fs.doc(sessions, sessionId),
        { results: { [gameId]: { [key]: value ?? fs.deleteField() } } },
        { merge: true }
      );
    },
  };
}

function localStore() {
  const KEY = "spousle-sessions";
  const listeners = new Set();
  const read = () => JSON.parse(localStorage.getItem(KEY) || "{}");
  const write = (data) => {
    localStorage.setItem(KEY, JSON.stringify(data));
    listeners.forEach((cb) => cb(data));
  };

  return {
    mode: "local",
    subscribeAll(cb) {
      // The storage event lets two tabs act like two devices while testing.
      const onStorage = (e) => e.key === KEY && cb(read());
      window.addEventListener("storage", onStorage);
      listeners.add(cb);
      cb(read());
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", onStorage);
      };
    },
    async createSession(date) {
      const data = read();
      data[crypto.randomUUID()] = { date, startedAt: Date.now(), results: {} };
      write(data);
    },
    async setResult(sessionId, gameId, key, value) {
      const data = read();
      const r = ((data[sessionId].results ??= {})[gameId] ??= {});
      if (value == null) delete r[key];
      else r[key] = value;
      write(data);
    },
  };
}
