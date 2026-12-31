#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>
#define TRIG D5
#define ECHO D6
#define DHT_PIN D4
const char* SSID = "your_wifi";
const char* PASS = "your_pass";
LiquidCrystal_I2C lcd(0x27, 16, 2);
DHT dht(DHT_PIN, DHT11);
ESP8266WebServer server(80);
struct State { float dist, t, h; bool alarm; uint32_t up; };
State S = {0, 0, 0, false, 0};
float readDist() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);
  return us ? us * 0.034 / 2.0 : -1;
}
void updateState() {
  float d = readDist();
  if (d > 0) S.dist = d;                 // ошибка датчика — оставляем старое
  float t = dht.readTemperature(), h = dht.readHumidity();
  if (!isnan(t)) S.t = t;
  if (!isnan(h)) S.h = h;
  S.alarm = (S.dist > 0 && S.dist < 50);
  S.up = millis() / 1000;
}
void renderLcd() {
  char b[17];
  snprintf(b, sizeof(b), "D:%5.1fcm %s", S.dist, S.alarm ? "!" : " ");
  lcd.setCursor(0, 0); lcd.print(b);
  snprintf(b, sizeof(b), "T:%2.0fC H:%2.0f%%  ", S.t, S.h);
  lcd.setCursor(0, 1); lcd.print(b);
}
void renderJson() {
  char buf[128];
  snprintf(buf, sizeof(buf), "{\"dist\":%.1f,\"t\":%.1f,\"h\":%.0f,\"alarm\":%s,\"up\":%lu}",
           S.dist, S.t, S.h, S.alarm ? "true" : "false", (unsigned long)S.up);
  server.send(200, "application/json", buf);
}
void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  Wire.begin(D2, D1); lcd.init(); lcd.backlight(); dht.begin();
  WiFi.mode(WIFI_STA); WiFi.begin(SSID, PASS);
  server.on("/api/state", HTTP_GET, renderJson); server.begin();
}
void loop() {
  static uint32_t lastUp = 0, lastLcd = 0;
  if (millis() - lastUp >= 2000) { lastUp = millis(); updateState(); }
  if (millis() - lastLcd >= 500) { lastLcd = millis(); renderLcd(); }
  server.handleClient();
}
