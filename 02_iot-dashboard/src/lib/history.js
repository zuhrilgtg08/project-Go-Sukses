// =====================================================
// RIWAYAT SENSOR — baca koleksi "history" dari Firestore
// Dokumen ditulis oleh backend (mqtt-firestore.js) tiap 60 dtk:
//   { temp, humidity, co2, co, status, mode, createdAt }
// =====================================================
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "./firebase";

export async function fetchHistory(max = 100) {
  const q = query(
    collection(db, "history"),
    orderBy("createdAt", "desc"),
    limit(max)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const v = d.data();
    const ts = v.createdAt?.toDate ? v.createdAt.toDate() : null;
    return {
      id: d.id,
      temp: v.temp ?? null,
      humidity: v.humidity ?? null,
      co: v.co ?? null,
      co2: v.co2 ?? null,
      status: (v.status || "-").toString(),
      mode: (v.mode || "-").toString(),
      time: ts,
    };
  });
}
