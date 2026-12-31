#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecure.h>
// ── Wi-Fi: впиши свои данные сюда (или создай файл secrets.h рядом со скетчем) ──
#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID "ТВОЙ_WIFI"
#define WIFI_PASS "ТВОЙ_ПАРОЛЬ"
#endif

HTTPClient http;
WiFiClient plain;
WiFiClientSecure tls;
uint32_t lastRun = 0;

void getExample() {
  http.setTimeout(4000);
  http.setUserAgent("esp8266-course/1.0");
  http.setFollowRedirects(HTTPC_STRICT_FOLLOW_REDIRECTS);
  if (!http.begin(plain, "http://example.com/")) { Serial.println("bad url"); return; }
  uint32_t t0 = millis();
  int code = http.GET();
  Serial.printf("GET code=%d за %u мс, heap=%u\n", code,
                (unsigned)(millis() - t0), (unsigned)ESP.getFreeHeap());
  if (code == 200) Serial.println(http.getString().substring(0, 80));
  http.end();   // обязательно, даже при ошибке, иначе сокет и память висят
}

void postJson() {
  tls.setInsecure();   // учебно: шифрование есть, проверки сертификата нет
  http.setTimeout(6000);
  if (!http.begin(tls, "https://httpbin.org/post")) { Serial.println("bad url"); return; }
  http.addHeader("Content-Type", "application/json");
  int code = http.POST("{\"id\":\"esp\",\"cm\":12.5}");
  Serial.printf("POST code=%d, heap=%u\n", code, (unsigned)ESP.getFreeHeap());
  if (code == 200) Serial.println(http.getString().substring(0, 120));
  http.end();
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && (uint32_t)(millis() - t0) < 10000) delay(250);
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) return;
  if (lastRun != 0 && (uint32_t)(millis() - lastRun) < 30000) return;
  lastRun = millis();
  getExample();   // эти вызовы синхронные: loop стоит, пока идёт запрос
  postJson();
}
