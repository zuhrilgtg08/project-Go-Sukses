#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
#include <Adafruit_NeoPixel.h>
#define DHTPIN 4
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);

// =====================================
// RGB LED ESP32-S3
// =====================================
#define RGB_PIN 48
#define NUMPIXELS 1

Adafruit_NeoPixel pixels(
  NUMPIXELS,
  RGB_PIN,
  NEO_GRB + NEO_KHZ800
);

// =====================================
// SENSOR
// =====================================
#define MQ135_PIN 1
#define MQ7_PIN 2

// =====================================
// AKTUATOR
// =====================================
#define RELAY_PIN 15
#define BUZZER 18

// =====================================
// MODE
// true  = AUTO
// false = MANUAL
// =====================================
bool autoMode = true;

// =====================================
// WIFI
// =====================================
const char* ssid = "Yolo";
const char* password = "Yolo23#589";

// =====================================
// MQTT
// =====================================
const char* mqtt_server = "10.183.37.27";

WiFiClient espClient;
PubSubClient client(espClient);

// =====================================
// WIFI CONNECT
// =====================================
void setup_wifi() {

  delay(10);

  Serial.println();
  Serial.print("Connecting Wifi: ");
  Serial.println(ssid);

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {

    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.println("WiFi Connected");
  Serial.print("IP ESP32: ");
  Serial.println(WiFi.localIP());
}

// =====================================
// BLINK MANUAL MODE
// =====================================
void blinkManualMode() {

  for (int i = 0; i < 2; i++) {

    // KUNING ON
    pixels.setPixelColor(
      0,
      pixels.Color(255, 255, 0)
    );

    pixels.show();

    delay(300);

    // OFF
    pixels.setPixelColor(
      0,
      pixels.Color(0, 0, 0)
    );

    pixels.show();

    delay(300);
  }
}

// =====================================
// MQTT CALLBACK
// =====================================
void callback(
  char* topic,
  byte* payload,
  unsigned int length
) {

  String message = "";

  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }

  Serial.println("========== MQTT ==========");
  Serial.print("TOPIC : ");
  Serial.println(topic);

  Serial.print("MESSAGE : ");
  Serial.println(message);

  // =====================================
  // FAN CONTROL
  // =====================================
  if (
    String(topic) == "iot/control/fan"
    && !autoMode
  ) {

    if (message == "ON") {

      digitalWrite(RELAY_PIN, HIGH);

      Serial.println("FAN -> ON");
    }

    else if (message == "OFF") {

      digitalWrite(RELAY_PIN, LOW);

      Serial.println("FAN -> OFF");
    }
  }

  // =====================================
  // BUZZER CONTROL
  // =====================================
  if (
    String(topic) == "iot/control/buzzer"
    && !autoMode
  ) {

    if (message == "ON") {

      digitalWrite(BUZZER, HIGH);

      Serial.println("BUZZER -> ON");
    }

    else if (message == "OFF") {

      digitalWrite(BUZZER, LOW);

      Serial.println("BUZZER -> OFF");
    }
  }

  // =====================================
  // RGB CONTROL
  // =====================================
  if (
    String(topic) == "iot/control/led"
    && !autoMode
  ) {

    if (message == "GREEN") {

      pixels.setPixelColor(
        0,
        pixels.Color(0, 255, 0)
      );

      pixels.show();

      Serial.println("LED -> GREEN");
    }

    else if (message == "RED") {

      pixels.setPixelColor(
        0,
        pixels.Color(255, 0, 0)
      );

      pixels.show();

      Serial.println("LED -> RED");
    }

    else if (message == "OFF") {

      pixels.setPixelColor(
        0,
        pixels.Color(0, 0, 0)
      );

      pixels.show();

      Serial.println("LED -> OFF");
    }
  }

  // =====================================
  // MODE CONTROL
  // =====================================
  if (String(topic) == "iot/control/mode") {

    // AUTO
    if (message == "AUTO") {

      autoMode = true;

      Serial.println("MODE -> AUTO");

      client.publish(
        "iot/mode/status",
        "AUTO"
      );
    }

    // MANUAL
    else if (message == "MANUAL") {

      autoMode = false;

      Serial.println("MODE -> MANUAL");

      blinkManualMode();

      client.publish(
        "iot/mode/status",
        "MANUAL"
      );
    }
  }

  Serial.println("==========================");
}

// =====================================
// MQTT RECONNECT
// =====================================
void reconnect() {

  while (!client.connected()) {

    Serial.print("Connecting MQTT...");

    if (client.connect("ESP32S3Client")) {

      Serial.println("CONNECTED");

      // SUBSCRIBE
      client.subscribe("iot/control/fan");
      client.subscribe("iot/control/buzzer");
      client.subscribe("iot/control/led");
      client.subscribe("iot/control/mode");

      // PUBLISH MODE
      client.publish(
        "iot/mode/status",
        autoMode ? "AUTO" : "MANUAL"
      );

      Serial.println("Subscribe Success");
    }

    else {

      Serial.print("FAILED MQTT, rc=");
      Serial.println(client.state());

      delay(2000);
    }
  }
}

// =====================================
// SETUP
// =====================================
void setup() {

  Serial.begin(115200);

  // ADC Resolution
  analogReadResolution(12);

  // DHT
  dht.begin();

  // RGB
  pixels.begin();
  pixels.clear();
  pixels.show();

  // AKTUATOR
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(BUZZER, OUTPUT);

  digitalWrite(RELAY_PIN, LOW);
  digitalWrite(BUZZER, LOW);

  // WIFI
  setup_wifi();

  // MQTT
  client.setServer(mqtt_server, 1883);
  client.setCallback(callback);
}

// =====================================
// LOOP
// =====================================
void loop() {

  // MQTT CONNECT
  if (!client.connected()) {
    reconnect();
  }

  client.loop();

  // =====================================
  // SENSOR READ
  // =====================================
  float temp = dht.readTemperature();
  float hum = dht.readHumidity();

  int mq135Value = analogRead(MQ135_PIN);
  int mq7Value = analogRead(MQ7_PIN);

  // =====================================
  // SERIAL MONITOR
  // =====================================
  Serial.println("========== SENSOR ==========");

  Serial.print("MQTT Connected : ");
  Serial.println(client.connected());

  Serial.print("Temperature : ");
  Serial.println(temp);

  Serial.print("Humidity : ");
  Serial.println(hum);

  Serial.print("MQ135 : ");
  Serial.println(mq135Value);

  Serial.print("MQ7 : ");
  Serial.println(mq7Value);

  // =====================================
  // CHAR BUFFER
  // =====================================

  char tempStr[10];
  char humStr[10];
  char mq135Str[10];
  char mq7Str[10];

  dtostrf(temp, 1, 2, tempStr);
  dtostrf(hum, 1, 2, humStr);

  sprintf(mq135Str, "%d", mq135Value);
  sprintf(mq7Str, "%d", mq7Value);

  // =====================================
  // MQTT PUBLISH
  // =====================================

  bool pub1 = client.publish(
    "iot/monitoring/temp",
    tempStr
  );

  Serial.print("Publish Temp : ");
  Serial.println(pub1);

  bool pub2 = client.publish(
    "iot/monitoring/humidity",
    humStr
  );

  Serial.print("Publish Humidity : ");
  Serial.println(pub2);

  bool pub3 = client.publish(
    "iot/monitoring/mq135",
    mq135Str
  );

  Serial.print("Publish MQ135 : ");
  Serial.println(pub3);

  bool pub4 = client.publish(
    "iot/monitoring/mq7",
    mq7Str
  );

  Serial.print("Publish MQ7 : ");
  Serial.println(pub4);

  // =====================================
  // AUTO MODE
  // =====================================
  if (autoMode) {

    // BAHAYA
    if (
      mq135Value > 1500 ||
      mq7Value > 1200
    ) {

      digitalWrite(RELAY_PIN, HIGH);

      digitalWrite(BUZZER, HIGH);

      pixels.setPixelColor(
        0,
        pixels.Color(255, 0, 0)
      );

      pixels.show();

      bool pubStatus =
      client.publish(
        "iot/status",
        "BAHAYA"
      );

      Serial.print("Publish Status : ");
      Serial.println(pubStatus);

      Serial.println("STATUS -> BAHAYA");
    }

    // AMAN
    else {

      digitalWrite(RELAY_PIN, LOW);

      digitalWrite(BUZZER, LOW);

      pixels.setPixelColor(
        0,
        pixels.Color(0, 255, 0)
      );

      pixels.show();

      bool pubStatus =
      client.publish(
        "iot/status",
        "AMAN"
      );

      Serial.print("Publish Status : ");
      Serial.println(pubStatus);

      Serial.println("STATUS -> AMAN");
    }
  }

  Serial.println("============================");

  delay(2000);
}