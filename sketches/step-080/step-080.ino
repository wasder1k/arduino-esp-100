#include <ESP8266WiFi.h>
#include <ArduinoOTA.h>
#include <ESP8266WebServer.h>
#include <ElegantOTA.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>
#include <LittleFS.h>
#include <ArduinoJson.h>
const char* SSID = "МойWiFi";
const char* PASS = "пароль";
DHT dht(D5, DHT11);
ESP8266WebServer server(80);
LiquidCrystal_I2C lcd(0x27, 16, 2);
uint8_t period = 10, tmax = 35;
uint32_t nextMeasure = 0, lastHeap = 0, lastTry = 0, waitMs = 5000;
uint16_t attempts = 0;
void loadCfg() {                  // настройки из LittleFS, иначе дефолты
  File f = LittleFS.open("/config.json", "r"); if (!f) return;
  JsonDocument d;
  if (deserializeJson(d, f) == DeserializationError::Ok) {
    uint8_t p = d["period"] | 10, t = d["tmax"] | 35;
    if (p >= 5 && p <= 300) period = p; if (t <= 60) tmax = t;
  }
  f.close();
}
void logLine(const char* s) {     // "a" = дописывание, не стираем лог
  File f = LittleFS.open("/log.txt", "a"); if (!f) return;
  f.println(s);
  bool big = f.size() > 20000; f.close();
  if (big) LittleFS.remove("/log.txt");
}
void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);
  lcd.init(); lcd.backlight(); dht.begin();
  if (!LittleFS.begin()) { LittleFS.format(); LittleFS.begin(); }
  loadCfg();
  Serial.printf("Reset: %s heap=%u\n", ESP.getResetReason().c_str(), ESP.getFreeHeap());
  WiFi.mode(WIFI_STA); WiFi.persistent(false); WiFi.begin(SSID, PASS);
  ArduinoOTA.setHostname("meteo-v2"); ArduinoOTA.setPassword("ota1234"); ArduinoOTA.begin();
  ElegantOTA.begin(&server, "admin", "ota1234"); server.begin();
  nextMeasure = millis();
}
void loop() {
  uint32_t now = millis();
  ArduinoOTA.handle(); server.handleClient(); ElegantOTA.loop();
  if (WiFi.status() != WL_CONNECTED && now - lastTry >= waitMs) {
    lastTry = now; WiFi.begin(SSID, PASS);
    waitMs = (waitMs >= 30000) ? 60000 : waitMs * 2;
    if (++attempts >= 10) { delay(50); ESP.restart(); }
  } else if (WiFi.status() == WL_CONNECTED && attempts) { attempts = 0; waitMs = 5000; }
  if ((uint32_t)(now - nextMeasure) >= (uint32_t)period * 1000UL) {
    nextMeasure += (uint32_t)period * 1000UL;   // план от плана: без дрейфа
    if ((uint32_t)(now - nextMeasure) > (uint32_t)period * 1000UL) nextMeasure = now;
    float t = dht.readTemperature(), h = dht.readHumidity();
    if (!isnan(t)) {
      char line[40]; snprintf(line, sizeof(line), "t=%d h=%d", (int)t, (int)h); logLine(line);
      char row[17]; snprintf(row, sizeof(row), "T:%dC H:%d%% %s", (int)t, (int)h, t >= tmax ? "!" : "");
      lcd.setCursor(0, 0); lcd.print(row);
    }
  }
  if (now - lastHeap >= 30000) {
    lastHeap = now;
    Serial.printf("heap=%u max=%u frag=%u%% up=%lus\n", ESP.getFreeHeap(),
                  ESP.getMaxFreeBlockSize(), ESP.getHeapFragmentation(), (unsigned long)now / 1000);
  }
  yield();
}
