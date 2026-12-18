import * as THREE from 'three';

export interface ProceduralTextureSet {
  woodOak: THREE.CanvasTexture;
  woodWalnut: THREE.CanvasTexture;
  flutedWood: THREE.CanvasTexture;
  flutedAccentBeige: THREE.CanvasTexture;
  flutedAccentTeal: THREE.CanvasTexture;
  flutedAccentTerracotta: THREE.CanvasTexture;
  flutedAccentSage: THREE.CanvasTexture;
  stoneCladding: THREE.CanvasTexture;
  marbleTile: THREE.CanvasTexture;
  porchTile: THREE.CanvasTexture;
  bathWallTile: THREE.CanvasTexture;
  bathAccentTile: THREE.CanvasTexture;
  asphalt: THREE.CanvasTexture;
  residencePlaque: THREE.CanvasTexture;
  artSunset: THREE.CanvasTexture;
  artHorizon: THREE.CanvasTexture;
  artDune: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finishColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createWoodTexture(baseHex: string, grainHex: string, anisotropy: number, repX = 1, repY = 1): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 140; i++) {
    const x = (i * 3.7) % 512;
    const w = 1 + (i % 4);
    ctx.fillStyle = grainHex;
    ctx.globalAlpha = 0.08 + (i % 5) * 0.025;
    ctx.fillRect(x, 0, w, 512);
  }
  ctx.globalAlpha = 1;

  // Subtle plank seams
  ctx.strokeStyle = 'rgba(20, 12, 6, 0.22)';
  ctx.lineWidth = 2;
  for (let x = 128; x < 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  return finishColorTexture(c, anisotropy, repX, repY);
}

function createFlutedTexture(
  baseHex: string,
  shadowHex: string,
  highlightHex: string,
  anisotropy: number,
  stripes = 24,
  repX = 1,
  repY = 1
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  const w = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    const x = i * w;
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, shadowHex);
    grad.addColorStop(0.25, baseHex);
    grad.addColorStop(0.55, highlightHex);
    grad.addColorStop(0.85, baseHex);
    grad.addColorStop(1, shadowHex);
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, w + 0.5, 512);
  }
  return finishColorTexture(c, anisotropy, repX, repY);
}

function createStoneCladdingTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#2b2825';
  ctx.fillRect(0, 0, 512, 512);

  const palette = ['#3d3834', '#4b4540', '#332f2b', '#575049', '#292623', '#625a52'];
  const rows = 14;
  const rowH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -32;
    let idx = r * 7;
    while (x < 512) {
      const stoneW = 48 + ((idx * 29) % 56);
      const col = palette[idx % palette.length];
      ctx.fillStyle = col;
      ctx.fillRect(x + 1.5, r * rowH + 1.5, stoneW - 3, rowH - 3);

      // Subtle top highlight & bottom shadow for split-face depth
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x + 2, r * rowH + 2, stoneW - 4, 4);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x + 2, (r + 1) * rowH - 5, stoneW - 4, 3);

      x += stoneW;
      idx++;
    }
  }
  return finishColorTexture(c, anisotropy, 2, 2);
}

function createTileTexture(
  baseHex: string,
  groutHex: string,
  veinHex: string,
  gridCount: number,
  anisotropy: number,
  repX = 4,
  repY = 4
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle marble veining
  ctx.strokeStyle = veinHex;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    const y0 = (i * 43) % 512;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(170, y0 + ((i % 3) - 1) * 35, 340, y0 - ((i % 2) * 30), 512, y0 + 18);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Grout lines
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 3;
  const step = 512 / gridCount;
  for (let i = 0; i <= gridCount; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }
  return finishColorTexture(c, anisotropy, repX, repY);
}

function createStylishBrownTileTexture(
  anisotropy: number,
  repX = 4,
  repY = 4
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  const gridCount = 4;
  const step = 512 / gridCount;
  const tileShades = ['#cfb393', '#c6a886', '#d4ba9c', '#c1a27f', '#cbb08f'];

  // Fill grout background first
  ctx.fillStyle = '#7e6347';
  ctx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < gridCount; row++) {
    for (let col = 0; col < gridCount; col++) {
      const tx = col * step;
      const ty = row * step;
      const pad = 2.5;
      const tw = step - pad * 2;
      const shade = tileShades[(row * 3 + col * 5) % tileShades.length];

      // Tile body
      ctx.fillStyle = shade;
      ctx.fillRect(tx + pad, ty + pad, tw, tw);

      // Subtle warm directional gradient across each tile
      const grad = ctx.createLinearGradient(tx, ty, tx + step, ty + step);
      grad.addColorStop(0, 'rgba(255, 242, 224, 0.14)');
      grad.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(1, 'rgba(84, 58, 34, 0.14)');
      ctx.fillStyle = grad;
      ctx.fillRect(tx + pad, ty + pad, tw, tw);

      // Stylish travertine veining clipped per tile
      ctx.save();
      ctx.beginPath();
      ctx.rect(tx + pad, ty + pad, tw, tw);
      ctx.clip();

      for (let v = 0; v < 4; v++) {
        const yOff = ty + 18 + ((v * 29 + row * 17 + col * 23) % (step - 24));
        ctx.strokeStyle = v % 2 === 0 ? 'rgba(132, 100, 68, 0.34)' : 'rgba(244, 227, 204, 0.35)';
        ctx.lineWidth = v % 2 === 0 ? 1.8 : 1.2;
        ctx.beginPath();
        ctx.moveTo(tx, yOff);
        ctx.bezierCurveTo(
          tx + step * 0.35,
          yOff + ((col + v) % 3 - 1) * 14,
          tx + step * 0.7,
          yOff - ((row + v) % 2) * 12,
          tx + step,
          yOff + 6
        );
        ctx.stroke();
      }

      // Micro-bevel highlight & shadow inside tile edges
      ctx.strokeStyle = 'rgba(255, 245, 232, 0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx + pad + 1, ty + step - pad - 1);
      ctx.lineTo(tx + pad + 1, ty + pad + 1);
      ctx.lineTo(tx + step - pad - 1, ty + pad + 1);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(72, 50, 30, 0.24)';
      ctx.beginPath();
      ctx.moveTo(tx + step - pad - 1, ty + pad + 1);
      ctx.lineTo(tx + step - pad - 1, ty + step - pad - 1);
      ctx.lineTo(tx + pad + 1, ty + step - pad - 1);
      ctx.stroke();
      ctx.restore();
    }
  }

  return finishColorTexture(c, anisotropy, repX, repY);
}

function createAsphaltTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#1e2228';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const v = 24 + (i % 26);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return finishColorTexture(c, anisotropy, 8, 8);
}

function createResidencePlaque(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 512, 256);

  // Thin warm bronze border
  ctx.strokeStyle = '#c89e66';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.fillStyle = '#f5e7cf';
  ctx.font = '700 88px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('001', 256, 108);

  ctx.fillStyle = '#c89e66';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('R E S I D E N C E', 256, 178);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createAbstractArt(
  bg: string,
  sunColor: string,
  hill1: string,
  hill2: string,
  anisotropy: number
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(384, 512);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 384, 512);

  // Sun / moon circle
  ctx.fillStyle = sunColor;
  ctx.beginPath();
  ctx.arc(245, 165, 58, 0, Math.PI * 2);
  ctx.fill();

  // Flowing hills
  ctx.fillStyle = hill1;
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.bezierCurveTo(110, 260, 240, 370, 384, 290);
  ctx.lineTo(384, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = hill2;
  ctx.beginPath();
  ctx.moveTo(0, 390);
  ctx.bezierCurveTo(140, 340, 270, 430, 384, 375);
  ctx.lineTo(384, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTextureSet {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const set: ProceduralTextureSet = {
    woodOak: createWoodTexture('#b68b5d', '#8e653b', anisotropy, 1, 1),
    woodWalnut: createWoodTexture('#7c5638', '#52341e', anisotropy, 1, 1),
    flutedWood: createFlutedTexture('#a8794b', '#5d3d20', '#c89b6e', anisotropy, 20, 2, 1),
    flutedAccentBeige: createFlutedTexture('#d9cbb8', '#b8a690', '#eae0d2', anisotropy, 26, 2, 1),
    flutedAccentTeal: createFlutedTexture('#496a7a', '#314c59', '#608394', anisotropy, 26, 2, 1),
    flutedAccentTerracotta: createFlutedTexture('#c78f71', '#9c674c', '#dda98e', anisotropy, 26, 2, 1),
    flutedAccentSage: createFlutedTexture('#8ea289', '#6a7d65', '#adc0a8', anisotropy, 26, 2, 1),
    stoneCladding: createStoneCladdingTexture(anisotropy),
    marbleTile: createStylishBrownTileTexture(anisotropy, 4, 4),
    porchTile: createTileTexture('#4d5259', '#35393f', '#636972', 2, anisotropy, 4, 4),
    bathWallTile: createTileTexture('#ece7df', '#d0c9be', '#dfd8cc', 2, anisotropy, 3, 2),
    bathAccentTile: createTileTexture('#55585c', '#3d4044', '#6d7176', 2, anisotropy, 2, 2),
    asphalt: createAsphaltTexture(anisotropy),
    residencePlaque: createResidencePlaque(anisotropy),
    artSunset: createAbstractArt('#f3ece2', '#c8553d', '#243c52', '#d49a6a', anisotropy),
    artHorizon: createAbstractArt('#ebe4da', '#d48148', '#3e5c6b', '#b86c4a', anisotropy),
    artDune: createAbstractArt('#f5efe6', '#d86c47', '#2b3a4a', '#a5b5a3', anisotropy),
    contactShadow: createContactShadowTexture(),
    dispose: () => {
      Object.values(set).forEach((v) => {
        if (v instanceof THREE.Texture) v.dispose();
      });
    },
  };

  return set;
}
