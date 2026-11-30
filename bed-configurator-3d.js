import * as THREE from 'three';

const MODELS = {
  house: { name: 'Кровать-домик «Сканди»', basePrice: 24900, heightCm: 168 },
  classic: { name: 'Классика «Нордик»', basePrice: 19900, heightCm: 84 },
  bunk: { name: 'Двухъярусная «Лофт»', basePrice: 36900, heightCm: 186 },
};

const SIZES = {
  '160x80': { len: 1.60, wid: 0.80, extra: 0, label: '160 × 80 см' },
  '180x90': { len: 1.80, wid: 0.90, extra: 0, label: '180 × 90 см' },
  '190x90': { len: 1.90, wid: 0.90, extra: 1800, label: '190 × 90 см' },
  '200x90': { len: 2.00, wid: 0.90, extra: 2900, label: '200 × 90 см' },
};

const FINISHES = {
  beech: { name: 'Натуральный бук', wood: true, base: '#d9b183', grain: '#b58450', rough: 0.56, extra: 0 },
  oak: { name: 'Тёплый дуб', wood: true, base: '#a77647', grain: '#774d26', rough: 0.52, extra: 2400 },
  milk: { name: 'Молочная эмаль EN 71-3', wood: false, base: '#f4efe7', grain: '#e6dfd4', rough: 0.38, extra: 1900 },
  sage: { name: 'Сканди шалфей EN 71-3', wood: false, base: '#7f9987', grain: '#6a8372', rough: 0.42, extra: 2200 },
  graphite: { name: 'Графит матовый EN 71-3', wood: false, base: '#3d4147', grain: '#2e3237', rough: 0.46, extra: 2200 },
};

const state = {
  model: 'house',
  size: '180x90',
  finish: 'beech',
  drawers: true,
  drawersOpen: false,
  rail: true,
  mattress: false,
  installment: true,
  showScale: true,
  lights: false,
};

function fmt(n) {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function makeWoodTexture(fin) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = fin.base;
  ctx.fillRect(0, 0, 512, 512);
  if (fin.wood) {
    ctx.strokeStyle = fin.grain;
    for (let i = 0; i < 95; i++) {
      ctx.globalAlpha = 0.08 + (i % 5) * 0.03;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      const y0 = (i / 95) * 512;
      ctx.moveTo(0, y0);
      for (let x = 0; x <= 512; x += 32) {
        const wave = Math.sin(x * 0.018 + i * 0.6) * 4.5;
        ctx.lineTo(x, y0 + wave);
      }
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = fin.grain;
    for (let i = 0; i < 320; i++) {
      ctx.globalAlpha = 0.04;
      ctx.fillRect((i * 73) % 512, (i * 137) % 512, 18, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function initConfigurator() {
  const container = document.getElementById('bed3dContainer');
  const canvas = document.getElementById('bed3dCanvas');
  if (!container || !canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1.4, 0.1, 40);

  // Warm studio lighting
  const hemi = new THREE.HemisphereLight(0xfff9f0, 0xd8cbb8, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e4, 1.45);
  keyLight.position.set(3.2, 4.8, 3.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 14;
  keyLight.shadow.camera.left = -2.4;
  keyLight.shadow.camera.right = 2.4;
  keyLight.shadow.camera.top = 2.4;
  keyLight.shadow.camera.bottom = -2.4;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xcbe0ff, 0.45);
  rimLight.position.set(-3.0, 2.5, -2.8);
  scene.add(rimLight);

  // Soft studio shadow floor + rug
  const floorMat = new THREE.ShadowMaterial({ opacity: 0.17 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.55, 0.014, 48),
    new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.94 })
  );
  rug.position.y = 0.007;
  rug.receiveShadow = true;
  scene.add(rug);

  const bedGroup = new THREE.Group();
  scene.add(bedGroup);

  const scaleGroup = new THREE.Group();
  scene.add(scaleGroup);

  let drawerGroups = [];
  let drawerSlide = 0;
  let fairyBulbs = [];
  let fairyLight = null;
  const textureCache = {};

  function getWoodMat() {
    const fin = FINISHES[state.finish];
    if (!textureCache[state.finish]) textureCache[state.finish] = makeWoodTexture(fin);
    return new THREE.MeshStandardMaterial({
      map: textureCache[state.finish],
      roughness: fin.rough,
      metalness: 0.03,
    });
  }

  function addBox(parent, w, h, d, x, y, z, mat, cast = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function clearGroup(g) {
    while (g.children.length) {
      const ch = g.children[0];
      g.remove(ch);
      if (ch.geometry) ch.geometry.dispose();
    }
  }

  function buildBed() {
    clearGroup(bedGroup);
    clearGroup(scaleGroup);
    drawerGroups = [];
    fairyBulbs = [];

    const sz = SIZES[state.size];
    const L = sz.len;
    const W = sz.wid;
    const post = 0.055;
    const frameY = 0.30;
    const railH = 0.14;
    const woodMat = getWoodMat();
    const slatMat = new THREE.MeshStandardMaterial({ color: 0xe8d5b7, roughness: 0.72 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.85 });
    const blanketMat = new THREE.MeshStandardMaterial({ color: 0xc86b3c, roughness: 0.88 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0x6f8c79, roughness: 0.85 });
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.4, metalness: 0.25 });

    const isBunk = state.model === 'bunk';
    const isHouse = state.model === 'house';
    const postH = isBunk ? 1.82 : (isHouse ? 1.24 : 0.78);

    // 4 Corner posts
    const xs = [-L / 2, L / 2];
    const zs = [-W / 2, W / 2];
    xs.forEach((px) => {
      zs.forEach((pz) => {
        const h = (!isHouse && !isBunk && px > 0) ? 0.56 : postH;
        addBox(bedGroup, post, h, post, px, h / 2, pz, woodMat);
      });
    });

    // Lower bed frame rails
    addBox(bedGroup, L + post, railH, 0.032, 0, frameY, -W / 2, woodMat);
    addBox(bedGroup, L + post, railH, 0.032, 0, frameY, W / 2, woodMat);
    addBox(bedGroup, 0.032, railH, W, -L / 2, frameY, 0, woodMat);
    addBox(bedGroup, 0.032, railH, W, L / 2, frameY, 0, woodMat);

    // Orthopedic slats (visible if no mattress)
    const slatCount = 11;
    for (let i = 0; i < slatCount; i++) {
      const sx = -L / 2 + 0.08 + (i / (slatCount - 1)) * (L - 0.16);
      addBox(bedGroup, 0.055, 0.016, W - 0.04, sx, frameY + 0.01, 0, slatMat, false);
    }

    // Back headboard & side slats
    addBox(bedGroup, L, 0.04, 0.028, 0, frameY + 0.34, -W / 2, woodMat);
    addBox(bedGroup, 0.028, 0.04, W, -L / 2, frameY + 0.34, 0, woodMat);
    addBox(bedGroup, 0.028, 0.04, W, L / 2, frameY + 0.34, 0, woodMat);
    const backSpindles = 8;
    for (let i = 1; i < backSpindles; i++) {
      const bx = -L / 2 + (i / backSpindles) * L;
      addBox(bedGroup, 0.024, 0.28, 0.02, bx, frameY + 0.20, -W / 2, woodMat);
    }

    // Removable front safety rail
    if (state.rail) {
      const rLen = L * 0.58;
      const rx = -L / 2 + rLen / 2 + 0.02;
      addBox(bedGroup, rLen, 0.036, 0.026, rx, frameY + 0.33, W / 2, woodMat);
      for (let i = 0; i < 5; i++) {
        const sx = -L / 2 + 0.09 + (i / 4) * (rLen - 0.12);
        addBox(bedGroup, 0.022, 0.26, 0.02, sx, frameY + 0.19, W / 2, woodMat);
      }
    }

    // Mattress + pillow + cozy throw blanket (always show sleek mattress on bunk/house or fuller when checked)
    const mH = state.mattress ? 0.15 : 0.09;
    addBox(bedGroup, L - 0.05, mH, W - 0.05, 0, frameY + 0.02 + mH / 2, 0, mattressMat);
    // Pillow
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, W * 0.56), pillowMat);
    pil.position.set(-L / 2 + 0.24, frameY + mH + 0.07, 0);
    pil.rotation.z = -0.14;
    pil.castShadow = true;
    bedGroup.add(pil);
    // Throw blanket
    addBox(bedGroup, L * 0.44, mH + 0.018, W - 0.02, L * 0.23, frameY + 0.024 + mH / 2, 0, blanketMat);

    // 2 Sliding Drawers under bed
    if (state.drawers) {
      const dw = (L - 0.12) / 2 - 0.015;
      const dh = 0.19;
      const dd = W - 0.08;
      [-1, 1].forEach((side) => {
        const dg = new THREE.Group();
        dg.position.set(side * (dw / 2 + 0.012), dh / 2 + 0.025, 0);
        dg.userData.isDrawer = true;
        addBox(dg, dw, dh, dd, 0, 0, 0, woodMat);
        // Front face panel slightly proud
        addBox(dg, dw + 0.01, dh + 0.01, 0.022, 0, 0, dd / 2 + 0.008, woodMat);
        // Recessed cut-out handle
        addBox(dg, 0.14, 0.026, 0.018, 0, 0.03, dd / 2 + 0.022, handleMat, false);
        bedGroup.add(dg);
        drawerGroups.push(dg);
      });
    }

    // House roof structure
    if (isHouse) {
      const ridgeY = 1.66;
      const eaveY = postH;
      // Top horizontal beams along length
      addBox(bedGroup, L + post, 0.045, 0.045, 0, eaveY, -W / 2, woodMat);
      addBox(bedGroup, L + post, 0.045, 0.045, 0, eaveY, W / 2, woodMat);
      // Ridge beam
      addBox(bedGroup, L + post, 0.048, 0.048, 0, ridgeY, 0, woodMat);
      // 4 Sloped rafters
      const dy = ridgeY - eaveY;
      const dz = W / 2;
      const rafterLen = Math.hypot(dy, dz) + 0.04;
      const angle = Math.atan2(dy, dz);
      xs.forEach((px) => {
        [-1, 1].forEach((s) => {
          const raf = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, rafterLen), woodMat);
          raf.position.set(px, eaveY + dy / 2, s * dz / 2);
          raf.rotation.x = s * angle;
          raf.castShadow = true;
          bedGroup.add(raf);
        });
      });

      // Warm fairy lights along ridge & front eave
      if (state.lights) {
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffdf99 });
        for (let i = 0; i < 9; i++) {
          const lx = -L / 2 + 0.08 + (i / 8) * (L - 0.16);
          const sag = Math.sin((i / 8) * Math.PI) * 0.06;
          const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), bulbMat);
          b.position.set(lx, eaveY - 0.04 - sag, W / 2 + 0.03);
          bedGroup.add(b);
          fairyBulbs.push(b);
        }
        fairyLight = new THREE.PointLight(0xffcb74, 1.35, 3.2);
        fairyLight.position.set(0, eaveY - 0.12, W / 2 + 0.15);
        bedGroup.add(fairyLight);
      }
    }

    // Bunk bed upper tier + ladder
    if (isBunk) {
      const topY = 1.28;
      addBox(bedGroup, L + post, railH, 0.032, 0, topY, -W / 2, woodMat);
      addBox(bedGroup, L + post, railH, 0.032, 0, topY, W / 2, woodMat);
      addBox(bedGroup, 0.032, railH, W, -L / 2, topY, 0, woodMat);
      addBox(bedGroup, 0.032, railH, W, L / 2, topY, 0, woodMat);
      // Top safety rails all around (with gap for ladder)
      addBox(bedGroup, L, 0.04, 0.028, 0, topY + 0.34, -W / 2, woodMat);
      addBox(bedGroup, L - 0.44, 0.04, 0.028, -0.22, topY + 0.34, W / 2, woodMat);
      addBox(bedGroup, L - 0.44, 0.03, 0.024, -0.22, topY + 0.20, W / 2, woodMat);
      // Upper mattress + pillow
      addBox(bedGroup, L - 0.05, 0.10, W - 0.05, 0, topY + 0.06, 0, mattressMat);
      addBox(bedGroup, L * 0.40, 0.115, W - 0.02, L * 0.22, topY + 0.064, 0, new THREE.MeshStandardMaterial({ color: 0x5c7c67, roughness: 0.86 }));
      // Ladder on front-right
      const ladX = L / 2 - 0.22;
      addBox(bedGroup, 0.035, topY + 0.22, 0.045, ladX - 0.17, (topY + 0.22) / 2, W / 2 + 0.04, woodMat);
      addBox(bedGroup, 0.035, topY + 0.22, 0.045, ladX + 0.17, (topY + 0.22) / 2, W / 2 + 0.04, woodMat);
      for (let s = 0; s < 5; s++) {
        addBox(bedGroup, 0.34, 0.028, 0.05, ladX, 0.24 + s * 0.26, W / 2 + 0.04, woodMat);
      }
      if (state.lights) {
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffdf99 });
        for (let i = 0; i < 7; i++) {
          const lx = -L / 2 + 0.12 + (i / 6) * (L - 0.24);
          const b = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), bulbMat);
          b.position.set(lx, topY - 0.08, W / 2 - 0.02);
          bedGroup.add(b);
          fairyBulbs.push(b);
        }
        fairyLight = new THREE.PointLight(0xffcb74, 1.15, 2.8);
        fairyLight.position.set(0, topY - 0.25, 0.1);
        bedGroup.add(fairyLight);
      }
    }

    // Architectural cm dimension lines + child height scale figure (115 cm)
    if (state.showScale) {
      const lineMat = new THREE.LineBasicMaterial({ color: 0xc86b3c, transparent: true, opacity: 0.72 });
      const makeDimLine = (p1, p2) => {
        const g = new THREE.BufferGeometry().setFromPoints([p1, p2]);
        scaleGroup.add(new THREE.Line(g, lineMat));
      };
      // Length line in front
      makeDimLine(new THREE.Vector3(-L / 2, 0.02, W / 2 + 0.24), new THREE.Vector3(L / 2, 0.02, W / 2 + 0.24));
      // Width line on right
      makeDimLine(new THREE.Vector3(L / 2 + 0.24, 0.02, -W / 2), new THREE.Vector3(L / 2 + 0.24, 0.02, W / 2));

      // Minimalist child silhouette (115 cm tall) standing beside bed for real scale intuition
      const silMat = new THREE.MeshStandardMaterial({ color: 0x8b8175, transparent: true, opacity: 0.34, roughness: 0.9 });
      const child = new THREE.Group();
      child.position.set(-L / 2 - 0.36, 0, 0.05);
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.56, 8, 16), silMat);
      body.position.y = 0.44;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 16), silMat);
      head.position.y = 0.96;
      child.add(body, head);
      scaleGroup.add(child);
    }

    updateUI();
  }

  function calcTotal() {
    const m = MODELS[state.model];
    const sz = SIZES[state.size];
    const f = FINISHES[state.finish];
    let total = m.basePrice + sz.extra + f.extra;
    if (state.drawers) total += 5400;
    if (state.rail) total += 2600;
    if (state.mattress) total += 8900;
    if (state.lights) total += 1500;
    return total;
  }

  function buildDraftText() {
    const m = MODELS[state.model];
    const sz = SIZES[state.size];
    const f = FINISHES[state.finish];
    const total = calcTotal();
    const opts = [];
    if (state.drawers) opts.push('2 выкатных ящика на доводчиках');
    if (state.rail) opts.push('съёмный защитный бортик');
    if (state.mattress) opts.push('ортопедический матрас 14 см');
    if (state.lights) opts.push('ночник-гирлянда');
    return [
      'Здравствуйте! Собрал(а) детскую кровать в 3D-конструкторе:',
      `- Модель: ${m.name}`,
      `- Спальное место: ${sz.label}`,
      `- Порода и цвет: ${f.name}`,
      `- Опции: ${opts.length ? opts.join(', ') : 'базовая комплектация'}`,
      `- Ориентир цены: ${fmt(total)} ₽`,
      'Подскажите ближайшую дату изготовления и доставки?',
    ].join('\n');
  }

  function updateUI() {
    const m = MODELS[state.model];
    const sz = SIZES[state.size];
    const f = FINISHES[state.finish];
    const total = calcTotal();
    const monthly = Math.round(total / 6);

    document.getElementById('valSize').textContent = sz.label;
    document.getElementById('valFinish').textContent = f.name;
    document.getElementById('specWood').textContent = f.name;
    document.getElementById('specSize').textContent = `Спальное место ${sz.label}`;
    document.getElementById('dimLenBadge').textContent = `Длина ${Math.round(sz.len * 100 + 8)} см`;
    document.getElementById('dimWidBadge').textContent = `Ширина ${Math.round(sz.wid * 100 + 8)} см`;
    document.getElementById('dimHeiBadge').textContent = `Высота ${m.heightCm} см`;
    document.getElementById('cfgDimOverlay').classList.toggle('is-hidden', !state.showScale);

    document.getElementById('cfgTotalPrice').textContent = `${fmt(total)} ₽`;
    document.getElementById('cfgMonthlyPrice').textContent = state.installment
      ? `≈ ${fmt(monthly)} ₽ / мес (рассрочка 0%) · срок 7-10 дней`
      : 'Оплата по факту готовности · срок 7-10 дней';

    document.getElementById('dockModel').textContent = `${m.name.split(' ')[0]} · ${sz.label}`;
    document.getElementById('dockPrice').textContent = `${fmt(total)} ₽`;

    const draft = buildDraftText();
    const isWl = document.body.classList.contains('is-wl');
    const tgUrl = isWl
      ? `https://t.me/share/url?url=${encodeURIComponent(location.href)}&text=${encodeURIComponent(draft)}`
      : `https://t.me/Site7770?text=${encodeURIComponent(draft)}`;
    document.getElementById('cfgTgBtn').href = tgUrl;
    document.getElementById('dockTgBtn').href = tgUrl;
    window.CURRENT_BED_DRAFT = draft;
    window.CURRENT_BED_TOTAL = total;

    const btnDrw = document.getElementById('btnToggleDrawers');
    btnDrw.disabled = !state.drawers;
    btnDrw.style.opacity = state.drawers ? '1' : '0.45';
    btnDrw.textContent = state.drawersOpen ? 'Закрыть ящики' : 'Открыть ящики';
    btnDrw.classList.toggle('is-on', state.drawersOpen);

    // Sync active buttons
    document.querySelectorAll('#cfgModelTabs [data-model]').forEach((b) => b.classList.toggle('is-on', b.dataset.model === state.model));
    document.querySelectorAll('#cfgSizes [data-size]').forEach((b) => b.classList.toggle('is-on', b.dataset.size === state.size));
    document.querySelectorAll('#cfgFinishes [data-finish]').forEach((b) => b.classList.toggle('is-on', b.dataset.finish === state.finish));
    document.getElementById('chkDrawers').checked = state.drawers;
    document.getElementById('chkRail').checked = state.rail;
    document.getElementById('chkMattress').checked = state.mattress;
    document.getElementById('btnToggleLights').classList.toggle('is-on', state.lights);
  }

  // Orbit camera controls (smooth damping, drag-rotate)
  let theta = 0.62;
  let phi = 1.12;
  let targetTheta = 0.62;
  let targetPhi = 1.12;
  let radius = 3.45;
  let dragging = false;
  let dragDist = 0;
  let lastX = 0;
  let lastY = 0;
  let autoSpin = true;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  container.addEventListener('pointerdown', (e) => {
    dragging = true;
    autoSpin = false;
    dragDist = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    container.setPointerCapture(e.pointerId);
  });
  container.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    dragDist += Math.hypot(dx, dy);
    lastX = e.clientX;
    lastY = e.clientY;
    targetTheta -= dx * 0.009;
    targetPhi = Math.max(0.55, Math.min(1.42, targetPhi - dy * 0.006));
  });
  container.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    // Click on drawers to open/close
    if (dragDist < 8 && state.drawers) {
      const r = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(drawerGroups, true);
      if (hits.length) {
        state.drawersOpen = !state.drawersOpen;
        updateUI();
        window.showToast?.(state.drawersOpen ? 'Ящики выдвинуты · тихие доводчики' : 'Ящики закрыты');
      }
    }
  });

  // UI Listeners
  document.getElementById('cfgModelTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-model]');
    if (!b) return;
    state.model = b.dataset.model;
    buildBed();
  });
  document.getElementById('cfgSizes').addEventListener('click', (e) => {
    const b = e.target.closest('[data-size]');
    if (!b) return;
    state.size = b.dataset.size;
    buildBed();
  });
  document.getElementById('cfgFinishes').addEventListener('click', (e) => {
    const b = e.target.closest('[data-finish]');
    if (!b) return;
    state.finish = b.dataset.finish;
    buildBed();
  });
  document.getElementById('chkDrawers').addEventListener('change', (e) => {
    state.drawers = e.target.checked;
    if (!state.drawers) state.drawersOpen = false;
    buildBed();
  });
  document.getElementById('chkRail').addEventListener('change', (e) => { state.rail = e.target.checked; buildBed(); });
  document.getElementById('chkMattress').addEventListener('change', (e) => { state.mattress = e.target.checked; buildBed(); });
  document.getElementById('chkInstallment').addEventListener('change', (e) => { state.installment = e.target.checked; updateUI(); });

  document.getElementById('btnToggleDrawers').addEventListener('click', () => {
    if (!state.drawers) return;
    state.drawersOpen = !state.drawersOpen;
    updateUI();
  });
  document.getElementById('btnToggleScale').addEventListener('click', (e) => {
    state.showScale = !state.showScale;
    e.currentTarget.classList.toggle('is-on', state.showScale);
    buildBed();
  });
  document.getElementById('btnToggleLights').addEventListener('click', () => {
    state.lights = !state.lights;
    buildBed();
  });
  document.getElementById('btnResetCam').addEventListener('click', () => {
    targetTheta = 0.62;
    targetPhi = 1.12;
    autoSpin = true;
  });
  document.getElementById('cfgCopyBtn').addEventListener('click', () => {
    window.copyToClipboard?.(buildDraftText(), 'Параметры 3D-сборки скопированы');
  });

  // Expose API so Quiz, W11, and W06 Wheel can load presets directly into 3D
  window.applyBedPreset = (preset, scrollTo3d = true) => {
    Object.assign(state, preset);
    autoSpin = false;
    targetTheta = 0.58;
    targetPhi = 1.10;
    buildBed();
    if (scrollTo3d) {
      document.getElementById('configurator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.showToast?.(`Загружена сборка: ${MODELS[state.model].name}`);
  };

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    radius = w < 520 ? 4.15 : 3.45;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  buildBed();

  const targetY = 0.72;
  function animate(t) {
    requestAnimationFrame(animate);
    if (autoSpin) targetTheta += 0.0022;
    theta += (targetTheta - theta) * 0.09;
    phi += (targetPhi - phi) * 0.09;
    camera.position.set(
      radius * Math.sin(phi) * Math.sin(theta),
      targetY + radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.cos(theta)
    );
    camera.lookAt(0, targetY, 0);

    // Smooth drawer slide animation
    const wantSlide = state.drawersOpen ? 0.34 : 0;
    drawerSlide += (wantSlide - drawerSlide) * 0.14;
    drawerGroups.forEach((dg) => { dg.position.z = drawerSlide; });

    // Subtle warm pulse on fairy lights
    if (fairyLight) {
      fairyLight.intensity = 1.2 + Math.sin(t * 0.003) * 0.18;
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
}

initConfigurator();
