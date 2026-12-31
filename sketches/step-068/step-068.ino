#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "ТВОЙ_WIFI";
const char* WIFI_PASS = "ТВОЙ_ПАРОЛЬ";
const int TRIG = D5, ECHO = D6;
int threshold = 50;
ESP8266WebServer server(80);

long readDistance() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);
  if (us == 0) return 0;
  return (long)(us * 0.034 / 2);
}

void handleState() {
  if (!server.hasArg("plain")) { // тело POST пустое или не тот Content-Type
    server.send(400, "application/json", "{\"ok\":false}");
    return;
  }
  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, server.arg("plain"));
  if (!err && doc["threshold"].is<int>()) {
    int v = doc["threshold"];
    if (v >= 5 && v <= 400) threshold = v; // защита от мусора
  }
  JsonDocument out;
  out["ok"] = !err;
  out["threshold"] = threshold;
  out["distance"] = readDistance();
  char buf[128];
  serializeJson(out, buf, sizeof(buf));
  server.send(err ? 400 : 200, "application/json", buf);
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  server.on("/api/state", HTTP_POST, handleState);
  server.begin();
}

void loop() {
  server.handleClient(); // обслуживаем входящие HTTP-запросы
  static unsigned long last = 0;
  if (millis() - last >= 5000) {
    last = millis();
    Serial.printf("IP=%s dist=%ld thr=%d\n",
      WiFi.localIP().toString().c_str(), readDistance(), threshold);
  }
}
