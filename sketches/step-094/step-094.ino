#include <ESP8266WiFi.h>
#include <ArduinoOTA.h>
#include <ArduinoJson.h>
#include <LittleFS.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID "test-ap"
#define WIFI_PASS "12345678"
#define OTA_PASS  "ota12345"
#endif

LiquidCrystal_I2C lcd(0x27, 16, 2);
const char* FW_VER = "v2";
uint8_t porogOn = 30;

void loadConfig() {
  File f = LittleFS.open("/config.json", "r");
  if (!f) { Serial.println(F("config.json net — porog 30")); return; }
  JsonDocument doc;
  if (deserializeJson(doc, f) == DeserializationError::Ok) {
    porogOn = doc["porog_on"] | 30;
  }
  f.close();
  Serial.printf("porogOn=%u\n", porogOn);
}

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);
  lcd.init(); lcd.backlight();
  lcd.print(FW_VER);
  LittleFS.begin();
  loadConfig();

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  Serial.println(WiFi.localIP());

  ArduinoOTA.setPort(8266);
  ArduinoOTA.setHostname("datchik");
  ArduinoOTA.setPassword(OTA_PASS);
  ArduinoOTA.onStart([]() { Serial.println(F("OTA start")); });
  ArduinoOTA.onEnd([]() { Serial.println(F("OTA done")); });
  ArduinoOTA.onError([](ota_error_t e) { Serial.printf("OTA err %u\n", e); });
  ArduinoOTA.begin();
}

void loop() {
  ArduinoOTA.handle();
  // здесь обычная работа: датчик, LCD, реле
}
