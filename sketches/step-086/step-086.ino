#include <Arduino.h>
#define TRIG D5
#define ECHO D6
#define LED D7

enum Level { OK, WARN, ALARM };
Level lvl = OK;
int nearCnt = 0;

const char* name(Level l) {
  return l == OK ? "OK" : (l == WARN ? "WARN" : "ALARM");
}

float readDist() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000); // не висим дольше 30 мс
  if (us == 0) return -1;                        // нет эха
  return us * 0.034 / 2.0;                       // см при 20 C
}

Level step(Level cur, float d) {
  if (d < 0) return cur;                           // ошибка датчика — не меняем
  if (cur == ALARM) return d > 60 ? WARN : ALARM;  // гистерезис сброса
  if (d < 30) { if (++nearCnt >= 3) { nearCnt = 0; return ALARM; } }
  else nearCnt = 0;
  if (cur == WARN) return d > 70 ? OK : WARN;
  return d < 60 ? WARN : OK;
}

void testTransitions() {                           // тест без датчика
  const float seq[12] = {80, 60, 25, 25, 25, 25, 80, 80, 80, 80, 55, 55};
  Level l = OK;
  for (int i = 0; i < 100; i++) {
    Level n = step(l, seq[i % 12]);
    if (n != l) Serial.printf("i=%d %s->%s\n", i, name(l), name(n));
    l = n;
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT); pinMode(LED, OUTPUT);
  testTransitions();
}

void loop() {
  static uint32_t last = 0;
  if (millis() - last < 100) return;               // пауза > 60 мс
  last = millis();
  float d = readDist();
  Level n = step(lvl, d);
  if (n != lvl) {
    Serial.printf("%lus: %s->%s d=%.1f\n", millis() / 1000, name(lvl), name(n), d);
    lvl = n;
  }
  digitalWrite(LED, lvl == ALARM);
}
