#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <LittleFS.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>
#include <ArduinoJson.h>
// ── Wi-Fi: впиши свои данные сюда (или создай файл secrets.h рядом со скетчем) ──
#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID "ТВОЙ_WIFI"
#define WIFI_PASS "ТВОЙ_ПАРОЛЬ"
#endif

const uint8_t TRIG_PIN = D5, ECHO_PIN = D6, DHT_PIN = D4;
LiquidCrystal_I2C lcd(0x27, 16, 2);
DHT dht(DHT_PIN, DHT11);
ESP8266WebServer server(80);
float cm = 0, hum = NAN, temp = NAN;
uint32_t lastCm = 0, lastDht = 0, lastLcd = 0, zeros = 0, total = 0;

float readCm() {
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10); digitalWrite(TRIG_PIN, LOW);
  uint32_t us = pulseIn(ECHO_PIN, HIGH, 30000);
  return us ? us * 0.034f / 2.0f : 0;   // 0 = нет эха
}
void handleData() {
  JsonDocument doc;
  doc["cm"] = cm; doc["ok"] = (cm > 0); doc["zeros"] = zeros; doc["total"] = total;
  doc["t"] = isnan(temp) ? 0 : temp; doc["h"] = isnan(hum) ? 0 : hum;
  doc["uptime"] = millis() / 1000; doc["heap"] = ESP.getFreeHeap();
  char buf[160];
  serializeJson(doc, buf, sizeof(buf));   // в буфер, без String
  server.send(200, "application/json", buf);
}

void handleIndex() {
  File f = LittleFS.open("/index.html", "r");
  if (!f) { server.send(404, "text/plain", "no index"); return; }
  server.streamFile(f, "text/html"); f.close();
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT); pinMode(ECHO_PIN, INPUT);
  dht.begin(); Wire.begin(D2, D1); lcd.init(); lcd.backlight(); LittleFS.begin();
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_SSID, WIFI_PASS);
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && (uint32_t)(millis() - t0) < 10000) delay(250);
  Serial.print("IP: "); Serial.println(WiFi.localIP());
  if (WiFi.status() == WL_CONNECTED) configTime(5 * 3600, 0, "pool.ntp.org");
  server.on("/", HTTP_GET, handleIndex);
  server.on("/api/data", HTTP_GET, handleData);
  server.begin();
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) server.handleClient();
  if ((uint32_t)(millis() - lastCm) >= 250) {
    lastCm = millis(); cm = readCm(); total++; if (cm <= 0) zeros++;
  }
  if ((uint32_t)(millis() - lastDht) >= 2000) {
    lastDht = millis();
    float h = dht.readHumidity(), t = dht.readTemperature();
    if (!isnan(h) && !isnan(t)) { hum = h; temp = t; }   // ошибка — оставляем прошлое
  }
  if ((uint32_t)(millis() - lastLcd) >= 500) {
    lastLcd = millis();
    char l0[17], l1[17];
    snprintf(l0, sizeof(l0), "cm:%6.1f z:%u", cm, (unsigned)zeros);
    snprintf(l1, sizeof(l1), "T:%2.0fC H:%2.0f%%", temp, hum);
    lcd.setCursor(0, 0); lcd.print(l0);
    lcd.setCursor(0, 1); lcd.print(l1);
  }
}
