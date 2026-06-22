import { createContext, useContext } from "react";
import { useMQTT } from "../hooks/useMQTT";

const MqttContext = createContext(null);

// Satu koneksi MQTT dibagi ke seluruh halaman dalam layout.
export function MqttProvider({ children }) {
  const mqtt = useMQTT();
  return <MqttContext.Provider value={mqtt}>{children}</MqttContext.Provider>;
}

export function useMqtt() {
  const ctx = useContext(MqttContext);
  if (!ctx) throw new Error("useMqtt harus dipakai di dalam MqttProvider");
  return ctx;
}
