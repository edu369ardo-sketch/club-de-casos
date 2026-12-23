// Conexión con Firebase: cuentas (correo y contraseña) y base de datos.
import { firebaseConfig } from './config.js';
const V = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
export const listo = !!(firebaseConfig.apiKey && firebaseConfig.projectId);

let A, F, auth, fs;
if (listo) {
  const [app, a, f] = await Promise.all([import(V + 'app.js'), import(V + 'auth.js'), import(V + 'firestore.js')]);
  A = a; F = f;
  const ap = app.initializeApp(firebaseConfig);
  auth = A.getAuth(ap); auth.languageCode = 'es';
  // Guarda una copia local: si se cae el internet, lo escrito se sube al volver.
  fs = F.initializeFirestore(ap, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
}

// Firestore no acepta listas dentro de listas (las filas de una tabla): se envuelven en {_a: [...]}.
export const mete = (x, enLista) => Array.isArray(x) ? (enLista ? { _a: x.map(v => mete(v, true)) } : x.map(v => mete(v, true)))
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined).map(([k, v]) => [k, mete(v)])) : x;
export const saca = x => Array.isArray(x) ? x.map(saca)
  : x && typeof x === 'object' ? (Array.isArray(x._a) ? x._a.map(saca) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, saca(v)]))) : x;

const uno = s => ({ id: s.id, exists: s.exists(), data: () => saca(s.data()) });
export const db = {
  doc: p => { const r = F.doc(fs, p); return {
    get: async () => uno(await F.getDoc(r)),
    set: d => F.setDoc(r, mete(d)),
    update: d => F.setDoc(r, mete(d), { merge: true }),
    onSnapshot: (fn, er) => F.onSnapshot(r, s => fn({ ...uno(s), metadata: s.metadata }), er) }; },
  collection: p => ({ onSnapshot: (fn, er) => F.onSnapshot(F.collection(fs, p), s => fn({ docs: s.docs.map(uno), metadata: s.metadata }), er) })
};

export const sesion = fn => A.onAuthStateChanged(auth, u => fn(u ? { uid: u.uid, correo: u.email } : null));
export const entrar = (c, k) => A.signInWithEmailAndPassword(auth, c, k);
export const crear = (c, k) => A.createUserWithEmailAndPassword(auth, c, k);
export const recuperar = c => A.sendPasswordResetEmail(auth, c);
export async function salir() {
  await A.signOut(auth);
  try { await F.terminate(fs); await F.clearIndexedDbPersistence(fs); } catch {}
  location.hash = ''; location.reload();
}
