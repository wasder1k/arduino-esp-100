// Реальные фото плат и модулей + координаты пинов для кружков.
// Координаты — в пикселях исходного фото (x, y), кружки рисуются SVG-оверлеем.
// Если pins пустой — фото показывается без кружков (разметка ещё не сделана).
window.COURSE_PHOTOS = {
  board: {
    esp8266: {
      top: { src: 'assets/img/nodemcu-top.jpg', w: 425, h: 425, pins: {} },
      bottom: { src: 'assets/img/nodemcu-bottom.jpg', w: 212, h: 425, pins: {} }
    }
  },
  modules: {
    dht11: { src: 'assets/img/dht11.jpg', w: 1100, h: 1100, pins: {} },
    rc522: { src: 'assets/img/rc522.jpg', w: 1063, h: 1063, pins: {} },
    touch_ttp223: { src: 'assets/img/ttp223.jpg', w: 554, h: 554, pins: {} },
    relay: { src: 'assets/img/relay.jpg', w: 800, h: 800, pins: {} },
    max7219: { src: 'assets/img/max7219.jpg', w: 970, h: 755, pins: {} },
    matrix8x8: { src: 'assets/img/matrix8x8.jpg', w: 425, h: 425, pins: {} },
    sg90: { src: 'assets/img/sg90.jpg', w: 424, h: 425, pins: {} },
    ir_obstacle: { src: 'assets/img/ir_obstacle.jpg', w: 425, h: 425, pins: {} },
    seg7_3641as: { src: 'assets/img/seg7_3641as.jpg', w: 554, h: 443, pins: {} },
    lcd1602: { src: 'assets/img/lcd1602.jpg', w: 425, h: 425, pins: {} },
    led: { src: 'assets/img/led.jpg', w: 425, h: 422, pins: {} },
    resistor: { src: 'assets/img/resistor.jpg', w: 425, h: 421, pins: {} },
    capacitor: { src: 'assets/img/capacitor.jpg', w: 425, h: 425, pins: {} },
    inmp441: { src: 'assets/img/inmp441.jpg', w: 399, h: 399, pins: {} },
    tft18: { src: 'assets/img/tft18.jpg', w: 554, h: 554, pins: {} }
  },
  credits: [
    { what: 'ESP8266 NodeMCU LoLin V3 (сверху/снизу)', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'ESP32-S3 (сверху/снизу)', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'LCD 16×2 + I2C', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'Матрица 8×8 (голая)', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'SG90 серва', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'LM393 IR датчик препятствия', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: '3641AS 7-сегмент', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'Светодиоды, резисторы, конденсаторы, макетка', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'TTP223 датчик касания', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'INMP441 микрофон', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'TFT 1.8" SPI 128×160', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'Arduino Nano', author: 'фото пользователя', license: 'личное использование', source: '' },
    { what: 'DHT11 модуль', author: 'фото из открытых источников (Яндекс.Маркет)', license: 'личное использование', source: 'https://market.yandex.ru/' },
    { what: 'RFID-RC522', author: 'iarduino.ru', license: 'личное использование', source: 'https://iarduino.ru/shop/Expansion-payments/rfid-modul-rc522.html' },
    { what: 'Реле JQC-3FF-S-Z (модуль HW-482)', author: 'ampermarket.kz', license: 'личное использование', source: 'https://ampermarket.kz/relay/1-kanalnyj-modul-rele-jqc-3ff-s-z-s-krepezhnymi-otverstiyami/' },
    { what: 'Матрица 8×8 + MAX7219', author: 'duino.ru', license: 'личное использование', source: 'https://duino.ru/MAX7219-Arduino-matrica-8x8.html/' }
  ]
};
