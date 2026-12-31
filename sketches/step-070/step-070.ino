#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <WiFiClientSecure.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>
const char* SSID = "ТВОЙ_WIFI", *PASS = "ТВОЙ_ПАРОЛЬ";
const char* TG_TOKEN = "123456:ABC", *TG_CHAT = "123456789";
const int TRIG = D5, ECHO = D6;
DHT dht(D7, DHT11); LiquidCrystal_I2C lcd(0x27, 16, 2);
WiFiClient net; PubSubClient mqtt(net); WiFiClientSecure tls;
unsigned long lastMqtt = 0, lastLcd = 0, lastDist = 0, lastPub = 0, lastSent = 0; int nearCount = 0;
long readDistance() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2); digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);
  return us ? (long)(us * 0.034 / 2) : 0;
}
void sendTelegram(long cm) {
  if (WiFi.status() != WL_CONNECTED) return;
  tls.setInsecure();
  if (!tls.connect("api.telegram.org", 443)) return;
  char body[96], head[240], line[48];
  int n = snprintf(body, sizeof(body), "chat_id=%s&text=Someone+near+%ldcm", TG_CHAT, cm);
  snprintf(head, sizeof(head), "POST /bot%s/sendMessage HTTP/1.1\r\nHost: api.telegram.org\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: %d\r\nConnection: close\r\n\r\n", TG_TOKEN, n);
  tls.print(head); tls.print(body);
  unsigned long t0 = millis();
  while (tls.connected() && !tls.available() && millis() - t0 < 8000) delay(10);
  tls.readBytesUntil('\n', line, sizeof(line));
  Serial.printf("TG: %s heap=%u\n", line, ESP.getFreeHeap());
  tls.stop();
}
void setup() {
  Serial.begin(115200); pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  Wire.begin(D2, D1); lcd.init(); lcd.backlight(); dht.begin();
  WiFi.mode(WIFI_STA); WiFi.begin(SSID, PASS);
  mqtt.setServer("test.mosquitto.org", 1883);
}
void loop() {
  if (WiFi.status() == WL_CONNECTED && !mqtt.connected() && millis() - lastMqtt >= 5000) {
    lastMqtt = millis();
    char cid[32]; snprintf(cid, sizeof(cid), "esp8266-%08X", ESP.getChipId());
    if (mqtt.connect(cid)) Serial.println("MQTT ok");
  }
  if (mqtt.connected()) mqtt.loop();
  if (millis() - lastDist >= 200) {
    lastDist = millis();
    long cm = readDistance();
    if (cm > 3 && cm < 50) nearCount++; else nearCount = 0;
    if (nearCount >= 3) {
      nearCount = 0;
      if (lastSent == 0 || millis() - lastSent >= 300000UL) { lastSent = millis(); sendTelegram(cm); }
    }
  }
  if (millis() - lastPub >= 60000) {
    lastPub = millis();
    float t = dht.readTemperature(), h = dht.readHumidity();
    if (!isnan(t) && !isnan(h) && mqtt.connected()) {
      char buf[32];
      snprintf(buf, sizeof(buf), "%.1f", t); mqtt.publish("myhome/esp86/temp", buf, true);
      snprintf(buf, sizeof(buf), "%.0f", h); mqtt.publish("myhome/esp86/hum", buf, true);
    }
  }
  if (millis() - lastLcd >= 500) {
    lastLcd = millis();
    float t = dht.readTemperature(), h = dht.readHumidity();
    lcd.setCursor(0, 0); lcd.printf("T:%4.1f H:%3.0f%%", isnan(t) ? 0.0 : t, isnan(h) ? 0.0 : h);
    lcd.setCursor(0, 1); lcd.printf("dist:%3ld cm D0  ", readDistance());
  }
}
