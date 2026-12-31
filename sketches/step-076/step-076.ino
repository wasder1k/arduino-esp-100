#include <ESP8266WiFi.h>

const char* SSID = "МойWiFi";
const char* PASS = "пароль";
uint32_t lastPrint = 0;
char buf[48];                       // статический буфер: не фрагментирует кучу

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASS);           // сеть поднимается в фоне
  Serial.println(F("F(\"...\") держит строки во flash, а не в RAM"));
}

void loop() {
  uint32_t now = millis();
  if (now - lastPrint >= 10000) {   // раз в 10 секунд смотрим память
    lastPrint = now;
    uint32_t freeHeap = ESP.getFreeHeap();
    uint32_t maxBlock = ESP.getMaxFreeBlockSize();
    uint8_t frag = ESP.getHeapFragmentation();
    Serial.printf("heap=%u maxBlock=%u frag=%u%% sketch=%u\n",
                  freeHeap, maxBlock, frag, ESP.getSketchSize());
    if (freeHeap < 12000) Serial.println(F("ВНИМАНИЕ: heap < 12 КБ"));
    // Плохо: String s = "up=" + String(now / 1000);
    // Хорошо: один буфер и snprintf без выделения памяти
    snprintf(buf, sizeof(buf), "up=%lu heap=%u", (unsigned long)now / 1000, freeHeap);
    Serial.println(buf);
  }
  if (Serial.available()) {         // 's' — стресс временными String
    if (Serial.read() == 's') {
      for (int i = 0; i < 200; i++) {
        String tmp = "d=" + String(i) + " cm";
      }
      Serial.println(F("200 временных String создано и удалено"));
    }
  }
  yield();
}
