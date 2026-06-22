const mqtt = require("mqtt");
const { admin, db } = require("./firebase");

// ======================================
// MQTT
// ======================================
const client = mqtt.connect("mqtt://10.24.149.27:1883");

// ======================================
// DATA OBJECT
// ======================================
let sensorData = {
  temp: 0,
  humidity: 0,
  co2: 0,
  co: 0,
  status: "UNKNOWN",
  mode: "AUTO",
};

// ======================================
// HELPER: tulis ke Firestore dengan retry
// ======================================
// ACCESS_TOKEN_EXPIRED biasanya bersifat sementara: Admin SDK
// akan otomatis me-refresh token, tapi commit yang sedang jalan
// bisa gagal. Kita coba ulang beberapa kali agar tidak hilang.
async function writeWithRetry(label, fn, maxRetry = 3) {
  for (let attempt = 1; attempt <= maxRetry; attempt++) {
    try {
      await fn();
      return true;
    } catch (error) {
      const reason = error?.reason || error?.code || error?.message;
      console.log("================================");
      console.log(`${label} ERROR (percobaan ${attempt}/${maxRetry}):`, reason);

      // Token kedaluwarsa / transient -> tunggu sebentar lalu ulang
      if (attempt < maxRetry) {
        await new Promise((r) => setTimeout(r, 1000 * attempt));
        continue;
      }
      console.log(error);
      return false;
    }
  }
}

// ======================================
// MQTT CONNECT
// ======================================
client.on("connect", () => {
  console.log("================================");
  console.log("MQTT CONNECTED");
  console.log("================================");

  client.subscribe("iot/monitoring/temp");
  client.subscribe("iot/monitoring/humidity");
  client.subscribe("iot/monitoring/co2");
  client.subscribe("iot/monitoring/co");

  client.subscribe("iot/status");
  client.subscribe("iot/mode/status");

  console.log("SUBSCRIBE SUCCESS");
});

// ======================================
// MQTT ERROR
// ======================================
client.on("error", (error) => {
  console.log("MQTT ERROR:");
  console.log(error);
});

// ======================================
// MQTT RECEIVE
// ======================================
client.on("message", (topic, message) => {
  const value = message.toString();

  console.log("================================");
  console.log("TOPIC :", topic);
  console.log("VALUE :", value);

  // ======================================
  // SENSOR
  // ======================================
  if (topic === "iot/monitoring/temp") {
    sensorData.temp = parseFloat(value);
  } else if (topic === "iot/monitoring/humidity") {
    sensorData.humidity = parseFloat(value);
  } else if (topic === "iot/monitoring/co2") {
    sensorData.co2 = parseInt(value);
  } else if (topic === "iot/monitoring/co") {
    sensorData.co = parseInt(value);
  }

  // ======================================
  // STATUS
  // ======================================
  else if (topic === "iot/status") {
    sensorData.status = value;
  }

  // ======================================
  // MODE
  // ======================================
  else if (topic === "iot/mode/status") {
    sensorData.mode = value;
  }

  console.log("CURRENT DATA:");
  console.log(sensorData);
});

// ======================================
// FIRESTORE REALTIME UPDATE
// 1 DOCUMENT ONLY (realtime/currentData)
// ======================================
setInterval(async () => {
  const ok = await writeWithRetry("FIRESTORE", () =>
    db.collection("realtime").doc("currentData").set({
      temp: sensorData.temp,
      humidity: sensorData.humidity,
      co2: sensorData.co2,
      co: sensorData.co,
      status: sensorData.status,
      mode: sensorData.mode,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    })
  );

  if (ok) {
    console.log("================================");
    console.log("FIRESTORE UPDATED");
    console.log(sensorData);
  }
}, 2000);

// ======================================
// FIRESTORE HISTORY LOG
// Simpan snapshot ke koleksi "history" tiap 60 detik
// (dipakai halaman Riwayat di dashboard).
// ======================================
const HISTORY_INTERVAL = 60 * 1000;

setInterval(async () => {
  // jangan simpan sebelum ada data valid dari sensor
  if (sensorData.status === "UNKNOWN") return;

  const ok = await writeWithRetry("HISTORY", () =>
    db.collection("history").add({
      temp: sensorData.temp,
      humidity: sensorData.humidity,
      co2: sensorData.co2,
      co: sensorData.co,
      status: sensorData.status,
      mode: sensorData.mode,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    })
  );

  if (ok) {
    console.log("================================");
    console.log("HISTORY SAVED");
  }
}, HISTORY_INTERVAL);

// ======================================
// JAGA PROSES TETAP HIDUP
// ======================================
process.on("unhandledRejection", (reason) => {
  console.log("================================");
  console.log("UNHANDLED REJECTION:", reason?.reason || reason);
});
