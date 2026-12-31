const uint8_t PIN_BTN = D2;

volatile uint32_t isrCount = 0;   // считаем все фронты, включая дребезг
volatile uint32_t lastIsr = 0;

void IRAM_ATTR onPress() {        // IRAM_ATTR обязателен для ISR на ESP8266
  isrCount++;
  lastIsr = micros();
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BTN, INPUT_PULLUP);
  pinMode(LED_BUILTIN, OUTPUT);
  digitalWrite(LED_BUILTIN, HIGH);  // встроенный LED активный LOW — гасим
  attachInterrupt(digitalPinToInterrupt(PIN_BTN), onPress, FALLING);
  Serial.println(F("btn on D2"));
  Serial.printf("heap=%u\n", ESP.getFreeHeap());
}

void loop() {
  static uint32_t handled = 0;
  static uint32_t tLast = 0;
  static uint32_t presses = 0;
  uint32_t c = isrCount;
  // антидребезг по millis: не чаще раза в 40 мс, иначе delay() тормозил бы всё
  if (c != handled && (uint32_t)(millis() - tLast) >= 40) {
    handled = c;
    tLast = millis();
    presses++;
    digitalWrite(LED_BUILTIN, !digitalRead(LED_BUILTIN)); // встроенный LED активный LOW
    if (presses % 10 == 0) Serial.println(F("10 press"));
    Serial.printf("press=%lu isr=%lu last=%lu us\n", (unsigned long)presses,
                  (unsigned long)c, (unsigned long)lastIsr);
  }
}
