#include <Arduino.h>
// Детектор прохода: HC-SR04 + TTP223 (взвод охраны) + LED
const uint8_t TRIG = D5, ECHO = D6, TOUCH = D7, LED = D1;
bool armed = false, lastTouch = false;
bool nearState = false; // false = далеко, true = близко
uint8_t nearCnt = 0, farCnt = 0;
uint16_t events = 0;
uint32_t lastSample = 0, lastEvent = 0;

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
  pinMode(TOUCH, INPUT); pinMode(LED, OUTPUT);
  digitalWrite(LED, LOW);
  Serial.println("touch TTP223 to arm");
}

void loop() {
  // TTP223: переключаем охрану по переднему фронту касания
  bool touch = digitalRead(TOUCH);
  if (touch && !lastTouch) {
    armed = !armed;
    digitalWrite(LED, armed);
    Serial.printf("armed=%d\n", armed);
  }
  lastTouch = touch;

  if ((uint32_t)(millis() - lastSample) < 100) return; // опрос 10 Гц
  lastSample = millis();
  float cm = measureCm();
  if (cm < 2.0f) return; // нет эха или мёртвая зона

  if (!nearState) {
    nearCnt = (cm < 30.0f) ? nearCnt + 1 : 0; // два близких замера подряд
    if (nearCnt >= 2) { nearState = true; nearCnt = 0; farCnt = 0; Serial.println("NEAR"); }
  } else {
    farCnt = (cm > 50.0f) ? farCnt + 1 : 0;   // два дальних замера подряд
    if (farCnt >= 2) {
      nearState = false; nearCnt = 0; farCnt = 0;
      if (armed && (uint32_t)(millis() - lastEvent) >= 3000) {
        lastEvent = millis(); events++;
        Serial.printf("PASS #%u\n", events);
        digitalWrite(LED, LOW); delay(80); digitalWrite(LED, armed);
      } else {
        Serial.println("PASS ignored (disarmed or spam)");
      }
    }
  }
}
