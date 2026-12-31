// Ticker: две задачи по расписанию без блокировки loop
#include <Ticker.h>

Ticker blinkTick;
Ticker reportTick;

volatile bool blinkFlag = false;
volatile bool reportFlag = false;

const int LED_PIN = D5; // D5 — обычный GPIO, не страп-пин

void onBlink() { blinkFlag = true; }   // колбэк только ставит флаг
void onReport() { reportFlag = true; }

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  // тяжёлую работу делаем в loop, а не в колбэке таймера
  blinkTick.attach(0.5, onBlink);
  reportTick.attach(2.0, onReport);
  Serial.println("Ticker started");
}

void loop() {
  if (blinkFlag) {
    blinkFlag = false;
    digitalWrite(LED_PIN, !digitalRead(LED_PIN));
  }
  if (reportFlag) {
    reportFlag = false;
    Serial.print("heap=");
    Serial.println(ESP.getFreeHeap());
  }
}
