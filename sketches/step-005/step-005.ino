const uint8_t PIN_LED = D5;
char buf[32];
uint8_t pos = 0;
bool ledOn = false;
bool blinkMode = false;
uint32_t period = 500;
uint32_t last = 0;

void handle(char* s) {
  if (strcmp(s, "on") == 0) {
    blinkMode = false; ledOn = true;
  } else if (strcmp(s, "off") == 0) {
    blinkMode = false; ledOn = false;
  } else if (strncmp(s, "blink ", 6) == 0) {
    long ms = atol(s + 6);
    if (ms >= 50 && ms <= 5000) { period = ms; blinkMode = true; }
    else { Serial.println(F("bad period")); return; }
  } else {
    Serial.println(F("unknown")); return;
  }
  digitalWrite(PIN_LED, ledOn);
  Serial.printf("ok blink=%d period=%lu\n", blinkMode, (unsigned long)period);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LED, OUTPUT);
  digitalWrite(PIN_LED, LOW);
  Serial.println(F("Commands: on | off | blink <ms>"));
}

void loop() {
  // мигаем без delay, чтобы Serial продолжал читаться
  if (blinkMode && (uint32_t)(millis() - last) >= period) {
    last = millis();
    ledOn = !ledOn;
    digitalWrite(PIN_LED, ledOn);
  }
  // собираем строку из монитора порта
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\r') continue;
    if (c == '\n') {
      buf[pos] = 0;        // закрываем строку нулём
      handle(buf);
      pos = 0;
    } else if (pos < sizeof(buf) - 1) {
      buf[pos++] = c;
    }
  }
}
