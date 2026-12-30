// Реальные фото плат и модулей + координаты пинов для кружков.
// Координаты — в пикселях исходного фото (x, y), кружки рисуются SVG-оверлеем.
// Если pins пустой — фото показывается без кружков (разметка ещё не сделана).
window.COURSE_PHOTOS = {
  board: {
    esp8266: {
      top: { src: 'assets/img/nodemcu-top.jpg', w: 1100, h: 644, pins: {} },
      bottom: null
    }
  },
  modules: {
    dht11: { src: 'assets/img/dht11.jpg', w: 1100, h: 1100, pins: {} },
    rc522: { src: 'assets/img/rc522.jpg', w: 1063, h: 1063, pins: {} },
    touch_ttp223: { src: 'assets/img/ttp223.jpg', w: 400, h: 400, pins: {} },
    relay: { src: 'assets/img/relay.jpg', w: 800, h: 800, pins: {} },
    max7219: { src: 'assets/img/max7219.jpg', w: 970, h: 755, pins: {} }
  },
  credits: [
    { what: 'ESP8266 NodeMCU (вид сверху)', author: 'iotdunia.com', license: 'открытый веб, личное использование', source: 'https://iotdunia.com/' },
    { what: 'DHT11 модуль', author: 'фото из открытых источников (Яндекс.Маркет)', license: 'личное использование', source: 'https://market.yandex.ru/' },
    { what: 'RFID-RC522', author: 'iarduino.ru', license: 'личное использование', source: 'https://iarduino.ru/shop/Expansion-payments/rfid-modul-rc522.html' },
    { what: 'TTP223 датчик касания', author: 'фото из открытых источников (Яндекс.Маркет)', license: 'личное использование', source: 'https://market.yandex.ru/' },
    { what: 'Реле JQC-3FF-S-Z (модуль HW-482)', author: 'ampermarket.kz', license: 'личное использование', source: 'https://ampermarket.kz/relay/1-kanalnyj-modul-rele-jqc-3ff-s-z-s-krepezhnymi-otverstiyami/' },
    { what: 'Матрица 8×8 + MAX7219', author: 'duino.ru', license: 'личное использование', source: 'https://duino.ru/MAX7219-Arduino-matrica-8x8.html/' }
  ]
};
