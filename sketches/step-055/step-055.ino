// SG90: серво на D5, угол каждые 2 с и команда из Serial
#include <Servo.h>

Servo servo;
const int SERVO_PIN = D5; // не D4: D4 при старте HIGH
const int ANGLE_MIN = 20;
const int ANGLE_MAX = 160;

int angle = 45;
int dir = 1;
uint32_t last = 0;

void setup() {
  Serial.begin(115200);
  servo.attach(SERVO_PIN);   // 50 Гц формирует библиотека
  servo.write(angle);
  Serial.println("Servo start: VCC на VIN 5 В, GND общий");
  last = millis();
}

void loop() {
  if ((uint32_t)(millis() - last) >= 2000) {
    last = millis();
    angle += dir * 45;
    if (angle >= ANGLE_MAX) { angle = ANGLE_MAX; dir = -1; }
    if (angle <= ANGLE_MIN) { angle = ANGLE_MIN; dir = 1; }
    servo.write(angle);
    Serial.print("angle=");
    Serial.println(angle);
  }
  // Команда из Serial: введи 90 и Enter
  if (Serial.available()) {
    int target = Serial.parseInt();
    if (target > 0 && target < 180) {
      angle = target;
      servo.write(angle);
      Serial.print("set=");
      Serial.println(angle);
    }
  }
}
