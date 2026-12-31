#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <LittleFS.h>

ESP8266WebServer server(80);
bool stationMode = false;

bool readConfig(String &ssid, String &pass) {
  File f = LittleFS.open("/wifi.txt", "r");
  if (!f) return false;
  ssid = f.readStringUntil('\n'); ssid.trim();
  pass = f.readStringUntil('\n'); pass.trim();
  f.close();
  return ssid.length() > 0;
}

void startAP() {
  WiFi.mode(WIFI_AP);
  WiFi.softAP("ESP-Setup", "12345678");   // WPA2: пароль от 8 символов
  Serial.print("AP IP: "); Serial.println(WiFi.softAPIP());
}

void handleRoot() {
  server.send(200, "text/html; charset=utf-8",
    "<h3>ESP8266 Setup</h3>"
    "<form action='/save' method='POST'>"
    "SSID: <input name='ssid'><br>"
    "Pass: <input name='pass' type='password'><br>"
    "<button>OK</button></form>");
}

void handleSave() {
  String ssid = server.arg("ssid");
  String pass = server.arg("pass");
  if (ssid.length() == 0) { server.send(400, "text/plain", "empty ssid"); return; }
  File f = LittleFS.open("/wifi.txt", "w");
  if (!f) { server.send(500, "text/plain", "fs error"); return; }
  f.println(ssid); f.println(pass);
  f.close();                             // закрываем файл до перезагрузки
  server.send(200, "text/plain", "saved, rebooting");
  delay(300);
  ESP.restart();
}

void setup() {
  Serial.begin(115200);
  LittleFS.begin();
  server.on("/", HTTP_GET, handleRoot);
  server.on("/save", HTTP_POST, handleSave);   // без этого форма шлёт в никуда
  server.begin();
  String ssid, pass;
  if (!readConfig(ssid, pass)) { startAP(); return; }
  stationMode = true;
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, pass);
}

void loop() {
  server.handleClient();   // работает и в AP, и в STA
  if (stationMode && WiFi.status() != WL_CONNECTED && millis() > 15000) {
    stationMode = false;
    startAP();             // неверный пароль или роутер недоступен — снова AP
  }
}
