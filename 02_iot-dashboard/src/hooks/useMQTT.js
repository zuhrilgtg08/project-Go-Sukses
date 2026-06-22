import { useEffect, useRef, useState, useCallback } from "react";
import mqtt from "mqtt";
import { getBrokerUrl, TOPICS } from "../lib/config";

const MAX_HISTORY = 30; // jumlah titik di grafik riwayat
export function useMQTT() {
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [values, setValues] = useState({
    temp: null,
    humidity: null,
    co: null,
    co2: null,
  });
  const [status, setStatus] = useState("AMAN");
  const [mode, setMode] = useState("AUTO");
  const [history, setHistory] = useState([]);
  const latestRef = useRef({ temp: null, humidity: null, co: null, co2: null });

  useEffect(() => {
    const client = mqtt.connect(getBrokerUrl(), {
      reconnectPeriod: 4000,
      connectTimeout: 8000,
    });
    clientRef.current = client;

    client.on("connect", () => {
      setConnected(true);
      [
        TOPICS.temp,
        TOPICS.humidity,
        TOPICS.co2,
        TOPICS.co,
        TOPICS.status,
        TOPICS.modeStatus,
      ].forEach((t) => client.subscribe(t));
    });

    client.on("reconnect", () => setConnected(false));
    client.on("close", () => setConnected(false));
    client.on("error", (err) => console.error("MQTT error", err));

    client.on("message", (topic, payload) => {
      const msg = payload.toString();

      if (topic === TOPICS.status) {
        setStatus(msg.toUpperCase());
        return;
      }
      if (topic === TOPICS.modeStatus) {
        setMode(msg.toUpperCase());
        return;
      }

      const num = parseFloat(msg);
      if (Number.isNaN(num)) return;

      let field = null;
      if (topic === TOPICS.temp) field = "temp";
      else if (topic === TOPICS.humidity) field = "humidity";
      else if (topic === TOPICS.co) field = "co";
      else if (topic === TOPICS.co2) field = "co2";
      if (!field) return;

      latestRef.current = { ...latestRef.current, [field]: num };
      setValues((v) => ({ ...v, [field]: num }));
    });

    // Tambah titik riwayat tiap 3 detik dari nilai terbaru
    const interval = setInterval(() => {
      const snap = latestRef.current;
      if (snap.temp == null && snap.co == null) return;
      const now = new Date();
      const t =
        String(now.getHours()).padStart(2, "0") +
        ":" +
        String(now.getMinutes()).padStart(2, "0") +
        ":" +
        String(now.getSeconds()).padStart(2, "0");
      setHistory((h) => {
        const next = [...h, { time: t, ...snap }];
        return next.slice(-MAX_HISTORY);
      });
    }, 3000);

    return () => {
      clearInterval(interval);
      client.end(true);
    };
  }, []);

  const publish = useCallback((topic, message) => {
    const c = clientRef.current;
    if (c?.connected) c.publish(topic, String(message));
  }, []);

  return { connected, values, status, mode, history, publish };
}
