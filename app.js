(function () {
  'use strict';

  const DATA = window.COURSE_DATA;
  const KEY = 'arduino100_v1';
  const state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { done: {}, started: {}, current: 1, kit: [], board: 'esp32s3', steps: {} };
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  const allDays = DATA.phases.flatMap(p => p.days);
  const byDay = {};
  allDays.forEach(d => { byDay[d.d] = d; });

  const boardNames = Object.fromEntries(DATA.boards.map(b => [b.id, b.name]));
  const sensorName = id => (DATA.sensors.find(s => s.id === id) || { name: id }).name;
  const sensorCat = id => (DATA.sensors.find(s => s.id === id) || { cat: 'Прочее' }).cat;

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

  // ---------- макетная плата ----------

  const BOARD_PINS = {
    esp32s3: {
      '3V3': '3V3', '5V': '5V (USB)', 'GND': 'GND', 'VIN': '5V (USB)',
      'A0': 'GPIO1 (ADC1)', 'SDA': 'GPIO8', 'SCL': 'GPIO9',
      'MOSI': 'GPIO11', 'MISO': 'GPIO13', 'SCK': 'GPIO12', 'CS': 'GPIO10',
      'TX': 'GPIO43', 'RX': 'GPIO44'
    },
    esp8266: {
      '3V3': '3V3', '5V': 'VIN', 'GND': 'GND', 'VIN': 'VIN',
      'A0': 'A0', 'SDA': 'D2', 'SCL': 'D1',
      'MOSI': 'D7', 'MISO': 'D6', 'SCK': 'D5', 'CS': 'D8',
      'TX': 'TX', 'RX': 'RX'
    },
    nano: {
      '3V3': '3V3', '5V': '5V', 'GND': 'GND', 'VIN': 'VIN',
      'A0': 'A0', 'SDA': 'A4', 'SCL': 'A5',
      'MOSI': 'D11', 'MISO': 'D12', 'SCK': 'D13', 'CS': 'D10',
      'TX': 'D1', 'RX': 'D0'
    },
    uno: {
      '3V3': '3V3', '5V': '5V', 'GND': 'GND', 'VIN': 'VIN',
      'A0': 'A0', 'SDA': 'A4', 'SCL': 'A5',
      'MOSI': 'D11', 'MISO': 'D12', 'SCK': 'D13', 'CS': 'D10',
      'TX': 'D1', 'RX': 'D0'
    }
  };

  function boardPinLabel(boardId, logical) {
    const map = BOARD_PINS[boardId] || BOARD_PINS.esp32s3;
    if (map[logical]) return map[logical];
    const m = logical.match(/^D(\d+)$/);
    if (m) {
      const n = m[1];
      if (boardId === 'esp32s3') return 'GPIO' + n;
      return 'D' + n;
    }
    return logical;
  }

  const WIRE_COLORS = ['#e4572e', '#1c1c19', '#3f83d1', '#e0a33c', '#57c08a', '#9b59b6'];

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
    const n = wires.length;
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
    const wireSvgs = [];
    wires.forEach((w, i) => {
      const color = WIRE_COLORS[i % WIRE_COLORS.length];
      const col = Math.min(i * 2, NI - 4);
      const x = colX(col);
      const bY = 126 + i * 38;
      const sY = 126 + i * 38;
      const bx = 218, sx = 806;
      const bLab = boardPinLabel(boardId, w.board);
      pinSvgs.push(
        '<rect x="196" y="' + (bY - 10) + '" width="38" height="20" rx="4" class="hb-pad-blue"/>' +
        '<text x="215" y="' + (bY + 4) + '" text-anchor="middle" class="hb-pad-txt">' + esc(bLab) + '</text>' +
        '<rect x="806" y="' + (sY - 10) + '" width="38" height="20" rx="4" class="hb-pad-red"/>' +
        '<text x="825" y="' + (sY + 4) + '" text-anchor="middle" class="hb-pad-txt">' + esc(w.sensor) + '</text>'
      );
      wireSvgs.push(
        '<path d="M 234 ' + bY + ' C 292 ' + bY + ', ' + (x - 18) + ' ' + (topY + 14) + ', ' + x + ' ' + (topY + 6) + '" stroke="' + color + '" stroke-width="4" fill="none" stroke-linecap="round"/>'
      );
      // wire to sensor side of same column (bottom half of top strip)
      wireSvgs.push(
        '<path d="M 790 ' + sY + ' C 726 ' + sY + ', ' + (x + 18) + ' ' + (bottomY + 34) + ', ' + x + ' ' + (bottomY + 46) + '" stroke="' + color + '" stroke-width="4" fill="none" stroke-linecap="round"/>'
      );
      wireSvgs.push(
        '<rect x="' + (x - 9) + '" y="' + (topY - 12) + '" width="18" height="128" rx="5" fill="' + color + '" opacity="0.12"/>' +
        '<circle cx="' + x + '" cy="' + (topY + 6) + '" r="4" fill="' + color + '"/>' +
        '<circle cx="' + x + '" cy="' + (bottomY + 46) + '" r="4" fill="' + color + '"/>'
      );
      wireSvgs[wireSvgs.length - 1] = wireSvgs[wireSvgs.length - 1].replace('/>', '/>');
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
      '<text x="810" y="86" class="hb-board-name" style="font-size:15px">' + esc(compName || 'модуль').slice(0, 20) + '</text>' +
      '<text x="810" y="104" class="hb-board-sub">датчик / модуль</text>' +
      pinSvgs.join('') + wireSvgs.join('') +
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

    const pct = Math.min(100, Math.round((elapsedS / need) * 100));

    let html = '';
    html += '<article class="day-card">';
    html += '<div class="day-top">';
    html += '<div class="day-meta"><span>День <b>' + day.d + '</b> / 100</span><span class="dot">·</span><span>Фаза ' + (DATA.phases.find(p => p.days.includes(day)) || {}).id + '</span><span class="dot">·</span><span>' + day.min + ' мин минимум</span></div>';
    html += '<h1 class="day-title">' + esc(day.t) + '</h1>';
    html += '<p class="day-goal">' + esc(day.g) + '</p>';
    html += chipsHTML(day);
    html += '</div>';

    html += '<div class="section"><h4>Теория</h4><p class="theory">' + esc(day.th) + '</p></div>';

    if (day.w || day.comp) {
      html += '<div class="section"><h4>Макетная плата · схема</h4><div class="bb-wrap">' + breadboardSVG(day, state.board) + '</div>';
      html += '<div class="wire-legend">';
      parseWiring(day.w).forEach((w, i) => {
        html += '<span><i style="background:' + WIRE_COLORS[i % WIRE_COLORS.length] + '"></i>' + esc(boardPinLabel(state.board, w.board)) + ' → ' + esc(w.sensor) + '</span>';
      });
      html += '</div>';
      html += '<p class="bb-caption">Провод из платы идёт в верхнюю половину макетки одного числового столбца, провод модуля — в ту же половину. Цвет = соединение. На ESP32-S3 GPIO определён по номеру.</p></div>';
    }

    if (day.code) {
      html += '<div class="section"><h4>Код · основа</h4><div class="code-block"><button type="button" class="copy-btn" data-copy>копировать</button><pre>' + esc(day.code) + '</pre></div></div>';
    }

    html += '<div class="section"><h4>Шаги · сделай сам</h4><ol class="steps">';
    day.st.forEach((st, i) => {
      const on = !!steps[i];
      html += '<li><label class="step"><input type="checkbox" data-step="' + i + '"' + (on ? ' checked' : '') + '><span>' + esc(st) + '</span></label></li>';
    });
    html += '</ol></div>';

    if (day.task) {
      html += '<div class="section"><h4>Задача дня</h4><div class="task-box">' + esc(day.task) + '</div></div>';
    }

    if (done) {
      html += '<div class="finish"><div class="finish-left"><div class="day-done-note">✓ День пройден</div></div>';
      html += '<div class="finish-hint">Потрат времени: ' + fmt(elapsedS) + '. За следующий день иди дальше — следующее открыто.</div>';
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
      '<p>День ' + day.d + ' открыт, когда ты пройдёшь день ' + prev + ' и отметишь его завершённым. Так курс не пройдёшь за пару часов — и это задумано.</p>' +
      '<button type="button" class="btn ghost" id="btn-goto-prev" data-day="' + prev + '">Перейти к дню ' + prev + '</button>' +
      '</div>';
  }

  // ---------- верхние блоки ----------

  function renderHeader() {
    const total = doneCount();
    const pct = Math.round(total / allDays.length * 100);
    el('progress-label').textContent = 'День ' + state.current + ' / 100 · пройдено ' + total;
    el('progress-pct').textContent = pct + '%';
    el('progress-bar').style.width = pct + '%';
    el('kit-count').textContent = state.kit.length;
  }

  function render() {
    el('sidebar').innerHTML = sidebarHTML();
    renderHeader();
    const cur = byDay[state.current] || allDays[0];
    el('main').innerHTML = isUnlocked(cur) ? dayCardHTML(cur) : lockedHTML(cur);
    bindHandlers();
  }

  function renderKit() {
    const list = el('kit-list');
    const cats = {};
    DATA.sensors.forEach(s => {
      (cats[s.cat] = cats[s.cat] || []).push(s);
    });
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
    if (state.current !== d) {
      state.current = d;
      save();
    }
    if (!state.started[d]) {
      state.started[d] = Date.now();
      save();
    }
    render();
  }

  function bindHandlers() {
    document.querySelectorAll('.board-btn').forEach(b => {
      b.addEventListener('click', () => {
        state.board = b.dataset.board;
        save(); render();
      });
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
        const steps = stepsState(day);
        steps[+inp.dataset.step] = inp.checked;
        save();
        // обновить только футер карточки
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
        const pre = copyBtn.parentElement.querySelector('pre');
        const text = pre.textContent;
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
    if (prev) {
      prev.addEventListener('click', () => setCurrent(+prev.dataset.day));
    }
  }

  // ---------- таймер ----------

  function tick() {
    const day = byDay[state.current];
    if (!day || state.done[day.d]) return;
    const elTimer = el('timer-val');
    if (!elTimer) return;
    const s = elapsed(day);
    elTimer.textContent = fmt(s);
    const need = minNeeded(day);
    const btn = el('btn-finish');
    if (!btn) return;
    const steps = stepsState(day);
    const checked = steps.filter(Boolean).length;
    const missingSteps = day.st.length - checked;
    const rem = Math.max(0, need - s);
    const ready = checked === day.st.length && rem === 0;
    btn.disabled = !ready;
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
  document.addEventListener('click', e => {
    if (e.target === el('kit-modal')) closeKit();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !el('kit-modal').hidden) closeKit();
  });

  setCurrent(state.current);
  setInterval(tick, 1000);

  window.__arduino100 = { state, save };
})();
