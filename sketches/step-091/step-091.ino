#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
const uint8_t TRIG = D5, ECHO = D6, RELAY = D7;

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);          // SDA=D2, SCL=D1
  lcd.init();
  lcd.backlight();
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(RELAY, OUTPUT);
  digitalWrite(RELAY, HIGH);   // модуль активный LOW: HIGH = выключено
  lcd.print(F("stand v0.1"));
}

void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(5);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);       // 10 мкс — и сразу вниз
  digitalWrite(TRIG, LOW);
  uint32_t us = pulseIn(ECHO, HIGH, 30000);  // таймаут 30 мс, чтобы не висеть

  float d = us * 0.034 / 2.0;  // 343 м/с = 0,034 см/мкс, туда и обратно
  Serial.print(F("d="));
  Serial.print(d, 1);
  Serial.println(F(" cm"));

  lcd.setCursor(0, 1);
  lcd.print(F("d="));
  lcd.print(d, 1);
  lcd.print(F("cm   "));
  digitalWrite(RELAY, (us > 0 && d < 30) ? LOW : HIGH);
  delay(200);                  // 200 мс > 60 мс: эхо успевает затихнуть
}
