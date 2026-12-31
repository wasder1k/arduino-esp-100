#include <ESP8266WiFi.h>
const char* SSID = "your_wifi";
const char* PASS = "your_pass";
uint32_t startMs;

void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.printf("reset reason: %s\n", ESP.getResetReason().c_str());
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASS);
  startMs = millis();
  Serial.println(F("WiFi ON - меряй ток в разрыве +5 В"));
}

void loop() {
  static bool off = false;
  if (!off && millis() - startMs >= 15000) {
    off = true;
    Serial.printf("heap=%u uptime=%lus\n", ESP.getFreeHeap(), millis() / 1000);
    WiFi.disconnect(true);
    WiFi.mode(WIFI_OFF);                 // радио выключено — ток падает
    Serial.println(F("WiFi OFF - меряй ток снова"));
  }
  if (off && millis() - startMs >= 30000) {
    Serial.printf("heap=%u uptime=%lus - готово\n", ESP.getFreeHeap(), millis() / 1000);
    while (true) { delay(1000); }        // стоп, чтобы режим не менялся
  }
  delay(50);
}
