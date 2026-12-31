// MAX7219 8x8: картинка и плавная яркость без delay
#include <LedControl.h>

// DIN→D7, CLK→D5, CS→D6: безопасные пины, мимо D8
LedControl lc = LedControl(D7, D5, D6, 1);

const byte smile[8] = {
  0b00111100, 0b01000010, 0b10100101, 0b10000001,
  0b10100101, 0b10011001, 0b01000010, 0b00111100
};

int brightness = 0;
int dir = 1;
uint32_t last = 0;

void setup() {
  Serial.begin(115200);
  lc.shutdown(0, false);      // будим драйвер
  lc.setIntensity(0, 8);      // средняя яркость
  lc.clearDisplay(0);
  for (int r = 0; r < 8; r++) lc.setRow(0, r, smile[r]);
  Serial.println("MAX7219 OK: smile");
}

void loop() {
  if ((uint32_t)(millis() - last) >= 100) {
    last = millis();
    brightness += dir * 3;
    if (brightness >= 15) { brightness = 15; dir = -1; }
    if (brightness <= 0) { brightness = 0; dir = 1; }
    lc.setIntensity(0, brightness); // 0..15
    if (brightness == 0 || brightness == 15) {
      Serial.print("brightness=");
      Serial.println(brightness);
    }
  }
}
