(() => {
  // White-label ?wl=1 mode
  const params = new URLSearchParams(location.search);
  const isWl = params.get('wl') === '1' || params.get('wl') === 'true';
  if (isWl) {
    document.body.classList.add('is-wl');
    document.title = 'Детские кровати на заказ · Фото и 3D-конфигуратор';
  }

  // Scroll progress bar
  const scrollBar = document.getElementById('scrollBar');
  window.addEventListener('scroll', () => {
    if (!scrollBar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    scrollBar.style.transform = `scaleX(${p})`;
  }, { passive: true });

  // Toast & clipboard
  const toastEl = document.getElementById('appToast');
  let toastTimer = 0;
  window.showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2600);
  };
  window.copyToClipboard = async (text, msg) => {
    try {
      await navigator.clipboard.writeText(text);
      window.showToast(msg || 'Скопировано в буфер');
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

  // W03 Safety Hotspots on real photo
  const HOTSPOTS = [
    {
      step: 'УЗЕЛ 01 / 06',
      title: 'Скругление всех кромок радиусом R4',
      desc: 'Каждую деталь фрезеруем и шлифуем вручную в 3 прохода зерном до P320. Никаких острых граней, заноз или жёстких стыков.',
      spec: 'Стандарт: ручная финишная шлифовка P320',
    },
    {
      step: 'УЗЕЛ 02 / 06',
      title: 'Цельный массив кавказского бука',
      desc: 'Никакого ДСП и пустотелого ЛДСП. Плотная древесина камерной сушки не рассыхается и держит крепёж годами.',
      spec: 'Влажность древесины: 8–10% (камерная сушка)',
    },
    {
      step: 'УЗЕЛ 03 / 06',
      title: 'Безопасное покрытие EN 71-3',
      desc: 'Водные эмали и твёрдые масла без запаха и растворителей. Сертифицированы для детских игрушек и кроваток.',
      spec: 'Допуск: EN 71-3 (безопасно при контакте со ртом)',
    },
    {
      step: 'УЗЕЛ 04 / 06',
      title: 'Съёмный защитный бортик',
      desc: 'Защищает малыша во сне и легко снимается без следов, когда ребёнок подрастёт. Можно поставить слева или справа.',
      spec: 'Высота бортика: 32 см над уровнем матраса',
    },
    {
      step: 'УЗЕЛ 05 / 06',
      title: 'Ортопедическое основание до 120 кг',
      desc: 'Усиленные берёзовые ламели с шагом 4 см выдерживают ребёнка вместе с родителем и активные игры.',
      spec: 'Статическая нагрузка: до 120 кг',
    },
    {
      step: 'УЗЕЛ 06 / 06',
      title: 'Два глубоких ящика на мягких колёсах',
      desc: 'Выкатываются бесшумно и не царапают паркет или ламинат. Удобно хранить постельное бельё и крупные игрушки.',
      spec: 'Колёса: прорезиненные, нагрузка 25 кг на ящик',
    },
  ];

  function selectHotspot(idx) {
    const item = HOTSPOTS[idx] || HOTSPOTS[0];
    document.querySelectorAll('.hs-pin').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.hs) === idx));
    document.querySelectorAll('.hs-pill').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.hs) === idx));
    const step = document.getElementById('hsStep');
    const title = document.getElementById('hsTitle');
    const desc = document.getElementById('hsDesc');
    const spec = document.getElementById('hsSpec');
    if (step) step.textContent = item.step;
    if (title) title.textContent = item.title;
    if (desc) desc.textContent = item.desc;
    if (spec) spec.textContent = item.spec;
  }

  document.querySelectorAll('.hs-pin, .hs-pill').forEach((btn) => {
    btn.addEventListener('click', () => selectHotspot(Number(btn.dataset.hs)));
  });

  // W01 Real Photo Before / After Curtain
  const baRange = document.getElementById('baRange');
  const baBeforeClip = document.getElementById('baBeforeClip');
  const baDivider = document.getElementById('baDivider');
  function updateBA(val) {
    const v = Math.min(96, Math.max(4, Number(val)));
    if (baBeforeClip) baBeforeClip.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
    if (baDivider) baDivider.style.left = `${v}%`;
  }
  baRange?.addEventListener('input', (e) => updateBA(e.target.value));
  updateBA(50);

  // Pick model from showcase cards
  document.querySelectorAll('.pick-model-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.pickModel;
      if (m && typeof window.selectConfigModel === 'function') {
        window.selectConfigModel(m);
      }
      document.getElementById('configurator')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Footer Telegram button reuses configurator builder
  document.getElementById('btnFooterTg')?.addEventListener('click', () => {
    document.getElementById('btnSendTg')?.click();
  });
})();
