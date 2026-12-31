// Угломер на HC-SR04: датчик поворачивают вокруг точки на расстоянии L от стены
#include <math.h>
const uint8_t TRIG = D5, ECHO = D6;
const float L = 20.0f; // см от оси вращения до стены при 0 градусов

float measureCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 25000UL);
  return us ? us * 0.034f / 2.0f : 0.0f;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
}

void loop() {
  float d = measureCm();
  if (d < L || d > 4.0f * L) {
    Serial.printf("d=%.1f cm: out of range\n", d);
    delay(300);
    return;
  }
  float deg = acos(L / d) * 57.2958f; // радианы -> градусы
  Serial.printf("d=%.1f cm angle=%.0f deg\n", d, deg);
  delay(300);
}
