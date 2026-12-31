#include <Servo.h>

const int PIN_TRIG = D5;
const int PIN_ECHO = D6;
const int PIN_SERVO = D7; // не D4: GPIO2 на старте HIGH, страп-пин

Servo servo;

float measureCm() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(5);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  unsigned long us = pulseIn(PIN_ECHO, HIGH, 30000);
  return us == 0 ? -1 : us * 0.034f / 2.0f;
}

void setup() {
  Serial.begin(115200);
  delay(300);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  servo.attach(PIN_SERVO);
  servo.write(90);       // дадим серво устояться до первых замеров
  delay(500);
  Serial.println("angle,cm");
}

void loop() {
  static uint32_t last = 0;
  static int angle = 0;
  static int step = 20;
  if ((uint32_t)(millis() - last) < 400) return;
  last = millis();

  angle += step;
  if (angle >= 160 || angle <= 20) step = -step;
  servo.write(angle);    // серво двигается — питание может просесть
  delay(60);             // пауза ≥60 мс между замерами HC-SR04
  float cm = measureCm();
  Serial.printf("%d,%.1f\n", angle, cm);
}
