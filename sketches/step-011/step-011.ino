// Этап 11: читаем A0 и переводим raw в вольты на пине и в чипе.
// На NodeMCU перед A0 стоит делитель 220к/100к (1:3,2):
// на пине платы 0..3,2 В, на ножке чипа — 0..1 В.
#include <Arduino.h>
const float PIN_MAX_V = 3.2;
const float STEP_V = PIN_MAX_V / 1023.0;   // ~3,13 мВ на единицу

int readA0() {
  // усредняем 16 замеров: АЦП ESP8266 шумит на 2-10 единиц
  long sum = 0;
  for (int i = 0; i < 16; i++) sum += analogRead(A0);
  return sum / 16;
}

void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.println("raw | V(пин) | V(чип)");
  // можно включить WiFi, чтобы увидеть шум АЦП под нагрузкой:
  // WiFi.mode(WIFI_STA); WiFi.begin("test", "12345678");
}

void loop() {
  int raw = readA0();

  float vpin  = raw * STEP_V;   // напряжение на пине платы, 0..3,2 В
  float vchip = vpin / 3.2;     // то, что реально видит чип, 0..1 В

  Serial.printf("raw=%4d  Vpin=%.2f В  Vchip=%.2f В\n", raw, vpin, vchip);

  if (raw >= 1020) Serial.println("! Предел: проверь, не 3,3 В ли на A0");
  if (raw <= 3)    Serial.println("A0 на нуле: делитель подключён?");

  delay(250);
}
