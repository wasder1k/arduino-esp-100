#include <Arduino.h>
// Питание LM393 импульсом: D5 HIGH только на время замера
#define PIN_PWR D5
const float R1 = 10.0, R2 = 20.0;   // делитель на A0

float measure(int &rawOut) {
  digitalWrite(PIN_PWR, HIGH);      // будим датчик
  delay(5);                         // выход LM393 должен устояться
  long sum = 0;
  for (int i = 0; i < 8; i++) { sum += analogRead(A0); delay(1); }
  digitalWrite(PIN_PWR, LOW);       // сразу выключаем
  int raw = sum / 8;
  rawOut = raw;
  return (raw * 3.2 / 1023.0) * (R1 + R2) / R2;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_PWR, OUTPUT);
  digitalWrite(PIN_PWR, LOW);
  Serial.println(F("опрос раз в 2 с, питание 5 мс на замер"));
}

void loop() {
  static uint32_t last = 0;
  if (millis() - last < 2000) return;   // расписание через millis
  last = millis();
  int raw;
  float v = measure(raw);
  Serial.printf("t=%lu raw=%d Vs=%.2f V\n", millis() / 1000, raw, v);
}
