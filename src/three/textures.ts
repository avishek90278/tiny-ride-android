import * as THREE from 'three';

export interface ProceduralTextureSet {
  dirtColor: THREE.CanvasTexture;
  dirtNormal: THREE.DataTexture;
  dirtRoughness: THREE.CanvasTexture;
  bifrostColor: THREE.CanvasTexture;
  bifrostNormal: THREE.DataTexture;
  bifrostRoughness: THREE.CanvasTexture;
  wetMudColor: THREE.CanvasTexture;
  wetMudNormal: THREE.DataTexture;
  wetMudRoughness: THREE.CanvasTexture;
  barkColor: THREE.CanvasTexture;
  barkNormal: THREE.DataTexture;
  barkRoughness: THREE.CanvasTexture;
  brickColor: THREE.CanvasTexture;
  brickNormal: THREE.DataTexture;
  brickRoughness: THREE.CanvasTexture;
  onionSkinColor: THREE.CanvasTexture;
  onionSkinNormal: THREE.DataTexture;
  bambooColor: THREE.CanvasTexture;
  bambooNormal: THREE.DataTexture;
  chevronRampColor: THREE.CanvasTexture;
  chevronRampNormal: THREE.DataTexture;
  chevronRampRoughness: THREE.CanvasTexture;
  barrierStripeColor: THREE.CanvasTexture;
  arrowSignColor: THREE.CanvasTexture;
  plankColor: THREE.CanvasTexture;
  plankNormal: THREE.DataTexture;
  waterRapidsColor: THREE.CanvasTexture;
  waterRapidsNormal: THREE.DataTexture;
  tireTreadColor: THREE.CanvasTexture;
  tireTreadNormal: THREE.DataTexture;
  carbonColor: THREE.CanvasTexture;
  carbonNormal: THREE.DataTexture;
  paintFlakeNormal: THREE.DataTexture;
  dustSprite: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Computes a crisp tangent-space RGB Normal Map (linear DataTexture)
 * via a 3×3 Sobel operator over a tileable grayscale height canvas.
 */
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.DataTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const ctx = heightCanvas.getContext('2d')!;
  const src = ctx.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);

  const sampleH = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dZ = 1.0;
      const invLen = 1 / Math.hypot(dX, dY, dZ);

      const idx = (y * w + x) * 4;
      out[idx] = Math.round(((-dX * invLen) * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round(((-dY * invLen) * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round(((dZ * invLen) * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an ultra-crisp Marvel-Grade Multiverse PBR texture suite (up to 1024x1024):
 * Razor-sharp architectural tiles, sacred-geometry gold inlays, Bifrost prismatic glass,
 * Quantum titanium circuits, beveled obsidian facades, and crisp normal/roughness maps.
 */
export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.min(maxAnisotropy || 8, 16);
  const all: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(t: T): T => {
    all.push(t);
    return t;
  };

  // =========================================================================
  // 1. MIRROR DIMENSION OBSIDIAN & SACRED-GEOMETRY GOLD ROAD (1024x1024)
  // =========================================================================
  const roadSize = 1024;
  const [mC, mCtx] = makeCanvas(roadSize, roadSize);
  const [mHC, mHCtx] = makeCanvas(roadSize, roadSize);
  const [mRC, mRCtx] = makeCanvas(roadSize, roadSize);

  mCtx.fillStyle = '#131624';
  mCtx.fillRect(0, 0, roadSize, roadSize);
  mHCtx.fillStyle = '#909090';
  mHCtx.fillRect(0, 0, roadSize, roadSize);
  mRCtx.fillStyle = '#525252'; // Sleek semi-gloss obsidian slate
  mRCtx.fillRect(0, 0, roadSize, roadSize);

  // Sharp beveled obsidian stone plates
  const plateCols = 4;
  const plateRows = 8;
  const pw = roadSize / plateCols;
  const ph = roadSize / plateRows;
  for (let r = 0; r < plateRows; r++) {
    for (let c = 0; c < plateCols; c++) {
      const seed = hash2(c + 3, r + 11);
      const px = c * pw + 5;
      const py = r * ph + 5;
      const wP = pw - 10;
      const hP = ph - 10;

      const shade = Math.round(20 + seed * 16);
      mCtx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 18})`;
      mCtx.fillRect(px, py, wP, hP);

      // Subtle architectural micro-bevel highlight
      mCtx.strokeStyle = 'rgba(130, 155, 220, 0.14)';
      mCtx.lineWidth = 2;
      mCtx.strokeRect(px + 2, py + 2, wP - 4, hP - 4);

      mHCtx.fillStyle = `rgb(${180 + Math.round(seed * 35)},${180 + Math.round(seed * 35)},${180 + Math.round(seed * 35)})`;
      mHCtx.fillRect(px + 2, py + 2, wP - 4, hP - 4);

      const rough = Math.round(62 + seed * 48);
      mRCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
      mRCtx.fillRect(px, py, wP, hP);
    }
  }

  // Crisp glowing Sanctum Gold inlaid lane guides & arcane chevron diamonds down the center
  for (const gx of [68, 956]) {
    mCtx.fillStyle = '#f5b82e';
    mCtx.fillRect(gx - 8, 0, 16, roadSize);
    mCtx.fillStyle = '#fff1b8';
    mCtx.fillRect(gx - 3, 0, 6, roadSize);
    mRCtx.fillStyle = '#242424';
    mRCtx.fillRect(gx - 8, 0, 16, roadSize);
    mHCtx.fillStyle = '#f0f0f0';
    mHCtx.fillRect(gx - 8, 0, 16, roadSize);
  }

  // Thin crisp gold geometric circuit rails along tire lanes
  for (const lx of [280, 744]) {
    mCtx.fillStyle = 'rgba(245, 184, 46, 0.55)';
    mCtx.fillRect(lx - 3, 0, 6, roadSize);
    mRCtx.fillStyle = '#1e1e1e';
    mRCtx.fillRect(lx - 18, 0, 36, roadSize);
  }

  // Sacred-geometry center mandala guide diamonds
  mCtx.strokeStyle = 'rgba(245, 184, 46, 0.72)';
  mCtx.lineWidth = 4;
  for (let y = 64; y < roadSize; y += 256) {
    mCtx.beginPath();
    mCtx.moveTo(512, y - 34);
    mCtx.lineTo(548, y);
    mCtx.lineTo(512, y + 34);
    mCtx.lineTo(476, y);
    mCtx.closePath();
    mCtx.stroke();
    mCtx.strokeStyle = 'rgba(56, 232, 255, 0.45)';
    mCtx.beginPath();
    mCtx.arc(512, y, 14, 0, Math.PI * 2);
    mCtx.stroke();
    mCtx.strokeStyle = 'rgba(245, 184, 46, 0.72)';
  }

  const dirtColor = track(finalizeTexture(mC, aniso, true, 1, 3));
  const dirtNormal = track(heightCanvasToNormalTexture(mHC, 2.2, aniso, 1, 3));
  const dirtRoughness = track(finalizeTexture(mRC, aniso, false, 1, 3));

  // =========================================================================
  // 2. BIFROST PRISMATIC COSMIC BRIDGE DECK (1024x1024)
  // =========================================================================
  const [bfC, bfCtx] = makeCanvas(roadSize, roadSize);
  const [bfHC, bfHCtx] = makeCanvas(roadSize, roadSize);
  const [bfRC, bfRCtx] = makeCanvas(roadSize, roadSize);

  bfCtx.fillStyle = '#16112b';
  bfCtx.fillRect(0, 0, roadSize, roadSize);
  bfHCtx.fillStyle = '#707070';
  bfHCtx.fillRect(0, 0, roadSize, roadSize);
  bfRCtx.fillStyle = '#383838'; // Ultra-gloss crystalline bridge deck
  bfRCtx.fillRect(0, 0, roadSize, roadSize);

  // Prismatic Bifrost rainbow energy ribbon inlaid crisply down the center!
  const prismGrad = bfCtx.createLinearGradient(140, 0, 884, 0);
  prismGrad.addColorStop(0.0, 'rgba(245, 184, 46, 0.16)');
  prismGrad.addColorStop(0.18, 'rgba(56, 232, 255, 0.34)');
  prismGrad.addColorStop(0.38, 'rgba(139, 92, 246, 0.42)');
  prismGrad.addColorStop(0.5, 'rgba(244, 114, 182, 0.44)');
  prismGrad.addColorStop(0.62, 'rgba(139, 92, 246, 0.42)');
  prismGrad.addColorStop(0.82, 'rgba(56, 232, 255, 0.34)');
  prismGrad.addColorStop(1.0, 'rgba(245, 184, 46, 0.16)');
  bfCtx.fillStyle = prismGrad;
  bfCtx.fillRect(140, 0, 744, roadSize);

  // Crisp Asgardian gilded brass lattice joints across the crystalline surface
  bfCtx.strokeStyle = 'rgba(255, 214, 110, 0.55)';
  bfCtx.lineWidth = 4;
  bfHCtx.strokeStyle = '#ffffff';
  bfHCtx.lineWidth = 6;
  for (let y = 0; y < roadSize; y += 128) {
    bfCtx.beginPath();
    bfCtx.moveTo(0, y);
    bfCtx.lineTo(roadSize, y);
    bfCtx.stroke();
    bfHCtx.beginPath();
    bfHCtx.moveTo(0, y);
    bfHCtx.lineTo(roadSize, y);
    bfHCtx.stroke();
  }
  // Ornate gilded gold bridge edge curbs
  for (const ex of [52, 972]) {
    bfCtx.fillStyle = '#e5a928';
    bfCtx.fillRect(ex - 26, 0, 52, roadSize);
    bfCtx.fillStyle = '#fff0b2';
    bfCtx.fillRect(ex - 5, 0, 10, roadSize);
    bfHCtx.fillStyle = '#f2f2f2';
    bfHCtx.fillRect(ex - 26, 0, 52, roadSize);
    bfRCtx.fillStyle = '#262626';
    bfRCtx.fillRect(ex - 26, 0, 52, roadSize);
  }
  // Center luminous Bifrost alignment spine
  bfCtx.fillStyle = 'rgba(255, 245, 200, 0.85)';
  bfCtx.fillRect(508, 0, 8, roadSize);

  const bifrostColor = track(finalizeTexture(bfC, aniso, true, 1, 3));
  const bifrostNormal = track(heightCanvasToNormalTexture(bfHC, 2.0, aniso, 1, 3));
  const bifrostRoughness = track(finalizeTexture(bfRC, aniso, false, 1, 3));

  // =========================================================================
  // 3. QUANTUM REALM TITANIUM CIRCUIT DECK (1024x1024)
  // =========================================================================
  const [qC, qCtx] = makeCanvas(roadSize, roadSize);
  const [qHC, qHCtx] = makeCanvas(roadSize, roadSize);
  const [qRC, qRCtx] = makeCanvas(roadSize, roadSize);

  qCtx.fillStyle = '#091522';
  qCtx.fillRect(0, 0, roadSize, roadSize);
  qHCtx.fillStyle = '#606060';
  qHCtx.fillRect(0, 0, roadSize, roadSize);
  qRCtx.fillStyle = '#3c3c3c';
  qRCtx.fillRect(0, 0, roadSize, roadSize);

  // Dark titanium interlocking hex-tech plates
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 4; c++) {
      const seed = hash2(c + 21, r + 7);
      const px = c * 256 + 6;
      const py = r * 128 + 6;
      qCtx.fillStyle = `rgb(${11 + Math.round(seed * 12)}, ${26 + Math.round(seed * 18)}, ${42 + Math.round(seed * 22)})`;
      qCtx.fillRect(px, py, 244, 116);
      qHCtx.fillStyle = `rgb(${175 + Math.round(seed * 30)},${175 + Math.round(seed * 30)},${175 + Math.round(seed * 30)})`;
      qHCtx.fillRect(px + 2, py + 2, 240, 112);
    }
  }
  // Razor-sharp glowing Quantum Cyan & Magenta energy trace lanes
  for (const cx of [62, 962]) {
    qCtx.fillStyle = '#38e8ff';
    qCtx.fillRect(cx - 8, 0, 16, roadSize);
    qCtx.fillStyle = '#e0fbff';
    qCtx.fillRect(cx - 3, 0, 6, roadSize);
    qRCtx.fillStyle = '#181818';
    qRCtx.fillRect(cx - 10, 0, 20, roadSize);
  }
  for (const mx of [300, 724]) {
    qCtx.fillStyle = 'rgba(192, 132, 252, 0.72)';
    qCtx.fillRect(mx - 3, 0, 6, roadSize);
  }
  // Forward quantum pulse ticks
  qCtx.fillStyle = 'rgba(56, 232, 255, 0.85)';
  for (let y = 32; y < roadSize; y += 128) {
    qCtx.fillRect(496, y, 32, 10);
  }

  const wetMudColor = track(finalizeTexture(qC, aniso, true, 1, 3));
  const wetMudNormal = track(heightCanvasToNormalTexture(qHC, 2.2, aniso, 1, 3));
  const wetMudRoughness = track(finalizeTexture(qRC, aniso, false, 1, 3));

  // =========================================================================
  // 4. MIRROR DIMENSION FRACTURED OBSIDIAN GLASS FACADE (512x512)
  // =========================================================================
  const [facC, facCtx] = makeCanvas(512, 512);
  const [facHC, facHCtx] = makeCanvas(512, 512);
  const [facRC, facRCtx] = makeCanvas(512, 512);

  facCtx.fillStyle = '#121524';
  facCtx.fillRect(0, 0, 512, 512);
  facHCtx.fillStyle = '#303030';
  facHCtx.fillRect(0, 0, 512, 512);
  facRCtx.fillStyle = '#484848';
  facRCtx.fillRect(0, 0, 512, 512);

  // Geometric kaleidoscope architectural mirror glass panels with crisp gold frame seams
  const fStep = 64;
  for (let y = 0; y < 512; y += fStep) {
    for (let x = 0; x < 512; x += fStep) {
      const s = hash2(x * 0.1, y * 0.1);
      const isLit = s > 0.78;
      facCtx.fillStyle = isLit
        ? 'rgba(245, 184, 46, 0.36)'
        : `rgb(${22 + Math.round(s * 24)}, ${28 + Math.round(s * 30)}, ${52 + Math.round(s * 38)})`;
      facCtx.fillRect(x + 4, y + 4, fStep - 8, fStep - 8);

      // Diagonal mirror facet specular split
      facCtx.fillStyle = 'rgba(130, 185, 255, 0.12)';
      facCtx.beginPath();
      facCtx.moveTo(x + 4, y + 4);
      facCtx.lineTo(x + fStep - 4, y + 4);
      facCtx.lineTo(x + 4, y + fStep - 4);
      facCtx.closePath();
      facCtx.fill();

      // Gold architectural mullion edge
      facCtx.strokeStyle = 'rgba(245, 184, 46, 0.45)';
      facCtx.lineWidth = 2;
      facCtx.strokeRect(x + 3, y + 3, fStep - 6, fStep - 6);

      facHCtx.fillStyle = '#d8d8d8';
      facHCtx.fillRect(x + 5, y + 5, fStep - 10, fStep - 10);
      facRCtx.fillStyle = isLit ? '#222222' : '#404040';
      facRCtx.fillRect(x + 4, y + 4, fStep - 8, fStep - 8);
    }
  }
  const barkColor = track(finalizeTexture(facC, aniso, true, 3, 3));
  const barkNormal = track(heightCanvasToNormalTexture(facHC, 2.8, aniso, 3, 3));
  const barkRoughness = track(finalizeTexture(facRC, aniso, false, 3, 3));

  // =========================================================================
  // 5. GILDED ASGARDIAN CITADEL MASONRY (512x512)
  // =========================================================================
  const [brickC, brickCtx] = makeCanvas(512, 512);
  const [brickHC, brickHCtx] = makeCanvas(512, 512);
  const [brickRC, brickRCtx] = makeCanvas(512, 512);
  brickCtx.fillStyle = '#241b35';
  brickCtx.fillRect(0, 0, 512, 512);
  brickHCtx.fillStyle = '#252525';
  brickHCtx.fillRect(0, 0, 512, 512);
  brickRCtx.fillStyle = '#686868';
  brickRCtx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 4;
  const bw = 512 / cols;
  const bh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const seed = hash2(c + 10, r + 20);
      const bx = c * bw + offset + 4;
      const by = r * bh + 4;
      const wB = bw - 8;
      const hB = bh - 8;

      const grad = brickCtx.createLinearGradient(bx, by, bx, by + hB);
      const base = Math.round(42 + seed * 22);
      grad.addColorStop(0, `rgb(${base + 24}, ${base + 14}, ${base + 48})`);
      grad.addColorStop(1, `rgb(${base}, ${base - 4}, ${base + 22})`);
      brickCtx.fillStyle = grad;
      brickCtx.fillRect(bx, by, wB, hB);

      brickCtx.strokeStyle = 'rgba(245, 184, 46, 0.55)';
      brickCtx.lineWidth = 2;
      brickCtx.strokeRect(bx + 1, by + 1, wB - 2, hB - 2);

      brickHCtx.fillStyle = '#dedede';
      brickHCtx.fillRect(bx + 2, by + 2, wB - 4, hB - 4);
      brickRCtx.fillStyle = '#484848';
      brickRCtx.fillRect(bx, by, wB, hB);
    }
  }
  const brickColor = track(finalizeTexture(brickC, aniso, true, 2, 1));
  const brickNormal = track(heightCanvasToNormalTexture(brickHC, 2.8, aniso, 2, 1));
  const brickRoughness = track(finalizeTexture(brickRC, aniso, false, 2, 1));

  // =========================================================================
  // 6. GILDED ASGARDIAN CRYSTAL SPIRE SURFACE (512x512)
  // =========================================================================
  const [spireC, spireCtx] = makeCanvas(512, 512);
  const [spireHC, spireHCtx] = makeCanvas(512, 512);
  const sGrad = spireCtx.createLinearGradient(0, 0, 0, 512);
  sGrad.addColorStop(0, '#ffe49e');
  sGrad.addColorStop(0.35, '#d49526');
  sGrad.addColorStop(0.7, '#5b2e91');
  sGrad.addColorStop(1, '#221542');
  spireCtx.fillStyle = sGrad;
  spireCtx.fillRect(0, 0, 512, 512);
  spireHCtx.fillStyle = '#808080';
  spireHCtx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 32) {
    spireCtx.fillStyle = x % 64 === 0 ? 'rgba(255, 240, 185, 0.28)' : 'rgba(25, 14, 52, 0.25)';
    spireCtx.fillRect(x, 0, 14, 512);
    spireHCtx.fillStyle = x % 64 === 0 ? '#e5e5e5' : '#404040';
    spireHCtx.fillRect(x, 0, 14, 512);
  }
  const onionSkinColor = track(finalizeTexture(spireC, aniso, true, 1, 1));
  const onionSkinNormal = track(heightCanvasToNormalTexture(spireHC, 2.2, aniso, 1, 1));

  // =========================================================================
  // 7. QUANTUM TITANIUM ENERGY PYLON (256x512)
  // =========================================================================
  const [pylC, pylCtx] = makeCanvas(256, 512);
  const [pylHC, pylHCtx] = makeCanvas(256, 512);
  const pGrad = pylCtx.createLinearGradient(0, 0, 256, 0);
  pGrad.addColorStop(0, '#0d1a2c');
  pGrad.addColorStop(0.5, '#253c5c');
  pGrad.addColorStop(1, '#0d1a2c');
  pylCtx.fillStyle = pGrad;
  pylCtx.fillRect(0, 0, 256, 512);
  pylHCtx.fillStyle = '#787878';
  pylHCtx.fillRect(0, 0, 256, 512);
  for (let y = 48; y < 512; y += 96) {
    pylCtx.fillStyle = '#38e8ff';
    pylCtx.fillRect(0, y - 5, 256, 10);
    pylCtx.fillStyle = '#e0fbff';
    pylCtx.fillRect(0, y - 2, 256, 4);
    pylHCtx.fillStyle = '#ffffff';
    pylHCtx.fillRect(0, y - 6, 256, 12);
  }
  const bambooColor = track(finalizeTexture(pylC, aniso, true, 1, 3));
  const bambooNormal = track(heightCanvasToNormalTexture(pylHC, 2.6, aniso, 1, 3));

  // =========================================================================
  // 8. MULTIVERSE TITANIUM & GOLD-CYAN ENERGY LAUNCH RAMP (512x512)
  // =========================================================================
  const [chevC, chevCtx] = makeCanvas(512, 512);
  const [chevHC, chevHCtx] = makeCanvas(512, 512);
  const [chevRC, chevRCtx] = makeCanvas(512, 512);
  chevCtx.fillStyle = '#141824';
  chevCtx.fillRect(0, 0, 512, 512);
  chevHCtx.fillStyle = '#787878';
  chevHCtx.fillRect(0, 0, 512, 512);
  chevRCtx.fillStyle = '#484848';
  chevRCtx.fillRect(0, 0, 512, 512);

  // Sharp glowing gold perimeter trim
  chevCtx.strokeStyle = '#f5b82e';
  chevCtx.lineWidth = 18;
  chevCtx.strokeRect(9, 9, 494, 494);

  // Crisp luminous gold & cyan forward launch chevrons
  for (let y = -64; y < 580; y += 128) {
    chevCtx.fillStyle = '#f5b82e';
    chevCtx.beginPath();
    chevCtx.moveTo(46, y + 92);
    chevCtx.lineTo(256, y + 10);
    chevCtx.lineTo(466, y + 92);
    chevCtx.lineTo(466, y + 132);
    chevCtx.lineTo(256, y + 50);
    chevCtx.lineTo(46, y + 132);
    chevCtx.closePath();
    chevCtx.fill();

    // Inner bright arc-cyan core stripe
    chevCtx.fillStyle = '#38e8ff';
    chevCtx.beginPath();
    chevCtx.moveTo(96, y + 96);
    chevCtx.lineTo(256, y + 32);
    chevCtx.lineTo(416, y + 96);
    chevCtx.lineTo(416, y + 110);
    chevCtx.lineTo(256, y + 46);
    chevCtx.lineTo(96, y + 110);
    chevCtx.closePath();
    chevCtx.fill();

    chevHCtx.fillStyle = '#ececec';
    chevHCtx.beginPath();
    chevHCtx.moveTo(46, y + 92);
    chevHCtx.lineTo(256, y + 10);
    chevHCtx.lineTo(466, y + 92);
    chevHCtx.lineTo(466, y + 132);
    chevHCtx.lineTo(256, y + 50);
    chevHCtx.lineTo(46, y + 132);
    chevHCtx.closePath();
    chevHCtx.fill();
  }
  const chevronRampColor = track(finalizeTexture(chevC, aniso, true, 1, 1));
  const chevronRampNormal = track(heightCanvasToNormalTexture(chevHC, 2.2, aniso, 1, 1));
  const chevronRampRoughness = track(finalizeTexture(chevRC, aniso, false, 1, 1));

  // =========================================================================
  // 9. MULTIVERSE ENERGY BARRIER & SANCTUM GLYPH SIGN (512x256 / 512x512)
  // =========================================================================
  const [barC, barCtx] = makeCanvas(512, 256);
  barCtx.fillStyle = '#141726';
  barCtx.fillRect(0, 0, 512, 256);
  barCtx.fillStyle = '#f5b82e';
  for (let x = -256; x < 768; x += 128) {
    barCtx.beginPath();
    barCtx.moveTo(x, 0);
    barCtx.lineTo(x + 56, 0);
    barCtx.lineTo(x - 40, 256);
    barCtx.lineTo(x - 96, 256);
    barCtx.closePath();
    barCtx.fill();
  }
  barCtx.strokeStyle = '#38e8ff';
  barCtx.lineWidth = 10;
  barCtx.strokeRect(5, 5, 502, 246);
  const barrierStripeColor = track(finalizeTexture(barC, aniso, true, 1, 1));

  const [signC, signCtx] = makeCanvas(512, 512);
  signCtx.fillStyle = '#121526';
  signCtx.beginPath();
  signCtx.arc(256, 256, 248, 0, Math.PI * 2);
  signCtx.fill();
  signCtx.strokeStyle = '#f5b82e';
  signCtx.lineWidth = 28;
  signCtx.beginPath();
  signCtx.arc(256, 256, 218, 0, Math.PI * 2);
  signCtx.stroke();
  signCtx.strokeStyle = '#38e8ff';
  signCtx.lineWidth = 10;
  signCtx.beginPath();
  signCtx.arc(256, 256, 178, 0, Math.PI * 2);
  signCtx.stroke();
  signCtx.fillStyle = '#fff3c4';
  signCtx.beginPath();
  signCtx.moveTo(136, 256);
  signCtx.lineTo(264, 152);
  signCtx.lineTo(264, 212);
  signCtx.lineTo(376, 212);
  signCtx.lineTo(376, 300);
  signCtx.lineTo(264, 300);
  signCtx.lineTo(264, 360);
  signCtx.closePath();
  signCtx.fill();
  const arrowSignColor = track(finalizeTexture(signC, aniso, true, 1, 1));

  // =========================================================================
  // 10. QUANTUM HARD-LIGHT ENERGY BRIDGE SLATS (512x512)
  // =========================================================================
  const [plankC, plankCtx] = makeCanvas(512, 512);
  const [plankHC, plankHCtx] = makeCanvas(512, 512);
  plankCtx.fillStyle = '#0e1b2d';
  plankCtx.fillRect(0, 0, 512, 512);
  plankHCtx.fillStyle = '#808080';
  plankHCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    plankCtx.fillStyle = y % 128 === 0 ? '#1b2f4d' : '#14243d';
    plankCtx.fillRect(0, y + 6, 512, 52);
    plankCtx.fillStyle = '#38e8ff';
    plankCtx.fillRect(0, y, 512, 6);
    plankHCtx.fillStyle = '#202020';
    plankHCtx.fillRect(0, y, 512, 6);
  }
  const plankColor = track(finalizeTexture(plankC, aniso, true, 1, 2));
  const plankNormal = track(heightCanvasToNormalTexture(plankHC, 2.5, aniso, 1, 2));

  // =========================================================================
  // 11. PRISMATIC COSMIC PLASMA RAPIDS (512x512)
  // =========================================================================
  const [watC, watCtx] = makeCanvas(512, 512);
  const [watHC, watHCtx] = makeCanvas(512, 512);
  const wGrad = watCtx.createLinearGradient(0, 0, 512, 0);
  wGrad.addColorStop(0, '#0c2748');
  wGrad.addColorStop(0.35, '#1d5d9b');
  wGrad.addColorStop(0.5, '#5b21b6');
  wGrad.addColorStop(0.65, '#1d5d9b');
  wGrad.addColorStop(1, '#0c2748');
  watCtx.fillStyle = wGrad;
  watCtx.fillRect(0, 0, 512, 512);
  watHCtx.fillStyle = '#808080';
  watHCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 120; i++) {
    const sx = hash2(i, 1.3) * 512;
    const sy = hash2(i, 4.7) * 512;
    const sh = 40 + hash2(i, 9.1) * 110;
    const sw = 4 + hash2(i, 2.2) * 8;
    watCtx.fillStyle = i % 3 === 0 ? 'rgba(56, 232, 255, 0.55)' : 'rgba(216, 180, 254, 0.42)';
    watCtx.fillRect(sx, sy, sw, sh);
    watHCtx.fillStyle = '#e8e8e8';
    watHCtx.fillRect(sx, sy, sw, sh);
  }
  const waterRapidsColor = track(finalizeTexture(watC, aniso, true, 2, 2));
  const waterRapidsNormal = track(heightCanvasToNormalTexture(watHC, 2.2, aniso, 2, 2));

  // =========================================================================
  // 12. KNOBBY RC TIRE TREAD, WOVEN CARBON FIBER & METALLIC FLAKE NORMAL
  // =========================================================================
  const [tireC, tireCtx] = makeCanvas(256, 256);
  const [tireHC, tireHCtx] = makeCanvas(256, 256);
  tireCtx.fillStyle = '#15161b';
  tireCtx.fillRect(0, 0, 256, 256);
  tireHCtx.fillStyle = '#242424';
  tireHCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    tireCtx.fillStyle = '#282b34';
    tireHCtx.fillStyle = '#f2f2f2';
    for (const [x0, x1] of [
      [18, 114],
      [142, 238],
    ]) {
      tireCtx.fillRect(x0, y + 4, x1 - x0, 14);
      tireHCtx.fillRect(x0, y + 4, x1 - x0, 14);
    }
  }
  const tireTreadColor = track(finalizeTexture(tireC, aniso, true, 2, 1));
  const tireTreadNormal = track(heightCanvasToNormalTexture(tireHC, 3.6, aniso, 2, 1));

  const [carbC, carbCtx] = makeCanvas(128, 128);
  const [carbHC, carbHCtx] = makeCanvas(128, 128);
  carbCtx.fillStyle = '#14161e';
  carbCtx.fillRect(0, 0, 128, 128);
  carbHCtx.fillStyle = '#606060';
  carbHCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 16) {
      const diag = ((x + y) / 16) % 2 === 0;
      carbCtx.fillStyle = diag ? '#292e3d' : '#181b24';
      carbCtx.fillRect(x + 1, y + 1, 14, 14);
      carbHCtx.fillStyle = diag ? '#dcdcdc' : '#3c3c3c';
      carbHCtx.fillRect(x + 2, y + 2, 12, 12);
    }
  }
  const carbonColor = track(finalizeTexture(carbC, aniso, true, 4, 4));
  const carbonNormal = track(heightCanvasToNormalTexture(carbHC, 1.8, aniso, 4, 4));

  const [flakeHC, flakeHCtx] = makeCanvas(128, 128);
  const flakeImg = flakeHCtx.createImageData(128, 128);
  for (let i = 0; i < 128 * 128; i++) {
    const v = Math.round(116 + hash2(i % 128, Math.floor(i / 128)) * 24);
    flakeImg.data[i * 4] = v;
    flakeImg.data[i * 4 + 1] = v;
    flakeImg.data[i * 4 + 2] = v;
    flakeImg.data[i * 4 + 3] = 255;
  }
  flakeHCtx.putImageData(flakeImg, 0, 0);
  const paintFlakeNormal = track(heightCanvasToNormalTexture(flakeHC, 0.25, aniso, 8, 8));

  // =========================================================================
  // 13. CRISP MULTIVERSE STAR-SPARK SPRITE & CONTACT SHADOW
  // =========================================================================
  const [dustC, dustCtx] = makeCanvas(64, 64);
  const dustGrad = dustCtx.createRadialGradient(32, 32, 1, 32, 32, 26);
  dustGrad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  dustGrad.addColorStop(0.22, 'rgba(255, 224, 130, 0.85)');
  dustGrad.addColorStop(0.55, 'rgba(90, 215, 255, 0.25)');
  dustGrad.addColorStop(1, 'rgba(56, 232, 255, 0)');
  dustCtx.fillStyle = dustGrad;
  dustCtx.fillRect(0, 0, 64, 64);
  const dustSprite = track(finalizeTexture(dustC, 1, true, 1, 1));
  dustSprite.wrapS = THREE.ClampToEdgeWrapping;
  dustSprite.wrapT = THREE.ClampToEdgeWrapping;

  const [shC, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(4, 6, 14, 0.86)');
  shGrad.addColorStop(0.55, 'rgba(4, 6, 14, 0.42)');
  shGrad.addColorStop(1, 'rgba(4, 6, 14, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = track(finalizeTexture(shC, 1, true, 1, 1));
  contactShadow.wrapS = THREE.ClampToEdgeWrapping;
  contactShadow.wrapT = THREE.ClampToEdgeWrapping;

  return {
    dirtColor,
    dirtNormal,
    dirtRoughness,
    bifrostColor,
    bifrostNormal,
    bifrostRoughness,
    wetMudColor,
    wetMudNormal,
    wetMudRoughness,
    barkColor,
    barkNormal,
    barkRoughness,
    brickColor,
    brickNormal,
    brickRoughness,
    onionSkinColor,
    onionSkinNormal,
    bambooColor,
    bambooNormal,
    chevronRampColor,
    chevronRampNormal,
    chevronRampRoughness,
    barrierStripeColor,
    arrowSignColor,
    plankColor,
    plankNormal,
    waterRapidsColor,
    waterRapidsNormal,
    tireTreadColor,
    tireTreadNormal,
    carbonColor,
    carbonNormal,
    paintFlakeNormal,
    dustSprite,
    contactShadow,
    dispose: () => {
      for (const tex of all) tex.dispose();
    },
  };
}
