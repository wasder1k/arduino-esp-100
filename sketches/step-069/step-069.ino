#include <LittleFS.h>

const char* CUR = "/hist.csv";
const char* OLD = "/hist_old.csv";
const unsigned int MAX_SIZE = 400; // примерно 25 строк по 16 байт
unsigned long lastAdd = 0;

void addHistory(unsigned long value) {
  File f = LittleFS.open(CUR, "a");
  if (!f) { Serial.println("open fail"); return; }
  f.printf("%lu,%lu\n", millis() / 1000, value);
  unsigned int sz = f.size();
  f.close();
  if (sz > MAX_SIZE) { // ротация: старый файл в архив, новый с нуля
    LittleFS.remove(OLD); // если архива нет — false, это нормально
    LittleFS.rename(CUR, OLD);
    Serial.printf("rotate at %u bytes\n", sz);
  }
}

void printFile(const char* path) {
  File f = LittleFS.open(path, "r");
  if (!f) return;
  Serial.printf("-- %s (%u bytes)\n", path, f.size());
  while (f.available()) Serial.write(f.read());
  f.close();
}

void setup() {
  Serial.begin(115200);
  if (!LittleFS.begin()) {
    Serial.println("FS mount failed");
    LittleFS.begin(true); // форматируем только при ошибке
  }
  printFile(OLD); // сначала старый архив
  printFile(CUR); // потом свежий файл
}

void loop() {
  if (millis() - lastAdd < 2000) return; // бережём флеш
  lastAdd = millis();
  addHistory(ESP.getFreeHeap());
  File c = LittleFS.open(CUR, "r");
  File o = LittleFS.open(OLD, "r");
  Serial.printf("cur=%u old=%u\n", c ? c.size() : 0, o ? o.size() : 0);
  if (c) c.close();
  if (o) o.close();
}
