#include <Arduino.h>
// Дальномер HC-SR04: ECHO 5 В идёт через делитель 1к+2к на D6
const uint8_t TRIG = D5;
const uint8_t ECHO = D6;
unsigned long lastMeasure = 0;

float measureCm() {
  digitalWrite(TRIG, LOW);          // сбрасываем линию перед импульсом
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);         // запуск: 10 мкс HIGH
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);          // не держим HIGH
  unsigned long us = pulseIn(ECHO, HIGH, 30000UL); // ждём эхо максимум 30 мс
  if (us == 0) return 0.0;          // эха нет — вернём 0
  return us * 0.034f / 2.0f;        // звук туда и обратно
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  digitalWrite(TRIG, LOW);
  Serial.println("HC-SR04 ready");
}

void loop() {
  // пауза >= 60 мс между замерами, сравниваем через uint32_t
  if ((uint32_t)(millis() - lastMeasure) < 100) return;
  lastMeasure = millis();
  float cm = measureCm();
  if (cm == 0.0) {
    Serial.println("no echo");
  } else {
    Serial.printf("d=%.1f cm\n", cm);
  }
}
