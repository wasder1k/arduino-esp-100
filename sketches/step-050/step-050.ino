#include <LittleFS.h>
const int PIN_TRIG = D5, PIN_ECHO = D6;
const float NEAR_CM = 50.0;
const uint32_t SLEEP_S = 600;     // 10 минут
const uint16_t FLUSH_EVERY = 36;  // 6 часов

struct Rtc { uint32_t magic; uint16_t ver, wakes, close, flushes; int16_t minCm10; };
Rtc rd;

float measureCm() {
  digitalWrite(PIN_TRIG, LOW); delayMicroseconds(5);
  digitalWrite(PIN_TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  unsigned long us = pulseIn(PIN_ECHO, HIGH, 30000);
  return us == 0 ? -1 : us * 0.034f / 2.0f;
}

float median3() {
  float v[3];
  for (int i = 0; i < 3; i++) { v[i] = measureCm(); delay(70); }
  int n = 0;
  for (int i = 0; i < 3; i++) if (v[i] > 0) v[n++] = v[i];
  if (n == 0) return -1;
  for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
      if (v[j] < v[i]) { float t = v[i]; v[i] = v[j]; v[j] = t; }
  return v[n / 2];
}

void setup() {
  Serial.begin(115200); delay(300);
  pinMode(PIN_TRIG, OUTPUT); pinMode(PIN_ECHO, INPUT);
  ESP.rtcUserMemoryRead(0, (uint32_t*)&rd, sizeof(rd));
  if (rd.magic != 0xC0FFEE11 || rd.ver != 1) {
    rd.magic = 0xC0FFEE11; rd.ver = 1;
    rd.wakes = rd.close = rd.flushes = 0; rd.minCm10 = 32767;
  }
  rd.wakes++;
  float cm = median3();
  if (cm > 0 && cm < NEAR_CM) rd.close++;
  if (cm > 0 && cm * 10 < rd.minCm10) rd.minCm10 = (int16_t)(cm * 10);
  Serial.printf("wake #%u cm=%.1f close=%u min=%.1f\n",
                rd.wakes, cm, rd.close, rd.minCm10 / 10.0);
  if (rd.wakes % FLUSH_EVERY == 0 && LittleFS.begin()) {
    File f = LittleFS.open("/dist.csv", "a"); // "a" = дописывать, не стирать
    if (f) {
      f.printf("%u,%u,%.1f\n", rd.wakes, rd.close, rd.minCm10 / 10.0);
      f.close();
      rd.flushes++; rd.close = 0; rd.minCm10 = 32767;
      Serial.printf("csv append #%u\n", rd.flushes);
    }
  }
  ESP.rtcUserMemoryWrite(0, (uint32_t*)&rd, sizeof(rd));
  Serial.flush();
  ESP.deepSleep((uint64_t)SLEEP_S * 1000000ULL);
}
void loop() {}
