import * as THREE from 'three';

const MODELS = {
  house: {
    name: 'Кровать-домик «Сканди»',
    basePrice: 24900,
    heightCm: 168,
    photo: './assets/img/bed_house.webp',
  },
  classic: {
    name: 'Классика «Нордик»',
    basePrice: 19900,
    heightCm: 84,
    photo: './assets/img/bed_classic.webp',
  },
  bunk: {
    name: 'Двухъярусная «Лофт»',
    basePrice: 36900,
    heightCm: 186,
    photo: './assets/img/bed_bunk.webp',
  },
};

const SIZES = {
  '160x80': { len: 1.60, wid: 0.80, extra: 0, label: '160 × 80' },
  '180x90': { len: 1.80, wid: 0.90, extra: 0, label: '180 × 90' },
  '190x90': { len: 1.90, wid: 0.90, extra: 1800, label: '190 × 90' },
  '200x90': { len: 2.00, wid: 0.90, extra: 2900, label: '200 × 90' },
};

const FINISHES = {
  beech: { name: 'Натуральный бук', wood: true, base: '#d9b183', grain: '#b58450', rough: 0.56, extra: 0 },
  oak: { name: 'Тёплый дуб', wood: true, base: '#a77647', grain: '#774d26', rough: 0.52, extra: 2400 },
  milk: { name: 'Молочная эмаль EN 71-3', wood: false, base: '#f4efe7', grain: '#e6dfd4', rough: 0.38, extra: 1900 },
  sage: { name: 'Сканди шалфей EN 71-3', wood: false, base: '#7f9987', grain: '#6a8372', rough: 0.42, extra: 2200 },
  graphite: { name: 'Графит матовый EN 71-3', wood: false, base: '#3d4147', grain: '#2e3237', rough: 0.46, extra: 2200 },
};

const state = {
  viewMode: 'photo', // 'photo' | '3d'
  model: 'house',
  size: '180x90',
  finish: 'beech',
  drawers: true,
  drawersOpen: false,
  rail: true,
  mattress: false,
  showScale: true,
  lights: false,
};

function fmt(n) {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function calcTotal() {
  const m = MODELS[state.model];
  const s = SIZES[state.size];
  const f = FINISHES[state.finish];
  let total = m.basePrice + s.extra + f.extra;
  if (state.drawers) total += 5400;
  if (state.rail) total += 2900;
  if (state.mattress) total += 11900;
  return total;
}

function buildSpecText() {
  const m = MODELS[state.model];
  const s = SIZES[state.size];
  const f = FINISHES[state.finish];
  const opts = [];
  if (state.drawers) opts.push('2 ящика');
  if (state.rail) opts.push('съёмный бортик');
  if (state.mattress) opts.push('ортопедический матрас');
  const total = calcTotal();
  return [
    'Заявка с конфигуратора детских кроватей:',
    `Модель: ${m.name}`,
    `Размер: ${s.label} см`,
    `Покрытие: ${f.name}`,
    `Опции: ${opts.length ? opts.join(', ') : 'базовая комплектация'}`,
    `Ориентир цены: ${fmt(total)} ₽`,
  ].join('\n');
}

function updatePhotoAndUI() {
  const m = MODELS[state.model];
  const s = SIZES[state.size];
  const f = FINISHES[state.finish];
  const total = calcTotal();

  const img = document.getElementById('configRealImg');
  if (img && img.getAttribute('src') !== m.photo) {
    img.style.opacity = '0.6';
    img.src = m.photo;
    img.alt = m.name;
    setTimeout(() => { img.style.opacity = '1'; }, 120);
  }

  const dimBadge = document.getElementById('stageDimBadge');
  if (dimBadge) dimBadge.textContent = `${s.label} × ${m.heightCm} см`;

  const finLabel = document.getElementById('finishNameLabel');
  if (finLabel) finLabel.textContent = f.name;

  const dot = document.getElementById('stageFinishDot');
  if (dot) dot.style.background = f.base;

  const cap = document.getElementById('stageCaptionText');
  if (cap) cap.textContent = `${m.name} · ${f.name}`;

  const tagsEl = document.getElementById('stageOptionTags');
  if (tagsEl) {
    const tags = [];
    if (state.drawers) tags.push('2 ящика');
    if (state.rail) tags.push('Бортик');
    if (state.mattress) tags.push('Матрас');
    if (!tags.length) tags.push('База');
    tagsEl.innerHTML = tags.map((t) => `<span class="mini-tag">${t}</span>`).join('');
  }

  const totalEl = document.getElementById('priceTotal');
  if (totalEl) totalEl.textContent = `${fmt(total)} ₽`;

  const monEl = document.getElementById('priceMonthly');
  if (monEl) monEl.textContent = `${fmt(total / 6)} ₽ / мес`;

  document.querySelectorAll('#modelSelector .seg-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.model === state.model);
  });
  document.querySelectorAll('#sizeSelector .size-pill').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.size === state.size);
  });
  document.querySelectorAll('#finishSelector .swatch-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.finish === state.finish);
  });
}

// === THREE.JS 3D VIEW (Lazy-initialized on first switch to 3D mode) ===
let threeInited = false;
let rebuild3DFn = null;
let resize3DFn = null;

function makeWoodTexture(fin) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = fin.base;
  ctx.fillRect(0, 0, 512, 512);
  if (fin.wood) {
    ctx.strokeStyle = fin.grain;
    for (let i = 0; i < 90; i++) {
      ctx.globalAlpha = 0.08 + (i % 5) * 0.03;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      const y0 = (i / 90) * 512;
      ctx.moveTo(0, y0);
      for (let x = 0; x <= 512; x += 32) {
        ctx.lineTo(x, y0 + Math.sin(x * 0.018 + i * 0.6) * 4.5);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function init3D() {
  if (threeInited) return;
  const container = document.getElementById('bed3dContainer');
  const canvas = document.getElementById('bed3dCanvas');
  if (!container || !canvas) return;
  threeInited = true;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1.4, 0.1, 40);

  const hemi = new THREE.HemisphereLight(0xfff9f0, 0xd8cbb8, 1.1);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff4e4, 1.45);
  key.position.set(3.2, 4.8, 3.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xcbe0ff, 0.5);
  rim.position.set(-3.0, 2.5, -2.8);
  scene.add(rim);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const bedGroup = new THREE.Group();
  scene.add(bedGroup);

  const scaleGroup = new THREE.Group();
  scene.add(scaleGroup);

  const drawerMeshes = [];
  const texCache = {};
  function getWoodMat(keyName) {
    const fin = FINISHES[keyName];
    if (!texCache[keyName]) texCache[keyName] = makeWoodTexture(fin);
    return new THREE.MeshStandardMaterial({ map: texCache[keyName], roughness: fin.rough, metalness: 0.03 });
  }

  function addBox(parent, w, h, d, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function clearGroup(g) {
    while (g.children.length) {
      const ch = g.children.pop();
      if (ch.geometry) ch.geometry.dispose();
    }
  }

  function rebuild3D() {
    clearGroup(bedGroup);
    clearGroup(scaleGroup);
    drawerMeshes.length = 0;

    const s = SIZES[state.size];
    const L = s.len;
    const W = s.wid;
    const post = 0.055;
    const matWood = getWoodMat(state.finish);
    const matMattress = new THREE.MeshStandardMaterial({ color: 0xfbf8f3, roughness: 0.85 });
    const matPillow = new THREE.MeshStandardMaterial({ color: 0x7f9987, roughness: 0.88 });
    const matThrow = new THREE.MeshStandardMaterial({ color: 0xe86c3a, roughness: 0.9 });

    const baseY = state.drawers ? 0.28 : 0.18;
    // Frame rails
    addBox(bedGroup, L, 0.12, 0.04, 0, baseY, W / 2, matWood);
    addBox(bedGroup, L, 0.12, 0.04, 0, baseY, -W / 2, matWood);
    addBox(bedGroup, 0.04, 0.12, W, -L / 2, baseY, 0, matWood);
    addBox(bedGroup, 0.04, 0.12, W, L / 2, baseY, 0, matWood);

    // Legs / Posts
    const postH = state.model === 'house' ? 1.15 : state.model === 'bunk' ? 1.75 : 0.72;
    [[-L / 2, -W / 2], [L / 2, -W / 2], [-L / 2, W / 2], [L / 2, W / 2]].forEach(([px, pz]) => {
      addBox(bedGroup, post, postH, post, px, postH / 2, pz, matWood);
    });

    // House roof
    if (state.model === 'house') {
      const peakH = 1.66;
      const rafterLen = Math.hypot(W / 2, peakH - postH);
      const ang = Math.atan2(peakH - postH, W / 2);
      [-L / 2, L / 2].forEach((px) => {
        const r1 = addBox(bedGroup, post, post, rafterLen, px, (postH + peakH) / 2, -W / 4, matWood);
        r1.rotation.x = -ang;
        const r2 = addBox(bedGroup, post, post, rafterLen, px, (postH + peakH) / 2, W / 4, matWood);
        r2.rotation.x = ang;
      });
      addBox(bedGroup, L + post, post, post, 0, peakH, 0, matWood);
      addBox(bedGroup, L, post * 0.8, post * 0.8, 0, postH, -W / 2, matWood);
      addBox(bedGroup, L, post * 0.8, post * 0.8, 0, postH, W / 2, matWood);

      if (state.lights) {
        const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe4a0, emissive: 0xffb347, emissiveIntensity: 2.2 });
        for (let i = 0; i < 9; i++) {
          const t = i / 8;
          const bx = -L / 2 + t * L;
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), bulbMat);
          bulb.position.set(bx, peakH - 0.06 - Math.sin(t * Math.PI) * 0.06, 0.02);
          bedGroup.add(bulb);
        }
      }
    }

    // Bunk second tier + ladder
    if (state.model === 'bunk') {
      const topY = 1.24;
      addBox(bedGroup, L, 0.12, 0.04, 0, topY, W / 2, matWood);
      addBox(bedGroup, L, 0.12, 0.04, 0, topY, -W / 2, matWood);
      addBox(bedGroup, L - 0.06, 0.14, W - 0.06, 0, topY + 0.11, 0, matMattress);
      addBox(bedGroup, L, 0.22, 0.03, 0, topY + 0.28, -W / 2, matWood);
      addBox(bedGroup, L * 0.68, 0.22, 0.03, -L * 0.16, topY + 0.28, W / 2, matWood);
      const ladX = L * 0.34;
      addBox(bedGroup, 0.04, 1.42, 0.04, ladX - 0.16, 0.71, W / 2 + 0.04, matWood);
      addBox(bedGroup, 0.04, 1.42, 0.04, ladX + 0.16, 0.71, W / 2 + 0.04, matWood);
      for (let i = 0; i < 4; i++) {
        addBox(bedGroup, 0.32, 0.035, 0.05, ladX, 0.32 + i * 0.3, W / 2 + 0.04, matWood);
      }
    }

    // Mattress + pillow + throw
    addBox(bedGroup, L - 0.06, 0.15, W - 0.06, 0, baseY + 0.12, 0, matMattress);
    addBox(bedGroup, 0.34, 0.09, W * 0.62, -L / 2 + 0.24, baseY + 0.23, 0, matPillow);
    addBox(bedGroup, 0.56, 0.04, W - 0.04, L / 2 - 0.36, baseY + 0.21, 0, matThrow);

    // Safety rail
    if (state.rail) {
      addBox(bedGroup, L * 0.55, 0.045, 0.035, -L * 0.18, baseY + 0.32, W / 2, matWood);
      for (let i = 0; i < 4; i++) {
        addBox(bedGroup, 0.03, 0.24, 0.03, -L * 0.42 + i * (L * 0.16), baseY + 0.2, W / 2, matWood);
      }
    }

    // Drawers
    if (state.drawers) {
      const dw = (L - 0.14) / 2;
      [-dw / 2 - 0.02, dw / 2 + 0.02].forEach((dx) => {
        const g = new THREE.Group();
        addBox(g, dw, 0.19, W * 0.85, dx, 0.11, 0, matWood);
        bedGroup.add(g);
        drawerMeshes.push(g);
      });
    }

    // Child scale silhouette (115 cm)
    if (state.showScale) {
      const sMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7, transparent: true, opacity: 0.35 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.86, 16), sMat);
      body.position.set(-L / 2 - 0.45, 0.43, 0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 16), sMat);
      head.position.set(-L / 2 - 0.45, 1.02, 0);
      scaleGroup.add(body, head);
    }
  }

  rebuild3DFn = rebuild3D;
  rebuild3D();

  // Orbit camera
  let yaw = 0.62, pitch = 0.34, dist = 3.55;
  let dragging = false, lx = 0, ly = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    yaw -= (e.clientX - lx) * 0.008;
    pitch = Math.max(0.12, Math.min(1.1, pitch + (e.clientY - ly) * 0.006));
    lx = e.clientX; ly = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    dist = Math.max(2.3, Math.min(5.2, dist + e.deltaY * 0.002));
  }, { passive: false });

  function resize() {
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 460;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize3DFn = resize;
  resize();
  window.addEventListener('resize', resize);

  function tick() {
    requestAnimationFrame(tick);
    if (state.viewMode !== '3d') return;
    if (!dragging) yaw += 0.0018;
    const targetZ = state.drawersOpen ? 0.38 : 0;
    drawerMeshes.forEach((d) => { d.position.z += (targetZ - d.position.z) * 0.1; });
    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * dist,
      0.7 + Math.sin(pitch) * dist,
      Math.cos(yaw) * Math.cos(pitch) * dist
    );
    camera.lookAt(0, 0.65, 0);
    renderer.render(scene, camera);
  }
  tick();
}

function setViewMode(mode) {
  state.viewMode = mode;
  const photoStage = document.getElementById('photoStage');
  const canvasStage = document.getElementById('bed3dContainer');
  const btnPhoto = document.getElementById('btnViewPhoto');
  const btn3D = document.getElementById('btnView3D');

  const is3D = mode === '3d';
  photoStage?.classList.toggle('is-active', !is3D);
  canvasStage?.classList.toggle('is-active', is3D);
  canvasStage?.setAttribute('aria-hidden', String(!is3D));
  btnPhoto?.classList.toggle('is-active', !is3D);
  btn3D?.classList.toggle('is-active', is3D);
  btnPhoto?.setAttribute('aria-selected', String(!is3D));
  btn3D?.setAttribute('aria-selected', String(is3D));

  if (is3D) {
    init3D();
    setTimeout(() => { resize3DFn?.(); rebuild3DFn?.(); }, 30);
  }
}

// Wire controls
document.getElementById('btnViewPhoto')?.addEventListener('click', () => setViewMode('photo'));
document.getElementById('btnView3D')?.addEventListener('click', () => setViewMode('3d'));

document.querySelectorAll('#modelSelector .seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.model = btn.dataset.model;
    updatePhotoAndUI();
    rebuild3DFn?.();
  });
});

document.querySelectorAll('#sizeSelector .size-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.size = btn.dataset.size;
    updatePhotoAndUI();
    rebuild3DFn?.();
  });
});

document.querySelectorAll('#finishSelector .swatch-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.finish = btn.dataset.finish;
    updatePhotoAndUI();
    rebuild3DFn?.();
  });
});

document.getElementById('optDrawers')?.addEventListener('change', (e) => {
  state.drawers = e.target.checked;
  updatePhotoAndUI();
  rebuild3DFn?.();
});
document.getElementById('optRail')?.addEventListener('change', (e) => {
  state.rail = e.target.checked;
  updatePhotoAndUI();
  rebuild3DFn?.();
});
document.getElementById('optMattress')?.addEventListener('change', (e) => {
  state.mattress = e.target.checked;
  updatePhotoAndUI();
});

document.getElementById('btnToggleDrawers')?.addEventListener('click', (e) => {
  state.drawersOpen = !state.drawersOpen;
  e.currentTarget.classList.toggle('is-active', state.drawersOpen);
});
document.getElementById('btnToggleScale')?.addEventListener('click', (e) => {
  state.showScale = !state.showScale;
  e.currentTarget.classList.toggle('is-active', state.showScale);
  rebuild3DFn?.();
});
document.getElementById('btnToggleLights')?.addEventListener('click', (e) => {
  state.lights = !state.lights;
  e.currentTarget.classList.toggle('is-active', state.lights);
  rebuild3DFn?.();
});

document.getElementById('btnCopySpec')?.addEventListener('click', () => {
  window.copyToClipboard?.(buildSpecText(), 'Комплектация скопирована');
});
document.getElementById('btnSendTg')?.addEventListener('click', () => {
  const txt = buildSpecText();
  window.copyToClipboard?.(txt, 'Расчёт скопирован · Открываем Telegram');
  const url = `https://t.me/share/url?url=${encodeURIComponent(location.href)}&text=${encodeURIComponent(txt)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
});

window.selectConfigModel = (m) => {
  if (!MODELS[m]) return;
  state.model = m;
  updatePhotoAndUI();
  rebuild3DFn?.();
};

updatePhotoAndUI();
