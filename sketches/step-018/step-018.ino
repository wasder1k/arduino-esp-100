// Этап 18: как надо — кнопка с INPUT_PULLUP, антидребезг, char[] вместо String.
#include <Arduino.h>
const uint8_t BTN = D5, LED_PIN = D6;

bool ledState = false;
bool lastRead = HIGH;
uint32_t lastChange = 0, lastPrint = 0;

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);   // кнопка на GND: нажал = LOW, отпустил = HIGH
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  Serial.printf("start heap=%u\n", ESP.getFreeHeap());
}

void loop() {
  // 1) Кнопка: антидребезг 40 мс без delay()
  bool now = digitalRead(BTN);
  if (now != lastRead && (uint32_t)(millis() - lastChange) >= 40) {
    lastChange = millis();
    lastRead = now;
    if (now == LOW) {                    // нажатие фиксируем по фронту вниз
      ledState = !ledState;
      digitalWrite(LED_PIN, ledState);
      Serial.printf("btn -> led=%d\n", ledState);
    }
  }

  // 2) Строка в Serial раз в 1 с: char[] + snprintf, а не String
  if ((uint32_t)(millis() - lastPrint) >= 1000) {
    lastPrint = millis();
    char line[64];                       // 64 байта на стеке — безопасно
    snprintf(line, sizeof(line), "heap=%u led=%d", ESP.getFreeHeap(), ledState);
    Serial.println(line);
  }

  // Так НЕ надо (всё сломано):
  // delay(2000);                              // блокирует кнопку и датчики
  // dht.begin();                              // сброс шины в каждом проходе
  // String s = "T=" + String(random(0, 99));  // фрагментация heap навсегда
  // pinMode(BTN, INPUT);                      // пин плавает без подтяжки
}
