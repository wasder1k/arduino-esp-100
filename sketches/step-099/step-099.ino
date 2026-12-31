#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>
#include <Servo.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
DHT dht(D0, DHT11);
Servo arrow;
const uint8_t TRIG = D5, ECHO = D6, RELAY = D7, TOUCH = D8, SERVO = D3;
bool armed = true, alarm = false, touchPrev = false;
uint32_t lastRead = 0, lastDht = 0, nearSince = 0;
float dist = 0, temp = 0;

float readOnce() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  uint32_t us = pulseIn(ECHO, HIGH, 30000);
  if (us == 0) return -1;
  float d = us * 0.034 / 2.0;
  return (d < 2 || d > 400) ? -1 : d;
}

float readDistance() {
  float v[3]; int n = 0;
  for (int i = 0; i < 3; i++) {
    float x = readOnce();
    if (x > 0) v[n++] = x;
    delay(15);
  }
  if (n == 0) return -1;
  if (n < 3) return v[0];
  if (v[0] > v[1]) swap(v[0], v[1]);
  if (v[1] > v[2]) swap(v[1], v[2]);
  if (v[0] > v[1]) swap(v[0], v[1]);
  return v[1];
}

void setup() {
  Serial.begin(115200); Wire.begin(D2, D1);
  lcd.init(); lcd.backlight(); dht.begin();
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);
  pinMode(TOUCH, INPUT);
  arrow.attach(SERVO); arrow.write(0);
}

void loop() {
  bool t = digitalRead(TOUCH);
  if (t && !touchPrev) { armed = !armed; if (!armed) alarm = false; }
  touchPrev = t;
  if ((uint32_t)(millis() - lastDht) >= 2000) {
    lastDht = millis();
    float x = dht.readTemperature();
    if (!isnan(x)) temp = x;
  }
  if ((uint32_t)(millis() - lastRead) < 100) return;
  lastRead = millis();
  float d = readDistance();
  if (d > 0) {
    dist = d;
    if (d < 30) { if (!nearSince) nearSince = millis(); }
    else { nearSince = 0; if (d > 40) alarm = false; }
    if (armed && nearSince && (uint32_t)(millis() - nearSince) >= 1000) alarm = true;
    arrow.write(map((long)constrain(d, 10, 100), 10, 100, 180, 0));
  }
  digitalWrite(RELAY, alarm ? LOW : HIGH);
  char row[17];
  snprintf(row, sizeof(row), "d=%5.1f %s", dist, alarm ? "ALARM" : (armed ? "ARM" : "OFF"));
  lcd.setCursor(0, 0); lcd.print(row);
  snprintf(row, sizeof(row), "t=%4.1f %s", temp, d < 30 ? "NEAR" : "FAR");
  lcd.setCursor(0, 1); lcd.print(row);
}
