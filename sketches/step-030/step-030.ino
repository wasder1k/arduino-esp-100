// Проект фазы 3: дальномер HC-SR04 + LCD 16x2 + серво SG90
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Servo.h>
const uint8_t TRIG = D5, ECHO = D6, SERVO_PIN = D7; // серво не на D4!
LiquidCrystal_I2C lcd(0x27, 16, 2); // PCF8574 питаем от 3V3
Servo arm;
uint16_t buf[5];
uint8_t bidx = 0, filled = 0;
float lastCm = -1;
int lastAngle = -1;
uint32_t lastSample = 0, lastUi = 0;
float oneCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 25000UL);
  return us ? us * 0.034f / 2.0f : 0.0f;
}
float medianCm() {
  uint16_t a[5];
  for (uint8_t i = 0; i < 5; i++) a[i] = buf[i];
  for (uint8_t i = 0; i < 4; i++)
    for (uint8_t j = i + 1; j < 5; j++)
      if (a[j] < a[i]) { uint16_t t = a[i]; a[i] = a[j]; a[j] = t; }
  return a[2] / 10.0f; // хранили десятые доли см
}
void show(float cm) {
  char row[17];
  lcd.setCursor(0, 0);
  if (cm < 2.0f) lcd.print("d=  no echo     ");
  else { snprintf(row, sizeof(row), "d=%5.1f cm     ", cm); lcd.print(row); }
  int bar = constrain((int)map((long)cm, 10, 100, 16, 0), 0, 16);
  lcd.setCursor(0, 1);
  for (uint8_t i = 0; i < 16; i++) lcd.print(i < bar ? '#' : ' ');
}
void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  digitalWrite(TRIG, LOW);
  Wire.begin(D2, D1); // SDA=D2, SCL=D1
  lcd.init(); lcd.backlight();
  lcd.setCursor(0, 0); lcd.print("Phase 3 project");
  arm.attach(SERVO_PIN);
  arm.write(180);
  delay(400);
  lcd.clear();
}
void loop() {
  if ((uint32_t)(millis() - lastSample) >= 100) {
    lastSample = millis();
    buf[bidx] = (uint16_t)(oneCm() * 10.0f);
    bidx = (bidx + 1) % 5;
    if (filled < 5) filled++;
  }
  if (filled == 5 && (uint32_t)(millis() - lastUi) >= 300) {
    lastUi = millis();
    float cm = medianCm();
    if (cm >= 2.0f) {
      lastCm = cm;
      int angle = constrain((int)map((long)cm, 10, 100, 180, 0), 0, 180);
      if (lastAngle < 0 || abs(angle - lastAngle) >= 3) {
        lastAngle = angle;
        arm.write(angle);
      }
      Serial.printf("d=%.1f cm angle=%d\n", cm, angle);
    }
    show(lastCm);
  }
}
