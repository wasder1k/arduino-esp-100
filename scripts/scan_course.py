import io, json, os, re, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def load_days():
    days = []
    for n in range(1, 11):
        p = os.path.join(BASE, 'scripts', 'new_course', 'phase-%d.json' % n)
        days += json.load(io.open(p, encoding='utf-8'))
    return days

def check_code(code):
    """Возвращает список подозрений для скетча."""
    issues = []
    if not code:
        return issues
    # баланс скобок (без учёта строк/комментариев — грубо, но полезно)
    stripped = re.sub(r'"(?:\\.|[^"\\])*"', '""', code)
    stripped = re.sub(r"'(?:\\.|[^'\\])*'", "''", stripped)
    stripped = re.sub(r'//.*', '', stripped)
    stripped = re.sub(r'/\*.*?\*/', '', stripped, flags=re.S)
    for op, cl in (('{', '}'), ('(', ')'), ('[', ']')):
        if stripped.count(op) != stripped.count(cl):
            issues.append('unbalanced %s%s: %d/%d' % (op, cl, stripped.count(op), stripped.count(cl)))
    if 'void setup(' not in code and 'void setup ()' not in code:
        issues.append('no setup()')
    if 'void loop(' not in code and 'void loop ()' not in code:
        issues.append('no loop()')
    incs = re.findall(r'#include\s*[<"]([^>"]+)[>"]', code)
    low = code
    # типовые библиотечные вызовы без include
    need = [
        ('DHT ', 'DHT.h'), ('DHT::', 'DHT.h'), ('dht.', 'DHT.h'),
        ('LiquidCrystal_I2C', 'LiquidCrystal_I2C.h'),
        ('MFRC522', 'MFRC522.h'),
        ('LedControl', 'LedControl.h'),
        ('PubSubClient', 'PubSubClient.h'),
        ('JsonDocument', 'ArduinoJson.h'), ('StaticJsonDocument', 'ArduinoJson.h'), ('deserializeJson', 'ArduinoJson.h'),
        ('Adafruit_ST7735', 'Adafruit_ST7735.h'), ('TFT_', 'TFT'),
        ('ESP8266WebServer', 'ESP8266WebServer.h'),
        ('ESP8266WiFi', 'ESP8266WiFi.h'), ('WiFi.begin', 'ESP8266WiFi.h'),
        ('WiFiClientSecure', 'WiFiClientSecure.h'),
        ('ESP8266HTTPClient', 'ESP8266HTTPClient.h'), ('HTTPClient', 'ESP8266HTTPClient.h'),
        ('ArduinoOTA', 'ArduinoOTA.h'),
        ('MDNS', 'ESP8266mDNS.h'),
        ('LittleFS', 'LittleFS.h'),
        ('EEPROM.begin', 'EEPROM.h'),
        ('Ticker', 'Ticker.h'),
        ('Wire.begin', 'Wire.h'), ('Wire.', 'Wire.h'),
        ('SPI.begin', 'SPI.h'), ('SPI.transfer', 'SPI.h'),
        ('Servo', 'Servo.h'),
        ('ElegantOTA', 'ElegantOTA.h'),
        ('ESP.wdtFeed', ''),
    ]
    for needle, inc in need:
        if needle in low and inc and not any(inc.lower() in i.lower() for i in incs):
            # Adafruit_ST7735.h может подключаться через Adafruit_GFX
            issues.append('uses %r without #include %s' % (needle, inc))
    # плейсхолдеры wifi
    for pat in ('"SSID"', '"password"', '"PASSWORD"', 'YOUR_WIFI', 'ТВОЙ_WIFI', 'ТВОЙ_WIFI_SSID'):
        if pat in code:
            issues.append('placeholder ' + pat)
    return issues


if __name__ == '__main__':
    days = load_days()
    total_issues = 0
    inc_counter = {}
    for d in days:
        code = d.get('code') or ''
        for inc in re.findall(r'#include\s*[<"]([^>"]+)[>"]', code):
            inc_counter[inc] = inc_counter.get(inc, 0) + 1
        iss = check_code(code)
        if iss:
            total_issues += len(iss)
            print('d%-3d %-55s | %s' % (d['d'], d['t'][:55], '; '.join(iss)))
    print('\nTOTAL issues:', total_issues)
    print('\nincludes:')
    for k, v in sorted(inc_counter.items(), key=lambda x: -x[1]):
        print('%4d  %s' % (v, k))
