// LCD 16x2 I2C: питаем модуль от 3V3, чтобы SDA/SCL не тянулись к 5 В
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2); // если не отвечает — попробуй 0x3F
uint32_t lastShow = 0;
uint32_t ticks = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1); // SDA=D2, SCL=D1
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("LCD 16x2 @0x27  ");
  lcd.setCursor(0, 1);
  lcd.print("heap:          ");
  Serial.printf("heap=%u\n", ESP.getFreeHeap());
}

void loop() {
  if ((uint32_t)(millis() - lastShow) < 1000) return; // 1 раз в секунду
  lastShow = millis();
  ticks++;
  char row[17];
  snprintf(row, sizeof(row), "t=%lus heap=%u", ticks, ESP.getFreeHeap());
  lcd.setCursor(0, 1);
  lcd.print("                "); // 16 пробелов затирают старую строку
  lcd.setCursor(0, 1);
  lcd.print(row);
}
