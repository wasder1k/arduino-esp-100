# Починка курса: secrets.h → самодостаточный скетч (__has_include + заглушки), + поле libs для каждого этапа.
import io, json, os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEWDIR = os.path.join(BASE, 'scripts', 'new_course')

CORE = {
    'ESP8266WiFi.h', 'ESP8266WiFiMulti.h', 'ESP8266WebServer.h', 'ESP8266HTTPClient.h', 'ESP8266mDNS.h',
    'WiFiClient.h', 'WiFiClientSecure.h', 'WiFiUdp.h', 'ArduinoOTA.h', 'LittleFS.h', 'FS.h', 'Servo.h',
    'EEPROM.h', 'Wire.h', 'SPI.h', 'Arduino.h', 'math.h', 'time.h', 'Ticker.h', 'Hash.h', 'core_esp8266_features.h',
    'secrets.h',
}

# include → что искать/ставить в Arduino IDE → Инструменты → Управление библиотеками
LIBS = {
    'DHT.h': 'DHT sensor library (Adafruit) — при установке попросит Adafruit Unified Sensor (согласись)',
    'LiquidCrystal_I2C.h': 'LiquidCrystal I2C (Frank de Brabander)',
    'MFRC522.h': 'MFRC522 (by GithubCommunity)',
    'LedControl.h': 'LedControl (Eberhard Fahle)',
    'MD_MAX72xx.h': 'MD_MAX72XX (MajicDesigns)',
    'ArduinoJson.h': 'ArduinoJson (Benoit Blanchon) — версия 7.x',
    'PubSubClient.h': "PubSubClient (Nick O'Leary)",
    'Adafruit_GFX.h': 'Adafruit GFX Library',
    'Adafruit_ST7735.h': 'Adafruit ST7735 and ST7789 Library',
    'ElegantOTA.h': 'ElegantOTA (Ayush Sharma)',
    'Adafruit_VL53L0X.h': 'Adafruit VL53L0X',
    'OneWire.h': 'OneWire (Paul Stoffregen)',
    'DallasTemperature.h': 'DallasTemperature (Miles Burton)',
}

SECRETS_BLOCK = '''// ── Wi-Fi: впиши свои данные сюда (или создай файл secrets.h рядом со скетчем) ──
#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID "ТВОЙ_WIFI"
#define WIFI_PASS "ТВОЙ_ПАРОЛЬ"
#endif'''

fixed_secrets = []
fixed_libs = []

for n in range(1, 11):
    p = os.path.join(NEWDIR, 'phase-%d.json' % n)
    days = json.load(io.open(p, encoding='utf-8'))
    for d in days:
        code = d.get('code') or ''
        if code:
            # 1) secrets.h → __has_include-фолбэк (только если ещё нет фолбэка)
            if '#include "secrets.h"' in code and '__has_include' not in code:
                out_lines = []
                for ln in code.split('\n'):
                    if '#include "secrets.h"' in ln:
                        out_lines.append(SECRETS_BLOCK)
                        fixed_secrets.append(d['d'])
                    else:
                        out_lines.append(ln)
                code = '\n'.join(out_lines)
                d['code'] = code

            # 2) libs по include
            incs = re.findall(r'#include\s*[<"]([^>"]+)[>"]', code)
            libs = []
            for inc in incs:
                if inc in LIBS and LIBS[inc] not in libs:
                    libs.append(LIBS[inc])
            d['libs'] = libs
            fixed_libs.append((d['d'], len(libs)))
        else:
            d['libs'] = []
    io.open(p, 'w', encoding='utf-8', newline='\n').write(json.dumps(days, ensure_ascii=False, indent=1))

print('secrets fixed days:', fixed_secrets)
need = [(d, c) for d, c in fixed_libs if c]
print('days with libraries (%d):' % len(need))
for d, c in need:
    print('  d%-3d %d' % (d, c))
print('days without libraries:', [d for d, c in fixed_libs if c == 0])
