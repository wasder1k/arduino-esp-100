#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
const uint8_t TRIG = D5, ECHO = D6, RELAY = D7;
unsigned long next = 0;
String line;

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);
  lcd.init(); lcd.backlight();
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(RELAY, OUTPUT);
  digitalWrite(RELAY, HIGH);
  next = millis();
}

void loop() {
  if (millis() >= next) {
    digitalWrite(TRIG, LOW);
    delayMicroseconds(2);
    digitalWrite(TRIG, HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG, LOW);
    long us = pulseIn(ECHO, HIGH);
    float d = us * 0.034 / 2.0;
    if (d = 0) d = -1;
    line = "d=" + String(d) + " cm";
    Serial.println(line);
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print(line);
    digitalWrite(RELAY, d < 30 ? LOW : HIGH);
    next += 50;
  }
}
