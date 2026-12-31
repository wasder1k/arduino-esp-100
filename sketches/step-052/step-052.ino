// Дыхание LED на D5: PWM без delay, диапазон 0..1023
const int LED_PIN = D5;       // D5 — обычный GPIO, у D0 ШИМ нет
const int RANGE = 1023;       // общий диапазон задаём один раз
const uint32_t PERIOD = 20;   // шаг яркости каждые 20 мс

int value = 0;
int step = 5;
uint32_t last = 0;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  analogWriteRange(RANGE);    // диапазон и значения должны совпадать
  analogWriteFreq(1000);      // 1 кГц — глаз не видит мерцания
  analogWrite(LED_PIN, 0);
  Serial.println("PWM start: range=1023 freq=1000");
}

void loop() {
  uint32_t now = millis();
  if ((uint32_t)(now - last) >= PERIOD) {
    last = now;
    value += step;
    if (value >= RANGE) { value = RANGE; step = -5; }
    if (value <= 0) { value = 0; step = 5; }
    analogWrite(LED_PIN, value);   // значение в шкале 0..1023
    if (value == 0 || value == 511 || value == RANGE) {
      Serial.print("value=");
      Serial.println(value);
    }
  }
}
