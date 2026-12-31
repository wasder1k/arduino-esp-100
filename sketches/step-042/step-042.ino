#include <ESP8266WiFi.h>

const int PIN_TRIG = D5;
const int PIN_ECHO = D6;

struct Rtc { uint32_t magic; uint32_t wake; };
Rtc rtc;

float measureCm() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(5);      // TRIG не держим HIGH
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  unsigned long us = pulseIn(PIN_ECHO, HIGH, 30000); // ждём эхо до 30 мс
  if (us == 0) return -1;    // нет эха
  return us * 0.034f / 2.0f; // 0,034 см/мкс при ~20 °C
}

void setup() {
  Serial.begin(115200);
  delay(300);                // USB-UART просыпается не сразу
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);

  ESP.rtcUserMemoryRead(0, (uint32_t*)&rtc, sizeof(rtc));
  if (rtc.magic != 0xA5A5A5A5) { rtc.magic = 0xA5A5A5A5; rtc.wake = 0; }
  rtc.wake++;

  float cm = measureCm();
  Serial.printf("wake #%u: dist=%.1f cm\n", rtc.wake, cm);

  ESP.rtcUserMemoryWrite(0, (uint32_t*)&rtc, sizeof(rtc));
  Serial.flush();            // дописать UART до засыпания
  ESP.deepSleep(10ULL * 1000000); // 10 с; максимум ~71 мин (uint32_t мкс)
}

void loop() {}
