import * as THREE from 'three';

const textureCache = new Map();

function makeCanvas(w = 512, h = 512) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createEnvironmentTexture(renderer, mode = 'golden') {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');

  const palettes = {
    morning: ['#bfe0ff', '#eef6ff', '#fff7ea', '#d6cab8'],
    golden: ['#5e7ca6', '#d99a6c', '#ffd7a8', '#b89f84'],
    evening: ['#1c2540', '#3d3552', '#704954', '#2c2523'],
    night: ['#090d1a', '#12192e', '#1d2438', '#121116'],
  };
  const pal = palettes[mode] || palettes.golden;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, pal[0]);
  grad.addColorStop(0.45, pal[1]);
  grad.addColorStop(0.54, pal[2]);
  grad.addColorStop(1.0, pal[3]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Soft bright window-like light cards for realistic specular reflections on glass/brass
  const glow = ctx.createRadialGradient(160, 105, 6, 160, 105, 90);
  glow.addColorStop(0, mode === 'night' ? 'rgba(255,215,165,0.45)' : 'rgba(255,250,238,0.95)');
  glow.addColorStop(1, 'rgba(255,250,238,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(40, 10, 250, 190);

  const glow2 = ctx.createRadialGradient(390, 95, 5, 390, 95, 70);
  glow2.addColorStop(0, mode === 'night' ? 'rgba(140,175,255,0.35)' : 'rgba(255,244,225,0.75)');
  glow2.addColorStop(1, 'rgba(255,244,225,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(300, 15, 190, 170);

  const equirect = new THREE.CanvasTexture(c);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;

  const envRT = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return envRT.texture;
}

export function getParquetTexture(style = 'natural-oak', repeatX = 4, repeatY = 4) {
  const key = `parquet:${style}:${repeatX}:${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const b = makeCanvas(512, 512);
  const bctx = b.getContext('2d');

  const palettes = {
    'natural-oak': { base: '#b99366', tones: ['#bf996d', '#b38b5d', '#c6a277', '#aa8255'], line: 'rgba(68,44,22,0.26)' },
    'herringbone-oak': { base: '#c59b6d', tones: ['#cca375', '#be9263', '#d4ad82', '#b58859'], line: 'rgba(72,46,24,0.28)' },
    'wide-plank-oak': { base: '#dcc4a4', tones: ['#e3ccb0', '#d5bc9b', '#e8d4ba', '#cbb08e'], line: 'rgba(90,68,46,0.22)' },
    'smoked-walnut': { base: '#694b36', tones: ['#73533d', '#5f422f', '#7d5b44', '#553a28'], line: 'rgba(28,16,9,0.36)' },
    'honed-travertine': { base: '#e5ddd0', tones: ['#ebe3d7', '#dfd6c7', '#efe8de', '#d8cebe'], line: 'rgba(120,108,92,0.2)' },
  };
  const pal = palettes[style] || palettes['natural-oak'];

  ctx.fillStyle = pal.base;
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (style === 'honed-travertine') {
    const tile = 128;
    for (let y = 0; y < 512; y += tile) {
      for (let x = 0; x < 512; x += tile) {
        ctx.fillStyle = pal.tones[Math.floor(rand() * pal.tones.length)];
        ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
        // Subtle stone veins
        for (let i = 0; i < 9; i++) {
          ctx.strokeStyle = `rgba(165,150,130,${0.06 + rand() * 0.08})`;
          ctx.lineWidth = 1 + rand() * 2;
          ctx.beginPath();
          const sy = y + rand() * tile;
          ctx.moveTo(x + 2, sy);
          ctx.bezierCurveTo(x + 40, sy + (rand() - 0.5) * 14, x + 88, sy + (rand() - 0.5) * 14, x + tile - 2, sy + (rand() - 0.5) * 8);
          ctx.stroke();
        }
        bctx.strokeStyle = '#505050';
        bctx.strokeRect(x, y, tile, tile);
      }
    }
  } else if (style === 'herringbone-oak') {
    // Classic 90-degree chevron/plank parquet grid
    const pw = 64;
    const pl = 128;
    for (let gy = -1; gy < 9; gy++) {
      for (let gx = -1; gx < 9; gx++) {
        const horiz = (gx + gy) % 2 === 0;
        const x = gx * pw;
        const y = gy * pw;
        const w = horiz ? pl : pw;
        const h = horiz ? pw : pl;
        ctx.fillStyle = pal.tones[Math.floor(rand() * pal.tones.length)];
        ctx.fillRect(x, y, w, h);

        // Wood grain lines
        ctx.strokeStyle = 'rgba(85,52,25,0.08)';
        ctx.lineWidth = 1;
        for (let g = 0; g < 6; g++) {
          ctx.beginPath();
          if (horiz) {
            const ly = y + 6 + rand() * (h - 12);
            ctx.moveTo(x + 2, ly);
            ctx.lineTo(x + w - 2, ly + (rand() - 0.5) * 3);
          } else {
            const lx = x + 6 + rand() * (w - 12);
            ctx.moveTo(lx, y + 2);
            ctx.lineTo(lx + (rand() - 0.5) * 3, y + h - 2);
          }
          ctx.stroke();
        }

        ctx.strokeStyle = pal.line;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

        bctx.fillStyle = `rgb(${118 + Math.floor(rand() * 20)},${118 + Math.floor(rand() * 20)},${118 + Math.floor(rand() * 20)})`;
        bctx.fillRect(x + 1, y + 1, w - 2, h - 2);
        bctx.strokeStyle = '#484848';
        bctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      }
    }
  } else if (style === 'natural-oak') {
    // Authentic North-South staggered warm European oak strips (Photos 01, 02, 04, 05, 07, 08)
    const stripW = 48;
    const cols = Math.ceil(512 / stripW);
    for (let col = 0; col < cols; col++) {
      const x = col * stripW;
      const offset = ((col * 173) % 256);
      for (let row = -1; row < 4; row++) {
        const y = row * 192 + offset;
        ctx.fillStyle = pal.tones[Math.floor(rand() * pal.tones.length)];
        ctx.fillRect(x, y, stripW - 1, 191);
        ctx.strokeStyle = pal.line;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(x + 0.5, y + 0.5, stripW - 1, 191);

        // Longitudinal oak grain
        for (let g = 0; g < 6; g++) {
          ctx.strokeStyle = 'rgba(84,54,26,0.09)';
          ctx.beginPath();
          const lx = x + 4 + rand() * (stripW - 8);
          ctx.moveTo(lx, y);
          ctx.bezierCurveTo(lx + (rand() - 0.5) * 3, y + 64, lx + (rand() - 0.5) * 3, y + 128, lx, y + 191);
          ctx.stroke();
        }
        bctx.fillStyle = `rgb(${120 + Math.floor(rand() * 16)},${120 + Math.floor(rand() * 16)},${120 + Math.floor(rand() * 16)})`;
        bctx.fillRect(x + 1, y + 1, stripW - 2, 189);
        bctx.strokeStyle = '#525252';
        bctx.strokeRect(x + 0.5, y + 0.5, stripW - 1, 191);
      }
    }
  } else {
    // Wide plank oak or smoked walnut
    const plankH = 64;
    for (let row = 0; row < 8; row++) {
      const y = row * plankH;
      const offset = (row % 3) * 110;
      for (let col = -1; col < 4; col++) {
        const x = col * 256 + offset;
        ctx.fillStyle = pal.tones[Math.floor(rand() * pal.tones.length)];
        ctx.fillRect(x, y, 255, plankH - 1);
        ctx.strokeStyle = pal.line;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(x + 0.5, y + 0.5, 255, plankH - 1);

        // Fine wood grain
        for (let g = 0; g < 10; g++) {
          ctx.strokeStyle = style === 'smoked-walnut' ? 'rgba(25,12,5,0.14)' : 'rgba(115,85,55,0.08)';
          ctx.beginPath();
          const ly = y + 4 + rand() * (plankH - 8);
          ctx.moveTo(x, ly);
          ctx.bezierCurveTo(x + 80, ly + (rand() - 0.5) * 4, x + 170, ly + (rand() - 0.5) * 4, x + 255, ly);
          ctx.stroke();
        }
        bctx.strokeStyle = '#4a4a4a';
        bctx.strokeRect(x + 0.5, y + 0.5, 255, plankH - 1);
      }
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  const out = { map, bumpMap };
  textureCache.set(key, out);
  return out;
}

export function getStoneTileTexture(variant = 'bath', repeatX = 3, repeatY = 3) {
  const key = `stone:${variant}:${repeatX}:${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');

  const bg = variant === 'kitchen' ? '#e7e2d9' : '#dfd9cf';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  let s = 42;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const shade = Math.floor((rnd() - 0.5) * 10);
      ctx.fillStyle = variant === 'kitchen'
        ? `rgb(${232 + shade}, ${227 + shade}, ${218 + shade})`
        : `rgb(${224 + shade}, ${218 + shade}, ${208 + shade})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);

      // Subtle marble vein
      ctx.strokeStyle = 'rgba(155,145,132,0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 20 + rnd() * 80);
      ctx.quadraticCurveTo(x + 64, y + 20 + rnd() * 80, x + 120, y + 15 + rnd() * 90);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(130,122,110,0.32)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  textureCache.set(key, map);
  return map;
}

export function getLoggiaPaverTexture(repeatX = 5.5, repeatY = 1.7) {
  const key = `loggia-paver:${repeatX}:${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#363532';
  ctx.fillRect(0, 0, 512, 512);

  const tile = 128;
  let s = 109;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  for (let y = 0; y < 512; y += tile) {
    for (let x = 0; x < 512; x += tile) {
      const v = 132 + Math.floor((rnd() - 0.5) * 14);
      ctx.fillStyle = `rgb(${v + 2}, ${v}, ${v - 4})`;
      ctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
      // Fine weathered mineral speckles
      for (let k = 0; k < 28; k++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(30,30,28,0.08)';
        ctx.fillRect(x + 5 + rnd() * (tile - 10), y + 5 + rnd() * (tile - 10), 2 + rnd() * 3, 2 + rnd() * 3);
      }
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  textureCache.set(key, map);
  return map;
}

export function getBathSlateTileTexture(repeatX = 2.2, repeatY = 3.5) {
  const key = `bath-slate:${repeatX}:${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3f3d39';
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  let s = 211;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const shade = Math.floor((rnd() - 0.5) * 8);
      ctx.fillStyle = `rgb(${93 + shade}, ${89 + shade}, ${83 + shade})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      ctx.strokeStyle = 'rgba(42,40,36,0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  textureCache.set(key, map);
  return map;
}

export function getWhiteWallTileTexture(repeatX = 3.2, repeatY = 3.2) {
  const key = `bath-wall-white:${repeatX}:${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#dcdad4';
  ctx.fillRect(0, 0, 512, 512);

  const tw = 128;
  const th = 102.4;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#f6f5f2' : '#f2f1ed';
      ctx.fillRect(col * tw + 2, row * th + 2, tw - 4, th - 4);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  textureCache.set(key, map);
  return map;
}

export function getDeckTexture(repeatX = 4, repeatY = 2) {
  const key = `deck:${repeatX}:${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3b2c20';
  ctx.fillRect(0, 0, 512, 512);

  const slats = 12;
  const h = 512 / slats;
  for (let i = 0; i < slats; i++) {
    const y = i * h;
    const tone = i % 2 === 0 ? '#966f4d' : '#8b6544';
    ctx.fillStyle = tone;
    ctx.fillRect(0, y + 3, 512, h - 6);
    ctx.fillStyle = 'rgba(255,225,190,0.08)';
    ctx.fillRect(0, y + 4, 512, 3);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  textureCache.set(key, map);
  return map;
}

export function getPlasterBump() {
  if (textureCache.has('plaster-bump')) return textureCache.get('plaster-bump');
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(256, 256);
  let s = 99;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (s * 16807) % 2147483647;
    const v = 120 + (s % 16);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  textureCache.set('plaster-bump', tex);
  return tex;
}

export function getMarbleTexture(dark = false) {
  const key = `marble:${dark}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = dark ? '#202124' : '#f4f1eb';
  ctx.fillRect(0, 0, 512, 512);

  let s = dark ? 777 : 333;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle = dark
      ? `rgba(218,195,158,${0.12 + rnd() * 0.18})`
      : `rgba(145,138,128,${0.1 + rnd() * 0.18})`;
    ctx.lineWidth = 0.8 + rnd() * 2.6;
    ctx.beginPath();
    let x = rnd() * 512;
    let y = rnd() * 512;
    ctx.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += (rnd() - 0.35) * 140;
      y += (rnd() - 0.35) * 140;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getRugTexture(pattern = 'berber', primaryColor = '#ebe4d8') {
  const key = `rug:${pattern}:${primaryColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = primaryColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven fiber grain
  ctx.fillStyle = 'rgba(0,0,0,0.03)';
  for (let y = 0; y < 512; y += 4) {
    ctx.fillRect(0, y, 512, 1.5);
  }

  if (pattern === 'berber') {
    ctx.strokeStyle = '#4a423a';
    ctx.lineWidth = 5;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const cx = 85 + col * 170;
        const cy = 64 + row * 128;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 48);
        ctx.lineTo(cx + 62, cy);
        ctx.lineTo(cx, cy + 48);
        ctx.lineTo(cx - 62, cy);
        ctx.closePath();
        ctx.stroke();
      }
    }
  } else if (pattern === 'nordic') {
    ctx.strokeStyle = '#c59b76';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 390, 175, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#7e8f85';
    ctx.beginPath();
    ctx.arc(256, 390, 120, Math.PI, 0);
    ctx.stroke();
  } else if (pattern === 'nursery') {
    // Soft pastel stars & clouds for the baby room
    ctx.fillStyle = 'rgba(212,175,122,0.55)';
    const pts = [
      [110, 110], [390, 120], [256, 256], [130, 390], [395, 385],
      [250, 105], [105, 255], [410, 255], [260, 415],
    ];
    for (const [px, py] of pts) {
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(160,178,168,0.45)';
    ctx.lineWidth = 10;
    ctx.strokeRect(28, 28, 456, 456);
  } else {
    // Classic vintage medallion border
    ctx.strokeStyle = '#8b4d3b';
    ctx.lineWidth = 18;
    ctx.strokeRect(26, 26, 460, 460);
    ctx.strokeStyle = '#364958';
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, 416, 416);
    ctx.fillStyle = 'rgba(139,77,59,0.25)';
    ctx.beginPath();
    ctx.arc(256, 256, 110, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function getArtworkTexture(theme = 'abstract-warm') {
  const key = `art:${theme}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = makeCanvas(512, 640);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f5efe6';
  ctx.fillRect(0, 0, 512, 640);

  if (theme === 'abstract-warm') {
    ctx.fillStyle = '#d9b596';
    ctx.beginPath();
    ctx.arc(270, 260, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8e543e';
    ctx.fillRect(110, 290, 220, 230);

    ctx.strokeStyle = '#23201e';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(95, 490);
    ctx.bezierCurveTo(180, 180, 350, 190, 410, 470);
    ctx.stroke();
  } else if (theme === 'berlin-minimal') {
    ctx.fillStyle = '#222629';
    ctx.fillRect(85, 95, 342, 220);
    ctx.fillStyle = '#c8a26e';
    ctx.beginPath();
    ctx.arc(256, 430, 95, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Sweet nursery illustration: golden moon & soft hills
    ctx.fillStyle = '#e4ece8';
    ctx.fillRect(40, 40, 432, 560);
    ctx.fillStyle = '#dfbe86';
    ctx.beginPath();
    ctx.arc(260, 220, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e4ece8';
    ctx.beginPath();
    ctx.arc(292, 202, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9bb0a5';
    ctx.beginPath();
    ctx.arc(170, 610, 210, Math.PI, 0);
    ctx.arc(370, 610, 190, Math.PI, 0);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}
