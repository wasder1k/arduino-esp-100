// SG90: плавный ход без delay(), чтобы loop не стоял
#include <Servo.h>
Servo arm;
const uint8_t SERVO_PIN = D5; // не D4, D3 и D8 — страп-пины
const uint16_t MOVE_MS = 20;  // 50 шагов в секунду
const int8_t STEP = 2;        // градусов за шаг
int angle = 0;
int8_t dir = 1;
uint32_t lastMove = 0;

void setup() {
  Serial.begin(115200);
  arm.attach(SERVO_PIN);
  arm.write(angle);
  Serial.println("SG90 sweep start");
}

void loop() {
  // движение по millis: между шагами loop свободен для других задач
  if ((uint32_t)(millis() - lastMove) < MOVE_MS) return;
  lastMove = millis();

  angle += STEP * dir;
  if (angle >= 180) { angle = 180; dir = -1; }
  else if (angle <= 0) { angle = 0; dir = 1; }
  arm.write(angle);

  if (angle % 30 == 0) {
    Serial.printf("angle=%d\n", angle);
  }
}
