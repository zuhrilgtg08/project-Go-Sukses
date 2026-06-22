import { useState, useEffect } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

export function useRealtimeData() {
  const [data, setData] = useState(null);
  const [tempHistory, setTempHistory] = useState([]);
  const [humHistory, setHumHistory] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const docRef = doc(db, "realtime", "currentData");

    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const realtime = docSnap.data();
        setData(realtime);

        setTempHistory((prev) => [
          ...prev.slice(-19),
          {
            time: new Date().toLocaleTimeString(),
            value: realtime.temp,
          },
        ]);

        setHumHistory((prev) => [
          ...prev.slice(-19),
          {
            time: new Date().toLocaleTimeString(),
            value: realtime.humidity,
          },
        ]);

        setLogs((prev) => [
          {
            time: new Date().toLocaleTimeString(),
            status: realtime.status,
            temp: realtime.temp,
            humidity: realtime.humidity,
            co: realtime.co,
            co2: realtime.co2,
          },
          ...prev.slice(0, 9),
        ]);
      }
    });

    return () => unsubscribe();
  }, []);

  return { data, tempHistory, humHistory, logs, loading: !data };
}
