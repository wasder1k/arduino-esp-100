// Этап 14: DHT11 по расписанию (millis), isnan() и журнал ошибок.
// DHT11 обновляется раз в 1 с, безопасный опрос — раз в 2 с.
// Для DHT22 поменяй DHT11 на DHT22 (и опрос раз в 2 с оставь).
#include <DHT.h>
#define DHT_PIN D5
#define DHT_TYPE DHT11
DHT dht(DHT_PIN, DHT_TYPE);

const uint32_t PERIOD = 2000;      // 2 с между чтениями
uint32_t lastRead = 0, lastStat = 0;
uint32_t total = 0, errors = 0, streak = 0;
float lastT = NAN, lastH = NAN;

void setup() {
  Serial.begin(115200);
  delay(300);
  dht.begin();                     // только здесь, не в loop!
  delay(1500);                     // DHT11 после старта молчит ~1 с
  Serial.println("DHT11: старт");
}

void loop() {
  if ((uint32_t)(millis() - lastRead) >= PERIOD) {
    lastRead = millis();
    total++;

    float t = dht.readTemperature();
    float h = dht.readHumidity();

    if (isnan(t) || isnan(h)) {
      errors++;
      streak++;
      Serial.printf("err #%lu (подряд %lu)\n", errors, streak);
      if (streak >= 5) Serial.println("! 5 ошибок подряд: проверь DATA, VCC и подтяжку");
    } else {
      streak = 0;
      lastT = t;                    // годное значение запоминаем
      lastH = h;
    }

    if (!isnan(lastT)) {            // даже при ошибке показываем последнее годное
      float errPct = total ? (errors * 100.0 / total) : 0;
      Serial.printf("T=%.1f C H=%.0f %% err=%.1f%%\n", lastT, lastH, errPct);
    }
  }

  // раз в 30 с — сводка для дневника
  if ((uint32_t)(millis() - lastStat) >= 30000) {
    lastStat = millis();
    Serial.printf("ИТОГО: чтений %lu, ошибок %lu (%.1f%%)\n",
                  total, errors, total ? errors * 100.0 / total : 0.0);
  }
}
