#include <DHT.h>
#include <Adafruit_NeoPixel.h>

#define DHTPIN 4
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);

// =========================
// LED RGB ESP32-S3
// =========================
#define RGB_PIN 48
#define NUMPIXELS 1

Adafruit_NeoPixel pixels(NUMPIXELS, RGB_PIN, NEO_GRB + NEO_KHZ800);

// =========================
// Sensor
// =========================
#define MQ135_PIN 1
#define MQ7_PIN 2

// =========================
// Aktuator
// =========================
#define RELAY_PIN 15
#define BUZZER 18

// =========================
// Threshold
// =========================
int mq135Threshold = random(100, 1500);
int mq7Threshold = random(120, 1200);

void setup() {
  Serial.begin(115200);
  dht.begin();
  pixels.begin();
  pixels.clear();
  pixels.show();
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(BUZZER, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
}

void loop() {

  float temp = dht.readTemperature();
  float hum = dht.readHumidity();

  int mq135Value = analogRead(MQ135_PIN);
  int mq7Value = analogRead(MQ7_PIN);

  Serial.println("===== Monitoring Udara =====");

  Serial.print("Suhu : ");
  Serial.print(temp);
  Serial.println(" °C");

  Serial.print("Humidity : ");
  Serial.print(hum);
  Serial.println(" %");

  Serial.print("MQ135 : ");
  Serial.println(mq135Value);

  Serial.print("MQ7 : ");
  Serial.println(mq7Value);

  bool danger = false;

  if (mq135Value > mq135Threshold || mq7Value > mq7Threshold) {
    danger = true;
  }

  // =========================
  // KONDISI BAHAYA
  // =========================
  if (danger) {

    digitalWrite(RELAY_PIN, HIGH);
    digitalWrite(BUZZER, HIGH);

    // LED RGB MERAH
    pixels.setPixelColor(0, pixels.Color(255, 0, 0));
    pixels.show();

    Serial.println("STATUS : BAHAYA");

  }

  // =========================
  // KONDISI AMAN
  // =========================
  else {

    digitalWrite(RELAY_PIN, LOW);
    digitalWrite(BUZZER, LOW);

    // LED RGB HIJAU
    pixels.setPixelColor(0, pixels.Color(0, 255, 0));
    pixels.show();

    Serial.println("STATUS : AMAN");
  }

  Serial.println("============================");

  delay(2000);
}