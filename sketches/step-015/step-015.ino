// Этап 15: сканер I2C + проверка LCD 16x2 на адресе 0x27.
int scanBus() {
  int found = 0;
  for (byte a = 8; a < 127; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0) {   // 0 = устройство ответило ACK
      Serial.printf("I2C: найден 0x%02X\n", a);
      found++;
    }
  }
  if (!found) Serial.println("I2C: пусто — проверь D1/D2, питание и подтяжку");
  return found;
}

#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2); // если сканер нашёл 0x3F — поменяй здесь

void setup() {
  Serial.begin(115200);
  delay(300);
  Wire.begin(D2, D1);        // SDA=D2 (GPIO4), SCL=D1 (GPIO5)
  Wire.setClock(100000);     // начни со 100 кГц, потом попробуй 400000
  scanBus();

  lcd.init();                // init() — именно у Frank de Brabander
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("I2C OK 0x27");
  lcd.setCursor(0, 1);
  lcd.print("D1=SCL D2=SDA");
}

void loop() {
  // счётчик секунд через millis: проверяем, что экран не мигает и не виснет
  static uint32_t last = 0;
  if ((uint32_t)(millis() - last) >= 1000) {
    last = millis();
    lcd.setCursor(12, 0);
    lcd.print(millis() / 1000);
  }
}
