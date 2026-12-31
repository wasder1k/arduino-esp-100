#include <Arduino.h>

const int PIN_TRIG = D5;
const int PIN_ECHO = D6;
const float NEAR_CM = 50.0;

struct Rtc { uint32_t magic; uint16_t wakes; uint16_t near; };
Rtc rtc;

float measureCm() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(5);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  unsigned long us = pulseIn(PIN_ECHO, HIGH, 30000);
  if (us == 0) return -1;
  return us * 0.034f / 2.0f;
}

void setup() {
  Serial.begin(115200);
  delay(300);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);

  String why = ESP.getResetReason(); // причина старта
  ESP.rtcUserMemoryRead(0, (uint32_t*)&rtc, sizeof(rtc));
  if (rtc.magic != 0x1234ABCD) {
    rtc.magic = 0x1234ABCD; rtc.wakes = 0; rtc.near = 0;
  }
  rtc.wakes++;

  float cm = measureCm();
  if (cm > 0 && cm < NEAR_CM) rtc.near++;

  Serial.printf("start: %s | wake #%u | d=%.1f cm | near=%u\n",
                why.c_str(), rtc.wakes, cm, rtc.near);

  ESP.rtcUserMemoryWrite(0, (uint32_t*)&rtc, sizeof(rtc));
  Serial.flush();
  ESP.deepSleep(30ULL * 1000000); // 30 с; кнопка RST будит раньше
}

void loop() {}
