#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>
const int TRIG = D5, ECHO = D6;
#define DHT_PIN D4
#define RELAY D7     // модуль активный LOW
#define TOUCH D0     // TTP223: касание = HIGH
const char *SSID = "your_wifi", *PASS = "your_pass";
LiquidCrystal_I2C lcd(0x27, 16, 2);
DHT dht(DHT_PIN, DHT11);
ESP8266WebServer server(80);
struct State { float dist, t, h; bool armed, alarm, relay; };
State S = {0, 0, 0, true, false, false};
int nearCnt = 0;
float readDist() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);
  return us ? us * 0.034 / 2.0 : -1;
}
void update() {
  float d = readDist();
  if (d <= 0) return;
  S.dist = d;
  if (!S.armed) return;
  if (d < 50) { if (++nearCnt >= 3) { S.alarm = true; S.relay = true; } }
  else if (d > 70) { nearCnt = 0; S.alarm = false; S.relay = false; }
}
void renderLcd() {
  char b[17];
  snprintf(b, sizeof(b), "D:%5.1fcm %s", S.dist, S.armed ? "ARM  " : "OFF  ");
  lcd.setCursor(0, 0); lcd.print(b);
  snprintf(b, sizeof(b), "T:%2.0fC R:%s   ", S.t, S.relay ? "ON " : "OFF");
  lcd.setCursor(0, 1); lcd.print(b);
}
void renderJson() {
  char buf[140];
  snprintf(buf, sizeof(buf), "{\"dist\":%.1f,\"t\":%.1f,\"h\":%.0f,\"armed\":%s,\"alarm\":%s,\"relay\":%s}",
           S.dist, S.t, S.h, S.armed ? "true" : "false", S.alarm ? "true" : "false", S.relay ? "true" : "false");
  server.send(200, "application/json", buf);
}
void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);  // реле выключено
  pinMode(TOUCH, INPUT);
  Wire.begin(D2, D1); lcd.init(); lcd.backlight(); dht.begin();
  WiFi.mode(WIFI_STA); WiFi.begin(SSID, PASS);
  server.on("/api/state", HTTP_GET, renderJson); server.begin();
}
void loop() {
  static uint32_t lastRead = 0, lastDht = 0, lastLcd = 0; static bool touchWas = false;
  bool touch = digitalRead(TOUCH);
  if (touch && !touchWas) { S.armed = !S.armed; if (!S.armed) { S.alarm = false; S.relay = false; nearCnt = 0; } }
  touchWas = touch;
  if (millis() - lastRead >= 200) { lastRead = millis(); update(); digitalWrite(RELAY, S.relay ? LOW : HIGH); }
  if (millis() - lastDht >= 2500) {
    lastDht = millis();
    float t = dht.readTemperature(), h = dht.readHumidity();
    if (!isnan(t)) S.t = t; if (!isnan(h)) S.h = h;
  }
  if (millis() - lastLcd >= 500) { lastLcd = millis(); renderLcd(); }
  server.handleClient();
}
