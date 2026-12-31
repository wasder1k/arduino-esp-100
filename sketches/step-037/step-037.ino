#include <ESP8266WiFi.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
// ── Wi-Fi: впиши свои данные сюда (или создай файл secrets.h рядом со скетчем) ──
#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID "ТВОЙ_WIFI"
#define WIFI_PASS "ТВОЙ_ПАРОЛЬ"
#endif

LiquidCrystal_I2C lcd(0x27, 16, 2);
uint32_t lastTick = 0;
char line0[17] = "";
char line1[17] = "";

bool timeReady() {
  return time(nullptr) > 1000000000;   // до синхронизации там ~0 (1970 год)
}

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);                  // SDA=D2, SCL=D1 на NodeMCU
  lcd.init();
  lcd.backlight();
  lcd.print("WiFi...");

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && (uint32_t)(millis() - t0) < 10000) delay(250);

  // NTP запускаем ТОЛЬКО после WL_CONNECTED
  configTime(5 * 3600, 0, "pool.ntp.org", "time.windows.com");  // UTC+5, без DST
  lcd.setCursor(0, 0);
  lcd.print("Waiting NTP...");
}

void loop() {
  if ((uint32_t)(millis() - lastTick) < 1000) return;
  lastTick = millis();
  if (!timeReady()) { Serial.println("time not synced yet"); return; }

  time_t now = time(nullptr);
  struct tm t;
  localtime_r(&now, &t);

  char s0[17], s1[17];
  snprintf(s0, sizeof(s0), "%02d:%02d:%02d       ", t.tm_hour, t.tm_min, t.tm_sec);
  snprintf(s1, sizeof(s1), "%02d.%02d.%04d      ", t.tm_mday, t.tm_mon + 1, t.tm_year + 1900);
  if (strcmp(s0, line0) != 0) { lcd.setCursor(0, 0); lcd.print(s0); strcpy(line0, s0); }
  if (strcmp(s1, line1) != 0) { lcd.setCursor(0, 1); lcd.print(s1); strcpy(line1, s1); }
  Serial.printf("%s %s heap=%u\n", s0, s1, (unsigned)ESP.getFreeHeap());
}
