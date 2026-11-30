(() => {
  // White-label ?wl=1 stealth mode
  const params = new URLSearchParams(location.search);
  const isWl = params.get('wl') === '1' || params.get('wl') === 'true';
  if (isWl) {
    document.body.classList.add('is-wl');
    document.title = 'Детские кровати и мебель на заказ · 3D-конструктор';
  }

  // Toast & clipboard helpers
  const toastEl = document.getElementById('appToast');
  let toastTimer = 0;
  window.showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2500);
  };
  window.copyToClipboard = async (text, msg) => {
    try {
      await navigator.clipboard.writeText(text);
      window.showToast(msg || 'Скопировано');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); window.showToast(msg || 'Скопировано'); } catch {}
      ta.remove();
    }
  };

  // Theme toggle
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    const icon = document.getElementById('themeIcon');
    if (icon) {
      icon.innerHTML = t === 'dark'
        ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
    try { localStorage.setItem('mebel_demo_theme', t); } catch {}
  }
  try {
    const saved = localStorage.getItem('mebel_demo_theme');
    if (saved === 'dark' || saved === 'light') applyTheme(saved);
  } catch {}
  document.getElementById('themeToggle')?.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  // 0. Hero Architectural Studio Preview Canvas (crisp vector-grade render of house bed)
  function drawHeroPreview() {
    const c = document.getElementById('heroMiniCanvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    // Soft Nordic room backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#f4ede2');
    bg.addColorStop(0.72, '#ebe1d2');
    bg.addColorStop(1, '#dfd2be');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Warm sunbeam window glow
    const sun = ctx.createRadialGradient(w * 0.78, h * 0.2, 20, w * 0.78, h * 0.2, 280);
    sun.addColorStop(0, 'rgba(255, 224, 175, 0.55)');
    sun.addColorStop(1, 'rgba(255, 224, 175, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    // Floor line & woven rug
    ctx.fillStyle = '#d8c8b1';
    ctx.fillRect(0, h * 0.76, w, h * 0.24);
    ctx.fillStyle = '#e8dfd1';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.84, 230, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // House bed frame (warm beech)
    const x0 = 135, x1 = 505, yBase = 342, yEave = 185, yPeak = 82;
    ctx.strokeStyle = '#c4925e';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Back frame
    ctx.strokeStyle = '#ab7948';
    ctx.beginPath();
    ctx.moveTo(x0 + 28, yBase - 14);
    ctx.lineTo(x0 + 28, yEave - 12);
    ctx.lineTo((x0 + x1) / 2 + 12, yPeak);
    ctx.lineTo(x1 - 12, yEave - 12);
    ctx.lineTo(x1 - 12, yBase - 14);
    ctx.stroke();

    // Mattress & sage pillow & terracotta throw
    ctx.fillStyle = '#fbf8f3';
    ctx.beginPath();
    ctx.roundRect(x0 + 10, yBase - 78, x1 - x0 - 20, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#6f8c79';
    ctx.beginPath();
    ctx.roundRect(x0 + 22, yBase - 102, 84, 34, 14);
    ctx.fill();
    ctx.fillStyle = '#c86b3c';
    ctx.beginPath();
    ctx.roundRect(x0 + 190, yBase - 82, 165, 50, 12);
    ctx.fill();

    // Front beech frame & ridge
    ctx.strokeStyle = '#d3a26e';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(x0, yBase);
    ctx.lineTo(x0, yEave);
    ctx.lineTo((x0 + x1) / 2, yPeak + 10);
    ctx.lineTo(x1, yEave);
    ctx.lineTo(x1, yBase);
    ctx.moveTo(x0, yEave);
    ctx.lineTo(x1, yEave);
    ctx.stroke();

    // Safety rail & drawers
    ctx.fillStyle = '#d3a26e';
    ctx.beginPath();
    ctx.roundRect(x0 - 6, yBase - 36, x1 - x0 + 12, 46, 6);
    ctx.fill();
    ctx.fillStyle = '#c28f5b';
    ctx.beginPath();
    ctx.roundRect(x0 + 10, yBase - 26, (x1 - x0) / 2 - 18, 30, 5);
    ctx.roundRect((x0 + x1) / 2 + 8, yBase - 26, (x1 - x0) / 2 - 18, 30, 5);
    ctx.fill();
    // Drawer handles
    ctx.fillStyle = '#4a3d31';
    ctx.fillRect(x0 + 68, yBase - 14, 38, 6);
    ctx.fillRect((x0 + x1) / 2 + 66, yBase - 14, 38, 6);

    // Warm fairy lights
    for (let i = 0; i < 8; i++) {
      const lx = x0 + 24 + (i / 7) * (x1 - x0 - 48);
      const ly = yEave + 14 + Math.sin((i / 7) * Math.PI) * 18;
      ctx.fillStyle = 'rgba(255, 212, 122, 0.35)';
      ctx.beginPath();
      ctx.arc(lx, ly, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe5a3';
      ctx.beginPath();
      ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Architectural cm callout
    ctx.strokeStyle = '#c86b3c';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x0, yBase + 32);
    ctx.lineTo(x1, yBase + 32);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#1b1815';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('180 × 90 см · Массив бука · R4', (x0 + x1) / 2, yBase + 52);
  }
  drawHeroPreview();

  // 1. W11: Frameless Levitating Category Navigator
  const W11_CATS = [
    {
      id: 'house',
      title: 'Кровать-домик',
      price: 'от 24 900 ₽',
      desc: 'Уютный домик из массива бука для детей 2-9 лет. Съёмный бортик, 2 ящика на доводчиках и опция ночника.',
      preset: { model: 'house', size: '180x90', finish: 'beech', drawers: true, rail: true },
      svg: '<path d="M6 26L20 12L34 26M10 24V34H30V24" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    },
    {
      id: 'classic',
      title: 'Классика Нордик',
      price: 'от 19 900 ₽',
      desc: 'Лаконичная кровать с мягким визуалом, которая впишется в любую детскую и прослужит до подросткового возраста.',
      preset: { model: 'classic', size: '180x90', finish: 'milk', drawers: true, rail: true },
      svg: '<rect x="6" y="20" width="28" height="10" rx="2" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M8 14V34M32 18V34" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    },
    {
      id: 'bunk',
      title: 'Двухъярусная',
      price: 'от 36 900 ₽',
      desc: 'Экономит до 3.5 м² в комнате для двоих. Высокий верхний борт 38 см, широкие ступени и усиленный каркас.',
      preset: { model: 'bunk', size: '190x90', finish: 'oak', drawers: true, rail: true },
      svg: '<path d="M8 8V34M32 8V34M8 16H32M8 28H32M25 16V34" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    },
    {
      id: 'grow',
      title: 'Растущая 2-12 лет',
      price: 'от 22 400 ₽',
      desc: 'Компактный размер 160×80 с бортиком для малыша, который легко снимается, когда ребёнок подрастает.',
      preset: { model: 'classic', size: '160x80', finish: 'sage', drawers: true, rail: true },
      svg: '<path d="M8 28H32M12 22L20 14L28 22M20 14V28" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    },
    {
      id: 'storage',
      title: 'С ящиками под игрушки',
      price: 'от 25 300 ₽',
      desc: 'Два глубоких выкатных ящика на тихих направляющих заменяют целый комод и приучают к порядку.',
      preset: { model: 'house', size: '190x90', finish: 'milk', drawers: true, drawersOpen: true, rail: true },
      svg: '<rect x="7" y="12" width="26" height="20" rx="3" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M7 22H33M17 17H23M17 27H23" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    },
    {
      id: 'teen',
      title: 'Подростковая 200×90',
      price: 'от 24 800 ₽',
      desc: 'Полноценное взрослое спальное место 200×90 см в цвете графит или дуб. Нагрузка 120 кг.',
      preset: { model: 'classic', size: '200x90', finish: 'graphite', drawers: true, rail: false },
      svg: '<rect x="6" y="16" width="28" height="14" rx="3" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M10 30V34M30 30V34" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    },
  ];

  function mountW11() {
    const el = document.getElementById('w11FloatingMount');
    if (!el) return;
    let activeIdx = 0;
    let hoverTimer = 0;
    el.innerHTML = `
      <div class="w11-stage" data-w11-stage>
        ${W11_CATS.map((c, i) => `
          <button type="button" class="w11-node ${i === 0 ? 'is-active' : ''}" data-w11="${i}">
            <span class="w11-orb"><svg width="34" height="34" viewBox="0 0 40 40">${c.svg}</svg></span>
            <strong>${c.title}</strong>
            <span>${c.price}</span>
          </button>
        `).join('')}
      </div>
      <div class="w11-preview">
        <div class="w11-preview__info">
          <h3 data-w11-title>${W11_CATS[0].title}</h3>
          <p data-w11-desc>${W11_CATS[0].desc}</p>
        </div>
        <div class="w11-preview__meta">
          <span class="w11-price-tag" data-w11-price>${W11_CATS[0].price}</span>
          <button type="button" class="btn btn--accent" data-w11-apply>Открыть в 3D-конструкторе ↗</button>
        </div>
      </div>
    `;
    const stage = el.querySelector('[data-w11-stage]');
    const nodes = el.querySelectorAll('[data-w11]');
    const tEl = el.querySelector('[data-w11-title]');
    const dEl = el.querySelector('[data-w11-desc]');
    const pEl = el.querySelector('[data-w11-price]');

    function select(i) {
      activeIdx = i;
      const c = W11_CATS[i];
      nodes.forEach((n, idx) => n.classList.toggle('is-active', idx === i));
      tEl.textContent = c.title;
      dEl.textContent = c.desc;
      pEl.textContent = c.price;
    }

    nodes.forEach((n, i) => {
      n.addEventListener('mouseenter', () => {
        stage.classList.add('has-focus');
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(() => select(i), 120);
      });
      n.addEventListener('click', () => select(i));
    });
    stage.addEventListener('mouseleave', () => stage.classList.remove('has-focus'));
    el.querySelector('[data-w11-apply]').addEventListener('click', () => {
      window.applyBedPreset?.(W11_CATS[activeIdx].preset, true);
    });
  }
  mountW11();

  // 2. W03: Interactive Safety & Engineering Blueprint
  const W03_PINS = [
    { id: 1, x: 50, y: 17, short: 'Углы R4', title: 'Закруглённые фаски R4 по всему периметру', text: 'Каждая стойка и перекладина проходит 3 этапа ручной шлифовки. Ноль острых кромок и заноз: ребёнок защищён во время активных игр.' },
    { id: 2, x: 26, y: 42, short: 'Эмаль EN 71-3', title: 'Водная эмаль EN 71-3 (сертификат для игрушек)', text: 'Без растворителей и резкого запаха. Кровать можно ставить в детскую сразу в день доставки, покрытие легко протирается влажной салфеткой.' },
    { id: 3, x: 74, y: 45, short: 'Массив бука', title: 'Камерная сушка 8-10% без сучков и скрипа', text: 'Используем отборный клееный массив бука и берёзы. Скрытый усиленный крепёж не разбалтывается через год и выдерживает переезды.' },
    { id: 4, x: 35, y: 66, short: 'Съёмный борт', title: 'Защитный бортик на любую сторону', text: 'Крепится на скрытые муфты без сквозных дыр на фасаде. Когда ребёнок вырастет, бортик снимается за 3 минуты без следов.' },
    { id: 5, x: 64, y: 68, short: '120 кг', title: 'Ортопедическое реечное дно до 120 кг', text: 'Частые берёзовые ламели обеспечивают вентиляцию матраса и выдерживают вес взрослого, чтобы читать сказку рядом с ребёнком.' },
    { id: 6, x: 50, y: 84, short: 'Доводчики', title: '2 выкатных ящика на тихих доводчиках', text: 'Плавный ход по прорезиненным роликам не царапает паркет и не прищемляет детские пальцы.' },
  ];

  function mountW03() {
    const el = document.getElementById('w03SafetyMount');
    if (!el) return;
    el.innerHTML = `
      <div class="w03-grid">
        <div class="w03-blueprint">
          <svg viewBox="0 0 600 360" width="600" height="360" aria-label="Инженерная схема детской кровати">
            <rect x="12" y="12" width="576" height="336" rx="18" fill="none" stroke="var(--line)" stroke-dasharray="6 6"/>
            <path d="M120 300V165L300 55L480 165V300" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="120" y1="165" x2="480" y2="165" stroke="var(--ink)" stroke-width="4"/>
            <rect x="120" y="232" width="360" height="68" rx="6" fill="var(--accent-soft)" stroke="var(--ink)" stroke-width="3.5"/>
            <rect x="136" y="246" width="156" height="42" rx="4" fill="var(--surface)" stroke="var(--ink-2)" stroke-width="2"/>
            <rect x="308" y="246" width="156" height="42" rx="4" fill="var(--surface)" stroke="var(--ink-2)" stroke-width="2"/>
            <path d="M120 202H320M155 202V232M200 202V232M245 202V232M290 202V232" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/>
            <line x1="120" y1="324" x2="480" y2="324" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 4"/>
            <text x="300" y="340" text-anchor="middle" fill="var(--ink-3)" font-family="JetBrains Mono, monospace" font-size="12">ГАБАРИТЫ ПОД ВАШУ КОМНАТУ С ТОЧНОСТЬЮ ДО 1 СМ</text>
          </svg>
          ${W03_PINS.map((p, i) => `
            <button type="button" class="w03-pin ${i === 0 ? 'is-on' : ''}" style="left:${p.x}%;top:${p.y}%;" data-pin="${i}" aria-label="${p.short}">${p.id}</button>
          `).join('')}
        </div>
        <div class="w03-detail">
          <div class="w03-pills">
            ${W03_PINS.map((p, i) => `<button type="button" class="w03-pill-btn ${i === 0 ? 'is-on' : ''}" data-pin="${i}">${p.id}. ${p.short}</button>`).join('')}
          </div>
          <span class="kicker" style="margin:0;" data-w03-tag>Узел 01 из 06</span>
          <h3 data-w03-title>${W03_PINS[0].title}</h3>
          <p data-w03-text>${W03_PINS[0].text}</p>
        </div>
      </div>
    `;
    const setPin = (i) => {
      const p = W03_PINS[i];
      el.querySelectorAll('[data-pin]').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.pin) === i));
      el.querySelector('[data-w03-tag]').textContent = `Узел 0${p.id} из 06`;
      el.querySelector('[data-w03-title]').textContent = p.title;
      el.querySelector('[data-w03-text]').textContent = p.text;
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pin]');
      if (b) setPin(Number(b.dataset.pin));
    });
  }
  mountW03();

  // 3. W01: Before / After Room Curtain (hi-DPI architectural canvas renders)
  const BA_CASES = [
    {
      label: 'Детская 9 м² · Домик с ящиками',
      note: 'Вместо тесного дивана и коробок с игрушками: кровать-домик 180×90 + 2 глубоких ящика',
      wallB: '#d9d4cc', wallA: '#f2eadf', accent: '#c86b3c', mode: 'house',
    },
    {
      label: 'Для двоих 12 м² · Двухъярусная',
      note: 'Освободили 3.5 м² для игр и стола за счёт двухъярусной кровати 190×90 из дуба',
      wallB: '#d4d7dc', wallA: '#eef1ec', accent: '#4d6d58', mode: 'bunk',
    },
    {
      label: 'Угол школьника 11 м² · Классика',
      note: 'Спокойная классика 200×90 с ящиками и зоной хранения в единой эмали EN 71-3',
      wallB: '#dcd5cc', wallA: '#f4f0e8', accent: '#4e5662', mode: 'classic',
    },
  ];

  function drawRoomScene(canvas, cfg, isAfter) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    // Wall & floor
    ctx.fillStyle = isAfter ? cfg.wallA : cfg.wallB;
    ctx.fillRect(0, 0, w, h * 0.72);
    ctx.fillStyle = isAfter ? '#dfcfb8' : '#b7b0a6';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    // Window
    ctx.fillStyle = isAfter ? '#fff9ee' : '#e6e8ec';
    ctx.fillRect(w * 0.08, h * 0.12, w * 0.22, h * 0.34);
    ctx.strokeStyle = isAfter ? '#c8a982' : '#969ca4';
    ctx.lineWidth = 4;
    ctx.strokeRect(w * 0.08, h * 0.12, w * 0.22, h * 0.34);

    if (!isAfter) {
      // BEFORE: bare dull room, old mismatched sofa, clutter boxes
      ctx.fillStyle = '#8d8780';
      ctx.beginPath();
      ctx.roundRect(w * 0.42, h * 0.50, w * 0.42, h * 0.26, 12);
      ctx.fill();
      ctx.fillStyle = '#756f69';
      ctx.fillRect(w * 0.42, h * 0.44, w * 0.42, h * 0.10);
      // Random messy boxes
      ctx.fillStyle = '#b49472';
      ctx.fillRect(w * 0.14, h * 0.62, 74, 58);
      ctx.fillStyle = '#9c7e5e';
      ctx.fillRect(w * 0.22, h * 0.66, 62, 46);
      ctx.fillStyle = 'rgba(27,24,21,0.55)';
      ctx.font = '600 18px "Jura", sans-serif';
      ctx.fillText('Старая мебель · нет места для хранения · не по размеру стены', w * 0.08, h * 0.90);
    } else {
      // AFTER: warm light, rug, bespoke custom wood bed matching cfg.mode
      const glow = ctx.createRadialGradient(w * 0.65, h * 0.28, 10, w * 0.65, h * 0.28, 300);
      glow.addColorStop(0, 'rgba(255, 226, 168, 0.55)');
      glow.addColorStop(1, 'rgba(255, 226, 168, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#efe6d8';
      ctx.beginPath();
      ctx.ellipse(w * 0.56, h * 0.80, w * 0.32, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      const bx = w * 0.38, bw = w * 0.48, by = h * 0.74;
      ctx.strokeStyle = '#c6935d';
      ctx.lineWidth = 12;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (cfg.mode === 'house') {
        ctx.beginPath();
        ctx.moveTo(bx, by); ctx.lineTo(bx, by - 160);
        ctx.lineTo(bx + bw / 2, by - 250);
        ctx.lineTo(bx + bw, by - 160); ctx.lineTo(bx + bw, by);
        ctx.moveTo(bx, by - 160); ctx.lineTo(bx + bw, by - 160);
        ctx.stroke();
      } else if (cfg.mode === 'bunk') {
        ctx.beginPath();
        ctx.moveTo(bx, by); ctx.lineTo(bx, by - 245);
        ctx.moveTo(bx + bw, by); ctx.lineTo(bx + bw, by - 245);
        ctx.moveTo(bx, by - 145); ctx.lineTo(bx + bw, by - 145);
        ctx.stroke();
        ctx.fillStyle = '#faf7f1';
        ctx.fillRect(bx + 10, by - 175, bw - 20, 28);
        ctx.fillStyle = cfg.accent;
        ctx.fillRect(bx + bw * 0.45, by - 178, bw * 0.45, 32);
      } else {
        ctx.beginPath();
        ctx.moveTo(bx, by); ctx.lineTo(bx, by - 95);
        ctx.moveTo(bx + bw, by); ctx.lineTo(bx + bw, by - 75);
        ctx.stroke();
      }

      // Lower mattress + drawers
      ctx.fillStyle = '#fbf8f3';
      ctx.beginPath();
      ctx.roundRect(bx + 10, by - 72, bw - 20, 36, 8);
      ctx.fill();
      ctx.fillStyle = cfg.accent;
      ctx.beginPath();
      ctx.roundRect(bx + bw * 0.45, by - 76, bw * 0.46, 42, 10);
      ctx.fill();
      ctx.fillStyle = '#d3a26e';
      ctx.fillRect(bx, by - 36, bw, 38);
      ctx.fillStyle = '#be8b57';
      ctx.fillRect(bx + 12, by - 28, bw / 2 - 18, 24);
      ctx.fillRect(bx + bw / 2 + 6, by - 28, bw / 2 - 18, 24);

      // Wall shelves on left
      ctx.fillStyle = '#c6935d';
      ctx.fillRect(w * 0.08, h * 0.56, w * 0.22, 10);
      ctx.fillRect(w * 0.08, h * 0.65, w * 0.22, 10);

      ctx.fillStyle = '#1b1815';
      ctx.font = '600 18px "Jura", sans-serif';
      ctx.fillText('Проект по размерам стены · порядок в ящиках · эмаль EN 71-3', w * 0.08, h * 0.90);
    }
  }

  function mountW01() {
    const el = document.getElementById('w01BeforeAfterMount');
    if (!el) return;
    el.innerHTML = `
      <div class="ba-tabs">
        ${BA_CASES.map((c, i) => `<button type="button" class="ba-tab ${i === 0 ? 'is-on' : ''}" data-ba="${i}">${c.label}</button>`).join('')}
      </div>
      <div class="ba-box" data-ba-box>
        <span class="ba-badge ba-badge--l">ДО</span>
        <span class="ba-badge ba-badge--r">ПОСЛЕ</span>
        <div class="ba-layer"><canvas width="960" height="540" data-ba-b></canvas></div>
        <div class="ba-layer ba-layer--after" data-ba-aw><canvas width="960" height="540" data-ba-a></canvas></div>
        <div class="ba-divider" data-ba-div></div>
        <div class="ba-handle" data-ba-h>↔</div>
      </div>
      <div class="ba-foot">
        <span data-ba-note>${BA_CASES[0].note}</span>
        <strong style="color:var(--accent);">Потяните бегунок ↔</strong>
      </div>
    `;
    const box = el.querySelector('[data-ba-box]');
    const aw = el.querySelector('[data-ba-aw]');
    const div = el.querySelector('[data-ba-div]');
    const handle = el.querySelector('[data-ba-h]');
    const cvB = el.querySelector('[data-ba-b]');
    const cvA = el.querySelector('[data-ba-a]');
    const note = el.querySelector('[data-ba-note]');
    let dragging = false;

    function setPos(pct) {
      const p = Math.max(6, Math.min(94, pct));
      aw.style.clipPath = `inset(0 0 0 ${p}%)`;
      div.style.left = `${p}%`;
      handle.style.left = `${p}%`;
    }
    function renderCase(i) {
      drawRoomScene(cvB, BA_CASES[i], false);
      drawRoomScene(cvA, BA_CASES[i], true);
      note.textContent = BA_CASES[i].note;
      setPos(50);
    }
    renderCase(0);

    const move = (cx) => {
      const r = box.getBoundingClientRect();
      setPos(((cx - r.left) / r.width) * 100);
    };
    box.addEventListener('pointerdown', (e) => { dragging = true; box.setPointerCapture(e.pointerId); move(e.clientX); });
    box.addEventListener('pointermove', (e) => { if (dragging) move(e.clientX); });
    box.addEventListener('pointerup', () => { dragging = false; });

    el.querySelectorAll('[data-ba]').forEach((b) => {
      b.addEventListener('click', () => {
        el.querySelectorAll('[data-ba]').forEach((x) => x.classList.toggle('is-on', x === b));
        renderCase(Number(b.dataset.ba));
      });
    });
  }
  mountW01();

  // 4. W06: Tactile Swipe Wheel (LMB-drag / touch-swipe ONLY, NO wheel hijacking)
  const W06_SETS = [
    { short: 'Домик «Сканди» · 24 900 ₽', title: 'Кровать-домик «Сканди» 180×90', desc: 'Хит продаж · массив бука, бортик и 2 ящика на доводчиках', preset: { model: 'house', size: '180x90', finish: 'beech', drawers: true, rail: true } },
    { short: 'Сет «Под ключ» · −15% на матрас', title: 'Домик + ортопедический матрас', desc: 'При заказе кровати с ящиками скидка на кокосово-латексный матрас', preset: { model: 'house', size: '180x90', finish: 'milk', drawers: true, rail: true, mattress: true } },
    { short: 'Двухъярусная «Лофт» · 36 900 ₽', title: 'Двухъярусная «Лофт» для двоих', desc: 'Тёплый дуб · усиленные ламели 120 кг на каждый ярус', preset: { model: 'bunk', size: '190x90', finish: 'oak', drawers: true, rail: true } },
    { short: 'Классика Шалфей · 22 100 ₽', title: 'Классика «Нордик» в цвете шалфей', desc: 'Водная эмаль EN 71-3 без запаха · идеально для комнаты от 9 м²', preset: { model: 'classic', size: '160x80', finish: 'sage', drawers: true, rail: true } },
    { short: 'Подростковый Графит · 24 800 ₽', title: 'Классика 200×90 в матовом графите', desc: 'Полноценная длина 2 метра + 2 глубоких ящика', preset: { model: 'classic', size: '200x90', finish: 'graphite', drawers: true, rail: false } },
  ];

  function mountW06() {
    const el = document.getElementById('w06WheelMount');
    if (!el) return;
    el.innerHTML = `
      <div class="w06-wrap">
        <div class="w06-drum" data-w06-drum>
          <div class="w06-lens"></div>
          <div data-w06-track style="position:relative;width:100%;height:100%;"></div>
        </div>
        <div class="w06-card">
          <div>
            <strong data-w06-t>${W06_SETS[0].title}</strong>
            <small data-w06-d>${W06_SETS[0].desc}</small>
          </div>
          <button type="button" class="btn btn--accent btn--sm" data-w06-load>Загрузить в 3D ↗</button>
        </div>
      </div>
    `;
    const drum = el.querySelector('[data-w06-drum]');
    const track = el.querySelector('[data-w06-track]');
    const tEl = el.querySelector('[data-w06-t]');
    const dEl = el.querySelector('[data-w06-d]');
    let idx = 0;
    const nodes = W06_SETS.map((s, i) => {
      const n = document.createElement('div');
      n.className = 'w06-item';
      n.textContent = s.short;
      n.addEventListener('click', () => { idx = i; render(); });
      track.appendChild(n);
      return n;
    });

    function render() {
      const n = W06_SETS.length;
      nodes.forEach((node, i) => {
        let d = i - idx;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        const abs = Math.abs(d);
        const scale = abs === 0 ? 1.08 : (abs === 1 ? 0.94 : 0.84);
        node.style.transform = `translate3d(0, calc(-50% + ${d * 44}px), 0) scale(${scale})`;
        node.style.opacity = String(abs === 0 ? 1 : (abs === 1 ? 0.56 : 0.22));
        node.style.color = abs === 0 ? 'var(--accent)' : 'var(--ink)';
      });
      tEl.textContent = W06_SETS[idx].title;
      dEl.textContent = W06_SETS[idx].desc;
    }
    render();

    // Pointer-drag ONLY (no wheel event!)
    let drag = false, startY = 0;
    drum.addEventListener('pointerdown', (e) => {
      drag = true;
      startY = e.clientY;
      drum.classList.add('is-loupe');
      drum.setPointerCapture(e.pointerId);
    });
    drum.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dy = e.clientY - startY;
      if (Math.abs(dy) >= 34) {
        idx = (idx + (dy < 0 ? 1 : -1) + W06_SETS.length) % W06_SETS.length;
        startY = e.clientY;
        render();
      }
    });
    const endDrag = () => { drag = false; drum.classList.remove('is-loupe'); };
    drum.addEventListener('pointerup', endDrag);
    drum.addEventListener('pointercancel', endDrag);

    el.querySelector('[data-w06-load]').addEventListener('click', () => {
      window.applyBedPreset?.(W06_SETS[idx].preset, true);
    });
  }
  mountW06();

  // 5. W07: 20-Second Quick Quiz
  const QUIZ_STEPS = [
    { q: '1. Сколько лет ребёнку?', opts: [{ label: '2-4 года (малыш)', val: 'toddler' }, { label: '5-9 лет (дошкольник / младшая школа)', val: 'kid' }, { label: '10+ лет (подросток)', val: 'teen' }] },
    { q: '2. Сколько детей будет спать в комнате?', opts: [{ label: 'Один ребёнок', val: 'one' }, { label: 'Двое детей (нужна экономия места)', val: 'two' }] },
    { q: '3. Что важнее всего?', opts: [{ label: 'Максимум места для игрушек (ящики)', val: 'storage' }, { label: 'Уютный домик с ночником', val: 'cozy' }, { label: 'Строгий сканди-стиль на вырост', val: 'clean' }] },
  ];

  function mountW07() {
    const el = document.getElementById('w07QuizMount');
    if (!el) return;
    let step = 0;
    const ans = {};

    function render() {
      if (step < QUIZ_STEPS.length) {
        const s = QUIZ_STEPS[step];
        el.innerHTML = `
          <div class="quiz-steps">
            ${QUIZ_STEPS.map((_, i) => `<div class="quiz-bar ${i <= step ? 'is-done' : ''}"></div>`).join('')}
          </div>
          <p class="quiz-q">${s.q}</p>
          <div class="quiz-opts">
            ${s.opts.map((o) => `<button type="button" class="quiz-opt" data-qopt="${o.val}"><span>${o.label}</span><span>→</span></button>`).join('')}
          </div>
        `;
        el.querySelectorAll('[data-qopt]').forEach((b) => {
          b.addEventListener('click', () => {
            ans[step] = b.dataset.qopt;
            step++;
            render();
          });
        });
      } else {
        const isTwo = ans[1] === 'two';
        const isTeen = ans[0] === 'teen';
        const isToddler = ans[0] === 'toddler';
        const preset = {
          model: isTwo ? 'bunk' : (ans[2] === 'cozy' ? 'house' : (isTeen ? 'classic' : 'house')),
          size: isToddler ? '160x80' : (isTeen ? '200x90' : '180x90'),
          finish: isTeen ? 'graphite' : (ans[2] === 'clean' ? 'milk' : 'beech'),
          drawers: true,
          rail: !isTeen,
          lights: ans[2] === 'cozy',
        };
        const title = isTwo
          ? 'Двухъярусная «Лофт» 180×90 с ящиками'
          : (isTeen ? 'Классика «Нордик» 200×90 (Графит)' : `Кровать-домик «Сканди» ${preset.size.replace('x', '×')} см`);
        el.innerHTML = `
          <div class="quiz-result">
            <span class="kicker" style="margin:0;color:var(--sage);">Идеальное попадание</span>
            <strong style="font-family:var(--font-head);font-size:20px;">${title}</strong>
            <p class="muted-sm" style="margin:0;">Учли возраст, нагрузку до 120 кг, безопасную эмаль EN 71-3 и выкатные ящики под игрушки.</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
              <button type="button" class="btn btn--accent btn--sm" data-qapply>Открыть эту сборку в 3D ↗</button>
              <button type="button" class="btn btn--outline btn--sm" data-qreset>Пройти заново</button>
            </div>
          </div>
        `;
        el.querySelector('[data-qapply]').addEventListener('click', () => window.applyBedPreset?.(preset, true));
        el.querySelector('[data-qreset]').addEventListener('click', () => { step = 0; render(); });
      }
    }
    render();
  }
  mountW07();

  // 6. W04: Apple Bento Trust Dashboard
  function mountW04() {
    const el = document.getElementById('w04BentoMount');
    if (!el) return;
    const flips = [
      { t: 'EN 71-3', s: 'Безопасная эмаль для детских игрушек (нажмите)' },
      { t: '120 кг', s: 'Усиленные ламели: взрослый может лечь рядом' },
      { t: '7-10 дней', s: 'Собственный столярный цех без посредников' },
      { t: '5 лет', s: 'Письменная гарантия на массив и крепёж' },
    ];
    let fi = 0;
    el.innerHTML = `
      <div class="bento-grid">
        <div class="btile btile--dark btile--span2">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
            <div>
              <span class="mono-tag" style="color:#a89f93;">ОТЗЫВЫ РОДИТЕЛЕЙ · АВИТО И КАРТЫ</span>
              <div style="font-family:var(--font-head);font-size:36px;font-weight:800;line-height:1.1;margin-top:6px;">4.9 <span style="color:#5dd39e;font-size:20px;">/ 5.0</span></div>
              <p class="muted-sm" style="color:#c9bfb2;">Более 140 готовых детских комнат · реальные фото с доставок</p>
            </div>
            <svg width="160" height="58" viewBox="0 0 160 58" aria-hidden="true">
              <path d="M6 50 L36 42 L68 44 L98 28 L128 24 L152 10" fill="none" stroke="#5dd39e" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="152" cy="10" r="5" fill="#5dd39e"/>
            </svg>
          </div>
        </div>
        <button type="button" class="btile btile--accent" data-bflip>
          <span class="mono-tag" style="color:rgba(255,255,255,0.78);">СТАНДАРТ ЦЕХА</span>
          <strong style="font-family:var(--font-head);font-size:26px;" data-bft>${flips[0].t}</strong>
          <span style="font-size:13px;opacity:0.92;" data-bfs>${flips[0].s}</span>
        </button>
        <div class="btile">
          <span class="mono-tag">ДОСТАВКА И СБОРКА</span>
          <strong style="font-family:var(--font-head);font-size:19px;">За 2 часа под ключ</strong>
          <p class="muted-sm" style="margin:0;">Привозим в мягкой упаковке, собираем аккуратно и убираем за собой.</p>
        </div>
      </div>
    `;
    const btn = el.querySelector('[data-bflip]');
    const ft = el.querySelector('[data-bft]');
    const fs = el.querySelector('[data-bfs]');
    const stepFlip = () => {
      fi = (fi + 1) % flips.length;
      ft.textContent = flips[fi].t;
      fs.textContent = flips[fi].s;
    };
    btn.addEventListener('click', stepFlip);
    setInterval(stepFlip, 3400);
  }
  mountW04();

  // 7. W08: Live Measurement / Video-Call Slots
  function mountW08() {
    const el = document.getElementById('w08SlotsMount');
    if (!el) return;
    const SCHEDULE = [
      { label: 'Сегодня', slots: [{ t: '11:00', busy: true }, { t: '13:30' }, { t: '15:00' }, { t: '17:00', busy: true }, { t: '18:30' }, { t: '20:00' }] },
      { label: 'Завтра', slots: [{ t: '10:00' }, { t: '12:00' }, { t: '14:30', busy: true }, { t: '16:30' }, { t: '18:00' }, { t: '19:30' }] },
      { label: 'Послезавтра', slots: [{ t: '10:30' }, { t: '12:30' }, { t: '15:00' }, { t: '17:30' }, { t: '19:00' }, { t: '20:30' }] },
    ];
    let di = 0, tv = '13:30';
    el.innerHTML = `
      <div class="slots-days" data-sd></div>
      <div class="slots-times" data-st></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <strong style="font-size:13.5px;color:var(--ink-2);" data-sv></strong>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn btn--tg btn--sm" data-stg href="#" target="_blank" rel="noopener">Забронировать в TG ↗</a>
          <button type="button" class="btn btn--outline btn--sm" data-scp>Скопировать</button>
        </div>
      </div>
    `;
    const sd = el.querySelector('[data-sd]');
    const st = el.querySelector('[data-st]');
    const sv = el.querySelector('[data-sv]');
    const stg = el.querySelector('[data-stg]');
    const scp = el.querySelector('[data-scp]');
    let draft = '';

    function sync() {
      const day = SCHEDULE[di];
      sd.innerHTML = SCHEDULE.map((x, i) => `<button type="button" class="slot-day ${i === di ? 'is-on' : ''}" data-di="${i}">${x.label}</button>`).join('');
      st.innerHTML = day.slots.map((s) => `<button type="button" class="slot-time ${s.busy ? 'is-busy' : ''} ${!s.busy && s.t === tv ? 'is-on' : ''}" ${s.busy ? 'disabled' : ''} data-tv="${s.t}">${s.t}</button>`).join('');
      sv.textContent = `Окно: ${day.label} в ${tv}`;
      draft = `${window.CURRENT_BED_DRAFT || 'Здравствуйте! Хочу обсудить детскую кровать на заказ.'}\nУдобное время для замера / видеозвонка: ${day.label} в ${tv}.`;
      stg.href = isWl
        ? `https://t.me/share/url?url=${encodeURIComponent(location.href)}&text=${encodeURIComponent(draft)}`
        : `https://t.me/Site7770?text=${encodeURIComponent(draft)}`;
    }
    sd.addEventListener('click', (e) => {
      const b = e.target.closest('[data-di]');
      if (!b) return;
      di = Number(b.dataset.di);
      const first = SCHEDULE[di].slots.find((x) => !x.busy);
      tv = first ? first.t : '12:00';
      sync();
    });
    st.addEventListener('click', (e) => {
      const b = e.target.closest('[data-tv]');
      if (!b) return;
      tv = b.dataset.tv;
      sync();
    });
    scp.addEventListener('click', () => window.copyToClipboard(draft, 'Заявка со временем скопирована'));
    sync();
  }
  mountW08();

  // 8. W09: Production & Warranty Timeline
  function mountW09() {
    const el = document.getElementById('w09TimelineMount');
    if (!el) return;
    const STEPS = [
      { label: '01 · Замер и 3D-макет', val: '1 день', pct: 20, detail: 'Фиксируем точные сантиметры комнаты, розетки и плинтусы. Согласуем оттенок эмали и цену.' },
      { label: '02 · Столярный цех и покраска EN 71-3', val: '7-10 дней', pct: 55, detail: 'Фрезеровка массива, 3 этапа шлифовки R4, 3 слоя водной эмали в камере без пыли.' },
      { label: '03 · Доставка и сборка под ключ', val: '2 часа', pct: 75, detail: 'Привозим в согласованное окно, собираем тихо и аккуратно, проверяем доводчики ящиков.' },
      { label: '04 · Письменная гарантия на массив', val: '5 лет', pct: 100, detail: 'Если со временем понадобится снять бортик или докупить ящики в тот же цвет, сделаем без проблем.' },
    ];
    el.innerHTML = `
      <div class="wt-list">
        ${STEPS.map((s, i) => `
          <div class="wt-row ${i === 3 ? 'is-on' : ''}" data-wt="${i}">
            <div class="wt-top"><span>${s.label}</span><span style="color:var(--accent);font-family:var(--font-mono);">${s.val}</span></div>
            <div class="wt-bar"><div class="wt-fill" style="width:${s.pct}%"></div></div>
          </div>
        `).join('')}
      </div>
      <div style="margin-top:12px;padding:12px 14px;border-radius:14px;background:var(--bg);border:1px solid var(--line);font-size:13.5px;color:var(--ink-2);" data-wtd>
        ${STEPS[3].detail}
      </div>
    `;
    const det = el.querySelector('[data-wtd]');
    el.querySelectorAll('[data-wt]').forEach((r) => {
      r.addEventListener('click', () => {
        el.querySelectorAll('[data-wt]').forEach((x) => x.classList.toggle('is-on', x === r));
        det.textContent = STEPS[Number(r.dataset.wt)].detail;
      });
    });
  }
  mountW09();
})();
