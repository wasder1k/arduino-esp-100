#include <ArduinoJson.h>

void setup() {
  Serial.begin(115200);
  delay(200);

  // 1. Собираем документ и печатаем в буфер без String
  JsonDocument doc;
  doc["cm"] = 12.5;
  doc["ok"] = true;
  char out[96];
  size_t n = serializeJson(doc, out, sizeof(out));
  Serial.printf("JSON (%u байт): %s\n", (unsigned)n, out);
  Serial.printf("memoryUsage=%u, heap=%u\n",
                (unsigned)doc.memoryUsage(), (unsigned)ESP.getFreeHeap());

  // 2. Разбираем нормальный чужой JSON
  DeserializationError err = deserializeJson(doc, "{\"t\":21.5,\"h\":60,\"id\":\"esp-1\"}");
  if (err) {
    Serial.printf("parse error: %s\n", err.c_str());
  } else {
    Serial.printf("t=%.1f h=%d id=%s\n", doc["t"].as<float>(),
                  doc["h"].as<int>(), doc["id"].as<const char*>());
  }

  // 3. Битый JSON не должен ронять плату — проверяем err
  err = deserializeJson(doc, "{\"t\":21,");
  Serial.printf("broken -> %s\n", err.c_str());   // InvalidInput

  // 4. Пустая строка — отдельный случай
  err = deserializeJson(doc, "");
  Serial.printf("empty -> %s\n", err.c_str());    // EmptyInput

  Serial.printf("heap после тестов=%u\n", (unsigned)ESP.getFreeHeap());
}

void loop() {}
