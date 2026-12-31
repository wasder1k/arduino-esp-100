#include <ESP8266WiFi.h>
#include <PubSubClient.h>

const char* WIFI_SSID = "ТВОЙ_WIFI";
const char* WIFI_PASS = "ТВОЙ_ПАРОЛЬ";
const char* BROKER = "test.mosquitto.org";

WiFiClient net;
PubSubClient mqtt(net);
unsigned long lastTry = 0;
unsigned long lastPub = 0;

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  mqtt.setServer(BROKER, 1883);
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) return; // ждём сеть без блокировки loop
  if (!mqtt.connected()) {
    if (lastTry == 0 || millis() - lastTry >= 5000) {
      lastTry = millis();
      char cid[32];
      // уникальный clientId: две платы не выкинут друг друга
      snprintf(cid, sizeof(cid), "esp8266-%08X", ESP.getChipId());
      // LWT: брокер сам напишет offline, если плата пропадёт
      if (!mqtt.connect(cid, "myhome/esp8266/status", 0, true, "offline")) {
        Serial.println("MQTT connect fail");
      } else {
        mqtt.publish("myhome/esp8266/status", "online", true);
        Serial.println("MQTT connected");
      }
    }
    return;
  }
  mqtt.loop(); // обслуживаем keepalive и входящие пакеты
  if (millis() - lastPub >= 5000) {
    lastPub = millis();
    char payload[32];
    snprintf(payload, sizeof(payload), "uptime=%lu", millis() / 1000);
    mqtt.publish("myhome/esp8266/uptime", payload, true);
  }
}
