// TFT 1.8 ST7735: аппаратный SPI (SCK=D5, MOSI=D7) и без кадрового буфера
#include <Adafruit_GFX.h>
#include <Adafruit_ST7735.h>

// CS=D4 (не D8!), DC=D1, RST=D2 — аппаратный SPI использует D5 и D7
Adafruit_ST7735 tft(D4, D1, D2);
uint32_t lastTick = 0;
uint32_t counter = 0;

void setup() {
  Serial.begin(115200);
  Serial.printf("heap before TFT: %u\n", ESP.getFreeHeap());

  tft.initR(INITR_BLACKTAB); // если цвета странные — попробуй INITR_GREENTAB
  tft.setRotation(1);        // 160×128
  uint32_t t0 = millis();
  tft.fillScreen(ST77XX_BLACK);
  uint32_t dt = millis() - t0;
  Serial.printf("fillScreen: %lu ms\n", dt);

  // цветные полосы показывают, что SPI и пины живы
  tft.fillRect(0, 0, 160, 30, ST77XX_RED);
  tft.fillRect(0, 30, 160, 30, ST77XX_GREEN);
  tft.fillRect(0, 60, 160, 30, ST77XX_BLUE);

  tft.setTextColor(ST77XX_WHITE, ST77XX_BLACK);
  tft.setTextSize(2);
  tft.setCursor(4, 100);
  tft.print("TFT OK");

  Serial.printf("heap after TFT: %u\n", ESP.getFreeHeap());
  Serial.printf("full buffer: %lu bytes\n", 128UL * 160UL * 2UL);
}

void loop() {
  if ((uint32_t)(millis() - lastTick) < 1000) return; // обновляем 1 раз в секунду
  lastTick = millis();
  counter++;
  char buf[24];
  snprintf(buf, sizeof(buf), "t=%lus", counter); // без String в loop
  tft.fillRect(4, 76, 152, 20, ST77XX_BLACK);
  tft.setTextSize(2);
  tft.setTextColor(ST77XX_CYAN, ST77XX_BLACK);
  tft.setCursor(4, 78);
  tft.print(buf);
}
