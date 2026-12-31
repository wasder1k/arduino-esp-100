#include <ESP8266WiFi.h>

// Замени на свою сеть (ESP8266 видит только 2,4 ГГц)
const char* SSID = "твоя_сеть";
const char* PASS = "твой_пароль";

void printMem(const char* where) {
  Serial.print(where);
  Serial.print(": heap=");
  Serial.print(ESP.getFreeHeap());
  Serial.println(" B");
}

void setup() {
  Serial.begin(115200);
  delay(300); // даём монитору порта открыться
  Serial.println();
  Serial.printf("chip id: %08X\n", ESP.getChipId());
  Serial.printf("flash: %u KB\n", ESP.getFlashChipRealSize() / 1024);
  printMem("до WiFi");

  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASS);
  // ждём сеть максимум 10 с, чтобы setup не висел вечно
  uint32_t start = millis();
  while (WiFi.status() != WL_CONNECTED && (uint32_t)(millis() - start) < 10000) {
    delay(200);
  }
  printMem("после WiFi");
  Serial.print("IP: ");
  Serial.println(WiFi.status() == WL_CONNECTED ? WiFi.localIP().toString() : "нет");
}

void loop() {
  // раз в 5 с печатаем heap: так видно утечки
  static uint32_t last = 0;
  if ((uint32_t)(millis() - last) >= 5000) {
    last = millis();
    printMem("loop");
  }
}
