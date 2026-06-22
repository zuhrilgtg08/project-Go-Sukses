#include <DHT.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
// OLED 0.91 inch (128x32)
// SDA = GPIO 21, SCL = GPIO 22
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 32
#define OLED_RESET    -1
#define OLED_ADDRESS  0x3C
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);
// DHT22
#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);
// Sensor Gas
#define MQ135_PIN 34
#define MQ7_PIN   35
// Aktuator
#define RELAY_PIN  26
#define BUZZER_PIN 27
// LED 
#define LED_MERAH   25
#define LED_HIJAU   32
#define LED_KUNING  33
// batas bahaya
int mq135Threshold;
int mq7Threshold;

void setup() {
  Serial.begin(115200);
  dht.begin();
  // Init OLED
  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDRESS)) {
    Serial.println("OLED tidak ditemukan!");
    while (true);
  }
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("Sistem Monitoring");
  display.println("Udara Siap...");
  display.display();
  delay(2000);
  // Pin setup
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_MERAH, OUTPUT);
  pinMode(LED_HIJAU, OUTPUT);
  pinMode(LED_KUNING, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(LED_MERAH, LOW);
  digitalWrite(LED_HIJAU, LOW);
  digitalWrite(LED_KUNING, LOW);
  // batas tidak pindah ke setup agar tidak berubah tiap loop
  randomSeed(analogRead(0));
  mq135Threshold = random(100, 1500);
  mq7Threshold   = random(120, 1200);
}

void setLED(bool merah, bool hijau, bool kuning) {
  digitalWrite(LED_MERAH,  merah  ? HIGH : LOW);
  digitalWrite(LED_HIJAU,  hijau  ? HIGH : LOW);
  digitalWrite(LED_KUNING, kuning ? HIGH : LOW);
}

void tampilkanOLED(float temp, float hum, int mq135, int mq7, bool danger) {
  display.clearDisplay();

  // Suhu & Humidity
  display.setCursor(0, 0);
  display.print("T:");
  display.print(temp, 1);
  display.print("C  H:");
  display.print(hum, 1);
  display.print("%");

  // MQ135
  display.setCursor(0, 10);
  display.print("MQ135:");
  display.print(mq135);
  display.print(" /");
  display.print(mq135Threshold);

  // MQ7
  display.setCursor(0, 20);
  display.print("MQ7  :");
  display.print(mq7);
  display.print(" /");
  display.print(mq7Threshold);

  // Status Danger Zone
  display.setCursor(90, 24);
  display.setTextSize(1);
  if (danger) {
    display.print("BAHAYA!");
  } else {
    display.print("AMAN  ");
  }

  display.display();
}

void loop() {
  float temp = dht.readTemperature();
  float hum  = dht.readHumidity();
  int mq135Value = analogRead(MQ135_PIN);
  int mq7Value   = analogRead(MQ7_PIN);


  // testing untuk data random
  // float dummy_suhu = random(10.0, 80.0);
  // float dummy_humidity = random(10.0, 100.0);
  // int dummyMq135 = random(10, 1500);
  // int dummyMq7 = random(10, 1200);

  Serial.println("===== Monitoring Udara =====");
  // Serial.print("Suhu     : "); Serial.print(dummy_suhu);     Serial.println(" °C");
  // Serial.print("Humidity : "); Serial.print(dummy_humidity);      Serial.println(" %");
  // Serial.print("MQ135    : "); Serial.println(dummyMq135);
  // Serial.print("MQ7      : "); Serial.println(dummyMq7);
  Serial.print("Suhu     : "); Serial.print(temp);     Serial.println(" °C");
  Serial.print("Humidity : "); Serial.print(hum);      Serial.println(" %");
  Serial.print("MQ135    : "); Serial.println(mq135Value);
  Serial.print("MQ7      : "); Serial.println(mq7Value);

  bool danger = (mq135Value > mq135Threshold || mq7Value > mq7Threshold);
  // bool danger = (dummyMq135 > mq135Threshold || dummyMq7 > mq7Threshold);

  if (danger) {
    digitalWrite(RELAY_PIN,  HIGH);
    digitalWrite(BUZZER_PIN, HIGH);
    setLED(true, false, false);   // Merah nyala
    Serial.println("STATUS : BAHAYA");
  } else {
    digitalWrite(RELAY_PIN,  LOW);
    digitalWrite(BUZZER_PIN, LOW);
    setLED(false, true, false);   // Hijau nyala
    Serial.println("STATUS : AMAN");
  }

  // Kuninng untuk kondisi warning
  bool warning = (!danger) && (mq135Value > mq135Threshold * 0.8 || mq7Value > mq7Threshold * 0.8);
  // bool warning = (!danger) && (dummyMq135 > mq135Threshold * 0.8 || dummyMq7 > mq7Threshold * 0.8);

  if (warning) {
    setLED(false, false, true);   // Kuning nyala
    Serial.println("STATUS : WASPADA");
  }

  tampilkanOLED(temp, hum, mq135Value, mq7Value, danger);
  Serial.println("============================");
  delay(2000);
}