#include <Arduino.h>
const int PIN_IR  = D5;   // LM393 DO: сработал = LOW
const int PIN_TTP = D0;   // TTP223 OUT: касание = HIGH
const int PIN_BTN = D6;   // кнопка на GND: INPUT_PULLUP

struct Deb { int pin; bool invert; bool last; bool state; uint32_t t; };
Deb ir  = {PIN_IR,  true,  false, false, 0};
Deb ttp = {PIN_TTP, false, false, false, 0};
Deb btn = {PIN_BTN, true,  false, false, 0};

// true — один раз в момент устойчивого изменения
bool debounce(Deb &d) {
  bool raw = digitalRead(d.pin) ^ d.invert;
  if (raw != d.last) { d.last = raw; d.t = millis(); }
  if (millis() - d.t >= 30 && raw != d.state) { d.state = raw; return true; }
  return false;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_IR, INPUT);
  pinMode(PIN_TTP, INPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  Serial.println(F("жди события"));
}

void loop() {
  if (debounce(ir))  Serial.println(F("IR obstacle"));
  if (debounce(ttp)) Serial.println(F("touch"));
  if (debounce(btn)) Serial.println(F("button"));
}
