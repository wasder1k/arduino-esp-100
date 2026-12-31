#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
const uint8_t TRIG = D5, ECHO = D6, RELAY = D7, BTN = D4;

struct State {
  float d = 0;            // последнее нормальное расстояние
  bool alarm = false;
  uint32_t err = 0;       // сколько раз датчик не ответил
} st;

uint32_t lastBtnMs = 0;
bool btnPrev = HIGH;

float readOnce() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  uint32_t us = pulseIn(ECHO, HIGH, 30000);   // 30 мс — не висеть вечно
  if (us == 0) return -1;
  float d = us * 0.034 / 2.0;
  return (d < 2 || d > 400) ? -1 : d;
}

bool readDistance() {
  float v[3]; int n = 0;
  for (int i = 0; i < 3; i++) {
    float x = readOnce();
    if (x > 0) v[n++] = x;
    delay(15);                                // пауза между вспышками
  }
  if (n == 0) { st.err++; return false; }      // ошибка не портит st.d
  if (n == 1) { st.d = v[0]; return true; }
  if (n == 2) { st.d = (v[0] + v[1]) * 0.5; return true; }
  if (v[0] > v[1]) swap(v[0], v[1]);
  if (v[1] > v[2]) swap(v[1], v[2]);
  if (v[0] > v[1]) swap(v[0], v[1]);
  st.d = v[1];                                // медиана из трёх
  return true;
}

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);
  lcd.init(); lcd.backlight();
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(BTN, INPUT);                        // RC: 10к на 3V3, 100нФ на GND
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);
}

void loop() {
  if (readDistance()) {
    if (!st.alarm && st.d < 30) st.alarm = true;
    else if (st.alarm && st.d > 40) st.alarm = false;   // гистерезис 10 см
    digitalWrite(RELAY, st.alarm ? LOW : HIGH);         // реле активный LOW
  }
  bool b = digitalRead(BTN);
  if (btnPrev && !b && (uint32_t)(millis() - lastBtnMs) >= 300) {
    lastBtnMs = millis();
    st.alarm = !st.alarm;
  }
  btnPrev = b;

  char row[17];
  snprintf(row, sizeof(row), "d=%5.1f e=%lu", st.d, (unsigned long)st.err);
  lcd.setCursor(0, 0); lcd.print(row);
  lcd.setCursor(0, 1);
  lcd.print(st.alarm ? F("ALARM          ") : F("OK             "));
  delay(100);
}
