#include <LittleFS.h>

const uint8_t TRIG = D5;
const uint8_t ECHO = D6;            // через делитель 1к+2к
uint32_t lastM = 0;
uint8_t errors = 0;

void logLine(const char* s) {
  File f = LittleFS.open("/log.txt", "a");   // "a" = FILE_APPEND, не стирает
  if (f) {
    f.println(s);
    f.close();
  }
}

void printReset() {
  const rst_info* r = ESP.getResetInfoPtr();
  Serial.printf("reason=%u exccause=%u epc1=0x%08x excvaddr=0x%08x\n",
                r->reason, r->exccause, r->epc1, r->excvaddr);
  Serial.printf("Reset reason: %s\n", ESP.getResetReason().c_str());
}

void crashRead() {                  // нарочное чтение по nullptr → Exception (28)
  volatile int* p = nullptr;
  int x = *p;
  Serial.println(x);
}

void setup() {
  Serial.begin(115200);
  delay(150);
  if (!LittleFS.begin()) { LittleFS.format(); LittleFS.begin(); }
  printReset();
  logLine(ESP.getResetReason().c_str());
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  digitalWrite(TRIG, LOW);
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'x') {
      Serial.println(F("краш по команде"));
      delay(50);
      crashRead();
    }
  }
  uint32_t now = millis();
  if (now - lastM >= 250) {
    lastM = now;
    digitalWrite(TRIG, LOW);
    delayMicroseconds(2);
    digitalWrite(TRIG, HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG, LOW);
    uint32_t us = pulseIn(ECHO, HIGH, 30000);
    if (us == 0) {
      errors++;
      Serial.printf("нет эха подряд: %u\n", errors);
      if (errors == 10) logLine("sensor: 10 ошибок подряд");
    } else {
      errors = 0;
      Serial.printf("d=%.1f cm\n", us * 0.034f / 2);
    }
  }
  yield();
}
