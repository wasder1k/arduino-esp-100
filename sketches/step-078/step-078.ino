#include <LittleFS.h>
#include <ArduinoJson.h>

const uint8_t TOUCH = D7;             // TTP223: HIGH при касании
struct Config {
  uint8_t period;                     // секунд между замерами
  uint8_t tmax;                       // порог тревоги, °C
} cfg = { 10, 35 };
const uint8_t PERIODS[] = { 5, 10, 30 };

bool loadConfig() {
  File f = LittleFS.open("/config.json", "r");
  if (!f) return false;
  JsonDocument d;                     // ArduinoJson v7
  DeserializationError err = deserializeJson(d, f);
  f.close();
  if (err) return false;              // битый JSON → останутся дефолты
  int p = d["period"] | 10;
  int t = d["tmax"] | 35;
  if (p < 5 || p > 300) return false; // диапазоны проверяем сами
  if (t < 0 || t > 60) return false;
  cfg.period = p;
  cfg.tmax = t;
  return true;
}

bool saveConfig() {
  File f = LittleFS.open("/config.tmp", "w");
  if (!f) return false;
  JsonDocument d;
  d["period"] = cfg.period;
  d["tmax"] = cfg.tmax;
  bool ok = serializeJson(d, f) > 0;
  f.close();
  if (!ok) return false;
  LittleFS.remove("/config.json");    // rename поверх не всегда работает
  return LittleFS.rename("/config.tmp", "/config.json");
}

void setup() {
  Serial.begin(115200);
  pinMode(TOUCH, INPUT);
  if (!LittleFS.begin()) {
    Serial.println(F("FS не смонтирована — форматирую"));
    LittleFS.format();
    LittleFS.begin();
  }
  bool fromFile = loadConfig();
  Serial.printf("config %s: period=%u tmax=%u\n",
                fromFile ? "из файла" : "дефолт", cfg.period, cfg.tmax);
}

bool lastTouch = false;
uint32_t lastTouchMs = 0;

void loop() {
  bool nowTouch = digitalRead(TOUCH);
  if (nowTouch && !lastTouch && millis() - lastTouchMs > 300) {
    lastTouchMs = millis();
    uint8_t i = 0;
    while (i < 2 && PERIODS[i] != cfg.period) i++;
    cfg.period = PERIODS[(i + 1) % 3];   // 5 → 10 → 30 → 5
    bool saved = saveConfig();
    Serial.printf("касание: period=%u saved=%d\n", cfg.period, saved);
  }
  lastTouch = nowTouch;
  yield();
}
