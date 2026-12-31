#include <ESP8266WiFi.h>
#include <ArduinoOTA.h>

const char* SSID = "МойWiFi";
const char* PASS = "пароль";
const uint8_t RELAY = D5;          // модуль реле активен LOW
bool otaReady = false;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY, OUTPUT);
  digitalWrite(RELAY, HIGH);       // реле обесточено, пока не начали работу

  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASS);
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 10000) delay(100);
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println(F("WiFi нет — OTA не стартует, плата работает локально"));
    return;
  }
  Serial.print(F("IP: "));
  Serial.println(WiFi.localIP());

  ArduinoOTA.setHostname("meteo-ota");   // имя в списке сетевых портов IDE
  ArduinoOTA.setPassword("ota1234");     // без пароля зальёт любой в сети
  ArduinoOTA.onStart([]() {
    digitalWrite(RELAY, HIGH);           // на время прошивки нагрузка выключена
    Serial.println(F("OTA: старт"));
  });
  ArduinoOTA.onProgress([](unsigned int p, unsigned int total) {
    Serial.printf("OTA: %u%%\r\n", p * 100 / total);
  });
  ArduinoOTA.onEnd([]() { Serial.println(F("OTA: готово, перезагрузка")); });
  ArduinoOTA.onError([](ota_error_t e) { Serial.printf("OTA ошибка: %u\r\n", (unsigned)e); });
  ArduinoOTA.begin();
  otaReady = true;
  Serial.println(F("OTA готова: выбери сетевой порт в IDE"));
}

void loop() {
  if (otaReady) ArduinoOTA.handle();   // частый вызов — иначе аплоад рвётся
  delay(10);
}
