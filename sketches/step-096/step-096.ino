#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <SPI.h>
#include <MD_MAX72xx.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
MD_MAX72XX mx(MD_MAX72XX::FC16_HW, D4, 1);  // CS=D4, DIN=D7, CLK=D5
const uint8_t TRIG = D0, ECHO = D6;
char prevRow[17] = "                ";
uint32_t lastRead = 0;

uint16_t readRaw() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  return pulseIn(ECHO, HIGH, 30000);         // мкс или 0
}

void drawBar(float d) {
  int h = map((long)constrain(d, 2.0f, 100.0f), 2, 100, 1, 8);
  mx.clear();
  for (int col = 0; col < 8; col++)
    for (int r = 0; r < h; r++) mx.setPoint(r, col, true);
}

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);
  lcd.init(); lcd.backlight();
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  mx.begin();
  mx.control(MD_MAX72XX::INTENSITY, 4);
  mx.clear();
  Serial.printf("heap start=%u\n", ESP.getFreeHeap());
}

void loop() {
  if ((uint32_t)(millis() - lastRead) < 100) return;
  lastRead = millis();
  uint16_t us = readRaw();
  float d = (us > 0) ? us * 0.034 / 2.0 : -1;
  char row[17];
  if (d < 0) snprintf(row, sizeof(row), "d=--   cm       ");
  else snprintf(row, sizeof(row), "d=%5.1f cm      ", d);
  for (uint8_t i = 0; i < 16; i++)
    if (row[i] != prevRow[i]) { lcd.setCursor(i, 0); lcd.print(row[i]); }
  memcpy(prevRow, row, 16);
  if (d > 0) drawBar(d);
  Serial.printf(F("d=%.1f heap=%u\n"), d, ESP.getFreeHeap());
}
