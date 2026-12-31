// Диспетчер фазы 1: дальномер + LED + кнопка (+ зуммер, если есть)
const uint8_t PIN_TRIG = D5;
const uint8_t PIN_ECHO = D6;
const uint8_t PIN_LED  = D7;
const uint8_t PIN_BTN  = D1;
const uint8_t PIN_BUZZ = D2;
const bool HAS_BUZZER = false;   // true, если зуммер есть

const float ON_CM = 25.0, OFF_CM = 35.0;  // гистерезис 10 см
uint32_t tSonic = 0, tReport = 0, tBeep = 0, tBtn = 0;
bool alarm = false, armed = true, beep = false, btnPrev = HIGH;

float readCm() {
  digitalWrite(PIN_TRIG, LOW); delayMicroseconds(4);
  digitalWrite(PIN_TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  uint32_t us = pulseIn(PIN_ECHO, HIGH, 25000);
  return us == 0 ? -1.0f : us * 0.034f / 2.0f;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_TRIG, OUTPUT); pinMode(PIN_ECHO, INPUT);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  if (HAS_BUZZER) pinMode(PIN_BUZZ, OUTPUT);
  digitalWrite(PIN_TRIG, LOW);
}

void loop() {
  uint32_t now = millis();
  // кнопка: armed вкл/выкл, антидребезг 40 мс
  bool b = digitalRead(PIN_BTN);
  if (b != btnPrev && (uint32_t)(now - tBtn) >= 40) {
    tBtn = now; btnPrev = b;
    if (b == LOW) { armed = !armed; Serial.printf("armed=%d\n", armed); }
  }
  // дальномер раз в 200 мс
  if ((uint32_t)(now - tSonic) >= 200) {
    tSonic = now;
    float cm = readCm();
    if (!armed) alarm = false;
    else if (cm > 0) {
      if (!alarm && cm < ON_CM) alarm = true;
      else if (alarm && cm > OFF_CM) alarm = false;
    }
    digitalWrite(PIN_LED, alarm ? HIGH : LOW);
  }
  // зуммер: пик-пауза 150 мс, только при тревоге
  if (HAS_BUZZER) {
    if (alarm && (uint32_t)(now - tBeep) >= 150) {
      tBeep = now; beep = !beep;
      digitalWrite(PIN_BUZZ, beep ? HIGH : LOW);
    }
    if (!alarm) { beep = false; digitalWrite(PIN_BUZZ, LOW); }
  }
  // отчёт раз в секунду
  if ((uint32_t)(now - tReport) >= 1000) {
    tReport = now;
    Serial.printf("armed=%d alarm=%d heap=%u\n", armed, alarm, ESP.getFreeHeap());
  }
}
