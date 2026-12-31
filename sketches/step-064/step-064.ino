#include <ESP8266WiFi.h>
#include <WiFiClientSecure.h>

const char* WIFI_SSID = "ТВОЙ_WIFI";
const char* WIFI_PASS = "ТВОЙ_ПАРОЛЬ";
const char* TG_TOKEN = "123456:ABC"; // вынеси в secrets.h и .gitignore
const char* TG_CHAT = "123456789";
const int TRIG = D5, ECHO = D6;
const int NEAR_CM = 50;
unsigned long lastMeasure = 0, lastSent = 0;
int nearCount = 0;
WiFiClientSecure tls;

long readDistance() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); // ровно 10 мкс, не держим
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000); // максимум 30 мс
  if (us == 0) return 0; // эха нет
  return (long)(us * 0.034 / 2); // см: скорость 0,034 см/мкс
}

void sendTelegram(long cm) {
  if (WiFi.status() != WL_CONNECTED) return;
  tls.setInsecure(); // учебный вариант, в бою — fingerprint сертификата
  if (!tls.connect("api.telegram.org", 443)) { Serial.println("tls fail"); return; }
  char body[128], head[256], line[48];
  // поле text в form-urlencoded: пробелы заменяем на +
  int blen = snprintf(body, sizeof(body), "chat_id=%s&text=Someone+near+%ldcm", TG_CHAT, cm);
  snprintf(head, sizeof(head),
    "POST /bot%s/sendMessage HTTP/1.1\r\nHost: api.telegram.org\r\n"
    "Content-Type: application/x-www-form-urlencoded\r\nContent-Length: %d\r\nConnection: close\r\n\r\n",
    TG_TOKEN, blen);
  tls.print(head);
  tls.print(body);
  unsigned long t0 = millis();
  while (tls.connected() && !tls.available() && millis() - t0 < 8000) delay(10);
  tls.readBytesUntil('\n', line, sizeof(line));
  Serial.printf("TG: %s heap=%u\n", line, ESP.getFreeHeap());
  tls.stop();
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
}

void loop() {
  if (millis() - lastMeasure < 200) return;
  lastMeasure = millis();
  long cm = readDistance();
  if (cm > 3 && cm < NEAR_CM) nearCount++; else nearCount = 0;
  if (nearCount >= 3) {
    nearCount = 0; // три подряд — чтобы не ловить одиночный глюк
    if (lastSent == 0 || millis() - lastSent >= 300000UL) {
      lastSent = millis();
      sendTelegram(cm);
    }
  }
}
