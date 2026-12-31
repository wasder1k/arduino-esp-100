#include <ESP8266WiFi.h>

const char* SSID = "твоя_сеть";
const char* PASS = "твой_пароль";

void setup() {
  Serial.begin(115200);
  delay(200);
  Serial.print(F("reset reason: "));
  Serial.println(ESP.getResetReason());

  pinMode(LED_BUILTIN, OUTPUT);
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASS);
}

void loop() {
  // встроенный LED горит, когда сеть есть (активный LOW)
  digitalWrite(LED_BUILTIN, WiFi.status() == WL_CONNECTED ? LOW : HIGH);

  static uint32_t last = 0;
  if ((uint32_t)(millis() - last) >= 10000) {
    last = millis();
    // если up снова начинается с 10 s — плата перезагружалась
    Serial.printf("up=%lu s rssi=%d dBm heap=%u\n",
                  millis() / 1000, WiFi.RSSI(), ESP.getFreeHeap());
  }

  // если сеть отвалилась дольше 15 с — перезапускаем подключение
  static uint32_t tLost = 0;
  if (WiFi.status() != WL_CONNECTED) {
    if (tLost == 0) tLost = millis();
    else if ((uint32_t)(millis() - tLost) >= 15000) {
      tLost = 0;
      WiFi.disconnect();
      WiFi.begin(SSID, PASS);
      Serial.println(F("wifi retry"));
    }
  } else {
    tLost = 0;
  }
}
