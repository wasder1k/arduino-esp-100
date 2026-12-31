#include <DHT.h>
#define DHT_PIN D4
#define DHT_TYPE DHT11
DHT dht(DHT_PIN, DHT_TYPE);

float baseT = 0, baseH = 0, sumT = 0, sumH = 0;
int baseCnt = 0;
const int BASE_N = 20;
int level = 0;   // 0 OK, 1 WARN, 2 ALARM

void setup() {
  Serial.begin(115200);
  dht.begin();
  Serial.println(F("Снимаю базу: 20 замеров, ~50 с"));
}

void loop() {
  static uint32_t last = 0;
  if (millis() - last < 2500) return;  // DHT11 нельзя чаще раза в секунду
  last = millis();
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) { Serial.println(F("DHT error")); return; }

  if (baseCnt < BASE_N) {
    sumT += t; sumH += h; baseCnt++;
    if (baseCnt == BASE_N) {
      baseT = sumT / BASE_N; baseH = sumH / BASE_N;
      Serial.printf("BASE %.1f C  %.0f %%\n", baseT, baseH);
    }
    return;
  }
  // гистерезис: пороги входа и выхода разные, иначе дёргается на границе
  if (level == 0 && t > baseT + 3.0) level = 1;
  else if (level == 1 && t > baseT + 6.0) level = 2;
  else if (level == 1 && t < baseT + 2.0) level = 0;
  else if (level == 2 && t < baseT + 4.5) level = 1;
  const char* st = level == 0 ? "OK" : (level == 1 ? "WARN" : "ALARM");
  Serial.printf("T=%.1f C  H=%.0f %%  dT=%+.1f  %s\n", t, h, t - baseT, st);
}
