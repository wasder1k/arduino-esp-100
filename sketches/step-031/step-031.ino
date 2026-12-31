#include <ESP8266WiFi.h>
// ── Wi-Fi: впиши свои данные сюда (или создай файл secrets.h рядом со скетчем) ──
#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID "ТВОЙ_WIFI"
#define WIFI_PASS "ТВОЙ_ПАРОЛЬ"
#endif

const uint32_t MAX_BACKOFF = 30000;
uint32_t lastTry = 0;
uint32_t backoff = 1000;      // пауза между попытками: 1, 2, 4 ... 30 с
bool wasConnected = false;

void printInfo() {
  Serial.print("IP: ");   Serial.println(WiFi.localIP());
  Serial.print("RSSI: "); Serial.println(WiFi.RSSI());
  Serial.print("heap: "); Serial.println(ESP.getFreeHeap());
}

void tryConnect() {
  Serial.printf("[WiFi] попытка, статус=%d, heap=%u\n", WiFi.status(), ESP.getFreeHeap());
  WiFi.disconnect();
  WiFi.begin(WIFI_SSID, WIFI_PASS);
}

void setup() {
  Serial.begin(115200);
  delay(200);
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  tryConnect();
  // ждём не дольше 10 с: вечной петли в setup быть не должно
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && (uint32_t)(millis() - t0) < 10000) {
    delay(250);
    Serial.print('.');
  }
  Serial.println();
  if (WiFi.status() == WL_CONNECTED) printInfo();
}

void loop() {
  bool now = (WiFi.status() == WL_CONNECTED);
  if (now && !wasConnected) {
    Serial.println("Сеть есть!");
    printInfo();
    backoff = 1000;                 // успех — сбрасываем паузу
  }
  if (!now && wasConnected) Serial.println("Сеть пропала, пробую снова");
  wasConnected = now;

  if (!now && (uint32_t)(millis() - lastTry) >= backoff) {
    lastTry = millis();
    tryConnect();
    backoff = (backoff * 2 > MAX_BACKOFF) ? MAX_BACKOFF : backoff * 2;
  }
}
