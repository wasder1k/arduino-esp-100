#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <LittleFS.h>
// ── Wi-Fi: впиши свои данные сюда (или создай файл secrets.h рядом со скетчем) ──
#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID "ТВОЙ_WIFI"
#define WIFI_PASS "ТВОЙ_ПАРОЛЬ"
#endif

ESP8266WebServer server(80);

void handleIndex() {
  File f = LittleFS.open("/index.html", "r");
  if (!f) {
    server.send(404, "text/plain", "no index.html, upload LittleFS data");
    return;
  }
  server.streamFile(f, "text/html");   // не держим страницу в RAM
  f.close();                           // закрывай файл всегда
}

void handleFs() {
  char buf[256];
  int n = snprintf(buf, sizeof(buf), "{\"used\":%u,\"total\":%u,\"files\":[",
                   (unsigned)LittleFS.usedBytes(), (unsigned)LittleFS.totalBytes());
  Dir dir = LittleFS.openDir("/");
  bool first = true;
  while (dir.next()) {
    n += snprintf(buf + n, sizeof(buf) - n, "%s\"%s\"", first ? "" : ",", dir.fileName().c_str());
    first = false;
  }
  snprintf(buf + n, sizeof(buf) - n, "]}");
  server.send(200, "application/json", buf);
}

void setup() {
  Serial.begin(115200);
  if (!LittleFS.begin()) {              // проверяем, а не верим на слово
    Serial.println("LittleFS не смонтировался");
  }
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && (uint32_t)(millis() - t0) < 10000) delay(250);
  Serial.print("IP: "); Serial.println(WiFi.localIP());
  server.on("/", HTTP_GET, handleIndex);
  server.on("/api/fs", HTTP_GET, handleFs);
  server.onNotFound([]() { server.send(404, "text/plain", "not found"); });
  server.begin();
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) server.handleClient();
}
