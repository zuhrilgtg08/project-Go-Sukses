// ======================================
// FIREBASE ADMIN INIT (BACKEND)
// ======================================
// PENTING: di backend (Node.js) JANGAN pakai SDK web
// (firebase/app, getAnalytics). Itu untuk browser dan
// malah memicu error. Backend memakai "firebase-admin"
// dengan service account (kunci privat), bukan apiKey web.
// ======================================

const admin = require("firebase-admin");
const serviceAccount = require("./firebase-service-account.json");

// Hindari init ganda kalau file ini di-require lebih dari sekali
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    // databaseURL hanya perlu kalau memakai Realtime Database.
    databaseURL:
      "https://iot-air-monitoring-35ef3-default-rtdb.asia-southeast1.firebasedatabase.app",
  });
}

const db = admin.firestore();

// Biar field bernilai undefined tidak melempar error
db.settings({ ignoreUndefinedProperties: true });

module.exports = { admin, db };
