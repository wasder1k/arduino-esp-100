(function () {
  'use strict';

  const DATA = window.COURSE_DATA;
  const KEY = 'arduino100_v2';
  // Основной адрес — кастомный домен (workers.dev в РФ может тормозить/блокироваться), запасной — workers.dev.
  const SYNC_APIS = ['https://sync.titanvpn.fun', 'https://arduino-sync.tecno-amirhan.workers.dev'];
  const KEY_STORE = 'arduino100_key'; // запомненный вход (ключ-хэш); если его нет — показываем пароль
  const GH_REPO = 'https://github.com/wasder1k/arduino-esp-100';
  const GH_RAW = 'https://raw.githubusercontent.com/wasder1k/arduino-esp-100';

  // Библиотеки курса → GitHub (репозиторий + ZIP-архив) — на случай, если менеджер библиотек не качает без VPN.
  const LIB_GH = [
    ['DHT sensor library', [
      ['DHT sensor library', 'adafruit/DHT-sensor-library', 'master'],
      ['Adafruit Unified Sensor', 'adafruit/Adafruit_Sensor', 'master']
    ]],
    ['LiquidCrystal I2C', [['LiquidCrystal I2C', 'johnrickman/LiquidCrystal_I2C', 'master']]],
    ['MFRC522', [['MFRC522', 'miguelbalboa/rfid', 'master']]],
    ['LedControl', [['LedControl', 'wayoda/LedControl', 'master']]],
    ['MD_MAX72XX', [['MD_MAX72XX', 'MajicDesigns/MD_MAX72XX', 'main']]],
    ['ArduinoJson', [['ArduinoJson 7.x', 'bblanchon/ArduinoJson', '7.x']]],
    ['PubSubClient', [['PubSubClient', 'knolleary/pubsubclient', 'master']]],
    ['Adafruit GFX Library', [
      ['Adafruit GFX', 'adafruit/Adafruit-GFX-Library', 'master'],
      ['Adafruit BusIO', 'adafruit/Adafruit_BusIO', 'master']
    ]],
    ['Adafruit ST7735', [
      ['Adafruit ST7735', 'adafruit/Adafruit-ST7735-Library', 'master'],
      ['Adafruit BusIO', 'adafruit/Adafruit_BusIO', 'master']
    ]],
    ['ElegantOTA', [['ElegantOTA', 'ayushsharma82/ElegantOTA', 'master']]],
    ['Adafruit VL53L0X', [
      ['Adafruit VL53L0X', 'adafruit/Adafruit_VL53L0X', 'master'],
      ['Adafruit BusIO', 'adafruit/Adafruit_BusIO', 'master']
    ]],
    ['OneWire', [['OneWire', 'PaulStoffregen/OneWire', 'master']]],
    ['DallasTemperature', [['DallasTemperature', 'milesburton/Arduino-Temperature-Control-Library', 'master']]]
  ];

  function libGhLinks(label) {
    const hit = LIB_GH.find(([k]) => label.indexOf(k) === 0);
    if (!hit) return '';
    return hit[1].map(([nm, repo, br]) =>
      '<a href="https://github.com/' + repo + '" target="_blank" rel="noopener">' + esc(nm) + ' на GitHub</a> · ' +
      '<a href="https://github.com/' + repo + '/archive/refs/heads/' + br + '.zip">ZIP</a>'
    ).join(' · ');
  }
  let syncKey = '';
  let pushTimer = null;
  let pullAt = 0;
  // Твой набор: с него стартует «Мой комплект» (и он же дописывается к уже сохранённому).
  const DEFAULT_KIT = ['lcd1602', 'rc522', 'touch_ttp223', 'relay', 'max7219', 'matrix8x8', 'seg7_3641as', 'sg90', 'dht11', 'led', 'capacitor', 'resistor', 'button', 'breadboard', 'ir_obstacle', 'inmp441', 'tft18', 'hc_sr04'];
  const state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (!s.view) s.view = 'course';
        if (!s.board) s.board = 'esp8266';
        if (!s.boardView) s.boardView = 'top';
        if (s.refPin == null) s.refPin = '';
        if (!s.savedAt) s.savedAt = 0;
        if (!s.quiz) s.quiz = {};
        if (!s.notes) s.notes = {};
        if (!s.kitSeeded) {
          s.kit = Array.from(new Set((s.kit || []).concat(DEFAULT_KIT)));
          s.kitSeeded = true;
        }
        // новый датчик HC-SR04 добавляем в комплект автоматически
        s.kit = s.kit || [];
        if (s.kit.indexOf('hc_sr04') === -1) s.kit.push('hc_sr04');
        return s;
      }
    } catch (e) {}
    return { done: {}, started: {}, current: 1, kit: DEFAULT_KIT.slice(), kitSeeded: true, board: 'esp8266', steps: {}, view: 'course', boardView: 'top', refPin: '', savedAt: 0, quiz: {}, notes: {} };
  }

  function save() {
    state.savedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    schedulePush();
  }

  const allDays = DATA.phases.flatMap(p => p.days);
  const byDay = {};
  allDays.forEach(d => { byDay[d.d] = d; });

  const boardNames = Object.fromEntries(DATA.boards.map(b => [b.id, b.name]));
  const sensorName = id => (DATA.sensors.find(s => s.id === id) || { name: id }).name;

  // ---------- простые объяснения и словарь терминов ----------

  const EXTRAS = window.COURSE_EXTRAS || { simple: {}, glossary: [] };
  const GLOSSARY = EXTRAS.glossary || [];
  const GLOSS_BY_LOWER = {};
  const ALL_FORMS = [];
  GLOSSARY.forEach(g => {
    (g.forms || [g.term]).forEach(f => {
      GLOSS_BY_LOWER[f.toLowerCase()] = g;
      ALL_FORMS.push(f);
    });
  });
  ALL_FORMS.sort((a, b) => b.length - a.length);
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const TERM_RE = ALL_FORMS.length
    ? new RegExp('(?<![\\p{L}\\p{N}_])(' + ALL_FORMS.map(reEsc).join('|') + ')(?![\\p{L}\\p{N}_])', 'giu')
    : null;

  // Экранирует текст и оборачивает найденные термины в кликабельные <span class="term">.
  function linkTerms(text) {
    if (text == null) return '';
    if (!TERM_RE) return esc(text);
    let out = '', last = 0, m;
    TERM_RE.lastIndex = 0;
    while ((m = TERM_RE.exec(text))) {
      out += esc(text.slice(last, m.index));
      const g = GLOSS_BY_LOWER[m[1].toLowerCase()];
      if (g) out += '<span class="term" tabindex="0" role="button" data-term="' + esc(g.term) + '">' + esc(m[1]) + '</span>';
      else out += esc(m[1]);
      last = m.index + m[0].length;
    }
    out += esc(text.slice(last));
    return out;
  }

  const fmt = s => {
    const m = Math.floor(s / 60), x = Math.floor(s % 60);
    return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x;
  };

  const elapsed = day => {
    const s = state.started[day.d];
    if (!s) return 0;
    return Math.floor((Date.now() - s) / 1000);
  };
  const minNeeded = day => day.min * 60;
  const doneCount = () => Object.keys(state.done).length;
  const isUnlocked = day => day.d === 1 || !!state.done[day.d - 1];

  // ---------- пины для схемы ----------

  const BOARD_PINS = {
    esp8266: {
      '3V3': '3V3', '5V': 'VIN', 'GND': 'GND', 'VIN': 'VIN',
      'A0': 'A0', 'D1': 'D1·IO5', 'D2': 'D2·IO4', 'D3': 'D3·IO0',
      'D4': 'D4·IO2', 'D5': 'D5·IO14', 'D6': 'D6·IO12', 'D7': 'D7·IO13', 'D8': 'D8·IO15',
      'SDA': 'D2', 'SCL': 'D1',
      'MOSI': 'D7', 'MISO': 'D6', 'SCK': 'D5', 'CS': 'D8',
      'TX': 'TX', 'RX': 'RX'
    },
    esp32s3: {
      '3V3': '3V3', '5V': '5V (USB)', 'GND': 'GND', 'VIN': '5V (USB)',
      'A0': 'GPIO1', 'SDA': 'GPIO8', 'SCL': 'GPIO9',
      'MOSI': 'GPIO11', 'MISO': 'GPIO13', 'SCK': 'GPIO12', 'CS': 'GPIO10',
      'TX': 'GPIO43', 'RX': 'GPIO44'
    },
    nano: {
      '3V3': '3V3', '5V': '5V', 'GND': 'GND', 'VIN': 'VIN',
      'A0': 'A0', 'SDA': 'A4', 'SCL': 'A5',
      'MOSI': 'D11', 'MISO': 'D12', 'SCK': 'D13', 'CS': 'D10', 'TX': 'D1', 'RX': 'D0'
    },
    uno: {
      '3V3': '3V3', '5V': '5V', 'GND': 'GND', 'VIN': 'VIN',
      'A0': 'A0', 'SDA': 'A4', 'SCL': 'A5',
      'MOSI': 'D11', 'MISO': 'D12', 'SCK': 'D13', 'CS': 'D10', 'TX': 'D1', 'RX': 'D0'
    }
  };

  function boardPinLabel(boardId, logical) {
    const map = BOARD_PINS[boardId] || BOARD_PINS.esp8266;
    if (map[logical]) return map[logical];
    const m = logical.match(/^D(\d+)$/);
    if (m) return boardId === 'esp32s3' ? 'GPIO' + m[1] : 'D' + m[1];
    return logical;
  }

  const WIRE_COLORS = ['#e4572e', '#d9d4c5', '#3f83d1', '#e0a33c', '#57c08a', '#b07cc6'];

  function parseWiring(w) {
    if (!w) return [];
    return w.split('|').map(pair => {
      const [b, s] = pair.split('>').map(x => x.trim());
      return { board: b, sensor: s };
    }).filter(p => p.board && p.sensor);
  }

  function breadboardSVG(day, boardId) {
    const wires = parseWiring(day.w);
    if (!wires.length && !day.comp) return '';
    const NI = 25;
    const colX = col => 272 + col * 22;
    const topY = 66, bottomY = 174;

    let holes = '';
    for (let c = 0; c < NI; c++) {
      const x = colX(c);
      for (let r = 0; r < 5; r++) {
        holes += '<circle cx="' + x + '" cy="' + (topY + r * 20) + '" r="3.4" class="hb-hole"/>';
      }
      for (let r = 0; r < 5; r++) {
        holes += '<circle cx="' + x + '" cy="' + (bottomY + 64 + r * 20) + '" r="3.4" class="hb-hole"/>';
      }
      if (c < 8 || c % 5 === 4) {
        holes += '<text x="' + x + '" y="48" class="hb-num">' + (c + 1) + '</text>';
      }
    }

    const pinSvgs = [];
    const bgWire = [];
    const topWire = [];
    wires.forEach((w, i) => {
      const color = WIRE_COLORS[i % WIRE_COLORS.length];
      const col = Math.min(i * 2, NI - 4);
      const x = colX(col);
      const y = 126 + i * 38;
      const bLab = boardPinLabel(boardId, w.board);
      pinSvgs.push(
        '<rect x="196" y="' + (y - 10) + '" width="40" height="20" rx="4" class="hb-pad-blue"/>' +
        '<text x="216" y="' + (y + 4) + '" text-anchor="middle" class="hb-pad-txt">' + esc(bLab) + '</text>' +
        '<rect x="804" y="' + (y - 10) + '" width="44" height="20" rx="4" class="hb-pad-red"/>' +
        '<text x="826" y="' + (y + 4) + '" text-anchor="middle" class="hb-pad-txt">' + esc(w.sensor) + '</text>'
      );
      // провод платы → верхняя половина макетки
      bgWire.push(
        '<rect x="' + (x - 9) + '" y="' + (topY - 12) + '" width="18" height="128" rx="5" fill="' + color + '" opacity="0.12"/>' +
        '<circle cx="' + x + '" cy="' + (topY + 6) + '" r="4" fill="' + color + '"/>' +
        '<circle cx="' + x + '" cy="' + (bottomY + 46) + '" r="4" fill="' + color + '"/>'
      );
      topWire.push(
        '<path d="M 238 ' + y + ' C 292 ' + y + ', ' + (x - 18) + ' ' + (topY + 14) + ', ' + x + ' ' + (topY + 6) + '" stroke="' + color + '" stroke-width="4" fill="none" stroke-linecap="round"/>',
        '<path d="M 786 ' + y + ' C 726 ' + y + ', ' + (x + 18) + ' ' + (bottomY + 34) + ', ' + x + ' ' + (bottomY + 46) + '" stroke="' + color + '" stroke-width="4" fill="none" stroke-linecap="round"/>'
      );
    });

    const compName = day.comp || '';
    const boardLabel = boardNames[boardId] || boardId;

    return '<svg viewBox="0 0 1000 400" role="img" aria-label="Схема подключения">' +
      '<style>' +
      '.hb-board-name{fill:#e9e4d4;font-family:ui-monospace,Consolas,monospace;font-size:19px;font-weight:700;letter-spacing:.04em}' +
      '.hb-board-sub{fill:#8f9682;font-family:ui-monospace,Consolas,monospace;font-size:11px}' +
      '.hb-hole{fill:#2e2b26;stroke:#4a463c;stroke-width:1}' +
      '.hb-num{fill:#5e5a4e;font-family:ui-monospace,Consolas,monospace;font-size:10px;text-anchor:middle}' +
      '.hb-pad-blue{fill:#2f4a38;stroke:#57c08a;stroke-width:1.5}' +
      '.hb-pad-red{fill:#5a2f24;stroke:#e0a33c;stroke-width:1.5}' +
      '.hb-pad-txt{fill:#f0ebdd;font-family:ui-monospace,Consolas,monospace;font-size:10px;font-weight:700}' +
      '.hb-title{fill:#8f9682;font-family:ui-monospace,Consolas,monospace;font-size:11px;letter-spacing:.12em}' +
      '.hb-rail{fill:#5e5a4e;font-family:ui-monospace,Consolas,monospace;font-size:13px;font-weight:700}' +
      '.hb-channel{fill:#e3dccb}' +
      '</style>' +
      '<rect x="14" y="66" width="196" height="180" rx="10" fill="#1e2a22" stroke="#33453a" stroke-width="2"/>' +
      '<text x="26" y="92" class="hb-board-name">' + esc(boardLabel) + '</text>' +
      '<text x="26" y="112" class="hb-board-sub">плата</text>' +
      '<rect x="252" y="44" width="526" height="296" rx="12" fill="#f0ead9" stroke="#cfc6b0" stroke-width="2"/>' +
      '<text x="252" y="36" class="hb-title">МАКЕТНАЯ ПЛАТА · ' + NI + '×10 отв. · шаг 0.1″</text>' +
      '<rect x="252" y="46" width="526" height="22" fill="#e7dfca"/>' +
      '<text x="40" y="62" class="hb-rail">+</text>' +
      '<text x="40" y="84" class="hb-rail">−</text>' +
      '<text x="40" y="356" class="hb-rail">+</text>' +
      '<text x="40" y="378" class="hb-rail">−</text>' +
      '<rect x="252" y="188" width="526" height="26" class="hb-channel"/>' +
      '<text x="505" y="204" class="hb-title" text-anchor="middle">канал</text>' +
      holes +
      '<rect x="796" y="60" width="196" height="192" rx="10" fill="#1e2c35" stroke="#2f4250" stroke-width="2"/>' +
      '<text x="810" y="86" class="hb-board-name" style="font-size:15px">' + esc(compName || 'модуль').slice(0, 22) + '</text>' +
      '<text x="810" y="104" class="hb-board-sub">датчик / модуль</text>' +
      bgWire.join('') + pinSvgs.join('') + topWire.join('') +
      '</svg>';
  }

  // ---------- плата NodeMCU (вид сверху/снизу) и модуль с обводкой пинов ----------

  const NODEMCU_J1 = ['A0', 'RSV', 'RSV', 'SD3', 'SD2', 'SD1', 'CMD', 'SD0', 'CLK', 'GND', '3V3', 'EN', 'RST', 'GND', 'VIN'];
  const NODEMCU_J2 = ['D0', 'D1', 'D2', 'D3', 'D4', '3V3', 'GND', 'D5', 'D6', 'D7', 'D8', 'RX', 'TX', 'GND', '3V3'];
  const PIN_SUB = { D0: 'IO16', D1: 'IO5', D2: 'IO4', D3: 'IO0', D4: 'IO2', D5: 'IO14', D6: 'IO12', D7: 'IO13', D8: 'IO15', RX: 'IO3', TX: 'IO1', SD3: 'IO10', SD2: 'IO9', SD1: 'IO8', CMD: 'IO11', SD0: 'IO7', CLK: 'IO6' };
  const BOOT_PINS = ['D3', 'D4', 'D8'];
  const FLASH_PINS = ['SD3', 'SD2', 'SD1', 'CMD', 'SD0', 'CLK'];

  function logicalToBoardLabels(logical) {
    if (logical === '5V') return ['VIN'];
    if (logical === 'SDA') return ['D2'];
    if (logical === 'SCL') return ['D1'];
    if (logical === 'MOSI') return ['D7'];
    if (logical === 'MISO') return ['D6'];
    if (logical === 'SCK') return ['D5'];
    if (logical === 'CS') return ['D8'];
    return [logical];
  }

  function boardHighlights(day) {
    const out = [];
    parseWiring(day.w).forEach(w => {
      logicalToBoardLabels(w.board).forEach(l => { if (out.indexOf(l) === -1) out.push(l); });
    });
    return out;
  }

  function boardSVG(view, highlight) {
    const left = view === 'bottom' ? NODEMCU_J2 : NODEMCU_J1;
    const right = view === 'bottom' ? NODEMCU_J1 : NODEMCU_J2;
    const hl = highlight || [];
    const topY = 160, step = 31;

    function colPins(names, x, side) {
      let s = '';
      names.forEach((name, i) => {
        const y = topY + i * step;
        const on = hl.indexOf(name) !== -1;
        const flash = FLASH_PINS.indexOf(name) !== -1;
        const boot = BOOT_PINS.indexOf(name) !== -1;
        s += '<circle data-pin="' + name + '" cx="' + x + '" cy="' + y + '" r="6" class="bp-pad' + (flash ? ' bp-flash' : (boot ? ' bp-boot' : '')) + '"/>';
        if (on) s += '<circle cx="' + x + '" cy="' + y + '" r="15" class="bp-ring"/>';
        const tx = side === 'left' ? x - 24 : x + 24;
        const anchor = side === 'left' ? 'end' : 'start';
        s += '<text x="' + tx + '" y="' + (y + (PIN_SUB[name] ? -1 : 4)) + '" text-anchor="' + anchor + '" class="bp-lbl' + (on ? ' on' : '') + '">' + name + '</text>';
        if (PIN_SUB[name]) s += '<text x="' + tx + '" y="' + (y + 12) + '" text-anchor="' + anchor + '" class="bp-sub' + (on ? ' on' : '') + '">' + PIN_SUB[name] + '</text>';
      });
      return s;
    }

    return '<svg viewBox="0 0 760 700" role="img" aria-label="Плата ESP8266 NodeMCU, ' + (view === 'bottom' ? 'вид снизу' : 'вид сверху') + '">' +
      '<style>' +
      '.bp-lbl{fill:#e9e4d4;font-family:ui-monospace,Consolas,monospace;font-size:15px;font-weight:700}' +
      '.bp-sub{fill:#8f9682;font-family:ui-monospace,Consolas,monospace;font-size:10px}' +
      '.bp-lbl.on{fill:#ff7a52}' +
      '.bp-sub.on{fill:#ffb094}' +
      '.bp-pad{fill:#d9a441;stroke:#7a5a1f;stroke-width:2}' +
      '.bp-flash{fill:#5c6470;stroke:#3b414a}' +
      '.bp-boot{fill:#e0a33c;stroke:#8a5c12}' +
      '.bp-ring{fill:none;stroke:#ff5a2e;stroke-width:3.5}' +
      '.bp-t{fill:#e9e4d4;font-family:ui-monospace,Consolas,monospace;font-size:16px;font-weight:700;letter-spacing:.04em}' +
      '.bp-s{fill:#9aa28d;font-family:ui-monospace,Consolas,monospace;font-size:11px}' +
      '.bp-chip{fill:#12141a;stroke:#2c323c;stroke-width:2}' +
      '.bp-chip-t{fill:#c8cfd6;font-family:ui-monospace,Consolas,monospace;font-size:11px;text-anchor:middle}' +
      '</style>' +
      '<text x="380" y="22" text-anchor="middle" class="bp-s">' + (view === 'bottom' ? 'ВИД СНИЗУ · пины зеркально' : 'ВИД СВЕРХУ · антенна сверху, USB снизу') + '</text>' +
      '<rect x="205" y="36" width="350" height="600" rx="18" fill="' + (view === 'bottom' ? '#17313c' : '#1b3a46') + '" stroke="#2f5a6b" stroke-width="2"/>' +
      '<path d="M 280 58 H 470 M 280 70 V 110 M 300 70 V 110 M 320 70 V 110 M 340 70 V 110 M 360 70 V 110 M 380 70 V 110 M 400 70 V 110 M 420 70 V 110 M 440 70 V 110 M 470 70 V 110 M 280 110 H 470" stroke="#c9a24a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<text x="380" y="132" text-anchor="middle" class="bp-s">антенна WiFi</text>' +
      '<rect x="250" y="142" width="260" height="178" rx="8" fill="#c7ced2" stroke="#8a949a" stroke-width="2"/>' +
      '<text x="380" y="222" text-anchor="middle" class="bp-t" style="fill:#1c1b16">ESP-12E</text>' +
      '<text x="380" y="246" text-anchor="middle" class="bp-s" style="fill:#3a3d3a">ESP8266EX</text>' +
      '<rect x="252" y="590" width="46" height="26" rx="5" class="bp-chip"/><text x="275" y="608" class="bp-chip-t">FLASH</text>' +
      '<rect x="252" y="552" width="46" height="26" rx="5" class="bp-chip"/><text x="275" y="570" class="bp-chip-t">RST</text>' +
      '<rect x="458" y="520" width="58" height="58" rx="6" class="bp-chip"/><text x="487" y="554" class="bp-chip-t">CP2102</text>' +
      '<rect x="466" y="444" width="42" height="42" rx="6" class="bp-chip"/><text x="487" y="470" class="bp-chip-t">LDO</text>' +
      '<rect x="330" y="636" width="100" height="34" rx="8" fill="#b9c0c4" stroke="#7d858a" stroke-width="2"/>' +
      '<text x="380" y="658" text-anchor="middle" class="bp-s" style="fill:#23262a;font-size:12px">USB</text>' +
      colPins(left, 224, 'left') + colPins(right, 536, 'right') +
      '</svg>';
  }

  // Реальные фото с разметкой пинов (photos.js). Если записи нет — рисуем SVG.
  const PHOTOS = window.COURSE_PHOTOS || { board: {}, modules: {}, credits: [] };

  // Кружки и подписи пинов уже нанесены прямо на фото (assets/img/*.jpg) — просто показываем картинку.
  function photoOverlay(entry) {
    return '<div class="photo-wrap">' +
      '<img src="' + esc(entry.src) + '" alt="' + esc(entry.alt || '') + '">' +
      '</div>';
  }

  // Какие модули/детали есть в курсе: название, пины для картинки и по каким словам узнаём упоминание.
  const MODULE_INFO = [
    { id: 'led', title: 'Светодиод + резистор', pins: ['+', '−'], re: ['светодиод', 'led'] },
    { id: 'resistor', title: 'Резистор', pins: ['1', '2'], re: ['резистор'] },
    { id: 'transistor', title: 'MOSFET / транзистор', pins: ['G', 'D', 'S'], re: ['mosfet', 'транзистор', 'полевик'] },
    { id: 'diode', title: 'Диод', pins: ['A', 'K'], re: ['диод'], rx: /(?<![а-яёa-z])диод/i },
    { id: 'capacitor', title: 'Конденсатор', pins: ['+', '−'], re: ['конденсатор', 'мкф'] },
    { id: 'button', title: 'Кнопка / тумблер', pins: ['1', '2'], re: ['кнопк', 'тумблер'] },
    { id: 'touch_ttp223', title: 'Датчик касания TTP223', pins: ['VCC', 'GND', 'I/O'], re: ['ttp223', 'касан'] },
    { id: 'potentiometer', title: 'Потенциометр', pins: ['VCC', 'WIP', 'GND'], re: ['потенциометр'] },
    { id: 'ldr', title: 'Фоторезистор (LDR)', pins: ['1', '2'], re: ['фоторезистор', 'ldr'] },
    { id: 'ky018', title: 'Микрофонный модуль', pins: ['VCC', 'GND', 'OUT'], re: ['микрофон', 'ky-018', 'max9814'] },
    { id: 'mq2', title: 'MQ-2 (дым, газ)', pins: ['VCC', 'GND', 'DO', 'AO'], re: ['mq-2', 'mq2'] },
    { id: 'mq135', title: 'MQ-135 (воздух)', pins: ['VCC', 'GND', 'DO', 'AO'], re: ['mq-135', 'mq135'] },
    { id: 'mq7', title: 'MQ-7 (CO)', pins: ['VCC', 'GND', 'DO', 'AO'], re: ['mq-7', 'mq7'] },
    { id: 'soil', title: 'Датчик влажности почвы', pins: ['VCC', 'GND', 'AO', 'DO'], re: ['влажности почвы', 'датчик почвы', 'почвы'] },
    { id: 'water_level', title: 'Датчик уровня воды', pins: ['VCC', 'GND', 'SIG'], re: ['уровня воды', 'уровень воды'] },
    { id: 'flame', title: 'Датчик пламени', pins: ['VCC', 'GND', 'DO', 'AO'], re: ['пламен'] },
    { id: 'hall', title: 'Датчик Холла', pins: ['VCC', 'GND', 'OUT'], re: ['холла'] },
    { id: 'raindrop', title: 'Датчик дождя', pins: ['VCC', 'GND', 'DO', 'AO'], re: ['дожд'] },
    { id: 'sw420', title: 'Датчик вибрации SW-420', pins: ['VCC', 'GND', 'DO'], re: ['sw-420', 'sw420', 'вибрац'] },
    { id: 'ina219', title: 'INA219 (ток, напряжение)', pins: ['VCC', 'GND', 'SDA', 'SCL'], re: ['ina219'] },
    { id: 'ds18b20', title: 'DS18B20', pins: ['VCC', 'DATA', 'GND'], re: ['ds18b20'] },
    { id: 'dht11', title: 'DHT11', pins: ['VCC', 'DATA', 'GND'], re: ['dht11'] },
    { id: 'dht22', title: 'DHT22 / AM2302', pins: ['VCC', 'DATA', 'GND'], re: ['dht22', 'am2302', 'dht '] },
    { id: 'bme280', title: 'BME280', pins: ['VCC', 'GND', 'SDA', 'SCL'], re: ['bme280'] },
    { id: 'bmp280', title: 'BMP280', pins: ['VCC', 'GND', 'SDA', 'SCL'], re: ['bmp280'] },
    { id: 'sht31', title: 'SHT31', pins: ['VCC', 'GND', 'SDA', 'SCL'], re: ['sht31'] },
    { id: 'hc_sr04', title: 'HC-SR04 (ультразвук)', pins: ['VCC', 'TRIG', 'ECHO', 'GND'], re: ['hc-sr04', 'ультразвук', 'ультразвуков'] },
    { id: 'vl53l0x', title: 'VL53L0X (ToF)', pins: ['VCC', 'GND', 'SDA', 'SCL'], re: ['vl53l0x', 'tof'] },
    { id: 'pir', title: 'PIR HC-SR501', pins: ['VCC', 'OUT', 'GND'], re: ['pir', 'hc-sr501', 'sr501'] },
    { id: 'ir_obstacle', title: 'IR-датчик препятствия LM393', pins: ['VCC', 'GND', 'OUT'], re: ['ir-датчик', 'датчик препятствия', 'lm393'] },
    { id: 'ir_receiver', title: 'ИК-приёмник + пульт', pins: ['VCC', 'GND', 'OUT'], re: ['ик-приёмник', 'ик-приемник', 'irremote', 'пульт'] },
    { id: 'mpu6050', title: 'MPU6050', pins: ['VCC', 'GND', 'SDA', 'SCL'], re: ['mpu6050', 'акселерометр', 'гироскоп'] },
    { id: 'hmc5883', title: 'HMC5883L (компас)', pins: ['VCC', 'GND', 'SDA', 'SCL'], re: ['hmc5883', 'компас'] },
    { id: 'oled', title: 'OLED SSD1306', pins: ['GND', 'VCC', 'SCL', 'SDA'], re: ['oled', 'ssd1306'] },
    { id: 'tft18', title: 'TFT 1.8" SPI 128×160', pins: ['GND', 'VCC', 'SCL', 'SDA', 'RES', 'DC', 'CS', 'BL'], re: ['tft', 'st7735', '128×160', '128x160'] },
    { id: 'inmp441', title: 'Микрофон INMP441 (I2S)', pins: ['VDD', 'GND', 'SD', 'WS', 'SCK', 'L/R'], re: ['inmp441', 'i2s'] },
    { id: 'lcd1602', title: 'ЖК LCD 16×2 синий + I2C (4 вывода)', pins: ['GND', 'VCC', 'SDA', 'SCL'], re: ['lcd1602', 'жк-экран', 'lcd', '16×2', '16x2', '1602'] },
    { id: 'tm1637', title: '7-сегмент TM1637', pins: ['VCC', 'GND', 'DIO', 'CLK'], re: ['tm1637', '7-сегмент'] },
    { id: 'seg7_3641as', title: '7-сегмент 3641AS (4 разряда, 12 ног)', pins: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], re: ['3641as', '3641'] },
    { id: 'max7219', title: 'Матрица 8×8 + MAX7219', pins: ['VCC', 'GND', 'DIN', 'CS', 'CLK'], re: ['max7219'] },
    { id: 'matrix8x8', title: 'Матрица 8×8 (голая)', pins: ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'], re: ['8×8', '8x8', 'матриц'] },
    { id: 'ws2812', title: 'WS2812 / NeoPixel', pins: ['5V', 'GND', 'DIN'], re: ['ws2812', 'neopixel', 'адресная лента', 'лент'] },
    { id: 'rgb_led', title: 'RGB-светодиод', pins: ['R', 'G', 'B', 'GND'], re: ['rgb'] },
    { id: 'buzzer', title: 'Зуммер', pins: ['+', '−'], re: ['зуммер', 'пищалк'] },
    { id: 'sg90', title: 'Сервопривод SG90', pins: ['GND', 'VCC', 'SIG'], re: ['sg90', 'серва', 'сервопривод'] },
    { id: 'stepper', title: '28BYJ-48 + ULN2003', pins: ['IN1', 'IN2', 'IN3', 'IN4', '+', '−'], re: ['28byj', 'uln2003', 'шагов'] },
    { id: 'l298n', title: 'L298N + мотор', pins: ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB', '12V', 'GND'], re: ['l298n'] },
    { id: 'relay', title: 'Реле JQC-3FF-S-Z', pins: ['VCC', 'GND', 'IN', 'NO', 'COM', 'NC'], re: ['реле'] },
    { id: 'sd_card', title: 'SD-карта (SPI)', pins: ['VCC', 'GND', 'CS', 'MOSI', 'MISO', 'SCK'], re: ['sd-карт', 'sd карт', 'microsd'] },
    { id: 'rc522', title: 'RFID-RC522 (+ карта и брелок)', pins: ['SDA', 'SCK', 'MOSI', 'MISO', 'IRQ', 'GND', 'RST', '3.3V'], re: ['rc522', 'rfid'] },
    { id: 'rtc', title: 'RTC DS3231', pins: ['VCC', 'GND', 'SDA', 'SCL'], re: ['ds3231', 'rtc'] },
    { id: 'nrf24', title: 'NRF24L01', pins: ['VCC', 'GND', 'CSN', 'CE', 'MOSI', 'MISO', 'SCK'], re: ['nrf24'] },
    { id: 'hc05', title: 'HC-05 / HC-06 (Bluetooth)', pins: ['VCC', 'GND', 'TX', 'RX'], re: ['hc-05', 'hc-06'] },
    { id: 'level_shifter', title: 'Преобразователь уровней', pins: ['LV', 'HV', 'GND', 'IN', 'OUT'], re: ['преобразователь уровней', 'level shifter', 'сдвиг уровней'] },
    { id: 'battery', title: '18650 + TP4056', pins: ['B+', 'B−', 'OUT+', 'OUT−'], re: ['18650', 'tp4056', 'аккумулятор', 'батаре'] }
  ];

  // Твои модули, которые логично показать в конкретных этапах (даже если в тексте их нет).
  const STAGE_EXTRAS = {
    11: ['touch_ttp223'], 27: ['seg7_3641as', 'max7219', 'matrix8x8'], 28: ['lcd1602'],
    54: ['max7219'], 59: ['touch_ttp223'], 65: ['rc522'], 66: ['rc522']
  };

  function moduleSVG(title, pins) {
    const n = pins.length;
    const x0 = 62, x1 = 298;
    const stepX = n > 1 ? (x1 - x0) / (n - 1) : 0;
    const small = n > 5;
    let p = '';
    pins.forEach((name, i) => {
      const x = n > 1 ? x0 + i * stepX : 180;
      p += '<circle cx="' + x + '" cy="212" r="9" class="md-pad"/>' +
        '<circle cx="' + x + '" cy="212" r="16" class="md-ring"/>' +
        '<text x="' + x + '" y="250" text-anchor="middle" class="md-lbl' + (small ? ' md-small' : '') + '">' + esc(name) + '</text>';
    });
    return '<svg viewBox="0 0 360 270" role="img" aria-label="Модуль ' + esc(title) + '">' +
      '<style>' +
      '.md-pcb{fill:#1e3f56;stroke:#35688a;stroke-width:2}' +
      '.md-pad{fill:#d9a441;stroke:#7a5a1f;stroke-width:2}' +
      '.md-ring{fill:none;stroke:#ff5a2e;stroke-width:3.5}' +
      '.md-lbl{fill:#e9e4d4;font-family:ui-monospace,Consolas,monospace;font-size:12px;font-weight:700}' +
      '.md-small{font-size:10px}' +
      '.md-title{fill:#e9e4d4;font-family:ui-monospace,Consolas,monospace;font-size:14px;font-weight:700;text-anchor:middle}' +
      '.md-sub{fill:#8f9682;font-family:ui-monospace,Consolas,monospace;font-size:10px;text-anchor:middle}' +
      '</style>' +
      '<text x="180" y="28" class="md-title">' + esc(title).slice(0, 34) + '</text>' +
      '<rect x="36" y="62" width="288" height="146" rx="14" class="md-pcb"/>' +
      '<text x="180" y="140" class="md-sub">пины модуля</text>' +
      p +
      '</svg>';
  }

  // --- что упоминается в тексте этапа ---

  const PIN_MENTION_RE = /(?<![A-Za-z0-9])(D[0-8]|A0|3V3|GND|VIN|RST|EN|TX|RX)(?![A-Za-z0-9])/g;
  const GPIO_TO_PIN = { 0: 'D3', 1: 'TX', 2: 'D4', 3: 'RX', 4: 'D2', 5: 'D1', 6: 'CLK', 7: 'SD0', 8: 'SD1', 9: 'SD2', 10: 'SD3', 11: 'CMD', 12: 'D6', 13: 'D7', 14: 'D5', 15: 'D8', 16: 'D0' };

  function stageText(day) {
    const parts = [day.t, day.g, day.th, day.task || '', day.code || '', day.comp || '', (EXTRAS.simple || {})[day.d] || ''];
    (day.st || []).forEach(s => parts.push(s));
    if (day.quiz) parts.push(day.quiz.q || '', day.quiz.a || '');
    return parts.join('\n');
  }

  function mentionedPins(text, day) {
    const out = [];
    const add = p => { if (p && out.indexOf(p) === -1) out.push(p); };
    let m;
    PIN_MENTION_RE.lastIndex = 0;
    while ((m = PIN_MENTION_RE.exec(text))) add(m[1]);
    const gr = /GPIO\s?(\d{1,2})/g;
    while ((m = gr.exec(text))) { const p = GPIO_TO_PIN[+m[1]]; if (p) add(p); }
    boardHighlights(day).forEach(add);
    return out;
  }

  function mentionedModules(text, day) {
    const low = text.toLowerCase();
    const out = [];
    const push = info => { if (info && out.indexOf(info) === -1) out.push(info); };
    (day.s || []).forEach(id => push(MODULE_INFO.find(m => m.id === id)));
    MODULE_INFO.forEach(info => {
      if (info.rx ? info.rx.test(low) : info.re.some(p => low.indexOf(p) !== -1)) push(info);
    });
    (STAGE_EXTRAS[day.d] || []).forEach(id => push(MODULE_INFO.find(m => m.id === id)));
    return out;
  }

  function hwGalleryHTML(day) {
    const text = stageText(day);
    const pins = mentionedPins(text, day);
    const mods = mentionedModules(text, day).filter(info => PHOTOS.modules && PHOTOS.modules[info.id]);
    const is8266 = state.board === 'esp8266';
    const view = state.boardView === 'bottom' ? 'bottom' : 'top';
    const bPhoto = PHOTOS.board && PHOTOS.board.esp8266 && PHOTOS.board.esp8266[view];
    const showBoard = is8266 && !!bPhoto;
    if (!showBoard && !mods.length) {
      return (!is8266 ? '<div class="section"><p class="bb-caption">Фото платы в курсе есть для ESP8266 — основной платы курса. Модули с фото показываются ниже.</p></div>' : '');
    }
    let html = '<div class="section"><h4>Плата и модули · пины на фото</h4><div class="hw-grid">';
    if (showBoard) {
      const shown = pins.filter(p => bPhoto.pins && bPhoto.pins[p]);
      html += '<div class="hw-card photo">' +
        '<div class="hw-head"><span>ESP8266 NodeMCU</span><span class="view-btns">' +
        '<button type="button" class="view-btn' + (view === 'top' ? ' on' : '') + '" data-board-view="top">сверху</button>' +
        '<button type="button" class="view-btn' + (view === 'bottom' ? ' on' : '') + '" data-board-view="bottom">снизу</button>' +
        '</span></div><div class="hw-svg">' + photoOverlay(bPhoto, pins) + '</div>' +
        '<p class="bb-caption">' + (pins.length
          ? 'В этапе упоминаются пины: ' + pins.map(esc).join(', ') + (shown.length ? '. На фото обведены: ' + shown.map(esc).join(', ') + '.' : '.') + ' Нажми на фото, чтобы увеличить.'
          : 'Конкретные пины в этапе не упоминаются.') + '</p></div>';
    }
    mods.forEach(info => {
      const mPhoto = PHOTOS.modules[info.id];
      const shown = Object.keys(mPhoto.pins || {});
      const missing = info.pins.filter(p => shown.indexOf(p) === -1);
      html += '<div class="hw-card photo"><div class="hw-head"><span>' + esc(info.title) + '</span></div>' +
        '<div class="hw-svg">' + photoOverlay(mPhoto) + '</div>' +
        '<p class="bb-caption">' + (shown.length
          ? 'На фото обведены: ' + shown.map(esc).join(', ') + '.'
          : 'Фото модуля.') + (missing.length ? ' На этом фото не видны: ' + missing.map(esc).join(', ') + '.' : '') + ' Нажми на фото, чтобы увеличить.</p></div>';
    });
    html += '</div>';
    if (!is8266) html += '<p class="bb-caption">Фото платы в курсе есть для ESP8266 — основной платы курса.</p>';
    html += '</div>';
    return html;
  }

  // ---------- рендер ----------

  const el = id => document.getElementById(id);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function sidebarHTML() {
    let html = '<div class="board-switch"><div class="board-switch-label">Твоя плата</div><div class="board-btns">';
    DATA.boards.forEach(b => {
      html += '<button type="button" class="board-btn" data-board="' + b.id + '" aria-pressed="' + (state.board === b.id) + '"><b>' + esc(b.name) + '</b><small>' + esc(b.sub) + '</small></button>';
    });
    html += '</div></div>';

    DATA.phases.forEach(ph => {
      const done = ph.days.filter(d => state.done[d.d]).length;
      html += '<div class="phase"><div class="phase-head"><h3>' + ph.id + ' · ' + esc(ph.title) + '</h3><span>' + done + '/' + ph.days.length + '</span></div><p class="phase-note">' + esc(ph.note) + '</p><div class="phase-days">';
      ph.days.forEach(d => {
        const doneCls = state.done[d.d] ? ' done' : '';
        const locked = !isUnlocked(d);
        const cur = state.current === d.d ? ' current' : '';
        const lockedCls = locked ? ' locked' : '';
        html += '<button type="button" class="day-btn' + doneCls + cur + lockedCls + '" data-day="' + d.d + '" ' + (locked ? 'aria-disabled="true"' : '') + '><span class="num">' + (d.d < 10 ? '0' + d.d : d.d) + '</span><span class="ttl">' + esc(d.t) + '</span></button>';
      });
      html += '</div></div>';
    });
    return html;
  }

  function chipsHTML(day) {
    let html = '<div class="chips">';
    html += '<span class="chip board">Плата: ' + esc(boardNames[state.board] || state.board) + '</span>';
    if (day.s && day.s.length) {
      day.s.forEach(sid => {
        const inKit = state.kit.includes(sid);
        html += '<span class="chip ' + (inKit ? 'ok' : 'miss') + '">' + (inKit ? '✓' : '○') + ' ' + esc(sensorName(sid)) + '</span>';
      });
    }
    html += '</div>';
    return html;
  }

  function stepsState(day) {
    if (!state.steps[day.d]) state.steps[day.d] = [];
    return state.steps[day.d];
  }

  function dayCardHTML(day) {
    const done = !!state.done[day.d];
    const qz = day.qz || [];
    const qstate = (state.quiz || {})[day.d] || [];
    const qdone = qz.filter((_, i) => qstate[i]).length;
    const ready = !qz.length || qdone === qz.length;
    const dayTitle = 'Этап <b>' + day.d + '</b> / 100 · ' + (day.min ? day.min + ' мин' : '');

    let html = '';
    html += '<article class="day-card">';
    html += '<div class="day-top">';
    html += '<div class="day-meta"><span>' + dayTitle + '</span><span class="dot">·</span><span>Фаза ' + (DATA.phases.find(p => p.days.includes(day)) || {}).id + '</span></div>';
    html += '<h1 class="day-title">' + esc(day.t) + '</h1>';
    html += '<p class="day-goal">' + esc(day.g) + '</p>';
    html += chipsHTML(day);
    html += '</div>';

    const simple = day.simple || (EXTRAS.simple || {})[day.d];
    if (simple) {
      html += '<div class="section simple-box"><h4>Простыми словами</h4><p>' + linkTerms(simple) + '</p></div>';
    }

    html += '<div class="section"><h4>Как это работает</h4><div class="theory">' + (Array.isArray(day.th) ? day.th.map(x => '<p>' + linkTerms(x) + '</p>').join('') : '<p>' + linkTerms(day.th) + '</p>') + '</div></div>';

    if (day.w || day.comp) {
      const wires = parseWiring(day.w);
      if (wires.length) {
        html += '<div class="section"><h4>Подключение на макетке</h4>';
        html += '<div class="wire-legend">';
        wires.forEach((w, i) => {
          html += '<span><i style="background:' + WIRE_COLORS[i % WIRE_COLORS.length] + '"></i>' + esc(boardPinLabel(state.board, w.board)) + ' → ' + esc(w.sensor) + '</span>';
        });
        html += '</div>';
        html += '<p class="bb-caption">Каждая строка — один провод: пин платы → пин модуля. На ESP8266 подписи пинов даны как D-пин · GPIO.</p></div>';
      }
    }

    html += hwGalleryHTML(day);

    const libs = day.libs || [];
    html += '<div class="section libs-box"><h4>Что установить</h4>';
    if (libs.length) {
      html += '<p class="bb-caption">Arduino IDE → Инструменты → Управление библиотеками (Ctrl+Shift+I) → в поиске набери название → «Установить». Потом перезапусти Arduino IDE.</p>';
      html += '<ul class="libs-list">';
      libs.forEach(x => {
        const gh = libGhLinks(x);
        html += '<li>' + esc(x) + (gh ? ' — ' + gh : '') + '</li>';
      });
      html += '</ul>';
      html += '<p class="bb-caption"><b>Не качает менеджер библиотек (без VPN)?</b> Качай ZIP с GitHub по ссылке в списке и ставь вручную: Arduino IDE → <b>Скетч → Подключить библиотеку → Добавить .ZIP библиотеку…</b> → выбери скачанный ZIP → перезапусти IDE. Зависимости (Adafruit Unified Sensor, Adafruit BusIO) ставь так же — ссылки в списке.</p>';
    } else {
      html += '<p class="bb-caption">Дополнительные библиотеки для этого этапа не нужны — всё уже в ядре ESP8266.</p>';
    }
    html += '<p class="bb-caption">Плата и ядро ESP8266 (Инструменты → Плата → ESP8266 → NodeMCU 1.0) ставятся один раз — в этапе 3.</p>';
    if (day.code && /ТВОЙ_WIFI|ТВОЙ_ПАРОЛЬ|123456:ABC|your_wifi|PUT_TOKEN/.test(day.code)) {
      html += '<p class="bb-caption libs-warn">В коде есть заглушки (ТВОЙ_WIFI, ТВОЙ_ПАРОЛЬ, токен и т.п.) — замени их на свои данные перед загрузкой.</p>';
    }
    html += '</div>';

    if (day.code) {
      const fn = 'step-' + ('00' + day.d).slice(-3);
      const blob = GH_REPO + '/blob/main/sketches/' + fn + '/' + fn + '.ino';
      const raw = GH_RAW + '/main/sketches/' + fn + '/' + fn + '.ino';
      html += '<div class="section dl-box"><h4>Скачать скетч с GitHub</h4>';
      html += '<p class="bb-caption">Файл: <code>sketches/' + fn + '/' + fn + '.ino</code> · <a href="' + blob + '" target="_blank" rel="noopener">открыть на GitHub</a> · <a href="' + raw + '" target="_blank" rel="noopener">скачать файл (raw)</a></p>';
      html += '<ol class="dl-steps">' +
        '<li>Нажми «скачать файл (raw)» — браузер сохранит <code>' + fn + '.ino</code>. Положи файл в папку с тем же именем <code>' + fn + '</code> (Arduino IDE открывает скетч только из папки-тёзки).</li>' +
        '<li>Хочешь все скетчи сразу? На GitHub нажми <b>Code → Download ZIP</b> (<a href="' + GH_REPO + '/archive/refs/heads/main.zip" target="_blank" rel="noopener">прямая ссылка</a>) → распакуй → папки <code>sketches/step-001…</code> уже готовы.</li>' +
        '<li>Arduino IDE → <b>Файл → Открыть</b> → <code>' + fn + '.ino</code>. Впиши свой Wi-Fi (заглушки ТВОЙ_WIFI/ТВОЙ_ПАРОЛЬ) — и можно заливать.</li>' +
        '</ol></div>';
      html += '<div class="section"><h4>Код · основа</h4><div class="code-block"><button type="button" class="copy-btn" data-copy>копировать</button><pre>' + esc(day.code) + '</pre></div></div>';
    }

    html += '<div class="section"><h4>Шаги · сделай сам</h4><ol class="steps">';
    (day.st || []).forEach(st => {
      html += '<li><span>' + linkTerms(st) + '</span></li>';
    });
    html += '</ol></div>';

    if (day.task) {
      html += '<div class="section"><h4>Задача этапа</h4><div class="task-box">' + linkTerms(day.task) + '</div></div>';
    }

    if (day.pit && day.pit.length) {
      html += '<div class="section"><h4>Подводные камни</h4><div class="pit-list">';
      day.pit.forEach(p => {
        html += '<div class="pit"><b>' + linkTerms(p.symptom) + '</b>';
        html += '<div class="pit-row"><span class="pit-k">причина</span>' + linkTerms(p.cause) + '</div>';
        html += '<div class="pit-row"><span class="pit-k">как чинить</span>' + linkTerms(p.fix) + '</div></div>';
      });
      html += '</div></div>';
    }

    if (qz.length) {
      html += '<div class="section"><h4>Вопросы · проверь себя</h4><div class="qz-list">';
      qz.forEach((item, qi) => {
        const solved = !!qstate[qi];
        html += '<div class="qz' + (solved ? ' ok' : '') + '" id="qz-' + qi + '">';
        html += '<div class="qz-q"><b>' + (qi + 1) + '.</b> ' + linkTerms(item.q) + '</div>';
        html += '<div class="qz-opts">';
        (item.opts || []).forEach((op, oi) => {
          const cls = 'qz-opt' + (solved && oi === item.a ? ' good' : '');
          html += '<button type="button" class="' + cls + '" data-qi="' + qi + '" data-oi="' + oi + '"' + (solved ? ' disabled' : '') + '>' + esc(op) + '</button>';
        });
        html += '</div>';
        html += '<div class="qz-why"' + (solved ? '' : ' hidden') + '>' + (solved ? '<b>Верно.</b> ' + linkTerms(item.why || '') : '') + '</div>';
        html += '</div>';
      });
      html += '</div></div>';
    }

    html += '<div class="section diary-sec"><h4>Дневник этапа</h4>';
    if (day.diary && day.diary.length) {
      html += '<ul class="diary-hints">' + day.diary.map(x => '<li>' + linkTerms(x) + '</li>').join('') + '</ul>';
    }
    html += '<textarea id="diary" class="diary-ta" rows="5" placeholder="Что собрал · что измерил (число + единица) · что сломалось и как починил · что не понял…">' + esc((state.notes || {})[day.d] || '') + '</textarea>';
    html += '<p class="bb-caption">Дневник сохраняется автоматически и синхронизируется между устройствами.</p></div>';

    if (done) {
      html += '<div class="finish"><div class="finish-left"><div class="day-done-note">✓ Этап пройден</div></div>';
      html += '<div class="finish-hint">Следующий этап открыт.</div>';
      html += '<button type="button" class="btn ghost" id="btn-reopen">Открыть ещё раз</button></div>';
    } else {
      const hint = qz.length
        ? (ready ? 'Все вопросы решены верно — можно завершить этап.' : 'Ответь на все вопросы верно — осталось ' + (qz.length - qdone) + '.')
        : 'Прочитай теорию, сделай шаги — и завершай этап.';
      html += '<div class="finish"><div class="finish-hint" id="finish-hint">' + esc(hint) + '</div>';
      html += '<button type="button" class="btn" id="btn-finish"' + (ready ? '' : ' disabled') + '>Завершить этап</button></div>';
    }

    html += '</article>';
    return html;
  }

  function lockedHTML(day) {
    const prev = day.d - 1;
    return '<div class="locked-card">' +
      '<div class="big-num">' + (day.d < 10 ? '0' + day.d : day.d) + '</div>' +
      '<h2>' + esc(day.t) + '</h2>' +
      '<p>Этап ' + day.d + ' откроется, когда завершишь этап ' + prev + '. Иди по порядку — так ничего не потеряется.</p>' +
      '<button type="button" class="btn ghost" id="btn-goto-prev" data-day="' + prev + '">Перейти к этапу ' + prev + '</button>' +
      '</div>';
  }

  function refHTML() {
    const bTopPhoto = PHOTOS.board && PHOTOS.board.esp8266 && PHOTOS.board.esp8266.top;
    const pinRow = (pin, gpio, note) => {
      const on = state.refPin === pin ? ' active' : '';
      return '<tr class="pin-row' + on + '" data-pin="' + pin + '"><td><b>' + pin + '</b></td><td>' + gpio + '</td><td>' + note + '</td></tr>';
    };
    return '<section class="ref" id="ref-top">' +
      '<h2>Справочник</h2>' +
      '<p class="ref-lead">Шпаргалки по ESP8266, отшельникам и грабли. Всё то, что хочется подсмотреть в середине этапа.</p>' +
      '<nav class="ref-toc" aria-label="Разделы справочника">' +
      '<a href="#sec-pins">Пины NodeMCU</a>' +
      '<a href="#sec-boards">Платы</a>' +
      '<a href="#sec-pitfalls">Грабли</a>' +
      '<a href="#sec-libs">Библиотеки</a>' +
      '<a href="#sec-esptool">Восстановление</a>' +
      '<a href="#sec-checks">Быстрые проверки</a>' +
      '<a href="#sec-gloss">Словарь терминов</a>' +
      '<a href="#sec-credits">Кредиты фото</a>' +
      '</nav>' +

      '<h3 id="sec-pins">Пины NodeMCU ESP8266</h3>' +
      '<div class="hw-card ref-board' + (bTopPhoto ? ' photo' : '') + '">' +
      '<div class="hw-head"><span>ESP8266 NodeMCU</span><span class="hw-hint">все пины с подписями — на фото</span></div>' +
      '<div class="hw-svg">' + (bTopPhoto ? photoOverlay(bTopPhoto, state.refPin ? [state.refPin] : null) : '') + '</div>' +
      '</div>' +
      '<table class="pin-table">' +
      '<tr><th>Пин</th><th>GPIO</th><th>Особенность</th></tr>' +
      pinRow('D0', 'GPIO16', 'Только для wake из deep sleep. Нет PWM/прерываний/INPUT_PULLUP.') +
      pinRow('D1', 'GPIO5', 'SCL по умолчанию. Обычный GPIO, PWM, прерывания.') +
      pinRow('D2', 'GPIO4', 'SDA по умолчанию. Обычный GPIO, PWM, прерывания.') +
      pinRow('D3', 'GPIO0', 'Кнопка FLASH. При старте должен быть HIGH, иначе уйдёт в загрузчик.') +
      pinRow('D4', 'GPIO2', 'Встроенный LED (активный LOW). При старте должен быть HIGH.') +
      pinRow('D5', 'GPIO14', 'SPI SCK, обычный GPIO, PWM.') +
      pinRow('D6', 'GPIO12', 'SPI MISO.') +
      pinRow('D7', 'GPIO13', 'SPI MOSI.') +
      pinRow('D8', 'GPIO15', 'SPI CS. При старте должен быть LOW.') +
      pinRow('A0', 'ADC0', 'Аналог: сам чип 0..1 В; на плате NodeMCU через делитель ~0..3.2 В, analogRead 0..1023.') +
      pinRow('3V3', '— ', 'Выход 3.3 В стабилизатора (до ~600 мА).') +
      pinRow('VIN', '— ', 'Вход 5 В (он же 5V от USB через диод).') +
      pinRow('GND', '— ', 'Общий минус — соединяется со всеми устройствами.') +
      '<tr><td>—</td><td>GPIO6–11</td><td>Заняты flash — не использовать вообще.</td></tr>' +
      '</table>' +
      '<div class="warn">GPIO у ESP8266 не толерантны к 5 В. Всё, что приходит с 5-вольтовых датчиков, сначала пропускаем через делитель или level shifter.</div>' +

      '<h3 id="sec-boards">Платы: сходства и различия</h3>' +
      '<table>' +
      '<tr><th>Плата</th><th>Логика</th><th>WiFi</th><th>АЦП</th><th>Когда брать</th></tr>' +
      '<tr><td>ESP8266 NodeMCU</td><td>3.3 В</td><td>есть</td><td>1 канал, 10 бит</td><td>Основная плата курса: IoT, датчики, веб, OTA.</td></tr>' +
      '<tr><td>ESP32-S3</td><td>3.3 В</td><td>WiFi + BLE</td><td>много каналов, 12 бит</td><td>Когда освободится: BLE, две ядра, FreeRTOS, больше GPIO.</td></tr>' +
      '<tr><td>Arduino Nano / Uno</td><td>5 В</td><td>нет</td><td>6 каналов, 10 бит</td><td>Простая логика, 5-вольтовые датчики, учеба без сети.</td></tr>' +
      '</table>' +

      '<h3 id="sec-pitfalls">Грабли ESP8266</h3>' +
      '<ul>' +
      '<li><b>Плата перезагружается при WiFi</b> — питание: кабель/источник не дают пиковый ток, поставь 470–1000 мкФ на VIN.</li>' +
      '<li><b>Не шьётся</b> — драйвер CP2102/CH340, «зарядный» кабель, скорость 115200/57600, кнопка FLASH на GND при сбросе.</li>' +
      '<li><b>Boot-loop</b> — что-то тянет D3 (GPIO0) или D8 (GPIO15) в «неправильное» состояние на старте.</li>' +
      '<li><b>Датчик не найден по I2C</b> — SDA/SCL перепутаны, нет подтяжки, не тот адрес (OLED 0x3C, BME 0x76/0x77, MPU 0x68).</li>' +
      '<li><b>DHT врёт/возвращает NaN</b> — читаешь чаще, чем раз в 2 с, или не проверяешь isnan().</li>' +
      '<li><b>Плата «умирает» через час</b> — String в loop() фрагментирует кучу, или утечка в библиотеке. Смотри ESP.getFreeHeap().</li>' +
      '<li><b>Exception (28)</b> — переполнение стека/памяти: большие локальные буферы, рекурсия.</li>' +
      '<li><b>Deep sleep не просыпается</b> — не соединены D0 и RST.</li>' +
      '<li><b>Тон работает на D5, но не на D0</b> — D0 без PWM/тонов.</li>' +
      '</ul>' +

      '<h3 id="sec-libs">Библиотеки по темам</h3>' +
      '<table>' +
      '<tr><th>Что</th><th>Библиотека</th></tr>' +
      '<tr><td>DS18B20 / 1-Wire</td><td>OneWire + DallasTemperature</td></tr>' +
      '<tr><td>DHT11/22</td><td>Adafruit DHT + Adafruit Unified Sensor</td></tr>' +
      '<tr><td>BME280 / BMP280</td><td>Adafruit BME280 (+ Adafruit Unified Sensor)</td></tr>' +
      '<tr><td>OLED SSD1306</td><td>Adafruit SSD1306 + Adafruit GFX</td></tr>' +
      '<tr><td>LCD 16×2 (I2C, 0x27)</td><td>LiquidCrystal_I2C</td></tr>' +
      '<tr><td>VL53L0X</td><td>Adafruit VL53L0X</td></tr>' +
      '<tr><td>MPU6050</td><td>Adafruit MPU6050</td></tr>' +
      '<tr><td>WS2812</td><td>Adafruit NeoPixel / FastLED</td></tr>' +
      '<tr><td>JSON</td><td>ArduinoJson (v7)</td></tr>' +
      '<tr><td>MQTT</td><td>PubSubClient</td></tr>' +
      '<tr><td>OTA</td><td>ArduinoOTA (в ядре) / ElegantOTA</td></tr>' +
      '<tr><td>ИК-пульт</td><td>IRremote</td></tr>' +
      '<tr><td>Шаговик</td><td>Stepper / AccelStepper</td></tr>' +
      '</table>' +

      '<h3 id="sec-esptool">Восстановление платы (esptool)</h3>' +
      '<p>Если плата не грузится: зажми FLASH (GPIO0→GND), нажми RST, отпусти FLASH — плата в загрузчике. Дальше:</p>' +
      '<pre class="inline-code" style="display:block;padding:10px 12px;overflow-x:auto">esptool.py --port COM3 erase_flash\nесли надо — прошей образ заново через Arduino IDE или esptool write_flash 0x00000 firmware.bin</pre>' +
      '<p>esptool лежит в папке ядра esp8266: <code>.../packages/esp8266/tools/</code>.</p>' +

      '<h3 id="sec-checks">Быстрые проверки</h3>' +
      '<ul>' +
      '<li>Свободная память: <code>ESP.getFreeHeap()</code>, <code>ESP.getHeapFragmentation()</code>.</li>' +
      '<li>Причина сброса: <code>ESP.getResetReason()</code>.</li>' +
      '<li>Сканер I2C: перебрать адреса 8..127 через <code>Wire.beginTransmission</code>.</li>' +
      '<li>Нагрузка flash: смотреть вывод сборки «Sketch uses … bytes» и «Global variables use …».</li>' +
      '</ul>' +

      '<h3 id="sec-gloss">Словарь терминов</h3>' +
      '<p class="muted">Все слова, которые встречаются в курсе — простыми словами. В тексте этапа они подчёркнуты: нажми на слово и увидишь объяснение.</p>' +
      '<div class="gloss-list">' + GLOSSARY.map(g => '<div class="gloss-item"><b>' + esc(g.term) + '</b><span>' + esc(g.def) + '</span></div>').join('') + '</div>' +
      '<h3 id="sec-credits">Кредиты фото</h3>' +
      ((PHOTOS.credits && PHOTOS.credits.length)
        ? '<ul>' + PHOTOS.credits.map(c => '<li>' + esc(c.what) + ' — ' + esc(c.author) + ', ' + esc(c.license) + (c.source ? ' · <a href="' + esc(c.source) + '" target="_blank" rel="noopener">источник</a>' : '') + '</li>').join('') + '</ul>'
        : '<p class="muted">Фото пока не добавлены — используются векторные картинки. Когда появятся фото (с открытой лицензией), здесь будут авторы и лицензии.</p>') +
      '<p class="to-top-wrap"><a class="to-top" href="#ref-top">↑ К оглавлению</a></p>' +
      '</section>';
  }

  function renderHeader() {
    const total = doneCount();
    const pct = Math.round(total / allDays.length * 100);
    el('progress-label').textContent = 'Этап ' + state.current + ' / 100 · пройдено ' + total;
    el('progress-pct').textContent = pct + '%';
    el('progress-bar').style.width = pct + '%';
    el('kit-count').textContent = state.kit.length;
  }

  function render() {
    const isRef = state.view === 'ref';
    el('layout').classList.toggle('ref-view', isRef);
    document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-pressed', String(t.dataset.view === state.view)));

    if (isRef) {
      el('sidebar').innerHTML = '';
      el('main').innerHTML = refHTML();
      renderHeader();
      return;
    }

    el('sidebar').innerHTML = sidebarHTML();
    renderHeader();
    const cur = byDay[state.current] || allDays[0];
    el('main').innerHTML = isUnlocked(cur) ? dayCardHTML(cur) : lockedHTML(cur);
    bindHandlers();
  }

  function bindRefHandlers() {
    document.querySelectorAll('.pin-row').forEach(row => {
      row.addEventListener('click', () => {
        state.refPin = state.refPin === row.dataset.pin ? '' : row.dataset.pin;
        save();
        const y = window.scrollY;
        render();
        window.scrollTo({ top: y, behavior: 'instant' });
      });
    });
  }

  function renderKit() {
    const list = el('kit-list');
    const cats = {};
    DATA.sensors.forEach(s => { (cats[s.cat] = cats[s.cat] || []).push(s); });
    let html = '';
    Object.keys(cats).sort().forEach(cat => {
      html += '<div class="kit-cat"><h3>' + esc(cat) + '</h3><div class="kit-items">';
      cats[cat].forEach(s => {
        const on = state.kit.includes(s.id);
        html += '<label class="kit-item"><input type="checkbox" data-kit="' + s.id + '"' + (on ? ' checked' : '') + '><span class="tick"></span>' + esc(s.name) + '</label>';
      });
      html += '</div></div>';
    });
    list.innerHTML = html;
    el('kit-selected').textContent = 'Выбрано: ' + state.kit.length;
  }

  function refreshFinish() {
    const day = byDay[state.current];
    const hintEl = el('finish-hint'), btn = el('btn-finish');
    if (!day || !hintEl || !btn) return;
    const qz = day.qz || [];
    const st = (state.quiz || {})[day.d] || [];
    const qdone = qz.filter((_, i) => st[i]).length;
    const ready = !qz.length || qdone === qz.length;
    btn.disabled = !ready;
    hintEl.textContent = qz.length
      ? (ready ? 'Все вопросы решены верно — можно завершить этап.' : 'Ответь на все вопросы верно — осталось ' + (qz.length - qdone) + '.')
      : 'Прочитай теорию, сделай шаги — и завершай этап.';
  }

  function setCurrent(d) {
    state.view = 'course';
    state.current = d;
    save();
    render();
  }

  function bindHandlers() {
    document.querySelectorAll('.board-btn').forEach(b => {
      b.addEventListener('click', () => { state.board = b.dataset.board; save(); render(); });
    });
    document.querySelectorAll('[data-board-view]').forEach(b => {
      b.addEventListener('click', () => { state.boardView = b.dataset.boardView; save(); render(); });
    });
    document.querySelectorAll('.day-btn').forEach(b => {
      b.addEventListener('click', () => {
        if (b.classList.contains('locked')) return;
        setCurrent(+b.dataset.day);
      });
    });
    // вопросы: клик по варианту — сразу верно/неверно + объяснение
    document.querySelectorAll('.qz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const day = byDay[state.current];
        if (!day || !day.qz) return;
        const qi = +btn.dataset.qi, oi = +btn.dataset.oi;
        const item = day.qz[qi];
        const box = document.getElementById('qz-' + qi);
        if (!item || !box) return;
        if (!state.quiz) state.quiz = {};
        if (!state.quiz[day.d]) state.quiz[day.d] = [];
        const correct = oi === item.a;
        const opts = Array.from(box.querySelectorAll('.qz-opt'));
        opts.forEach(b => b.classList.remove('good', 'bad'));
        box.querySelectorAll('.qz-why').forEach(w => { w.hidden = false; });
        const whyEl = box.querySelector('.qz-why');
        if (correct) {
          btn.classList.add('good');
          opts.forEach(b => { b.disabled = true; if (+b.dataset.oi === item.a) b.classList.add('good'); });
          box.classList.add('ok');
          whyEl.innerHTML = '<b>Верно.</b> ' + linkTerms(item.why || '');
          state.quiz[day.d][qi] = true;
          save();
          refreshFinish();
        } else {
          btn.classList.add('bad');
          const right = box.querySelector('.qz-opt[data-oi="' + item.a + '"]');
          if (right) right.classList.add('good');
          whyEl.innerHTML = '<b>Неверно.</b> ' + linkTerms(item.why || '') + ' Правильный вариант подсвечен — нажми на него.';
        }
      });
    });

    // дневник этапа
    const diary = el('diary');
    if (diary) {
      diary.addEventListener('input', () => {
        const day = byDay[state.current];
        if (!day) return;
        if (!state.notes) state.notes = {};
        state.notes[day.d] = diary.value;
        state.savedAt = Date.now();
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
        schedulePush();
      });
    }

    const btn = el('btn-finish');
    if (btn) {
      btn.addEventListener('click', () => {
        const day = byDay[state.current];
        state.done[day.d] = { at: Date.now() };
        save();
        const next = Math.min(100, day.d + 1);
        state.current = next;
        save(); render();
      });
    }
    const reopen = el('btn-reopen');
    if (reopen) {
      reopen.addEventListener('click', () => {
        const day = byDay[state.current];
        delete state.done[day.d];
        save(); render();
      });
    }
    const copyBtn = document.querySelector('[data-copy]');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = copyBtn.parentElement.querySelector('pre').textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => { copyBtn.textContent = 'скопировано'; }).catch(() => { copyBtn.textContent = 'не удалось'; });
        } else {
          const ta = document.createElement('textarea');
          ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); copyBtn.textContent = 'скопировано'; } catch (e) { copyBtn.textContent = 'не удалось'; }
          document.body.removeChild(ta);
        }
      });
    }
    const prev = el('btn-goto-prev');
    if (prev) prev.addEventListener('click', () => setCurrent(+prev.dataset.day));
  }

  // ---------- модалка комплекта ----------

  function openKit() { renderKit(); el('kit-modal').hidden = false; }
  function closeKit() { el('kit-modal').hidden = true; }

  // ---------- всплывашка «объяснение термина» ----------

  function showTerm(termName) {
    const g = GLOSSARY.find(x => x.term === termName);
    if (!g) return;
    el('term-pop-title').textContent = g.term;
    el('term-pop-body').textContent = g.def;
    el('term-pop').hidden = false;
  }
  function hideTerm() { el('term-pop').hidden = true; }

  document.addEventListener('click', e => {
    const t = e.target.closest ? e.target.closest('.term') : null;
    if (t) { e.preventDefault(); showTerm(t.dataset.term); return; }
    if (el('term-pop').hidden) return;
    if (!e.target.closest || !e.target.closest('#term-pop')) hideTerm();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') hideTerm();
    const a = document.activeElement;
    if (a && a.classList && a.classList.contains('term') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); showTerm(a.dataset.term);
    }
  });
  el('term-pop-close').addEventListener('click', (e) => { e.stopPropagation(); hideTerm(); });

  // ---------- лайтбокс: клик по фото — увеличить ----------

  function openLightbox(pw) {
    const body = el('lightbox-body');
    body.innerHTML = '';
    body.appendChild(pw.cloneNode(true));
    el('lightbox').hidden = false;
  }
  function closeLightbox() {
    el('lightbox').hidden = true;
    el('lightbox-body').innerHTML = '';
  }

  document.addEventListener('click', e => {
    if (!el('lightbox').hidden) {
      const inPhoto = e.target.closest && e.target.closest('#lightbox-body .photo-wrap');
      if (!inPhoto || (e.target.closest && e.target.closest('.lightbox-close'))) closeLightbox();
      return;
    }
    const pw = e.target.closest ? e.target.closest('.photo-wrap') : null;
    if (pw) { e.preventDefault(); openLightbox(pw); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
  el('lightbox-close').addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });

  // ---------- вход по паролю и синхронизация (Cloudflare Worker + KV) ----------

  async function syncFetch(path, opts) {
    let lastErr = null;
    for (let i = 0; i < SYNC_APIS.length; i++) {
      const ctl = new AbortController();
      const tm = setTimeout(() => ctl.abort(), 9000);
      try {
        const r = await fetch(SYNC_APIS[i] + path, Object.assign({}, opts || {}, { signal: ctl.signal }));
        return r;
      } catch (e) {
        lastErr = e;
      } finally {
        clearTimeout(tm);
      }
    }
    throw lastErr || new Error('network');
  }

  function setSyncPill(mode) {
    const p = el('sync-pill');
    if (!p) return;
    p.className = 'sync-pill' + (mode ? ' ' + mode : '');
    if (mode === 'ok') { p.textContent = '✓ синхрон'; p.title = 'Прогресс сохранён на сервере и синхронизирован между устройствами'; }
    else if (mode === 'saving') { p.textContent = '…'; p.title = 'Сохраняю на сервер…'; }
    else if (mode === 'offline') { p.textContent = 'офлайн'; p.title = 'Нет связи с сервером — прогресс пока хранится в этом браузере'; }
    else if (mode === 'error') { p.textContent = 'ошибка'; p.title = 'Сервер не принял сохранение, попробуем ещё раз при следующем действии'; }
    else { p.textContent = '…'; }
  }

  // Объединение прогресса двух устройств: отметки, шаги и комплект — по объединению (ничего не теряется),
  // текущие настройки (этап, плата, вид) — от того, кто сохранил позже.
  function mergeSync(local, remote) {
    if (!remote || typeof remote !== 'object') return { state: local, changed: false };
    const j = x => JSON.stringify(x);
    const out = Object.assign({}, local);
    let changed = false;

    // Сброс с сервера (чистка тестовых отметок): если resetAt на сервере новее локального —
    // берём состояние сервера целиком и стираем локальный прогресс.
    const remoteReset = +remote.resetAt || 0;
    const localReset = +local.resetAt || 0;
    if (remoteReset > localReset) {
      const clean = Object.assign({ done: {}, started: {}, steps: {}, quiz: {}, notes: {} }, remote, { resetAt: remoteReset });
      return { state: clean, changed: true };
    }

    const done = Object.assign({}, remote.done || {});
    Object.keys(local.done || {}).forEach(k => {
      const a = local.done[k], b = done[k];
      if (!b || ((a && a.at) || 0) >= ((b && b.at) || 0)) done[k] = a;
    });
    if (j(done) !== j(local.done || {})) changed = true;
    out.done = done;

    const started = Object.assign({}, remote.started || {});
    Object.keys(local.started || {}).forEach(k => {
      const a = local.started[k], b = started[k];
      if (b == null || (a != null && a < b)) started[k] = a;
    });
    if (j(started) !== j(local.started || {})) changed = true;
    out.started = started;

    const kit = Array.from(new Set([].concat(local.kit || [], remote.kit || [])));
    if (kit.length !== (local.kit || []).length) changed = true;
    out.kit = kit;
    out.kitSeeded = true;

    const steps = {};
    const days = Array.from(new Set(Object.keys(local.steps || {}).concat(Object.keys(remote.steps || {}))));
    days.forEach(d => {
      const a = (local.steps || {})[d] || [], b = (remote.steps || {})[d] || [];
      const arr = a.slice();
      for (let i = 0; i < b.length; i++) arr[i] = !!(arr[i] || b[i]);
      steps[d] = arr;
    });
    if (j(steps) !== j(local.steps || {})) changed = true;
    out.steps = steps;

    // ответы на вопросы: верно, если хоть на одном устройстве вопрос решён верно
    const quiz = {};
    const qdays = Array.from(new Set(Object.keys(local.quiz || {}).concat(Object.keys(remote.quiz || {}))));
    qdays.forEach(d => {
      const a = (local.quiz || {})[d] || [], b = (remote.quiz || {})[d] || [];
      const arr = a.slice();
      for (let i = 0; i < b.length; i++) arr[i] = !!(arr[i] || b[i]);
      quiz[d] = arr;
    });
    if (j(quiz) !== j(local.quiz || {})) changed = true;
    out.quiz = quiz;

    // дневник: при конфликте берём текст с устройства, которое сохранило позже
    const newerSide = (remote.savedAt || 0) > (local.savedAt || 0);
    const notes = {};
    const ndays = Array.from(new Set(Object.keys(local.notes || {}).concat(Object.keys(remote.notes || {}))));
    ndays.forEach(d => {
      const a = (local.notes || {})[d], b = (remote.notes || {})[d];
      if (a == null || a === '') notes[d] = b;
      else if (b == null || b === '') notes[d] = a;
      else notes[d] = newerSide ? b : a;
    });
    if (j(notes) !== j(local.notes || {})) changed = true;
    out.notes = notes;

    if ((remote.savedAt || 0) > (local.savedAt || 0)) {
      ['current', 'board', 'boardView', 'refPin', 'view'].forEach(k => {
        if (remote[k] != null && remote[k] !== local[k]) { out[k] = remote[k]; changed = true; }
      });
    }
    out.savedAt = Math.max(local.savedAt || 0, remote.savedAt || 0);
    out.resetAt = Math.max(localReset, remoteReset);
    return { state: out, changed };
  }

  async function pushNow() {
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    if (!syncKey) return;
    try {
      const r = await syncFetch('/state?key=' + encodeURIComponent(syncKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: state }),
        keepalive: true
      });
      setSyncPill(r.ok ? 'ok' : 'error');
    } catch (e) {
      setSyncPill('offline');
    }
  }

  function schedulePush() {
    if (!syncKey) return;
    setSyncPill('saving');
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(pushNow, 900);
  }

  async function pullRemote() {
    if (!syncKey) return;
    try {
      const r = await syncFetch('/state?key=' + encodeURIComponent(syncKey), { cache: 'no-store' });
      if (r.status === 403) {
        // ключ устарел (пароль сменили) — забываем вход и просим пароль
        try { localStorage.removeItem(KEY_STORE); } catch (e) {}
        syncKey = '';
        openGate();
        gateShowErr('Вход устарел — введи пароль ещё раз');
        return;
      }
      if (!r.ok) { setSyncPill('error'); return; }
      const jr = await r.json();
      if (!jr || !jr.ok) return;
      if (!jr.state) { await pushNow(); return; }
      const m = mergeSync(state, jr.state);
      if (m.changed) {
        Object.assign(state, m.state);
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
        render();
        schedulePush();
      } else {
        setSyncPill('ok');
      }
    } catch (e) {
      setSyncPill('offline');
    }
  }

  function openGate() {
    document.body.classList.add('gate-open');
    el('gate').hidden = false;
    setTimeout(() => { const i = el('gate-pass'); if (i) i.focus(); }, 60);
  }
  function closeGate() {
    el('gate').hidden = true;
    document.body.classList.remove('gate-open');
  }
  function gateShowErr(text) {
    const e = el('gate-err');
    e.textContent = text || '';
    e.hidden = !text;
  }

  async function gateSubmit(ev) {
    if (ev) ev.preventDefault();
    const inp = el('gate-pass');
    const pw = inp.value;
    if (!pw) { gateShowErr('Введи пароль'); return; }
    const btn = el('gate-btn');
    btn.disabled = true;
    btn.textContent = 'Проверяю…';
    gateShowErr('');
    try {
      const r = await syncFetch('/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw })
      });
      let jr = null;
      try { jr = await r.json(); } catch (err) {}
      if (r.ok && jr && jr.ok && jr.key) {
        syncKey = jr.key;
        try { localStorage.setItem(KEY_STORE, syncKey); } catch (e) {}
        inp.value = '';
        closeGate();
        setSyncPill('saving');
        await pullRemote();
        pushNow();
      } else if (r.status === 401) {
        gateShowErr('Неверный пароль');
        inp.select();
      } else {
        gateShowErr('Сервер ответил ошибкой — попробуй ещё раз');
      }
    } catch (err) {
      gateShowErr('Нет связи с сервером — проверь интернет и попробуй снова');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Войти';
    }
  }
  el('gate-form').addEventListener('submit', gateSubmit);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && syncKey && Date.now() - pullAt > 8000) {
      pullAt = Date.now();
      pullRemote();
    }
  });
  window.addEventListener('focus', () => {
    if (syncKey && Date.now() - pullAt > 8000) {
      pullAt = Date.now();
      pullRemote();
    }
  });
  window.addEventListener('pagehide', () => { if (syncKey && pushTimer) pushNow(); });

  // ---------- вкладки ----------

  document.querySelectorAll('.tab').forEach(t => {
    t.addEventListener('click', () => { state.view = t.dataset.view; save(); render(); });
  });

  // ---------- тема (тёмная по умолчанию, светлая по кнопке) ----------

  function syncThemeBtn() {
    const dark = document.documentElement.dataset.theme !== 'light';
    const b = el('btn-theme');
    if (b) {
      b.textContent = dark ? '☀' : '☾';
      b.title = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
      b.setAttribute('aria-label', b.title);
    }
  }
  el('btn-theme').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('arduino100_theme', next); } catch (e) {}
    syncThemeBtn();
  });
  syncThemeBtn();

  // ---------- инициализация ----------

  el('btn-kit').addEventListener('click', openKit);
  el('kit-close').addEventListener('click', closeKit);
  el('kit-ok').addEventListener('click', closeKit);
  el('kit-clear').addEventListener('click', () => {
    if (!confirm('Очистить список комплекта?')) return;
    state.kit = []; save(); renderKit(); render();
  });
  el('kit-list').addEventListener('change', e => {
    const inp = e.target.closest('input[data-kit]');
    if (!inp) return;
    const id = inp.dataset.kit;
    const i = state.kit.indexOf(id);
    if (inp.checked && i === -1) state.kit.push(id);
    if (!inp.checked && i !== -1) state.kit.splice(i, 1);
    save();
    el('kit-selected').textContent = 'Выбрано: ' + state.kit.length;
    el('kit-count').textContent = state.kit.length;
    render();
  });
  document.addEventListener('click', e => { if (e.target === el('kit-modal')) closeKit(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el('kit-modal').hidden) closeKit(); });

  if (!byDay[state.current]) state.current = 1;
  state.view = 'course';
  render();

  // Автовход: если вход уже запомнен — пароль не спрашиваем; иначе показываем гейт.
  (function autoLogin() {
    let saved = '';
    try { saved = localStorage.getItem(KEY_STORE) || ''; } catch (e) {}
    if (saved) {
      syncKey = saved;
      closeGate();
      setSyncPill('saving');
      pullRemote();
    } else {
      openGate();
    }
  })();

  window.__arduino100 = { state, save };
})();
