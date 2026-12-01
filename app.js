(() => {
  const V = '?v=11';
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
    toastT = setTimeout(() => toastEl.classList.remove('is-show'), 2600);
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

  // === TRUE CUSTOM CURSOR ON DESKTOP ===
  function initCursor() {
    const cur = document.getElementById('customCursor');
    if (!cur || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.documentElement.classList.add('has-custom-cursor');
    let mx = -100, my = -100, cx = -100, cy = -100;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      cur.classList.add('is-visible');
      const overIframe = e.target && e.target.tagName === 'IFRAME';
      cur.classList.toggle('is-hidden-iframe', !!overIframe);
    }, { passive: true });
    document.addEventListener('mouseleave', () => cur.classList.remove('is-visible'));
    document.addEventListener('mouseover', (e) => {
      const hit = e.target.closest('a, button, .masonry-item, .opt-card, summary, .addr-opt');
      cur.classList.toggle('is-hover', !!hit);
    });
    const mapWrap = document.querySelector('.yandex-map-wrap');
    mapWrap?.addEventListener('mouseenter', () => cur.classList.add('is-hidden-iframe'));
    mapWrap?.addEventListener('mouseleave', () => cur.classList.remove('is-hidden-iframe'));

    const tick = () => {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      const w = cur.offsetWidth / 2;
      cur.style.transform = `translate3d(${cx - w}px, ${cy - w}px, 0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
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

  const MOSCOW_LAT = 55.7558;
  const MOSCOW_LON = 37.6173;

  const CITIES = {
    moscow: { label: 'Москва (в пределах МКАД)', price: 0, lon: 37.6173, lat: 55.7558, zoom: 10, note: 'Своя курьерская доставка по Москве внутри МКАД: бесплатно.' },
    mo: { label: 'Московская область (до 50 км)', price: 1900, lon: 37.95, lat: 55.89, zoom: 9, note: 'Доставка фирменным транспортом по МО за 1 день.' },
    spb: { label: 'Санкт-Петербург', price: 3200, lon: 30.3609, lat: 59.9311, zoom: 10, note: 'ТК ПЭК / Деловые Линии в жёсткой обрешётке (2–3 дня).' },
    kazan: { label: 'Казань / Н. Новгород', price: 3400, lon: 49.1064, lat: 55.7961, zoom: 9, note: 'ТК в обрешётке со страховкой (3–4 дня).' },
    south: { label: 'Краснодар / Ростов-на-Дону', price: 4200, lon: 38.9753, lat: 45.0355, zoom: 9, note: 'ТК в обрешётке со страховкой (4–5 дней).' },
    ekb: { label: 'Екатеринбург / Урал', price: 4400, lon: 60.6057, lat: 56.8389, zoom: 9, note: 'ТК в обрешётке со страховкой (4–6 дней).' },
    nsk: { label: 'Новосибирск / РФ', price: 5500, lon: 82.9357, lat: 55.0084, zoom: 9, note: 'ТК в обрешётке со страховкой (6–9 дней).' },
  };

  const LOCAL_ADDRESS_PRESETS = [
    { title: 'Москва, Тверская улица, 12', sub: 'Центральный АО · внутри МКАД', lat: 55.7642, lon: 37.6064, zoom: 15 },
    { title: 'Москва, Ленинский проспект, 68', sub: 'ЮЗАО · внутри МКАД', lat: 55.6946, lon: 37.5508, zoom: 15 },
    { title: 'Москва, Проспект Мира, 102', sub: 'СВАО · внутри МКАД', lat: 55.8021, lon: 37.6382, zoom: 15 },
    { title: 'Химки, Ленинградская улица, 19', sub: 'Московская область · ~5 км от МКАД', lat: 55.8970, lon: 37.4297, zoom: 15 },
    { title: 'Одинцово, Можайское шоссе, 71', sub: 'Московская область · ~8 км от МКАД', lat: 55.6789, lon: 37.2784, zoom: 15 },
    { title: 'Мытищи, Олимпийский проспект, 15', sub: 'Московская область · ~6 км от МКАД', lat: 55.9105, lon: 37.7565, zoom: 15 },
    { title: 'Подольск, проспект Ленина, 97', sub: 'Московская область · ~18 км от МКАД', lat: 55.4312, lon: 37.5458, zoom: 15 },
    { title: 'Санкт-Петербург, Невский проспект, 54', sub: 'Санкт-Петербург', lat: 59.9343, lon: 30.3351, zoom: 15 },
    { title: 'Казань, улица Баумана, 44', sub: 'Республика Татарстан', lat: 55.7903, lon: 49.1144, zoom: 15 },
    { title: 'Нижний Новгород, Большая Покровская, 20', sub: 'Нижегородская область', lat: 56.3215, lon: 44.0005, zoom: 15 },
    { title: 'Краснодар, Красная улица, 122', sub: 'Краснодарский край', lat: 45.0393, lon: 38.9753, zoom: 15 },
    { title: 'Екатеринбург, проспект Ленина, 50', sub: 'Свердловская область', lat: 56.8389, lon: 60.6147, zoom: 15 },
    { title: 'Новосибирск, Красный проспект, 65', sub: 'Новосибирская область', lat: 55.0415, lon: 82.9195, zoom: 15 },
    { title: 'Сочи, Курортный проспект, 50', sub: 'Краснодарский край', lat: 43.5724, lon: 39.7342, zoom: 15 },
    { title: 'Самара, Московское шоссе, 18', sub: 'Самарская область', lat: 53.2122, lon: 50.1782, zoom: 15 },
    { title: 'Тюмень, улица Республики, 90', sub: 'Тюменская область', lat: 57.1522, lon: 65.5412, zoom: 15 },
  ];

  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (d) => (d * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function calcDeliveryByCoords(lat, lon) {
    const straightKm = haversineKm(MOSCOW_LAT, MOSCOW_LON, lat, lon);
    const roadKm = Math.round(straightKm * 1.2);
    if (straightKm <= 16.5) {
      return { price: 0, roadKm, eta: '1 день (свой курьер)', zoneKey: 'moscow', desc: 'В пределах МКАД: доставка бесплатно (своя курьерская служба).' };
    }
    if (straightKm <= 65) {
      const beyondMkad = Math.max(1, Math.round(straightKm - 16));
      const price = Math.round((1200 + beyondMkad * 45) / 100) * 100;
      return { price, roadKm, eta: '1–2 дня (фирменный транспорт)', zoneKey: 'mo', desc: `~${beyondMkad} км от МКАД · фирменный транспорт: ${fmt(price)} ₽ (1–2 дня).` };
    }
    const price = Math.min(7900, Math.round((2400 + roadKm * 1.35) / 100) * 100);
    const days = roadKm < 900 ? '2–4 дня' : roadKm < 2000 ? '4–6 дней' : '6–9 дней';
    return { price, roadKm, eta: `${days} (ТК ПЭК / Деловые Линии)`, zoneKey: null, desc: `~${fmt(roadKm)} км от Москвы · ТК в обрешётке со страховкой: ${fmt(price)} ₽ (${days}).` };
  }

  const state = {
    model: 'house',
    size: '180x90',
    finish: 'beech',
    photoState: 'default',
    opts: { drawers: true, rail: true, mattress: false, custom_size: false, garland: false, assembly: false },
    cityKey: 'moscow',
    deliveryPrice: 0,
    deliveryLabel: CITIES.moscow.label,
    note: '',
    cart: [], // Multi-bed order items!
    lastDraftText: '',
  };

  const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const vidEl = document.getElementById('drawersVideo');
  const bedImg = document.getElementById('liveBedPhoto');
  const mapFrame = document.getElementById('yandexMapFrame');
  let lastMapSrc = '';

  function setYandexMapCoords(lat, lon, zoom = 10) {
    if (!mapFrame) return;
    const lonS = Number(lon).toFixed(6);
    const latS = Number(lat).toFixed(6);
    const next = `https://yandex.ru/map-widget/v1/?ll=${lonS}%2C${latS}&z=${zoom}&pt=${lonS}%2C${latS},pm2rdm`;
    if (next !== lastMapSrc) {
      lastMapSrc = next;
      mapFrame.src = next;
    }
  }

  // === ZERO-FLICKER DRAWER VIDEO TRANSITION ===
  let vidRunId = 0;

  function stopVideoImmediate() {
    vidRunId += 1;
    if (!vidEl) return;
    vidEl.pause();
    vidEl.classList.remove('is-playing');
  }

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

  function playSeamlessDrawerVideo(direction, finalPhotoUrl) {
    if (!vidEl || !bedImg) return;
    const runId = ++vidRunId;
    const videoUrl = VIDEOS[direction]?.[state.finish] || VIDEOS[direction]?.beech;
    if (!videoUrl) { bedImg.src = finalPhotoUrl; return; }

    const preload = new Image();
    preload.src = finalPhotoUrl;

    vidEl.classList.remove('is-playing');
    if (vidEl.getAttribute('src') !== videoUrl) {
      vidEl.setAttribute('src', videoUrl);
      vidEl.load();
    } else {
      vidEl.currentTime = 0;
    }

    let revealed = false;
    const revealVideoAndSwapBehind = () => {
      if (runId !== vidRunId || revealed) return;
      revealed = true;
      vidEl.classList.add('is-playing');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (runId === vidRunId) bedImg.src = finalPhotoUrl;
        });
      });
    };

    const startPlayback = () => {
      if (runId !== vidRunId) return;
      vidEl.currentTime = 0;
      const p = vidEl.play();
      if (typeof vidEl.requestVideoFrameCallback === 'function') {
        vidEl.requestVideoFrameCallback(() => revealVideoAndSwapBehind());
      } else {
        vidEl.addEventListener('playing', () => requestAnimationFrame(revealVideoAndSwapBehind), { once: true });
      }
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (runId === vidRunId) {
            vidEl.classList.remove('is-playing');
            bedImg.src = finalPhotoUrl;
          }
        });
      }
    };

    if (vidEl.readyState >= 2) startPlayback();
    else vidEl.addEventListener('canplay', startPlayback, { once: true });

    vidEl.onended = () => {
      if (runId !== vidRunId) return;
      const finishHide = () => {
        if (runId !== vidRunId) return;
        bedImg.src = finalPhotoUrl;
        requestAnimationFrame(() => {
          if (runId === vidRunId) vidEl.classList.remove('is-playing');
        });
      };
      if (preload.complete) finishHide();
      else { preload.onload = finishHide; preload.onerror = finishHide; }
    };
  }

  function computeCurrentBed() {
    const m = MODELS[state.model];
    const s = SIZES[state.size];
    const f = FINISHES[state.finish];
    const chosenOpts = Object.entries(OPTIONS).filter(([k]) => state.opts[k]).map(([, v]) => v);
    const optsSum = chosenOpts.reduce((acc, o) => acc + o.price, 0);
    const bedPrice = m.base + s.extra + f.extra + optsSum;
    return {
      modelKey: state.model,
      modelName: m.name,
      shortName: m.short,
      sizeLabel: s.label,
      finishName: f.name,
      optsLabels: chosenOpts.map((o) => o.label),
      price: bedPrice,
      lines: [
        { label: `${m.name} (${s.label} см)`, val: m.base + s.extra },
        { label: f.name, val: f.extra },
        ...chosenOpts.map((o) => ({ label: o.label, val: o.price })),
      ],
    };
  }

  function renderCartUI(curBed) {
    const cartBox = document.getElementById('cartBox');
    const cartList = document.getElementById('cartList');
    const cartCountTitle = document.getElementById('cartCountTitle');
    const hdrBtn = document.getElementById('headerCartBtn');
    const hdrCnt = document.getElementById('headerCartCount');
    const addBtn = document.getElementById('btnAddToCart');

    const count = state.cart.length;
    if (hdrBtn && hdrCnt) {
      hdrBtn.hidden = count === 0;
      hdrCnt.textContent = String(count);
    }
    if (cartBox) cartBox.hidden = count === 0;
    if (cartCountTitle) cartCountTitle.textContent = `${count} ${count === 1 ? 'кровать' : count < 5 ? 'кровати' : 'кроватей'}`;

    if (cartList) {
      cartList.innerHTML = state.cart.map((item, idx) => `
        <li class="cart-row">
          <div class="cart-row-info">
            <strong>${idx + 1}. ${item.modelName} (${item.sizeLabel})</strong>
            <span>${item.finishName}${item.optsLabels.length ? ' · ' + item.optsLabels.join(', ') : ''}</span>
          </div>
          <div class="cart-row-right">
            <span class="cart-row-price">${fmt(item.price)} ₽</span>
            <button type="button" class="cart-del-btn" data-del-idx="${idx}" aria-label="Удалить кровать">×</button>
          </div>
        </li>
      `).join('');

      cartList.querySelectorAll('.cart-del-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.cart.splice(Number(btn.dataset.delIdx), 1);
          syncUI();
          showToast('Кровать удалена из заказа');
        });
      });
    }

    if (addBtn) {
      addBtn.textContent = count === 0
        ? `+ Добавить в заказ и выбрать ещё (${fmt(curBed.price)} ₽)`
        : `+ Добавить ещё эту кровать (+${fmt(curBed.price)} ₽)`;
    }
  }

  function syncUI(videoAction = null) {
    const m = MODELS[state.model];
    const s = SIZES[state.size];
    const f = FINISHES[state.finish];
    const nextSrc = resolvePhoto();

    if (videoAction && state.model === 'house') {
      playSeamlessDrawerVideo(videoAction, nextSrc);
    } else {
      stopVideoImmediate();
      if (bedImg && bedImg.getAttribute('src') !== nextSrc) {
        bedImg.src = nextSrc;
        bedImg.alt = `${m.name} · ${f.name}`;
      }
    }

    const isHouse = state.model === 'house';
    const isOpen = isHouse && state.photoState === 'open_drawers';

    const stateBar = document.getElementById('studioStateBar');
    if (stateBar) stateBar.hidden = !isHouse;

    const hotspot = document.getElementById('drawerHotspot');
    const hotspotTip = document.getElementById('drawerHotspotTip');
    if (hotspot) {
      const canClickDrawers = isHouse && state.photoState !== 'no_drawers';
      hotspot.classList.toggle('is-hidden', !canClickDrawers);
      if (hotspotTip) {
        hotspotTip.textContent = isOpen ? 'Нажмите, чтобы закрыть ящики' : 'Нажмите на ящики, чтобы открыть';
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

    Object.entries(OPTIONS).forEach(([k, info]) => {
      const card = document.querySelector(`[data-opt-card="${k}"]`);
      const cb = document.getElementById(info.id);
      if (cb) cb.checked = !!state.opts[k];
      if (card) card.classList.toggle('is-on', !!state.opts[k]);
    });

    const curBed = computeCurrentBed();
    renderCartUI(curBed);

    let total = 0;
    let displayLines = [];
    let draftLines = [];

    if (state.cart.length > 0) {
      const bedsSum = state.cart.reduce((acc, it) => acc + it.price, 0);
      total = bedsSum + state.deliveryPrice;
      displayLines = [
        ...state.cart.map((it, idx) => ({ label: `Кровать ${idx + 1}: ${it.shortName} ${it.sizeLabel}`, val: it.price })),
        { label: `Доставка: ${state.deliveryLabel}`, val: state.deliveryPrice },
      ];
      document.getElementById('sumModelShort').textContent = `${state.cart.length} шт. в заказе`;

      draftLines = [
        `Здравствуйте! Хочу заказать ${state.cart.length} детские кровати:`,
        ...state.cart.map((it, idx) => `${idx + 1}) ${it.modelName}, ${it.sizeLabel} см, ${it.finishName}${it.optsLabels.length ? ' (' + it.optsLabels.join(', ') + ')' : ''} = ${fmt(it.price)} ₽`),
        `Адрес доставки: ${state.deliveryLabel} (${state.deliveryPrice ? fmt(state.deliveryPrice) + ' ₽' : 'бесплатно'})`,
        `Ориентир итого: от ${fmt(total)} ₽`,
      ];
    } else {
      total = curBed.price + state.deliveryPrice;
      displayLines = [
        ...curBed.lines,
        { label: `Доставка: ${state.deliveryLabel}`, val: state.deliveryPrice },
      ];
      document.getElementById('sumModelShort').textContent = `${m.short} ${s.label}`;

      draftLines = [
        'Здравствуйте! Хочу уточнить заказ детской кровати:',
        `Модель: ${m.name}`,
        `Размер: ${s.label} см`,
        `Оттенок: ${f.name}`,
        `Опции: ${curBed.optsLabels.length ? curBed.optsLabels.join(', ') : 'базовая комплектация'}`,
        `Адрес доставки: ${state.deliveryLabel} (${state.deliveryPrice ? fmt(state.deliveryPrice) + ' ₽' : 'бесплатно'})`,
        `Ориентир итого: от ${fmt(total)} ₽`,
      ];
    }

    if (state.note.trim()) draftLines.push(`Пожелания: ${state.note.trim()}`);
    state.lastDraftText = draftLines.join('\n');

    document.getElementById('sumTotal').textContent = fmt(total);
    document.getElementById('sumMonthly').textContent = `${fmt(total / 6)} ₽/мес`;
    document.getElementById('sumLines').innerHTML = displayLines.map((l) => `<li><span>${l.label}</span><b>${l.val ? fmt(l.val) + ' ₽' : '0 ₽'}</b></li>`).join('');

    const tgUrl = `https://t.me/site7770?text=${encodeURIComponent(state.lastDraftText)}`;
    document.getElementById('btnSendTelegram').href = tgUrl;
    document.getElementById('btnFooterTg').href = tgUrl;
  }

  // Multi-bed cart buttons
  document.getElementById('btnAddToCart')?.addEventListener('click', () => {
    const curBed = computeCurrentBed();
    state.cart.push(curBed);
    syncUI();
    showToast(`Добавлено в заказ (${state.cart.length} шт.) · Можно выбрать ещё кровать`);
  });

  document.getElementById('btnClearCart')?.addEventListener('click', () => {
    state.cart = [];
    syncUI();
    showToast('Список кроватей очищен');
  });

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

  document.getElementById('drawerHotspot')?.addEventListener('click', toggleDrawers);

  // === EXACT ADDRESS AUTOCOMPLETE ===
  const cityInput = document.getElementById('cityInput');
  const addrDropdown = document.getElementById('addressDropdown');
  let searchTimer = 0;
  let searchSeq = 0;

  function renderAddressSuggestions(items) {
    if (!addrDropdown) return;
    if (!items.length) { addrDropdown.hidden = true; addrDropdown.innerHTML = ''; return; }
    addrDropdown.innerHTML = items.map((it, idx) => {
      const calc = calcDeliveryByCoords(it.lat, it.lon);
      const priceTxt = calc.price ? `${fmt(calc.price)} ₽` : '0 ₽';
      return `<button type="button" class="addr-opt" role="option" data-idx="${idx}">
        <span class="addr-opt-main">
          <span class="addr-opt-title">${it.title}</span>
          <span class="addr-opt-sub">${it.sub || calc.eta}</span>
        </span>
        <span class="addr-opt-price">${priceTxt}</span>
      </button>`;
    }).join('');
    addrDropdown.hidden = false;

    addrDropdown.querySelectorAll('.addr-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = items[Number(btn.dataset.idx)];
        if (it) applyExactAddress(it);
      });
    });
  }

  function applyExactAddress(it) {
    const calc = calcDeliveryByCoords(it.lat, it.lon);
    state.cityKey = calc.zoneKey || '';
    state.deliveryLabel = it.title;
    state.deliveryPrice = calc.price;
    if (cityInput) cityInput.value = it.title;
    if (addrDropdown) addrDropdown.hidden = true;
    const hint = document.getElementById('deliveryHint');
    if (hint) hint.textContent = `${it.title} · ${calc.desc}`;
    setYandexMapCoords(it.lat, it.lon, it.zoom || 15);
    syncUI();
  }

  async function fetchNominatim(q, seq) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=ru&accept-language=ru&limit=6&q=${encodeURIComponent(q)}`;
      const r = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!r.ok || seq !== searchSeq) return;
      const data = await r.json();
      if (seq !== searchSeq || !Array.isArray(data) || !data.length) return;
      const mapped = data.map((row) => {
        const a = row.address || {};
        const city = a.city || a.town || a.village || a.state || '';
        const road = a.road || a.pedestrian || a.suburb || '';
        const house = a.house_number || '';
        const shortParts = [city, road, house].filter(Boolean);
        const title = shortParts.length ? shortParts.join(', ') : row.display_name.split(',').slice(0, 3).join(',');
        return { title, sub: a.state || a.county || 'Россия', lat: parseFloat(row.lat), lon: parseFloat(row.lon), zoom: house || road ? 16 : 11 };
      });
      renderAddressSuggestions(mapped);
    } catch {}
  }

  cityInput?.addEventListener('input', (e) => {
    const q = e.target.value.trim();
    if (q.length < 2) { if (addrDropdown) addrDropdown.hidden = true; return; }
    const ql = q.toLowerCase();
    const localHits = LOCAL_ADDRESS_PRESETS.filter((p) => p.title.toLowerCase().includes(ql) || p.sub.toLowerCase().includes(ql)).slice(0, 5);
    if (localHits.length) renderAddressSuggestions(localHits);

    clearTimeout(searchTimer);
    const seq = ++searchSeq;
    searchTimer = setTimeout(() => fetchNominatim(q, seq), 280);
  });

  cityInput?.addEventListener('focus', () => {
    if (!cityInput.value.trim()) renderAddressSuggestions(LOCAL_ADDRESS_PRESETS.slice(0, 5));
  });

  document.addEventListener('click', (e) => {
    if (addrDropdown && !addrDropdown.hidden && !e.target.closest('.address-autocomplete')) addrDropdown.hidden = true;
  });

  function selectCity(key) {
    const c = CITIES[key];
    if (!c) return;
    state.cityKey = key;
    state.deliveryLabel = c.label;
    state.deliveryPrice = c.price;
    if (cityInput) cityInput.value = c.label;
    if (addrDropdown) addrDropdown.hidden = true;
    const hint = document.getElementById('deliveryHint');
    if (hint) hint.textContent = c.note;
    setYandexMapCoords(c.lat, c.lon, c.zoom);
    syncUI();
  }

  document.querySelectorAll('#deliveryChips .city-chip').forEach((chip) => {
    chip.addEventListener('click', () => selectCity(chip.dataset.city));
  });

  // === CATALOG CARDS LIVE COLOR SWAP ===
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

  function switchFinish(nextFinish) {
    state.finish = nextFinish;
    if (state.photoState !== 'open_drawers') state.photoState = 'default';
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

  document.querySelectorAll('#calcModelTabs .tab-choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.model = btn.dataset.model;
      if (state.model !== 'house') state.photoState = 'default';
      syncUI();
    });
  });
  document.querySelectorAll('#calcSizePills .size-btn').forEach((btn) => {
    btn.addEventListener('click', () => { state.size = btn.dataset.size; syncUI(); });
  });
  document.querySelectorAll('#stateViewBar .state-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.photoState;
      const wasOpen = state.photoState === 'open_drawers';
      if (target === 'open_drawers') {
        if (wasOpen) { state.photoState = 'default'; syncUI('close'); }
        else { state.opts.drawers = true; state.photoState = 'open_drawers'; syncUI('open'); }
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

  document.getElementById('btnResetOpts')?.addEventListener('click', () => {
    Object.keys(state.opts).forEach((k) => { state.opts[k] = false; });
    state.photoState = 'default';
    syncUI();
    showToast('Дополнительные опции сброшены');
  });

  document.getElementById('clientNote')?.addEventListener('input', (e) => { state.note = e.target.value; syncUI(); });
  document.getElementById('btnCopyDraft')?.addEventListener('click', () => copyText(state.lastDraftText, 'Смета скопирована в буфер'));
  document.getElementById('btnSendTelegram')?.addEventListener('click', () => copyText(state.lastDraftText, 'Заказ скопирован · Открываем @site7770'));

  // === BEFORE / AFTER ===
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

  // === CRAFT PILLS ===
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

  // === GSAP STAGGERED MENU ===
  function initStaggeredMenu() {
    const scope = document.getElementById('smScope');
    const panel = document.getElementById('smPanel');
    const backdrop = document.getElementById('smBackdrop');
    const preLayers = Array.from(document.querySelectorAll('#smPreLayers .sm-prelayer'));
    const toggleBtn = document.getElementById('smToggleBtn');
    const closeInside = document.getElementById('smCloseInside');
    const textInner = document.getElementById('smToggleText');
    const plusH = document.getElementById('smPlusH');
    const plusV = document.getElementById('smPlusV');
    if (!scope || !panel || !toggleBtn) return;

    let isOpen = false;
    const hasGsap = typeof window.gsap !== 'undefined';

    if (hasGsap) window.gsap.set([panel, ...preLayers], { xPercent: 100 });
    else [panel, ...preLayers].forEach((el) => { el.style.transform = 'translateX(100%)'; });

    function setOpen(next) {
      if (next === isOpen) return;
      isOpen = next;
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      scope.setAttribute('aria-hidden', String(!isOpen));
      scope.classList.toggle('is-open', isOpen);
      backdrop?.classList.toggle('is-open', isOpen);

      const labels = Array.from(panel.querySelectorAll('.sm-label'));
      if (hasGsap) {
        const g = window.gsap;
        g.killTweensOf([panel, ...preLayers, ...labels, textInner, plusH, plusV]);
        if (isOpen) {
          g.set(labels, { yPercent: 120, rotate: 4 });
          const tl = g.timeline();
          preLayers.forEach((layer, idx) => tl.to(layer, { xPercent: 0, duration: 0.55, ease: 'power4.out' }, idx * 0.07));
          tl.to(panel, { xPercent: 0, duration: 0.72, ease: 'power4.out' }, 0.16);
          tl.to(labels, { yPercent: 0, rotate: 0, duration: 0.85, ease: 'power4.out', stagger: 0.07 }, 0.26);
          g.to(textInner, { yPercent: -50, duration: 0.45, ease: 'power4.out' });
          g.to(plusH, { rotate: 45, duration: 0.45, ease: 'power4.out' });
          g.to(plusV, { rotate: 135, duration: 0.45, ease: 'power4.out' });
        } else {
          g.to([...preLayers, panel], { xPercent: 100, duration: 0.38, ease: 'power3.in', stagger: { each: 0.04, from: 'end' } });
          g.to(textInner, { yPercent: 0, duration: 0.38, ease: 'power3.out' });
          g.to(plusH, { rotate: 0, duration: 0.38, ease: 'power3.out' });
          g.to(plusV, { rotate: 0, duration: 0.38, ease: 'power3.out' });
        }
      } else {
        [panel, ...preLayers].forEach((el) => { el.style.transform = isOpen ? 'translateX(0)' : 'translateX(100%)'; });
      }
    }

    toggleBtn.addEventListener('click', () => setOpen(!isOpen));
    closeInside?.addEventListener('click', () => setOpen(false));
    backdrop?.addEventListener('click', () => setOpen(false));
    panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen) setOpen(false); });
  }

  // === GSAP MASONRY GALLERY (2 COLS EVEN ON MOBILE + REPLAY ON EVERY SCROLL) ===
  function initMasonryGallery() {
    const container = document.getElementById('masonryGallery');
    if (!container) return;

    const ITEMS = [
      { id: 'm1', img: PHOTOS.house.sage, hRatio: 0.72, title: 'Домик «Сканди» · Шалфей', sub: 'В конфигуратор', model: 'house', finish: 'sage', open: false },
      { id: 'm2', img: PHOTOS.bunk.oak, hRatio: 0.92, title: 'Два яруса «Лофт» · Дуб', sub: 'Для двоих детей', model: 'bunk', finish: 'oak', open: false },
      { id: 'm3', img: PHOTOS.house.open.milk, hRatio: 0.68, title: 'Домик «Сканди» · Молоко', sub: 'Открытые ящики', model: 'house', finish: 'milk', open: true },
      { id: 'm4', img: PHOTOS.classic.graphite, hRatio: 0.85, title: 'Классика «Нордик» · Графит', sub: 'Матовая эмаль', model: 'classic', finish: 'graphite', open: false },
      { id: 'm5', img: PHOTOS.bunk.sage, hRatio: 0.76, title: 'Два яруса «Лофт» · Шалфей', sub: 'Массив бука', model: 'bunk', finish: 'sage', open: false },
      { id: 'm6', img: PHOTOS.house.open.oak, hRatio: 0.82, title: 'Домик «Сканди» · Дуб', sub: 'Ящики на колёсах', model: 'house', finish: 'oak', open: true },
      { id: 'm7', img: PHOTOS.classic.beech, hRatio: 0.70, title: 'Классика «Нордик» · Бук', sub: 'Натуральный бук', model: 'classic', finish: 'beech', open: false },
      { id: 'm8', img: PHOTOS.bunk.milk, hRatio: 0.80, title: 'Два яруса «Лофт» · Молоко', sub: 'Сканди-интерьер', model: 'bunk', finish: 'milk', open: false },
    ];

    container.innerHTML = ITEMS.map((it) => `
      <div class="masonry-item" data-mid="${it.id}" tabindex="0" role="button" aria-label="${it.title}">
        <img src="${it.img}" alt="${it.title}" loading="lazy">
        <div class="masonry-overlay">
          <strong>${it.title}</strong>
          <span>${it.sub} →</span>
        </div>
      </div>
    `).join('');

    const els = Array.from(container.querySelectorAll('.masonry-item'));
    let coords = [];
    let isCurrentlyVisible = false;

    function computeCoords() {
      const w = container.clientWidth;
      if (!w) return;
      const cols = w >= 1200 ? 4 : w >= 780 ? 3 : 2;
      const gap = w < 520 ? 10 : 18;
      const colW = (w - gap * (cols - 1)) / cols;
      const heights = new Array(cols).fill(0);
      coords = ITEMS.map((it) => {
        const col = heights.indexOf(Math.min(...heights));
        const x = col * (colW + gap);
        const y = heights[col];
        const h = Math.round(colW * it.hRatio);
        heights[col] += h + gap;
        return { x, y, w: colW, h };
      });
      container.style.height = `${Math.max(...heights) - gap}px`;
    }

    function resetHidden() {
      computeCoords();
      coords.forEach((c, idx) => {
        const el = els[idx];
        if (!el) return;
        if (typeof window.gsap !== 'undefined') {
          window.gsap.killTweensOf(el);
          window.gsap.set(el, { opacity: 0, x: c.x, y: c.y + 80, width: c.w, height: c.h, filter: 'blur(16px)' });
        } else {
          el.style.transition = 'none';
          el.style.opacity = '0';
          el.style.filter = 'blur(14px)';
          el.style.transform = `translate3d(${c.x}px, ${c.y + 70}px, 0)`;
          el.style.width = `${c.w}px`;
          el.style.height = `${c.h}px`;
        }
      });
    }

    function playReveal() {
      computeCoords();
      coords.forEach((c, idx) => {
        const el = els[idx];
        if (!el) return;
        if (typeof window.gsap !== 'undefined') {
          window.gsap.killTweensOf(el);
          window.gsap.fromTo(
            el,
            { opacity: 0, x: c.x, y: c.y + 80, width: c.w, height: c.h, filter: 'blur(16px)' },
            { opacity: 1, x: c.x, y: c.y, width: c.w, height: c.h, filter: 'blur(0px)', duration: 1.35, ease: 'power3.out', delay: idx * 0.11 }
          );
        } else {
          el.style.transition = `opacity 1.2s cubic-bezier(0.16,1,0.3,1) ${idx * 100}ms, transform 1.2s cubic-bezier(0.16,1,0.3,1) ${idx * 100}ms, filter 1.2s cubic-bezier(0.16,1,0.3,1) ${idx * 100}ms`;
          el.style.opacity = '1';
          el.style.filter = 'blur(0px)';
          el.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
          el.style.width = `${c.w}px`;
          el.style.height = `${c.h}px`;
        }
      });
    }

    els.forEach((el, idx) => {
      const it = ITEMS[idx];
      el.addEventListener('click', () => {
        state.model = it.model;
        state.finish = it.finish;
        state.photoState = it.open ? 'open_drawers' : 'default';
        syncUI();
        document.getElementById('calc')?.scrollIntoView({ behavior: 'smooth' });
        showToast(`Открыто в конфигураторе: ${it.title}`);
      });
    });

    const ro = new ResizeObserver(() => {
      computeCoords();
      if (isCurrentlyVisible) {
        coords.forEach((c, idx) => {
          const el = els[idx];
          if (typeof window.gsap !== 'undefined') window.gsap.to(el, { x: c.x, y: c.y, width: c.w, height: c.h, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
          else { el.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`; el.style.width = `${c.w}px`; el.style.height = `${c.h}px`; }
        });
      }
    });
    ro.observe(container);

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !isCurrentlyVisible) {
          isCurrentlyVisible = true;
          playReveal();
        } else if (!entry.isIntersecting && isCurrentlyVisible) {
          isCurrentlyVisible = false;
          resetHidden();
        }
      });
    }, { threshold: 0.08 });

    resetHidden();
    io.observe(container);
  }

  window.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initStaggeredMenu();
    initMasonryGallery();
  });

  syncUI();
})();
