#include <ESP8266WiFi.h>

const char* SSID = "МойWiFi";
const char* PASS = "пароль";
const uint8_t LED = D6;           // горит — сети нет, погас — подключились

uint32_t lastTry = 0;
uint32_t waitMs = 5000;           // 5 → 10 → 20 → 40 → 60 с
uint16_t attempts = 0;
bool wasUp = false;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  WiFi.mode(WIFI_STA);
  WiFi.persistent(false);         // не пишем SSID в flash на каждый begin()
  WiFi.setAutoReconnect(true);
  WiFi.begin(SSID, PASS);
  lastTry = millis();
}

void loop() {
  uint32_t now = millis();
  bool up = (WiFi.status() == WL_CONNECTED);

  if (up) {
    if (!wasUp) {
      Serial.print(F("WiFi OK, IP "));
      Serial.println(WiFi.localIP());
      attempts = 0;
      waitMs = 5000;
      wasUp = true;
    }
    digitalWrite(LED, LOW);       // индикатор погас
  } else {
    if (wasUp) { wasUp = false; lastTry = now; }
    digitalWrite(LED, HIGH);
    if (now - lastTry >= waitMs) {
      lastTry = now;
      attempts++;
      Serial.printf("попытка %u, пауза %lu с\n", attempts, (unsigned long)waitMs / 1000);
      WiFi.disconnect();
      WiFi.begin(SSID, PASS);
      waitMs = (waitMs >= 30000) ? 60000 : waitMs * 2;
      if (attempts >= 10) {
        Serial.println(F("10 попыток — перезагрузка"));
        delay(50);
        ESP.restart();
      }
    }
  }
  // здесь могли бы идти датчики: сеть никогда не блокирует loop
  delay(50);
}
