#include <Arduino.h>
// LM393 AO: 10к последовательно от AO к A0, 20к от A0 на GND
const float VREF = 3.2;                 // предел пина A0 на NodeMCU
const float R1 = 10.0, R2 = 20.0;
const float MIN_V = 0.3, MAX_V = 2.2;   // подставь свои калибровки

float readSensor(int &rawOut, float &vpinOut) {
  long sum = 0;
  for (int i = 0; i < 16; i++) {        // усредняем: АЦП шумит от WiFi
    sum += analogRead(A0);
    delay(2);
  }
  int raw = sum / 16;
  float vpin = raw * VREF / 1023.0;     // напряжение на пине A0
  rawOut = raw; vpinOut = vpin;
  return vpin * (R1 + R2) / R2;         // напряжение на выходе датчика
}

void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.println(F("A0+LM393: белый лист и чёрная ткань для калибровки"));
}

void loop() {
  static uint32_t last = 0;
  if (millis() - last < 250) return;
  last = millis();
  int raw; float vpin;
  float vs = readSensor(raw, vpin);
  int pct = (int)constrain((vs - MIN_V) / (MAX_V - MIN_V) * 100.0, 0.0, 100.0);
  Serial.printf("raw=%d Vpin=%.2f Vs=%.2f pct=%d\n", raw, vpin, vs, pct);
}
