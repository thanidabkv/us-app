// Data layer: same API whether saving locally or syncing through Firebase.
import { firebaseConfig } from './config.js';

const COLS = ['meta', 'profiles', 'lists', 'items', 'events', 'pages', 'firsts', 'coupons'];
const data = Object.fromEntries(COLS.map((c) => [c, {}]));
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());
const fail = (err) => {
  console.error(err);
  window.dispatchEvent(new CustomEvent('store-error', { detail: "Couldn't save — check your connection." }));
};

let impl = null;

export const store = {
  mode: firebaseConfig ? 'firebase' : 'local',
  data,
  ready: false,
  authChecked: false,
  user: null,
  error: null,
  fatal: null,
  on(f) { listeners.add(f); },
  async init() { return this.mode === 'firebase' ? initFirebase() : initLocal(); },
  set(col, id, patch) { return impl?.set(col, id, patch); },
  remove(col, id) { return impl?.remove(col, id); },
  // Secret-code login: the code is never stored, only its fingerprint (SHA-256).
  space: localStorage.getItem('us:space'),
  unlock: async () => {},
  lock: () => {},
};

export async function codeHash(code) {
  const norm = code.trim().toLowerCase().replace(/\s+/g, ' ');
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('us-app:' + norm));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ── Local mode: everything in localStorage ──────────────────
function initLocal() {
  const KEY = 'us-app:data';
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    COLS.forEach((c) => Object.assign(data[c], saved[c] || {}));
  } catch { /* start fresh */ }
  const save = () => localStorage.setItem(KEY, JSON.stringify(data));
  impl = {
    set(col, id, patch) { data[col][id] = { ...(data[col][id] || {}), ...patch }; save(); emit(); },
    remove(col, id) { delete data[col][id]; save(); emit(); },
  };
  store.ready = true;
  store.authChecked = true;
  emit();
}

// ── Firebase mode: Firestore + anonymous sign-in + secret code ──
async function initFirebase() {
  const V = '10.12.2';
  const base = `https://www.gstatic.com/firebasejs/${V}`;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(`${base}/firebase-app.js`),
    import(`${base}/firebase-auth.js`),
    import(`${base}/firebase-firestore.js`),
  ]);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  let db;
  try {
    db = F.initializeFirestore(app, {
      localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }),
    });
  } catch {
    db = F.getFirestore(app);
  }

  impl = {
    set: (col, id, patch) => F.setDoc(F.doc(db, 'spaces', store.space, col, id), patch, { merge: true }).catch(fail),
    remove: (col, id) => F.deleteDoc(F.doc(db, 'spaces', store.space, col, id)).catch(fail),
  };

  let unsubs = [];
  const stop = () => {
    unsubs.forEach((u) => u());
    unsubs = [];
    COLS.forEach((c) => { for (const k in data[c]) delete data[c][k]; });
    store.ready = false;
    store.error = null;
  };
  // Resolves true if the code opened your space, false if it's the wrong code.
  let pending = null;
  const listen = (strict = false) => new Promise((resolve) => {
    stop();
    pending = resolve;
    const got = new Set();
    COLS.forEach((c) => {
      unsubs.push(F.onSnapshot(F.collection(db, 'spaces', store.space, c), { includeMetadataChanges: true }, (snap) => {
        const m = data[c];
        for (const k in m) delete m[k];
        snap.forEach((d) => { m[d.id] = d.data(); });
        if (!(strict && snap.metadata.fromCache)) got.add(c);
        if (got.size === COLS.length) { store.ready = true; pending?.(true); pending = null; }
        emit();
      }, (err) => {
        if (err.code === 'permission-denied') {
          store.lock();
          pending?.(false); pending = null;
          return;
        }
        store.error = err.message;
        store.ready = true;
        emit();
      }));
    });
    emit();
  });

  store.unlock = async (code) => {
    if (!store.user) await A.signInAnonymously(auth);
    store.space = await codeHash(code);
    const ok = await listen(true);
    if (ok) localStorage.setItem('us:space', store.space);
    return ok;
  };
  store.lock = () => {
    stop();
    store.space = null;
    localStorage.removeItem('us:space');
    emit();
  };

  A.onAuthStateChanged(auth, (user) => {
    store.user = user;
    store.authChecked = true;
    if (user && store.space && !unsubs.length) listen();
    else emit();
  });
  if (!auth.currentUser) {
    await auth.authStateReady?.();
    if (!auth.currentUser) A.signInAnonymously(auth).catch((err) => {
      store.fatal = err.code === 'auth/admin-restricted-operation' || err.code === 'auth/operation-not-allowed'
        ? 'Anonymous sign-in is turned off in Firebase.' : err.message;
      emit();
    });
  }
}
