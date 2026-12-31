// Меню на LCD 16x2 I2C: три кнопки, перерисовка по флагу dirty
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
const int BTN_UP = D5;
const int BTN_DOWN = D6;
const int BTN_OK = D7;
const char *ITEMS[] = {"1 Temp", "2 Light", "3 WiFi", "4 About"};
const int COUNT = 4;

int cursor = 0;
bool dirty = true;
uint32_t lastUp = 0, lastDown = 0, lastOk = 0;

bool pressed(int pin, uint32_t &last) {
  if (digitalRead(pin) == LOW &&
      (uint32_t)(millis() - last) >= 200) {
    last = millis();
    return true;
  }
  return false;
}

void draw() {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(">");
  lcd.print(ITEMS[cursor]);
  lcd.setCursor(0, 1);
  lcd.print("OK = enter");
}

void setup() {
  Serial.begin(115200);
  pinMode(BTN_UP, INPUT_PULLUP);
  pinMode(BTN_DOWN, INPUT_PULLUP);
  pinMode(BTN_OK, INPUT_PULLUP);
  Wire.begin(D2, D1);   // SDA=D2, SCL=D1 на NodeMCU
  lcd.init();
  lcd.backlight();
  lcd.print("Menu init...");
  delay(500);
  draw();
}

void loop() {
  if (pressed(BTN_UP, lastUp)) {
    cursor = (cursor + COUNT - 1) % COUNT;
    dirty = true;
  }
  if (pressed(BTN_DOWN, lastDown)) {
    cursor = (cursor + 1) % COUNT;
    dirty = true;
  }
  if (pressed(BTN_OK, lastOk)) {
    Serial.print("enter=");
    Serial.println(ITEMS[cursor]);
    lcd.setCursor(0, 1);
    lcd.print("Entered!        ");
  }
  if (dirty) {
    dirty = false;
    draw();
  }
}
