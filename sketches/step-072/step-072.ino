#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ElegantOTA.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

const char* SSID = "МойWiFi";
const char* PASS = "пароль";
ESP8266WebServer server(80);
LiquidCrystal_I2C lcd(0x27, 16, 2);
bool shown = false;

void showNet() {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(F("OTA: /update"));
  lcd.setCursor(0, 1);
  lcd.print(WiFi.localIP());
}

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);             // SDA = D2, SCL = D1
  lcd.init();
  lcd.backlight();                // LCD питаем от 3V3: нет 5 В на I2C
  lcd.print(F("Boot..."));

  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASS);
  server.on("/", HTTP_GET, []() {
    server.send(200, "text/plain; charset=utf-8", "meteo ok");
  });
  ElegantOTA.begin(&server, "admin", "ota1234"); // логин и пароль обязательны
  server.begin();
}

void loop() {
  server.handleClient();          // отдаёт /update и принимает .bin
  ElegantOTA.loop();              // прогресс и перезагрузка после заливки
  if (WiFi.status() == WL_CONNECTED && !shown) {
    shown = true;
    showNet();
    Serial.print(F("Открой http://"));
    Serial.print(WiFi.localIP());
    Serial.println(F("/update"));
  }
  if (WiFi.status() != WL_CONNECTED && shown) shown = false;
  delay(2);
}
