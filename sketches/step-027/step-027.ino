// Дашборд: HC-SR04 на D5/D6 + TFT на программном SPI (D7/D0), без String
#include <Adafruit_GFX.h>
#include <Adafruit_ST7735.h>

const uint8_t TRIG = D5, ECHO = D6;
Adafruit_ST7735 tft(D4, D1, D0, D7, D2); // CS, DC, MOSI, SCK, RST
int16_t hist[20];
uint8_t hidx = 0;
uint32_t lastMeasure = 0;
char buf[16];

float measureCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000UL);
  return us ? us * 0.034f / 2.0f : 0.0f;
}

void drawPanel(float cm) {
  tft.fillRect(0, 24, 160, 26, ST77XX_BLACK); // затираем только область числа
  snprintf(buf, sizeof(buf), "%.1f cm", cm);
  tft.setTextColor(ST77XX_WHITE, ST77XX_BLACK);
  tft.setTextSize(2);
  tft.setCursor(4, 28);
  tft.print(buf);

  int bar = constrain((int)map((long)cm, 10, 100, 0, 150), 0, 150);
  tft.fillRect(5, 58, 150, 12, ST77XX_BLACK);
  tft.fillRect(5, 58, bar, 12, cm < 30 ? ST77XX_RED : ST77XX_GREEN);

  tft.fillRect(0, 76, 160, 52, ST77XX_BLACK); // поле графика
  for (uint8_t i = 0; i < 20; i++) {
    int16_t v = hist[(hidx + i) % 20]; // старые слева, новые справа
    int y = (int)map((long)constrain(v, 5, 120), 5, 120, 127, 78);
    tft.drawPixel(i * 8 + 2, y, ST77XX_CYAN);
    tft.drawPixel(i * 8 + 3, y, ST77XX_CYAN);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  tft.initR(INITR_BLACKTAB);
  tft.setRotation(1); // 160×128
  tft.fillScreen(ST77XX_BLACK);
  tft.setTextSize(1);
  tft.setTextColor(ST77XX_YELLOW, ST77XX_BLACK);
  tft.setCursor(4, 6); tft.print("HC-SR04 dashboard");
  Serial.println("dashboard ready");
}

void loop() {
  if ((uint32_t)(millis() - lastMeasure) < 300) return;
  lastMeasure = millis();
  float cm = measureCm();
  if (cm < 2.0f) { Serial.println("no echo"); return; }
  hist[hidx] = (int16_t)cm;
  hidx = (hidx + 1) % 20;
  drawPanel(cm);
  Serial.printf("d=%.1f cm heap=%u\n", cm, ESP.getFreeHeap());
}
