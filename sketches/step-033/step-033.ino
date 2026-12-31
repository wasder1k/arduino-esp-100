#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
// ── Wi-Fi: впиши свои данные сюда (или создай файл secrets.h рядом со скетчем) ──
#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID "ТВОЙ_WIFI"
#define WIFI_PASS "ТВОЙ_ПАРОЛЬ"
#endif

const uint8_t TRIG_PIN = D5;
const uint8_t ECHO_PIN = D6;
const uint8_t LED_PIN  = LED_BUILTIN;   // встроенный LED на D4, горит при LOW

ESP8266WebServer server(80);
float lastCm = 0;
uint32_t lastMeasure = 0;

float readCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);   // TRIG не держим HIGH
  digitalWrite(TRIG_PIN, LOW);
  uint32_t us = pulseIn(ECHO_PIN, HIGH, 30000);          // таймаут 30 мс
  return us ? us * 0.034f / 2.0f : 0;                    // 0 — нет эха
}

void handleData() {   // отдаём последний замер, pulseIn тут не блокирует
  char buf[48];
  snprintf(buf, sizeof(buf), "{\"cm\":%.1f}", lastCm);
  server.send(200, "application/json", buf);
}

void handleLed() {
  String s = server.arg("state");
  if (s == "1") digitalWrite(LED_PIN, LOW);
  else if (s == "0") digitalWrite(LED_PIN, HIGH);
  else { server.send(400, "text/plain", "state=0 or 1"); return; }
  server.send(200, "application/json", "{\"ok\":true}");
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, HIGH);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && (uint32_t)(millis() - t0) < 10000) delay(250);
  Serial.print("IP: "); Serial.println(WiFi.localIP());
  server.on("/api/data", HTTP_GET, handleData);
  server.on("/api/led", HTTP_GET, handleLed);
  server.onNotFound([]() { server.send(404, "text/plain", "not found"); });
  server.begin();
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) server.handleClient();
  if ((uint32_t)(millis() - lastMeasure) >= 250) {   // не чаще 4 раз/с
    lastMeasure = millis();
    lastCm = readCm();
    Serial.printf("cm=%.1f\n", lastCm);
  }
}
