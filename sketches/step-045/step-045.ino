#include <Arduino.h>

const int PIN_BAT = A0;
const float VREF = 3.2;      // на пине NodeMCU 0…3,2 В
const float R1 = 330000.0;   // верхний резистор делителя
const float R2 = 100000.0;   // нижний
const float K = 1.00;        // поправка: Vbat_мультиметр / Vbat_расчёт

float readBattery() {
  // 8 замеров усредняем: ADC шумит, особенно при WiFi
  uint32_t sum = 0;
  for (uint8_t i = 0; i < 8; i++) {
    sum += analogRead(PIN_BAT);
    delay(5);
  }
  float vpin = (sum / 8.0) * VREF / 1023.0;
  return vpin * (R1 + R2) / R2 * K;
}

void setup() {
  Serial.begin(115200);
  delay(300);
  analogRead(PIN_BAT); // первый замер после старта выбрасываем
}

void loop() {
  static uint32_t last = 0;
  if ((uint32_t)(millis() - last) >= 2000) {
    last = millis();
    float v = readBattery();
    Serial.printf("Vbat = %.2f V%s\n", v, v < 3.4 ? "  ПОРА ЗАРЯЖАТЬ" : "");
  }
}
