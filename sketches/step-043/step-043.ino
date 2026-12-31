#include <DHT.h>

#define PIN_DHT D5
DHT dht(PIN_DHT, DHT11);

struct RtcData {
  uint32_t magic;   // 0xA5A5A5A5 = данные наши, а не мусор
  uint16_t ver;     // версия структуры
  uint16_t wake;    // номер пробуждения
  int16_t minT10;   // минимум в 0.1 °C
  int16_t maxT10;   // максимум в 0.1 °C
};

RtcData rd;

void setup() {
  Serial.begin(115200);
  delay(300);

  dht.begin();
  delay(1500); // DHT11 после подачи питания просыпается 1–2 с
  float t = dht.readTemperature();
  if (isnan(t)) {
    Serial.println("DHT11: ошибка чтения");
    Serial.flush();
    ESP.deepSleep(10ULL * 1000000);
    return;
  }
  int16_t t10 = (int16_t)round(t * 10.0f);

  ESP.rtcUserMemoryRead(0, (uint32_t*)&rd, sizeof(rd));
  if (rd.magic != 0xA5A5A5A5 || rd.ver != 1) {
    rd.magic = 0xA5A5A5A5; rd.ver = 1; rd.wake = 0;
    rd.minT10 = t10; rd.maxT10 = t10;
  }
  rd.wake++;
  if (t10 < rd.minT10) rd.minT10 = t10;
  if (t10 > rd.maxT10) rd.maxT10 = t10;

  Serial.printf("wake #%u: T=%.1f, min=%.1f, max=%.1f\n",
                rd.wake, t10 / 10.0, rd.minT10 / 10.0, rd.maxT10 / 10.0);
  ESP.rtcUserMemoryWrite(0, (uint32_t*)&rd, sizeof(rd));
  Serial.flush();
  ESP.deepSleep(10ULL * 1000000);
}

void loop() {}
