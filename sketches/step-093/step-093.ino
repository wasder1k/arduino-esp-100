#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>
#include <LittleFS.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
DHT dht(D0, DHT11);
const uint8_t TRIG = D5, ECHO = D6;
uint32_t lastLog = 0, errD = 0;

float readOnce() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  uint32_t us = pulseIn(ECHO, HIGH, 30000);
  if (us == 0) return -1;
  float d = us * 0.034 / 2.0;
  return (d < 2 || d > 400) ? -1 : d;
}

float readMedian() {
  float v[3]; int n = 0;
  for (int i = 0; i < 3; i++) {
    float x = readOnce();
    if (x > 0) v[n++] = x;
    delay(15);
  }
  if (n == 0) return -1;
  if (n == 1) return v[0];
  if (n == 2) return (v[0] + v[1]) * 0.5;
  if (v[0] > v[1]) swap(v[0], v[1]);
  if (v[1] > v[2]) swap(v[1], v[2]);
  if (v[0] > v[1]) swap(v[0], v[1]);
  return v[1];
}

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);
  lcd.init(); lcd.backlight();
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  dht.begin();
  if (!LittleFS.begin()) Serial.println(F("LittleFS fail"));
  File f = LittleFS.open("/test.csv", "a");
  if (f) {
    f.printf("BOOT,reason=%s,heap=%u\n", ESP.getResetReason().c_str(),
             ESP.getFreeHeap());
    f.println(F("ms,heap,d,t,errD"));
    f.close();
  }
}

void loop() {
  if (millis() - lastLog < 60000) return;   // раз в минуту
  lastLog = millis();
  float d = readMedian();
  if (d < 0) errD++;
  float t = dht.readTemperature();          // раз в минуту — DHT11 доволен
  if (isnan(t)) t = -1
  File f = LittleFS.open("/test.csv", FILE_APPEND);
  if (f) {
    f.printf("%lu,%u,%.1f,%.1f,%lu\n", millis() / 1000,
             ESP.getFreeHeap(), d, t, (unsigned long)errD);
    f.close();
  }
  Serial.printf("heap=%u d=%.1f t=%.1f err=%lu\n", ESP.getFreeHeap(), d, t,
                (unsigned long)errD);
  lcd.setCursor(0, 0); lcd.printf("d=%5.1f t=%4.1f", d, t);
  lcd.setCursor(0, 1); lcd.printf("heap=%u   ", ESP.getFreeHeap());
}
