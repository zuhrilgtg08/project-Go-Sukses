// =====================================================
// AUTH & MANAJEMEN USER — FIREBASE
// Auth: Firebase Authentication (email/password)
// Profil + role: Firestore koleksi "users" (doc id = uid)
//   { name, email, role, createdAt }
//
// Bootstrap admin: user PERTAMA yang mendaftar saat belum
// ada admin akan otomatis menjadi admin. Selanjutnya viewer.
// =====================================================
import { initializeApp, deleteApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  collection,
  query,
  where,
  limit,
} from "firebase/firestore";
import { auth, db, firebaseConfig } from "./firebase";

export const ROLES = {
  ADMIN: "admin",
  OPERATOR: "operator",
  VIEWER: "viewer",
};

export const ROLE_LABEL = {
  admin: "Admin",
  operator: "Operator",
  viewer: "Viewer",
};

export const PERMISSIONS = {
  admin: ["dashboard", "monitoring", "history", "control", "weather", "users"],
  operator: ["dashboard", "monitoring", "history", "control", "weather"],
  viewer: ["dashboard", "monitoring", "history", "weather"],
};

export function can(role, feature) {
  return (PERMISSIONS[role] || []).includes(feature);
}

// Role lama project sebelumnya ("user") → diperlakukan sebagai viewer
function normalizeRole(role) {
  return Object.values(ROLES).includes(role) ? role : ROLES.VIEWER;
}

async function adminExists() {
  const q = query(
    collection(db, "users"),
    where("role", "==", ROLES.ADMIN),
    limit(1)
  );
  const snap = await getDocs(q);
  return !snap.empty;
}

// Ada admin LAIN selain user dengan id tertentu?
// Dipakai untuk menjamin sistem hanya punya 1 admin.
async function adminExistsExcept(excludeId) {
  const snap = await getDocs(
    query(collection(db, "users"), where("role", "==", ROLES.ADMIN))
  );
  return snap.docs.some((d) => d.id !== excludeId);
}

const ONLY_ONE_ADMIN = "Hanya boleh ada satu admin dalam sistem.";

function shapeProfile(uid, data, fallbackEmail) {
  return {
    id: uid,
    name: data.name || (fallbackEmail ? fallbackEmail.split("@")[0] : "User"),
    email: data.email || fallbackEmail || "",
    role: normalizeRole(data.role),
    createdAt: data.createdAt || null,
  };
}

// Ambil profil; jika belum ada (mis. akun lama tanpa doc) buat default.
// Ada retry singkat untuk menghindari race saat registrasi.
export async function resolveProfile(firebaseUser, attempt = 0) {
  const ref = doc(db, "users", firebaseUser.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return shapeProfile(firebaseUser.uid, snap.data(), firebaseUser.email);

  if (attempt < 1) {
    await new Promise((r) => setTimeout(r, 700));
    return resolveProfile(firebaseUser, attempt + 1);
  }

  const role = (await adminExists()) ? ROLES.VIEWER : ROLES.ADMIN;
  const data = {
    name: firebaseUser.email ? firebaseUser.email.split("@")[0] : "User",
    email: firebaseUser.email || "",
    role,
    createdAt: new Date().toISOString(),
  };
  await setDoc(ref, data);
  return shapeProfile(firebaseUser.uid, data, firebaseUser.email);
}

export async function register({ name, email, password }) {
  const cred = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  const role = (await adminExists()) ? ROLES.VIEWER : ROLES.ADMIN;
  const data = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role,
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, "users", cred.user.uid), data);
  return shapeProfile(cred.user.uid, data, cred.user.email);
}

export async function login({ email, password }) {
  const cred = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  return resolveProfile(cred.user);
}

export async function logout() {
  await signOut(auth);
}

// ---- Manajemen user (admin) ----

export async function listUsers() {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs
    .map((d) => shapeProfile(d.id, d.data()))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

// Buat user dari panel admin TANPA mengeluarkan admin dari sesi.
// Trik: pakai instance Firebase App sekunder agar createUser tidak
// mengganti sesi auth utama.
export async function adminCreateUser({ name, email, password, role }) {
  if (normalizeRole(role) === ROLES.ADMIN && (await adminExists())) {
    throw new Error(ONLY_ONE_ADMIN);
  }
  const secondary = initializeApp(firebaseConfig, "secondary-app");
  const secAuth = getAuth(secondary);
  try {
    const cred = await createUserWithEmailAndPassword(
      secAuth,
      email.trim(),
      password
    );
    const data = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: normalizeRole(role),
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, "users", cred.user.uid), data);
    await signOut(secAuth);
    return shapeProfile(cred.user.uid, data, cred.user.email);
  } finally {
    await deleteApp(secondary);
  }
}

export async function updateUserRole(id, role) {
  if (normalizeRole(role) === ROLES.ADMIN && (await adminExistsExcept(id))) {
    throw new Error(ONLY_ONE_ADMIN);
  }
  await updateDoc(doc(db, "users", id), { role: normalizeRole(role) });
}

// Edit data profil user (nama, email, role).
// CATATAN: email di sini adalah data profil (tampilan) di Firestore.
// Email untuk LOGIN tetap email akun Firebase Auth — mengubahnya untuk akun
// orang lain memerlukan Admin SDK di sisi server.
export async function updateUser(id, { name, email, role }) {
  if (role != null && normalizeRole(role) === ROLES.ADMIN && (await adminExistsExcept(id))) {
    throw new Error(ONLY_ONE_ADMIN);
  }
  const data = {};
  if (name != null) data.name = name.trim();
  if (email != null) data.email = email.trim().toLowerCase();
  if (role != null) data.role = normalizeRole(role);
  if (Object.keys(data).length === 0) return;
  await updateDoc(doc(db, "users", id), data);
}

// Catatan: akun Firebase Auth hanya bisa dihapus via Admin SDK (server).
// Di sisi client kita hapus profil Firestore-nya — ini mencabut akses &
// role user dari aplikasi.
export async function deleteUser(id) {
  const admins = await getDocs(
    query(collection(db, "users"), where("role", "==", ROLES.ADMIN))
  );
  const target = await getDoc(doc(db, "users", id));
  if (
    target.exists() &&
    target.data().role === ROLES.ADMIN &&
    admins.size <= 1
  ) {
    throw new Error("Tidak bisa menghapus admin terakhir.");
  }
  await deleteDoc(doc(db, "users", id));
}
