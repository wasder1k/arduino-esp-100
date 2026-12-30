// Реальные фото плат и модулей + координаты пинов для кружков.
// Координаты — в пикселях исходного фото (x, y), кружки рисуются SVG-оверлеем.
// Пока фото не загружены (запись = null), сайт показывает векторные рисунки.
window.COURSE_PHOTOS = {
  board: {
    esp8266: {
      // Пример записи:
      // { src: 'assets/img/nodemcu-top.jpg', w: 1200, h: 800, r: 30,
      //   pins: { A0: [x, y], GND: [x, y], ... } }
      top: null,
      bottom: null
    }
  },
  modules: {
    // dht22: { src: 'assets/img/dht22.jpg', w: 1200, h: 800, r: 30,
    //          pins: { VCC: [x, y], DATA: [x, y], GND: [x, y] } }
  },
  credits: [
    // { what: 'NodeMCU ESP8266, вид сверху', author: 'Автор', license: 'CC BY-SA 4.0',
    //   source: 'https://commons.wikimedia.org/…' }
  ]
};
