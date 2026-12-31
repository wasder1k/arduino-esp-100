#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "ТВОЙ_WIFI";
const char* WIFI_PASS = "ТВОЙ_ПАРОЛЬ";
const int LED_PIN = D5; // D4 занят встроенным LED и страп-пином

WiFiClient net;
PubSubClient mqtt(net);
volatile bool pending = false;
int newLed = 0, newBright = 128;
unsigned long lastTry = 0;

void onMessage(char* topic, byte* payload, unsigned int len) {
  // payload не заканчивается нулём — длину передаём явно
  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, payload, len);
  if (err) { Serial.println("bad json"); return; } // битый JSON не роняет плату
  int led = doc["led"] | 0;
  int bright = doc["bright"] | 128;
  if (bright < 0) bright = 0;
  if (bright > 255) bright = 255;
  newLed = (led != 0) ? 1 : 0;
  newBright = bright;
  pending = true; // тяжёлое и сеть делаем в loop, не в колбэке
}

void reconnect() {
  char cid[32];
  snprintf(cid, sizeof(cid), "esp8266-%08X", ESP.getChipId());
  if (mqtt.connect(cid)) {
    mqtt.subscribe("myhome/esp8266/cmd", 1); // QoS 1: команда не потеряется
    Serial.println("subscribed");
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  mqtt.setCallback(onMessage);
  mqtt.setServer("test.mosquitto.org", 1883);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    if (!mqtt.connected() && millis() - lastTry >= 5000) {
      lastTry = millis();
      reconnect();
    }
    mqtt.loop();
  }
  if (pending) {
    pending = false;
    analogWrite(LED_PIN, newLed ? newBright : 0);
    Serial.printf("led=%d bright=%d\n", newLed, newBright);
  }
}
