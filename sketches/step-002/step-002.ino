#include <LittleFS.h>

void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.printf("sketch: %u B\n", ESP.getSketchSize());
  Serial.printf("free sketch: %u B\n", ESP.getFreeSketchSpace());

  if (!LittleFS.begin()) {           // false = раздел не смонтирован
    Serial.println("LittleFS: fail");
    return;
  }
  FSInfo info;
  LittleFS.info(info);
  Serial.printf("FS: %u/%u B used\n", info.usedBytes, info.totalBytes);

  // дописываем строку в файл: "a", а не "w" — иначе лог перезапишется
  File f = LittleFS.open("/boot.txt", "a");
  if (!f) { Serial.println("open a: fail"); return; }
  f.printf("boot %lu ms, heap %u\n", millis(), ESP.getFreeHeap());
  f.close();

  // читаем файл обратно и печатаем целиком
  File r = LittleFS.open("/boot.txt", "r");
  Serial.println("--- /boot.txt ---");
  while (r.available()) Serial.write(r.read());
  r.close();
}

void loop() {
  // раз в 30 с печатаем heap: видно, не течёт ли память от перезаписей файла
  static uint32_t last = 0;
  if ((uint32_t)(millis() - last) >= 30000) {
    last = millis();
    Serial.printf("uptime=%lu s heap=%u\n", millis() / 1000, ESP.getFreeHeap());
  }
}
