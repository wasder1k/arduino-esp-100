const uint8_t TRIG = D5;
const uint8_t ECHO = D6;            // через делитель 1к+2к: 5 В → 3,33 В

uint32_t lastMeasure = 0;
uint32_t lastAlive = 0;
uint8_t errors = 0;                 // ошибок подряд
bool sensorOk = true;
uint16_t okCount = 0, errCount = 0;

float measureCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);            // 10 мкс, дольше не держим
  digitalWrite(TRIG, LOW);
  uint32_t us = pulseIn(ECHO, HIGH, 30000);  // 30 мс максимум, 0 = нет эха
  if (us == 0) return -1.0f;
  return us * 0.034f / 2.0f;        // звук 343 м/с
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  digitalWrite(TRIG, LOW);
  Serial.print(F("Reset: "));
  Serial.println(ESP.getResetReason());
  Serial.printf("Heap: %u\n", ESP.getFreeHeap());
}

void loop() {
  uint32_t now = millis();
  if (now - lastMeasure >= 250) {   // период больше 60 мс
    lastMeasure = now;
    float cm = measureCm();
    if (cm < 0) {
      errors++;
      errCount++;
      Serial.printf("err=%u\n", errors);
      if (errors >= 10 && sensorOk) {
        sensorOk = false;
        Serial.println(F("SENSOR OFFLINE"));
      }
    } else {
      errors = 0;
      sensorOk = true;
      okCount++;
      Serial.printf("d=%.1f cm\n", cm);
    }
  }
  if (now - lastAlive >= 5000) {    // сердцебиение: loop жив, uptime растёт
    lastAlive = now;
    Serial.printf("alive=%lus heap=%u ok=%u err=%u\n",
                  (unsigned long)now / 1000, ESP.getFreeHeap(), okCount, errCount);
  }
  yield();                          // отдаём время сети и watchdog
}
