#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>

const char* AP_NAME = "ESP-Radio";
const char* AP_PASS = "12345678"; // WPA2: минимум 8 символов
ESP8266WebServer server(80);

void handleRoot() {
  char page[192];
  snprintf(page, sizeof(page),
    "ESP8266 radio\nuptime=%lu s\nheap=%u\nclients=%u\n",
    millis() / 1000, ESP.getFreeHeap(), WiFi.softAPgetStationNum());
  server.send(200, "text/plain; charset=utf-8", page);
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_AP);
  if (!WiFi.softAP(AP_NAME, AP_PASS)) {
    Serial.println("AP start fail");
  }
  Serial.print("AP IP: ");
  Serial.println(WiFi.softAPIP()); // 192.168.4.1
  server.on("/", HTTP_GET, handleRoot);
  server.begin();
}

void loop() {
  server.handleClient(); // обслуживаем запросы телефона
  static unsigned long last = 0;
  if (millis() - last >= 5000) {
    last = millis();
    Serial.printf("clients=%u heap=%u\n",
      WiFi.softAPgetStationNum(), ESP.getFreeHeap());
  }
}
