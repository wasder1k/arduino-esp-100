#include <ESP8266WiFi.h>
#include <time.h>

const char* WIFI_SSID = "ТВОЙ_WIFI";
const char* WIFI_PASS = "ТВОЙ_ПАРОЛЬ";
const uint32_t MAGIC = 0x5A17C0DE;

struct Saved { uint32_t magic; uint32_t epoch; }; // 8 байт в RTC-памяти

void setup() {
  Serial.begin(115200);
  Saved s;
  // RTC-память переживает RST и deep sleep, но не отключение питания
  if (ESP.rtcUserMemoryRead(0, (uint32_t*)&s, sizeof(s)) && s.magic == MAGIC) {
    Serial.printf("from RTC: epoch=%u\n", s.epoch);
  } else {
    Serial.println("RTC memory empty");
  }
  WiFi.begin(WIFI_SSID, WIFI_PASS);
}

void loop() {
  static unsigned long lastTry = 0;
  static bool ntpStarted = false;
  if (WiFi.status() != WL_CONNECTED) return;
  if (millis() - lastTry < 10000) return;
  lastTry = millis();

  if (!ntpStarted) { // configTime только после WL_CONNECTED
    configTime(5 * 3600, 0, "pool.ntp.org"); // Екатеринбург: UTC+5
    ntpStarted = true;
  }

  time_t now = time(nullptr);
  if (now < 1000000000) { Serial.println("time not ready"); return; }

  struct tm *t = localtime(&now);
  Serial.printf("time: %04d-%02d-%02d %02d:%02d:%02d epoch=%lu\n",
    t->tm_year + 1900, t->tm_mon + 1, t->tm_mday,
    t->tm_hour, t->tm_min, t->tm_sec, (unsigned long)now);

  Saved s = { MAGIC, (uint32_t)now };
  ESP.rtcUserMemoryWrite(0, (uint32_t*)&s, sizeof(s));
  Serial.printf("saved to RTC, heap=%u\n", ESP.getFreeHeap());
}
