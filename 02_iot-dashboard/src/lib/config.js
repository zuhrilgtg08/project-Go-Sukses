// =====================================================
// KONFIGURASI MQTT
// Broker WebSocket dari Mosquitto (port 9001 = ws).
// Bisa di-override lewat localStorage key "broker_url"
// tanpa rebuild — berguna kalau IP ESP32/broker berubah.
// =====================================================

const DEFAULT_BROKER = "ws://10.24.149.27:9001";

export function getBrokerUrl() {
  return localStorage.getItem("broker_url") || DEFAULT_BROKER;
}

export function setBrokerUrl(url) {
  if (url) localStorage.setItem("broker_url", url);
  else localStorage.removeItem("broker_url");
}

// Topik harus identik dengan sketch ESP32 (Kode_Sending_MQTT_ESP32V1)
export const TOPICS = {
  // monitoring (subscribe)
  temp: "iot/monitoring/temp",
  humidity: "iot/monitoring/humidity",
  co2: "iot/monitoring/co2",
  co: "iot/monitoring/co",
  status: "iot/status",
  modeStatus: "iot/mode/status",
  // kontrol (publish)
  ctrlFan: "iot/control/fan",
  ctrlBuzzer: "iot/control/buzzer",
  ctrlLed: "iot/control/led",
  ctrlMode: "iot/control/mode",
};
