(function () {
  'use strict';

  const DATA = window.COURSE_DATA;
  const KEY = 'arduino100_v2';
  const state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (!s.view) s.view = 'course';
        if (!s.board) s.board = 'esp8266';
        return s;
      }
    } catch (e) {}
    return { done: {}, started: {}, current: 1, kit: [], board: 'esp8266', steps: {}, view: 'course' };
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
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
    const steps = stepsState(day);
    const checked = steps.filter(Boolean).length;
    const elapsedS = elapsed(day);
    const need = minNeeded(day);
    const ready = checked === day.st.length && elapsedS >= need;

    let html = '';
    html += '<article class="day-card">';
    html += '<div class="day-top">';
    html += '<div class="day-meta"><span>День <b>' + day.d + '</b> / 100</span><span class="dot">·</span><span>Фаза ' + (DATA.phases.find(p => p.days.includes(day)) || {}).id + '</span><span class="dot">·</span><span>' + day.min + ' мин минимум</span></div>';
    html += '<h1 class="day-title">' + esc(day.t) + '</h1>';
    html += '<p class="day-goal">' + esc(day.g) + '</p>';
    html += chipsHTML(day);
    html += '</div>';

    const simple = (EXTRAS.simple || {})[day.d];
    if (simple) {
      html += '<div class="section simple-box"><h4>Простыми словами</h4><p>' + linkTerms(simple) + '</p></div>';
    }

    html += '<div class="section"><h4>Как это работает</h4><p class="theory">' + linkTerms(day.th) + '</p></div>';

    if (day.w || day.comp) {
      html += '<div class="section"><h4>Макетная плата · схема</h4><div class="bb-wrap">' + breadboardSVG(day, state.board) + '</div>';
      html += '<div class="wire-legend">';
      parseWiring(day.w).forEach((w, i) => {
        html += '<span><i style="background:' + WIRE_COLORS[i % WIRE_COLORS.length] + '"></i>' + esc(boardPinLabel(state.board, w.board)) + ' → ' + esc(w.sensor) + '</span>';
      });
      html += '</div>';
      html += '<p class="bb-caption">Провод из платы идёт в верхнюю половину макетки одного числового столбца, провод модуля — в ту же половину. Цвет = соединение. На ESP8266 подписи пинов даны как D-пин · GPIO.</p></div>';
    }

    if (day.code) {
      html += '<div class="section"><h4>Код · основа</h4><div class="code-block"><button type="button" class="copy-btn" data-copy>копировать</button><pre>' + esc(day.code) + '</pre></div></div>';
    }

    html += '<div class="section"><h4>Шаги · сделай сам</h4><ol class="steps">';
    day.st.forEach((st, i) => {
      const on = !!steps[i];
      html += '<li><label class="step"><input type="checkbox" data-step="' + i + '"' + (on ? ' checked' : '') + '><span>' + linkTerms(st) + '</span></label></li>';
    });
    html += '</ol></div>';

    if (day.task) {
      html += '<div class="section"><h4>Задача дня</h4><div class="task-box">' + linkTerms(day.task) + '</div></div>';
    }

    if (day.quiz) {
      html += '<div class="section"><h4>Самопроверка</h4><details class="quiz"><summary><span><b>' + linkTerms(day.quiz.q) + '</b></span></summary><div class="quiz-answer">' + linkTerms(day.quiz.a) + '</div></details></div>';
    }

    if (done) {
      html += '<div class="finish"><div class="finish-left"><div class="day-done-note">✓ День пройден</div></div>';
      html += '<div class="finish-hint">Потрачено времени: ' + fmt(elapsedS) + '. Следующий день открыт.</div>';
      html += '<button type="button" class="btn ghost" id="btn-reopen">Открыть ещё раз</button></div>';
    } else {
      const missingSteps = day.st.length - checked;
      const rem = Math.max(0, need - elapsedS);
      let hint;
      if (missingSteps > 0) hint = 'Осталось сделать ' + missingSteps + ' шаг(ов).';
      else if (rem > 0) hint = 'Осталось подождать ' + fmt(rem) + '.';
      else hint = 'Можно завершить день.';
      html += '<div class="finish"><div class="finish-left timer"><small>время в дне</small><b id="timer-val">' + fmt(elapsedS) + '</b></div>';
      html += '<div class="finish-hint">' + esc(hint) + ' <span class="muted">· минимум ' + day.min + ' мин</span></div>';
      html += '<button type="button" class="btn" id="btn-finish"' + (ready ? '' : ' disabled') + '>Завершить день</button></div>';
    }

    html += '</article>';
    return html;
  }

  function lockedHTML(day) {
    const prev = day.d - 1;
    return '<div class="locked-card">' +
      '<div class="big-num">' + (day.d < 10 ? '0' + day.d : day.d) + '</div>' +
      '<h2>' + esc(day.t) + '</h2>' +
      '<p>День ' + day.d + ' открыт, когда пройдёшь день ' + prev + ' и отметишь его завершённым. Так курс не пройдёшь за пару часов — и это задумано.</p>' +
      '<button type="button" class="btn ghost" id="btn-goto-prev" data-day="' + prev + '">Перейти к дню ' + prev + '</button>' +
      '</div>';
  }

  function refHTML() {
    return '<section class="ref">' +
      '<h2>Справочник</h2>' +
      '<p class="ref-lead">Шпаргалки по ESP8266, отшельникам и грабли. Всё то, что хочется подсмотреть в середине дня.</p>' +

      '<h3>Пины NodeMCU ESP8266</h3>' +
      '<table>' +
      '<tr><th>Пин</th><th>GPIO</th><th>Особенность</th></tr>' +
      '<tr><td>D0</td><td>GPIO16</td><td>Только для wake из deep sleep. Нет PWM/прерываний/INPUT_PULLUP.</td></tr>' +
      '<tr><td>D1</td><td>GPIO5</td><td>SCL по умолчанию. Обычный GPIO, PWM, прерывания.</td></tr>' +
      '<tr><td>D2</td><td>GPIO4</td><td>SDA по умолчанию. Обычный GPIO, PWM, прерывания.</td></tr>' +
      '<tr><td>D3</td><td>GPIO0</td><td>Кнопка FLASH. При старте должен быть HIGH, иначе уйдёт в загрузчик.</td></tr>' +
      '<tr><td>D4</td><td>GPIO2</td><td>Встроенный LED (активный LOW). При старте должен быть HIGH.</td></tr>' +
      '<tr><td>D5</td><td>GPIO14</td><td>SPI SCK, обычный GPIO, PWM.</td></tr>' +
      '<tr><td>D6</td><td>GPIO12</td><td>SPI MISO.</td></tr>' +
      '<tr><td>D7</td><td>GPIO13</td><td>SPI MOSI.</td></tr>' +
      '<tr><td>D8</td><td>GPIO15</td><td>SPI CS. При старте должен быть LOW.</td></tr>' +
      '<tr><td>A0</td><td>ADC0</td><td>Аналог: сам чип 0..1 В; на плате NodeMCU через делитель ~0..3.2 В, analogRead 0..1023.</td></tr>' +
      '<tr><td>—</td><td>GPIO6–11</td><td>Заняты flash — не использовать вообще.</td></tr>' +
      '</table>' +
      '<div class="warn">GPIO у ESP8266 не толерантны к 5 В. Всё, что приходит с 5-вольтовых датчиков, сначала пропускаем через делитель или level shifter.</div>' +

      '<h3>Платы: сходства и различия</h3>' +
      '<table>' +
      '<tr><th>Плата</th><th>Логика</th><th>WiFi</th><th>АЦП</th><th>Когда брать</th></tr>' +
      '<tr><td>ESP8266 NodeMCU</td><td>3.3 В</td><td>есть</td><td>1 канал, 10 бит</td><td>Основная плата курса: IoT, датчики, веб, OTA.</td></tr>' +
      '<tr><td>ESP32-S3</td><td>3.3 В</td><td>WiFi + BLE</td><td>много каналов, 12 бит</td><td>Когда освободится: BLE, две ядра, FreeRTOS, больше GPIO.</td></tr>' +
      '<tr><td>Arduino Nano / Uno</td><td>5 В</td><td>нет</td><td>6 каналов, 10 бит</td><td>Простая логика, 5-вольтовые датчики, учеба без сети.</td></tr>' +
      '</table>' +

      '<h3>Грабли ESP8266</h3>' +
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

      '<h3>Библиотеки по темам</h3>' +
      '<table>' +
      '<tr><th>Что</th><th>Библиотека</th></tr>' +
      '<tr><td>DS18B20 / 1-Wire</td><td>OneWire + DallasTemperature</td></tr>' +
      '<tr><td>DHT11/22</td><td>Adafruit DHT + Adafruit Unified Sensor</td></tr>' +
      '<tr><td>BME280 / BMP280</td><td>Adafruit BME280 (+ Adafruit Unified Sensor)</td></tr>' +
      '<tr><td>OLED SSD1306</td><td>Adafruit SSD1306 + Adafruit GFX</td></tr>' +
      '<tr><td>LCD1602 I2C</td><td>LiquidCrystal_I2C</td></tr>' +
      '<tr><td>VL53L0X</td><td>Adafruit VL53L0X</td></tr>' +
      '<tr><td>MPU6050</td><td>Adafruit MPU6050</td></tr>' +
      '<tr><td>WS2812</td><td>Adafruit NeoPixel / FastLED</td></tr>' +
      '<tr><td>JSON</td><td>ArduinoJson (v7)</td></tr>' +
      '<tr><td>MQTT</td><td>PubSubClient</td></tr>' +
      '<tr><td>OTA</td><td>ArduinoOTA (в ядре) / ElegantOTA</td></tr>' +
      '<tr><td>ИК-пульт</td><td>IRremote</td></tr>' +
      '<tr><td>Шаговик</td><td>Stepper / AccelStepper</td></tr>' +
      '</table>' +

      '<h3>Восстановление платы (esptool)</h3>' +
      '<p>Если плата не грузится: зажми FLASH (GPIO0→GND), нажми RST, отпусти FLASH — плата в загрузчике. Дальше:</p>' +
      '<pre class="inline-code" style="display:block;padding:10px 12px;overflow-x:auto">esptool.py --port COM3 erase_flash\nесли надо — прошей образ заново через Arduino IDE или esptool write_flash 0x00000 firmware.bin</pre>' +
      '<p>esptool лежит в папке ядра esp8266: <code>.../packages/esp8266/tools/</code>.</p>' +

      '<h3>Быстрые проверки</h3>' +
      '<ul>' +
      '<li>Свободная память: <code>ESP.getFreeHeap()</code>, <code>ESP.getHeapFragmentation()</code>.</li>' +
      '<li>Причина сброса: <code>ESP.getResetReason()</code>.</li>' +
      '<li>Сканер I2C: перебрать адреса 8..127 через <code>Wire.beginTransmission</code>.</li>' +
      '<li>Нагрузка flash: смотреть вывод сборки «Sketch uses … bytes» и «Global variables use …».</li>' +
      '</ul>' +

      '<h3>Словарь терминов</h3>' +
      '<p class="muted">Все слова, которые встречаются в курсе — простыми словами. В тексте дня они подчёркнуты: нажми на слово и увидишь объяснение.</p>' +
      '<div class="gloss-list">' + GLOSSARY.map(g => '<div class="gloss-item"><b>' + esc(g.term) + '</b><span>' + esc(g.def) + '</span></div>').join('') + '</div>' +
      '</section>';
  }

  function renderHeader() {
    const total = doneCount();
    const pct = Math.round(total / allDays.length * 100);
    el('progress-label').textContent = 'День ' + state.current + ' / 100 · пройдено ' + total;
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

  function setCurrent(d) {
    state.view = 'course';
    state.current = d;
    if (!state.started[d] && !state.done[d]) state.started[d] = Date.now();
    save();
    render();
  }

  function bindHandlers() {
    document.querySelectorAll('.board-btn').forEach(b => {
      b.addEventListener('click', () => { state.board = b.dataset.board; save(); render(); });
    });
    document.querySelectorAll('.day-btn').forEach(b => {
      b.addEventListener('click', () => {
        if (b.classList.contains('locked')) return;
        setCurrent(+b.dataset.day);
      });
    });
    document.querySelectorAll('[data-step]').forEach(inp => {
      inp.addEventListener('change', () => {
        const day = byDay[state.current];
        stepsState(day)[+inp.dataset.step] = inp.checked;
        save();
        render();
      });
    });
    const btn = el('btn-finish');
    if (btn) {
      btn.addEventListener('click', () => {
        const day = byDay[state.current];
        state.done[day.d] = { at: Date.now() };
        save();
        const next = Math.min(100, day.d + 1);
        state.current = next;
        if (!state.started[next] && !state.done[next]) state.started[next] = Date.now();
        save(); render();
      });
    }
    const reopen = el('btn-reopen');
    if (reopen) {
      reopen.addEventListener('click', () => {
        const day = byDay[state.current];
        delete state.done[day.d];
        state.started[day.d] = Date.now();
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

  // ---------- таймер ----------

  function tick() {
    if (state.view !== 'course') return;
    const day = byDay[state.current];
    if (!day || state.done[day.d]) return;
    const elTimer = el('timer-val');
    if (!elTimer) return;
    const s = elapsed(day);
    elTimer.textContent = fmt(s);
    const need = minNeeded(day);
    const btn = el('btn-finish');
    if (!btn) return;
    const checked = stepsState(day).filter(Boolean).length;
    const missingSteps = day.st.length - checked;
    const rem = Math.max(0, need - s);
    btn.disabled = !(checked === day.st.length && rem === 0);
    const hint = btn.parentElement.querySelector('.finish-hint');
    if (hint) {
      let text;
      if (missingSteps > 0) text = 'Осталось сделать ' + missingSteps + ' шаг(ов).';
      else if (rem > 0) text = 'Осталось подождать ' + fmt(rem) + '.';
      else text = 'Можно завершить день.';
      hint.innerHTML = esc(text) + ' <span class="muted">· минимум ' + day.min + ' мин</span>';
    }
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

  // ---------- вкладки ----------

  document.querySelectorAll('.tab').forEach(t => {
    t.addEventListener('click', () => { state.view = t.dataset.view; save(); render(); });
  });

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

  setCurrent(state.current || 1);
  setInterval(tick, 1000);

  window.__arduino100 = { state, save };
})();
