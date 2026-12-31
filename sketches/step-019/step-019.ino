// Этап 19: CSV-лог в LittleFS: запись, чтение обратно, размер файла.
#include <LittleFS.h>
const char* LOG = "/log.csv";

const uint32_t PERIOD = 5000;   // пишем раз в 5 с, а не каждую секунду
uint32_t last = 0;
int lines = 0;

void appendLine(const char* line) {
  File f = LittleFS.open(LOG, "a");   // "a" = дописать в конец; "w" перезапишет!
  if (!f) { Serial.println("открыть не удалось"); return; }
  f.println(line);
  f.close();                          // close обязателен, иначе буфер не сброшен
}

void dumpLog() {
  File f = LittleFS.open(LOG, "r");
  if (!f) { Serial.println("файла нет"); return; }
  Serial.printf("--- %s (%u байт) ---\n", LOG, f.size());
  while (f.available()) Serial.write(f.read());
  f.close();
}

void setup() {
  Serial.begin(115200);
  delay(300);
  if (!LittleFS.begin()) {
    Serial.println("LittleFS не смонтировался, форматирую...");
    LittleFS.format();
    if (!LittleFS.begin()) { Serial.println("FS ФАТАЛ"); return; }
  }
  if (!LittleFS.exists(LOG)) appendLine("ms,t,h");   // заголовок один раз
  Serial.println("готово, пишу раз в 5 с");
}

void loop() {
  if ((uint32_t)(millis() - last) < PERIOD) return;
  last = millis();

  char buf[64];                                  // char[] на стеке вместо String
  float t = 20.0 + (millis() % 500) / 100.0;     // демо-данные, замени на DHT11
  snprintf(buf, sizeof(buf), "%lu,%.1f,%.0f", millis(), t, 45.0);
  appendLine(buf);
  lines++;
  Serial.printf("записал %d: %s\n", lines, buf);

  if (lines % 4 == 0) dumpLog();   // каждые 4 строки показываем файл целиком
}
