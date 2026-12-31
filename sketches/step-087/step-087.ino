#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#define TRIG D5
#define ECHO D6
#define LED D7

const char* SSID = "your_wifi";
const char* PASS = "your_pass";
const char* TOKEN = "123456:PUT_TOKEN";   // лучше в secrets.h
const char* CHAT = "123456789";
const uint32_t COOLDOWN = 300000UL;       // 5 минут

uint32_t lastSent = 0;
int nearCnt = 0;
bool alarmed = false;

float readDist() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);
  return us ? us * 0.034 / 2.0 : -1;
}

bool sendTelegram(int cm) {
  char url[160], body[128];
  snprintf(url, sizeof(url), "http://api.telegram.org/bot%s/sendMessage", TOKEN);
  snprintf(body, sizeof(body), "chat_id=%s&text=ALERT%%3A+person+at+%d+cm", CHAT, cm);
  WiFiClient c;
  HTTPClient http;
  http.setTimeout(4000);
  if (!http.begin(c, url)) return false;
  http.addHeader("Content-Type", "application/x-www-form-urlencoded");
  int code = http.POST(body);    // проверяем ответ, а не верим пакету
  http.end();
  Serial.printf("tg code=%d\n", code);
  return code == 200;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT); pinMode(LED, OUTPUT);
  WiFi.mode(WIFI_STA); WiFi.begin(SSID, PASS);
  lastSent = millis() - COOLDOWN;  // первая тревога уходит сразу
}

void loop() {
  static uint32_t last = 0;
  if (millis() - last < 100) return;
  last = millis();
  if (WiFi.status() != WL_CONNECTED) return;
  float d = readDist();
  if (d < 0) return;
  if (d < 50) nearCnt++; else if (d > 70) nearCnt = 0;
  alarmed = nearCnt >= 3;
  digitalWrite(LED, alarmed);
  if (alarmed && millis() - lastSent >= COOLDOWN) {
    if (sendTelegram((int)d)) lastSent = millis();
  }
}
