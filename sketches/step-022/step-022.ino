#include <Arduino.h>
// Парктроник: медиана из 5 замеров + зоны с гистерезисом
const uint8_t TRIG = D5, ECHO = D6, LED = D7;
const uint16_t SAMPLE_MS = 65;   // > 60 мс между замерами
uint16_t buf[5];
uint8_t bidx = 0, filled = 0;
int8_t zone = 0;
bool ledOn = false;
uint32_t lastSample = 0, lastBlink = 0;

float oneCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 25000UL);
  return us ? us * 0.034f / 2.0f : 0.0f; // 0 = эха нет
}

float medianCm() {
  uint16_t a[5];
  for (uint8_t i = 0; i < 5; i++) a[i] = buf[i];
  for (uint8_t i = 0; i < 4; i++)
    for (uint8_t j = i + 1; j < 5; j++)
      if (a[j] < a[i]) { uint16_t t = a[i]; a[i] = a[j]; a[j] = t; }
  return a[2] * 0.034f / 2.0f; // средний элемент = медиана
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT); pinMode(LED, OUTPUT);
  digitalWrite(LED, LOW);
}

void loop() {
  if ((uint32_t)(millis() - lastSample) < SAMPLE_MS) return;
  lastSample = millis();
  buf[bidx] = (uint16_t)(oneCm() * 10.0f); // храним десятые доли см
  bidx = (bidx + 1) % 5;
  if (filled < 5) { filled++; return; }

  float cm = medianCm() / 10.0f;
  if (cm < 2.0f) { Serial.println("no echo"); return; } // мёртвая зона

  int8_t z = zone; // гистерезис 5 см при выходе из ближней зоны
  if (zone == 0)      { if (cm < 100) z = 1; }
  else if (zone == 1) { if (cm < 40) z = 2; else if (cm > 105) z = 0; }
  else if (zone == 2) { if (cm < 15) z = 3; else if (cm > 45) z = 1; }
  else                { if (cm > 20) z = (cm > 45) ? 1 : 2; }
  zone = z;
  Serial.printf("d=%.1f cm zone=%d\n", cm, zone);

  if (zone == 0) { digitalWrite(LED, LOW); ledOn = false; }
  else if (zone == 3) { digitalWrite(LED, HIGH); ledOn = true; }
  else {
    uint32_t period = (zone == 1) ? 500 : 100; // 1 Гц или 5 Гц
    if ((uint32_t)(millis() - lastBlink) >= period) {
      lastBlink = millis(); ledOn = !ledOn; digitalWrite(LED, ledOn);
    }
  }
}
