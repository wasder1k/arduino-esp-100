#include <ESP8266WiFi.h>
#include <Ticker.h>
#include <DHT.h>
#include <time.h>

const char* SSID = "МойWiFi";
const char* PASS = "пароль";
const uint32_t PERIOD = 2000;     // DHT11 читаем раз в 2 с
DHT dht(D5, DHT11);
Ticker tick;
volatile bool tickFlag = false;

uint32_t nextRead = 0, t0 = 0, nextNtp = 0;
uint16_t cycles = 0;

void onTick() { tickFlag = true; } // колбэк короткий: только флаг для loop

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASS);
  configTime(5 * 3600, 0, "pool.ntp.org", "time.nist.gov"); // UTC+5
  tick.attach_ms(1000, onTick);
  t0 = millis();
  nextRead = t0;
}

void loop() {
  uint32_t now = millis();
  if (tickFlag) tickFlag = false;           // событие раз в секунду

  if ((uint32_t)(now - nextRead) >= PERIOD) {
    nextRead += PERIOD;                     // план от плана, дрейф не копится
    if ((uint32_t)(now - nextRead) > PERIOD) nextRead = now; // без залпа
    cycles++;
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    int32_t drift = (int32_t)((now - t0) - (uint32_t)cycles * PERIOD);
    Serial.printf("#%u t=%d h=%d drift=%ld ms\n", cycles,
                  isnan(t) ? -99 : (int)t, isnan(h) ? -99 : (int)h, (long)drift);
  }

  if (now - nextNtp >= 60000) {             // раз в минуту: готово ли время?
    nextNtp = now;
    time_t tnow = time(nullptr);
    if (tnow > 1000000000) {                // меньше — часы ещё не синхронизированы
      Serial.print(F("NTP: "));
      Serial.print(ctime(&tnow));
    }
  }
  yield();
}
