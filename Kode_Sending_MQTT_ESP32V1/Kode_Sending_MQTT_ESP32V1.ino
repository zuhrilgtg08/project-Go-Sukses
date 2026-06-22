#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <MQUnifiedsensor.h>

// =========================
// OLED 0.91 inch (128x32)
// =========================
#define SCREEN_WIDTH  128
#define SCREEN_HEIGHT  32
#define OLED_RESET     -1
#define OLED_ADDRESS 0x3C
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// =========================
// DHT22
// =========================
#define DHTPIN  4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

// =========================
// SENSOR GAS
// =========================
#define MQ135_PIN             34
#define MQ7_PIN               35
#define BOARD                 "ESP32"
#define VOLTAGE_RESOLUTION     3.3
#define ADC_BIT_RESOLUTION      12
#define RATIO_MQ135_CLEAN_AIR  3.6
#define RATIO_MQ7_CLEAN_AIR   27.5

MQUnifiedsensor MQ135(BOARD, VOLTAGE_RESOLUTION, ADC_BIT_RESOLUTION, MQ135_PIN, "MQ-135");
MQUnifiedsensor MQ7  (BOARD, VOLTAGE_RESOLUTION, ADC_BIT_RESOLUTION, MQ7_PIN,   "MQ-7");

// =========================
// AKTUATOR
// =========================
#define RELAY_PIN  26
#define BUZZER_PIN 27

// =========================
// LED DISKRIT
// =========================
#define LED_MERAH  25
#define LED_HIJAU  32
#define LED_KUNING 33

// =========================
// THRESHOLD
// =========================
#define CO2_WASPADA  450.0
#define CO2_BAHAYA   500.0
#define CO_WASPADA    10.0
#define CO_BAHAYA     20.0
#define TEMP_BAHAYA   35.0

// =========================
// TIMING
// =========================
#define SENSOR_INTERVAL   500
#define BUZZ_INTERVAL     200
#define SMOOTH_SAMPLES      5
#define CO_MAX_REALISTIC  300.0

// Hysteresis CO — harus bahaya N sampel berturut-turut baru trigger
#define CO_CONFIRM_COUNT  2

unsigned long lastSensorTime = 0;
unsigned long lastBuzzTime   = 0;
bool buzzState               = false;
bool isWaspada               = false;

// =========================
// MOVING AVERAGE — CO2 ONLY
// =========================
float co2_buffer[SMOOTH_SAMPLES];
int   smooth_idx    = 0;
bool  buffer_filled = false;

// =========================
// HYSTERESIS COUNTER — CO
// =========================
int co_bahaya_count  = 0;
int co_waspada_count = 0;

// =========================
// MODE
// =========================
bool autoMode = true;

// =========================
// WIFI
// =========================
const char* ssid     = "ESP_NET";    // hotspot laptop (Windows Mobile Hotspot)
const char* password = "12345678";   // password hotspot laptop

// =========================
// MQTT
// =========================
const char* mqtt_server = "192.168.137.1";  // IP laptop saat jadi Windows Mobile Hotspot (selalu tetap)
const int   mqtt_port   = 1883;
WiFiClient   espClient;
PubSubClient client(espClient);

// =========================
// HELPER: LED
// =========================
void setLED(bool merah, bool hijau, bool kuning) {
  digitalWrite(LED_MERAH,  merah  ? HIGH : LOW);
  digitalWrite(LED_HIJAU,  hijau  ? HIGH : LOW);
  digitalWrite(LED_KUNING, kuning ? HIGH : LOW);
}

// =========================
// HELPER: RESET SEMUA OUTPUT
// =========================
void resetAllOutputs() {
  digitalWrite(RELAY_PIN,  LOW);
  digitalWrite(BUZZER_PIN, LOW);
  setLED(false, false, false);
  buzzState        = false;
  isWaspada        = false;
  co_bahaya_count  = 0;
  co_waspada_count = 0;
}

// =========================
// HELPER: OLED
// =========================
void tampilkanOLED(float temp, float hum, float co2, float co,
                   String status, String mode) {
  display.clearDisplay();

  display.setCursor(0, 0);
  display.setTextSize(1);
  display.print("T:");
  display.print(temp, 1);
  display.print("C H:");
  display.print(hum, 1);
  display.print("%");

  display.setCursor(0, 10);
  display.print("CO2:");
  display.print((int)co2);
  display.print(" CO:");
  if (co <= 0.0) {
    display.print("--");
  } else {
    display.print(co, 1);
  }

  display.setCursor(0, 20);
  display.print("ST:");
  display.print(status);
  display.print(" MD:");
  display.print(mode);

  display.display();
}

// =========================
// HELPER: BLINK KUNING
// =========================
void blinkManualMode() {
  for (int i = 0; i < 2; i++) {
    setLED(false, false, true);
    delay(300);
    setLED(false, false, false);
    delay(300);
  }
}

// =========================
// INIT BUFFER CO2
// =========================
void initSmoothBuffers(float co2_init) {
  for (int i = 0; i < SMOOTH_SAMPLES; i++) {
    co2_buffer[i] = co2_init;
  }
  smooth_idx    = 0;
  buffer_filled = true;
}

// =========================
// MOVING AVERAGE CO2
// =========================
float movingAvgCO2(float newVal) {
  co2_buffer[smooth_idx % SMOOTH_SAMPLES] = newVal;
  float sum = 0;
  for (int i = 0; i < SMOOTH_SAMPLES; i++) sum += co2_buffer[i];
  return sum / SMOOTH_SAMPLES;
}

// =========================
// WIFI CONNECT
// =========================
void setup_wifi() {
  delay(10);
  Serial.print("Connecting WiFi: ");
  Serial.println(ssid);

  display.clearDisplay();
  display.setCursor(0, 0);
  display.print("WiFi: ");
  display.print(ssid);
  display.setCursor(0, 10);
  display.print("Connecting...");
  display.display();

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi Connected");
  Serial.print("IP ESP32 : "); Serial.println(WiFi.localIP());
  Serial.print("Gateway  : "); Serial.println(WiFi.gatewayIP());
  Serial.print("Subnet   : "); Serial.println(WiFi.subnetMask());

  display.clearDisplay();
  display.setCursor(0, 0);
  display.print("WiFi Connected!");
  display.setCursor(0, 10);
  display.print(WiFi.localIP());
  display.display();
  delay(1500);
}

// =========================
// MQTT CALLBACK
// =========================
void callback(char* topic, byte* payload, unsigned int length) {
  String message = "";
  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }

  Serial.println("========== MQTT ==========");
  Serial.print("TOPIC   : "); Serial.println(topic);
  Serial.print("MESSAGE : "); Serial.println(message);

  String t = String(topic);

  if (t == "iot/control/fan" && !autoMode) {
    digitalWrite(RELAY_PIN, message == "ON" ? HIGH : LOW);
    Serial.println("FAN -> " + message);
  }

  if (t == "iot/control/buzzer" && !autoMode) {
    digitalWrite(BUZZER_PIN, message == "ON" ? HIGH : LOW);
    Serial.println("BUZZER -> " + message);
  }

  if (t == "iot/control/led" && !autoMode) {
    if      (message == "GREEN")  setLED(false, true,  false);
    else if (message == "RED")    setLED(true,  false, false);
    else if (message == "YELLOW") setLED(false, false, true);
    else if (message == "OFF")    setLED(false, false, false);
    Serial.println("LED -> " + message);
  }

  if (t == "iot/control/mode") {
    if (message == "AUTO") {
      autoMode = true;
      client.publish("iot/mode/status", "AUTO");
      Serial.println("MODE -> AUTO");

    } else if (message == "MANUAL") {
      autoMode = false;
      resetAllOutputs();
      blinkManualMode();
      client.publish("iot/mode/status", "MANUAL");
      Serial.println("MODE -> MANUAL");
    }
  }

  Serial.println("==========================");
}

// =========================
// HELPER: PASTIKAN WIFI HIDUP
// =========================
void ensureWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;

  Serial.println("[WiFi] Terputus -> reconnect...");
  WiFi.disconnect();
  WiFi.begin(ssid, password);

  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 15000) {
    delay(500);
    Serial.print(".");
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("\n[WiFi] OK, IP: "); Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n[WiFi] Gagal reconnect");
  }
}

// =========================
// MQTT RECONNECT (non-block-forever, dgn diagnostik)
// =========================
void reconnect() {
  // Pastikan WiFi dulu — MQTT mustahil konek kalau WiFi mati.
  ensureWiFi();
  if (WiFi.status() != WL_CONNECTED) return;

  // Coba TCP ke broker dulu supaya bisa bedakan: IP salah / port tutup
  // (rc=-2) vs masalah protokol MQTT.
  Serial.print("Target broker : ");
  Serial.print(mqtt_server); Serial.print(":"); Serial.println(mqtt_port);
  Serial.print("Cek TCP ke broker... ");
  if (espClient.connect(mqtt_server, mqtt_port)) {
    Serial.println("TCP OK");
    espClient.stop();   // tutup, biar PubSubClient yg buka koneksi resminya
  } else {
    Serial.println("TCP GAGAL -> IP broker salah / port 1883 tutup / firewall / broker mati");
  }

  Serial.print("Connecting MQTT...");
  // clientId dibuat unik supaya tidak bentrok kalau ada sesi lama nyangkut di broker
  String clientId = "ESP32DevKitClient-" + String((uint32_t)ESP.getEfuseMac(), HEX);

  if (client.connect(clientId.c_str())) {
    Serial.println("CONNECTED");
    client.subscribe("iot/control/fan");
    client.subscribe("iot/control/buzzer");
    client.subscribe("iot/control/led");
    client.subscribe("iot/control/mode");
    client.publish("iot/mode/status", autoMode ? "AUTO" : "MANUAL");
    Serial.println("Subscribe Success");
  } else {
    int rc = client.state();
    Serial.print("FAILED, rc="); Serial.print(rc);
    Serial.print("  -> ");
    switch (rc) {
      case -4: Serial.println("TIMEOUT (broker tdk balas)");                 break;
      case -3: Serial.println("CONNECTION LOST");                            break;
      case -2: Serial.println("CONNECT FAILED (TCP tdk nyambung: cek IP/port/firewall)"); break;
      case -1: Serial.println("DISCONNECTED");                               break;
      case  1: Serial.println("Protocol version salah");                     break;
      case  2: Serial.println("ClientID ditolak");                           break;
      case  3: Serial.println("Broker tdk tersedia");                        break;
      case  4: Serial.println("User/password salah");                        break;
      case  5: Serial.println("Tidak diizinkan (auth)");                     break;
      default: Serial.println("unknown");                                    break;
    }

    display.clearDisplay();
    display.setCursor(0, 0);
    display.print("MQTT FAILED rc=");
    display.print(rc);
    display.setCursor(0, 10);
    display.print(mqtt_server);
    display.setCursor(0, 20);
    display.print("Retry 2s...");
    display.display();

    delay(2000);
  }
}

// =========================
// KALIBRASI MQ
// =========================
void calibrateMQ() {
  Serial.println("===== KALIBRASI MQ SENSOR =====");

  display.clearDisplay();
  display.setCursor(0, 0);
  display.print("Kalibrasi MQ135");
  display.setCursor(0, 10);
  display.print("Harap tunggu...");
  display.display();

  MQ135.setRegressionMethod(1);
  MQ135.setA(110.47);
  MQ135.setB(-2.862);
  MQ135.init();

  Serial.print("Kalibrasi MQ135");
  float r0_135 = 0;
  for (int i = 0; i < 10; i++) {
    MQ135.update();
    r0_135 += MQ135.calibrate(RATIO_MQ135_CLEAN_AIR);
    Serial.print(".");
    delay(500);
  }
  r0_135 /= 10;
  MQ135.setR0(r0_135);
  Serial.print(" R0="); Serial.println(r0_135);

  if (r0_135 == 0 || isinf(r0_135)) {
    Serial.println("[ERROR] MQ135 kalibrasi gagal!");
    display.setCursor(0, 20);
    display.print("MQ135 ERROR!");
    display.display();
    delay(2000);
  }

  display.clearDisplay();
  display.setCursor(0, 0);
  display.print("Kalibrasi MQ7");
  display.setCursor(0, 10);
  display.print("Harap tunggu...");
  display.display();

  MQ7.setRegressionMethod(1);
  MQ7.setA(99.042);
  MQ7.setB(-1.518);
  MQ7.init();

  Serial.print("Kalibrasi MQ7");
  float r0_7 = 0;
  for (int i = 0; i < 10; i++) {
    MQ7.update();
    r0_7 += MQ7.calibrate(RATIO_MQ7_CLEAN_AIR);
    Serial.print(".");
    delay(500);
  }
  r0_7 /= 10;
  MQ7.setR0(r0_7);
  Serial.print(" R0="); Serial.println(r0_7);

  if (r0_7 == 0 || isinf(r0_7)) {
    Serial.println("[ERROR] MQ7 kalibrasi gagal!");
    display.setCursor(0, 20);
    display.print("MQ7 ERROR!");
    display.display();
    delay(2000);
  }

  Serial.println("===== KALIBRASI SELESAI =====");

  initSmoothBuffers(400.0);

  display.clearDisplay();
  display.setCursor(0, 0);
  display.print("Kalibrasi Selesai");
  display.setCursor(0, 10);
  display.print("R0 MQ135:");
  display.print(r0_135, 2);
  display.setCursor(0, 20);
  display.print("R0 MQ7  :");
  display.print(r0_7, 2);
  display.display();
  delay(2000);
}

// =========================
// SETUP
// =========================
void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  dht.begin();

  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDRESS)) {
    Serial.println("OLED tidak ditemukan!");
    while (true);
  }
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("Air Quality Monitor");
  display.println("Booting...");
  display.display();
  delay(1000);

  pinMode(RELAY_PIN,  OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(RELAY_PIN,  LOW);
  digitalWrite(BUZZER_PIN, LOW);

  pinMode(LED_MERAH,  OUTPUT);
  pinMode(LED_HIJAU,  OUTPUT);
  pinMode(LED_KUNING, OUTPUT);
  setLED(false, false, false);

  setup_wifi();
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
  client.setKeepAlive(30);      // detak hidup tiap 30s
  client.setSocketTimeout(10);  // jgn nunggu kelamaan kalau broker diam
  calibrateMQ();
}

// =========================
// LOOP — fully non-blocking
// =========================
void loop() {

  if (!client.connected()) reconnect();
  client.loop();

  unsigned long now = millis();

  // ── BUZZER FLIP-FLOP — hanya aktif saat AUTO + WASPADA ──
  if (isWaspada && autoMode) {
    if (now - lastBuzzTime >= BUZZ_INTERVAL) {
      lastBuzzTime = now;
      buzzState = !buzzState;
      digitalWrite(BUZZER_PIN, buzzState ? HIGH : LOW);
    }
  }

  // ── BACA SENSOR tiap SENSOR_INTERVAL ─────────────────────
  if (now - lastSensorTime < SENSOR_INTERVAL) return;
  lastSensorTime = now;

  float temp = dht.readTemperature();
  float hum  = dht.readHumidity();

  if (isnan(temp) || isnan(hum)) {
    Serial.println("[WARN] DHT22 read error — skip");
    return;
  }

  // ── BACA CO2 — moving average ─────────────────────────────
  MQ135.update();
  float raw_co2 = MQ135.readSensor() + 400.0;
  if (isinf(raw_co2) || isnan(raw_co2) || raw_co2 < 0) raw_co2 = 400.0;
  float co2_ppm = movingAvgCO2(raw_co2);
  smooth_idx++;

  // ── BACA CO — raw langsung, tanpa moving average ──────────
  MQ7.update();
  float raw_co = MQ7.readSensor();
  if (isinf(raw_co) || isnan(raw_co) || raw_co < 0) raw_co = 0.0;
  if (raw_co > CO_MAX_REALISTIC) {
    Serial.print("[WARN] CO clamp: "); Serial.print(raw_co);
    Serial.println(" -> 0 (bukan CO)");
    raw_co = 0.0;
  }
  float co_ppm = raw_co;  // langsung pakai raw

  // ── HYSTERESIS COUNTER CO ─────────────────────────────────
  if (co_ppm >= CO_BAHAYA) {
    co_bahaya_count++;
    co_waspada_count = 0;
  } else if (co_ppm >= CO_WASPADA) {
    co_waspada_count++;
    co_bahaya_count = 0;
  } else {
    co_bahaya_count  = 0;
    co_waspada_count = 0;
  }

  Serial.println("========== SENSOR ==========");
  Serial.print("MQTT Connected : "); Serial.println(client.connected());
  Serial.print("Mode           : "); Serial.println(autoMode ? "AUTO" : "MANUAL");
  Serial.print("Temperature    : "); Serial.print(temp);    Serial.println(" °C");
  Serial.print("Humidity       : "); Serial.print(hum);     Serial.println(" %");
  Serial.print("CO2 raw/avg    : "); Serial.print(raw_co2); Serial.print(" / "); Serial.println(co2_ppm);
  Serial.print("CO  raw        : "); Serial.print(co_ppm);
  Serial.print(" | B_cnt:"); Serial.print(co_bahaya_count);
  Serial.print(" W_cnt:"); Serial.println(co_waspada_count);

  char buf[16];
  dtostrf(temp,    1, 2, buf); client.publish("iot/monitoring/temp",     buf);
  dtostrf(hum,     1, 2, buf); client.publish("iot/monitoring/humidity", buf);
  dtostrf(co2_ppm, 1, 2, buf); client.publish("iot/monitoring/co2",      buf);
  dtostrf(co_ppm,  1, 2, buf); client.publish("iot/monitoring/co",       buf);

  // ── AUTO MODE ─────────────────────────────────────────────
  if (autoMode) {

    bool co2Bahaya  = (co2_ppm >= CO2_BAHAYA);
    bool co2Waspada = (!co2Bahaya && co2_ppm >= CO2_WASPADA);

    // CO pakai hysteresis counter, bukan threshold langsung
    bool coBahaya   = (co_bahaya_count  >= CO_CONFIRM_COUNT);
    bool coWaspada  = (!coBahaya && co_waspada_count >= CO_CONFIRM_COUNT);

    bool tempBahaya = (temp >= TEMP_BAHAYA);
    bool anyBahaya  = co2Bahaya || coBahaya || tempBahaya;
    bool anyWaspada = co2Waspada || coWaspada;

    Serial.print("co2B:"); Serial.print(co2Bahaya);
    Serial.print(" coB:"); Serial.print(coBahaya);
    Serial.print(" tmpB:"); Serial.print(tempBahaya);
    Serial.print(" co2W:"); Serial.print(co2Waspada);
    Serial.print(" coW:"); Serial.println(coWaspada);

    if (anyBahaya) {
      isWaspada = false;
      digitalWrite(RELAY_PIN,  HIGH);
      digitalWrite(BUZZER_PIN, HIGH);
      buzzState = true;
      setLED(true, false, false);
      client.publish("iot/status", "BAHAYA");

      String label = "BAHAYA";
      if      (tempBahaya && !co2Bahaya && !coBahaya)   label = "BAHAYA-T";
      else if (co2Bahaya  && !coBahaya  && !tempBahaya) label = "BAHAYA-C2";
      else if (coBahaya   && !co2Bahaya && !tempBahaya) label = "BAHAYA-CO";

      tampilkanOLED(temp, hum, co2_ppm, co_ppm, label, "AUTO");
      Serial.println("STATUS -> " + label);

    } else if (anyWaspada) {
      isWaspada = true;
      digitalWrite(RELAY_PIN, HIGH);
      setLED(false, false, true);
      client.publish("iot/status", "WASPADA");

      String label = "WASPADA";
      if      (co2Waspada && !coWaspada)  label = "WASPADA-C2";
      else if (coWaspada  && !co2Waspada) label = "WASPADA-CO";

      tampilkanOLED(temp, hum, co2_ppm, co_ppm, label, "AUTO");
      Serial.println("STATUS -> " + label);

    } else {
      if (isWaspada) {
        isWaspada = false;
        digitalWrite(BUZZER_PIN, LOW);
        buzzState = false;
      }
      digitalWrite(RELAY_PIN, LOW);
      setLED(false, true, false);
      client.publish("iot/status", "AMAN");
      tampilkanOLED(temp, hum, co2_ppm, co_ppm, "AMAN", "AUTO");
      Serial.println("STATUS -> AMAN");
    }

  // ── MANUAL MODE ───────────────────────────────────────────
  } else {
    tampilkanOLED(temp, hum, co2_ppm, co_ppm, "-", "MANUAL");
    Serial.println("STATUS -> MANUAL (aktuator via MQTT)");
  }

  Serial.println("============================");
}