const uint8_t PIN_TRIG = D7;
const uint8_t PIN_ECHO = D6;   // через делитель 1к+2к: 5 В → 3,33 В
const uint8_t PIN_IR   = D5;   // DO модуля LM393; модуль питается от 3V3

float readCm() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(4);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  uint32_t us = pulseIn(PIN_ECHO, HIGH, 25000);
  return us == 0 ? -1.0f : us * 0.034f / 2.0f;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);   // не INPUT_PULLUP: делитель уже тянет к GND
  pinMode(PIN_IR, INPUT);     // DO модуля: LOW = препятствие
  Serial.println(F("HC-SR04 ECHO via 1k+2k on D6; LM393 on 3V3"));
  Serial.println(F("ir LOW = obstacle, d=-1.0 = no echo"));
}

void loop() {
  static uint32_t last = 0;
  static uint32_t n = 0;
  if ((uint32_t)(millis() - last) >= 250) {
    last = millis();
    float cm = readCm();
    int ir = digitalRead(PIN_IR);
    n++;
    Serial.printf("#%lu d=%.1f cm | ir=%s\n", (unsigned long)n, cm,
                  ir == LOW ? "LOW" : "HIGH");
  }
}
