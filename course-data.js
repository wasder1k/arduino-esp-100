// Курс «Arduino ESP с нуля за 100 дней» — данные курса.
// Файл собран вручную, без внешних зависимостей. Правь спокойно.
window.COURSE_DATA = {
  boards: [
    { id: 'esp32s3', name: 'ESP32-S3', sub: 'Dev Module · USB-C' },
    { id: 'esp8266', name: 'ESP8266', sub: 'NodeMCU · D1 mini' },
    { id: 'nano', name: 'Arduino Nano', sub: 'ATmega328P' },
    { id: 'uno', name: 'Arduino Uno', sub: 'ATmega328P' }
  ],
  sensors: [
    { id: 'potentiometer', name: 'Потенциометр', cat: 'Аналог' },
    { id: 'ldr', name: 'Фоторезистор (LDR)', cat: 'Аналог' },
    { id: 'ky018', name: 'Микрофонный модуль (KY-018 / MAX9814)', cat: 'Аналог' },
    { id: 'mq2', name: 'MQ-2 — дым / горючий газ', cat: 'Газ и воздух' },
    { id: 'mq135', name: 'MQ-135 — качество воздуха', cat: 'Газ и воздух' },
    { id: 'mq7', name: 'MQ-7 — угарный газ CO', cat: 'Газ и воздух' },
    { id: 'soil', name: 'Датчик влажности почвы', cat: 'Аналог' },
    { id: 'water_level', name: 'Датчик уровня воды', cat: 'Аналог' },
    { id: 'flame', name: 'Датчик пламени', cat: 'Аналог' },
    { id: 'hall', name: 'Датчик Холла (A3144)', cat: 'Аналог' },
    { id: 'raindrop', name: 'Датчик дождя', cat: 'Аналог' },
    { id: 'sw420', name: 'Датчик вибрации SW-420', cat: 'Аналог' },
    { id: 'ina219', name: 'INA219 — ток и напряжение', cat: 'Аналог' },
    { id: 'ds18b20', name: 'DS18B20 — температура 1-Wire', cat: 'Климат' },
    { id: 'dht11', name: 'DHT11 — температура/влажность', cat: 'Климат' },
    { id: 'dht22', name: 'DHT22 / AM2302', cat: 'Климат' },
    { id: 'bme280', name: 'BME280 — T/влажность/давление', cat: 'Климат' },
    { id: 'bmp280', name: 'BMP280 — T/давление', cat: 'Климат' },
    { id: 'sht31', name: 'SHT31 — точные T/влажность', cat: 'Климат' },
    { id: 'hc_sr04', name: 'HC-SR04 — ультразвук', cat: 'Расстояние' },
    { id: 'vl53l0x', name: 'VL53L0X — лазерный ToF', cat: 'Расстояние' },
    { id: 'pir', name: 'PIR HC-SR501 — движение', cat: 'Движение' },
    { id: 'ir_obstacle', name: 'IR-датчик препятствия', cat: 'Движение' },
    { id: 'ir_receiver', name: 'ИК-приёмник + пульт', cat: 'Движение' },
    { id: 'mpu6050', name: 'MPU6050 — акселерометр/гироскоп', cat: 'Движение' },
    { id: 'hmc5883', name: 'HMC5883L — компас', cat: 'Движение' },
    { id: 'button', name: 'Кнопки / тумблеры', cat: 'Ввод' },
    { id: 'joystick', name: 'Джойстик', cat: 'Ввод' },
    { id: 'oled', name: 'OLED SSD1306 0.96" I2C', cat: 'Дисплей и свет' },
    { id: 'lcd1602', name: 'LCD1602 + I2C-модуль', cat: 'Дисплей и свет' },
    { id: 'tm1637', name: '7-сегмент TM1637', cat: 'Дисплей и свет' },
    { id: 'ws2812', name: 'WS2812 / NeoPixel', cat: 'Дисплей и свет' },
    { id: 'rgb_led', name: 'RGB-светодиод', cat: 'Дисплей и свет' },
    { id: 'led', name: 'Светодиоды + резисторы', cat: 'Дисплей и свет' },
    { id: 'buzzer', name: 'Зуммер (активный/пассивный)', cat: 'Звук и механика' },
    { id: 'sg90', name: 'Сервопривод SG90', cat: 'Звук и механика' },
    { id: 'stepper', name: 'Шаговый 28BYJ-48 + ULN2003', cat: 'Звук и механика' },
    { id: 'l298n', name: 'L298N + мотор DC', cat: 'Звук и механика' },
    { id: 'relay', name: 'Реле-модуль', cat: 'Звук и механика' },
    { id: 'mosfet', name: 'MOSFET / транзистор', cat: 'Звук и механика' },
    { id: 'sd_card', name: 'SD-карта (SPI)', cat: 'Связь и память' },
    { id: 'rtc', name: 'RTC DS3231', cat: 'Связь и память' },
    { id: 'nrf24', name: 'NRF24L01 — радиомодуль', cat: 'Связь и память' },
    { id: 'hc05', name: 'HC-05/06 — Bluetooth', cat: 'Связь и память' },
    { id: 'battery', name: '18650 + TP4056', cat: 'Питание' },
    { id: 'capacitor', name: 'Конденсаторы 470 мкФ', cat: 'Питание' }
  ],
  phases: []
};

(function () {
  const P = window.COURSE_DATA.phases;
  P.push({
    id: 1, title: 'Тело и среда', note: 'Железо, IDE, первая прошивка, макетка и питание.',
    days: [
      {
        d: 1, t: 'ESP32-S3, ESP8266, Nano и Uno: кто есть кто', min: 15, s: [],
        g: 'Понять, чем твои четыре платы отличаются и какую брать под задачу.',
        th: 'ESP32-S3 — 32-битный двухъядерный чип, WiFi/BLE, 3.3 В логика, много GPIO и ADC. ESP8266 (NodeMCU) — WiFi без BLE, один ядро, тоже 3.3 В. Nano и Uno — ATmega328P, 5 В логика, без WiFi, зато проще и живучее. Для курса базовой платой берём ESP32-S3, а Nano/Uno — как «классический Arduino».',
        st: [
          'Выпиши в тетрадь: чип, логика (3.3/5 В), WiFi/BLE, число GPIO, ADC — для каждой из 4 плат.',
          'Найди на ESP32-S3 кнопки BOOT и RESET, на NodeMCU — RST/FLASH, на Nano — просто USB.',
          'Посмотри маркировку на чипах и сфоткай платы: пригодятся в днях 3–4.'
        ],
        task: 'Скажи себе одной фразой, почему проект с WiFi нельзя делать на Nano без доп. модуля.'
      },
      {
        d: 2, t: 'Как рождается прошивка: скетч → компиляция → загрузка', min: 15, s: [],
        g: 'Понять путь кода до железа, чтобы не пугаться ошибок загрузки.',
        th: 'Скетч — это текст. IDE компилирует его в бинарник, затем через USB-переходник (или встроенный USB у S3) отправляет в flash-память. После сброса плата прыгает в загрузчик и запускает твой код: сначала setup(), потом бесконечный loop().',
        st: [
          'Зарисуй цепочку: .ino → компилятор → .bin → загрузчик → flash → setup/loop.',
          'Выучи три слова, которые встретятся в ошибках: compile, upload, boot.',
          'Запомни: «не загружается» почти всегда = порт, драйвер, кнопка BOOT или кабель.'
        ],
        task: 'Объясни себе, зачем у платы кнопка BOOT и что происходит, если её зажать при подключении.'
      },
      {
        d: 3, t: 'Arduino IDE + ядро ESP32 + плата ESP32-S3', min: 20, s: [],
        g: 'Установить IDE 2.x и настроить ESP32-S3 Dev Module.',
        th: 'Ядро ESP32 ставится через Boards Manager по ссылке-индексу. Для S3 важны настройки: USB CDC On Boot (включить, если у платы нативный USB) и скорость загрузки. Порт определяется после установки драйвера (CH343/CP2102 для USB-мостов).',
        st: [
          'Установи Arduino IDE 2.x, открой File → Preferences → Additional boards manager URLs.',
          'Добавь https://espressif.github.io/arduino-esp32/package_esp32_index.json и поставь ядро esp32.',
          'Выбери плату «ESP32S3 Dev Module», порт, и настрой USB CDC On Boot → Enabled.',
          'Открой пример Blink из меню и нажми Загрузить — должен скомпилироваться без ошибок.'
        ],
        task: 'Добейся сообщения «Hard resetting via RTS pin...» или «Done uploading» — это и есть первая прошивка.',
        min: 20
      },
      {
        d: 4, t: 'Ядро ESP8266 и NodeMCU', min: 20, s: [],
        g: 'Настроить вторую плату из того же IDE.',
        th: 'Ядро ESP8266 ставится отдельной ссылкой-индексом. Плата называется «NodeMCU 1.0 (ESP-12E Module)». У NodeMCU нет отдельного USB-чипа: на большинстве плат стоит CP2102 или CH340 — если порт не виден, ставь драйвер. Назначение пинов: D1=GPIO5, D2=GPIO4, D3=GPIO0, D4=GPIO2 и т.д.',
        st: [
          'Добавь ссылку http://arduino.esp8266.com/stable/package_esp8266com_index.json и поставь ядро esp8266.',
          'Выбери NodeMCU 1.0, порт, загрузи пример Blink.',
          'Сверь распиновку D1..D8 с GPIO — выпиши таблицу себе.',
          'Если порт не найден — установи драйвер CH340/CP2102.'
        ],
        task: 'Заставь мигать встроенный светодиод на NodeMCU (D4/GPIO2).'
      },
      {
        d: 5, t: 'Первая прошивка на ESP32-S3: Serial + Blink', min: 15, s: ['led'],
        g: 'Вывести текст в порт и поморгать светодиодом на D4.',
        th: 'Serial.begin(115200) открывает UART. В S3 с нативным USB вывод идёт в порт USB; на переходах CH343 — в UART. pinMode задаёт направление, digitalWrite включает/выключает. LED_BUILTIN у разных плат разный — надёжнее указать пин явно.',
        comp: 'LED + 220 Ом', w: 'D4>LED+|GND>LED-',
        code: `void setup() {\n  Serial.begin(115200);\n  pinMode(4, OUTPUT);\n  Serial.println("Boot ok");\n}\nvoid loop() {\n  digitalWrite(4, HIGH); delay(500);\n  digitalWrite(4, LOW);  delay(500);\n}`,
        st: [
          'Собери LED + резистор 220 Ом на макетке: D4 → анод, катод → GND.',
          'Прошей скетч, открой монитор порта на 115200 и дождись «Boot ok».',
          'Поменяй 500 на 100 и на 1000 — оцени разницу.'
        ],
        task: 'Добейся, чтобы светодиод мигал, а в порту был виден текст.'
      },
      {
        d: 6, t: 'Повторение на ESP8266 и разница пинов', min: 15, s: ['led'],
        g: 'Тот же скетч на NodeMCU и понимание D-нумерации.',
        th: 'В коде ESP8266 используются номера GPIO (D4 = GPIO2), а не буквы. Алиасы D1..D8 удобны в схемах. Светодиод на плате обычно на GPIO2 (D4) и светит наоборот — активный LOW.',
        comp: 'LED + 220 Ом', w: 'D2>LED+|GND>LED-',
        code: `void setup() {\n  Serial.begin(115200);\n  pinMode(2, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(2, LOW);  delay(400);\n  digitalWrite(2, HIGH); delay(400);\n}`,
        st: [
          'Прошей тот же Blink, но с пином 2 (D4) и активным уровнем LOW.',
          'Проверь, что монитор порта работает на 115200.',
          'Сравни с S3: сколько пинов доступно, какой логический уровень.'
        ],
        task: 'Запиши, почему на ESP8266 светодиод загорается при LOW.'
      },
      {
        d: 7, t: 'Структура скетча: setup, loop, переменные, Serial', min: 15, s: [],
        g: 'Научиться писать код так, чтобы он читался.',
        th: 'setup() выполняется один раз, loop() — вечно. Переменные объявляем с типом (int, float, bool, String). Serial.print/println — главный инструмент отладки. Комментарии // и /* */ — для себя через месяц.',
        code: `int led = 4;\nint pauseMs = 300;\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(led, OUTPUT);\n  Serial.print("LED on pin ");\n  Serial.println(led);\n}\n\nvoid loop() {\n  digitalWrite(led, !digitalRead(led));\n  delay(pauseMs);\n}`,
        st: [
          'Замени числа в коде на переменные и назови их по-человечески.',
          'Добавь Serial.print, чтобы в порту печаталось состояние LED.',
          'Найди и исправь умышленную ошибку: забыт pinMode — что произойдёт?'
        ],
        task: 'Выведи в порт строку вида «LED=1 pause=300» без лишних слов.'
      },
      {
        d: 8, t: 'Питание, 3.3 В и 5 В: что куда можно', min: 20, s: [],
        g: 'Запомнить правила питания, чтобы не сжечь плату.',
        th: 'У ESP все GPIO на 3.3 В и не толерантны к 5 В. Nano/Uno работают на 5 В, их выход 5 В нельзя напрямую в ESP. У ESP32-S3 есть вывод 5V (от USB) и 3V3. Общий GND — обязателен между всеми устройствами. Ток пина ESP — десятки мА, светодиод через 220–470 Ом.',
        st: [
          'Найди на платах пины 3V3, GND, 5V/VIN и подпиши их на бумажке-шпаргалке.',
          'Запомни: 5-вольтовый датчик → делитель/уровневый сдвиг для сигнала в GPIO ESP.',
          'Запиши: GND соединяется всегда, даже если питание раздельное.'
        ],
        task: 'Назови три способа спалить GPIO и три способа этого избежать.'
      },
      {
        d: 9, t: 'Макетка (breadboard) и закон Ома на пальцах', min: 20, s: ['led'],
        g: 'Понять ряды макетки, силу тока и резистор.',
        th: 'На макетке отверстия в одном вертикальном ряду (a–e, f–j) соединены между собой. Длинные ряды по краям — шины питания (+) и земли (−). Закон Ома: I = U/R. Для 3.3 В и светодиода с падением ~2 В: R = (3.3−2)/0.015 ≈ 87 Ом, берём 220 Ом с запасом.',
        comp: 'LED + 220 Ом', w: 'D4>LED+|GND>LED-',
        st: [
          'Воткни резистор 220 Ом между D4 и анодом LED, катод — в минус-шину.',
          'Проверь подключение второй раз перед включением питания.',
          'Посчитай резистор для 5 В и светодиода 2 В при 10 мА.'
        ],
        task: 'Собери схему на макетке так, чтобы при отключении D4 светодиод гас.'
      },
      {
        d: 10, t: 'Итог фазы: мигаем на S3, NodeMCU и Nano', min: 25, s: ['led'],
        g: 'Прошить три разные платы одним и тем же проектом.',
        th: 'Платформа разная, идея одна. У Nano/Uno пины D2..D13 и 5 В логика; у ESP — 3.3 В. Упражнение закрепляет работу с портом, платой и макеткой.',
        comp: 'LED + 220 Ом', w: 'D2>LED+|GND>LED-',
        code: `// Универсальный Blink: меняем только пин\n#define LED_PIN 2\nvoid setup() { pinMode(LED_PIN, OUTPUT); }\nvoid loop() {\n  digitalWrite(LED_PIN, HIGH); delay(500);\n  digitalWrite(LED_PIN, LOW);  delay(500);\n}`,
        st: [
          'Прошей скетч на S3 (пин 4), на NodeMCU (пин 2), на Nano (пин 2).',
          'Сделай в блокноте отметку: плата → порт → пин → результат.',
          'Придумай свою частоту, но не используй delay в holiday — пока рано.'
        ],
        task: 'Все три платы мигают. Ты готов к датчикам.'
      }
    ]
  });
  P.push({
    id: 2, title: 'Логика и сигналы', note: 'Входы, кнопки, PWM, millis, PIR.',
    days: [
      {
        d: 11, t: 'Цифровые входы и выходы: кнопка', min: 20, s: ['button'],
        g: 'Прочитать нажатие кнопки через OUTPUT/INPUT и фиксировать событие.',
        th: 'digitalRead возвращает HIGH/LOW. Кнопку подключаем к пину и GND, при ненажатии пин парится — надо INPUT_PULLUP или внешний резистор.',
        comp: 'Кнопка + 10 кОм', w: 'D2>BTN-1|GND>BTN-2',
        code: `void setup() {\n  pinMode(2, INPUT_PULLUP);\n  Serial.begin(115200);\n}\nvoid loop() {\n  if (digitalRead(2) == LOW) Serial.println("click");\n}`,
        st: [
          'Сверься со схемой: контакт кнопки — D2 и GND.',
          'Запусти кнопку и убедись, что в порту видно «click».',
          'Запиши разницу между 5V-кнопкой и 3.3V-кнопкой.'
        ],
        task: 'Добавь Serial.println только при переходе в новое состояние, не на каждом вызове loop().'
      },
      {
        d: 12, t: 'INPUT_PULLUP и активный LOW', min: 15, s: ['button'],
        g: 'Сделать кнопку с внутренним подтяжкой вместо внешнего резистора.',
        th: 'INPUT_PULLUP поднимает пин до VCC через внутренний резистор ~50 кОм. Отсюда: 0 = нажато. Это стандартный приём, когда нет свободных пинов для внешнего резистора.',
        comp: 'Кнопка', w: 'D2>BTN-1|GND>BTN-2',
        code: `void loop() {\n  if (digitalRead(2) == LOW) {\n    Serial.println("НАЖАТО");\n    delay(250);   // антидребезг\n  }\n}`,
        st: [
          'Убедись, что коллизия INPUT_PULLUP не мешает PWM на другом пине.',
          'Замени delay(250) на millis-проверку — это день 16, пока не нужно.'
        ],
        task: 'Собери короткую схему с кнопкой и LED: кнопка — D2, LED — D4.'
      },
      {
        d: 13, t: 'Дребезг кнопки и debounce', min: 20, s: ['button'],
        g: 'Убрать нестабильное мигание при нажатии.',
        th: 'Контакты кнопки замыкаются не идеально: 10–30 мс шипа. Через millis() добавим минимальное время между событиями.',
        code: `unsigned long lastClick = 0;\nvoid loop() {\n  if (digitalRead(2) == LOW) {\n    if (millis() - lastClick > 50) {\n      Serial.println("click");\n      lastClick = millis();\n    }\n  }\n}`,
        st: [
          'Подключи кнопку, добавь millis-debounce.',
          'Нажми сильно и медленно — в порту должен быть ровно один клик.'
        ],
        task: 'Измени порог с 50 на 200 — оживи wake-up, но не сломай нормальный отклик.'
      },
      {
        d: 14, t: 'PWM: яркость LED плавно', min: 20, s: ['led'],
        g: 'Изменить яркость в диапазоне 0..255.',
        th: 'PWM — широтно-импульсная модуляция. На Nano: analogWrite(пин, 0..255). На ESP32: через ledcAttach / ledcWrite. На ESP8266 analogWrite работает «на удержании». Для ESP32 LED_BUILTIN — как обычно через GPIO.',
        comp: 'LED + 220 Ом', w: 'D4>LED+|GND>LED-',
        code: `#define LED 4\nvoid setup() { pinMode(LED, OUTPUT); }\nvoid loop() {\n  for (int v = 0; v <= 255; v += 5) {\n    analogWrite(LED, v); delay(20);\n  }\n  for (int v = 255; v >= 0; v -= 5) {\n    analogWrite(LED, v); delay(20);\n  }\n}`,
        st: [
          'Прошей fade-in/out на Nano и ESP32-S3.',
          'Зафиксируй минимальное/максимальное значение из порта.'
        ],
        task: 'Плавно смена яркости без пауз — должно быть «дышать» 2–3 секунды.'
      },
      {
        d: 15, t: 'Аналоговый вход: потенциометр', min: 20, s: ['potentiometer'],
        g: 'Прочитать аналоговый сигнал и привести к диапазону.',
        th: 'analogRead: Nano/Uno — 0..1023, ESP32 — 0..4095 (11-bit), ESP8266 — 0..1023. Потенциометр: одна нога — 3.3V, вторая — GND, середина — A0. map() / constrain() / делить — три способа привести к лучшему.',
        comp: 'Потенциометр', w: '3V3>A|GND>B|A0>SIG',
        code: `void setup() { Serial.begin(115200); }\nvoid loop() {\n  int raw = analogRead(A0);\n  int value = map(raw, 0, 4095, 0, 100);\n  Serial.print("raw="); Serial.print(raw);\n  Serial.print(" value="); Serial.println(value);\n  delay(200);\n}`,
        st: [
          'Собери потенциометр на 3V3/GND/A0.',
          'Сравни raw на Nano (0..1023) и S3 (0..4095).',
          'Добавь constrain(), чтобы значение никогда не уходило за 0..100.'
        ],
        task: 'Выводи значение в порт числом 0..100, чтобы можно было читать с телефона.'
      },
      {
        d: 16, t: 'millis() и убиваем delay', min: 20, s: ['led'],
        g: 'Запустить три независимые задачи без delay.',
        th: 'delay() замораживает всё. millis() возвращает миллисекунды с включения и позволяет «пинг-понг». Паттерн: unsigned long t = millis(); if (t - last > interval) { ... }',
        comp: 'LED', w: 'D4>LED+|GND>LED-',
        code: `unsigned long last1 = 0, last2 = 0;\nvoid setup() { pinMode(4, OUTPUT); pinMode(2, OUTPUT); }\nvoid loop() {\n  unsigned long t = millis();\n  if (t - last1 > 500) { last1 = t; digitalWrite(4, !digitalRead(4)); }\n  if (t - last2 > 1000) { last2 = t; digitalWrite(2, !digitalRead(2)); }\n}`,
        st: [
          'Собери две пары LED с разным периодом, без delay.',
          'Добавь Serial.print логов каждые 1000 мс.'
        ],
        task: 'Объясни себе: почему delay() ломает Serial, PWM и чтение датчика одновременно.'
      },
      {
        d: 17, t: 'Массивы, циклы и функции', min: 15, s: [],
        g: 'Написать код с массивами и функциями, который читается.',
        th: 'Массивы ускоряют работу с группой значений. Циклы for/while — способ повторения. Функция — это «важная часть которая делается один раз». Старые советы: помещать digitalWrite и Serial в отдельные функции.',
        code: `void blinkLed(int pin, int ms) {\n  digitalWrite(pin, HIGH); delay(ms);\n  digitalWrite(pin, LOW); delay(ms);\n}\n\nvoid loop() {\n  int pins[] = {2, 4, 8};\n  for (int i = 0; i < 3; i++) blinkLed(pins[i], 200);\n}`,
        st: [
          'Сделай массив pins[] и циклом мигни ими по очереди.',
          'Вынеси в функцию «say(text)» и используй её по крайней мере 3 раза.'
        ],
        task: 'Перепиши скетч без глобальных переменных внутри loop(), только локали.'
      },
      {
        d: 18, t: 'Состояния: конечный автомат', min: 20, s: ['button', 'led'],
        g: 'Создать три режима работы кнопки: режим A/B/C.',
        th: 'state machine: enum State {OFF, SMOKE, ALARM}; при нажатии кнопки меняется состояние, в loop() — поведение по состоянию.',
        comp: 'Кнопка + LED', w: 'D2>BTN-1|GND>BTN-2',
        code: `enum State { OFF, SMOKE, ALARM };\nState state = OFF;\nbool wasPressed = false;\n\nvoid loop() {\n  bool pressed = digitalRead(2) == LOW;\n  if (pressed && !wasPressed) state = (State)((state + 1) % 3);\n  wasPressed = pressed;\n  if (state == SMOKE) digitalWrite(4, HIGH);\n  else digitalWrite(4, LOW);\n}`,
        st: [
          'Выведи текущее состояние в порт.',
          'Добавь индикацию: ON — красный LED, OFF — гаснет.'
        ],
        task: 'Собери схему с одной кнопкой и одним LED, сделай циклическое переключение OFF → SMOKE → ALARM.'
      },
      {
        d: 19, t: 'PIR HC-SR501: дальность и период', min: 20, s: ['pir'],
        g: 'Прочитать сигнал PIR, понять назначение двух потенциометров.',
        th: 'PIR — инфракрасный датчик движения. Питается 5–12 В, выход 3.3 В, без делителя. Head: VCC, OUT, GND. Потенциометры: «delay» — сколько держать HIGH, «sensitivity» — чувствительность. ESP читает D5.',
        comp: 'PIR HC-SR501', w: '5V>VCC|GND>GND|D5>OUT',
        code: `void setup() {\n  pinMode(5, INPUT);\n  Serial.begin(115200);\n}\nvoid loop() {\n  if (digitalRead(5) == HIGH) Serial.println("Движение!");\n}`,
        st: [
          'Подключи PIR к 5V/GND/D5.',
          'Проверь в упор, что он реагирует на руку.',
          'Сними два значения чувствительности/длительности с монитора.'
        ],
        task: 'Сделай лог в Serial (дата/время + «движение»).'
      },
      {
        d: 20, t: 'Проект фазы 2: охранный PIR + зуммер', min: 30, s: ['pir', 'buzzer', 'led'],
        g: 'Собрать простую тревогу: движение → зуммер + LED + лог.',
        th: 'Логика тревоги: PIR HIGH → buzzer ON + LED ON + Serial «тревога», через 1–2 секунды сбрасывается.',
        comp: 'PIR + зуммер', w: '5V>VCC|GND>GND|D5>OUT|D4>BUZZ',
        code: `void setup() {\n  pinMode(5, INPUT);\n  pinMode(4, OUTPUT);\n  Serial.begin(115200);\n}\nvoid loop() {\n  if (digitalRead(5) == HIGH) {\n    tone(4, 880, 200);\n    digitalWrite(2, HIGH);\n    Serial.println("TRAVEL!");\n    delay(1000);\n    digitalWrite(2, LOW);\n  }\n}`,
        st: [
          'Собери PIR + зуммер (D4) + LED (D2).',
          'Запусти тревогу рукой и убедись, что Serial печатает событие.',
          'Добавь порог: зуммер не должен звучать вечно.'
        ],
        task: 'Сделай так, чтобы тревога звучала не больше 1.5 секунды за срабатывание.'
      }
    ]
  });
  P.push({
    id: 3, title: 'Аналоговые и точные датчики', note: 'LDR, DS18B20, DHT, BME280, I2C, фильтры.',
    days: [
      {
        d: 21, t: 'Фоторезистор (LDR): делитель напряжения', min: 20, s: ['ldr'],
        g: 'Прочитать освещённость через делитель и понять порог.',
        th: 'LDR меняет сопротивление от света. Делитель: 3.3V → LDR → A0 → 10к → GND. На ESP32 ADC читает 0..4095, на Nano 0..1023. Чем темнее — тем меньше напряжение на A0 (зависит от схемы).',
        comp: 'LDR + 10 кОм', w: '3V3>VCC|A0>OUT|GND>GND',
        code: `void setup() { Serial.begin(115200); }\nvoid loop() {\n  int v = analogRead(A0);\n  Serial.println(v);\n  delay(300);\n}`,
        st: [
          'Собери делитель LDR + резистор 10к, среднюю точку — на A0.',
          'Посмотри, как меняется число на свету и в темноте.',
          'Подбери порог «ночь» и выведи «DAY/NIGHT».'
        ],
        task: 'Порог должен срабатывать при накрытии рукой и не мигать от легкой тени.'
      },
      {
        d: 22, t: 'Ночник на фоторезисторе с PWM', min: 20, s: ['ldr', 'led'],
        g: 'Связать датчик и PWM: чем темнее — тем ярче светодиод.',
        th: 'Берём analogRead, map() в 0..255 и пишем в PWM-пин. Инвертируем логику: темно — ярко.',
        comp: 'LED + LDR', w: 'D4>LED+|A0>OUT',
        code: `void setup() { pinMode(4, OUTPUT); }\nvoid loop() {\n  int raw = analogRead(A0);\n  int bright = map(raw, 0, 4095, 255, 0);\n  analogWrite(4, constrain(bright, 0, 255));\n}`,
        st: [
          'Собери LDR-делитель и LED на D4 с резистором.',
          'Запусти и проверь: в темноте ярко, на свету тускло.',
          'Добавь гистерезис/сглаживание, чтобы не мигало.'
        ],
        task: 'Ночник включается «плавно» через PWM, а не рывком.'
      },
      {
        d: 23, t: 'DS18B20: цифровая температура по 1-Wire', min: 25, s: ['ds18b20'],
        g: 'Прочитать точную температуру с адресного датчика.',
        th: '1-Wire требует подтяжки 4.7 кОм на DATA. Библиотеки OneWire + DallasTemperature. Адресация позволяет вешать несколько датчиков на один пин.',
        comp: 'DS18B20 + 4.7 кОм', w: '3V3>VCC|D4>DATA|GND>GND',
        code: `#include <OneWire.h>\n#include <DallasTemperature.h>\nOneWire ow(4);\nDallasTemperature ds(&ow);\nvoid setup() { Serial.begin(115200); ds.begin(); }\nvoid loop() {\n  ds.requestTemperatures();\n  Serial.println(ds.getTempCByIndex(0));\n  delay(1000);\n}`,
        st: [
          'Подключи DS18B20: VCC→3V3, GND→GND, DATA→D4 + 4.7к между DATA и 3V3.',
          'Поставь библиотеки OneWire и DallasTemperature.',
          'Проверь: на сенсоре пальца температура растёт.'
        ],
        task: 'Выведи температуру с двумя знаками после запятой.'
      },
      {
        d: 24, t: 'DHT11 / DHT22: температура и влажность', min: 20, s: ['dht11', 'dht22'],
        g: 'Прочитать T и влажность, обработать ошибки.',
        th: 'DHT читается не чаще раза в 2 секунды. DHT11 — грубый (целые градусы, влажность ±5%), DHT22 — точнее. Библиотека DHT sensor library от Adafruit. isnan() — признак сбоя.',
        comp: 'DHT22', w: '3V3>VCC|GND>GND|D4>DATA',
        code: `#include <DHT.h>\nDHT dht(4, DHT22);\nvoid setup() { Serial.begin(115200); dht.begin(); }\nvoid loop() {\n  float t = dht.readTemperature();\n  float h = dht.readHumidity();\n  if (isnan(t) || isnan(h)) { Serial.println("DHT error"); return; }\n  Serial.print(t); Serial.print(" C, "); Serial.println(h);\n  delay(2000);\n}`,
        st: [
          'Подключи DHT22 к D4 (10к подтяжка между DATA и VCC, если нет на модуле).',
          'Установи библиотеки Adafruit DHT + Adafruit Unified Sensor.',
          'Сравни показания с комнатным термометром.'
        ],
        task: 'При сбое чтения DHT должны быть строка «DHT error», а не мусор.'
      },
      {
        d: 25, t: 'I2C: шина SDA/SCL и сканер адресов', min: 20, s: [],
        g: 'Научиться видеть I2C-устройства и их адреса.',
        th: 'I2C — две линии с подтяжкой (обычно на модулях): SDA и SCL. У ESP32 по умолчанию SDA=GPIO8, SCL=GPIO9 (зависит от платы, у S3 обычно 8/9; у NodeMCU — D2/D1; у Nano — A4/A5). Сканер перебирает адреса 0x08..0x77.',
        code: `#include <Wire.h>\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(8, 9); // SDA, SCL\n  for (byte a = 8; a < 127; a++) {\n    Wire.beginTransmission(a);\n    if (Wire.endTransmission() == 0) {\n      Serial.print("Found 0x"); Serial.println(a, HEX);\n    }\n  }\n}`,
        st: [
          'Подключи любой I2C-модуль (OLED не сюда — он с ошибкой адреса, см. день 41).',
          'Прошей сканер и запиши адреса в блокнот.',
          'Проверь: адрес 0x3C — OLED, 0x76/0x77 — BMP/BME280, 0x68 — MPU6050.'
        ],
        task: 'Сканер находит хотя бы одно устройство (или сам сканер — уже успех, если пусто, проверь провода SDA/SCL).'
      },
      {
        d: 26, t: 'BMP280 / BME280: давление и влажность', min: 25, s: ['bmp280', 'bme280'],
        g: 'Прочитать давление, температуру и (для BME) влажность.',
        th: 'BMP280 — T + давление, BME280 — плюс влажность. Адреса 0x76/0x77, выбираются пином SDO. Библиотеки Adafruit BMP280 / BME280.',
        comp: 'BME280', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        code: `#include <Wire.h>\n#include <Adafruit_BME280.h>\nAdafruit_BME280 bme;\nvoid setup() {\n  Serial.begin(115200);\n  if (!bme.begin(0x76)) Serial.println("BME not found");\n}\nvoid loop() {\n  Serial.print("P="); Serial.print(bme.readPressure() / 100.0);\n  Serial.print(" hPa, T="); Serial.println(bme.readTemperature());\n  delay(1000);\n}`,
        st: [
          'Подключи BME280: VCC→3V3, GND→GND, SDA→SDA, SCL→SCL.',
          'Поставь библиотеку Adafruit BME280.',
          'Проверь давление (≈760 мм рт. ст. или 1013 гПа) и температуру.'
        ],
        task: 'Выведи данные в виде «T=24.1 C  P=1013 hPa  H=45 %».'
      },
      {
        d: 27, t: 'Калибровка датчика: два опорных значения', min: 20, s: ['potentiometer'],
        g: 'Понять, почему сырые ADC-значения — не физика.',
        th: 'ADC даёт «число», а не градусы. Калибровка: снимаем min/max или два опорных значения и переводим линейно. Для LDR это «светло/темно», для батареи — известное напряжение.',
        comp: 'Потенциометр', w: '3V3>A|GND>B|A0>SIG',
        code: `int rawMin = 0, rawMax = 4095; // снять на своих опорах\nfloat toPercent(int raw) {\n  return (raw - rawMin) * 100.0 / (rawMax - rawMin);\n}`,
        st: [
          'Покрути потенциометр до упора, сними min и max в порту.',
          'Впиши значения в rawMin/rawMax и проверь, что на выходе 0..100.',
          'Повтори для LDR при свете и в темноте.'
        ],
        task: 'Калибровка: при среднем положении потенциометра — ~50%.'
      },
      {
        d: 28, t: 'Шум датчиков: скользящее среднее и медиана', min: 20, s: ['potentiometer'],
        g: 'Сгладить «дрожащие» значения без потери отзывчивости.',
        th: 'Скользящее среднее хранит последние N значений и усредняет. Медиана отбрасывает выбросы. Держи буфер размером 8–16 — этого хватает для датчиков.',
        code: `const int N = 8;\nint buf[N]; int idx = 0; long sum = 0;\nint smooth(int v) {\n  sum -= buf[idx]; buf[idx] = v; sum += v;\n  idx = (idx + 1) % N;\n  return sum / N;\n}`,
        st: [
          'Подключи потенциометр, выводи raw и smooth рядом.',
          'Покрути — сглаженное должно отставать на 2–3 отсчёта, но быть ровным.'
        ],
        task: 'Нажми на датчик рукой — значение не должно «дёргаться» больше чем на 1–2 единицы.'
      },
      {
        d: 29, t: 'Serial-лог и CSV-таблица', min: 15, s: [],
        g: 'Научиться выводить данные так, чтобы их можно было обработать.',
        th: 'Для логов удобнее CSV: «time,T,H,P». Разделитель — запятая, строки — \n. Потом можно скопировать в Excel/Google Sheets.',
        code: `void loop() {\n  Serial.print(millis()); Serial.print(",");\n  Serial.print(24.5); Serial.print(",");\n  Serial.println(48.0);\n  delay(1000);\n}`,
        st: [
          'Сделай лог из 3 полей: время, температура, влажность.',
          'Скопируй 20 строк из монитора в файл и открой в таблице.'
        ],
        task: 'CSV без лишних пробелов, каждая строка заканчивается переводом строки.'
      },
      {
        d: 30, t: 'Проект фазы 3: умный датчик среды', min: 35, s: ['dht22', 'bme280', 'buzzer', 'oled'],
        g: 'Собрать датчик, который измеряет T/влажность/давление и сигналит при перегреве.',
        th: 'Собираем DHT22 и BME280 на одной шине (DHT — на D4, BME — I2C). Выводим CSV и при T>30 включаем зуммер. Всё без блокирующих delay, кроме паузы чтения.',
        comp: 'BME280 + DHT22', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL|D4>DHT',
        code: `#include <Wire.h>\n#include <Adafruit_BME280.h>\n#include <DHT.h>\nAdafruit_BME280 bme;\nDHT dht(4, DHT22);\nvoid setup() {\n  Serial.begin(115200); dht.begin();\n  if (!bme.begin(0x76)) Serial.println("BME fail");\n}\nvoid loop() {\n  float t = bme.readTemperature();\n  if (isnan(t)) return;\n  if (t > 30) tone(5, 440, 200);\n  Serial.print(millis()); Serial.print(",");\n  Serial.print(t); Serial.print(",");\n  Serial.println(dht.readHumidity());\n  delay(2000);\n}`,
        st: [
          'Собери DHT22 + BME280 на макетке, проверь I2C-сканером адрес 0x76.',
          'Выведи CSV: время, T, влажность, давление.',
          'Добавь зуммер на D5: при T>30 — пик, при T<28 — тишина.'
        ],
        task: 'Проект работает автономно 5 минут и не падает.'
      }
    ]
  });
  P.push({
    id: 4, title: 'Расстояние и движение', note: 'HC-SR04, VL53L0X, серво, мотор, MPU6050, ИК.',
    days: [
      {
        d: 31, t: 'HC-SR04: расстояние ультразвуком', min: 25, s: ['hc_sr04', 'led'],
        g: 'Измерить расстояние до препятствия.',
        th: 'HC-SR04 питается от 5 В: VCC, GND, TRIG, ECHO. ECHO выдаёт 5 В — в GPIO ESP это нельзя, нужен делитель 1к+2к или готовый модуль. pulseIn измеряет длительность импульса; расстояние = duration * 0.034 / 2 (см).',
        comp: 'HC-SR04 + LED', w: '5V>VCC|GND>GND|D5>TRIG|D6>ECHO',
        code: `const int TRIG = 5, ECHO = 6;\nvoid setup() { Serial.begin(115200); pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT); }\nvoid loop() {\n  digitalWrite(TRIG, LOW); delayMicroseconds(2);\n  digitalWrite(TRIG, HIGH); delayMicroseconds(10);\n  digitalWrite(TRIG, LOW);\n  long dur = pulseIn(ECHO, HIGH, 30000);\n  Serial.println(dur * 0.034 / 2);\n  delay(200);\n}`,
        st: [
          'Собери делитель на ECHO (1к + 2к) — ESP не любит 5 В.',
          'Запусти и проверь: рука на 10 см → ~10.',
          'Настройка: если «255» или «0» — проверь TRIG/ECHO.'
        ],
        task: 'Замеряй 3 разных расстояния и сравни с линейкой (погрешность ±1–2 см — норм).'
      },
      {
        d: 32, t: 'Дальномер + порог + сигнал', min: 20, s: ['hc_sr04', 'buzzer', 'led'],
        g: 'Сделать «парктроник»: чем ближе, тем чаще пик.',
        th: 'Берём расстояние, если < 40 см — зуммер с частотой по расстоянию. Если < 10 см — постоянный писк + красный LED.',
        comp: 'HC-SR04 + зуммер', w: '5V>VCC|GND>GND|D5>TRIG|D6>ECHO|D4>BUZZ',
        st: ['Соедини как день 31, добавь зуммер на D4.', 'Проверь зоны: 40–15 см, 15–5 см, <5 см.'],
        task: 'Звук меняется плавно, а не тремя фиксированными нотами.'
      },
      {
        d: 33, t: 'VL53L0X: лазерный ToF по I2C', min: 25, s: ['vl53l0x', 'oled'],
        g: 'Освоить точный лазерный дальномер на коротких дистанциях.',
        th: 'VL53L0X работает до 2 м и не зависит от цвета/звука. Адрес 0x29. Библиотека Adafruit_VL53L0X. Провода: VIN (3.3–5), GND, SDA, SCL.',
        comp: 'VL53L0X', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        code: `#include <Wire.h>\n#include <Adafruit_VL53L0X.h>\nAdafruit_VL53L0X lox = Adafruit_VL53L0X();\nvoid setup() {\n  Serial.begin(115200);\n  if (!lox.begin()) Serial.println("VL53 fail");\n}\nvoid loop() {\n  VL53L0X_RangingMeasurementData_t m;\n  lox.rangingTest(&m, false);\n  if (m.RangeStatus != 4) Serial.println(m.RangeMilliMeter);\n  delay(100);\n}`,
        st: ['Подключи по I2C, запусти и проверь на 10/20/50 см.', 'Сравни с HC-SR04: где какой точнее.'],
        task: 'Запиши в блокнот разницу точности HC-SR04 и VL53L0X.'
      },
      {
        d: 34, t: 'PIR + HC-SR04: детектор прохода', min: 20, s: ['pir', 'hc_sr04'],
        g: 'Комбинация двух датчиков — от «кто-то есть» до «прошёл».',
        th: 'PIR фиксирует движение, HC-SR04 — расстояние. Считаем: расстояние уменьшилось → кто-то приблизился; если за период прошло от >50 см до <20 см — «проход».',
        comp: 'PIR + HC-SR04', w: '5V>VCC|GND>GND|D5>TRIG|D6>ECHO|D7>PIR',
        st: ['Собери оба датчика на 5V.', 'Напиши логику «проход» через изменение дистанции.', 'Проверь с рукой.'],
        task: 'Событие «проход» печатается в порт не чаще раза в 3 секунды.'
      },
      {
        d: 35, t: 'Серво SG90: угол и импульсы', min: 20, s: ['sg90'],
        g: 'Научиться управлять сервой 0..180.',
        th: 'Servo требует 5 В и импульсы 50 Гц. На ESP32 используй библиотеку ESP32Servo, на ESP8266 — Servo. Сигнал — любой GPIO. Ток сервы до ~500 мА — питание отдельно от 3V3 платы.',
        comp: 'SG90', w: '5V>SIG|GND>GND|D5>SIG',
        code: `#include <ESP32Servo.h>\nServo s;\nvoid setup() { s.attach(5); }\nvoid loop() {\n  for (int a = 0; a <= 180; a += 10) { s.write(a); delay(100); }\n}`,
        st: ['Подключи SG90: VCC→5V, GND→GND, SIG→D5.', 'Проверь ход 0..180 и плавность.'],
        task: 'Серва плавно машет 0→90→180 и обратно раз в 2 секунды.'
      },
      {
        d: 36, t: 'Серво-сканер расстояния (парктроник)', min: 25, s: ['sg90', 'hc_sr04'],
        g: 'Сканировать сектор и выводить углы/расстояния.',
        th: 'Серва поворачивается по углу, после небольшай паузы читаем HC-SR04. Сохраняем угол + расстояние для «карты». Вывод — в Serial (D4 — серва, D5/D6 — ультразвук).',
        comp: 'SG90 + HC-SR04', w: '5V>VCC|GND>GND|D4>SIG|D5>TRIG|D6>ECHO',
        st: ['Собери оба датчика.', 'Печатай «angle:distance» через каждые 10°.', 'Проверь, что скан не «ломает» серву (не более 60° за цикл).'],
        task: 'Лог сканирования 0..180 с шагом 15°.'
      },
      {
        d: 37, t: 'Драйвер L298N и мотор DC', min: 25, s: ['l298n'],
        g: 'Управлять мотором: вперёд, назад, скорость.',
        th: 'L298N — драйвер двух моторов. Входы IN1..IN4 и ENA/ENB — PWM-скорость. Питание мотора отдельное (6–12 В), GND обязательно общий. ESP управляет только логикой.',
        comp: 'L298N + мотор', w: 'D5>IN1|D6>IN2|D7>ENA|5V>VCC|GND>GND',
        code: `void setup() { pinMode(5, OUTPUT); pinMode(6, OUTPUT); }\nvoid loop() {\n  digitalWrite(5, HIGH); digitalWrite(6, LOW);\n  analogWrite(7, 200);\n  delay(2000);\n  digitalWrite(5, LOW); digitalWrite(6, HIGH);\n  analogWrite(7, 200);\n  delay(2000);\n}`,
        st: ['Питание мотора — от отдельного источника, GND с ESP.', 'Проверь оба направления и изменение скорости.'],
        task: 'Мотор крутится в обе стороны и скорость управляется PWM.'
      },
      {
        d: 38, t: 'MPU6050: акселерометр и гироскоп', min: 25, s: ['mpu6050'],
        g: 'Прочитать ускорение/наклон, поймать «кто-то тронул».',
        th: 'MPU6050 — I2C (адрес 0x68), 3 оси акселерометра + 3 оси гироскопа. Библиотека Adafruit MPU6050. Акселерометр меряет g (1g ≈ 9.8 м/с²) — можно понять наклон и тряску.',
        comp: 'MPU6050', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        code: `#include <Adafruit_MPU6050.h>\n#include <Adafruit_Sensor.h>\nAdafruit_MPU6050 mpu;\nvoid setup() {\n  Serial.begin(115200);\n  if (!mpu.begin()) Serial.println("MPU fail");\n}\nvoid loop() {\n  sensors_event_t a, g, t;\n  mpu.getEvent(&a, &g, &t);\n  Serial.print(a.acceleration.x); Serial.print(" ");\n  Serial.println(a.acceleration.y);\n  delay(100);\n}`,
        st: ['Подключи по I2C, запусти пример.', 'Держи датчик ровно — по Z должно быть ~9.8.', 'Потряси — значения скачут.'],
        task: 'Срабатывание «tilt» при наклоне больше 30°.'
      },
      {
        d: 39, t: 'ИК-приёмник и пульт: коды NEC', min: 20, s: ['ir_receiver', 'led'],
        g: 'Читать коды кнопок пульта и управлять LED.',
        th: 'IR-приёмник (VS1838B) смотрит на 38 кГц. Библиотека IRremote (ESP32 — IRremoteESP8266 или IRremote 4.x). Принимаем код и переключаем LED.',
        comp: 'IR-приёмник + LED', w: '3V3>VCC|GND>GND|D2>OUT|D4>LED+',
        code: `#include <IRremote.hpp>\nvoid setup() {\n  Serial.begin(115200);\n  IrReceiver.begin(2, DISABLE_LED_FEEDBACK);\n  pinMode(4, OUTPUT);\n}\nvoid loop() {\n  if (IrReceiver.decode()) {\n    Serial.println(IrReceiver.decodedIRData.command, HEX);\n    digitalWrite(4, !digitalRead(4));\n    IrReceiver.resume();\n  }\n}`,
        st: ['Подключи приёмник: VCC→3V3, GND→GND, OUT→D2.', 'Нажми кнопки пульта и запиши коды.', 'Сопоставь пару кнопок с LED.'],
        task: 'Кнопка пульта включает/выключает LED.'
      },
      {
        d: 40, t: 'Проект фазы 4: робот-избегатель', min: 35, s: ['hc_sr04', 'l298n', 'sg90'],
        g: 'Собрать две модели поведения: «объезд» или «сигнализация».',
        th: 'Ультразвук измеряет препятствие → если < 20 см, мотор назад, поворот сервы, меняем направление. Если моторов нет — тревога (зуммер + LED).',
        comp: 'HC-SR04 + L298N', w: '5V>VCC|GND>GND|D5>TRIG|D6>ECHO|D7>IN1|D8>IN2|D9>ENA',
        st: ['Собери схему.', 'Напиши логику: >20 см — вперёд, <20 см — назад + поворот.', 'Прогони 5 минут без падений.'],
        task: 'Робот ни разу не «врезается» в препятствие за 5 минут.'
      }
    ]
  });
  P.push({
    id: 5, title: 'Дисплеи и индикация', note: 'OLED, LCD1602, TM1637, RGB, NeoPixel, зуммер.',
    days: [
      {
        d: 41, t: 'OLED SSD1306: первое изображение', min: 25, s: ['oled'],
        g: 'Заставить OLED показать текст по I2C.',
        th: 'OLED 0.96" на SSD1306: адрес 0x3C (реже 0x3D), питание 3.3 В. Библиотеки Adafruit_SSD1306 + Adafruit_GFX. Размер 128×64 или 128×32.',
        comp: 'OLED SSD1306', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        code: `#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\nAdafruit_SSD1306 oled(128, 64, &Wire, -1);\nvoid setup() {\n  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  oled.clearDisplay(); oled.setTextSize(2);\n  oled.setTextColor(SSD1306_WHITE);\n  oled.setCursor(0, 0); oled.println("HELLO");\n  oled.display();\n}\nvoid loop() {}`,
        st: ['Подключи OLED по I2C, проверь сканером 0x3C.', 'Выведи «HELLO» и убедись, что экран светится.', 'Если белый экран/пусто — проверь адрес и пины SDA/SCL.'],
        task: 'На экране — текст «HELLO» крупно.'
      },
      {
        d: 42, t: 'OLED: координаты, размеры, sprintf', min: 20, s: ['oled', 'dht22'],
        g: 'Выводить переменные с форматированием.',
        th: 'setCursor(x,y), setTextSize, setTextColor. sprintf(buf, "T=%.1f", t) — удобный способ форматирования.',
        comp: 'OLED + DHT22', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        code: `char buf[24];\nsprintf(buf, "T=%.1f C", t);\noled.clearDisplay();\noled.setCursor(0, 0); oled.setTextSize(1); oled.println("DHT22");\noled.setCursor(0, 20); oled.setTextSize(2); oled.println(buf);\noled.display();`,
        st: ['Выведи температуру и влажность в двух строках.', 'Проверь обновление раз в секунду без мигания.'],
        task: 'Экран обновляется плавно, без «мусора» от старых значений.'
      },
      {
        d: 43, t: 'OLED: графика, прогресс-бар', min: 20, s: ['oled'],
        g: 'Нарисовать линии, прямоугольник и бар.',
        th: 'drawLine, drawRect, fillRect, drawCircle, drawTriangle. Можно строить график: хранить массив значений и рисовать столбцы.',
        comp: 'OLED', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        st: ['Нарисуй рамку экрана и бар 0..100%.', 'Построй график из последних 20 значений потенциометра.'],
        task: 'Бар заполняется по значению датчика.'
      },
      {
        d: 44, t: 'OLED: мини-дашборд из трёх значений', min: 25, s: ['oled', 'bme280'],
        g: 'Собрать экран «T / влажность / давление» + иконка состояния.',
        th: 'Три строки, выровненные по колонкам. В правом верхнем углу — цветной/текстовый статус OK/WARN. Для этого нужен BME280.',
        comp: 'OLED + BME280', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        st: ['Выведи T, H, P в три строки.', 'При T>30 покажи «WARN» во второй строке.', 'Проверь читаемость с 30 см.'],
        task: 'Дашборд не мигает и читается без прищура.'
      },
      {
        d: 45, t: 'LCD1602 + I2C-переходник', min: 25, s: ['lcd1602'],
        g: 'Вывести 2 строки текста на символьный LCD.',
        th: 'LCD1602 с I2C-платой: адрес 0x27 (или 0x3F), контраст подстраивается потенциометром на плате. Библиотека LiquidCrystal_I2C (или hd44780).',
        comp: 'LCD1602 + I2C', w: '5V>VCC|GND>GND|SDA>SDA|SCL>SCL',
        code: `#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup() {\n  lcd.init(); lcd.backlight();\n  lcd.setCursor(0, 0); lcd.print("Arduino ESP");\n  lcd.setCursor(0, 1); lcd.print("Day 45");\n}\nvoid loop() {}`,
        st: ['Подключи, запусти, проверь адрес.', 'Если пусто — крути потенциометр контраста.'],
        task: 'Две строки на экране читаются.'
      },
      {
        d: 46, t: '7-сегмент TM1637: часы и счётчик', min: 20, s: ['tm1637'],
        g: 'Выводить цифры/время.',
        th: 'TM1637 — 4-циферный индикатор, 2 провода (CLK/DIO) + питание. Библиотека TM1637Display. display(n), setColon(true).',
        comp: 'TM1637', w: '3V3>VCC|GND>GND|D5>CLK|D6>DIO',
        code: `#include <TM1637Display.h>\nTM1637Display disp(5, 6);\nvoid setup() { disp.setBrightness(5); disp.showNumberDec(1234, true); }\nvoid loop() {}`,
        st: ['Подключи CLK/DIO, запусти.', 'Сделай секундомер, считающий от 0 вверх.'],
        task: 'Счётчик идёт секунда в секунду.'
      },
      {
        d: 47, t: 'RGB-светодиод: три канала PWM', min: 20, s: ['rgb_led'],
        g: 'Смешивать цвета.',
        th: 'RGB — общий катод (минус на GND) или анод (плюс на 3V3). Каждому каналу резистор 220 Ом. analogWrite на 3 пинах, смешение через таблицу.',
        comp: 'RGB LED', w: 'D3>R|D5>G|D6>B|GND>GND',
        code: `void setColor(int r, int g, int b) {\n  analogWrite(3, r); analogWrite(5, g); analogWrite(6, b);\n}\nvoid loop() {\n  setColor(255, 0, 0); delay(500);\n  setColor(0, 255, 0); delay(500);\n  setColor(0, 0, 255); delay(500);\n}`,
        st: ['Подключи 3 канала через резисторы.', 'Прогони R/G/B и смешай жёлтый/фиолетовый.'],
        task: 'Цвета выглядят ожидаемо (если инвертировано — общий анод).'
      },
      {
        d: 48, t: 'WS2812 / NeoPixel: адресная лента', min: 25, s: ['ws2812'],
        g: 'Управлять лентой и ограничивать ток.',
        th: 'WS2812 питается 5 В, данные — с любого GPIO. Библиотека Adafruit_NeoPixel (или FastLED). Ограничивай яркость, чтобы не сжечь БП: 30 светодиодов на полной белой ≈ 1.8 А.',
        comp: 'WS2812', w: '5V>VCC|GND>GND|D4>DIN',
        code: `#include <Adafruit_NeoPixel.h>\nAdafruit_NeoPixel strip(16, 4, NEO_GRB + NEO_KHZ800);\nvoid setup() {\n  strip.begin(); strip.setBrightness(60);\n  for (int i = 0; i < 16; i++) strip.setPixelColor(i, strip.Color(255, 0, 0));\n  strip.show();\n}\nvoid loop() {}`,
        st: ['Подключи ленту к 5V, GND и D4 (DIN).', 'Поставь библиотеку и зажги красным.', 'Проверь бегущую точку.'],
        task: 'Запусти «бегущий огонёк» по ленте.'
      },
      {
        d: 49, t: 'Зуммер: tone, мелодия, разница типов', min: 15, s: ['buzzer'],
        g: 'Понять активный vs пассивный зуммер и сыграть ноту.',
        th: 'Активный пищит от постоянного HIGH, пассивному нужен сигнал (tone). На ESP32 tone доступен через ledc или библиотеку, на ESP8266 — встроенная tone().',
        comp: 'Зуммер', w: 'D5>+|GND>-',
        code: `void loop() {\n  tone(5, 440, 200); delay(300);  // ля\n  tone(5, 554, 200); delay(300);  // до\n  tone(5, 659, 200); delay(300);  // ми\n  delay(1000);\n}`,
        st: ['Проверь зуммер на своей плате.', 'Сыграй три ноты.'],
        task: 'Мелодия из 4–5 нот звучит ровно.'
      },
      {
        d: 50, t: 'Проект фазы 5: OLED-дашборд + световая индикация', min: 35, s: ['oled', 'dht22', 'bme280', 'ws2812'],
        g: 'Собрать настольный метеокомплекс.',
        th: 'OLED показывает T/H/P, лента меняет цвет: зелёный — ок, жёлтый — тепло, красный — жара/ошибка. DHT22 — на D4, BME — I2C, лента — на D6.',
        comp: 'OLED + BME280', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        st: ['Собери три устройства на макетке.', 'Выведи три значения и окрась ленту по температуре.', 'Проверь, что всё работает 10 минут без сбоев.'],
        task: 'Проект выдерживает 10 минут и красиво светится.'
      }
    ]
  });
  P.push({
    id: 6, title: 'Питание и энергия', note: 'Напряжения, батарея, deep sleep, watchdog.',
    days: [
      {
        d: 51, t: 'Питание ESP32-S3 и ESP8266: что к чему', min: 20, s: ['capacitor'],
        g: 'Отличить 3.3V, 5V, VIN и BTN.',
        th: 'ESP32-S3: 5V обычно через USB, напряжение регулируется на 3.3V для 3V3-rail. Peak current с WiFi — до 600 мА, без WiFi ~70 мА. Добавь 470 мкФ электролит на 5V и 100 нФ на 3V3 для тихой подачи.',
        st: ['Найди на плате 3V3, 5V, VIN, GND и подпиши.', 'Выпиши допустимые конфигурации источника питания: USB 500 мА, VIN напрямую, БП.'],
        task: 'Подпиши схему питания на своей плате.'
      },
      {
        d: 52, t: '18650 + TP4056: зарядка и питание', min: 20, s: ['battery'],
        g: 'Подключить батарею к плате через TP4056.',
        th: 'TP4056 — модуль заряда с защитой (BMS). Литий стоит в 1-cell ёмкости, выдаёт 4.2 В. Через VIN ESP8266 или через 3V3-rail с током до 500 мА.',
        comp: '18650 + TP4056', w: '5V>VIN|GND>GND',
        st: ['Собрать схему: батарея → TP4056 → VIN.', 'Проверь рукой, не греется ли TP4056 при заряде.', 'Измерь напряжение на VIN мультиметром.'],
        task: 'Батарея питает плату стабильно 3 часа.'
      },
      {
        d: 53, t: 'Измерение напряжения батареи (делитель)', min: 20, s: ['battery'],
        g: 'Понять, сколько остаётся заряда.',
        th: 'Полное напряжение 4.2 В, пустое 3.3 В. Делитель 10к/10к → A0: напряжение на входе вдвое ниже. На ESP32 ADC измеряем 0..4095.',
        comp: 'Делитель 10к/10к', w: 'A0>DIV|GND>GND|VIN>DIV+',
        code: `void setup() { Serial.begin(115200); }\nvoid loop() {\n  int raw = analogRead(A0);\n  float v = raw * (3.3 / 4095.0) * 2.0;\n  Serial.print("Battery: "); Serial.println(v);\n  delay(1000);\n}`,
        st: ['Собери делитель на A0.', 'Сравни показания с мультиметром на разных уровнях заряда.'],
        task: 'Питание показывает изменение уровня (1.0 В минимум на 1 ячейке).'
      },
      {
        d: 54, t: 'Deep sleep на ESP32-S3', min: 25, s: [],
        g: 'Уснуть на таймере, проснуться и выполнить код.',
        th: 'esp_sleep_enable_timer_wakeup(us) загружает таймер, затем esp_deep_sleep_start(). После засыпания RESET — setup() запускается заново, сохраняй состояние через RTC.',
        code: `#include <esp_sleep.h>\nvoid setup() {\n  Serial.begin(115200);\n  Serial.println("wake");\n  esp_sleep_enable_timer_wakeup(10LL * 1000 * 1000);\n  esp_deep_sleep_start();\n}\nvoid loop() {}`,
        st: ['Прошей тест засыпания на 10 мс/10 с.', 'Убедись, что после пробуждения — setup().'],
        task: 'Плата просыпается по таймеру и печатает строку.'
      },
      {
        d: 55, t: 'Deep sleep на ESP8266', min: 20, s: [],
        g: 'Уснуть по таймеру на NodeMCU (D0 — RST в спящем режиме).',
        th: 'ESP8266 sleep: ESP.deepSleep(us). В спящем не выводится Serial. Аппаратный RTC хранит время паузы. Выход — через пин GPIO0 (зажат 10 мс) или таймер.',
        code: `void setup() {\n  Serial.begin(115200);\n  Serial.println("wake");\n  ESP.deepSleep(10LL * 1000 * 1000);\n}\nvoid loop() {}`,
        st: ['Прошей и убедись, что плата засыпает через 10 с.', 'Подключи LED/пасхалку на GPIO0 для калибровки wake.'],
        task: 'Плата просыпается и повторяет setup() каждые 10 с.'
      },
      {
        d: 56, t: 'Watchdog и стабильность loop()', min: 20, s: [],
        g: 'Предотвратить «зависания» и понимать причины.',
        th: 'Watchdog — таймер, который сбрасывает плату, если loop() застрял больше N секунд. esp_task_wdt доступен на ESP32.',
        code: `void setup() {\n  esp_task_wdt_init(10, true);\n  esp_task_wdt_add(NULL);\n}\nvoid loop() {\n  esp_task_wdt_reset();\n  delay(1000);\n}`,
        st: ['Добавь watchdog в свой скетч.', 'Подвесь программу умышленно (while(1) {}) и проверь сброс.'],
        task: 'При застревании loop() плата сбрасывается.'
      },
      {
        d: 57, t: 'Brownout: просадки питания', min: 20, s: ['capacitor'],
        g: 'Понять, почему плата «зависает/перезагружается».',
        th: 'Brownout — напряжение проседает ниже порога, плата перезапускается. Решение: конденсатор 470 мкФ на 5V, короткий толстый провод, питание через 5V отдельно, а не от 3V3.',
        comp: 'Конденсатор 470 мкФ', w: '5V>+|GND>-',
        st: ['Подключи конденсатор 470 мкФ между 5V и GND у питания.', 'Проверь brownout-error в логе (restart без отладочного вывода).'],
        task: 'Плата больше не перезапускается при активном WiFi.'
      },
      {
        d: 58, t: 'Измерение энергопотребления', min: 20, s: ['capacitor'],
        g: 'Понять реальное потребление и цель оптимизации.',
        th: 'USB-тестер с миллиамперметром показывает средний ток. ESP32: до 600 мА в пике WiFi, ~70 мА простаивание. Nano: ~20 мА + ~15 мА на каждом ярком LED.',
        st: ['Подключи плату через USB-тестер, запиши ток в WiFi-ожидании и в полном цикле.', 'Выпиши три способа снизить потребление: sleep, WiFi off, убавить яркость.'],
        task: 'Заведи себе таблицу «паттерн / ток / режим».'
      },
      {
        d: 59, t: 'Оптимизация: сон, WiFi off, частота', min: 25, s: [],
        g: 'Сократить энергопотребление в 3–5 раз.',
        th: 'Перед сном выключаем WiFi и Bluetooth. CPU частота — lower.esp_sleep_enable_timer_wakeup + esp_deep_sleep_start() — минимум.',
        code: `void setup() {\n  WiFi.mode(WIFI_OFF);\n  esp_sleep_enable_timer_wakeup(60LL * 1000000);\n  esp_deep_sleep_start();\n}\nvoid loop() {}`,
        st: ['Сделай цыклы: 50 мс активно → sleep 60 с.', 'Измерь ток в обоих режимах.'],
        task: 'В сне потребление падает в 3–5 раз.'
      },
      {
        d: 60, t: 'Проект фазы 6: батарейный датчик температуры', min: 30, s: ['battery', 'ds18b20'],
        g: 'Собрать самозапитующийся датчик на батарее с deep sleep.',
        th: 'DS18B20 → ADC-лог через 1-Wire → Serial → сон. Если мало питание — 123 секунды между чтениями.',
        comp: 'DS18B20 + батарея', w: '3V3>VCC|GND>GND|D4>DATA',
        st: ['Собери DS18B20 и схему питания.', 'Реализуй: проснуться → прочитать → вывести → сон.', 'Прогони 1 час и убедись, что батарея не треснула.'],
        task: 'Проект работает 1 час, покачивав ритм по часам.'
      }
    ]
  });
  P.push({
    id: 7, title: 'WiFi, сервер и MQTT', note: 'Сеть, HTTP-сервер, JSON, MQTT, время.',
    days: [
      {
        d: 61, t: 'WiFi Station на ESP32-S3', min: 25, s: [],
        g: 'Подключиться к роутеру и показать статус.',
        th: 'WiFi.begin(ssid, pass). Ждём WL_CONNECTED с таймаутом. Выводим IP и RSSI. Не храни пароль в репозитории — вынеси в отдельный файл secrets.h.',
        code: `#include <WiFi.h>\nvoid setup() {\n  Serial.begin(115200);\n  WiFi.begin("SSID", "PASS");\n  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }\n  Serial.println(WiFi.localIP());\n}\nvoid loop() {}`,
        st: ['Впиши свой SSID и пароль (в отдельный файл secrets.h).', 'Покажи в порту IP-адрес.', 'Проверь RSSI (сила сигнала).'],
        task: 'Плата подключается к WiFi и печатает IP.'
      },
      {
        d: 62, t: 'WiFi на ESP8266 и переподключение', min: 20, s: [],
        g: 'Сделать устойчивое переподключение.',
        th: 'ESP8266WiFi — тот же API. Не блокируй: если связи нет, делай что-то полезное и пробуй снова через millis().',
        code: `unsigned long lastTry = 0;\nvoid loop() {\n  if (WiFi.status() != WL_CONNECTED && millis() - lastTry > 5000) {\n    lastTry = millis();\n    WiFi.disconnect(); WiFi.begin("SSID", "PASS");\n  }\n}`,
        st: ['Прошей на NodeMCU и выключи роутер на 30 секунд.', 'Убедись, что после включения соединение возвращается.'],
        task: 'Переподключение без перезагрузки платы.'
      },
      {
        d: 63, t: 'HTTP-сервер на ESP32: WebServer', min: 30, s: ['dht22'],
        g: 'Отдать страницу и JSON в браузер.',
        th: 'WebServer server(80). Регистрируем «/» и «/api/data» с JSON. Запрос с браузера в той же WiFi-сети: http://<IP>/api/data.',
        comp: 'DHT22', w: '3V3>VCC|GND>GND|D4>DATA',
        code: `#include <WiFi.h>\n#include <WebServer.h>\nWebServer server(80);\nvoid setup() {\n  Serial.begin(115200); WiFi.begin("SSID", "PASS");\n  while (WiFi.status() != WL_CONNECTED) delay(300);\n  server.on("/api/data", [](){\n    server.send(200, "application/json", "{\\"t\\":24.5,\\"h\\":48}");\n  });\n  server.begin();\n  Serial.println(WiFi.localIP());\n}\nvoid loop() { server.handleClient(); }`,
        st: ['Запусти сервер, открой /api/data в браузере.', 'Добавь DHT22 и отдавай реальные значения.'],
        task: 'В браузере виден JSON с температурой с датчика.'
      },
      {
        d: 64, t: 'HTTP-сервер на ESP8266', min: 25, s: ['dht22'],
        g: 'Тот же веб-сервер на NodeMCU.',
        th: 'ESP8266WebServer — почти тот же API, библиотека ESP8266WiFi + ESP8266WebServer.',
        comp: 'DHT22', w: '3V3>VCC|GND>GND|D4>DATA',
        code: `#include <ESP8266WiFi.h>\n#include <ESP8266WebServer.h>\nESP8266WebServer server(80);\nvoid setup() {\n  Serial.begin(115200); WiFi.begin("SSID", "PASS");\n  while (WiFi.status() != WL_CONNECTED) delay(300);\n  server.on("/", [](){ server.send(200, "text/html", "<h1>NodeMCU ok</h1>"); });\n  server.begin();\n  Serial.println(WiFi.localIP());\n}\nvoid loop() { server.handleClient(); }`,
        st: ['Собери и открой страницу по IP.', 'Добавь один JSON-маршрут.'],
        task: 'Страница на ESP8266 открывается с телефона в той же сети.'
      },
      {
        d: 65, t: 'HTTP-клиент: сходить в интернет за данными', min: 25, s: [],
        g: 'Сделать GET-запрос и разобрать ответ.',
        th: 'HTTPClient (ESP32) / ESP8266HTTPClient — простой клиент. Бери публичный API без ключей, например http://api.open-notify.org/iss-now.json (ISS position) или локальный сервер.',
        code: `#include <WiFi.h>\n#include <HTTPClient.h>\nvoid setup() {\n  Serial.begin(115200); WiFi.begin("SSID", "PASS");\n  while (WiFi.status() != WL_CONNECTED) delay(300);\n  HTTPClient http;\n  http.begin("http://api.open-notify.org/iss-now.json");\n  int code = http.GET();\n  Serial.println(code);\n  Serial.println(http.getString());\n  http.end();\n}\nvoid loop() {}`,
        st: ['Сделай запрос, выведи код и первые 200 символов.', 'Если сервер недоступен — обработай ошибку.'],
        task: 'Плата получает ответ 200 и печатает JSON.'
      },
      {
        d: 66, t: 'ArduinoJson: собрать и разобрать JSON', min: 20, s: [],
        g: 'Научиться работать с JSON без боли.',
        th: 'Библиотека ArduinoJson (BenBenoit Blanchon). StaticJsonDocument (или JsonDocument в v7). deserializeJson / serializeJson.',
        code: `#include <ArduinoJson.h>\nvoid setup() {\n  Serial.begin(115200);\n  JsonDocument doc;\n  doc["t"] = 24.5; doc["h"] = 48;\n  serializeJson(doc, Serial);\n  Serial.println();\n  auto err = deserializeJson(doc, "{\\"t\\":21,\\"h\\":60}");\n  Serial.println((float)doc["t"]);\n}\nvoid loop() {}`,
        st: ['Собери JSON из двух датчиков и распарси его обратно.', 'Проверь обработку кривой строки.'],
        task: 'Кривой JSON не роняет плату.'
      },
      {
        d: 67, t: 'MQTT: публикация в топик', min: 30, s: [],
        g: 'Отправить данные на MQTT-брокер.',
        th: 'MQTT — лёгкий протокол для IoT. Брокер (например, публичный test.mosquitto.org или локальный Mosquitto). PubSubClient: setServer, connect, publish.',
        code: `#include <WiFi.h>\n#include <PubSubClient.h>\nWiFiClient net; PubSubClient mqtt(net);\nvoid setup() {\n  Serial.begin(115200); WiFi.begin("SSID", "PASS");\n  while (WiFi.status() != WL_CONNECTED) delay(300);\n  mqtt.setServer("broker.hivemq.com", 1883);\n  mqtt.connect("esp32-demo");\n  mqtt.publish("myhome/temp", "24.5");\n}\nvoid loop() { mqtt.loop(); }`,
        st: ['Подключись к брокеру, опубликуй сообщение.', 'Проверь в веб-клиенте (например, hivemq.com/mqtt-js или MQTT Explorer).'],
        task: 'Сообщение дошло до брокера.'
      },
      {
        d: 68, t: 'MQTT: подписка и управление', min: 25, s: ['led'],
        g: 'Принимать команды из топика и управлять LED.',
        th: 'mqtt.subscribe(topic); mqtt.setCallback(...). В callback разбираем payload и включаем/выключаем LED.',
        comp: 'LED', w: 'D4>LED+|GND>LED-',
        st: ['Опубликуй «1» в топик — LED загорается.', 'Опубликуй «0» — гаснет.'],
        task: 'Управление LED из MQTT-клиента работает в обе стороны.'
      },
      {
        d: 69, t: 'Время по NTP и часы на OLED', min: 25, s: ['oled'],
        g: 'Получить время из сети и показать его.',
        th: 'configTime(gmtOffset, daylight, "pool.ntp.org"). Для Екатеринбурга (UTC+5) — 5*3600. Затем getLocalTime(&tm) и вывод.',
        comp: 'OLED SSD1306', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        code: `void setup() {\n  Serial.begin(115200); WiFi.begin("SSID","PASS");\n  configTime(5 * 3600, 0, "pool.ntp.org");\n}\nvoid loop() {\n  struct tm t; if (getLocalTime(&t)) {\n    Serial.printf("%02d:%02d:%02d\\n", t.tm_hour, t.tm_min, t.tm_sec);\n  }\n  delay(1000);\n}`,
        st: ['Получи время в Serial, затем выведи на OLED.', 'Проверь, что время совпадает с реальным.'],
        task: 'Часы на экране тикают каждую секунду.'
      },
      {
        d: 70, t: 'Проект фазы 7: веб-дашборд датчиков', min: 35, s: ['dht22', 'oled', 'bme280'],
        g: 'Страница с автообновлением + OLED-дубль.',
        th: 'ESP32: WebServer отдаёт HTML с fetch(/api/data) каждые 2 с. Страница — встроенная строка (PROGMEM). Показывает T/H/P и время.',
        comp: 'DHT22 + OLED', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        st: ['Собери DHT22 + BME280 + OLED.', 'Сделай маршрут /api/data и страницу с fetch.', 'Открой с ПК и телефона; убедись, что данные обновляются.'],
        task: 'Дашборд открывается с телефона и обновляет цифры без перезагрузки.'
      }
    ]
  });
  P.push({
    id: 8, title: 'Исполнительные механизмы', note: 'Серво по сети, шаговый, реле, MOSFET, BLE, пульт, меню.',
    days: [
      {
        d: 71, t: 'Серво по запросу из сети', min: 25, s: ['sg90'],
        g: 'Крутить серву углом из веб-формы или MQTT.',
        th: 'WebServer: /servo?angle=90 → int a = server.arg("angle").toInt(); s.write(a). Обязательно ограничь 0..180.',
        comp: 'SG90', w: '5V>VCC|GND>GND|D5>SIG',
        st: ['Сделай маршрут /servo с параметром angle.', 'Проверь 0, 90, 180 из браузера.'],
        task: 'Серва поворачивается на указанный угол и не дёргается.'
      },
      {
        d: 72, t: 'Шаговый 28BYJ-48 + ULN2003', min: 25, s: ['stepper'],
        g: 'Крутить шаговик последовательностью фаз.',
        th: '28BYJ-48 — 4 фазы, редуктор ~64 шага/оборот (2048 полушагов). Драйвер ULN2003, библиотека Stepper (встроенная) или AccelStepper.',
        comp: '28BYJ-48 + ULN2003', w: '5V>VCC|GND>GND|D4>IN1|D5>IN2|D6>IN3|D7>IN4',
        code: `#include <Stepper.h>\nStepper st(2048, 4, 6, 5, 7);\nvoid setup() { st.setSpeed(10); }\nvoid loop() { st.step(2048); delay(1000); }`,
        st: ['Подключи IN1..IN4 к D4..D7 (порядок важен).', 'Проверь один оборот по часовой и против.'],
        task: 'Вал делает ровно один оборот за команду.'
      },
      {
        d: 73, t: 'Реле-модуль: управление нагрузкой', min: 20, s: ['relay'],
        g: 'Включать/выключать нагрузку реле.',
        th: 'Модуль реле: VCC, GND, IN. Нагрузка (220 В) подключается через NO/COM. Железное правило: с 220 В работаешь только с обесточенной сетью, лучше — с безопасной низковольтной нагрузкой (12 В лампа/вентилятор).',
        comp: 'Реле-модуль', w: '5V>VCC|GND>GND|D5>IN',
        st: ['Сначала — 12 В лампа/насос (безопасно), проверь щелчок реле.', 'Если есть масса — только выключенное питание и одобрение взрослого.'],
        task: 'Реле щёлкает по команде из Serial, нагрузка включается.'
      },
      {
        d: 74, t: 'MOSFET/транзистор: мощная нагрузка', min: 25, s: ['mosfet'],
        g: 'Управлять вентилятором/мотором 12 В через MOSFET.',
        th: 'N-канальный MOSFET с логическим уровнем (IRLZ44N), резистор 10к gate-pull-down, диод Шоттки параллельно индуктивной нагрузке. Для 5 В логики Nano — мосфет с порогом ≤ 2 В или драйвер.',
        comp: 'MOSFET + нагрузка', w: 'D5>GATE|GND>GATE-PD',
        st: ['Собери: нагрузка на 12 В, MOSFET, диод, резистор.', 'Управляй ШИМ и проверь плавную регулировку.'],
        task: 'Вентилятор крутится с регулируемой скоростью.'
      },
      {
        d: 75, t: 'Вентилятор по температуре с гистерезисом', min: 20, s: ['ds18b20', 'mosfet'],
        g: 'Включение при 30°, выключение при 27°.',
        th: 'Гистерезис: два порога, чтобы не «дребезжать» на границе. Реализуй через bool fanOn и два if.',
        comp: 'DS18B20 + MOSFET', w: 'D4>DATA|D5>GATE',
        st: ['Прочитай T, включи при >30, выключи при <27.', 'Нагрей датчик рукой или зажми.'],
        task: 'Вентилятор не мигает, когда температура на пороге.'
      },
      {
        d: 76, t: 'Звуковая сигнализация по событию', min: 20, s: ['buzzer', 'pir'],
        g: 'Связать датчик и звук: событие → мелодия.',
        th: 'Функция playAlarm() с массивом частот и длительностей; вызывается по событию датчика. Не блокируй на долго — 1–2 с.',
        comp: 'PIR + зуммер', w: '5V>VCC|GND>GND|D5>OUT|D4>BUZZ',
        st: ['Сделай мелодию из массива нот.', 'Вызови её по PIR.', 'Проверь, что звук не заедает.'],
        task: 'Тревога звучит по событию и сама выключается.'
      },
      {
        d: 77, t: 'Bluetooth BLE на ESP32-S3', min: 30, s: [],
        g: 'Вывести уведомление/принять команду по BLE.',
        th: 'BLE UART — самый быстрый способ: класс BleSerial / NimBLE. Приложение (nRF Connect) видит сервис и умеет писать в характеристику. Приём команд через callback.',
        code: `#include <NimBLEDevice.h>\nvoid setup() {\n  NimBLEDevice::init("ESP32-S3");\n  auto srv = NimBLEDevice::createServer();\n  auto chr = srv->createService("1234")->createCharacteristic("5678", NIMBLE_PROPERTY::WRITE);\n  chr->setCallbacks(...);\n}\nvoid loop() {}`,
        st: ['Подними BLE-сервер, проверь сообщения в nRF Connect.', 'Отправь «1» — зажги LED.'],
        task: 'Команда по BLE включает LED.'
      },
      {
        d: 78, t: 'ИК-пульт как дистанционное управление светом', min: 25, s: ['ir_receiver', 'ws2812'],
        g: 'Пультом менять цвет и яркость ленты.',
        th: 'IRremote: декодируешь команду, мапишь её на цвет/яркость. Лента WS2812 на D4, приёмник на D2.',
        comp: 'IR-приёмник', w: '3V3>VCC|GND>GND|D2>OUT',
        st: ['Запиши 4 кода кнопок пульта.', 'Назначь их: вкл/выкл, яркость+, яркость-, цвет.'],
        task: 'Пульт управляет лентой без перезагрузок.'
      },
      {
        d: 79, t: 'Меню на трёх кнопках и OLED', min: 30, s: ['oled', 'button'],
        g: 'Сделать простое меню с навигацией.',
        th: 'Три кнопки: ВВЕРХ, ВНИЗ, ОК (INPUT_PULLUP). Меню = массив пунктов + index. На OLED рисуем пункты и стрелку «>». Выбор открывает экран/действие.',
        comp: 'OLED + 3 кнопки', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        st: ['Собери 3 кнопки на D2, D3, D4.', 'Сделай меню из 4 пунктов: «Температура», «Свет», «Зуммер», «О системе».', 'Навигация работает без пропусков.'],
        task: 'Меню переключается и реагирует на ОК.'
      },
      {
        d: 80, t: 'Проект фазы 8: умная лампа', min: 35, s: ['ws2812', 'ir_receiver', 'button', 'buzzer'],
        g: 'Собрать управляемую лампу: пульт, кнопка, мод «тревога».',
        th: 'Свет меняет режимы: выкл → белый → тёплый → красный → синий. Управление — пульт и кнопка. Зуммер пикает при переключении.',
        comp: 'WS2812 + IR', w: '5V>VCC|GND>GND|D4>DIN|D2>IR',
        st: ['Собери ленту и приёмник.', 'Сделай 5 режимов и циклы переключения.', 'Проверь 15 минут работы.'],
        task: 'Лампа управляется пультом и кнопкой, режимы не сбиваются.'
      }
    ]
  });
  P.push({
    id: 9, title: 'Сложные системы', note: 'Газ, почва, вода, ток, SD-лог, тревоги, Telegram.',
    days: [
      {
        d: 81, t: 'MQ-2: дым и горючий газ', min: 25, s: ['mq2'],
        g: 'Прочитать газовый датчик и понять прогрев.',
        th: 'MQ-2 питается 5 В, требует прогрева 1–5 минут (240 ч «обжига» для точности). Выход AO — аналог, DO — порог. Приблизительные ppm считать по кривой из даташита — не путай с точным прибором.',
        comp: 'MQ-2', w: '5V>VCC|GND>GND|A0>OUT',
        code: `void setup() { Serial.begin(115200); }\nvoid loop() {\n  int raw = analogRead(A0);\n  Serial.println(raw);\n  delay(500);\n}`,
        st: ['Подключи MQ-2: VCC→5V, GND→GND, AO→A0.', 'Запиши показания на чистом воздухе.', 'Подыши рядом или поднеси зажигалку без огня — значение уйдёт.'],
        task: 'Записан порог «тревога» = базовое значение + 30%.'
      },
      {
        d: 82, t: 'MQ-135: качество воздуха и грубая оценка', min: 20, s: ['mq135'],
        g: 'Понять, как работает датчик и что он может.',
        th: 'MQ-135 реагирует на CO2-эквивалент, пары, дым — но не выдаёт точный CO2 без калибровки. Для реальных ppm нужна калибровка по двум точкам и температура/влажность.',
        comp: 'MQ-135', w: '5V>VCC|GND>GND|A0>OUT',
        st: ['Прогрей 3–5 минут, снимай базовое значение.', 'Выведи «воздух: OK/PLOHO» по порогу.', 'Запиши в блокнот: не использовать как газоанализатор.'],
        task: 'Датчик реагирует на дыхание/спиртовую салфетку, порог срабатывает.'
      },
      {
        d: 83, t: 'Датчик влажности почвы', min: 20, s: ['soil'],
        g: 'Полить по расписанию, а не по времени.',
        th: 'Датчик — два электрода. Постоянное питание быстро окисляет электроды — питай через GPIO по требованию или реле. ADC читает 0..4095 (сухо — низкое, мокро — высокое, зависит от модуля).',
        comp: 'Датчик почвы', w: '3V3>VCC|GND>GND|A0>OUT',
        st: ['Замерь в сухой земле и в воде.', 'Сохрани пороги «сухо/мокро».', 'Выведи статус «ПОЛИТЬ» в Serial.'],
        task: 'Порог полива не срабатывает на влажной земле.'
      },
      {
        d: 84, t: 'Датчик уровня воды', min: 20, s: ['water_level'],
        g: 'Сделать сигнализацию переполнения.',
        th: 'Тот же принцип, что у почвы: дорожки, проводимость. Важно: держать дорожки не под напряжением постоянно (коррозия), герметизировать контакты.',
        comp: 'Датчик уровня воды', w: '3V3>VCC|GND>GND|A0>OUT',
        st: ['Проверь в стакане: сухо/мокро.', 'Добавь зуммер при переполнении.', 'Проверь, что провода не касаются друг друга.'],
        task: 'При достижении метки зуммер включается, при снижении — выключается.'
      },
      {
        d: 85, t: 'INA219: ток, напряжение и мощность', min: 25, s: ['ina219'],
        g: 'Измерить потребление своей схемы.',
        th: 'INA219 — I2C, шунт 0.1 Ом, адрес 0x40. Подключается в разрыв плюса нагрузки. Библиотека Adafruit_INA219: getBusVoltage_V(), getCurrent_mA(), getPower_mW().',
        comp: 'INA219', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        code: `#include <Adafruit_INA219.h>\nAdafruit_INA219 ina;\nvoid setup() { Serial.begin(115200); ina.begin(); }\nvoid loop() {\n  Serial.print(ina.getBusVoltage_V()); Serial.print(" V, ");\n  Serial.println(ina.getCurrent_mA());\n  delay(500);\n}`,
        st: ['Включи INA219 в разрыв +5V к нагрузке.', 'Сравни с USB-тестером.', 'Посчитай мощность.'],
        task: 'Цифры INA219 совпадают с USB-тестером в пределах 10%.'
      },
      {
        d: 86, t: 'SD-карта: логирование CSV', min: 30, s: ['sd_card', 'rtc'],
        g: 'Записывать данные на карту с метками времени.',
        th: 'SD-модуль (3.3 В, делители уровня) — SPI. CS — D10 (ESP32-S3: GPIO10), MOSI — D11, MISO — D12, SCK — D13. Формат файла: YYYY-MM-DD,HH:MM:SS,value. RTC DS3231 по I2C даёт время без сети.',
        comp: 'SD-карта (SPI)', w: '3V3>VCC|GND>GND|D10>CS|D11>MOSI|D12>MISO|D13>SCK',
        code: `#include <SD.h>\nFile f;\nvoid setup() {\n  Serial.begin(115200);\n  if (!SD.begin(10)) Serial.println("SD fail");\n  f = SD.open("log.csv", FILE_APPEND);\n  f.println("time,value"); f.close();\n}\nvoid loop() {}`,
        st: ['Вставь карту, отформатированную в FAT32.', 'Запиши строки с датчика.', 'Проверь файл на ПК.'],
        task: 'Файл log.csv открывается на ПК и содержит реальные значения.'
      },
      {
        d: 87, t: 'Логика тревог: гистерезис и приоритеты', min: 25, s: [],
        g: 'Собрать систему, которая не «кричит» зря.',
        th: 'Тревога = событие + задержка подтверждения (2–3 замера подряд) + приоритет (газ > дым > температура). Гистерезис на сброс. Все события — в лог.',
        code: `if (gas > gasHigh) alarm = true;\nif (gas < gasLow)  alarm = false;\n// gasHigh > gasLow — это гистерезис`,
        st: ['Сделай состояние «ALARM» с таймером подтверждения.', 'Логируй переходы в Serial.', 'Проверь, что одно срабатывание не спамит.'],
        task: 'Тревога включается после 3 подряд превышений и сбрасывается по низкому порогу.'
      },
      {
        d: 88, t: 'Уведомления в Telegram через Bot API', min: 30, s: [],
        g: 'Отправить сообщение себе в чат при тревоге.',
        th: 'BotFather → токен → getUpdates → chat_id. Отправка: HTTPS POST на api.telegram.org/bot<TOKEN>/sendMessage с полем chat_id и text. Токен храни в secrets.h, не в git. Уважай таймауты и не спамь.',
        code: `WiFiClientSecure client;\nclient.setInsecure();\nHTTPClient https;\nhttps.begin(client, "https://api.telegram.org/bot<TOKEN>/sendMessage?chat_id=<ID>&text=ALARM");\nhttps.GET();\nhttps.end();`,
        st: ['Создай бота, получи chat_id, отправь тест.', 'Подключи отправку к тревоге из дня 87.', 'Добавь ограничение: не чаще 1 сообщения в 30 секунд.'],
        task: 'Сообщение «ALARM» приходит в Telegram при превышении порога.'
      },
      {
        d: 89, t: 'Сборка панели: всё вместе на макетке', min: 30, s: ['oled', 'bme280', 'button'],
        g: 'Аккуратная компоновка и порядок проводов.',
        th: 'Правило: power-шины — по краям, сигналы — ближе к плате. Подпиши провода. Раздели питание: 3.3 В — датчикам, 5 В — реле/серво/ленте. Проверь, что I2C-устройства не конфликтуют по адресам.',
        comp: 'Панель: OLED + BME280 + кнопка', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        st: ['Собери компоновку на макетке/паяльной плате.', 'Проверь сканером I2C все адреса.', 'Подпиши кабели и сними фото.'],
        task: 'Схема выглядит так, что через неделю ты поймёшь её без объяснений.'
      },
      {
        d: 90, t: 'Проект фазы 9: система мониторинга', min: 40, s: ['mq2', 'dht22', 'oled', 'buzzer', 'ws2812'],
        g: 'Мини-система: газ, температура, влажность → тревога и свет.',
        th: 'MQ-2 + DHT22 + OLED + зуммер + лента. Логика: тревога по газу (приоритет) и по температуре (второй). Зелёный/жёлтый/красный свет. Лог в Serial и на SD по желанию.',
        comp: 'MQ-2 + DHT22 + OLED', w: '5V>VCC|GND>GND|A0>GAS|D4>DHT',
        st: ['Собери всё на одной макетке.', 'Реализуй приоритеты тревог и цвета ленты.', 'Прогони 20 минут, зафиксируй ложные срабатывания.'],
        task: 'Система работает 20 минут без ложных тревог и без перезагрузок.'
      }
    ]
  });
  P.push({
    id: 10, title: 'Финиш: прошивки и инженерия', note: 'Отладка, OTA, NVS, структура проекта, финальная аттестация.',
    days: [
      {
        d: 91, t: 'Отладка: boot loop, brownout, «порт не найден»', min: 30, s: [],
        g: 'Получить систематический список причин и проверок.',
        th: 'Boot loop — перезагрузка по кругу: обычно питание, переполнение стека, ошибка в setup. «Порт не найден» — драйвер/кабель/BOOT. Читай монитор на 115200, смотри последнюю строку. Для S3 включи USB CDC On Boot.',
        st: ['Составь чеклист: кабель, порт, драйвер, плата, скорость, BOOT.', 'Намеренно вызови ошибку (несуществующий пин) и прочитай текст.', 'Найди в логе причину последнего падения своего проекта.'],
        task: 'У тебя есть личная шпаргалка «почему не шьётся» из 5 пунктов.'
      },
      {
        d: 92, t: 'Стабильность: без delay, с watchdog и реконнектом', min: 30, s: [],
        g: 'Переписать скетч так, чтобы он не зависал.',
        th: 'Запрет delay в loop (кроме коротких), millis-таймеры, watchdog, переподключение WiFi, повтор I2C при ошибке. Всё это — рецепт «работает сутками».',
        st: ['Найди в своём проекте все delay > 50 мс и замени на millis.', 'Добавь watchdog и реконнект WiFi.', 'Запусти на 30 минут и проверь, что uptime растёт.'],
        task: 'Проект живёт 30 минут без перезагрузок.'
      },
      {
        d: 93, t: 'OTA на ESP32: обновление по WiFi', min: 30, s: [],
        g: 'Прошить плату без кабеля.',
        th: 'ArduinoOTA.begin() + ArduinoOTA.handle() в loop. В IDE плата видна как сетевой порт. Пароль обязателен. При обновлении не отключай питание.',
        code: `#include <ArduinoOTA.h>\nvoid setup() {\n  WiFi.begin("SSID", "PASS");\n  while (WiFi.status() != WL_CONNECTED) delay(300);\n  ArduinoOTA.setPassword("secret");\n  ArduinoOTA.begin();\n}\nvoid loop() { ArduinoOTA.handle(); }`,
        st: ['Подними OTA и выбери сетевой порт в IDE.', 'Обнови прошивку по воздуху.', 'Проверь, что после OTA плата работает.'],
        task: 'Прошивка заливается по WiFi.'
      },
      {
        d: 94, t: 'OTA на ESP8266 и откат', min: 25, s: [],
        g: 'Понять разницу и научиться откатываться.',
        th: 'ESP8266: ArduinoOTA или библиотека ElegantOTA (веб-страница для прошивки). Важно: держи в запасе рабочую версию и знай, как прошить через USB, если OTA сломался.',
        st: ['Добавь ElegantOTA (или ArduinoOTA) на NodeMCU.', 'Залей новую версию, потом откатись на старую.'],
        task: 'Ты можешь вернуть рабочую прошивку с USB за 2 минуты.'
      },
      {
        d: 95, t: 'NVS / Preferences: хранить настройки в flash', min: 25, s: [],
        g: 'Сохранить WiFi и калибровки так, чтобы переживали перезагрузку.',
        th: 'ESP32: Preferences (begin("app", false), putString, getString). ESP8266: EEPROM или LittleFS. Не пиши в flash слишком часто — она изнашивается.',
        code: `#include <Preferences.h>\nPreferences prefs;\nvoid setup() {\n  prefs.begin("app", false);\n  prefs.putInt("led", 4);\n  Serial.println(prefs.getInt("led", 2));\n  prefs.end();\n}`,
        st: ['Сохрани калибровку датчика и прочитай её после перезагрузки.', 'Сделай сброс настроек по удержанию кнопки 5 секунд.'],
        task: 'После перезагрузки настройки на месте.'
      },
      {
        d: 96, t: 'Структура проекта: модули и секреты', min: 25, s: [],
        g: 'Разбить большой скетч на файлы.',
        th: 'Главный .ino + модули (.h/.cpp) для датчика, сети, логики. Секреты — в secrets.h, который в .gitignore. Константы пинов — в config.h.',
        st: ['Вынеси WiFi и токены в secrets.h.', 'Сделай модуль sensor.h/.cpp с функцией read().', 'Проверь сборку.'],
        task: 'Скетч собирается, секретов в git нет.'
      },
      {
        d: 97, t: 'GitHub и версии прошивок', min: 25, s: [],
        g: 'Завести репозиторий проекта и понять git.',
        th: 'git init → .gitignore (secrets.h, build/) → commit → push. README: что за проект, как собрать, какие библиотеки, фото схемы. Версии — коммитами, релизы — тегами.',
        st: ['Создай репозиторий, сделай первый коммит.', 'Напиши README по шаблону: цель, схема, библиотеки, сборка, результат.', 'Проверь, что .gitignore исключает секреты.'],
        task: 'Репозиторий с осмысленным README.'
      },
      {
        d: 98, t: 'Финальный проект: ТЗ, схема, код', min: 40, s: ['dht22', 'oled', 'ws2812', 'button'],
        g: 'Выбрать один из трёх и довести до прошивки.',
        th: 'Варианты: (а) система мониторинга с OTA и веб-дашбордом; (б) умный термостат с реле/MOSFET и гистерезисом; (в) умная лампа/розетка с пультом, WiFi и MQTT. Сначала ТЗ: входы, выходы, питание, сценарии, критерии успеха. Потом схема, потом код.',
        comp: 'DHT22 + OLED + кнопка', w: '3V3>VCC|GND>GND|SDA>SDA|SCL>SCL',
        st: ['Напиши ТЗ на 5–7 пунктов.', 'Нарисуй схему подключения.', 'Разбей код на модули и напиши основу.'],
        task: 'ТЗ и схема готовы, прошивка собирается.'
      },
      {
        d: 99, t: 'Тест 24 часа и исправление ошибок', min: 35, s: [],
        g: 'Проверить надёжность в реальных условиях.',
        th: 'Оставь проект на сутки, пиши лог раз в минуту (uptime, ошибки, температура). Найди все сбои и исправь. Это и есть инженерная зрелость.',
        st: ['Запусти лог на сутки.', 'По утру прочитай лог и выпиши все исключения.', 'Исправь и повтори 1 час для проверки.'],
        task: 'За сутки — 0 перезагрузок.'
      },
      {
        d: 100, t: 'Аттестация: «уверенно прошивки»', min: 40, s: [],
        g: 'Проверить себя по чеклисту и сдать курс.',
        th: 'Ты прошёл: железо, IDE, GPIO, PWM, ADC, датчики, I2C, SPI, дисплеи, питание, сон, WiFi, HTTP, JSON, MQTT, OTA, Git. Аттестация — собрать по памяти схему, прошить без подсказок, объяснить каждую строку и защитить проект.',
        st: [
          'Собери и прошей свой проект без подсказок.',
          'Пройди чеклист: S3 прошит; 8266 прошит; Nano/Uno прошит; WiFi; MQTT; OTA; датчик; дисплей; сон.',
          'Запиши видео или фото результата и добавь в README.',
          'Напиши одним абзацем, что умеешь сейчас — это твоя визитка.'
        ],
        task: 'Курс пройден. Теперь ты сам пишешь прошивки и понимаешь Iron-логику.'
      }
    ]
  });
})();
