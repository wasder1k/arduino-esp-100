#include <ESP8266WiFi.h>

const char* SSID = "ТВОЙ_WIFI";
const char* PASS = "ТВОЙ_ПАРОЛЬ";

void setup() {
  Serial.begin(115200);
  delay(300);
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASS);

  // ждём сеть с таймаутом, а не вечным while
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 10000) {
    delay(200);
    Serial.print('.');
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println();
    Serial.println("WiFi ок, IP: " + WiFi.localIP().toString());
  } else {
    Serial.println();
    Serial.println("WiFi не подключился — сон всё равно проверим");
  }

  // modem sleep: радио дремлет между маяками роутера
  WiFi.setSleepMode(WIFI_MODEM_SLEEP);
  Serial.print("sleepMode = ");
  Serial.println(WiFi.getSleepMode());
}

void loop() {
  // раз в 5 с печатаем режим: по логу видно, что плата жива
  static uint32_t last = 0;
  if ((uint32_t)(millis() - last) >= 5000) {
    last = millis();
    Serial.printf("uptime %lu s, sleepMode %d, RSSI %d dBm\n",
                  millis() / 1000, WiFi.getSleepMode(), WiFi.RSSI());
  }
}
