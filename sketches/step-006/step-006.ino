const uint8_t PIN_LED  = D5;
const uint8_t PIN_BTN  = D1;
const uint8_t PIN_TRIG = D7;
const uint8_t PIN_ECHO = D6;

uint32_t tLed = 0, tSonic = 0, tBtn = 0, tMax = 0;
bool paused = false;
bool btnPrev = HIGH;

float measureCm() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(4);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);          // 10 мкс — и сразу LOW
  digitalWrite(PIN_TRIG, LOW);
  uint32_t us = pulseIn(PIN_ECHO, HIGH, 25000); // блокирует до 25 мс
  if (us == 0) return -1;         // эха нет
  return us * 0.034f / 2.0f;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  digitalWrite(PIN_TRIG, LOW);
  Serial.println(F("3 tasks: led 500ms, btn D1, hc-sr04 200ms"));
}

void loop() {
  uint32_t now = millis();
  // 1. мигалка 500 мс
  if (!paused && (uint32_t)(now - tLed) >= 500) {
    tLed = now;
    digitalWrite(PIN_LED, !digitalRead(PIN_LED));
  }
  // 2. кнопка с антидребезгом 30 мс: пауза мигалки
  bool b = digitalRead(PIN_BTN);
  if (b != btnPrev && (uint32_t)(now - tBtn) >= 30) {
    tBtn = now; btnPrev = b;
    if (b == LOW) { paused = !paused; Serial.printf("paused=%d\n", paused); }
  }
  // 3. дальномер раз в 200 мс; меряем, сколько стоит опрос
  if ((uint32_t)(now - tSonic) >= 200) {
    tSonic = now;
    uint32_t t0 = micros();
    float cm = measureCm();
    uint32_t dt = micros() - t0;
    if (dt > tMax) tMax = dt;
    Serial.printf("d=%.1f cm block=%lu us max=%lu us\n", cm,
                  (unsigned long)dt, (unsigned long)tMax);
  }
}
