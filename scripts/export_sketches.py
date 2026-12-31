# Выгружает скетчи этапов в sketches/step-NNN/step-NNN.ino + sketches/README.md
import io, json, os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, 'sketches')
REPO = 'https://github.com/wasder1k/arduino-esp-100'

days = []
for n in range(1, 11):
    days += json.load(io.open(os.path.join(BASE, 'scripts', 'new_course', 'phase-%d.json' % n), encoding='utf-8'))

made = 0
for d in days:
    code = (d.get('code') or '').strip('\n')
    if not code:
        continue
    fn = 'step-%03d' % d['d']
    folder = os.path.join(OUT, fn)
    os.makedirs(folder, exist_ok=True)
    body = code + '\n'
    io.open(os.path.join(folder, fn + '.ino'), 'w', encoding='utf-8', newline='\n').write(body)
    # карточка этапа: название и ссылка на сайт
    io.open(os.path.join(folder, 'info.txt'), 'w', encoding='utf-8', newline='\n').write(
        'Этап %d — %s\nСтраница курса: https://wasder1k.github.io/arduino-esp-100/\n' % (d['d'], d['t']))
    made += 1

readme = '''# Скетчи курса по этапам

Здесь лежат скетчи всех этапов: папка `step-NNN` = этап NNN (то же самое, что в блоке «Код · основа» на сайте).

## Скачать всё сразу
1. На GitHub нажми зелёную кнопку **Code** → **Download ZIP** (прямая ссылка: %(repo)s/archive/refs/heads/main.zip).
2. Распакуй архив: в папке `sketches/` уже готовые папки `step-001`, `step-002`, …
3. Arduino IDE → **Файл → Открыть** → `sketches/step-001/step-001.ino`.

## Скачать один скетч
1. Открой нужную папку на GitHub и нажми на файл `step-NNN.ino` (например: %(repo)s/blob/main/sketches/step-001/step-001.ino).
2. Нажми кнопку **Download raw file** (значок скачивания справа сверху) — браузер сохранит `step-NNN.ino`.
   Либо прямая ссылка: `%(repo)s/raw/main/sketches/step-NNN/step-NNN.ino`.
3. **Важно:** Arduino IDE открывает скетч только из папки с тем же именем. Создай папку `step-NNN` и положи файл туда — или качай сразу ZIP.

## Библиотеки и плата
- Список библиотек для каждого этапа — на странице этапа, блок **«Что установить»**.
- Arduino IDE → **Инструменты → Управление библиотеками** (Ctrl+Shift+I) → поиск по названию → **Установить** → перезапустить IDE.
- Плата: **Инструменты → Плата → ESP8266 → NodeMCU 1.0 (ESP-12E Module)**. Если в списке нет ESP8266 — Инструкции в этапе 3: добавь в **Файл → Настройки → Дополнительные URL плат** строку `http://arduino.esp8266.com/stable/package_esp8266com_index.json` и поставь пакет **esp8266 by ESP8266 Community** в Менеджере плат.
- В скетчах Wi-Fi подключается через заглушки `ТВОЙ_WIFI` / `ТВОЙ_ПАРОЛЬ` — замени их на свои данные (сеть 2,4 ГГц). Токены Telegram и т.п. — тоже замени.
''' % {'repo': REPO}

io.open(os.path.join(OUT, 'README.md'), 'w', encoding='utf-8', newline='\n').write(readme)
print('sketches:', made, 'folders; README.md written')
