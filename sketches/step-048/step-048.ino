#include <DHT.h>

#define PIN_DHT D5
DHT dht(PIN_DHT, DHT11);

struct Rtc { uint32_t magic; uint16_t wakes; uint16_t fails; };
Rtc rd;

void setup() {
  Serial.begin(115200);
  delay(300);
  dht.begin();
  delay(1800); // DHT11 после подачи питания должен устояться 1–2 с

  float t = NAN, h = NAN;
  for (uint8_t i = 0; i < 2 && isnan(t); i++) {
    t = dht.readTemperature();
    h = dht.readHumidity();
    if (isnan(t) || isnan(h)) delay(1000);
  }

  ESP.rtcUserMemoryRead(0, (uint32_t*)&rd, sizeof(rd));
  if (rd.magic != 0x51F7A11) {
    rd.magic = 0x51F7A11; rd.wakes = 0; rd.fails = 0;
  }
  rd.wakes++;

  if (isnan(t) || isnan(h)) {
    rd.fails++;
    Serial.printf("wake #%u: DHT11 fail (всего %u)\n", rd.wakes, rd.fails);
  } else {
    Serial.printf("wake #%u: T=%.1f C, H=%.0f %%\n", rd.wakes, t, h);
  }

  ESP.rtcUserMemoryWrite(0, (uint32_t*)&rd, sizeof(rd));
  Serial.flush();
  // 10 минут = 600 с < 71 мин — влезает в uint32_t микросекунды
  ESP.deepSleep(600ULL * 1000000);
}

void loop() {}
