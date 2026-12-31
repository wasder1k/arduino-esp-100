// Этап 16: точка росы и абсолютная влажность по DHT11.
// Давление/высоту считает BME280 — формула ниже для ветки, если купишь.
#include <DHT.h>
#define DHT_PIN D5
DHT dht(DHT_PIN, DHT11);

// Точка росы по формуле Магнуса (T в °C, H в %)
float dewPoint(float t, float h) {
  const float a = 17.27, b = 237.7;
  float alpha = log(h / 100.0) + a * t / (b + t);
  return b * alpha / (a - alpha);
}

// Абсолютная влажность, г/м³
float absHumidity(float t, float h) {
  float es = 6.112 * exp(17.62 * t / (243.12 + t)); // давление насыщенного пара, гПа
  return 216.7 * (h / 100.0 * es) / (273.15 + t);
}

// Высота по давлению: p и p0 в гПа (ветка с BME280/BMP280)
float altitude(float p, float p0) {
  return 44330.0 * (1.0 - pow(p / p0, 1.0 / 5.255));
}

void setup() {
  Serial.begin(115200);
  dht.begin();
  delay(1500);
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (!isnan(t) && !isnan(h)) {
    Serial.printf("T=%.1f C  H=%.0f%%  Td=%.1f C  AH=%.1f g/m3\n",
                  t, h, dewPoint(t, h), absHumidity(t, h));
    // пример: 980 гПа при p0=1013,25 -> ~280 м над уровнем моря
    Serial.printf("высота при 980 гПа: %.0f м\n", altitude(980, 1013.25));
  }
  delay(2000);
}
