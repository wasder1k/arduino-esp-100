// Этап 20: метеостанция — DHT11 (D5) + LCD 16x2 I2C (D1/D2) + CSV в LittleFS.
// Всё неблокирующее: три задачи по millis, delay() нет.
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>
#include <LittleFS.h>

#define DHT_PIN D5
#define DHT_TYPE DHT11
LiquidCrystal_I2C lcd(0x27, 16, 2);
DHT dht(DHT_PIN, DHT_TYPE);

float tF = 0, hF = 0;              // отфильтрованные T и H
bool haveData = false;
uint32_t errCount = 0;
uint32_t lastRead = 0, lastLog = 0, lastStat = 0;

void logLine() {
  File f = LittleFS.open("/log.csv", "a");   // "a" — дописывать
  if (!f) return;
  char buf[64];
  snprintf(buf, sizeof(buf), "%lu,%.1f,%.0f,%lu", millis(), tF, hF, errCount);
  f.println(buf);
  f.close();                                 // иначе хвост потеряется
}

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);                        // SDA=D2, SCL=D1; LCD питать от 3V3!
  lcd.init(); lcd.backlight();
  lcd.print("Meteo start...");
  dht.begin();
  if (!LittleFS.begin()) { LittleFS.format(); LittleFS.begin(); }
  File f = LittleFS.open("/log.csv", "a");
  if (f) { if (f.size() == 0) f.println("ms,t,h,err"); f.close(); }
  delay(1500);                               // DHT11 после старта молчит ~1 с
  Serial.printf("старт, heap=%u\n", ESP.getFreeHeap());
}

void loop() {
  // 1) DHT11 + LCD раз в 2 с: датчик не обновляется чаще
  if ((uint32_t)(millis() - lastRead) >= 2000) {
    lastRead = millis();
    float t = dht.readTemperature(), h = dht.readHumidity();
    if (isnan(t) || isnan(h)) {
      errCount++;                            // последние годные значения не трогаем
    } else {
      if (!haveData) { tF = t; hF = h; haveData = true; }
      else { tF += 0.3 * (t - tF); hF += 0.3 * (h - hF); }  // EMA, alpha=0.3
    }
    char row[24];
    lcd.setCursor(0, 0); lcd.print("                "); lcd.setCursor(0, 0); // стираем строку
    if (haveData) { snprintf(row, sizeof(row), "T=%4.1fC H=%2.0f%%", tF, hF); lcd.print(row); }
    else lcd.print("err=NAN wait");
    lcd.setCursor(0, 1); lcd.print("                "); lcd.setCursor(0, 1);
    snprintf(row, sizeof(row), "e=%lu mem=%luk", errCount, ESP.getFreeHeap() / 1024);
    lcd.print(row);
  }
  // 2) CSV в файл раз в 5 мин (300000 мс) — флеш не изнашиваем
  if ((uint32_t)(millis() - lastLog) >= 300000UL && haveData) {
    lastLog = millis();
    logLine();
  }
  // 3) Сводка в Serial раз в 10 с: следим за heap
  if ((uint32_t)(millis() - lastStat) >= 10000) {
    lastStat = millis();
    Serial.printf("up=%lus T=%.1f H=%.0f err=%lu heap=%u\n",
                  millis() / 1000, tF, hF, errCount, ESP.getFreeHeap());
  }
}
