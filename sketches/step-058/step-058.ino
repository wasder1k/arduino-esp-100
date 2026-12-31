// TTP223 и кнопка вместо пульта: переключаем LED без дребезга
const int TOUCH_PIN = D5;  // OUT TTP223, питание 3V3
const int BUTTON_PIN = D6; // кнопка на GND, INPUT_PULLUP
const int LED_PIN = D7;

bool ledOn = false;
int lastButton = HIGH;
bool buttonArmed = true;
uint32_t lastButtonChange = 0;
uint32_t lastTouch = 0;

void setup() {
  Serial.begin(115200);
  pinMode(TOUCH_PIN, INPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
}

void toggle(const char *who) {
  ledOn = !ledOn;
  digitalWrite(LED_PIN, ledOn ? HIGH : LOW);
  Serial.print(who);
  Serial.print(" -> LED ");
  Serial.println(ledOn ? "ON" : "OFF");
}

void loop() {
  uint32_t now = millis();
  // TTP223: ловим фронт и не даём повтору случиться 300 мс
  if (digitalRead(TOUCH_PIN) == HIGH &&
      (uint32_t)(now - lastTouch) >= 300) {
    lastTouch = now;
    toggle("touch");
  }
  // Кнопка: ждём 30 мс тишины после изменения
  int b = digitalRead(BUTTON_PIN);
  if (b != lastButton) {
    lastButton = b;
    lastButtonChange = now;
  }
  if (b == LOW) {
    if (buttonArmed && (uint32_t)(now - lastButtonChange) >= 30) {
      buttonArmed = false;
      toggle("button");
    }
  } else {
    buttonArmed = true;
  }
}
