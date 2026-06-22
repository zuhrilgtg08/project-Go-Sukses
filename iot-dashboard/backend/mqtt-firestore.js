const mqtt = require("mqtt");
const admin = require("firebase-admin");

// ======================================
// FIREBASE
// ======================================
const serviceAccount = require("./firebase-service-account.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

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
// MQTT CONNECT
// ======================================
client.on("connect", () => {
  console.log("================================");
  console.log("MQTT CONNECTED");
  console.log("================================");

  // SUBSCRIBE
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

  // ======================================
  // DEBUG OBJECT
  // ======================================

  console.log("CURRENT DATA:");
  console.log(sensorData);
});

// ======================================
// FIRESTORE REALTIME UPDATE
// 1 DOCUMENT ONLY
// ======================================
setInterval(async () => {
  try {
    // ======================================
    // UPDATE 1 DOCUMENT
    // ======================================

    await db.collection("realtime").doc("currentData").set({
      temp: sensorData.temp,

      humidity: sensorData.humidity,

      co2: sensorData.co2,

      co: sensorData.co,

      status: sensorData.status,

      mode: sensorData.mode,

      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log("================================");

    console.log("FIRESTORE UPDATED");

    console.log(sensorData);
  } catch (error) {
    console.log("================================");

    console.log("FIRESTORE ERROR");

    console.log(error);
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

  try {
    await db.collection("history").add({
      temp: sensorData.temp,
      humidity: sensorData.humidity,
      co2: sensorData.co2,
      co: sensorData.co,
      status: sensorData.status,
      mode: sensorData.mode,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log("================================");
    console.log("HISTORY SAVED");
  } catch (error) {
    console.log("================================");
    console.log("HISTORY ERROR");
    console.log(error);
  }
}, HISTORY_INTERVAL);
