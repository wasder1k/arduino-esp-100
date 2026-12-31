#include <LittleFS.h>

const char* LOG_PATH = "/log.csv";
unsigned long lastWrite = 0;

void dumpLog() {
  File f = LittleFS.open(LOG_PATH, "r");
  if (!f) { Serial.println("no log yet"); return; }
  Serial.printf("log size=%u\n", f.size());
  while (f.available()) Serial.write(f.read()); // читаем по байту, без String
  f.close();
}

void setup() {
  Serial.begin(115200);
  delay(200);
  // begin(false) не форматирует флеш, если ФС уже есть
  if (!LittleFS.begin()) {
    Serial.println("LittleFS mount failed, format");
    if (!LittleFS.begin(true)) { Serial.println("format failed"); return; }
  }
  dumpLog(); // показываем, что осталось с прошлого запуска
}

void loop() {
  if (millis() - lastWrite < 2000) return; // не чаще раза в 2 с — бережём флеш
  lastWrite = millis();
  File f = LittleFS.open(LOG_PATH, "a"); // "a" дописывает, "w" стёр бы лог
  if (!f) { Serial.println("open fail"); return; }
  f.printf("%lu,%u\n", millis() / 1000, ESP.getFreeHeap());
  unsigned int sz = f.size();
  f.close(); // без close данные могут не попасть на флеш
  Serial.printf("size=%u heap=%u\n", sz, ESP.getFreeHeap());
}
