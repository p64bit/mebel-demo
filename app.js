(() => {
  const V = '?v=8';
  const params = new URLSearchParams(location.search);
  if (params.get('wl') === '1' || params.get('wl') === 'true') {
    document.body.classList.add('is-wl');
    document.title = 'Детские кровати на заказ · Фото-конфигуратор';
  }

  const scrollBar = document.getElementById('scrollBar');
  window.addEventListener('scroll', () => {
    if (!scrollBar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    scrollBar.style.transform = `scaleX(${h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0})`;
  }, { passive: true });

  const toastEl = document.getElementById('appToast');
  let toastT = 0;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-show'), 2500);
  }
  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg || 'Скопировано в буфер');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast(msg || 'Скопировано'); } catch {}
      ta.remove();
    }
  }

  const PHOTOS = {
    house: {
      beech: `./assets/img/scenes/house_beech.webp${V}`,
      oak: `./assets/img/scenes/house_oak.webp${V}`,
      milk: `./assets/img/scenes/house_milk.webp${V}`,
      sage: `./assets/img/scenes/house_sage.webp${V}`,
      graphite: `./assets/img/scenes/house_graphite.webp${V}`,
      open: {
        beech: `./assets/img/scenes/house_beech_open.webp${V}`,
        oak: `./assets/img/scenes/house_oak_open.webp${V}`,
        milk: `./assets/img/scenes/house_milk_open.webp${V}`,
        sage: `./assets/img/scenes/house_sage_open.webp${V}`,
        graphite: `./assets/img/scenes/house_graphite_open.webp${V}`,
      },
      no_drawers: `./assets/img/scenes/house_no_drawers.webp${V}`,
      no_rail: `./assets/img/scenes/house_no_rail.webp${V}`,
    },
    classic: {
      beech: `./assets/img/scenes/classic_beech.webp${V}`,
      oak: `./assets/img/scenes/classic_oak.webp${V}`,
      milk: `./assets/img/scenes/classic_milk.webp${V}`,
      sage: `./assets/img/scenes/classic_sage.webp${V}`,
      graphite: `./assets/img/scenes/classic_graphite.webp${V}`,
    },
    bunk: {
      beech: `./assets/img/scenes/bunk_beech.webp${V}`,
      oak: `./assets/img/scenes/bunk_oak.webp${V}`,
      milk: `./assets/img/scenes/bunk_milk.webp${V}`,
      sage: `./assets/img/scenes/bunk_sage.webp${V}`,
      graphite: `./assets/img/scenes/bunk_graphite.webp${V}`,
    },
  };

  const VIDEOS = {
    open: {
      beech: `./assets/img/scenes/drawers_open_beech.mp4${V}`,
      oak: `./assets/img/scenes/drawers_open_oak.mp4${V}`,
      milk: `./assets/img/scenes/drawers_open_milk.mp4${V}`,
      sage: `./assets/img/scenes/drawers_open_sage.mp4${V}`,
      graphite: `./assets/img/scenes/drawers_open_graphite.mp4${V}`,
    },
    close: {
      beech: `./assets/img/scenes/drawers_close_beech.mp4${V}`,
      oak: `./assets/img/scenes/drawers_close_oak.mp4${V}`,
      milk: `./assets/img/scenes/drawers_close_milk.mp4${V}`,
      sage: `./assets/img/scenes/drawers_close_sage.mp4${V}`,
      graphite: `./assets/img/scenes/drawers_close_graphite.mp4${V}`,
    },
  };

  const FINISH_ORDER = ['beech', 'oak', 'milk', 'sage', 'graphite'];
  const MODELS = {
    house: { name: 'Кровать-домик «Сканди»', short: 'Домик', base: 24900, height: 168 },
    classic: { name: 'Классика «Нордик»', short: 'Классика', base: 19900, height: 84 },
    bunk: { name: 'Двухъярусная «Лофт»', short: 'Два яруса', base: 36900, height: 186 },
  };
  const SIZES = {
    '160x80': { label: '160 × 80', extra: 0 },
    '180x90': { label: '180 × 90', extra: 0 },
    '190x90': { label: '190 × 90', extra: 1800 },
    '200x90': { label: '200 × 90', extra: 2900 },
  };
  const FINISHES = {
    beech: { name: 'Натуральный бук', extra: 0 },
    oak: { name: 'Тёплый дуб', extra: 2400 },
    milk: { name: 'Молочная эмаль EN 71-3', extra: 1900 },
    sage: { name: 'Сканди шалфей EN 71-3', extra: 2200 },
    graphite: { name: 'Графит матовый EN 71-3', extra: 2200 },
  };
  const OPTIONS = {
    drawers: { label: '2 выдвижных ящика', price: 5400, id: 'optDrawers' },
    rail: { label: 'Съёмный защитный бортик', price: 2900, id: 'optRail' },
    mattress: { label: 'Ортопедический матрас', price: 11900, id: 'optMattress' },
    custom_size: { label: 'Размер под нишу', price: 2500, id: 'optCustomSize' },
    garland: { label: 'Гирлянда-ночник 5V', price: 1600, id: 'optGarland' },
    assembly: { label: 'Сборка и подъём', price: 3500, id: 'optAssembly' },
  };

  const CITIES = {
    moscow: { label: 'Москва (в пределах МКАД)', price: 0, lon: 37.6173, lat: 55.7558, zoom: 10, note: 'Своя курьерская доставка по Москве внутри МКАД: бесплатно.' },
    mo: { label: 'Московская область (до 50 км)', price: 1900, lon: 37.95, lat: 55.89, zoom: 9, note: 'Доставка фирменным транспортом по МО за 1 день.' },
    spb: { label: 'Санкт-Петербург', price: 3200, lon: 30.3609, lat: 59.9311, zoom: 10, note: 'ТК ПЭК / Деловые Линии в жёсткой обрешётке (2–3 дня).' },
    kazan: { label: 'Казань / Н. Новгород', price: 3400, lon: 49.1064, lat: 55.7961, zoom: 9, note: 'ТК в обрешётке со страховкой (3–4 дня).' },
    south: { label: 'Краснодар / Ростов-на-Дону', price: 4200, lon: 38.9753, lat: 45.0355, zoom: 9, note: 'ТК в обрешётке со страховкой (4–5 дней).' },
    ekb: { label: 'Екатеринбург / Урал', price: 4400, lon: 60.6057, lat: 56.8389, zoom: 9, note: 'ТК в обрешётке со страховкой (4–6 дней).' },
    nsk: { label: 'Новосибирск / РФ', price: 5500, lon: 82.9357, lat: 55.0084, zoom: 9, note: 'ТК в обрешётке со страховкой (6–9 дней).' },
  };

  const state = {
    model: 'house',
    size: '180x90',
    finish: 'beech',
    photoState: 'default', // 'default' | 'open_drawers' | 'no_drawers' | 'no_rail'
    opts: { drawers: true, rail: true, mattress: false, custom_size: false, garland: false, assembly: false },
    cityKey: 'moscow',
    deliveryPrice: 0,
    deliveryLabel: CITIES.moscow.label,
    note: '',
    lastDraftText: '',
  };

  const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const vidEl = document.getElementById('drawersVideo');
  const mapFrame = document.getElementById('yandexMapFrame');
  let lastMapKey = 'moscow';

  function updateYandexMap(cityKey) {
    const c = CITIES[cityKey];
    if (!c || !mapFrame || cityKey === lastMapKey) return;
    lastMapKey = cityKey;
    const lon = c.lon.toFixed(6);
    const lat = c.lat.toFixed(6);
    mapFrame.src = `https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=${c.zoom}&pt=${lon}%2C${lat},pm2rdm`;
  }

  function stopVideo() {
    if (!vidEl) return;
    vidEl.pause();
    vidEl.classList.remove('is-playing');
  }

  function playDrawerVideo(direction) {
    if (!vidEl) return;
    const src = VIDEOS[direction]?.[state.finish] || VIDEOS[direction]?.beech;
    if (!src) return;
    if (vidEl.getAttribute('src') !== src) {
      vidEl.setAttribute('src', src);
      vidEl.load();
    }
    vidEl.currentTime = 0;
    vidEl.classList.add('is-playing');
    vidEl.play().catch(() => vidEl.classList.remove('is-playing'));
  }

  vidEl?.addEventListener('ended', () => vidEl.classList.remove('is-playing'));

  function resolvePhoto() {
    if (state.model === 'house') {
      if (state.photoState === 'open_drawers') {
        return PHOTOS.house.open[state.finish] || PHOTOS.house.open.beech;
      }
      if (state.photoState === 'no_drawers') return PHOTOS.house.no_drawers;
      if (state.photoState === 'no_rail') return PHOTOS.house.no_rail;
    }
    return PHOTOS[state.model]?.[state.finish] || PHOTOS.house.beech;
  }

  function selectCity(key) {
    const c = CITIES[key];
    if (!c) return;
    state.cityKey = key;
    state.deliveryLabel = c.label;
    state.deliveryPrice = c.price;
    const inp = document.getElementById('cityInput');
    if (inp) inp.value = c.label;
    const hint = document.getElementById('deliveryHint');
    if (hint) hint.textContent = c.note;
    updateYandexMap(key);
    syncUI();
  }

  function estimateCityByText(raw) {
    const q = raw.trim().toLowerCase();
    if (!q) return { key: 'moscow', label: CITIES.moscow.label, price: 0, note: CITIES.moscow.note };
    if (/(москва|мкад|зеленоград)/.test(q)) return { key: 'moscow', label: `г. ${raw.trim()} (МКАД)`, price: 0, note: CITIES.moscow.note };
    if (/(химки|мытищи|одинцово|балашиха|подольск|королев|королёв|люберцы|красногорск|московская|область)/.test(q)) return { key: 'mo', label: `МО · ${raw.trim()}`, price: 1900, note: CITIES.mo.note };
    if (/(питер|петербург|спб|ленинград|тверь|ярославль|тула|калуга|воронеж|рязань)/.test(q)) return { key: 'spb', label: `г. ${raw.trim()}`, price: 3200, note: CITIES.spb.note };
    if (/(казан|нижний|новгород|самара|саратов|уфа|пермь|волгоград)/.test(q)) return { key: 'kazan', label: `г. ${raw.trim()}`, price: 3400, note: CITIES.kazan.note };
    if (/(краснодар|ростов|сочи|ставрополь|крым|севастополь)/.test(q)) return { key: 'south', label: `г. ${raw.trim()}`, price: 4200, note: CITIES.south.note };
    if (/(екатеринбург|екб|челябинск|тюмень|омск)/.test(q)) return { key: 'ekb', label: `г. ${raw.trim()}`, price: 4400, note: CITIES.ekb.note };
    return { key: 'nsk', label: `г. ${raw.trim()} (ТК по РФ)`, price: 5500, note: CITIES.nsk.note };
  }

  // videoAction: null | 'open' | 'close'
  function syncUI(videoAction = null) {
    const m = MODELS[state.model];
    const s = SIZES[state.size];
    const f = FINISHES[state.finish];

    if (videoAction && state.model === 'house') {
      playDrawerVideo(videoAction);
    } else {
      stopVideo();
    }

    const img = document.getElementById('liveBedPhoto');
    const nextSrc = resolvePhoto();
    if (img && img.getAttribute('src') !== nextSrc) {
      img.src = nextSrc;
      img.alt = `${m.name} · ${f.name}`;
    }

    const isHouse = state.model === 'house';
    const isOpen = isHouse && state.photoState === 'open_drawers';
    const hotspot = document.getElementById('drawerHotspot');
    const hotspotTip = document.getElementById('drawerHotspotTip');
    if (hotspot) {
      const canClickDrawers = isHouse && state.photoState !== 'no_drawers';
      hotspot.classList.toggle('is-hidden', !canClickDrawers);
      if (hotspotTip) {
        hotspotTip.textContent = isOpen
          ? 'Нажмите, чтобы закрыть ящики'
          : 'Нажмите на ящики, чтобы открыть';
      }
    }

    const stateLabels = {
      default: f.name,
      open_drawers: `${f.name} · Ящики открыты`,
      no_drawers: 'Без ящиков',
      no_rail: 'Без бортика',
    };
    document.getElementById('liveModelBadge').textContent = `${m.name} · ${isHouse ? stateLabels[state.photoState] : f.name}`;
    document.getElementById('liveSizeBadge').textContent = `${s.label} × ${m.height} см`;
    document.getElementById('calcFinishNote').textContent = `${f.name} · ${f.extra ? '+' + fmt(f.extra) + ' ₽' : 'включено'}`;

    document.querySelectorAll('#stateViewBar .state-pill').forEach((btn) => {
      const st = btn.dataset.photoState;
      btn.disabled = !isHouse && st !== 'default';
      btn.classList.toggle('is-active', isHouse ? st === state.photoState : st === 'default');
      if (st === 'default') btn.textContent = isOpen ? 'Закрыть ящики' : 'Ящики закрыты';
      if (st === 'open_drawers') btn.textContent = isOpen ? 'Ящики открыты' : 'Открыть ящики';
    });

    document.querySelectorAll('#calcModelTabs .tab-choice').forEach((b) => b.classList.toggle('is-active', b.dataset.model === state.model));
    document.querySelectorAll('#calcSizePills .size-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.size === state.size));
    document.querySelectorAll('#calcFinishGrid .drum-item').forEach((b) => b.classList.toggle('is-active', b.dataset.finish === state.finish));
    document.querySelectorAll('#deliveryChips .city-chip').forEach((b) => b.classList.toggle('is-active', b.dataset.city === state.cityKey));

    document.getElementById('deliveryBadge').textContent = `${state.deliveryLabel} · ${state.deliveryPrice ? fmt(state.deliveryPrice) + ' ₽' : 'Бесплатно'}`;
    document.getElementById('deliveryCostLabel').textContent = state.deliveryPrice ? `${fmt(state.deliveryPrice)} ₽` : '0 ₽';

    const lines = [
      { label: `${m.name} (${s.label} см)`, val: m.base + s.extra },
      { label: f.name, val: f.extra },
    ];
    Object.entries(OPTIONS).forEach(([k, info]) => {
      const card = document.querySelector(`[data-opt-card="${k}"]`);
      const cb = document.getElementById(info.id);
      if (cb) cb.checked = !!state.opts[k];
      if (card) card.classList.toggle('is-on', !!state.opts[k]);
      if (state.opts[k]) lines.push({ label: info.label, val: info.price });
    });
    lines.push({ label: `Доставка: ${state.deliveryLabel}`, val: state.deliveryPrice });

    const total = lines.reduce((acc, it) => acc + it.val, 0);
    document.getElementById('sumModelShort').textContent = `${m.short} ${s.label}`;
    document.getElementById('sumTotal').textContent = fmt(total);
    document.getElementById('sumMonthly').textContent = `${fmt(total / 6)} ₽/мес`;
    document.getElementById('sumLines').innerHTML = lines.map((l) => `<li><span>${l.label}</span><b>${l.val ? fmt(l.val) + ' ₽' : '0 ₽'}</b></li>`).join('');

    const chosenOpts = Object.entries(OPTIONS).filter(([k]) => state.opts[k]).map(([, v]) => v.label);
    const draftLines = [
      'Здравствуйте! Хочу уточнить заказ детской кровати:',
      `Модель: ${m.name}`,
      `Размер: ${s.label} см`,
      `Оттенок: ${f.name}`,
      `Опции: ${chosenOpts.length ? chosenOpts.join(', ') : 'базовая комплектация'}`,
      `Доставка: ${state.deliveryLabel} (${state.deliveryPrice ? fmt(state.deliveryPrice) + ' ₽' : 'бесплатно'})`,
      `Ориентир итого: от ${fmt(total)} ₽`,
    ];
    if (state.note.trim()) draftLines.push(`Пожелания: ${state.note.trim()}`);
    state.lastDraftText = draftLines.join('\n');

    const tgUrl = `https://t.me/site7770?text=${encodeURIComponent(state.lastDraftText)}`;
    document.getElementById('btnSendTelegram').href = tgUrl;
    document.getElementById('btnFooterTg').href = tgUrl;
  }

  function toggleDrawers() {
    if (state.model !== 'house') return;
    if (state.photoState === 'open_drawers') {
      state.photoState = 'default';
      syncUI('close');
    } else {
      state.opts.drawers = true;
      state.photoState = 'open_drawers';
      syncUI('open');
    }
  }

  // Invisible hotspot directly on drawers!
  document.getElementById('drawerHotspot')?.addEventListener('click', toggleDrawers);

  // Catalog cards live color swap
  document.querySelectorAll('#catalogGrid .tylko-card').forEach((card) => {
    const model = card.dataset.cardModel;
    const img = card.querySelector('.card-photo');
    let selectedFinish = card.querySelector('.c-dot.is-active')?.dataset.finish || 'beech';

    card.querySelectorAll('.c-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        selectedFinish = dot.dataset.finish;
        card.querySelectorAll('.c-dot').forEach((d) => d.classList.toggle('is-active', d === dot));
        if (img && PHOTOS[model]?.[selectedFinish]) img.src = PHOTOS[model][selectedFinish];
      });
    });

    card.querySelector('.card-go-calc')?.addEventListener('click', () => {
      state.model = model;
      state.finish = selectedFinish;
      if (model !== 'house') state.photoState = 'default';
      syncUI();
      document.getElementById('calc')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Drum arrows & items: KEEP open_drawers fixed when switching colors!
  function switchFinish(nextFinish) {
    state.finish = nextFinish;
    if (state.photoState !== 'open_drawers') {
      state.photoState = 'default';
    }
    syncUI();
  }

  document.getElementById('drumPrev')?.addEventListener('click', () => {
    const i = FINISH_ORDER.indexOf(state.finish);
    switchFinish(FINISH_ORDER[(i - 1 + FINISH_ORDER.length) % FINISH_ORDER.length]);
  });
  document.getElementById('drumNext')?.addEventListener('click', () => {
    const i = FINISH_ORDER.indexOf(state.finish);
    switchFinish(FINISH_ORDER[(i + 1) % FINISH_ORDER.length]);
  });
  document.querySelectorAll('#calcFinishGrid .drum-item').forEach((btn) => {
    btn.addEventListener('click', () => switchFinish(btn.dataset.finish));
  });

  // Model, size, state pills
  document.querySelectorAll('#calcModelTabs .tab-choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.model = btn.dataset.model;
      if (state.model !== 'house') state.photoState = 'default';
      syncUI();
    });
  });
  document.querySelectorAll('#calcSizePills .size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.size = btn.dataset.size;
      syncUI();
    });
  });
  document.querySelectorAll('#stateViewBar .state-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const target = btn.dataset.photoState;
      const wasOpen = state.photoState === 'open_drawers';
      if (target === 'open_drawers') {
        if (wasOpen) {
          state.photoState = 'default';
          syncUI('close');
        } else {
          state.opts.drawers = true;
          state.photoState = 'open_drawers';
          syncUI('open');
        }
        return;
      }
      if (target === 'default') {
        state.photoState = 'default';
        syncUI(wasOpen ? 'close' : null);
        return;
      }
      state.photoState = target;
      if (target === 'no_drawers') state.opts.drawers = false;
      if (target === 'no_rail') state.opts.rail = false;
      syncUI();
    });
  });

  Object.entries(OPTIONS).forEach(([k, info]) => {
    document.getElementById(info.id)?.addEventListener('change', (e) => {
      state.opts[k] = e.target.checked;
      if (state.model === 'house') {
        if (k === 'drawers' && !e.target.checked) state.photoState = 'no_drawers';
        else if (k === 'rail' && !e.target.checked) state.photoState = 'no_rail';
        else if (state.photoState !== 'open_drawers') state.photoState = 'default';
      }
      syncUI();
    });
  });

  // Delivery chips & input
  document.querySelectorAll('#deliveryChips .city-chip').forEach((chip) => {
    chip.addEventListener('click', () => selectCity(chip.dataset.city));
  });
  document.getElementById('cityInput')?.addEventListener('input', (e) => {
    const est = estimateCityByText(e.target.value);
    state.cityKey = est.key;
    state.deliveryLabel = est.label;
    state.deliveryPrice = est.price;
    document.getElementById('deliveryHint').textContent = est.note;
    updateYandexMap(est.key);
    syncUI();
  });

  document.getElementById('btnResetOpts')?.addEventListener('click', () => {
    Object.keys(state.opts).forEach((k) => { state.opts[k] = false; });
    state.photoState = 'default';
    syncUI();
    showToast('Дополнительные опции сброшены');
  });

  document.getElementById('clientNote')?.addEventListener('input', (e) => {
    state.note = e.target.value;
    syncUI();
  });
  document.getElementById('btnCopyDraft')?.addEventListener('click', () => {
    copyText(state.lastDraftText, 'Смета скопирована в буфер');
  });
  document.getElementById('btnSendTelegram')?.addEventListener('click', () => {
    copyText(state.lastDraftText, 'Расчёт скопирован · Открываем @site7770');
  });

  // Before/After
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

  // Craft pills
  const CRAFT = [
    { step: 'УЗЕЛ 01 / 06', title: 'Скругление всех кромок радиусом R4', desc: 'Каждую деталь фрезеруем и шлифуем вручную в 3 прохода зерном до P320. Никаких острых граней, заноз или жёстких стыков.', spec: 'Стандарт: ручная финишная шлифовка P320' },
    { step: 'УЗЕЛ 02 / 06', title: 'Цельный массив кавказского бука', desc: 'Никакого ДСП и пустотелого ЛДСП. Плотная древесина камерной сушки не рассыхается и держит крепёж годами.', spec: 'Влажность древесины: 8–10% (камерная сушка)' },
    { step: 'УЗЕЛ 03 / 06', title: 'Безопасное покрытие EN 71-3', desc: 'Водные эмали и твёрдые масла без запаха и растворителей. Сертифицированы для детских игрушек и кроваток.', spec: 'Допуск: EN 71-3 (безопасно для малышей)' },
    { step: 'УЗЕЛ 04 / 06', title: 'Съёмный защитный бортик', desc: 'Защищает во сне и легко снимается без следов, когда ребёнок подрастёт. Ставится слева или справа.', spec: 'Высота бортика: 32 см над уровнем матраса' },
    { step: 'УЗЕЛ 05 / 06', title: 'Ортопедическое основание до 120 кг', desc: 'Усиленные берёзовые ламели с шагом 4 см выдерживают ребёнка вместе с родителем и активные игры.', spec: 'Статическая нагрузка: до 120 кг' },
    { step: 'УЗЕЛ 06 / 06', title: 'Два глубоких ящика на мягких колёсах', desc: 'Выкатываются бесшумно и не царапают паркет или ламинат. Вмещают постельное бельё и крупные игрушки.', spec: 'Колёса: прорезиненные, до 25 кг на ящик' },
  ];
  document.querySelectorAll('#craftPills .hs-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.hs);
      const item = CRAFT[idx] || CRAFT[0];
      document.querySelectorAll('#craftPills .hs-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.getElementById('hsStep').textContent = item.step;
      document.getElementById('hsTitle').textContent = item.title;
      document.getElementById('hsDesc').textContent = item.desc;
      document.getElementById('hsSpec').textContent = item.spec;
    });
  });

  syncUI();
})();
