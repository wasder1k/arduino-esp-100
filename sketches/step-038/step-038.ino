#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ESP8266mDNS.h>
// ── Wi-Fi: впиши свои данные сюда (или создай файл secrets.h рядом со скетчем) ──
#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID "ТВОЙ_WIFI"
#define WIFI_PASS "ТВОЙ_ПАРОЛЬ"
#endif

const char *HOSTNAME = "esp";
ESP8266WebServer server(80);

void handleRoot() {
  String s = "<h1>hello from ";
  s += HOSTNAME;
  s += ".local</h1><p>IP: ";
  s += WiFi.localIP().toString();
  s += "</p>";
  server.send(200, "text/html; charset=utf-8", s);
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && (uint32_t)(millis() - t0) < 10000) delay(250);

  Serial.print("IP: "); Serial.println(WiFi.localIP());
  server.on("/", HTTP_GET, handleRoot);
  server.begin();

  if (MDNS.begin(HOSTNAME)) {          // имя без .local
    MDNS.addService("http", "tcp", 80);
    Serial.printf("Открой http://%s.local\n", HOSTNAME);
  } else {
    Serial.println("mDNS не стартовал");
  }
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) server.handleClient();
  MDNS.update();   // на ESP8266 не обязателен, но не мешает
}
