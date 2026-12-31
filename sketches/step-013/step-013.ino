// Этап 13: однопроводный DHT11 на D5 (DATA подтянут 10к к 3V3).
// Ветка DS18B20, если купишь (подтяжка 4,7к на DATA):
//   #include <OneWire.h>
//   #include <DallasTemperature.h>
//   OneWire ow(D5);
//   DallasTemperature ds(&ow);                    // ds.begin(); в setup
//   DeviceAddress addr; ds.getAddress(addr, 0);   // 8 байт ROM-адреса
#include <DHT.h>
#define DHT_PIN D5
#define DHT_TYPE DHT11
DHT dht(DHT_PIN, DHT_TYPE);

void setup() {
  Serial.begin(115200);
  delay(300);
  // Внутренняя подтяжка ~50к слабовата, но без внешней хоть как-то держит
  pinMode(DHT_PIN, INPUT_PULLUP);
  dht.begin();
  Serial.println("DHT11: жду первый замер 2 с...");
  delay(2000);                 // датчику нужна пауза после включения
}

void loop() {
  // В покое DATA должно быть чуть меньше 3,3 В — проверь мультиметром
  int idle = digitalRead(DHT_PIN);
  float t = dht.readTemperature();
  float h = dht.readHumidity();

  if (isnan(t) || isnan(h)) {
    Serial.printf("Ошибка чтения (idle=%d): проверь DATA и подтяжку 10к\n", idle);
    delay(2000);
    return;
  }
  Serial.printf("T=%.1f C  H=%.0f %%  (idle=%d)\n", t, h, idle);
  delay(2000);                 // DHT11 не опрашивают чаще раза в 1-2 с
}
