// Ветка VL53L0X — только если купишь этот датчик.
// HC-SR04 измеряй скетчем этапа 21, LM393 читай как обычный цифровой вход D7.
#include <Wire.h>
#include <Adafruit_VL53L0X.h>
Adafruit_VL53L0X lox;

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1); // SDA=D2, SCL=D1 на NodeMCU
  if (!lox.begin()) {
    Serial.println("VL53L0X not found");
    while (true) delay(10); // без датчика дальше нет смысла
  }
  Serial.println("VL53L0X ready");
}

void loop() {
  VL53L0X_RangingMeasurementData_t m;
  lox.rangingTest(&m, false);
  if (m.RangeStatus != 4) Serial.printf("tof=%d mm\n", m.RangeMilliMeter);
  else Serial.println("tof: out of range"); // 4 — нет цели, не ошибка
  delay(100);
}
