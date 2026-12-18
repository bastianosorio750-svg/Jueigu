import * as THREE from 'three';
import { FloorPresetId, SkyPresetId } from '../types/lab';

import {
  getInstitutionalBankSpec,
  InstitutionalBankKind,
  MainStructureKind,
} from './techTree';
import {
  ARMOR_TIERS,
  DonVoidSpec,
  RESOURCE_SPECS,
  ScientificResourceKey,
} from './quantumTech100';

export type ToolObjectKind =
  | 'muro'
  | 'puerta'
  | 'techo'
  | 'escudo'
  | 'arma'
  | 'pasaje'
  | 'carretera'
  | 'comercio'
  | MainStructureKind;

export interface ColiseumMaterials {
  concreteMat: THREE.MeshStandardMaterial;
  darkConcreteMat: THREE.MeshStandardMaterial;
  seatMat: THREE.MeshStandardMaterial;
  metalMat: THREE.MeshStandardMaterial;
  floodBulbMat: THREE.MeshStandardMaterial;
  travertineMat: THREE.MeshStandardMaterial;
  terracottaMat: THREE.MeshStandardMaterial;
  titaniumMat: THREE.MeshStandardMaterial;
  neonCyanMat: THREE.MeshStandardMaterial;
}

export interface BuiltColiseum {
  group: THREE.Group;
  spotLights: THREE.SpotLight[];
  bulbMaterials: THREE.MeshStandardMaterial[];
}

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

let cachedShadowGeo: THREE.PlaneGeometry | null = null;
let cachedShadowTex: THREE.CanvasTexture | null = null;

export function createContactShadowDisc(
  diameter = 1.6,
  opacity = 0.55
): THREE.Mesh {
  if (!cachedShadowGeo) {
    cachedShadowGeo = new THREE.PlaneGeometry(1, 1);
    cachedShadowGeo.rotateX(-Math.PI / 2);
  }
  if (!cachedShadowTex) {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(48, 48, 4, 48, 48, 46);
    g.addColorStop(0, 'rgba(2, 6, 23, 0.85)');
    g.addColorStop(0.55, 'rgba(2, 6, 23, 0.38)');
    g.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 96);
    cachedShadowTex = new THREE.CanvasTexture(c);
  }
  const mat = new THREE.MeshBasicMaterial({
    map: cachedShadowTex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(cachedShadowGeo, mat);
  mesh.scale.set(diameter, 1, diameter);
  mesh.position.y = 0.025;
  mesh.userData.sharedAsset = true;
  return mesh;
}

/**
 * Generates a seamless tiling texture for the ENTIRE ground plane (400m x 400m)
 * so the selected floor layer adheres uniformly across the entire 3D world.
 */
export function createSeamlessGroundTexture(
  floorId: FloorPresetId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  if (floorId === 'cesped-estadio') {
    ctx.fillStyle = '#166534';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, size / 2, size);

    for (let i = 0; i < 6500; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 24634.6345) % 1;
      const px = ((x + 1) % 1) * size;
      const py = ((y + 1) % 1) * size;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(34, 197, 94, 0.14)' : 'rgba(5, 46, 22, 0.16)';
      ctx.fillRect(px, py, 2, 3);
    }
  } else if (floorId === 'pista-tartan') {
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 6000; i++) {
      const x = (((Math.sin(i * 19.17) * 43758.5453) % 1) + 1) % 1;
      const y = (((Math.sin(i * 53.71) * 19384.231) % 1) + 1) % 1;
      ctx.fillStyle =
        i % 3 === 0 ? 'rgba(251, 146, 60, 0.12)' : 'rgba(67, 20, 7, 0.2)';
      ctx.fillRect(x * size, y * size, 2, 2);
    }
  } else if (floorId === 'hormigon-pulido') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 5000; i++) {
      const x = (((Math.sin(i * 23.13) * 43758.5453) % 1) + 1) % 1;
      const y = (((Math.sin(i * 67.41) * 28471.123) % 1) + 1) % 1;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(226, 232, 240, 0.05)' : 'rgba(15, 23, 42, 0.09)';
      ctx.fillRect(x * size, y * size, 3, 3);
    }
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, size, size);
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();
  } else if (floorId === 'arena-compacta') {
    ctx.fillStyle = '#a16207';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 7000; i++) {
      const x = (((Math.sin(i * 31.7) * 43758.5453) % 1) + 1) % 1;
      const y = (((Math.sin(i * 89.3) * 32419.87) % 1) + 1) % 1;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(254, 240, 138, 0.14)' : 'rgba(69, 26, 3, 0.14)';
      ctx.fillRect(x * size, y * size, 2, 2);
    }
  } else {
    ctx.fillStyle = '#071022';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.22)';
    ctx.lineWidth = 2;
    const step = size / 8;
    for (let p = 0; p <= size; p += step) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.52)';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  // 4000m plane -> tile every 16m => 250x250 repeats
  tex.repeat.set(250, 250);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an adhered transparent field-marking overlay texture (90m x 60m)
 * placed flush over the full ground plane with polygonOffset so markings adhere
 * seamlessly to the floor without floating or Z-fighting.
 */
export function createFieldMarkingsTexture(
  floorId: FloorPresetId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 1536;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const pad = 64;
  const fw = w - pad * 2;
  const fh = h - pad * 2;

  if (floorId === 'cesped-estadio') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 7;
    ctx.strokeRect(pad, pad, fw, fh);

    ctx.beginPath();
    ctx.moveTo(w / 2, pad);
    ctx.lineTo(w / 2, pad + fh);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w / 2, h / 2, fh * 0.19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 9, 0, Math.PI * 2);
    ctx.fill();

    const boxW = fw * 0.16;
    const boxH = fh * 0.56;
    ctx.strokeRect(pad, (h - boxH) / 2, boxW, boxH);
    ctx.strokeRect(pad + fw - boxW, (h - boxH) / 2, boxW, boxH);

    const gW = fw * 0.06;
    const gH = fh * 0.28;
    ctx.strokeRect(pad, (h - gH) / 2, gW, gH);
    ctx.strokeRect(pad + fw - gW, (h - gH) / 2, gW, gH);
  } else if (floorId === 'pista-tartan') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 4;
    const lanes = 8;
    for (let i = 0; i <= lanes; i++) {
      const y = pad + (i / lanes) * fh;
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(pad + fw, y);
      ctx.stroke();
    }
    ctx.lineWidth = 7;
    for (let s = 0; s <= 8; s++) {
      const x = pad + (s / 8) * fw;
      ctx.beginPath();
      ctx.moveTo(x, pad);
      ctx.lineTo(x, pad + fh);
      ctx.stroke();
    }
  } else if (floorId === 'hormigon-pulido') {
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
    ctx.lineWidth = 6;
    ctx.strokeRect(pad, pad, fw, fh);
    ctx.setLineDash([20, 14]);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2, pad);
    ctx.lineTo(w / 2, pad + fh);
    ctx.moveTo(pad, h / 2);
    ctx.lineTo(pad + fw, h / 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (floorId === 'arena-compacta') {
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.78)';
    ctx.lineWidth = 6;
    ctx.strokeRect(pad, pad, fw, fh);
    ctx.beginPath();
    ctx.moveTo(w / 2, pad);
    ctx.lineTo(w / 2, pad + fh);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, fw * 0.44, fh * 0.44, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.85)';
    ctx.lineWidth = 6;
    ctx.strokeRect(pad, pad, fw, fh);
    ctx.fillStyle = 'rgba(6, 182, 212, 0.92)';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    for (let m = 0; m <= 800; m += 100) {
      const x = pad + (m / 800) * fw;
      ctx.fillText(`${m}m`, x, pad + fh + 38);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft radial glow texture for sun/moon atmospheric halos.
 */
export function createCelestialGlowTexture(
  innerColor: string,
  midColor: string,
  outerColor: string
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0.0, innerColor);
  g.addColorStop(0.28, midColor);
  g.addColorStop(0.65, outerColor);
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an HD (2048x1024) 360-degree spherical sky-dome texture with multi-stop
 * atmospheric scattering gradients, volumetric layered clouds, Milky Way dust bands,
 * and multi-ribbon auroras.
 */
export function createSkyDomeTexture(
  skyId: SkyPresetId,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const hash = (n: number) => {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return v - Math.floor(v);
  };

  const paintSoftCloud = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    highlight: string,
    shadow: string
  ) => {
    const drawAt = (ox: number) => {
      // Soft under-shadow lobe
      ctx.save();
      ctx.translate(cx + ox, cy + ry * 0.25);
      ctx.scale(rx, ry * 0.65);
      const sg = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
      sg.addColorStop(0, shadow);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Lit volumetric top lobes
      for (let k = -2; k <= 2; k++) {
        const lx = cx + ox + k * rx * 0.34;
        const ly = cy - Math.cos(k * 0.7) * ry * 0.26;
        const lr = ry * (0.75 + (1 - Math.abs(k) * 0.22) * 0.45);
        ctx.save();
        ctx.translate(lx, ly);
        ctx.scale(lr * 1.45, lr);
        const lg = ctx.createRadialGradient(0, -0.15, 0.05, 0, 0, 1);
        lg.addColorStop(0, highlight);
        lg.addColorStop(0.55, highlight);
        lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };
    drawAt(0);
    if (cx < rx * 2) drawAt(w);
    if (cx > w - rx * 2) drawAt(-w);
  };

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (skyId === 'dia-despejado') {
    grad.addColorStop(0.0, '#063f73');
    grad.addColorStop(0.18, '#0284c7');
    grad.addColorStop(0.36, '#38bdf8');
    grad.addColorStop(0.46, '#bae6fd');
    grad.addColorStop(0.51, '#f0f9ff');
    grad.addColorStop(0.57, '#7dd3fc');
    grad.addColorStop(1.0, '#0c4a6e');
  } else if (skyId === 'atardecer') {
    grad.addColorStop(0.0, '#0f172a');
    grad.addColorStop(0.18, '#311042');
    grad.addColorStop(0.31, '#9d174d');
    grad.addColorStop(0.41, '#ea580c');
    grad.addColorStop(0.47, '#fb923c');
    grad.addColorStop(0.515, '#fef08a');
    grad.addColorStop(0.58, '#9a3412');
    grad.addColorStop(1.0, '#1c1917');
  } else if (skyId === 'noche-estrellada') {
    grad.addColorStop(0.0, '#01030b');
    grad.addColorStop(0.24, '#050b1d');
    grad.addColorStop(0.42, '#0f172a');
    grad.addColorStop(0.5, '#1e293b');
    grad.addColorStop(0.62, '#090d1a');
    grad.addColorStop(1.0, '#01030b');
  } else if (skyId === 'onirico-sueno') {
    grad.addColorStop(0.0, '#060214');
    grad.addColorStop(0.22, '#2e1065');
    grad.addColorStop(0.38, '#4c1d95');
    grad.addColorStop(0.47, '#0f766e');
    grad.addColorStop(0.52, '#5eead4');
    grad.addColorStop(0.64, '#1e1b4b');
    grad.addColorStop(1.0, '#060214');
  } else {
    grad.addColorStop(0.0, '#020612');
    grad.addColorStop(0.5, '#0b1426');
    grad.addColorStop(1.0, '#020612');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (skyId === 'dia-despejado') {
    // High-altitude atmospheric solar scatter glow
    const sunHalo = ctx.createRadialGradient(
      w * 0.62,
      h * 0.34,
      10,
      w * 0.62,
      h * 0.34,
      w * 0.28
    );
    sunHalo.addColorStop(0, 'rgba(255, 251, 235, 0.55)');
    sunHalo.addColorStop(0.35, 'rgba(186, 230, 253, 0.25)');
    sunHalo.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = sunHalo;
    ctx.fillRect(0, 0, w, h);

    // Layered soft volumetric cumulus bands
    for (let i = 0; i < 24; i++) {
      const cx = hash(i * 3 + 1) * w;
      const cy = h * (0.23 + hash(i * 3 + 2) * 0.19);
      const rx = 85 + hash(i * 3 + 3) * 110;
      const ry = 22 + hash(i * 5 + 4) * 26;
      paintSoftCloud(
        cx,
        cy,
        rx,
        ry,
        'rgba(255, 255, 255, 0.42)',
        'rgba(148, 163, 184, 0.22)'
      );
    }
  } else if (skyId === 'atardecer') {
    // Warm horizon solar glow
    const sunsetBloom = ctx.createRadialGradient(
      w * 0.28,
      h * 0.49,
      12,
      w * 0.28,
      h * 0.49,
      w * 0.35
    );
    sunsetBloom.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
    sunsetBloom.addColorStop(0.3, 'rgba(251, 146, 60, 0.38)');
    sunsetBloom.addColorStop(0.65, 'rgba(190, 24, 93, 0.14)');
    sunsetBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sunsetBloom;
    ctx.fillRect(0, 0, w, h);

    // Underside-lit twilight clouds
    for (let i = 0; i < 20; i++) {
      const cx = hash(i * 7 + 1) * w;
      const cy = h * (0.28 + hash(i * 7 + 2) * 0.16);
      const rx = 95 + hash(i * 7 + 3) * 130;
      const ry = 18 + hash(i * 7 + 4) * 20;
      paintSoftCloud(
        cx,
        cy,
        rx,
        ry,
        'rgba(253, 186, 116, 0.32)',
        'rgba(69, 10, 10, 0.38)'
      );
    }
  } else if (skyId === 'noche-estrellada') {
    // Diagonal Milky Way dust lane + nebula clusters
    ctx.save();
    for (let s = 0; s < 48; s++) {
      const t = s / 48;
      const gx = t * w;
      const gy = h * (0.12 + 0.28 * Math.sin(t * Math.PI * 1.4 + 0.5));
      const rad = 110 + hash(s * 9) * 140;
      const neb = ctx.createRadialGradient(gx, gy, 4, gx, gy, rad);
      neb.addColorStop(0, 'rgba(99, 102, 241, 0.085)');
      neb.addColorStop(0.5, 'rgba(56, 189, 248, 0.035)');
      neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = neb;
      ctx.beginPath();
      ctx.arc(gx, gy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Multi-tier dome stars (crisp pinpoint + subtle color temperature variation)
    for (let i = 0; i < 1400; i++) {
      const sx = hash(i * 11 + 1) * w;
      const sy = hash(i * 11 + 2) * h * 0.49;
      const size = i % 29 === 0 ? 2.4 : i % 7 === 0 ? 1.5 : 0.9;
      const alpha = 0.35 + hash(i * 11 + 3) * 0.65;
      ctx.fillStyle =
        i % 13 === 0
          ? `rgba(186, 230, 253, ${alpha})`
          : i % 17 === 0
            ? `rgba(254, 240, 138, ${alpha})`
            : `rgba(248, 250, 252, ${alpha})`;
      ctx.fillRect(sx, sy, size, size);
    }
  } else if (skyId === 'onirico-sueno') {
    for (let band = 0; band < 5; band++) {
      const auroraGrad = ctx.createLinearGradient(0, h * 0.14, 0, h * 0.48);
      auroraGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
      auroraGrad.addColorStop(
        0.45,
        band % 2 === 0
          ? 'rgba(45, 212, 191, 0.24)'
          : 'rgba(192, 132, 252, 0.22)'
      );
      auroraGrad.addColorStop(
        0.72,
        band % 2 === 0
          ? 'rgba(56, 189, 248, 0.14)'
          : 'rgba(244, 114, 182, 0.14)'
      );
      auroraGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.49);
      for (let x = 0; x <= w; x += 32) {
        const y =
          h * (0.21 + band * 0.04) +
          Math.sin((x / w) * Math.PI * 4 + band * 1.1) * 44 +
          Math.cos((x / w) * Math.PI * 8 - band) * 18;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h * 0.49);
      ctx.closePath();
      ctx.fill();
    }

    for (let i = 0; i < 650; i++) {
      const sx = hash(i * 13 + 1) * w;
      const sy = hash(i * 13 + 2) * h * 0.46;
      const alpha = 0.25 + hash(i * 13 + 3) * 0.65;
      ctx.fillStyle =
        i % 3 === 0
          ? `rgba(167, 243, 208, ${alpha})`
          : `rgba(233, 213, 255, ${alpha})`;
      ctx.fillRect(sx, sy, 1.4, 1.4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a complete multi-part stadium grandstand section (concrete stepped tiers,
 * seat benches, side walls, structural rail posts, top guardrail).
 * Pivot is bottom-center so it sits flush on y = 0.
 */
export function buildGrandstandSection(
  length: number,
  tiers: number,
  concreteMat: THREE.Material,
  seatMat: THREE.Material,
  metalMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const tierDepth = 1.65;
  const tierHeight = 0.85;

  for (let i = 0; i < tiers; i++) {
    const w = length;
    const d = tierDepth;
    const h = (i + 1) * tierHeight;
    const zPos = i * tierDepth;

    const stepGeo = new THREE.BoxGeometry(w, h, d);
    const stepMesh = new THREE.Mesh(stepGeo, concreteMat);
    stepMesh.position.set(0, h / 2, zPos);
    stepMesh.castShadow = true;
    stepMesh.receiveShadow = true;
    group.add(stepMesh);

    const benchGeo = new THREE.BoxGeometry(w - 0.8, 0.16, 0.58);
    const benchMesh = new THREE.Mesh(benchGeo, seatMat);
    benchMesh.position.set(0, h + 0.08, zPos - 0.14);
    benchMesh.castShadow = true;
    benchMesh.receiveShadow = true;
    group.add(benchMesh);
  }

  const frontWall = new THREE.Mesh(
    new THREE.BoxGeometry(length, 1.15, 0.3),
    concreteMat
  );
  frontWall.position.set(0, 0.575, -tierDepth * 0.5 - 0.15);
  frontWall.castShadow = true;
  frontWall.receiveShadow = true;
  group.add(frontWall);

  // Crisp metallic fascia trim capping the front parapet
  const fasciaCap = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.12, 0.16, 0.42),
    metalMat
  );
  fasciaCap.position.set(0, 1.18, -tierDepth * 0.5 - 0.15);
  group.add(fasciaCap);

  const topH = tiers * tierHeight;
  const backZ = (tiers - 0.5) * tierDepth;
  const railBar = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.09, 0.09),
    metalMat
  );
  railBar.position.set(0, topH + 1.0, backZ);
  group.add(railBar);

  const postCount = Math.max(4, Math.floor(length / 8));
  const postGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8);
  for (let p = 0; p <= postCount; p++) {
    const px = -length / 2 + (p / postCount) * length;
    const post = new THREE.Mesh(postGeo, metalMat);
    post.position.set(px, topH + 0.5, backZ);
    group.add(post);
  }

  // Rear structural overhang canopy & steel truss ribs for monumental grandstands
  if (tiers >= 5) {
    const canopyY = topH + 4.35;
    const canopyDepth = tiers * tierDepth * 0.72;
    const canopyCenterZ = backZ - canopyDepth * 0.38;
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(length, 4.35, 0.36),
      concreteMat
    );
    backWall.position.set(0, topH + 2.175, backZ + 0.35);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    group.add(backWall);

    const canopyDeck = new THREE.Mesh(
      new THREE.BoxGeometry(length + 0.6, 0.28, canopyDepth),
      metalMat
    );
    canopyDeck.position.set(0, canopyY, canopyCenterZ);
    canopyDeck.rotation.x = 0.07;
    canopyDeck.castShadow = true;
    canopyDeck.receiveShadow = true;
    group.add(canopyDeck);

    const trussGeo = new THREE.BoxGeometry(0.28, 0.42, canopyDepth + 0.35);
    const trussCount = Math.max(4, Math.floor(length / 14));
    for (let tr = 0; tr <= trussCount; tr++) {
      const tx = -length / 2 + (tr / trussCount) * length;
      const truss = new THREE.Mesh(trussGeo, concreteMat);
      truss.position.set(tx, canopyY - 0.24, canopyCenterZ);
      truss.rotation.x = 0.07;
      group.add(truss);
    }

    const frontEdgeLip = new THREE.Mesh(
      new THREE.BoxGeometry(length + 0.6, 0.16, 0.2),
      seatMat
    );
    frontEdgeLip.position.set(0, canopyY - 0.32, canopyCenterZ - canopyDepth * 0.48);
    group.add(frontEdgeLip);
  }

  return group;
}

/**
 * Builds a tall Stadium Floodlight Tower (22m) for expanded 90x60m arenas.
 */
export function buildFloodlightTower(
  metalMat: THREE.Material,
  darkMat: THREE.Material,
  bulbMat: THREE.MeshStandardMaterial
): THREE.Group {
  const group = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 2.2), darkMat);
  base.position.y = 0.6;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.54, 21.0, 12),
    metalMat
  );
  mast.position.y = 1.2 + 10.5;
  mast.castShadow = true;
  group.add(mast);

  const rack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.34, 0.42), metalMat);
  rack.position.y = 22.0;
  rack.castShadow = true;
  group.add(rack);

  const housingGeo = new THREE.BoxGeometry(0.76, 0.54, 0.48);
  const lensGeo = new THREE.PlaneGeometry(0.64, 0.42);

  for (let i = 0; i < 4; i++) {
    const lx = -1.5 + i * 1.0;
    const housing = new THREE.Mesh(housingGeo, darkMat);
    housing.position.set(lx, 22.55, 0.14);
    housing.rotation.x = 0.36;
    group.add(housing);

    const lens = new THREE.Mesh(lensGeo, bulbMat);
    lens.position.set(lx, 22.44, 0.39);
    lens.rotation.x = 0.36;
    group.add(lens);
  }

  return group;
}

/**
 * Builds 1) Estadio Moderno (90x60m rectangular grandstands + 4 tall light towers).
 */
export function buildModernStadium(mats: ColiseumMaterials): BuiltColiseum {
  const group = new THREE.Group();
  const spotLights: THREE.SpotLight[] = [];

  const northStand = buildGrandstandSection(
    94,
    6,
    mats.concreteMat,
    mats.seatMat,
    mats.metalMat
  );
  northStand.position.set(0, 0, -34.5);
  northStand.rotation.y = Math.PI;
  group.add(northStand);

  const southStand = buildGrandstandSection(
    94,
    6,
    mats.concreteMat,
    mats.seatMat,
    mats.metalMat
  );
  southStand.position.set(0, 0, 34.5);
  group.add(southStand);

  const westStand = buildGrandstandSection(
    62,
    5,
    mats.concreteMat,
    mats.seatMat,
    mats.metalMat
  );
  westStand.position.set(-49.5, 0, 0);
  westStand.rotation.y = -Math.PI / 2;
  group.add(westStand);

  const eastStand = buildGrandstandSection(
    62,
    5,
    mats.concreteMat,
    mats.seatMat,
    mats.metalMat
  );
  eastStand.position.set(49.5, 0, 0);
  eastStand.rotation.y = Math.PI / 2;
  group.add(eastStand);

  const towerCorners: [number, number][] = [
    [-48, -33],
    [48, -33],
    [-48, 33],
    [48, 33],
  ];

  for (const [tx, tz] of towerCorners) {
    const tower = buildFloodlightTower(
      mats.metalMat,
      mats.darkConcreteMat,
      mats.floodBulbMat
    );
    tower.position.set(tx, 0, tz);
    tower.lookAt(0, 0, 0);
    group.add(tower);

    const spot = new THREE.SpotLight(
      0xfef9c3,
      0,
      175,
      Math.PI / 2.9,
      0.55,
      1.0
    );
    spot.position.set(tx, 22.3, tz);
    spot.target.position.set(0, 0, 0);
    group.add(spot);
    group.add(spot.target);
    spotLights.push(spot);
  }

  return { group, spotLights, bulbMaterials: [mats.floodBulbMat] };
}

/**
 * Builds 2) Coliseo Romano: elliptical travertine amphitheater (Rx=52..62, Rz=38..48)
 * using InstancedMesh for stepped stone tiers, multi-level perimeter columns,
 * upper entablature arches, and inner podium wall.
 */
export function buildRomanColiseum(mats: ColiseumMaterials): BuiltColiseum {
  const group = new THREE.Group();
  const spotLights: THREE.SpotLight[] = [];
  const dummy = new THREE.Object3D();

  const segments = 56;
  const rxInner = 50.5;
  const rzInner = 36.5;

  // Inner imperial podium wall segments
  const podiumGeo = new THREE.BoxGeometry(6.2, 2.4, 1.4);
  const podiumInst = new THREE.InstancedMesh(
    podiumGeo,
    mats.travertineMat,
    segments
  );
  podiumInst.castShadow = true;
  podiumInst.receiveShadow = true;

  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const x = rxInner * Math.cos(theta);
    const z = rzInner * Math.sin(theta);
    dummy.position.set(x, 1.2, z);
    // Tangent angle
    const tx = -rxInner * Math.sin(theta);
    const tz = rzInner * Math.cos(theta);
    dummy.rotation.set(0, -Math.atan2(tz, tx), 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    podiumInst.setMatrixAt(i, dummy.matrix);
  }
  podiumInst.computeBoundingSphere();
  group.add(podiumInst);

  // 5 stepped elliptical stone seating tiers
  const tierCount = 5;
  const tierGeo = new THREE.BoxGeometry(7.2, 1.25, 2.1);
  const tierInst = new THREE.InstancedMesh(
    tierGeo,
    mats.terracottaMat,
    segments * tierCount
  );
  tierInst.castShadow = true;
  tierInst.receiveShadow = true;

  let tIdx = 0;
  for (let t = 0; t < tierCount; t++) {
    const rx = rxInner + 2.0 + t * 2.0;
    const rz = rzInner + 2.0 + t * 2.0;
    const hScale = 1 + t * 0.9;
    const yCenter = 1.25 + t * 1.15;
    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const x = rx * Math.cos(theta);
      const z = rz * Math.sin(theta);
      const tx = -rx * Math.sin(theta);
      const tz = rz * Math.cos(theta);
      dummy.position.set(x, yCenter * 0.65, z);
      dummy.rotation.set(0, -Math.atan2(tz, tx), 0);
      dummy.scale.set(1 + t * 0.04, hScale * 0.65, 1);
      dummy.updateMatrix();
      tierInst.setMatrixAt(tIdx++, dummy.matrix);
    }
  }
  tierInst.computeBoundingSphere();
  group.add(tierInst);

  // Outer 2-story Roman colonnade & cornice wall
  const rxOuter = rxInner + 12.2;
  const rzOuter = rzInner + 12.2;
  const colGeo = new THREE.CylinderGeometry(0.45, 0.56, 13.5, 10);
  const colInst = new THREE.InstancedMesh(colGeo, mats.travertineMat, segments);
  colInst.castShadow = true;
  colInst.receiveShadow = true;

  const lintelGeo = new THREE.BoxGeometry(7.6, 2.2, 1.8);
  const lintelInst = new THREE.InstancedMesh(
    lintelGeo,
    mats.travertineMat,
    segments * 2
  );
  lintelInst.castShadow = true;
  lintelInst.receiveShadow = true;

  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const x = rxOuter * Math.cos(theta);
    const z = rzOuter * Math.sin(theta);
    const tx = -rxOuter * Math.sin(theta);
    const tz = rzOuter * Math.cos(theta);
    const rotY = -Math.atan2(tz, tx);

    dummy.position.set(x, 6.75, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    colInst.setMatrixAt(i, dummy.matrix);

    // Mid cornice ring (y = 7.2m) & Upper attic cornice (y = 14.2m)
    dummy.position.set(x, 7.2, z);
    dummy.updateMatrix();
    lintelInst.setMatrixAt(i * 2, dummy.matrix);

    dummy.position.set(x, 14.2, z);
    dummy.updateMatrix();
    lintelInst.setMatrixAt(i * 2 + 1, dummy.matrix);
  }
  colInst.computeBoundingSphere();
  lintelInst.computeBoundingSphere();
  group.add(colInst);
  group.add(lintelInst);

  // 4 warm Roman torch/brazier floodlights around top rim
  const rimCorners: [number, number][] = [
    [0, -rzOuter + 1],
    [0, rzOuter - 1],
    [-rxOuter + 1, 0],
    [rxOuter - 1, 0],
  ];
  for (const [lx, lz] of rimCorners) {
    const spot = new THREE.SpotLight(
      0xfde68a,
      0,
      165,
      Math.PI / 2.8,
      0.6,
      1.0
    );
    spot.position.set(lx, 15.5, lz);
    spot.target.position.set(0, 0, 0);
    group.add(spot);
    group.add(spot.target);
    spotLights.push(spot);
  }

  return { group, spotLights, bulbMaterials: [] };
}

/**
 * Builds 3) Coliseo Futurista: octagonal/circular dark titanium arena (R=48..58)
 * with angled structural exo-ribs, cantilevered seats, and glowing cyan halo truss.
 */
export function buildFuturisticColiseum(
  mats: ColiseumMaterials
): BuiltColiseum {
  const group = new THREE.Group();
  const spotLights: THREE.SpotLight[] = [];
  const dummy = new THREE.Object3D();

  const segments = 40;
  const rInner = 47.0;

  // Inner glowing perimeter curb
  const curbGeo = new THREE.TorusGeometry(rInner - 0.5, 0.22, 8, 64);
  const curbMesh = new THREE.Mesh(curbGeo, mats.neonCyanMat);
  curbMesh.rotation.x = Math.PI / 2;
  curbMesh.position.y = 0.22;
  group.add(curbMesh);

  // 4 stepped dark-titanium seating rings
  const tierCount = 4;
  const seatSegGeo = new THREE.BoxGeometry(8.2, 1.1, 2.2);
  const seatInst = new THREE.InstancedMesh(
    seatSegGeo,
    mats.titaniumMat,
    segments * tierCount
  );
  seatInst.castShadow = true;
  seatInst.receiveShadow = true;

  let idx = 0;
  for (let t = 0; t < tierCount; t++) {
    const rad = rInner + 1.4 + t * 2.25;
    const h = 1.0 + t * 1.1;
    for (let i = 0; i < segments; i++) {
      const ang = (i / segments) * Math.PI * 2;
      dummy.position.set(Math.cos(ang) * rad, h * 0.5, Math.sin(ang) * rad);
      dummy.rotation.set(0, -ang + Math.PI / 2, 0);
      dummy.scale.set(1 + t * 0.05, h, 1);
      dummy.updateMatrix();
      seatInst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  seatInst.computeBoundingSphere();
  group.add(seatInst);

  // 20 Angled Structural Exo-Ribs rising toward overhead halo
  const ribCount = 20;
  const ribGeo = new THREE.BoxGeometry(0.95, 22.0, 1.8);
  const ribInst = new THREE.InstancedMesh(ribGeo, mats.titaniumMat, ribCount);
  ribInst.castShadow = true;

  const ribStripGeo = new THREE.BoxGeometry(0.28, 20.5, 0.28);
  const ribStripInst = new THREE.InstancedMesh(
    ribStripGeo,
    mats.neonCyanMat,
    ribCount
  );

  for (let i = 0; i < ribCount; i++) {
    const ang = (i / ribCount) * Math.PI * 2;
    const rad = rInner + 10.0;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;

    dummy.position.set(x, 10.2, z);
    dummy.rotation.set(0, -ang + Math.PI / 2, 0);
    dummy.rotateX(0.24);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    ribInst.setMatrixAt(i, dummy.matrix);

    const innerX = Math.cos(ang) * (rad - 0.9);
    const innerZ = Math.sin(ang) * (rad - 0.9);
    dummy.position.set(innerX, 10.2, innerZ);
    dummy.updateMatrix();
    ribStripInst.setMatrixAt(i, dummy.matrix);
  }
  ribInst.computeBoundingSphere();
  ribStripInst.computeBoundingSphere();
  group.add(ribInst);
  group.add(ribStripInst);

  // Overhead glowing halo truss ring at y = 20.5m
  const haloFrame = new THREE.Mesh(
    new THREE.TorusGeometry(rInner + 7.2, 0.75, 12, 64),
    mats.titaniumMat
  );
  haloFrame.rotation.x = Math.PI / 2;
  haloFrame.position.y = 20.8;
  group.add(haloFrame);

  const haloLightRing = new THREE.Mesh(
    new THREE.TorusGeometry(rInner + 6.5, 0.26, 8, 64),
    mats.neonCyanMat
  );
  haloLightRing.rotation.x = Math.PI / 2;
  haloLightRing.position.y = 20.2;
  group.add(haloLightRing);

  const quadAngles = [
    Math.PI * 0.25,
    Math.PI * 0.75,
    Math.PI * 1.25,
    Math.PI * 1.75,
  ];
  for (const ang of quadAngles) {
    const r = rInner + 5.0;
    const spot = new THREE.SpotLight(
      0xbae6fd,
      0,
      175,
      Math.PI / 2.7,
      0.55,
      1.0
    );
    spot.position.set(Math.cos(ang) * r, 20.0, Math.sin(ang) * r);
    spot.target.position.set(0, 0, 0);
    group.add(spot);
    group.add(spot.target);
    spotLights.push(spot);
  }

  return { group, spotLights, bulbMaterials: [mats.neonCyanMat] };
}

/**
 * Builds 4) Anfiteatro Abierto: open-air radial stone tiers (R=46..56, low profile)
 * with clear 360-degree horizon visibility for sky & dream observation.
 */
export function buildOpenAmphitheater(mats: ColiseumMaterials): BuiltColiseum {
  const group = new THREE.Group();
  const spotLights: THREE.SpotLight[] = [];
  const dummy = new THREE.Object3D();

  const segments = 48;
  const rInner = 46.0;
  const tierCount = 4;

  const stepGeo = new THREE.BoxGeometry(6.8, 0.72, 2.2);
  const stepInst = new THREE.InstancedMesh(
    stepGeo,
    mats.concreteMat,
    segments * tierCount
  );
  stepInst.castShadow = true;
  stepInst.receiveShadow = true;

  let idx = 0;
  for (let t = 0; t < tierCount; t++) {
    const r = rInner + 1.2 + t * 2.2;
    const h = (t + 1) * 0.72;
    for (let i = 0; i < segments; i++) {
      const ang = (i / segments) * Math.PI * 2;
      dummy.position.set(Math.cos(ang) * r, h / 2, Math.sin(ang) * r);
      dummy.rotation.set(0, -ang + Math.PI / 2, 0);
      dummy.scale.set(1 + t * 0.05, t + 1, 1);
      dummy.updateMatrix();
      stepInst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  stepInst.computeBoundingSphere();
  group.add(stepInst);

  // Perimeter stone parapet + warm bollard lights every 45 deg
  const bollardGeo = new THREE.CylinderGeometry(0.28, 0.34, 1.35, 10);
  const capGeo = new THREE.SphereGeometry(0.26, 10, 10);
  for (let b = 0; b < 8; b++) {
    const ang = (b / 8) * Math.PI * 2;
    const r = rInner - 0.8;
    const bx = Math.cos(ang) * r;
    const bz = Math.sin(ang) * r;
    const bollard = new THREE.Mesh(bollardGeo, mats.darkConcreteMat);
    bollard.position.set(bx, 0.675, bz);
    bollard.castShadow = true;
    group.add(bollard);

    const lamp = new THREE.Mesh(capGeo, mats.floodBulbMat);
    lamp.position.set(bx, 1.45, bz);
    group.add(lamp);
  }

  for (let b = 0; b < 4; b++) {
    const ang = (b / 4) * Math.PI * 2;
    const r = rInner + 8.5;
    const spot = new THREE.SpotLight(
      0xfef9c3,
      0,
      150,
      Math.PI / 2.5,
      0.65,
      1.0
    );
    spot.position.set(Math.cos(ang) * r, 8.5, Math.sin(ang) * r);
    spot.target.position.set(0, 0, 0);
    group.add(spot);
    group.add(spot.target);
    spotLights.push(spot);
  }

  return { group, spotLights, bulbMaterials: [] };
}

/**
 * Builds a complete 3D regulation goal frame (left/right posts, crossbar,
 * rear ground stanchions, and semi-transparent net).
 */
export function buildGoalFrame(
  postMat: THREE.Material,
  netMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const goalW = 7.32;
  const goalH = 2.44;
  const goalD = 2.0;

  const postGeo = new THREE.CylinderGeometry(0.06, 0.06, goalH, 12);
  const leftPost = new THREE.Mesh(postGeo, postMat);
  leftPost.position.set(-goalW / 2, goalH / 2, 0);
  leftPost.castShadow = true;
  group.add(leftPost);

  const rightPost = new THREE.Mesh(postGeo, postMat);
  rightPost.position.set(goalW / 2, goalH / 2, 0);
  rightPost.castShadow = true;
  group.add(rightPost);

  const crossbar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, goalW + 0.12, 12),
    postMat
  );
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, goalH, 0);
  crossbar.castShadow = true;
  group.add(crossbar);

  const rearBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, goalW, 10),
    postMat
  );
  rearBar.rotation.z = Math.PI / 2;
  rearBar.position.set(0, 0.04, -goalD);
  group.add(rearBar);

  const sideGroundGeo = new THREE.CylinderGeometry(0.04, 0.04, goalD, 8);
  const leftGround = new THREE.Mesh(sideGroundGeo, postMat);
  leftGround.rotation.x = Math.PI / 2;
  leftGround.position.set(-goalW / 2, 0.04, -goalD / 2);
  group.add(leftGround);

  const rightGround = new THREE.Mesh(sideGroundGeo, postMat);
  rightGround.rotation.x = Math.PI / 2;
  rightGround.position.set(goalW / 2, 0.04, -goalD / 2);
  group.add(rightGround);

  const backNet = new THREE.Mesh(
    new THREE.PlaneGeometry(goalW, goalH),
    netMat
  );
  backNet.position.set(0, goalH / 2, -goalD);
  group.add(backNet);

  const topNet = new THREE.Mesh(
    new THREE.PlaneGeometry(goalW, goalD),
    netMat
  );
  topNet.rotation.x = Math.PI / 2;
  topNet.position.set(0, goalH, -goalD / 2);
  group.add(topNet);

  const sideNetGeo = new THREE.PlaneGeometry(goalD, goalH);
  const leftNet = new THREE.Mesh(sideNetGeo, netMat);
  leftNet.rotation.y = Math.PI / 2;
  leftNet.position.set(-goalW / 2, goalH / 2, -goalD / 2);
  group.add(leftNet);

  const rightNet = new THREE.Mesh(sideNetGeo, netMat);
  rightNet.rotation.y = -Math.PI / 2;
  rightNet.position.set(goalW / 2, goalH / 2, -goalD / 2);
  group.add(rightNet);

  return group;
}

export const WALL_MODULE_LENGTH = 5.0;
export const WALL_HALF_THICKNESS = 0.28;
export const WALL_TOTAL_HEIGHT = 3.29;
export const ROOF_WIDTH = 6.0;
export const ROOF_DEPTH = 4.6;

export interface PlaceableBuildOptions {
  roofPillars?: boolean;
  isPreview?: boolean;
  isSnapped?: boolean;
}

let cachedAshlarCanvas: HTMLCanvasElement | null = null;
let cachedCobbleCanvas: HTMLCanvasElement | null = null;
let cachedWoodCanvas: HTMLCanvasElement | null = null;

function getAshlarCanvas(): HTMLCanvasElement {
  if (cachedAshlarCanvas) return cachedAshlarCanvas;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d1d5db';
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  const cols = 4;
  const colW = size / cols;
  for (let r = 0; r < rows; r += 1) {
    const offset = r % 2 === 1 ? colW * 0.5 : 0;
    for (let col = -1; col <= cols; col += 1) {
      const bx = col * colW + offset;
      const by = r * rowH;
      const shade = 194 + ((r * 19 + col * 31) % 34);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 9})`;
      ctx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);
      // Top bevel highlight
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(bx + 2, by + 2, colW - 4, 3);
      // Bottom shadow & mortar seam
      ctx.fillStyle = 'rgba(15,23,42,0.34)';
      ctx.fillRect(bx + 2, by + rowH - 4, colW - 4, 2);
    }
    ctx.fillStyle = 'rgba(15,23,42,0.45)';
    ctx.fillRect(0, r * rowH, size, 2);
  }
  cachedAshlarCanvas = c;
  return c;
}

function getCobbleCanvas(): HTMLCanvasElement {
  if (cachedCobbleCanvas) return cachedCobbleCanvas;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, size, size);

  const step = 32;
  for (let y = 0; y < size; y += step) {
    const shift = (y / step) % 2 === 1 ? step * 0.5 : 0;
    for (let x = -step; x < size + step; x += step) {
      const px = x + shift;
      const v = 138 + (((x * 13 + y * 29) & 31) >>> 0);
      ctx.fillStyle = `rgb(${v}, ${v + 6}, ${v + 14})`;
      ctx.fillRect(px + 2, y + 2, step - 4, step - 4);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(px + 2, y + 2, step - 4, 2);
    }
  }
  cachedCobbleCanvas = c;
  return c;
}

function getWoodCanvas(): HTMLCanvasElement {
  if (cachedWoodCanvas) return cachedWoodCanvas;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9a6539';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#a46c3f' : '#8c5a32';
    ctx.fillRect(0, y + 1, size, 30);
    ctx.fillStyle = 'rgba(30,15,5,0.28)';
    ctx.fillRect(0, y, size, 2);
    for (let g = 0; g < 6; g += 1) {
      ctx.fillStyle = 'rgba(60,28,10,0.16)';
      ctx.fillRect(0, y + 5 + g * 4, size, 1);
    }
  }
  cachedWoodCanvas = c;
  return c;
}

function makeCanvasTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

let cachedTravertineCanvas: HTMLCanvasElement | null = null;
let cachedTerracottaCanvas: HTMLCanvasElement | null = null;
let cachedTitaniumCanvas: HTMLCanvasElement | null = null;
const cachedArenaFloorCanvases = new Map<string, HTMLCanvasElement>();

function getTravertineCanvas(): HTMLCanvasElement {
  if (cachedTravertineCanvas) return cachedTravertineCanvas;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d7c6a9';
  ctx.fillRect(0, 0, size, size);
  const rows = 8;
  const rh = size / rows;
  const cols = 4;
  const cw = size / cols;
  for (let r = 0; r < rows; r += 1) {
    const shift = r % 2 === 1 ? cw * 0.5 : 0;
    for (let col = -1; col <= cols; col += 1) {
      const bx = col * cw + shift;
      const by = r * rh;
      const tone = ((r * 17 + col * 29) & 15) - 7;
      ctx.fillStyle = `rgb(${214 + tone}, ${196 + tone}, ${166 + tone})`;
      ctx.fillRect(bx + 1, by + 1, cw - 2, rh - 2);
      ctx.fillStyle = 'rgba(255,248,230,0.22)';
      ctx.fillRect(bx + 2, by + 2, cw - 4, 2);
      ctx.fillStyle = 'rgba(92,69,43,0.24)';
      ctx.fillRect(bx + 1, by + rh - 3, cw - 2, 2);
    }
    ctx.fillStyle = 'rgba(84,60,36,0.28)';
    ctx.fillRect(0, r * rh, size, 1.5);
  }
  // Subtle mineral veins
  ctx.strokeStyle = 'rgba(130, 102, 70, 0.14)';
  ctx.lineWidth = 1.5;
  for (let v = 0; v < 14; v += 1) {
    ctx.beginPath();
    ctx.moveTo(0, (v * 19) % size);
    ctx.bezierCurveTo(size * 0.35, ((v * 29 + 15) % size), size * 0.65, ((v * 13 + 40) % size), size, ((v * 23) % size));
    ctx.stroke();
  }
  cachedTravertineCanvas = c;
  return c;
}

function getTerracottaCanvas(): HTMLCanvasElement {
  if (cachedTerracottaCanvas) return cachedTerracottaCanvas;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9a4a35';
  ctx.fillRect(0, 0, size, size);
  const rows = 10;
  const rh = size / rows;
  const cols = 4;
  const cw = size / cols;
  for (let r = 0; r < rows; r += 1) {
    const shift = r % 2 === 1 ? cw * 0.5 : 0;
    for (let col = -1; col <= cols; col += 1) {
      const bx = col * cw + shift;
      const by = r * rh;
      const t = ((r * 23 + col * 13) & 15) - 8;
      ctx.fillStyle = `rgb(${156 + t}, ${76 + Math.floor(t * 0.6)}, ${54 + Math.floor(t * 0.5)})`;
      ctx.fillRect(bx + 1, by + 1, cw - 2, rh - 2);
      ctx.fillStyle = 'rgba(255,214,186,0.12)';
      ctx.fillRect(bx + 1, by + 1, cw - 2, 2);
    }
    ctx.fillStyle = 'rgba(42,16,10,0.3)';
    ctx.fillRect(0, r * rh, size, 1.5);
  }
  cachedTerracottaCanvas = c;
  return c;
}

function getTitaniumPanelCanvas(): HTMLCanvasElement {
  if (cachedTitaniumCanvas) return cachedTitaniumCanvas;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1b2638';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 64) {
    for (let x = 0; x < size; x += 64) {
      const shade = 27 + (((x * 7 + y * 13) & 7) >>> 0);
      ctx.fillStyle = `rgb(${shade}, ${shade + 11}, ${shade + 28})`;
      ctx.fillRect(x + 2, y + 2, 60, 60);
      ctx.fillStyle = 'rgba(148,197,255,0.09)';
      ctx.fillRect(x + 2, y + 2, 60, 1.5);
      ctx.fillStyle = 'rgba(2,6,23,0.45)';
      ctx.fillRect(x + 2, y + 60, 60, 2);
      ctx.fillRect(x + 60, y + 2, 2, 60);
    }
  }
  // Subtle brushed horizontal grain
  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, y, size, 1);
  }
  cachedTitaniumCanvas = c;
  return c;
}

function getArenaSurfaceCanvas(
  style: 'moderno' | 'romano' | 'futurista' | 'anfiteatro' | 'supremo',
  accentCss: string
): HTMLCanvasElement {
  const key = `${style}:${accentCss}`;
  const cached = cachedArenaFloorCanvases.get(key);
  if (cached) return cached;
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  if (style === 'romano') {
    ctx.fillStyle = '#9c7340';
    ctx.fillRect(0, 0, size, size);
    const rg = ctx.createRadialGradient(cx, cy, 18, cx, cy, size * 0.5);
    rg.addColorStop(0, '#c79b5c');
    rg.addColorStop(0.65, '#9c7340');
    rg.addColorStop(1, '#6f4e28');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(254,243,199,0.22)';
    for (let r = 38; r < 240; r += 26) {
      ctx.lineWidth = r % 52 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 1600; i += 1) {
      const rx = (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1;
      const ry = (((Math.sin(i * 78.233) * 19134.1234) % 1) + 1) % 1;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(254,240,138,0.12)' : 'rgba(67,20,7,0.14)';
      ctx.fillRect(rx * size, ry * size, 2, 2);
    }
  } else if (style === 'moderno') {
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, size, size);
    const stripes = 12;
    const sw = size / stripes;
    for (let s = 0; s < stripes; s += 1) {
      if (s % 2 === 0) {
        ctx.fillStyle = '#166534';
        ctx.fillRect(s * sw, 0, sw, size);
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.62)';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, size - 48, size - 48);
    ctx.beginPath();
    ctx.moveTo(cx, 24);
    ctx.lineTo(cx, size - 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 86, 0, Math.PI * 2);
    ctx.stroke();
  } else if (style === 'anfiteatro') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, size, size);
    const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.5);
    rg.addColorStop(0, '#78716c');
    rg.addColorStop(0.7, '#57534e');
    rg.addColorStop(1, '#334155');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(248,250,252,0.16)';
    ctx.lineWidth = 2;
    for (let r = 40; r <= 240; r += 40) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let a = 0; a < 12; a += 1) {
      const ang = (a / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 40, cy + Math.sin(ang) * 40);
      ctx.lineTo(cx + Math.cos(ang) * 245, cy + Math.sin(ang) * 245);
      ctx.stroke();
    }
  } else {
    // futurista / supremo obsidian geometric arena floor
    ctx.fillStyle = style === 'supremo' ? '#130b1c' : '#0b1424';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.lineWidth = 1.5;
    for (let p = 0; p <= size; p += 32) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
    ctx.strokeStyle = accentCss;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 180, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.stroke();
    for (let a = 0; a < 8; a += 1) {
      const ang = (a / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 46, cy + Math.sin(ang) * 46);
      ctx.lineTo(cx + Math.cos(ang) * 240, cy + Math.sin(ang) * 240);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Central carved compass crest
  ctx.strokeStyle = accentCss;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  cachedArenaFloorCanvases.set(key, c);
  return c;
}

/**
 * Builds an interactive 3D construction or urban tool object grounded flush at y = 0.
 * Walls are built to an exact 5.0m module length along local X for seamless joining.
 * Roofs support either ground-grounded pillars (y=0) or elevated wall-top slabs (y>0).
 */
export function buildPlaceableObject(
  kind: ToolObjectKind,
  options: PlaceableBuildOptions = {}
): THREE.Group {
  const { roofPillars = true, isPreview = false, isSnapped = false } = options;
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    map: makeCanvasTex(getAshlarCanvas(), 2, 2),
    roughness: 0.78,
    metalness: 0.1,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    map: makeCanvasTex(getAshlarCanvas(), 2, 1),
    roughness: 0.82,
    metalness: 0.16,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.28,
    metalness: 0.85,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xb47846,
    map: makeCanvasTex(getWoodCanvas(), 2, 2),
    roughness: 0.68,
    metalness: 0.06,
  });

  if (kind === 'muro') {
    // Reinforced architectural wall exact 5.0m x 3.29m x 0.56m module for flush joining
    const footing = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.32, 0.88),
      darkStoneMat
    );
    footing.position.y = 0.16;
    footing.castShadow = true;
    footing.receiveShadow = true;
    group.add(footing);

    const wallBody = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 2.75, 0.56),
      stoneMat
    );
    wallBody.position.y = 0.32 + 1.375;
    wallBody.castShadow = true;
    wallBody.receiveShadow = true;
    group.add(wallBody);

    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.22, 0.74),
      darkStoneMat
    );
    coping.position.y = 3.07 + 0.11;
    coping.castShadow = true;
    group.add(coping);

    // End & center pilasters flush at +-2.34m (outer edges meet at exactly +-2.50m)
    const pilasterGeo = new THREE.BoxGeometry(0.32, 2.85, 0.68);
    for (const px of [-2.34, 0, 2.34]) {
      const pilaster = new THREE.Mesh(pilasterGeo, darkStoneMat);
      pilaster.position.set(px, 0.32 + 1.425, 0);
      pilaster.castShadow = true;
      pilaster.receiveShadow = true;
      group.add(pilaster);
    }
  } else if (kind === 'puerta') {
    // Monumental doorway with jambs, lintel, threshold & double door panels
    const threshold = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.14, 0.9),
      darkStoneMat
    );
    threshold.position.y = 0.07;
    threshold.receiveShadow = true;
    group.add(threshold);

    const jambGeo = new THREE.BoxGeometry(0.55, 3.15, 0.72);
    const leftJamb = new THREE.Mesh(jambGeo, stoneMat);
    leftJamb.position.set(-1.55, 0.14 + 1.575, 0);
    leftJamb.castShadow = true;
    leftJamb.receiveShadow = true;
    group.add(leftJamb);

    const rightJamb = new THREE.Mesh(jambGeo, stoneMat);
    rightJamb.position.set(1.55, 0.14 + 1.575, 0);
    rightJamb.castShadow = true;
    rightJamb.receiveShadow = true;
    group.add(rightJamb);

    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.52, 0.88),
      darkStoneMat
    );
    lintel.position.set(0, 3.29 + 0.26, 0);
    lintel.castShadow = true;
    group.add(lintel);

    const leafGeo = new THREE.BoxGeometry(1.22, 3.05, 0.12);
    const handleGeo = new THREE.SphereGeometry(0.08, 10, 10);

    // Wide-open pivoted double door leaves inviting walking straight through the doorway
    const leftHinge = new THREE.Group();
    leftHinge.position.set(-1.26, 0.14 + 1.525, 0.12);
    leftHinge.rotation.y = 1.12;
    const leftLeaf = new THREE.Mesh(leafGeo, woodMat);
    leftLeaf.position.set(0.61, 0, 0);
    leftLeaf.castShadow = true;
    leftHinge.add(leftLeaf);
    const lHandle = new THREE.Mesh(handleGeo, steelMat);
    lHandle.position.set(1.06, -0.1, 0.09);
    leftHinge.add(lHandle);
    group.add(leftHinge);

    const rightHinge = new THREE.Group();
    rightHinge.position.set(1.26, 0.14 + 1.525, 0.12);
    rightHinge.rotation.y = -1.12;
    const rightLeaf = new THREE.Mesh(leafGeo, woodMat);
    rightLeaf.position.set(-0.61, 0, 0);
    rightLeaf.castShadow = true;
    rightHinge.add(rightLeaf);
    const rHandle = new THREE.Mesh(handleGeo, steelMat);
    rHandle.position.set(-1.06, -0.1, 0.09);
    rightHinge.add(rHandle);
    group.add(rightHinge);
  } else if (kind === 'techo') {
    // Structural stadium roof (6.0m x 4.6m).
    // When roofPillars is true, pillars ground at y=0 and support deck at y=3.29m.
    // When roofPillars is false (wall-top / elevated), deck starts flush at local y=0.
    const deckBaseY = roofPillars ? WALL_TOTAL_HEIGHT : 0;

    if (roofPillars) {
      const postH = WALL_TOTAL_HEIGHT - 0.22;
      const postGeo = new THREE.CylinderGeometry(0.15, 0.19, postH, 12);
      const baseGeo = new THREE.BoxGeometry(0.56, 0.22, 0.56);
      const corners: [number, number][] = [
        [-2.65, -1.95],
        [2.65, -1.95],
        [-2.65, 1.95],
        [2.65, 1.95],
      ];
      for (const [cx, cz] of corners) {
        const foot = new THREE.Mesh(baseGeo, darkStoneMat);
        foot.position.set(cx, 0.11, cz);
        foot.castShadow = true;
        group.add(foot);

        const post = new THREE.Mesh(postGeo, steelMat);
        post.position.set(cx, 0.22 + postH / 2, cz);
        post.castShadow = true;
        group.add(post);
      }
    }

    const roofFrame = new THREE.Mesh(
      new THREE.BoxGeometry(ROOF_WIDTH, 0.24, ROOF_DEPTH),
      darkStoneMat
    );
    roofFrame.position.y = deckBaseY + 0.12;
    roofFrame.castShadow = true;
    roofFrame.receiveShadow = true;
    group.add(roofFrame);

    // Structural underside purlins
    const purlinGeo = new THREE.BoxGeometry(ROOF_WIDTH - 0.2, 0.12, 0.18);
    for (const pz of [-1.4, 0, 1.4]) {
      const purlin = new THREE.Mesh(purlinGeo, steelMat);
      purlin.position.set(0, deckBaseY + 0.04, pz);
      group.add(purlin);
    }

    const roofPitch = new THREE.Mesh(
      new THREE.ConeGeometry(4.0, 0.95, 4),
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.45,
        metalness: 0.35,
      })
    );
    roofPitch.rotation.y = Math.PI / 4;
    roofPitch.scale.set(1.06, 1, 0.81);
    roofPitch.position.y = deckBaseY + 0.24 + 0.475;
    roofPitch.castShadow = true;
    group.add(roofPitch);
  } else if (kind === 'escudo') {
    // Heavy tactical/heraldic tower shield mounted on a steel stand
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.78, 0.28, 20),
      darkStoneMat
    );
    plinth.position.y = 0.14;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);

    const strut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 1.15, 10),
      steelMat
    );
    strut.position.set(0, 0.28 + 0.575, -0.18);
    strut.rotation.x = 0.15;
    group.add(strut);

    const shieldRim = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 1.85, 0.14),
      steelMat
    );
    shieldRim.position.set(0, 1.25, 0.05);
    shieldRim.castShadow = true;
    group.add(shieldRim);

    const shieldCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 1.62, 0.18),
      new THREE.MeshStandardMaterial({
        color: 0x0369a1,
        roughness: 0.32,
        metalness: 0.58,
      })
    );
    shieldCore.position.set(0, 1.25, 0.06);
    shieldCore.castShadow = true;
    group.add(shieldCore);

    const boss = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.25,
        metalness: 0.85,
      })
    );
    boss.scale.set(1, 1, 0.55);
    boss.position.set(0, 1.28, 0.16);
    group.add(boss);
  } else if (kind === 'arma') {
    // Tactical & ceremonial weapon rack with crossed lances & energy carbine
    const standBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.22, 0.72),
      darkStoneMat
    );
    standBase.position.y = 0.11;
    standBase.castShadow = true;
    standBase.receiveShadow = true;
    group.add(standBase);

    const rackFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 1.45, 0.12),
      steelMat
    );
    rackFrame.position.set(0, 0.22 + 0.725, -0.12);
    rackFrame.castShadow = true;
    group.add(rackFrame);

    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: new THREE.Color(0x06b6d4),
      emissiveIntensity: 1.2,
      roughness: 0.2,
      metalness: 0.85,
    });

    for (const dir of [-1, 1]) {
      const lance = new THREE.Group();
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.04, 2.35, 10),
        steelMat
      );
      lance.add(shaft);

      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.45, 6),
        bladeMat
      );
      tip.position.y = 1.35;
      lance.add(tip);

      lance.position.set(0, 1.22, 0.04);
      lance.rotation.z = dir * 0.44;
      group.add(lance);
    }

    const rifleBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.18, 0.12),
      darkStoneMat
    );
    rifleBody.position.set(0, 0.92, 0.12);
    rifleBody.castShadow = true;
    group.add(rifleBody);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.7, 10),
      steelMat
    );
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0.68, 0.95, 0.12);
    group.add(barrel);
  } else if (kind === 'pasaje') {
    // Covered pedestrian arcade passage segment (3.6m wide x 5.2m long)
    const walkway = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.12, 5.2),
      stoneMat
    );
    walkway.position.y = 0.06;
    walkway.receiveShadow = true;
    group.add(walkway);

    const colGeo = new THREE.CylinderGeometry(0.16, 0.18, 3.1, 12);
    for (const cx of [-1.55, 1.55]) {
      for (const cz of [-2.1, 0, 2.1]) {
        const col = new THREE.Mesh(colGeo, steelMat);
        col.position.set(cx, 0.12 + 1.55, cz);
        col.castShadow = true;
        group.add(col);
      }
    }

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(3.9, 0.24, 5.4),
      darkStoneMat
    );
    canopy.position.y = 3.34;
    canopy.castShadow = true;
    group.add(canopy);

    const lightStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.08, 4.8),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: new THREE.Color(0xf59e0b),
        emissiveIntensity: 1.4,
      })
    );
    lightStrip.position.y = 3.18;
    group.add(lightStrip);
  } else if (kind === 'carretera') {
    // Calzada vial empedrada con bordillos de piedra, franja guía dorada y arco de peaje con faroles
    const asphalt = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 0.14, 10.2),
      new THREE.MeshStandardMaterial({
        color: 0x475569,
        map: makeCanvasTex(getCobbleCanvas(), 2, 4),
        roughness: 0.84,
        metalness: 0.08,
      })
    );
    asphalt.position.y = 0.07;
    asphalt.receiveShadow = true;
    group.add(asphalt);

    const curbGeo = new THREE.BoxGeometry(0.42, 0.28, 10.2);
    for (const cx of [-3.05, 3.05]) {
      const curb = new THREE.Mesh(curbGeo, stoneMat);
      curb.position.set(cx, 0.14, 0);
      curb.castShadow = true;
      curb.receiveShadow = true;
      group.add(curb);
    }

    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xa16207,
      emissiveIntensity: 0.55,
      roughness: 0.45,
    });
    const dashGeo = new THREE.BoxGeometry(0.24, 0.04, 1.5);
    for (const sz of [-3.4, -1.1, 1.1, 3.4]) {
      const dash = new THREE.Mesh(dashGeo, stripeMat);
      dash.position.set(0, 0.16, sz);
      group.add(dash);
    }

    const tollPillarMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      map: makeCanvasTex(getAshlarCanvas(), 1, 2),
      roughness: 0.45,
      metalness: 0.18,
    });
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.45,
    });
    for (const px of [-2.95, 2.95]) {
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.55, 0.9),
        darkStoneMat
      );
      plinth.position.set(px, 0.275, 0);
      plinth.castShadow = true;
      group.add(plinth);

      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.32, 3.45, 12),
        tollPillarMat
      );
      pillar.position.set(px, 2.25, 0);
      pillar.castShadow = true;
      group.add(pillar);

      const lantern = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.26, 0),
        lanternMat
      );
      lantern.position.set(px, 4.35, 0);
      group.add(lantern);
    }
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.5, 0.78),
      darkStoneMat
    );
    lintel.position.set(0, 4.02, 0);
    lintel.castShadow = true;
    group.add(lintel);

    const lintelTrim = new THREE.Mesh(
      new THREE.BoxGeometry(6.95, 0.12, 0.84),
      stripeMat
    );
    lintelTrim.position.set(0, 4.28, 0);
    group.add(lintelTrim);

    const tollCrest = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.48, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.95,
        metalness: 0.6,
        roughness: 0.25,
      })
    );
    tollCrest.position.set(0, 4.82, 0);
    group.add(tollCrest);
  } else if (kind === 'equipo-mejoras-armas') {
    // Equipo y Mejoras de Armas: reinforced foundry, perimeter stone curb, glowing furnace, anvil & weapon pedestals
    const basePlinth = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 0.36, 6.0),
      darkStoneMat
    );
    basePlinth.position.y = 0.18;
    basePlinth.receiveShadow = true;
    basePlinth.castShadow = true;
    group.add(basePlinth);

    const upperFloor = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.14, 5.4),
      stoneMat
    );
    upperFloor.position.y = 0.43;
    upperFloor.receiveShadow = true;
    group.add(upperFloor);

    // Side parapet low walls for fortified armory silhouette
    for (const sx of [-3.05, 3.05]) {
      const sideWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 1.15, 4.9),
        stoneMat
      );
      sideWall.position.set(sx, 0.5 + 0.575, 0);
      sideWall.castShadow = true;
      group.add(sideWall);
    }

    const hearthBack = new THREE.Mesh(
      new THREE.BoxGeometry(2.75, 4.0, 1.6),
      stoneMat
    );
    hearthBack.position.set(-1.65, 0.5 + 2.0, -1.55);
    hearthBack.castShadow = true;
    hearthBack.receiveShadow = true;
    group.add(hearthBack);

    const chimney = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.62, 2.5, 8),
      darkStoneMat
    );
    chimney.position.set(-1.65, 5.25, -1.55);
    chimney.castShadow = true;
    group.add(chimney);

    const chimneyRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.64, 0.24, 8),
      new THREE.MeshStandardMaterial({
        color: 0xfb7185,
        emissive: new THREE.Color(0xe11d48),
        emissiveIntensity: 1.1,
      })
    );
    chimneyRing.position.set(-1.65, 6.45, -1.55);
    group.add(chimneyRing);

    const emberGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.72, 0.85),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: new THREE.Color(0xea580c),
        emissiveIntensity: 1.95,
        roughness: 0.32,
      })
    );
    emberGlow.position.set(-1.65, 1.0, -0.75);
    group.add(emberGlow);

    const anvilBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.48, 0.68, 10),
      woodMat
    );
    anvilBase.position.set(0.35, 0.5 + 0.34, 0.35);
    anvilBase.castShadow = true;
    group.add(anvilBase);

    const anvilTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 0.36, 0.48),
      steelMat
    );
    anvilTop.position.set(0.35, 0.5 + 0.85, 0.35);
    anvilTop.castShadow = true;
    group.add(anvilTop);

    const postGeo = new THREE.CylinderGeometry(0.14, 0.17, 3.45, 10);
    for (const [px, pz] of [
      [2.7, -2.2],
      [2.7, 2.2],
      [-2.7, 2.2],
    ] as const) {
      const post = new THREE.Mesh(postGeo, steelMat);
      post.position.set(px, 0.5 + 1.72, pz);
      post.castShadow = true;
      group.add(post);
    }

    const forgeRoof = new THREE.Mesh(
      new THREE.BoxGeometry(7.1, 0.32, 6.0),
      new THREE.MeshStandardMaterial({
        color: 0xbe123c,
        roughness: 0.52,
        metalness: 0.28,
      })
    );
    forgeRoof.position.set(0, 3.92, 0);
    forgeRoof.rotation.z = -0.06;
    forgeRoof.castShadow = true;
    group.add(forgeRoof);

    const roofFascia = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.14, 6.1),
      steelMat
    );
    roofFascia.position.set(0, 3.74, 0);
    roofFascia.rotation.z = -0.06;
    group.add(roofFascia);

    const rackPole = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.7, 0.18),
      steelMat
    );
    rackPole.position.set(1.85, 1.25, -1.75);
    group.add(rackPole);

    const upgradeCrest = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.56, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfb7185,
        emissive: new THREE.Color(0xe11d48),
        emissiveIntensity: 1.65,
      })
    );
    upgradeCrest.position.set(0, 4.9, 2.05);
    group.add(upgradeCrest);

    const crestHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.78, 0.06, 8, 24),
      steelMat
    );
    crestHalo.position.set(0, 4.9, 2.05);
    group.add(crestHalo);

    const weaponBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.12, 1.75, 10),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: new THREE.Color(0x0284c7),
        emissiveIntensity: 1.5,
      })
    );
    weaponBarrel.rotation.z = Math.PI / 2;
    weaponBarrel.position.set(1.85, 1.5, -1.56);
    group.add(weaponBarrel);
  } else if (kind === 'recoleccion-pura') {
    // Recolección Pura: Elevated eco-industrial sorting, twin storage silos (capacity bonus!), & crane hub
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.36, 6.2),
      darkStoneMat
    );
    deck.position.y = 0.18;
    deck.receiveShadow = true;
    deck.castShadow = true;
    group.add(deck);

    const innerPad = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.14, 5.6),
      stoneMat
    );
    innerPad.position.y = 0.43;
    innerPad.receiveShadow = true;
    group.add(innerPad);

    const trimStrip = new THREE.Mesh(
      new THREE.BoxGeometry(7.32, 0.1, 6.32),
      new THREE.MeshStandardMaterial({
        color: 0xa3e635,
        emissive: new THREE.Color(0x65a30d),
        emissiveIntensity: 1.25,
      })
    );
    trimStrip.position.y = 0.34;
    group.add(trimStrip);

    // Twin Resource Storage Silos (visually represent +45% storage cap expansion!)
    const siloMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.38,
      metalness: 0.68,
    });
    const siloCapMat = new THREE.MeshStandardMaterial({
      color: 0x4d7c0f,
      roughness: 0.48,
      metalness: 0.25,
    });
    const siloBandMat = new THREE.MeshStandardMaterial({
      color: 0xa3e635,
      emissive: new THREE.Color(0x65a30d),
      emissiveIntensity: 1.15,
    });
    for (const sx of [-2.45, -1.1]) {
      const silo = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.64, 2.95, 14),
        siloMat
      );
      silo.position.set(sx, 0.5 + 1.475, -1.55);
      silo.castShadow = true;
      group.add(silo);

      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.66, 0.72, 14),
        siloCapMat
      );
      cap.position.set(sx, 3.81, -1.55);
      cap.castShadow = true;
      group.add(cap);

      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.62, 0.14, 14),
        siloBandMat
      );
      band.position.set(sx, 2.35, -1.55);
      group.add(band);
    }

    const logMat = new THREE.MeshStandardMaterial({
      color: 0x92400e,
      map: makeCanvasTex(getWoodCanvas(), 1, 1),
      roughness: 0.8,
      metalness: 0.04,
    });
    const logGeo = new THREE.CylinderGeometry(0.19, 0.21, 2.25, 10);
    logGeo.rotateZ(Math.PI / 2);
    for (let li = 0; li < 4; li++) {
      const logMesh = new THREE.Mesh(logGeo, logMat);
      logMesh.position.set(-1.55, 0.68 + (li >= 2 ? 0.35 : 0), 1.1 + (li % 2) * 0.44);
      logMesh.castShadow = true;
      group.add(logMesh);
    }

    const basketMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.78,
    });
    const fruitMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      roughness: 0.5,
    });
    for (const [bx, bz] of [
      [1.4, 1.15],
      [2.25, 0.65],
    ] as const) {
      const basket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.36, 0.64, 12),
        basketMat
      );
      basket.position.set(bx, 0.5 + 0.32, bz);
      basket.castShadow = true;
      group.add(basket);

      const heap = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 10, 8),
        fruitMat
      );
      heap.scale.set(1, 0.58, 1);
      heap.position.set(bx, 0.5 + 0.66, bz);
      group.add(heap);
    }

    const postGeo = new THREE.CylinderGeometry(0.13, 0.16, 3.45, 10);
    for (const [px, pz] of [
      [-2.8, 2.15],
      [2.8, -2.15],
      [2.8, 2.15],
    ] as const) {
      const post = new THREE.Mesh(postGeo, woodMat);
      post.position.set(px, 0.5 + 1.72, pz);
      post.castShadow = true;
      group.add(post);
    }

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.28, 5.1),
      new THREE.MeshStandardMaterial({
        color: 0x4d7c0f,
        roughness: 0.52,
        metalness: 0.18,
      })
    );
    roof.position.set(0.35, 3.98, 0.2);
    roof.rotation.x = 0.08;
    roof.castShadow = true;
    group.add(roof);

    const craneArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 2.8),
      steelMat
    );
    craneArm.position.set(2.05, 4.25, 1.55);
    group.add(craneArm);

    const gatherOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.48, 0),
      new THREE.MeshStandardMaterial({
        color: 0xa3e635,
        emissive: new THREE.Color(0x65a30d),
        emissiveIntensity: 1.65,
        roughness: 0.22,
      })
    );
    gatherOrb.position.set(2.05, 3.6, 2.75);
    group.add(gatherOrb);
  } else if (kind === 'mercado') {
    // Mercado: Grand two-tier commercial pavilion with corner bollards, striped stalls, brass trim & vaulted emerald canopy
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, 0.34, 6.4),
      darkStoneMat
    );
    deck.position.y = 0.17;
    deck.receiveShadow = true;
    deck.castShadow = true;
    group.add(deck);

    const marbleStep = new THREE.Mesh(
      new THREE.BoxGeometry(6.7, 0.18, 5.7),
      stoneMat
    );
    marbleStep.position.y = 0.43;
    marbleStep.receiveShadow = true;
    group.add(marbleStep);

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.25,
      metalness: 0.85,
    });
    for (const [bx, bz] of [
      [-3.35, -2.85],
      [3.35, -2.85],
      [-3.35, 2.85],
      [3.35, 2.85],
    ] as const) {
      const bollard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.24, 0.85, 8),
        stoneMat
      );
      bollard.position.set(bx, 0.34 + 0.425, bz);
      bollard.castShadow = true;
      group.add(bollard);

      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 8, 8),
        brassMat
      );
      cap.position.set(bx, 1.24, bz);
      group.add(cap);
    }

    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 1.05, 1.05),
      woodMat
    );
    counter.position.set(0, 0.52 + 0.525, 1.45);
    counter.castShadow = true;
    group.add(counter);

    const sideStall = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.95, 3.2),
      woodMat
    );
    sideStall.position.set(-2.05, 0.52 + 0.475, -0.55);
    sideStall.castShadow = true;
    group.add(sideStall);

    const crateMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.65,
    });
    for (const [cx, cz] of [
      [-1.0, -1.15],
      [0.35, -1.25],
      [1.65, -0.95],
    ] as const) {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.8, 0.9),
        crateMat
      );
      crate.position.set(cx, 0.52 + 0.4, cz);
      crate.castShadow = true;
      group.add(crate);
    }

    const postGeo = new THREE.CylinderGeometry(0.13, 0.17, 3.65, 12);
    for (const [px, pz] of [
      [-3.0, -2.45],
      [3.0, -2.45],
      [-3.0, 2.45],
      [3.0, 2.45],
    ] as const) {
      const p = new THREE.Mesh(postGeo, steelMat);
      p.position.set(px, 0.52 + 1.825, pz);
      p.castShadow = true;
      group.add(p);
    }

    const fascia = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.22, 5.5),
      brassMat
    );
    fascia.position.set(0, 4.18, 0);
    fascia.castShadow = true;
    group.add(fascia);

    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(5.1, 1.75, 4),
      new THREE.MeshStandardMaterial({
        color: 0x059669,
        roughness: 0.48,
        metalness: 0.2,
      })
    );
    canopy.rotation.y = Math.PI / 4;
    canopy.scale.set(1.12, 1, 0.96);
    canopy.position.set(0, 5.1, 0);
    canopy.castShadow = true;
    group.add(canopy);

    const lantern = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.52, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: new THREE.Color(0xf59e0b),
        emissiveIntensity: 1.65,
      })
    );
    lantern.position.set(0, 6.25, 0);
    group.add(lantern);

    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.5, 0.18),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: new THREE.Color(0x10b981),
        emissiveIntensity: 1.5,
      })
    );
    banner.position.set(0, 3.82, 2.72);
    group.add(banner);
  } else {
    // Comercio: Stadium commercial kiosk / market stall
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.14, 2.8),
      darkStoneMat
    );
    deck.position.y = 0.07;
    deck.receiveShadow = true;
    group.add(deck);

    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.05, 0.72),
      woodMat
    );
    counter.position.set(0, 0.14 + 0.525, 0.72);
    counter.castShadow = true;
    counter.receiveShadow = true;
    group.add(counter);

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 2.75, 0.25),
      stoneMat
    );
    backWall.position.set(0, 0.14 + 1.375, -1.05);
    backWall.castShadow = true;
    group.add(backWall);

    const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.8, 10);
    for (const px of [-1.9, 1.9]) {
      const post = new THREE.Mesh(postGeo, steelMat);
      post.position.set(px, 0.14 + 1.4, 0.92);
      post.castShadow = true;
      group.add(post);
    }

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(4.45, 0.2, 2.6),
      new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        roughness: 0.6,
      })
    );
    awning.position.set(0, 2.95, 0.05);
    awning.rotation.x = 0.14;
    awning.castShadow = true;
    group.add(awning);

    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.42, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: new THREE.Color(0x06b6d4),
        emissiveIntensity: 1.5,
      })
    );
    signBoard.position.set(0, 3.28, 1.02);
    group.add(signBoard);
  }

  if (isPreview) {
    const previewColor = isSnapped ? 0x10b981 : 0x22d3ee;
    const previewMat = new THREE.MeshStandardMaterial({
      color: previewColor,
      emissive: new THREE.Color(previewColor),
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.2,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    });
    group.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
        mesh.material = previewMat;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });
  }

  return group;
}

function createBankPlaqueTexture(
  title: string,
  subtitle: string,
  accentCss: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#070d1d';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accentCss;
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, c.width - 10, c.height - 10);

  ctx.textAlign = 'center';
  ctx.fillStyle = accentCss;
  ctx.font = 'bold 34px monospace';
  ctx.fillText(title, c.width / 2, 54);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 20px monospace';
  ctx.fillText(subtitle, c.width / 2, 94);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Composite procedural 3D builders for Institutional Banking Structures
 * (Bancos Centrales, Estructuras de Bancos, y Sucursales Munddi, Paz y Fe).
 * These belong exclusively to the world/banking system and CANNOT be created by nodes or players.
 */
export function buildInstitutionalBankMesh(
  kind: InstitutionalBankKind
): THREE.Group {
  const spec = getInstitutionalBankSpec(kind);
  const group = new THREE.Group();

  const accentColor = new THREE.Color(spec.accentHex);
  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.62,
    metalness: 0.08,
  });
  const graniteMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.84,
    metalness: 0.12,
  });
  const brushedMetalMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.24,
    metalness: 0.86,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.34,
    metalness: 0.78,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 1.55,
    roughness: 0.22,
    metalness: 0.3,
  });

  const plaqueTex = createBankPlaqueTexture(
    spec.shortLabel.toUpperCase(),
    spec.tier === 'embajada-banco'
      ? 'MERCADO GLOBAL · RED ECONÓMICA'
      : `${spec.tierLabel} · NO CONSTRUIBLE`,
    spec.accentCss
  );
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: plaqueTex,
    roughness: 0.4,
    metalness: 0.15,
  });

  if (spec.tier === 'banco') {
    // 1. BANCO CENTRAL (Monumental Sovereign Citadel)
    const lowerPlinth = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 0.45, 8.8),
      graniteMat
    );
    lowerPlinth.position.y = 0.225;
    lowerPlinth.castShadow = true;
    lowerPlinth.receiveShadow = true;
    group.add(lowerPlinth);

    const upperPlinth = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.35, 7.6),
      marbleMat
    );
    upperPlinth.position.y = 0.625;
    upperPlinth.castShadow = true;
    upperPlinth.receiveShadow = true;
    group.add(upperPlinth);

    const hall = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 4.8, 4.6),
      graniteMat
    );
    hall.position.set(0, 0.8 + 2.4, -0.8);
    hall.castShadow = true;
    hall.receiveShadow = true;
    group.add(hall);

    const vaultDoor = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.28, 18),
      brushedMetalMat
    );
    vaultDoor.rotation.x = Math.PI / 2;
    vaultDoor.position.set(0, 2.35, 1.56);
    vaultDoor.castShadow = true;
    group.add(vaultDoor);

    const colGeo = new THREE.CylinderGeometry(0.32, 0.4, 4.6, 14);
    for (let ci = 0; ci < 6; ci++) {
      const cx = -3.6 + ci * 1.44;
      const col = new THREE.Mesh(colGeo, marbleMat);
      col.position.set(cx, 0.8 + 2.3, 2.85);
      col.castShadow = true;
      group.add(col);
    }

    const entablature = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.72, 6.2),
      darkMetalMat
    );
    entablature.position.set(0, 5.76, 0.55);
    entablature.castShadow = true;
    group.add(entablature);

    const trimStrip = new THREE.Mesh(
      new THREE.BoxGeometry(9.1, 0.18, 6.32),
      glowMat
    );
    trimStrip.position.set(0, 5.42, 0.55);
    group.add(trimStrip);

    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.95, 0.14),
      plaqueMat
    );
    plaque.position.set(0, 5.95, 3.68);
    group.add(plaque);

    if (spec.bankId === 'banco-munddi') {
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 3.2, 1.1, 8),
        darkMetalMat
      );
      ped.position.set(0, 6.65, 0.2);
      group.add(ped);

      const globe = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.15, 1),
        glowMat
      );
      globe.position.set(0, 8.45, 0.2);
      group.add(globe);

      const orbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.85, 0.11, 10, 32),
        brushedMetalMat
      );
      orbitRing.rotation.x = Math.PI / 3;
      orbitRing.rotation.y = Math.PI / 6;
      orbitRing.position.set(0, 8.45, 0.2);
      group.add(orbitRing);
    } else if (spec.bankId === 'banco-paz') {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(2.35, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        marbleMat
      );
      dome.position.set(0, 6.1, 0.2);
      dome.castShadow = true;
      group.add(dome);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(2.65, 0.14, 10, 32),
        glowMat
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, 6.25, 0.2);
      group.add(halo);

      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.35, 1.8, 10),
        glowMat
      );
      spire.position.set(0, 9.1, 0.2);
      group.add(spire);
    } else {
      const pyramid = new THREE.Mesh(
        new THREE.ConeGeometry(3.4, 2.2, 4),
        new THREE.MeshStandardMaterial({
          color: 0xd97706,
          roughness: 0.28,
          metalness: 0.78,
        })
      );
      pyramid.rotation.y = Math.PI / 4;
      pyramid.position.set(0, 7.2, 0.2);
      pyramid.castShadow = true;
      group.add(pyramid);

      const crest = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.95, 0),
        glowMat
      );
      crest.position.set(0, 9.25, 0.2);
      group.add(crest);
    }
  } else if (spec.tier === 'estructura-banco') {
    // 2. ESTRUCTURA DE BANCO (Specialized Financial Infrastructure)
    const basePad = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.8, 0.42, 8),
      graniteMat
    );
    basePad.position.y = 0.21;
    basePad.castShadow = true;
    basePad.receiveShadow = true;
    group.add(basePad);

    if (kind === 'estructura-boveda-munddi') {
      const vaultDrum = new THREE.Mesh(
        new THREE.CylinderGeometry(3.1, 3.3, 3.8, 8),
        darkMetalMat
      );
      vaultDrum.position.y = 0.42 + 1.9;
      vaultDrum.castShadow = true;
      group.add(vaultDrum);

      const steelBand = new THREE.Mesh(
        new THREE.CylinderGeometry(3.42, 3.42, 0.45, 8),
        brushedMetalMat
      );
      steelBand.position.y = 2.4;
      group.add(steelBand);

      const wheelRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.14, 10, 24),
        glowMat
      );
      wheelRing.position.set(0, 2.2, 3.25);
      group.add(wheelRing);

      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.28, 2.4, 8),
        glowMat
      );
      spire.position.y = 5.4;
      group.add(spire);
    } else if (kind === 'estructura-custodia-paz') {
      const keep = new THREE.Mesh(
        new THREE.CylinderGeometry(2.8, 3.2, 4.2, 8),
        marbleMat
      );
      keep.position.y = 0.42 + 2.1;
      keep.castShadow = true;
      group.add(keep);

      for (let bi = 0; bi < 4; bi++) {
        const ang = (bi * Math.PI) / 2 + Math.PI / 4;
        const buttress = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 3.4, 1.1),
          graniteMat
        );
        buttress.position.set(Math.cos(ang) * 3.15, 2.1, Math.sin(ang) * 3.15);
        buttress.rotation.y = -ang;
        buttress.castShadow = true;
        group.add(buttress);
      }

      const prism = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 2.1, 6),
        glowMat
      );
      prism.position.y = 5.65;
      group.add(prism);
    } else {
      const t1 = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 1.4, 5.6),
        graniteMat
      );
      t1.position.y = 0.42 + 0.7;
      t1.castShadow = true;
      group.add(t1);

      const t2 = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 1.6, 4.0),
        darkMetalMat
      );
      t2.position.y = 1.82 + 0.8;
      t2.castShadow = true;
      group.add(t2);

      const t3 = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 1.9, 2.4),
        brushedMetalMat
      );
      t3.position.y = 3.42 + 0.95;
      t3.castShadow = true;
      group.add(t3);

      const diamond = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.95, 0),
        glowMat
      );
      diamond.position.y = 6.35;
      group.add(diamond);
    }

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.85, 0.14),
      plaqueMat
    );
    sign.position.set(0, 3.85, 3.35);
    group.add(sign);
  } else if (spec.tier === 'embajada-banco') {
    // 3. EMBAJADA BANCARIA (Palacio Neoclásico con Columnata de Pilares, Frontón y Cúpula Diplomática)
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.26,
      metalness: 0.85,
    });

    const stepBottom = new THREE.Mesh(
      new THREE.BoxGeometry(11.4, 0.42, 9.6),
      graniteMat
    );
    stepBottom.position.y = 0.21;
    stepBottom.castShadow = true;
    stepBottom.receiveShadow = true;
    group.add(stepBottom);

    const stepTop = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 0.38, 8.2),
      marbleMat
    );
    stepTop.position.y = 0.61;
    stepTop.castShadow = true;
    stepTop.receiveShadow = true;
    group.add(stepTop);

    // Núcleo del santuario diplomático
    const sanctum = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 4.6, 4.8),
      graniteMat
    );
    sanctum.position.set(0, 0.8 + 2.3, -0.75);
    sanctum.castShadow = true;
    sanctum.receiveShadow = true;
    group.add(sanctum);

    // Portal de Red Económica luminoso en fachada
    const portalFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 3.1, 0.35),
      darkMetalMat
    );
    portalFrame.position.set(0, 2.35, 1.66);
    group.add(portalFrame);

    const portalCore = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 2.55, 0.16),
      glowMat
    );
    portalCore.position.set(0, 2.2, 1.78);
    group.add(portalCore);

    // 10 Pilares Clásicos de Mármol (6 pórtico frontal + 4 columnata lateral/trasera) con basa y capitel
    const colBaseGeo = new THREE.BoxGeometry(0.92, 0.36, 0.92);
    const colShaftGeo = new THREE.CylinderGeometry(0.31, 0.38, 4.35, 14);
    const colCapGeo = new THREE.CylinderGeometry(0.52, 0.34, 0.38, 12);

    const pillarCoords: [number, number][] = [
      // Pórtico frontal (6 pilares imponentes)
      [-4.2, 3.25],
      [-2.52, 3.25],
      [-0.84, 3.25],
      [0.84, 3.25],
      [2.52, 3.25],
      [4.2, 3.25],
      // Columnata lateral y trasera (4 pilares)
      [-4.2, 0.45],
      [4.2, 0.45],
      [-4.2, -3.2],
      [4.2, -3.2],
    ];
    for (const [px, pz] of pillarCoords) {
      const pBase = new THREE.Mesh(colBaseGeo, darkMetalMat);
      pBase.position.set(px, 0.98, pz);
      pBase.castShadow = true;
      group.add(pBase);

      const pShaft = new THREE.Mesh(colShaftGeo, marbleMat);
      pShaft.position.set(px, 0.8 + 0.36 + 2.175, pz);
      pShaft.castShadow = true;
      group.add(pShaft);

      const pCap = new THREE.Mesh(colCapGeo, goldTrimMat);
      pCap.position.set(px, 5.42, pz);
      pCap.castShadow = true;
      group.add(pCap);
    }

    // Arquitrabe superior y friso luminoso
    const architrave = new THREE.Mesh(
      new THREE.BoxGeometry(9.8, 0.65, 7.6),
      marbleMat
    );
    architrave.position.set(0, 5.92, 0.05);
    architrave.castShadow = true;
    group.add(architrave);

    const friezeBand = new THREE.Mesh(
      new THREE.BoxGeometry(9.94, 0.18, 7.72),
      glowMat
    );
    friezeBand.position.set(0, 5.62, 0.05);
    group.add(friezeBand);

    // Frontón triangular biselado clásico (ExtrudeGeometry) sobre el pórtico
    const pedShape = new THREE.Shape();
    pedShape.moveTo(-4.85, 0);
    pedShape.lineTo(4.85, 0);
    pedShape.lineTo(0, 1.85);
    pedShape.closePath();
    const pedGeo = new THREE.ExtrudeGeometry(pedShape, {
      depth: 1.15,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 2,
    });
    const pediment = new THREE.Mesh(pedGeo, marbleMat);
    pediment.position.set(0, 6.24, 2.75);
    pediment.castShadow = true;
    group.add(pediment);

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.95, 0.16),
      plaqueMat
    );
    sign.position.set(0, 6.08, 4.02);
    group.add(sign);

    // Emblema superior según banco (Munddi / Paz / Fe)
    if (spec.bankId === 'banco-munddi') {
      const cupola = new THREE.Mesh(
        new THREE.CylinderGeometry(2.15, 2.65, 1.25, 8),
        darkMetalMat
      );
      cupola.position.set(0, 6.86, -0.5);
      group.add(cupola);

      const globe = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.05, 1),
        glowMat
      );
      globe.position.set(0, 8.65, -0.5);
      group.add(globe);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.65, 0.11, 10, 28),
        goldTrimMat
      );
      ring.rotation.x = Math.PI / 3;
      ring.rotation.y = Math.PI / 5;
      ring.position.set(0, 8.65, -0.5);
      group.add(ring);
    } else if (spec.bankId === 'banco-paz') {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(2.25, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        marbleMat
      );
      dome.position.set(0, 6.22, -0.5);
      dome.castShadow = true;
      group.add(dome);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(2.45, 0.13, 10, 32),
        glowMat
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, 6.32, -0.5);
      group.add(halo);

      const finial = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.75, 0),
        glowMat
      );
      finial.position.set(0, 9.0, -0.5);
      group.add(finial);
    } else {
      const pyramid = new THREE.Mesh(
        new THREE.ConeGeometry(2.9, 2.3, 4),
        goldTrimMat
      );
      pyramid.rotation.y = Math.PI / 4;
      pyramid.position.set(0, 7.35, -0.5);
      pyramid.castShadow = true;
      group.add(pyramid);

      const jewel = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.85, 0),
        glowMat
      );
      jewel.position.set(0, 9.15, -0.5);
      group.add(jewel);
    }
  } else {
    // 4. SUCURSAL BANCARIA (Con columnata frontal de 4 pilares clásicos)
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.3, 5.4),
      graniteMat
    );
    deck.position.y = 0.15;
    deck.receiveShadow = true;
    deck.castShadow = true;
    group.add(deck);

    const pavilion = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 2.8, 3.0),
      marbleMat
    );
    pavilion.position.set(0, 0.3 + 1.4, -0.65);
    pavilion.castShadow = true;
    pavilion.receiveShadow = true;
    group.add(pavilion);

    const colGeo = new THREE.CylinderGeometry(0.22, 0.27, 2.85, 12);
    const capGeo = new THREE.BoxGeometry(0.62, 0.22, 0.62);
    for (const px of [-2.4, -0.82, 0.82, 2.4]) {
      const col = new THREE.Mesh(colGeo, marbleMat);
      col.position.set(px, 0.3 + 1.425, 2.05);
      col.castShadow = true;
      group.add(col);

      const cap = new THREE.Mesh(capGeo, brushedMetalMat);
      cap.position.set(px, 3.16, 2.05);
      group.add(cap);
    }

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.12,
      metalness: 0.88,
    });
    const tellerWindow = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.5, 0.12),
      glassMat
    );
    tellerWindow.position.set(0, 1.75, 0.88);
    group.add(tellerWindow);

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(6.1, 0.3, 4.9),
      darkMetalMat
    );
    canopy.position.set(0, 3.38, 0.25);
    canopy.castShadow = true;
    group.add(canopy);

    const neonBar = new THREE.Mesh(
      new THREE.BoxGeometry(6.16, 0.16, 0.22),
      glowMat
    );
    neonBar.position.set(0, 3.26, 2.66);
    group.add(neonBar);

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.78, 0.14),
      plaqueMat
    );
    sign.position.set(0, 3.92, 2.55);
    group.add(sign);

    const pylon = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 3.2, 0.55),
      darkMetalMat
    );
    pylon.position.set(2.85, 0.3 + 1.6, 2.05);
    pylon.castShadow = true;
    group.add(pylon);

    const totemCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      glowMat
    );
    totemCrystal.position.set(2.85, 4.1, 2.05);
    group.add(totemCrystal);
  }

  return group;
}

/**
 * Builds a ground-level 3D precision placement target reticle (ring + arrow)
 * indicating the exact (X, Z) coordinate and facing angle where an object will be placed.
 */
export function buildPlacementMarker(): THREE.Group {
  const group = new THREE.Group();

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });

  const ring = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.25, 36), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(ring);

  const innerDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.18, 20),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
  );
  innerDot.rotation.x = -Math.PI / 2;
  innerDot.position.y = 0.045;
  group.add(innerDot);

  // Forward facing direction arrow (+Z local)
  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.72, 12),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b })
  );
  arrow.rotation.x = Math.PI / 2;
  arrow.position.set(0, 0.08, 1.45);
  group.add(arrow);

  return group;
}

// ============================================================================
// AUTONOMOUS CHARACTER NODES (MASCULINO & FEMENINO) WITH INDEPENDENT PERSONALITIES
// ============================================================================

export type CharacterGender = 'masculino' | 'femenino';
export type CharacterPersonalityKey =
  | 'arquitecto'
  | 'explorador'
  | 'sociable'
  | 'estratega';
export type CharacterAction =
  | 'caminando'
  | 'construyendo'
  | 'conversando'
  | 'explorando'
  | 'recolectando';

export interface CharacterPersonality {
  key: CharacterPersonalityKey;
  label: string;
  description: string;
  walkSpeedMul: number;
  buildBias: number;
  socialBias: number;
  exploreBias: number;
  preferredKindWeights: {
    muro: number;
    puerta: number;
    techo: number;
  };
  accentHex: number;
  accentCss: string;
}

export const PERSONALITY_CATALOG: {
  key: CharacterPersonalityKey;
  maleLabel: string;
  femaleLabel: string;
  description: string;
  walkSpeedMul: number;
  buildBias: number;
  socialBias: number;
  exploreBias: number;
  preferredKindWeights: { muro: number; puerta: number; techo: number };
  accentHex: number;
  accentCss: string;
}[] = [
  {
    key: 'arquitecto',
    maleLabel: 'Arquitecto',
    femaleLabel: 'Arquitecta',
    description: 'Prioriza levantar muros unidos y cubiertas de techo',
    walkSpeedMul: 1.0,
    buildBias: 0.54,
    socialBias: 0.24,
    exploreBias: 0.22,
    preferredKindWeights: { muro: 0.52, puerta: 0.18, techo: 0.3 },
    accentHex: 0x0ea5e9,
    accentCss: '#38bdf8',
  },
  {
    key: 'explorador',
    maleLabel: 'Explorador',
    femaleLabel: 'Exploradora',
    description: 'Recorre el estadio buscando dones luminosos y puertas',
    walkSpeedMul: 1.32,
    buildBias: 0.28,
    socialBias: 0.26,
    exploreBias: 0.46,
    preferredKindWeights: { muro: 0.28, puerta: 0.48, techo: 0.24 },
    accentHex: 0x10b981,
    accentCss: '#34d399',
  },
  {
    key: 'sociable',
    maleLabel: 'Sociable',
    femaleLabel: 'Sociable',
    description: 'Busca conversar para desbloquear aprendizajes y gustos',
    walkSpeedMul: 1.12,
    buildBias: 0.3,
    socialBias: 0.5,
    exploreBias: 0.2,
    preferredKindWeights: { muro: 0.34, puerta: 0.36, techo: 0.3 },
    accentHex: 0xf43f5e,
    accentCss: '#fb7185',
  },
  {
    key: 'estratega',
    maleLabel: 'Estratega',
    femaleLabel: 'Estratega',
    description: 'Combina dones recolectados con muros, puertas y techos',
    walkSpeedMul: 1.05,
    buildBias: 0.48,
    socialBias: 0.3,
    exploreBias: 0.22,
    preferredKindWeights: { muro: 0.4, puerta: 0.25, techo: 0.35 },
    accentHex: 0xf59e0b,
    accentCss: '#fbbf24',
  },
];

const MALE_NAMES = ['Marco', 'Mateo', 'Lucas', 'Diego', 'Daniel', 'Gael'];
const FEMALE_NAMES = ['Sofía', 'Lucía', 'Elena', 'Valeria', 'Clara', 'Vera'];

export const PRACTICAL_SKILLS_POOL: Record<CharacterPersonalityKey, string[]> = {
  arquitecto: [
    'Mampostería continua',
    'Anclaje de techos elevados',
    'Nivelación de pilares',
    'Unión de esquinas 90°',
  ],
  explorador: [
    'Rastreo de dones luminosos',
    'Apertura de puertas rápidas',
    'Cartografía del coliseo',
    'Trazado de pasajes',
  ],
  sociable: [
    'Intercambio de saberes',
    'Diseño de plazas comunes',
    'Coordinación de obras',
    'Comercio amistoso',
  ],
  estratega: [
    'Fortificación modular',
    'Gestión de materiales',
    'Cubiertas protectoras',
    'Rutas estratégicas',
  ],
};

export const TASTES_POOL: string[] = [
  'Geometría de arcos',
  'Astronomía nocturna',
  'Acústica del coliseo',
  'Jardines y césped',
  'Estructuras luminosas',
  'Caminos y comercios',
  'Vistas panorámicas',
  'Arquitectura clásica',
  'Forja rúnica',
  'Alquimia herbal',
  'Numismática y trueque',
  'Cartografía estelar',
  'Tallado en piedra',
  'Heráldica de reinos',
  'Archivo cifrado',
  'Sanación bio-cuántica',
];

export function pickCharacterKnowledgeAndTastes(
  personalityKey: CharacterPersonalityKey,
  seed: number
): { practicalSkills: string[]; tastes: string[] } {
  const skills = PRACTICAL_SKILLS_POOL[personalityKey];
  const sIdx1 = Math.floor(((seed * 31.7) % 1) * skills.length);
  const sIdx2 = (sIdx1 + 1) % skills.length;

  const tIdx1 = Math.floor(((seed * 73.1) % 1) * TASTES_POOL.length);
  const tIdx2 = (tIdx1 + 5) % TASTES_POOL.length;
  const tIdx3 = (tIdx1 + 10) % TASTES_POOL.length;

  return {
    practicalSkills: [skills[sIdx1], skills[sIdx2]],
    tastes: [TASTES_POOL[tIdx1], TASTES_POOL[tIdx2], TASTES_POOL[tIdx3]],
  };
}

export function pickDefaultCharacterName(
  gender: CharacterGender,
  index: number
): string {
  const pool = gender === 'masculino' ? MALE_NAMES : FEMALE_NAMES;
  const base = pool[index % pool.length];
  const cycle = Math.floor(index / pool.length);
  return cycle > 0 ? `${base} ${cycle + 1}` : base;
}

/**
 * Creates a unique, independent personality instance per node on the map
 * with subtle per-node variation in movement speed and decision weights.
 */
export function createNodePersonality(
  gender: CharacterGender,
  forcedKey?: CharacterPersonalityKey,
  seed = Math.random()
): CharacterPersonality {
  const idx = forcedKey
    ? Math.max(
        0,
        PERSONALITY_CATALOG.findIndex((p) => p.key === forcedKey)
      )
    : Math.floor((((seed * 997) % 1) + 1) % 1 * PERSONALITY_CATALOG.length);
  const base = PERSONALITY_CATALOG[idx] ?? PERSONALITY_CATALOG[0];

  const jitter = (offset: number) =>
    ((Math.sin(seed * 137.5 + offset * 41.3) + 1) * 0.5 - 0.5) * 0.12;

  return {
    key: base.key,
    label: gender === 'masculino' ? base.maleLabel : base.femaleLabel,
    description: base.description,
    walkSpeedMul: Number(
      Math.max(0.85, base.walkSpeedMul + jitter(1)).toFixed(2)
    ),
    buildBias: Math.max(0.15, base.buildBias + jitter(2)),
    socialBias: Math.max(0.15, base.socialBias + jitter(3)),
    exploreBias: Math.max(0.12, base.exploreBias + jitter(4)),
    preferredKindWeights: { ...base.preferredKindWeights },
    accentHex: base.accentHex,
    accentCss: base.accentCss,
  };
}

/**
 * Renders a crisp overhead 3D sprite texture displaying the node's custom name,
 * gender icon, independent personality label, learning badge, and live thought/dialogue.
 */
export function createCharacterNameplateTexture(opts: {
  name: string;
  gender: CharacterGender;
  personalityLabel: string;
  professionLabel?: string;
  accentCss: string;
  thought: string;
  innerThought?: string;
  isInteracting: boolean;
  isCombat?: boolean;
  hpRatio?: number;
  unlockedCount?: number;
}): THREE.CanvasTexture {
  const hasInner = Boolean(opts.innerThought && opts.innerThought.trim().length > 0);
  const w = 512;
  const h = hasInner ? 206 : 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Outer card background
  const rx = 18;
  ctx.fillStyle = opts.isCombat
    ? 'rgba(35, 10, 16, 0.94)'
    : opts.isInteracting
      ? 'rgba(15, 23, 42, 0.95)'
      : 'rgba(4, 8, 20, 0.9)';
  ctx.strokeStyle = opts.isCombat
    ? '#f43f5e'
    : opts.isInteracting
      ? '#fbbf24'
      : opts.accentCss;
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(rx + 6, 8);
  ctx.lineTo(w - rx - 6, 8);
  ctx.quadraticCurveTo(w - 6, 8, w - 6, rx + 8);
  ctx.lineTo(w - 6, h - rx - 14);
  ctx.quadraticCurveTo(w - 6, h - 14, w - rx - 6, h - 14);
  ctx.lineTo(rx + 6, h - 14);
  ctx.quadraticCurveTo(6, h - 14, 6, h - rx - 14);
  ctx.lineTo(6, rx + 8);
  ctx.quadraticCurveTo(6, 8, rx + 6, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Accent header strip
  ctx.fillStyle = opts.isCombat ? '#fb7185' : opts.accentCss;
  ctx.fillRect(20, 22, 8, 44);

  // Gender symbol & Name
  const symbol = opts.gender === 'masculino' ? '♂' : '♀';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const cleanName = opts.name.slice(0, 12);
  ctx.fillText(`${symbol} ${cleanName}`, 36, 44);

  // Profession / Personality & unlocked learning badge on top-right
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = opts.accentCss;
  const learnSuffix =
    opts.unlockedCount && opts.unlockedCount > 0
      ? ` · +${opts.unlockedCount}`
      : '';
  const roleHeader = opts.professionLabel
    ? `${opts.professionLabel}`
    : opts.personalityLabel;
  ctx.fillText(`${roleHeader}${learnSuffix}`, w - 22, 44);

  // Optional slim HP bar
  if (typeof opts.hpRatio === 'number') {
    const ratio = Math.max(0, Math.min(1, opts.hpRatio));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(24, 72, w - 48, 8);
    ctx.fillStyle =
      ratio > 0.55 ? '#10b981' : ratio > 0.28 ? '#f59e0b' : '#f43f5e';
    ctx.fillRect(24, 72, Math.max(4, Math.round((w - 48) * ratio)), 8);
  }

  // Thought / Action / Dialogue line
  ctx.textAlign = 'left';
  ctx.font = '20px monospace';
  ctx.fillStyle = opts.isCombat
    ? '#fecdd3'
    : opts.isInteracting
      ? '#fde68a'
      : '#cbd5e1';
  const trimmedThought =
    opts.thought.length > 42
      ? `${opts.thought.slice(0, 39)}...`
      : opts.thought;
  ctx.fillText(trimmedThought, 24, typeof opts.hpRatio === 'number' ? 104 : 108);

  // Inner Thought line (visible during dialogue / strategic moments)
  if (hasInner && opts.innerThought) {
    ctx.fillStyle = 'rgba(139, 92, 246, 0.16)';
    ctx.fillRect(20, 128, w - 40, 48);
    ctx.font = 'italic 18px monospace';
    ctx.fillStyle = '#ddd6fe';
    const rawInner = opts.innerThought.trim();
    const trimmedInner =
      rawInner.length > 41 ? `${rawInner.slice(0, 38)}...` : rawInner;
    ctx.fillText(`💭 ${trimmedInner}`, 28, 152);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export interface CharacterMeshParts {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  auraRing: THREE.Mesh;
  nameSprite: THREE.Sprite;
  armorShoulderL?: THREE.Mesh;
  armorShoulderR?: THREE.Mesh;
  armorChest?: THREE.Mesh;
  armorHalo?: THREE.Mesh;
  armorTierApplied?: number;
  outfitMat?: THREE.MeshStandardMaterial;
}

/**
 * Builds an articulated 3D human character rig (Masculino or Femenino)
 * grounded flush at y = 0 with independent shoulder/hip limb pivots,
 * distinct silhouette/hair/outfit details, ground aura ring, and nameplate sprite.
 */
export function buildCharacterMesh(
  gender: CharacterGender,
  accentHex: number
): CharacterMeshParts {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const isMale = gender === 'masculino';

  const skinMat = new THREE.MeshStandardMaterial({
    color: isMale ? 0xe6b89c : 0xf1c7ae,
    roughness: 0.72,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: isMale ? 0x1e293b : 0x5b2116,
    roughness: 0.84,
    metalness: 0.04,
  });
  const outfitMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.56,
    metalness: 0.14,
  });
  const jacketTrimMat = new THREE.MeshStandardMaterial({
    color: isMale ? 0x0f172a : 0xf8fafc,
    roughness: 0.45,
    metalness: 0.25,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: isMale ? 0x1e293b : 0x312e81,
    roughness: 0.82,
    metalness: 0.05,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.36,
    metalness: 0.22,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x020617,
    roughness: 0.2,
    metalness: 0.6,
  });
  const beltMetalMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.25,
    metalness: 0.85,
  });

  // Pelvis & Belt at y = 0.82
  const pelvisW = isMale ? 0.38 : 0.34;
  const pelvis = new THREE.Mesh(
    new THREE.BoxGeometry(pelvisW, 0.16, 0.23),
    pantsMat
  );
  pelvis.position.y = 0.82;
  pelvis.castShadow = true;
  bodyPivot.add(pelvis);

  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(pelvisW + 0.03, 0.06, 0.25),
    jacketTrimMat
  );
  belt.position.y = 0.9;
  bodyPivot.add(belt);

  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.065, 0.04),
    beltMetalMat
  );
  buckle.position.set(0, 0.9, 0.12);
  bodyPivot.add(buckle);

  // Torso silhouette
  const torsoW = isMale ? 0.48 : 0.37;
  const torsoH = isMale ? 0.54 : 0.5;
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(torsoW, torsoH, isMale ? 0.26 : 0.22),
    outfitMat
  );
  torso.position.y = 0.92 + torsoH / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  if (!isMale) {
    const tunicFlare = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 0.18, 12),
      outfitMat
    );
    tunicFlare.position.y = 0.84;
    tunicFlare.castShadow = true;
    bodyPivot.add(tunicFlare);
  } else {
    const collar = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.14, 0.27),
      jacketTrimMat
    );
    collar.position.y = 1.38;
    collar.castShadow = true;
    bodyPivot.add(collar);
  }

  // Head Group (y = 1.54)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.54, 0);
  bodyPivot.add(headGroup);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.075, 0.1, 10),
    skinMat
  );
  neck.position.y = -0.02;
  headGroup.add(neck);

  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(isMale ? 0.145 : 0.138, 18, 16),
    skinMat
  );
  cranium.position.y = 0.14;
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.02, 8, 8);
  for (const ex of [-0.048, 0.048]) {
    const eye = new THREE.Mesh(eyeGeo, visorMat);
    eye.position.set(ex, 0.15, 0.125);
    headGroup.add(eye);
  }

  // Hair styling
  if (isMale) {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.152, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hairCap.position.y = 0.155;
    hairCap.rotation.x = -0.18;
    headGroup.add(hairCap);
  } else {
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.148, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hairCrown.position.y = 0.15;
    hairCrown.rotation.x = -0.22;
    headGroup.add(hairCrown);

    const hairBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.11, 0.24, 12),
      hairMat
    );
    hairBack.position.set(0, 0.04, -0.1);
    hairBack.rotation.x = 0.18;
    hairBack.castShadow = true;
    headGroup.add(hairBack);

    const tie = new THREE.Mesh(
      new THREE.TorusGeometry(0.048, 0.014, 8, 14),
      outfitMat
    );
    tie.position.set(0, 0.14, -0.12);
    headGroup.add(tie);
  }

  // Arms pivoted at shoulder joints
  const buildArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    const shoulderX = side * (isMale ? 0.305 : 0.245);
    armPivot.position.set(shoulderX, 1.38, 0);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(
        isMale ? 0.065 : 0.052,
        isMale ? 0.056 : 0.046,
        0.26,
        10
      ),
      outfitMat
    );
    sleeve.position.y = -0.12;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(
        isMale ? 0.052 : 0.044,
        isMale ? 0.044 : 0.038,
        0.24,
        10
      ),
      skinMat
    );
    forearm.position.y = -0.35;
    forearm.castShadow = true;
    armPivot.add(forearm);

    const wristBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10),
      beltMetalMat
    );
    wristBand.position.y = -0.44;
    armPivot.add(wristBand);

    bodyPivot.add(armPivot);
    return armPivot;
  };

  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // Legs pivoted at hip height y = 0.78, boot soles flush at y = 0
  const buildLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * (isMale ? 0.115 : 0.095), 0.78, 0);

    const legCol = new THREE.Mesh(
      new THREE.CylinderGeometry(
        isMale ? 0.078 : 0.068,
        isMale ? 0.062 : 0.054,
        0.64,
        10
      ),
      pantsMat
    );
    legCol.position.y = -0.32;
    legCol.castShadow = true;
    legPivot.add(legCol);

    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(isMale ? 0.13 : 0.11, 0.14, 0.22),
      bootMat
    );
    boot.position.set(0, -0.71, 0.035);
    boot.castShadow = true;
    legPivot.add(boot);

    bodyPivot.add(legPivot);
    return legPivot;
  };

  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // Subtle ground ring under character
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.54, 28),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.035;
  root.add(auraRing);

  // Overhead 3D Nameplate & Dialogue Sprite
  const nameSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      transparent: true,
      depthWrite: false,
    })
  );
  nameSprite.position.set(0, 2.34, 0);
  nameSprite.scale.set(2.8, 0.88, 1);
  root.add(nameSprite);

  const leftShoulderArm = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.35,
      metalness: 0.72,
    })
  );
  leftShoulderArm.position.set(isMale ? -0.31 : -0.25, 1.42, 0);
  leftShoulderArm.scale.set(1.1, 0.85, 1.1);
  leftShoulderArm.visible = false;
  bodyPivot.add(leftShoulderArm);

  const rightShoulderArm = new THREE.Mesh(
    leftShoulderArm.geometry,
    leftShoulderArm.material
  );
  rightShoulderArm.position.set(isMale ? 0.31 : 0.25, 1.42, 0);
  rightShoulderArm.scale.set(1.1, 0.85, 1.1);
  rightShoulderArm.visible = false;
  bodyPivot.add(rightShoulderArm);

  const chestPlate = new THREE.Mesh(
    new THREE.BoxGeometry(torsoW + 0.06, torsoH * 0.65, (isMale ? 0.26 : 0.22) + 0.06),
    new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.3,
      metalness: 0.8,
    })
  );
  chestPlate.position.y = 1.18;
  chestPlate.visible = false;
  bodyPivot.add(chestPlate);

  const armorHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.03, 8, 28),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.7,
    })
  );
  armorHalo.rotation.x = Math.PI / 2;
  armorHalo.position.y = 1.05;
  armorHalo.visible = false;
  bodyPivot.add(armorHalo);

  root.add(createContactShadowDisc(1.25, 0.52));

  return {
    root,
    bodyPivot,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    auraRing,
    nameSprite,
    armorShoulderL: leftShoulderArm,
    armorShoulderR: rightShoulderArm,
    armorChest: chestPlate,
    armorHalo,
    armorTierApplied: 0,
    outfitMat,
  };
}

let cachedPlanckTex: THREE.CanvasTexture | null = null;
function getPlanckLatticeTexture(): THREE.CanvasTexture {
  if (cachedPlanckTex) return cachedPlanckTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2;
  for (let y = 0; y <= 128; y += 16) {
    for (let x = 0; x <= 128; x += 16) {
      ctx.strokeRect(x, y, 16, 16);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 16, y + 16);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedPlanckTex = tex;
  return tex;
}

/**
 * Evolves a 3D unit's visible armor plates, metallic luster, and Planck fractal glow
 * according to Línea 5 Blindaje tier (0..10).
 */
export function updateCharacterArmorVisuals(
  parts: CharacterMeshParts,
  armorTier: number
) {
  const clamped = Math.max(0, Math.min(10, Math.floor(armorTier)));
  if (parts.armorTierApplied === clamped) return;
  parts.armorTierApplied = clamped;

  const spec = ARMOR_TIERS[clamped];
  const showPlates = clamped >= 1;
  if (parts.armorShoulderL) parts.armorShoulderL.visible = showPlates;
  if (parts.armorShoulderR) parts.armorShoulderR.visible = showPlates;
  if (parts.armorChest) parts.armorChest.visible = clamped >= 2;
  if (parts.armorHalo) parts.armorHalo.visible = clamped >= 6;

  if (parts.armorShoulderL) {
    const mat = parts.armorShoulderL.material as THREE.MeshStandardMaterial;
    mat.color.setHex(spec.colorHex);
    mat.emissive.setHex(spec.emissiveHex);
    mat.emissiveIntensity = spec.emissiveIntensity;
    mat.map = clamped >= 5 ? getPlanckLatticeTexture() : null;
    mat.needsUpdate = true;
  }
  if (parts.armorChest) {
    const mat = parts.armorChest.material as THREE.MeshStandardMaterial;
    mat.color.setHex(spec.colorHex);
    mat.emissive.setHex(spec.emissiveHex);
    mat.emissiveIntensity = spec.emissiveIntensity * 0.9;
    mat.map = clamped >= 5 ? getPlanckLatticeTexture() : null;
    mat.needsUpdate = true;
  }
  if (parts.armorHalo) {
    const mat = parts.armorHalo.material as THREE.MeshBasicMaterial;
    mat.color.setHex(spec.emissiveHex || 0x22d3ee);
    mat.opacity = clamped >= 10 ? 0.92 : 0.55;
  }
}

// ============================================================================
// DONES LUMINOSOS (MATERIALES, ESTRUCTURAS, CONOCIMIENTOS) EN EL MAPA 3D
// ============================================================================

export type DonCategory = 'material' | 'estructura' | 'conocimiento';

export interface DonBlueprint {
  id: string;
  name: string;
  category: DonCategory;
  categoryLabel: string;
  colorHex: number;
  colorCss: string;
  uniqueSkill: string;
  buildKind: 'muro' | 'puerta' | 'techo' | 'pasaje' | 'comercio' | 'escudo';
  description: string;
}

export const DON_CATALOG: DonBlueprint[] = [
  {
    id: 'piedra-angular',
    name: 'Piedra Angular',
    category: 'material',
    categoryLabel: 'Material',
    colorHex: 0x22d3ee,
    colorCss: '#22d3ee',
    uniqueSkill: 'Levanta muros acoplados al instante sin desvío',
    buildKind: 'muro',
    description: 'Bloque mineral luminoso ideal para murallas estructurales.',
  },
  {
    id: 'acero-ligero',
    name: 'Acero Ligero',
    category: 'material',
    categoryLabel: 'Material',
    colorHex: 0x38bdf8,
    colorCss: '#38bdf8',
    uniqueSkill: 'Forja puertas transitables y escudos protectores',
    buildKind: 'puerta',
    description: 'Aleación liviana para pórticos y accesos libres.',
  },
  {
    id: 'cristal-solar',
    name: 'Cristal Solar',
    category: 'material',
    categoryLabel: 'Material',
    colorHex: 0xfde047,
    colorCss: '#fde047',
    uniqueSkill: 'Despliega techos panorámicos sobre muros o pilares',
    buildKind: 'techo',
    description: 'Material cristalino que captura la luz del cielo.',
  },
  {
    id: 'plano-coliseo',
    name: 'Plano de Pasaje',
    category: 'estructura',
    categoryLabel: 'Estructura',
    colorHex: 0xf59e0b,
    colorCss: '#fbbf24',
    uniqueSkill: 'Construye pasajes cubiertos que conectan sectores',
    buildKind: 'pasaje',
    description: 'Módulo arquitectónico para corredores y galerías.',
  },
  {
    id: 'modulo-comercio',
    name: 'Módulo de Comercio',
    category: 'estructura',
    categoryLabel: 'Estructura',
    colorHex: 0x10b981,
    colorCss: '#34d399',
    uniqueSkill: 'Habilita puestos comerciales para intercambio entre nodos',
    buildKind: 'comercio',
    description: 'Estructura modular de plaza y punto de encuentro.',
  },
  {
    id: 'egida-escudo',
    name: 'Égida Protectora',
    category: 'estructura',
    categoryLabel: 'Estructura',
    colorHex: 0x60a5fa,
    colorCss: '#60a5fa',
    uniqueSkill: 'Erige escudos defensivos de perímetro en el campo',
    buildKind: 'escudo',
    description: 'Barrera geométrica de resguardo para recintos.',
  },
  {
    id: 'codice-boveda',
    name: 'Códice de Bóveda',
    category: 'conocimiento',
    categoryLabel: 'Conocimiento',
    colorHex: 0xc084fc,
    colorCss: '#c084fc',
    uniqueSkill: 'Desbloquea techos elevados y sabiduría constructiva (+15% obra)',
    buildKind: 'techo',
    description: 'Tratado técnico antiguo sobre cubiertas y arcos.',
  },
  {
    id: 'arte-dialogo',
    name: 'Arte del Diálogo',
    category: 'conocimiento',
    categoryLabel: 'Conocimiento',
    colorHex: 0xf472b6,
    colorCss: '#f472b6',
    uniqueSkill: 'Comparte aprendizajes y gustos en cada encuentro',
    buildKind: 'comercio',
    description: 'Conocimiento práctico que potencia la colaboración entre nodos.',
  },
];

export function createDonSpriteTexture(
  name: string,
  categoryLabel: string,
  colorCss: string
): THREE.CanvasTexture {
  const w = 420;
  const h = 112;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(4, 9, 24, 0.9)';
  ctx.strokeStyle = colorCss;
  ctx.lineWidth = 4;

  const r = 16;
  ctx.beginPath();
  ctx.moveTo(r + 6, 8);
  ctx.lineTo(w - r - 6, 8);
  ctx.quadraticCurveTo(w - 6, 8, w - 6, r + 8);
  ctx.lineTo(w - 6, h - r - 8);
  ctx.quadraticCurveTo(w - 6, h - 8, w - r - 6, h - 8);
  ctx.lineTo(r + 6, h - 8);
  ctx.quadraticCurveTo(6, h - 8, 6, h - r - 8);
  ctx.lineTo(6, r + 8);
  ctx.quadraticCurveTo(6, 8, r + 6, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 26px monospace';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(`✦ ${name}`, w / 2, 42);

  ctx.font = 'bold 19px monospace';
  ctx.fillStyle = colorCss;
  ctx.fillText(`Don · ${categoryLabel}`, w / 2, 78);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export interface DonMeshParts {
  root: THREE.Group;
  crystal: THREE.Mesh;
  haloRing: THREE.Mesh;
  labelTex: THREE.CanvasTexture;
}

/**
 * Builds a multi-part luminous 3D beacon point for a collectible Don on the map:
 * ground ring + inner disc + vertical light beam + levitating crystal + orbit ring + sprite tag.
 */
export function buildDonLuminousMesh(bp: DonBlueprint): DonMeshParts {
  const root = new THREE.Group();

  // 1. Ground glow outer ring
  const groundRing = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.85, 32),
    new THREE.MeshBasicMaterial({
      color: bp.colorHex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  groundRing.rotation.x = -Math.PI / 2;
  groundRing.position.y = 0.04;
  root.add(groundRing);

  // 2. Ground inner luminous core disc
  const groundDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.45, 24),
    new THREE.MeshBasicMaterial({
      color: bp.colorHex,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  groundDisc.rotation.x = -Math.PI / 2;
  groundDisc.position.y = 0.035;
  root.add(groundDisc);

  // 3. Soft vertical light pillar
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.42, 4.6, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: bp.colorHex,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  beam.position.y = 2.3;
  root.add(beam);

  // 4. Levitating faceted crystal gem
  const crystalMat = new THREE.MeshStandardMaterial({
    color: bp.colorHex,
    emissive: new THREE.Color(bp.colorHex),
    emissiveIntensity: 1.45,
    roughness: 0.18,
    metalness: 0.35,
  });
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    crystalMat
  );
  crystal.position.y = 1.25;
  crystal.castShadow = true;
  root.add(crystal);

  // 5. Orbiting energy ring around crystal
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.035, 10, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
    })
  );
  haloRing.position.y = 1.25;
  haloRing.rotation.x = Math.PI / 3;
  root.add(haloRing);

  // 6. Overhead floating 3D sprite label
  const labelTex = createDonSpriteTexture(
    bp.name,
    bp.categoryLabel,
    bp.colorCss
  );
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: labelTex,
      transparent: true,
      depthWrite: false,
    })
  );
  sprite.position.set(0, 2.35, 0);
  sprite.scale.set(2.35, 0.63, 1);
  root.add(sprite);

  return { root, crystal, haloRing, labelTex };
}

// ============================================================================
// OPEN WORLD PROCEDURAL ASSETS (TREES, FRUIT TREES, MINERAL MINES, GUARDIANS)
// ============================================================================

export function createWorldTagTexture(
  title: string,
  subtitle: string,
  accentCss: string
): THREE.CanvasTexture {
  const w = 420;
  const h = 110;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(4, 9, 24, 0.88)';
  ctx.strokeStyle = accentCss;
  ctx.lineWidth = 4;

  const r = 16;
  ctx.beginPath();
  ctx.moveTo(r + 6, 8);
  ctx.lineTo(w - r - 6, 8);
  ctx.quadraticCurveTo(w - 6, 8, w - 6, r + 8);
  ctx.lineTo(w - 6, h - r - 8);
  ctx.quadraticCurveTo(w - 6, h - 8, w - r - 6, h - 8);
  ctx.lineTo(r + 6, h - 8);
  ctx.quadraticCurveTo(6, h - 8, 6, h - r - 8);
  ctx.lineTo(6, r + 8);
  ctx.quadraticCurveTo(6, 8, r + 6, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 24px monospace';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(title, w / 2, 38);

  ctx.font = 'bold 18px monospace';
  ctx.fillStyle = accentCss;
  ctx.fillText(subtitle, w / 2, 74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export interface NaturalTreeParts {
  root: THREE.Group;
  canopyGroup: THREE.Group;
  stumpGroup: THREE.Group;
  mistMarker: THREE.Mesh;
  labelSprite: THREE.Sprite;
}

export function buildNaturalTreeMesh(
  kind: 'maderero' | 'frutal'
): NaturalTreeParts {
  const root = new THREE.Group();
  const stumpGroup = new THREE.Group();
  const canopyGroup = new THREE.Group();
  root.add(stumpGroup);
  root.add(canopyGroup);

  const barkMat = new THREE.MeshStandardMaterial({
    color: kind === 'maderero' ? 0x5c3a21 : 0x6b4423,
    roughness: 0.88,
    metalness: 0.03,
  });

  // Grounded stump always remains visible even after felling
  const stump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.54, 0.72, 10),
    barkMat
  );
  stump.position.y = 0.36;
  stump.castShadow = true;
  stump.receiveShadow = true;
  stumpGroup.add(stump);

  const cutRing = new THREE.Mesh(
    new THREE.CircleGeometry(0.35, 10),
    new THREE.MeshStandardMaterial({ color: 0xd6b07c, roughness: 0.78 })
  );
  cutRing.rotation.x = -Math.PI / 2;
  cutRing.position.y = 0.73;
  stumpGroup.add(cutRing);

  if (kind === 'maderero') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.38, 4.6, 10),
      barkMat
    );
    trunk.position.y = 2.6;
    trunk.castShadow = true;
    canopyGroup.add(trunk);

    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x166534,
      roughness: 0.85,
      metalness: 0.02,
    });
    const tiers: [number, number, number][] = [
      [2.1, 2.8, 3.8],
      [1.65, 2.3, 5.4],
      [1.15, 1.8, 6.7],
    ];
    for (const [r, h, py] of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), foliageMat);
      cone.position.y = py;
      cone.castShadow = true;
      canopyGroup.add(cone);
    }
  } else {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.38, 3.2, 10),
      barkMat
    );
    trunk.position.y = 1.8;
    trunk.castShadow = true;
    canopyGroup.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.8,
      metalness: 0.02,
    });
    const crownOffsets: [number, number, number, number][] = [
      [0, 4.2, 0, 1.85],
      [-1.05, 3.7, 0.55, 1.35],
      [1.05, 3.8, -0.45, 1.35],
      [0.2, 3.6, 1.0, 1.25],
    ];
    for (const [cx, cy, cz, rad] of crownOffsets) {
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(rad, 1),
        leafMat
      );
      puff.position.set(cx, cy, cz);
      puff.castShadow = true;
      canopyGroup.add(puff);
    }

    const fruitMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: new THREE.Color(0xea580c),
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const fruitGeo = new THREE.SphereGeometry(0.24, 10, 10);
    const fruitSpots: [number, number, number][] = [
      [-1.35, 3.55, 1.15],
      [1.25, 3.65, 0.95],
      [0.4, 3.3, -1.3],
      [-0.6, 4.35, -0.8],
      [1.0, 4.2, 0.3],
      [-0.1, 3.1, 1.45],
    ];
    for (const [fx, fy, fz] of fruitSpots) {
      const fruit = new THREE.Mesh(fruitGeo, fruitMat);
      fruit.position.set(fx, fy, fz);
      canopyGroup.add(fruit);
    }
  }

  const mistMarker = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.45, 24),
    new THREE.MeshBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  mistMarker.rotation.x = -Math.PI / 2;
  mistMarker.position.y = 0.08;
  root.add(mistMarker);

  const labelSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      transparent: true,
      depthWrite: false,
    })
  );
  labelSprite.position.set(0, kind === 'maderero' ? 8.3 : 6.4, 0);
  labelSprite.scale.set(2.8, 0.74, 1);
  root.add(labelSprite);
  root.add(createContactShadowDisc(4.6, 0.48));

  return { root, canopyGroup, stumpGroup, mistMarker, labelSprite };
}

export interface MineralMineParts {
  root: THREE.Group;
  oreGroup: THREE.Group;
  mistMarker: THREE.Mesh;
  labelSprite: THREE.Sprite;
}

export function buildMineralMineMesh(): MineralMineParts {
  const root = new THREE.Group();
  const oreGroup = new THREE.Group();
  root.add(oreGroup);

  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    map: makeCanvasTex(getAshlarCanvas(), 2, 2),
    roughness: 0.88,
    metalness: 0.12,
  });
  const darkRockMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.92,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    color: 0x8b5a2b,
    map: makeCanvasTex(getWoodCanvas(), 2, 2),
    roughness: 0.76,
  });
  const steelRailMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.3,
    metalness: 0.85,
  });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });

  // Main rocky mountain outcrop
  const mound = new THREE.Mesh(
    new THREE.DodecahedronGeometry(3.2, 1),
    rockMat
  );
  mound.scale.set(1.25, 0.95, 1.05);
  mound.position.set(0, 1.6, -0.8);
  mound.castShadow = true;
  mound.receiveShadow = true;
  root.add(mound);

  // Dark cavern tunnel mouth & timber portal frame
  const portalMouth = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 2.2, 1.2),
    darkRockMat
  );
  portalMouth.position.set(0, 1.1, 1.25);
  root.add(portalMouth);

  const postGeo = new THREE.BoxGeometry(0.24, 2.5, 0.24);
  for (const px of [-1.15, 1.15]) {
    const p = new THREE.Mesh(postGeo, timberMat);
    p.position.set(px, 1.25, 1.9);
    p.castShadow = true;
    root.add(p);
  }
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.28, 0.34),
    timberMat
  );
  beam.position.set(0, 2.55, 1.9);
  beam.castShadow = true;
  root.add(beam);

  // Hanging miner lantern for crisp nocturnal silhouette readability
  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), lanternMat);
  lantern.position.set(0, 2.22, 2.15);
  root.add(lantern);

  // Twin iron minecart rails & timber sleepers leading out of tunnel
  for (const rx of [-0.52, 0.52]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.0), steelRailMat);
    rail.position.set(rx, 0.08, 3.1);
    root.add(rail);
  }
  for (let s = 0; s < 5; s += 1) {
    const sleeper = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.16), timberMat);
    sleeper.position.set(0, 0.04, 1.95 + s * 0.58);
    root.add(sleeper);
  }

  // Metallic ore crystal veins
  const oreMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x0284c7),
    emissiveIntensity: 0.95,
    roughness: 0.18,
    metalness: 0.85,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const oreSpots: [number, number, number][] = [
    [-2.2, 1.4, 1.2],
    [2.1, 1.6, 1.1],
    [-1.4, 2.9, 0.3],
    [1.6, 2.5, -0.4],
  ];
  for (const [ox, oy, oz] of oreSpots) {
    const vein = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      oreMat
    );
    vein.position.set(ox, oy, oz);
    vein.rotation.set(ox, oy, oz);
    oreGroup.add(vein);
  }

  const mistMarker = new THREE.Mesh(
    new THREE.RingGeometry(1.75, 2.1, 24),
    new THREE.MeshBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  mistMarker.rotation.x = -Math.PI / 2;
  mistMarker.position.y = 0.08;
  root.add(mistMarker);

  const labelSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      transparent: true,
      depthWrite: false,
    })
  );
  labelSprite.position.set(0, 5.2, 0);
  labelSprite.scale.set(3.0, 0.78, 1);
  root.add(labelSprite);
  root.add(createContactShadowDisc(7.4, 0.52));

  return { root, oreGroup, mistMarker, labelSprite };
}

export interface HostileGuardianParts {
  root: THREE.Group;
  coreMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  labelSprite: THREE.Sprite;
}

export function buildHostileGuardianMesh(): HostileGuardianParts {
  const root = new THREE.Group();

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    map: makeCanvasTex(getTitaniumPanelCanvas(), 1, 1),
    roughness: 0.32,
    metalness: 0.86,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: new THREE.Color(0xe11d48),
    emissiveIntensity: 1.45,
    roughness: 0.22,
    metalness: 0.55,
  });
  const darkBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x451a03,
    roughness: 0.42,
    metalness: 0.72,
  });

  root.add(createContactShadowDisc(3.2, 0.58));

  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1.18, 32),
    new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.06;
  root.add(baseRing);

  const lowerStep = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 1.02, 0.32, 8),
    darkBronzeMat
  );
  lowerStep.position.y = 0.16;
  lowerStep.castShadow = true;
  root.add(lowerStep);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.76, 1.18, 8),
    armorMat
  );
  pedestal.position.y = 0.32 + 0.59;
  pedestal.castShadow = true;
  root.add(pedestal);

  // 4 floating sentinel fin blades guarding the core
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.42), armorMat);
    fin.position.set(Math.cos(a) * 0.82, 2.02, Math.sin(a) * 0.82);
    fin.rotation.y = -a;
    fin.rotation.z = 0.2;
    fin.castShadow = true;
    root.add(fin);
  }

  const coreMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.68, 0),
    crimsonMat
  );
  coreMesh.position.y = 2.05;
  coreMesh.castShadow = true;
  root.add(coreMesh);

  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.085, 10, 28),
    armorMat
  );
  ringMesh.position.y = 2.05;
  root.add(ringMesh);

  const labelSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      transparent: true,
      depthWrite: false,
    })
  );
  labelSprite.position.set(0, 3.7, 0);
  labelSprite.scale.set(2.9, 0.76, 1);
  root.add(labelSprite);

  return { root, coreMesh, ringMesh, labelSprite };
}

// ============================================================================
// PIARA: DIMENSIÓN — NÚCLEO (MATRIZ DE SÍNTESIS), EMBAJADA, RECURSOS Y MUROS N²
// ============================================================================

export interface NucleusVaultParts {
  root: THREE.Group;
  coreCrystal: THREE.Mesh;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
}

export function buildNucleusVaultMesh(): NucleusVaultParts {
  const root = new THREE.Group();

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x162238,
    map: makeCanvasTex(getAshlarCanvas(), 3, 2),
    roughness: 0.54,
    metalness: 0.36,
  });
  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    roughness: 0.2,
    metalness: 0.9,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
  });
  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.24,
    metalness: 0.9,
  });
  const cyanHoloMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: new THREE.Color(0x06b6d4),
    emissiveIntensity: 1.7,
    roughness: 0.14,
    metalness: 0.4,
  });
  root.add(createContactShadowDisc(18.5, 0.6));

  // Luminous compass apron ring beneath the vault
  const vaultHaloFloor = new THREE.Mesh(
    new THREE.RingGeometry(8.5, 9.25, 48),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  vaultHaloFloor.rotation.x = -Math.PI / 2;
  vaultHaloFloor.position.y = 0.06;
  root.add(vaultHaloFloor);

  const base1 = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 8.2, 0.65, 8),
    obsidianMat
  );
  base1.position.y = 0.325;
  base1.receiveShadow = true;
  base1.castShadow = true;
  root.add(base1);

  const baseTrim = new THREE.Mesh(
    new THREE.TorusGeometry(7.25, 0.1, 8, 8),
    goldAccentMat
  );
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.rotation.z = Math.PI / 8;
  baseTrim.position.y = 0.65;
  root.add(baseTrim);

  const base2 = new THREE.Mesh(
    new THREE.CylinderGeometry(5.4, 6.2, 0.55, 8),
    titaniumMat
  );
  base2.position.y = 0.925;
  base2.receiveShadow = true;
  base2.castShadow = true;
  root.add(base2);

  // 4 Pylons with glowing vertical energy conduits around core
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const px = Math.cos(ang) * 4.4;
    const pz = Math.sin(ang) * 4.4;
    const pylon = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 6.2, 0.95),
      obsidianMat
    );
    pylon.position.set(px, 1.2 + 3.1, pz);
    pylon.rotation.y = -ang;
    pylon.castShadow = true;
    root.add(pylon);

    const conduit = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 5.6, 0.18),
      cyanHoloMat
    );
    conduit.position.set(Math.cos(ang) * 3.92, 4.3, Math.sin(ang) * 3.92);
    conduit.rotation.y = -ang;
    root.add(conduit);

    const cap = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      cyanHoloMat
    );
    cap.position.set(px, 7.8, pz);
    root.add(cap);
  }

  const coreCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.75, 0),
    cyanHoloMat
  );
  coreCrystal.position.y = 4.6;
  coreCrystal.castShadow = true;
  root.add(coreCrystal);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.14, 12, 40),
    titaniumMat
  );
  outerRing.position.y = 4.6;
  outerRing.rotation.x = Math.PI / 3;
  root.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.09, 10, 32),
    cyanHoloMat
  );
  innerRing.position.y = 4.6;
  innerRing.rotation.y = Math.PI / 4;
  root.add(innerRing);

  const plaqueTex = createWorldTagTexture(
    'NÚCLEO · MATRIZ DE SÍNTESIS',
    '100 Tecnologías · Bóveda Capital',
    '#22d3ee'
  );
  const tag = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: plaqueTex, transparent: true, depthWrite: false })
  );
  tag.position.set(0, 9.6, 0);
  tag.scale.set(9.2, 2.4, 1);
  root.add(tag);

  // Santuario del Árbol Primordial & Consolas Holográficas del Pacto (Canon Cap. 13 / Epílogo)
  const treeSanctuary = new THREE.Group();
  treeSanctuary.position.set(-14.5, 0, -9.5);

  const sanctuaryStone = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 5.0, 0.48, 12),
    obsidianMat
  );
  sanctuaryStone.position.y = 0.24;
  sanctuaryStone.receiveShadow = true;
  sanctuaryStone.castShadow = true;
  treeSanctuary.add(sanctuaryStone);

  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x4b3322,
    roughness: 0.88,
    metalness: 0.06,
  });
  const serenidadCanopyMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: new THREE.Color(0x059669),
    emissiveIntensity: 0.35,
    roughness: 0.62,
    metalness: 0.1,
  });

  // Gnarled trunk + roots grounded at stone top (y = 0.48)
  const mainTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 1.25, 5.8, 9),
    barkMat
  );
  mainTrunk.position.y = 0.48 + 2.9;
  mainTrunk.castShadow = true;
  treeSanctuary.add(mainTrunk);

  const rootAngles = [0, 1.3, 2.6, 3.9, 5.1];
  for (const ang of rootAngles) {
    const rMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.45, 2.4, 6),
      barkMat
    );
    rMesh.position.set(Math.cos(ang) * 1.15, 0.9, Math.sin(ang) * 1.15);
    rMesh.rotation.z = -Math.cos(ang) * 0.72;
    rMesh.rotation.x = Math.sin(ang) * 0.72;
    treeSanctuary.add(rMesh);
  }

  // Multi-tiered Serenidad crown
  const canopyOffsets: [number, number, number, number][] = [
    [0, 7.3, 0, 2.9],
    [-1.9, 6.2, 1.1, 2.1],
    [1.8, 6.4, -0.9, 2.2],
    [0.4, 6.0, 2.0, 1.85],
    [-0.9, 6.5, -1.8, 1.9],
  ];
  for (const [cx, cy, cz, rad] of canopyOffsets) {
    const foliage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(rad, 1),
      serenidadCanopyMat
    );
    foliage.position.set(cx, cy, cz);
    foliage.castShadow = true;
    treeSanctuary.add(foliage);
  }

  // 3 Holographic Tactical Consoles circling the roots
  for (let cIdx = 0; cIdx < 3; cIdx++) {
    const cAng = (cIdx * Math.PI * 2) / 3 + 0.5;
    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 1.25, 0.45),
      titaniumMat
    );
    ped.position.set(Math.cos(cAng) * 3.1, 0.48 + 0.625, Math.sin(cAng) * 3.1);
    ped.lookAt(0, ped.position.y, 0);
    treeSanctuary.add(ped);

    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.68, 0.06),
      cyanHoloMat
    );
    screen.position.set(Math.cos(cAng) * 2.95, 1.95, Math.sin(cAng) * 2.95);
    screen.lookAt(0, 2.4, 0);
    treeSanctuary.add(screen);
  }

  const treeTagTex = createWorldTagTexture(
    'ÁRBOL PRIMORDIAL · PACTO DE LOS ECOS',
    'Santuario de Eco y Kieran · 6.ª Fuerza',
    '#34d399'
  );
  const treeTag = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: treeTagTex,
      transparent: true,
      depthWrite: false,
    })
  );
  treeTag.position.set(0, 11.1, 0);
  treeTag.scale.set(9.4, 2.3, 1);
  treeSanctuary.add(treeTag);

  root.add(treeSanctuary);

  return { root, coreCrystal, outerRing, innerRing };
}

export function buildEmbassyMesh(): THREE.Group {
  const group = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    map: makeCanvasTex(getAshlarCanvas(), 2, 2),
    roughness: 0.5,
    metalness: 0.12,
  });
  const slateMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    map: makeCanvasTex(getAshlarCanvas(), 3, 1),
    roughness: 0.74,
    metalness: 0.22,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 0.72,
    roughness: 0.24,
    metalness: 0.88,
  });
  const lanternGlowMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.65,
  });

  group.add(createContactShadowDisc(11.4, 0.5));

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(4.3, 4.9, 0.62, 12),
    slateMat
  );
  plinth.position.y = 0.31;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  const upperPlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(3.7, 3.95, 0.4, 12),
    marbleMat
  );
  upperPlinth.position.y = 0.82;
  upperPlinth.receiveShadow = true;
  group.add(upperPlinth);

  // Glowing inner sanctum pillar core for architectural depth
  const innerCore = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 1.8, 3.85, 12),
    slateMat
  );
  innerCore.position.y = 2.95;
  group.add(innerCore);

  const innerBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(1.72, 1.72, 1.4, 12),
    lanternGlowMat
  );
  innerBeacon.position.y = 2.6;
  group.add(innerBeacon);

  const colBaseGeo = new THREE.BoxGeometry(0.68, 0.3, 0.68);
  const colGeo = new THREE.CylinderGeometry(0.24, 0.29, 3.45, 12);
  const colCapGeo = new THREE.CylinderGeometry(0.42, 0.26, 0.34, 12);
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI * 2) / 8;
    const cx = Math.cos(ang) * 3.0;
    const cz = Math.sin(ang) * 3.0;
    const base = new THREE.Mesh(colBaseGeo, slateMat);
    base.position.set(cx, 1.17, cz);
    group.add(base);

    const col = new THREE.Mesh(colGeo, marbleMat);
    col.position.set(cx, 1.32 + 1.725, cz);
    col.castShadow = true;
    group.add(col);

    const cap = new THREE.Mesh(colCapGeo, goldMat);
    cap.position.set(cx, 4.78, cz);
    group.add(cap);
  }

  const cornice = new THREE.Mesh(
    new THREE.CylinderGeometry(3.45, 3.45, 0.5, 16),
    marbleMat
  );
  cornice.position.y = 5.1;
  cornice.castShadow = true;
  group.add(cornice);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.75, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    goldMat
  );
  dome.position.y = 5.3;
  group.add(dome);

  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.64, 0), goldMat);
  crest.position.y = 8.6;
  group.add(crest);

  return group;
}

export interface ScientificDepositParts {
  root: THREE.Group;
  coreMesh: THREE.Mesh;
  labelSprite: THREE.Sprite;
}

export function buildScientificResourceMesh(
  resourceKey: ScientificResourceKey
): ScientificDepositParts {
  const spec =
    RESOURCE_SPECS.find((r) => r.key === resourceKey) ?? RESOURCE_SPECS[0];
  const root = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.88,
    metalness: 0.14,
  });
  const gemMat = new THREE.MeshStandardMaterial({
    color: spec.colorHex,
    emissive: new THREE.Color(spec.colorHex),
    emissiveIntensity: 1.15,
    roughness: 0.2,
    metalness: 0.55,
  });

  const base = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.45, 0),
    stoneMat
  );
  base.scale.set(1.2, 0.55, 1.15);
  base.position.y = 0.42;
  base.castShadow = true;
  base.receiveShadow = true;
  root.add(base);

  let coreGeo: THREE.BufferGeometry;
  if (resourceKey === 'auQ' || resourceKey === 'ori') {
    coreGeo = new THREE.OctahedronGeometry(0.68, 0);
  } else if (resourceKey === 'eo' || resourceKey === 'ng') {
    coreGeo = new THREE.IcosahedronGeometry(0.64, 0);
  } else if (resourceKey === 'alimento') {
    coreGeo = new THREE.DodecahedronGeometry(0.65, 0);
  } else {
    coreGeo = new THREE.ConeGeometry(0.55, 1.45, 6);
  }
  const coreMesh = new THREE.Mesh(coreGeo, gemMat);
  coreMesh.position.y = 1.45;
  coreMesh.castShadow = true;
  root.add(coreMesh);

  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const shard = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      gemMat
    );
    shard.position.set(Math.cos(a) * 0.9, 0.85, Math.sin(a) * 0.9);
    root.add(shard);
  }

  const labelTex = createWorldTagTexture(
    spec.label,
    `Depósito ${spec.shortLabel}`,
    spec.colorCss
  );
  const labelSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: labelTex,
      transparent: true,
      depthWrite: false,
    })
  );
  labelSprite.position.set(0, 3.15, 0);
  labelSprite.scale.set(3.2, 0.84, 1);
  root.add(labelSprite);

  return { root, coreMesh, labelSprite };
}

export function buildDon50Mesh(don: DonVoidSpec): DonMeshParts {
  return buildDonLuminousMesh({
    id: don.id,
    name: `#${don.index} ${don.name}`,
    category: 'conocimiento',
    categoryLabel: `Don ${don.index}/50 · ${don.categoryLabel}`,
    colorHex: don.colorHex,
    colorCss: don.colorCss,
    uniqueSkill: don.effectSummary,
    buildKind: 'escudo',
    description: don.effectSummary,
  });
}

export interface KingdomCordonMeshResult {
  group: THREE.Group;
  wallRadius: number;
  segmentCount: number;
  expansionTier: number;
}

/**
 * Builds a monumental, high-contrast fortified perimeter wall cordon with
 * procedural ashlar masonry, grounded stone plinths, buttresses, luminous trim,
 * 4 twin-towered Cardinal Gatehouses, 4 stepped Corner Bastions, and an interior
 * cobblestone courtyard + cardinal causeways. Expands every 100 nodes added.
 */
export function buildKingdomWallCordon(
  memberCount: number,
  accentHex: number,
  accentCss: string,
  kingdomName: string,
  options?: { fortificationLevel?: number }
): KingdomCordonMeshResult {
  const group = new THREE.Group();
  const safeCount = Math.max(0, memberCount);
  const expansionTier = Math.floor(safeCount / 100);
  const fortLv = Math.max(0, Math.min(5, options?.fortificationLevel ?? 0));

  const totalSegments = 84 + expansionTier * 36;
  const perSide = Math.ceil(totalSegments / 4);
  const halfExtent = 38 + expansionTier * 16;

  const wallHeight = 4.6 + fortLv * 0.88;
  const wallDepth = 1.85 + fortLv * 0.28;
  const wallWidth = Math.max(
    3.2,
    ((halfExtent * 2) / Math.max(1, perSide)) * 0.98
  );

  // High-contrast stone & metallic fortification palette (immediately legible at Lv.0)
  const fortWallColors = [
    0x8b9cb3, // Lv.0: Bright carved limestone/granite
    0x64748b, // Lv.1: Reinforced timber-iron slate
    0x475569, // Lv.2: Cyclopean dark ashlar + silver battlements
    0x1e3a8a, // Lv.3: Cry cobalt stone
    0x44403c, // Lv.4: Orichalcum obsidian & gold
    0x312e81, // Lv.5: Quantum indigo citadel
  ];
  const fortTrimColors = [
    accentHex,
    0xf59e0b,
    0xe2e8f0,
    0x22d3ee,
    0xfacc15,
    0xe879f9,
  ];
  const fortMerlonColors = [
    0xdbe4ef,
    0xd97706,
    0xe2e8f0,
    0x38bdf8,
    0xfbbf24,
    0xc084fc,
  ];

  const wallColorHex = fortWallColors[fortLv] ?? 0x8b9cb3;
  const trimColorHex = fortTrimColors[fortLv] ?? accentHex;
  const merlonColorHex = fortMerlonColors[fortLv] ?? 0xdbe4ef;

  const wallTex = makeCanvasTex(getAshlarCanvas(), 1, 2);
  const wallGeo = new THREE.BoxGeometry(wallWidth, wallHeight, wallDepth);
  const wallMat = new THREE.MeshStandardMaterial({
    color: wallColorHex,
    map: wallTex,
    roughness: fortLv >= 3 ? 0.44 : 0.72,
    metalness: 0.16 + fortLv * 0.08,
  });
  const wallInst = new THREE.InstancedMesh(wallGeo, wallMat, totalSegments);
  wallInst.castShadow = true;
  wallInst.receiveShadow = true;

  // Grounded stone foundation curb beneath each wall segment
  const plinthGeo = new THREE.BoxGeometry(wallWidth + 0.2, 0.72, wallDepth + 0.72);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    map: makeCanvasTex(getAshlarCanvas(), 1, 1),
    roughness: 0.85,
    metalness: 0.12,
  });
  const plinthInst = new THREE.InstancedMesh(plinthGeo, plinthMat, totalSegments);
  plinthInst.castShadow = true;
  plinthInst.receiveShadow = true;

  // Luminous upper parapet trim band along the entire wall perimeter
  const trimGeo = new THREE.BoxGeometry(wallWidth + 0.08, 0.24, wallDepth + 0.28);
  const trimMat = new THREE.MeshStandardMaterial({
    color: trimColorHex,
    emissive: new THREE.Color(trimColorHex),
    emissiveIntensity: 0.65 + fortLv * 0.14,
    roughness: 0.3,
    metalness: 0.7,
  });
  const trimInst = new THREE.InstancedMesh(trimGeo, trimMat, totalSegments);

  // Exterior stone/metal buttresses every segment for strong 3D wall silhouette
  const buttressGeo = new THREE.BoxGeometry(0.62, wallHeight * 0.86, wallDepth + 0.78);
  const buttressInst = new THREE.InstancedMesh(buttressGeo, plinthMat, totalSegments);
  buttressInst.castShadow = true;

  // High-contrast crenellations (almenas) on top of walls
  const merlonH = 1.05 + fortLv * 0.14;
  const merlonGeo = new THREE.BoxGeometry(1.32 + fortLv * 0.1, merlonH, wallDepth + 0.22);
  const merlonMat = new THREE.MeshStandardMaterial({
    color: merlonColorHex,
    emissive: fortLv >= 3 ? new THREE.Color(trimColorHex) : new THREE.Color(0x000000),
    emissiveIntensity: fortLv >= 3 ? 0.32 + fortLv * 0.08 : 0,
    roughness: fortLv >= 2 ? 0.42 : 0.68,
    metalness: 0.2 + fortLv * 0.1,
  });
  const merlonInst = new THREE.InstancedMesh(merlonGeo, merlonMat, totalSegments);
  merlonInst.castShadow = true;

  const dummy = new THREE.Object3D();
  let placed = 0;

  for (let i = 0; i < totalSegments; i++) {
    const side = i % 4;
    const slotOnSide = Math.floor(i / 4);
    const t = perSide > 1 ? (slotOnSide / (perSide - 1)) * 2 - 1 : 0; // -1..+1
    // Leave clean cardinal gateway opening (|t| < 0.16) for the twin-towered gatehouses
    const adjustedT =
      Math.abs(t) < 0.14 ? (t >= 0 ? 0.16 + Math.abs(t) : -0.16 - Math.abs(t)) : t;
    const span = adjustedT * (halfExtent - 2.4);

    let px = 0;
    let pz = 0;
    let ry = 0;
    if (side === 0) {
      px = span;
      pz = -halfExtent;
      ry = 0;
    } else if (side === 1) {
      px = span;
      pz = halfExtent;
      ry = 0;
    } else if (side === 2) {
      px = -halfExtent;
      pz = span;
      ry = Math.PI / 2;
    } else {
      px = halfExtent;
      pz = span;
      ry = Math.PI / 2;
    }

    dummy.rotation.set(0, ry, 0);
    dummy.position.set(px, 0.36, pz);
    dummy.updateMatrix();
    plinthInst.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(px, 0.55 + wallHeight * 0.5, pz);
    dummy.updateMatrix();
    wallInst.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(px, 0.55 + wallHeight * 0.43, pz);
    dummy.updateMatrix();
    buttressInst.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(px, 0.55 + wallHeight - 0.18, pz);
    dummy.updateMatrix();
    trimInst.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(px, 0.55 + wallHeight + merlonH * 0.5, pz);
    dummy.updateMatrix();
    merlonInst.setMatrixAt(placed, dummy.matrix);

    placed += 1;
  }
  for (const im of [plinthInst, wallInst, buttressInst, trimInst, merlonInst]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }

  // 4 Monumental Cardinal Gatehouses (Puertas Norte / Sur / Este / Oeste)
  const bastionMat = new THREE.MeshStandardMaterial({
    color: wallColorHex,
    map: makeCanvasTex(getAshlarCanvas(), 2, 3),
    roughness: 0.55,
    metalness: 0.25 + fortLv * 0.06,
  });
  const steelTrimMat = new THREE.MeshStandardMaterial({
    color: trimColorHex,
    emissive: new THREE.Color(trimColorHex),
    emissiveIntensity: fortLv >= 2 ? 0.48 : 0.22,
    roughness: 0.28,
    metalness: 0.82,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: fortLv >= 3 ? trimColorHex : accentHex,
    emissive: new THREE.Color(fortLv >= 3 ? trimColorHex : accentHex),
    emissiveIntensity: 1.55 + fortLv * 0.25,
  });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: new THREE.Color(0xea580c),
    emissiveIntensity: 1.75,
    roughness: 0.35,
  });

  const gateTowerH = wallHeight + 2.8;
  const gateTowerGeo = new THREE.CylinderGeometry(1.35, 1.72, gateTowerH, 8);
  const gateCapGeo = new THREE.CylinderGeometry(1.62, 1.48, 0.52, 8);
  const gateArchGeo = new THREE.BoxGeometry(10.6, 1.25, wallDepth + 1.1);
  const gateArchTrimGeo = new THREE.BoxGeometry(10.8, 0.24, wallDepth + 1.25);

  const cardinalDirs: [number, number, number][] = [
    [0, -halfExtent, 0],
    [0, halfExtent, Math.PI],
    [-halfExtent, 0, Math.PI / 2],
    [halfExtent, 0, -Math.PI / 2],
  ];
  for (const [gx, gz, gRotY] of cardinalDirs) {
    const gateGroup = new THREE.Group();
    gateGroup.position.set(gx, 0, gz);
    gateGroup.rotation.y = gRotY;

    for (const sideX of [-4.6, 4.6]) {
      const gTower = new THREE.Mesh(gateTowerGeo, bastionMat);
      gTower.position.set(sideX, gateTowerH * 0.5, 0);
      gTower.castShadow = true;
      gTower.receiveShadow = true;
      gateGroup.add(gTower);

      const gCap = new THREE.Mesh(gateCapGeo, steelTrimMat);
      gCap.position.set(sideX, gateTowerH + 0.26, 0);
      gateGroup.add(gCap);

      const gTorch = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 8, 8),
        emberMat
      );
      gTorch.position.set(sideX, gateTowerH + 0.72, 0);
      gateGroup.add(gTorch);
    }

    const archLintel = new THREE.Mesh(gateArchGeo, plinthMat);
    archLintel.position.set(0, wallHeight + 0.65, 0);
    archLintel.castShadow = true;
    gateGroup.add(archLintel);

    const archTrim = new THREE.Mesh(gateArchTrimGeo, steelTrimMat);
    archTrim.position.set(0, wallHeight + 1.32, 0);
    gateGroup.add(archTrim);

    const archCrest = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68, 0),
      beaconMat
    );
    archCrest.position.set(0, wallHeight + 2.15, 0);
    gateGroup.add(archCrest);

    group.add(gateGroup);
  }

  // 4 Stepped Corner Bastion Keeps scaled with fortification level
  const towerHeight = 8.0 + fortLv * 1.15;
  for (const cx of [-halfExtent, halfExtent]) {
    for (const cz of [-halfExtent, halfExtent]) {
      const towerBase = new THREE.Mesh(
        new THREE.CylinderGeometry(3.05 + fortLv * 0.22, 3.45 + fortLv * 0.24, 1.1, 8),
        plinthMat
      );
      towerBase.position.set(cx, 0.55, cz);
      towerBase.receiveShadow = true;
      group.add(towerBase);

      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(2.35 + fortLv * 0.18, 2.85 + fortLv * 0.22, towerHeight, 8),
        bastionMat
      );
      tower.position.set(cx, towerHeight * 0.5 + 0.5, cz);
      tower.castShadow = true;
      tower.receiveShadow = true;
      group.add(tower);

      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(2.75 + fortLv * 0.2, 2.5 + fortLv * 0.18, 0.72 + fortLv * 0.08, 8),
        steelTrimMat
      );
      collar.position.set(cx, towerHeight + 0.65, cz);
      group.add(collar);

      const emberBowl = new THREE.Mesh(
        new THREE.SphereGeometry(0.75 + fortLv * 0.06, 10, 8),
        emberMat
      );
      emberBowl.position.set(cx, towerHeight + 1.25, cz);
      group.add(emberBowl);

      const jewel = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.84 + fortLv * 0.1, 0),
        beaconMat
      );
      jewel.position.set(cx, towerHeight + 2.55, cz);
      group.add(jewel);
    }
  }

  // Interior Stone Courtyard Plaza & 4 Cardinal Causeways connecting Capital to Gates
  const cobbleMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    map: makeCanvasTex(getCobbleCanvas(), 6, 6),
    roughness: 0.86,
    metalness: 0.08,
  });
  const courtyard = new THREE.Mesh(
    new THREE.CylinderGeometry(15.5, 16.2, 0.12, 16),
    cobbleMat
  );
  courtyard.position.y = 0.06;
  courtyard.receiveShadow = true;
  group.add(courtyard);

  const causewayLen = Math.max(12, halfExtent - 11);
  const causewayMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    map: makeCanvasTex(getCobbleCanvas(), 2, 5),
    roughness: 0.86,
    metalness: 0.08,
  });
  for (let d = 0; d < 4; d += 1) {
    const a = (d * Math.PI) / 2;
    const roadStrip = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.08, causewayLen),
      causewayMat
    );
    const midDist = 11 + causewayLen * 0.5;
    roadStrip.position.set(Math.sin(a) * midDist, 0.04, Math.cos(a) * midDist);
    roadStrip.rotation.y = a;
    roadStrip.receiveShadow = true;
    group.add(roadStrip);
  }

  // Glowing Territory Boundary Ring just outside the perimeter plinth
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(halfExtent * 0.94, halfExtent * 0.97, 48),
    new THREE.MeshBasicMaterial({
      color: trimColorHex,
      transparent: true,
      opacity: 0.42 + fortLv * 0.05,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.07;
  group.add(ring);

  const nextMilestone = (expansionTier + 1) * 100;
  const bannerTex = createWorldTagTexture(
    kingdomName.toUpperCase(),
    `Reino · ${safeCount}/${nextMilestone} nodos (Exp.${expansionTier}) · Muralla Nv.${fortLv}`,
    accentCss
  );
  const banner = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: bannerTex,
      transparent: true,
      depthWrite: false,
    })
  );
  banner.position.set(0, 14.5 + fortLv * 0.9, 0);
  banner.scale.set(13.5, 3.4, 1);
  group.add(banner);

  return { group, wallRadius: halfExtent, segmentCount: totalSegments, expansionTier };
}

export interface DimensionStadiumParts {
  root: THREE.Group;
  duelRing: THREE.Mesh;
  arenaRadius: number;
  rxInner: number;
  rzInner: number;
  rxOuter: number;
  rzOuter: number;
  gateHalfWidth: number;
  gateRoots: THREE.Group[];
  interiorGroup: THREE.Group;
  exteriorShell: THREE.Group;
  setInteriorOpen: (open: boolean) => void;
}

export function buildDimensionStadiumMesh(
  style: 'moderno' | 'romano' | 'futurista' | 'anfiteatro' | 'supremo',
  name: string,
  subtitle: string,
  accentHex: number,
  accentCss: string
): DimensionStadiumParts {
  const root = new THREE.Group();

  const mats: ColiseumMaterials = {
    concreteMat: new THREE.MeshStandardMaterial({
      color: 0x64748b,
      map: makeCanvasTex(getAshlarCanvas(), 3, 2),
      roughness: 0.78,
      metalness: 0.14,
    }),
    darkConcreteMat: new THREE.MeshStandardMaterial({
      color: 0x334155,
      map: makeCanvasTex(getTitaniumPanelCanvas(), 2, 1),
      roughness: 0.76,
      metalness: 0.28,
    }),
    seatMat: new THREE.MeshStandardMaterial({
      color: accentHex,
      roughness: 0.48,
      metalness: 0.3,
    }),
    metalMat: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.26,
      metalness: 0.88,
    }),
    floodBulbMat: new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: new THREE.Color(0xfef08a),
      emissiveIntensity: 1.55,
    }),
    travertineMat: new THREE.MeshStandardMaterial({
      color: 0xe7d9c2,
      map: makeCanvasTex(getTravertineCanvas(), 3, 2),
      roughness: 0.76,
      metalness: 0.08,
    }),
    terracottaMat: new THREE.MeshStandardMaterial({
      color: 0xb86048,
      map: makeCanvasTex(getTerracottaCanvas(), 3, 2),
      roughness: 0.82,
      metalness: 0.06,
    }),
    titaniumMat: new THREE.MeshStandardMaterial({
      color: 0x334155,
      map: makeCanvasTex(getTitaniumPanelCanvas(), 2, 2),
      roughness: 0.28,
      metalness: 0.86,
    }),
    neonCyanMat: new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: new THREE.Color(accentHex),
      emissiveIntensity: 1.55,
      roughness: 0.2,
      metalness: 0.52,
    }),
  };

  const built =
    style === 'moderno'
      ? buildModernStadium(mats)
      : style === 'romano'
        ? buildRomanColiseum(mats)
        : style === 'anfiteatro'
          ? buildOpenAmphitheater(mats)
          : buildFuturisticColiseum(mats);

  // Strip heavy SpotLights so 5 Arenas render smoothly alongside 100k map
  const lightsToRemove: THREE.Object3D[] = [];
  built.group.traverse((obj) => {
    if (obj instanceof THREE.SpotLight) {
      lightsToRemove.push(obj);
      if (obj.target) lightsToRemove.push(obj.target);
    }
  });
  for (const l of lightsToRemove) {
    built.group.remove(l);
  }

  // Much more imposing monumental scale
  const baseScale = style === 'supremo' ? 0.92 : 0.78;
  const arenaScale = style === 'supremo' ? 1.48 : 1.24;
  const scaleRatio = arenaScale / baseScale;
  built.group.scale.setScalar(arenaScale);

  // Exact inner/outer elliptical stand & coliseum wall bounds scaled proportionally
  const rxInner =
    (style === 'moderno'
      ? 37.5
      : style === 'romano'
        ? 39.0
        : style === 'anfiteatro'
          ? 35.5
          : style === 'supremo'
            ? 42.8
            : 36.2) * scaleRatio;
  const rzInner =
    (style === 'moderno'
      ? 26.8
      : style === 'romano'
        ? 28.2
        : style === 'anfiteatro'
          ? 35.5
          : style === 'supremo'
            ? 42.8
            : 36.2) * scaleRatio;
  const rxOuter =
    (style === 'moderno'
      ? 45.8
      : style === 'romano'
        ? 49.5
        : style === 'anfiteatro'
          ? 44.5
          : style === 'supremo'
            ? 53.5
            : 45.5) * scaleRatio;
  const rzOuter =
    (style === 'moderno'
      ? 35.5
      : style === 'romano'
        ? 38.8
        : style === 'anfiteatro'
          ? 44.5
          : style === 'supremo'
            ? 53.5
            : 45.5) * scaleRatio;
  const gateHalfWidth = 5.4;

  // Interior Group (Grandstands, Arena Floor Pitch, Duel Ring, Center Pedestal) — hidden until "Entrar al Estadio"
  const interiorGroup = new THREE.Group();
  interiorGroup.add(built.group);

  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: makeCanvasTex(getArenaSurfaceCanvas(style, accentCss), 1, 1),
    roughness: style === 'futurista' || style === 'supremo' ? 0.54 : 0.86,
    metalness: style === 'futurista' || style === 'supremo' ? 0.32 : 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const floorGeo =
    style === 'moderno'
      ? new THREE.PlaneGeometry(88 * arenaScale, 58 * arenaScale)
      : new THREE.CircleGeometry(45 * arenaScale, 48);
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0.04;
  floorMesh.receiveShadow = true;
  interiorGroup.add(floorMesh);

  // Glowing Double Concentric Combat Duel Rings
  const duelRing = new THREE.Mesh(
    new THREE.RingGeometry(15.5, 18.2, 56),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  duelRing.rotation.x = -Math.PI / 2;
  duelRing.position.y = 0.09;
  interiorGroup.add(duelRing);

  const outerArenaRing = new THREE.Mesh(
    new THREE.RingGeometry(28.5, 29.4, 64),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  outerArenaRing.rotation.x = -Math.PI / 2;
  outerArenaRing.position.y = 0.085;
  interiorGroup.add(outerArenaRing);

  // Inner Victory Pedestal Marker
  const centerDisc = new THREE.Mesh(
    new THREE.RingGeometry(3.4, 4.6, 36),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  centerDisc.rotation.x = -Math.PI / 2;
  centerDisc.position.y = 0.095;
  interiorGroup.add(centerDisc);

  // 4 Corner Arena Braziers flanking the interior duel zone
  const flameConeMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(0xf97316),
    emissiveIntensity: 1.75,
    roughness: 0.2,
  });
  for (let b = 0; b < 4; b += 1) {
    const ba = (b / 4) * Math.PI * 2 + Math.PI / 4;
    const bx = Math.cos(ba) * 26;
    const bz = Math.sin(ba) * 22;
    const brazPed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.35, 3.2, 8),
      mats.darkConcreteMat
    );
    brazPed.position.set(bx, 1.6, bz);
    brazPed.castShadow = true;
    interiorGroup.add(brazPed);

    const brazFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.88, 2.2, 6),
      flameConeMat
    );
    brazFlame.position.set(bx, 4.2, bz);
    interiorGroup.add(brazFlame);
  }

  interiorGroup.visible = false;
  root.add(interiorGroup);

  // Imposing Opaque Exterior Bank-Temple Fortress Facade & Colonnade Pillars (visible ONLY from outside)
  const exteriorShell = new THREE.Group();
  const shellWallMat = new THREE.MeshStandardMaterial({
    color: style === 'romano' ? 0xd9c2a2 : style === 'supremo' ? 0x2b1533 : 0x1a2840,
    map: makeCanvasTex(
      style === 'romano'
        ? getTravertineCanvas()
        : style === 'futurista' || style === 'supremo'
          ? getTitaniumPanelCanvas()
          : getAshlarCanvas(),
      6,
      2
    ),
    roughness: style === 'romano' ? 0.68 : 0.48,
    metalness: style === 'romano' ? 0.14 : 0.72,
    side: THREE.DoubleSide,
  });
  const shellDomeMat = new THREE.MeshStandardMaterial({
    color: style === 'romano' ? 0x9a3d1e : style === 'supremo' ? 0x1d1130 : 0x0f1b32,
    map: makeCanvasTex(
      style === 'romano' ? getTerracottaCanvas() : getTitaniumPanelCanvas(),
      4,
      2
    ),
    roughness: 0.46,
    metalness: style === 'romano' ? 0.25 : 0.72,
    side: THREE.DoubleSide,
  });
  const pillarMarbleMat = new THREE.MeshStandardMaterial({
    color: style === 'romano' ? 0xefe3ce : 0xe2e8f0,
    map: makeCanvasTex(getTravertineCanvas(), 1, 3),
    roughness: 0.54,
    metalness: 0.14,
  });
  const pillarPlinthMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    map: makeCanvasTex(getAshlarCanvas(), 3, 1),
    roughness: 0.74,
    metalness: 0.3,
  });
  const wallHeight = style === 'supremo' ? 38 : 30;

  // Grounding contact shadow ring
  exteriorShell.add(createContactShadowDisc(Math.max(rxOuter, rzOuter) * 2.55, 0.46));

  // Two-tier stepped classical plinth skirting the arena wall
  const baseLowerSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.16, 1.4, 40, 1, false),
    pillarPlinthMat
  );
  baseLowerSkirt.scale.set(rxOuter, 1, rzOuter);
  baseLowerSkirt.position.y = 0.7;
  baseLowerSkirt.receiveShadow = true;
  exteriorShell.add(baseLowerSkirt);

  const baseSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 1.11, 2.8, 36, 1, false),
    pillarPlinthMat
  );
  baseSkirt.scale.set(rxOuter, 1, rzOuter);
  baseSkirt.position.y = 2.1;
  baseSkirt.receiveShadow = true;
  exteriorShell.add(baseSkirt);

  const outerRingWall = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1.03, wallHeight, 40, 1, false),
    shellWallMat
  );
  outerRingWall.scale.set(rxOuter, 1, rzOuter);
  outerRingWall.position.y = wallHeight * 0.5;
  outerRingWall.castShadow = true;
  outerRingWall.receiveShadow = true;
  exteriorShell.add(outerRingWall);

  // Monumental Exterior Colonnade (28 fluted pillars + bases + capitals + mid-bay warm sconces)
  const colonnadeCount = 28;
  const colShaftH = wallHeight - 3.6;
  const colDummy = new THREE.Object3D();
  const colBaseInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(3.8, 2.2, 3.8),
    pillarPlinthMat,
    colonnadeCount
  );
  const colShaftInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(1.22, 1.52, colShaftH, 14),
    pillarMarbleMat,
    colonnadeCount
  );
  const colCapInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(2.1, 1.28, 2.0, 12),
    mats.metalMat,
    colonnadeCount
  );
  const bayLightInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.2, 9.5, 0.55),
    mats.neonCyanMat,
    colonnadeCount
  );
  colBaseInst.castShadow = true;
  colShaftInst.castShadow = true;
  colCapInst.castShadow = true;

  for (let ci = 0; ci < colonnadeCount; ci += 1) {
    const ang = (ci / colonnadeCount) * Math.PI * 2;
    const cx = Math.cos(ang) * (rxOuter + 2.4);
    const cz = Math.sin(ang) * (rzOuter + 2.4);
    const rotY = -ang;

    colDummy.position.set(cx, 1.1, cz);
    colDummy.rotation.set(0, rotY, 0);
    colDummy.updateMatrix();
    colBaseInst.setMatrixAt(ci, colDummy.matrix);

    colDummy.position.set(cx, 2.2 + colShaftH * 0.5, cz);
    colDummy.updateMatrix();
    colShaftInst.setMatrixAt(ci, colDummy.matrix);

    colDummy.position.set(cx, 2.2 + colShaftH + 1.0, cz);
    colDummy.updateMatrix();
    colCapInst.setMatrixAt(ci, colDummy.matrix);

    // Mid-bay illuminated lancet arch strip between columns
    const bayAng = ang + Math.PI / colonnadeCount;
    const bx = Math.cos(bayAng) * (rxOuter + 1.1);
    const bz = Math.sin(bayAng) * (rzOuter + 1.1);
    colDummy.position.set(bx, wallHeight * 0.54, bz);
    colDummy.rotation.set(0, -bayAng + Math.PI / 2, 0);
    colDummy.updateMatrix();
    bayLightInst.setMatrixAt(ci, colDummy.matrix);
  }
  colBaseInst.computeBoundingSphere();
  colShaftInst.computeBoundingSphere();
  colCapInst.computeBoundingSphere();
  bayLightInst.computeBoundingSphere();
  exteriorShell.add(colBaseInst);
  exteriorShell.add(colShaftInst);
  exteriorShell.add(colCapInst);
  exteriorShell.add(bayLightInst);

  // Classical Upper Entablature Cornice Ring resting atop the 28 pillars
  const entablatureRing = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.044, 12, 56),
    pillarMarbleMat
  );
  entablatureRing.rotation.x = Math.PI / 2;
  entablatureRing.scale.set(rxOuter + 2.4, rzOuter + 2.4, 1.45);
  entablatureRing.position.y = wallHeight + 0.35;
  exteriorShell.add(entablatureRing);

  // Crowned Vault Dome sealing off the interior + Structural Meridian Ribs + Oculus Lantern
  const domeRoof = new THREE.Mesh(
    new THREE.SphereGeometry(1, 36, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
    shellDomeMat
  );
  domeRoof.scale.set(rxOuter * 0.99, wallHeight * 0.58, rzOuter * 0.99);
  domeRoof.position.y = wallHeight * 0.92;
  exteriorShell.add(domeRoof);

  for (let mr = 0; mr < 4; mr += 1) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.018, 8, 48, Math.PI),
      mats.metalMat
    );
    rib.position.y = wallHeight * 0.92;
    rib.rotation.y = (mr * Math.PI) / 4;
    const avgR = (rxOuter + rzOuter) * 0.5 * 1.005;
    rib.scale.set(avgR, wallHeight * 0.59, avgR);
    exteriorShell.add(rib);
  }

  // Luminous Apex Oculus Lantern Crown
  const oculusBase = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 8.6, 3.6, 12),
    pillarMarbleMat
  );
  oculusBase.position.y = wallHeight * 1.48;
  exteriorShell.add(oculusBase);

  const oculusBeacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(4.2, 0),
    mats.neonCyanMat
  );
  oculusBeacon.position.y = wallHeight * 1.48 + 5.8;
  exteriorShell.add(oculusBeacon);

  // Glowing Crown Halo & 8 Monumental Obelisk Columns with Heraldic Banner Pennants around the upper rim
  const crownHalo = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.025, 10, 56),
    mats.neonCyanMat
  );
  crownHalo.rotation.x = Math.PI / 2;
  crownHalo.scale.set(rxOuter * 1.04, rzOuter * 1.04, 1);
  crownHalo.position.y = wallHeight * 0.98;
  exteriorShell.add(crownHalo);

  const pylonColGeo = new THREE.CylinderGeometry(1.55, 1.95, wallHeight + 16, 12);
  const spireGeo = new THREE.ConeGeometry(2.6, 12, 6);
  const bannerClothGeo = new THREE.BoxGeometry(0.32, 11.5, 4.4);
  for (let pi = 0; pi < 8; pi += 1) {
    const ang = (pi / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(ang) * (rxOuter + 2.5);
    const pz = Math.sin(ang) * (rzOuter + 2.5);
    const pylon = new THREE.Mesh(pylonColGeo, pillarMarbleMat);
    pylon.position.set(px, (wallHeight + 16) * 0.5, pz);
    pylon.castShadow = true;
    exteriorShell.add(pylon);

    const spire = new THREE.Mesh(spireGeo, mats.neonCyanMat);
    spire.position.set(px, wallHeight + 22, pz);
    exteriorShell.add(spire);

    const pennant = new THREE.Mesh(bannerClothGeo, mats.seatMat);
    pennant.position.set(
      Math.cos(ang) * (rxOuter + 5.2),
      wallHeight + 7.5,
      Math.sin(ang) * (rzOuter + 5.2)
    );
    pennant.rotation.y = -ang + Math.PI / 2;
    exteriorShell.add(pennant);
  }

  // Exterior Dimension Seal label
  const closedBannerTex = createWorldTagTexture(
    `${name.toUpperCase()} · COLISEO SELLADO`,
    'Presiona "Entrar al Estadio" para revelar la arena interior',
    accentCss
  );
  const closedBanner = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: closedBannerTex,
      transparent: true,
      depthWrite: false,
    })
  );
  closedBanner.position.set(0, wallHeight + 24, 0);
  closedBanner.scale.set(26, 6.2, 1);
  exteriorShell.add(closedBanner);

  exteriorShell.visible = true;
  root.add(exteriorShell);

  // North & South Dimension Doors as Grand Bank-Temple Porticos with Twin Fluted Pillars & Pediment
  const gateRoots: THREE.Group[] = [];
  const portalMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const doorArchGeo = new THREE.BoxGeometry(17.5, 1.9, 4.2);
  const doorPillarShaftGeo = new THREE.CylinderGeometry(0.82, 1.02, 11.4, 14);
  const doorPillarBaseGeo = new THREE.BoxGeometry(2.5, 1.1, 2.5);
  const doorPillarCapGeo = new THREE.CylinderGeometry(1.38, 0.86, 1.1, 12);
  const thresholdGeo = new THREE.BoxGeometry(14.5, 0.36, 18.0);
  const gatePedShape = new THREE.Shape();
  gatePedShape.moveTo(-9.2, 0);
  gatePedShape.lineTo(9.2, 0);
  gatePedShape.lineTo(0, 3.4);
  gatePedShape.closePath();
  const gatePedGeo = new THREE.ExtrudeGeometry(gatePedShape, {
    depth: 3.4,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.2,
    bevelSegments: 2,
  });

  for (const dir of [1, -1]) {
    const gateGroup = new THREE.Group();
    const zPos = dir * (rzOuter + 1.2);
    gateGroup.position.set(0, 0, zPos);

    const threshold = new THREE.Mesh(thresholdGeo, pillarMarbleMat);
    threshold.position.set(0, 0.18, -dir * 3.0);
    gateGroup.add(threshold);

    const thresholdGlow = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 0.12, 16.5),
      mats.neonCyanMat
    );
    thresholdGlow.position.set(0, 0.38, -dir * 3.0);
    gateGroup.add(thresholdGlow);

    // 4 Monumental Portico Pillars (inner & outer pair flanking the gate)
    const gatePillarOffsets: [number, number][] = [
      [-gateHalfWidth - 0.95, 0.9],
      [-gateHalfWidth - 2.65, -0.9],
      [gateHalfWidth + 0.95, 0.9],
      [gateHalfWidth + 2.65, -0.9],
    ];
    for (const [gx, gz] of gatePillarOffsets) {
      const pBase = new THREE.Mesh(doorPillarBaseGeo, pillarPlinthMat);
      pBase.position.set(gx, 0.55, gz);
      pBase.castShadow = true;
      gateGroup.add(pBase);

      const pShaft = new THREE.Mesh(doorPillarShaftGeo, pillarMarbleMat);
      pShaft.position.set(gx, 1.1 + 5.7, gz);
      pShaft.castShadow = true;
      gateGroup.add(pShaft);

      const pCap = new THREE.Mesh(doorPillarCapGeo, mats.metalMat);
      pCap.position.set(gx, 12.95, gz);
      gateGroup.add(pCap);
    }

    const lintel = new THREE.Mesh(doorArchGeo, pillarMarbleMat);
    lintel.position.set(0, 14.2, 0);
    lintel.castShadow = true;
    gateGroup.add(lintel);

    const pediment = new THREE.Mesh(gatePedGeo, pillarMarbleMat);
    pediment.position.set(0, 15.15, -1.7);
    pediment.castShadow = true;
    gateGroup.add(pediment);

    // Accent frieze strip across triumphal portico lintel
    const lintelTrim = new THREE.Mesh(
      new THREE.BoxGeometry(17.8, 0.42, 4.42),
      mats.neonCyanMat
    );
    lintelTrim.position.set(0, 13.45, 0);
    gateGroup.add(lintelTrim);

    // Twin flaming approach braziers flanking each stadium gate
    for (const side of [-1, 1]) {
      const bPed = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.35, 3.0, 8),
        pillarPlinthMat
      );
      bPed.position.set(side * (gateHalfWidth + 4.4), 1.5, dir * 3.6);
      bPed.castShadow = true;
      gateGroup.add(bPed);

      const bFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.85, 2.2, 6),
        flameConeMat
      );
      bFlame.position.set(side * (gateHalfWidth + 4.4), 4.05, dir * 3.6);
      gateGroup.add(bFlame);
    }

    const portalVeil = new THREE.Mesh(
      new THREE.PlaneGeometry(gateHalfWidth * 1.9, 11.8),
      portalMat
    );
    portalVeil.position.set(0, 6.1, 0);
    gateGroup.add(portalVeil);

    const gateTagTex = createWorldTagTexture(
      `PUERTA · ${dir > 0 ? 'SUR' : 'NORTE'}`,
      `Entrar al Estadio · ${name}`,
      accentCss
    );
    const gateSpr = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: gateTagTex,
        transparent: true,
        depthWrite: false,
      })
    );
    gateSpr.position.set(0, 20.5, 0);
    gateSpr.scale.set(14.5, 3.5, 1);
    gateGroup.add(gateSpr);

    root.add(gateGroup);
    gateRoots.push(gateGroup);
  }

  // Floating Overhead Stadium Title Tag (high above dome/arena)
  const tagTex = createWorldTagTexture(
    name.toUpperCase(),
    subtitle,
    accentCss
  );
  const banner = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tagTex,
      transparent: true,
      depthWrite: false,
    })
  );
  banner.position.set(0, wallHeight + 32, 0);
  banner.scale.set(24, 6, 1);
  root.add(banner);

  const setInteriorOpen = (open: boolean) => {
    interiorGroup.visible = open;
    exteriorShell.visible = !open;
  };

  return {
    root,
    duelRing,
    arenaRadius: Math.round(38 * arenaScale),
    rxInner,
    rzInner,
    rxOuter,
    rzOuter,
    gateHalfWidth,
    gateRoots,
    interiorGroup,
    exteriorShell,
    setInteriorOpen,
  };
}

export interface LegendaryRelicMeshParts {
  root: THREE.Group;
  coreMesh: THREE.Mesh;
  haloMesh: THREE.Mesh;
}

export function buildLegendaryRelicMesh(): LegendaryRelicMeshParts {
  const root = new THREE.Group();

  const basePedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.9, 2.5, 0.7, 8),
    new THREE.MeshStandardMaterial({
      color: 0x312e81,
      roughness: 0.35,
      metalness: 0.75,
    })
  );
  basePedestal.position.y = 0.35;
  root.add(basePedestal);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 0.9,
    roughness: 0.22,
    metalness: 0.9,
  });

  const coreMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.35, 0),
    goldMat
  );
  coreMesh.position.y = 2.4;
  root.add(coreMesh);

  const haloMesh = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.14, 10, 32),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: new THREE.Color(0x22d3ee),
      emissiveIntensity: 1.4,
    })
  );
  haloMesh.position.y = 2.4;
  root.add(haloMesh);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.85, 65, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beam.position.y = 32.5;
  root.add(beam);

  const tagTex = createWorldTagTexture(
    '★ RELIQUIA LEGENDARIA',
    'Al azar: Recursos masivos o Tropas Élite',
    '#fde047'
  );
  const spr = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tagTex,
      transparent: true,
      depthWrite: false,
    })
  );
  spr.position.y = 5.4;
  spr.scale.set(9.2, 2.3, 1);
  root.add(spr);

  return { root, coreMesh, haloMesh };
}

export interface ReincarnationFountainMeshParts {
  root: THREE.Group;
  prismMesh: THREE.Mesh;
  haloMesh: THREE.Mesh;
  poolMesh: THREE.Mesh;
}

export function buildReincarnationFountainMesh(
  name: string,
  accentHex: number,
  accentCss: string
): ReincarnationFountainMeshParts {
  const root = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.72,
    metalness: 0.25,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.32,
    metalness: 0.78,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.15,
    roughness: 0.22,
    metalness: 0.65,
  });

  // Stepped pale-stone & obsidian circular sanctuary steps
  const stepMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.68,
    metalness: 0.16,
  });
  const outerPlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(7.6, 8.6, 0.52, 32),
    stoneMat
  );
  outerPlinth.position.y = 0.26;
  outerPlinth.receiveShadow = true;
  outerPlinth.castShadow = true;
  root.add(outerPlinth);

  const midStep = new THREE.Mesh(
    new THREE.CylinderGeometry(6.7, 7.3, 0.48, 32),
    stepMat
  );
  midStep.position.y = 0.72;
  midStep.receiveShadow = true;
  root.add(midStep);

  const basinRim = new THREE.Mesh(
    new THREE.TorusGeometry(5.6, 0.56, 14, 36),
    trimMat
  );
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.y = 1.12;
  basinRim.castShadow = true;
  root.add(basinRim);

  // Luminous Golden-Turquoise Reincarnation Pool
  const poolMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(5.35, 5.35, 0.34, 36),
    new THREE.MeshStandardMaterial({
      color: 0x99f6e4,
      emissive: new THREE.Color(0x5eead4),
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.35,
    })
  );
  poolMesh.position.y = 0.92;
  root.add(poolMesh);

  // Central Golden Pedestal inside basin
  const centerPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.65, 1.85, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: new THREE.Color(0xfbbf24),
      emissiveIntensity: 1.25,
      roughness: 0.25,
      metalness: 0.65,
    })
  );
  centerPedestal.position.y = 1.75;
  root.add(centerPedestal);

  // 3 Allied Invocator Pillars (120° apart) holding Oricalco orbs
  const pillarGeo = new THREE.CylinderGeometry(0.45, 0.68, 6.2, 8);
  const orbGeo = new THREE.OctahedronGeometry(0.65, 0);
  for (let i = 0; i < 3; i += 1) {
    const ang = (i / 3) * Math.PI * 2;
    const px = Math.cos(ang) * 6.4;
    const pz = Math.sin(ang) * 6.4;

    const pillar = new THREE.Mesh(pillarGeo, stoneMat);
    pillar.position.set(px, 3.3, pz);
    pillar.castShadow = true;
    root.add(pillar);

    const orb = new THREE.Mesh(orbGeo, glowMat);
    orb.position.set(px, 7.1, pz);
    root.add(orb);
  }

  // Central Soul Prism & Rotating Halo
  const prismMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.55, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: new THREE.Color(0xfde047),
      emissiveIntensity: 1.55,
      roughness: 0.14,
      metalness: 0.85,
    })
  );
  prismMesh.position.y = 4.6;
  root.add(prismMesh);

  const haloMesh = new THREE.Mesh(
    new THREE.TorusGeometry(2.75, 0.16, 10, 36),
    glowMat
  );
  haloMesh.position.y = 4.6;
  root.add(haloMesh);

  // Dual Concentric Luminous Light Columns (inner radiant core + outer golden-mist veil)
  const innerBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.35, 64, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  innerBeam.position.y = 32;
  root.add(innerBeam);

  const outerBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.9, 58, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  outerBeam.position.y = 29;
  root.add(outerBeam);

  const tagTex = createWorldTagTexture(
    `FUENTE · ${name.toUpperCase()}`,
    'Reencarnación: 3 Aliados · 100 Ori · 3 Dones',
    accentCss
  );
  const spr = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tagTex,
      transparent: true,
      depthWrite: false,
    })
  );
  spr.position.y = 10.6;
  spr.scale.set(14, 3.4, 1);
  root.add(spr);

  return { root, prismMesh, haloMesh, poolMesh };
}

export interface KingdomCapitalDomeParts {
  root: THREE.Group;
  altarCrystal: THREE.Mesh;
  ringMesh: THREE.Mesh;
}

/**
 * Builds the Kingdom's central Capital structure ("cúpula pequeña"):
 * a stepped medieval basalt plinth, 6 steel-and-stone arches, a small
 * ribbed translucent crystal dome with golden meridian ribs & spire,
 * and an inner luminous Resource Treasury Altar for physical cargo delivery.
 */
export type KingdomCapitalVariant = 'j1' | 'j2';

/**
 * Builds the Kingdom Capital landmark mesh:
 * - Variant 'j1': Sovereign Crystal Dome — stepped octagonal ashlar plinth,
 *   8 guard orbs, 6 colonnade pillars, translucent geodesic dome with golden
 *   meridian ribs & spire, and octagonal Resource Treasury Altar.
 * - Variant 'j2': Solar Obsidian Bastion Citadel — chamfered dark-iron plinth,
 *   4 corner battlement towers with flame braziers, heavy bronze buttress arches,
 *   faceted golden-amber Crown Spire Pyramid canopy, and twin-gyro Forge Core.
 */
export function buildKingdomCapitalDomeMesh(
  accentHex: number,
  accentCss: string,
  kingdomName: string,
  isSoftwareGl = false,
  variant: KingdomCapitalVariant = 'j1'
): KingdomCapitalDomeParts {
  const root = new THREE.Group();

  if (variant === 'j2') {
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      map: makeCanvasTex(getAshlarCanvas(), 3, 2),
      roughness: 0.62,
      metalness: 0.42,
    });
    const bronzeTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.28,
      metalness: 0.86,
    });
    const goldEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.22,
      metalness: 0.92,
    });
    const forgeGlowMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: new THREE.Color(accentHex),
      emissiveIntensity: 1.65,
      roughness: 0.16,
      metalness: 0.68,
    });

    const contactShadow = createContactShadowDisc(16.2, 0.5);
    contactShadow.position.y = 0.02;
    root.add(contactShadow);

    const apronBeaconRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.5, 0.14, 8, 48),
      forgeGlowMat
    );
    apronBeaconRing.rotation.x = Math.PI / 2;
    apronBeaconRing.position.y = 0.1;
    root.add(apronBeaconRing);

    // 1. Stepped Square-Chamfered Obsidian Fortress Plinth
    const outerBastionBase = new THREE.Mesh(
      new THREE.CylinderGeometry(7.1, 7.8, 0.68, 4),
      obsidianMat
    );
    outerBastionBase.position.y = 0.34;
    outerBastionBase.rotation.y = Math.PI / 4;
    outerBastionBase.receiveShadow = true;
    outerBastionBase.castShadow = true;
    root.add(outerBastionBase);

    const innerWarDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(5.15, 5.65, 0.56, 6),
      bronzeTrimMat
    );
    innerWarDeck.position.y = 0.96;
    innerWarDeck.receiveShadow = true;
    innerWarDeck.castShadow = true;
    root.add(innerWarDeck);

    // 4 Corner Bastion Towers with Flame Braziers
    for (let ct = 0; ct < 4; ct += 1) {
      const ca = (ct * Math.PI) / 2 + Math.PI / 4;
      const tx = Math.cos(ca) * 6.45;
      const tz = Math.sin(ca) * 6.45;

      const towerBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 3.8, 1.45),
        obsidianMat
      );
      towerBody.position.set(tx, 1.9, tz);
      towerBody.rotation.y = -ca;
      towerBody.castShadow = true;
      towerBody.receiveShadow = true;
      root.add(towerBody);

      const towerCollar = new THREE.Mesh(
        new THREE.BoxGeometry(1.72, 0.34, 1.72),
        bronzeTrimMat
      );
      towerCollar.position.set(tx, 3.92, tz);
      towerCollar.rotation.y = -ca;
      root.add(towerCollar);

      const brazierFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.95, 5),
        forgeGlowMat
      );
      brazierFlame.position.set(tx, 4.55, tz);
      root.add(brazierFlame);
    }

    // 4 Sloped Flying Buttresses supporting the Faceted Pyramid Canopy
    for (let fb = 0; fb < 4; fb += 1) {
      const ba = (fb * Math.PI) / 2;
      const buttress = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 4.2, 1.25),
        obsidianMat
      );
      buttress.position.set(Math.cos(ba) * 3.85, 2.75, Math.sin(ba) * 3.85);
      buttress.rotation.y = -ba;
      buttress.rotation.z = 0.24;
      buttress.castShadow = true;
      root.add(buttress);

      const ribStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 4.3, 0.36),
        goldEdgeMat
      );
      ribStrip.position.set(Math.cos(ba) * 3.95, 2.8, Math.sin(ba) * 3.95);
      ribStrip.rotation.y = -ba;
      ribStrip.rotation.z = 0.24;
      root.add(ribStrip);
    }

    // Hexagonal Citadel Crown Collar
    const crownCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(3.85, 4.15, 0.45, 6),
      bronzeTrimMat
    );
    crownCollar.position.y = 4.65;
    crownCollar.castShadow = true;
    root.add(crownCollar);

    // 2. Faceted Amber Crystal Pyramid Canopy (Visibly distinct from J1's round dome)
    const pyramidCanopyMat = isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          roughness: 0.18,
          metalness: 0.32,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xfef3c7,
          roughness: 0.12,
          metalness: 0.12,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          ior: 1.52,
          transparent: true,
          opacity: 0.38,
          depthWrite: false,
        });

    const pyramidRoof = new THREE.Mesh(
      new THREE.ConeGeometry(3.85, 4.15, 6),
      pyramidCanopyMat
    );
    pyramidRoof.position.y = 6.92;
    pyramidRoof.renderOrder = 2;
    root.add(pyramidRoof);

    // 6 Golden Pyramid Edge Ribs
    for (let pr = 0; pr < 6; pr += 1) {
      const pa = (pr / 6) * Math.PI * 2;
      const edge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.1, 5.5, 6),
        goldEdgeMat
      );
      edge.position.set(Math.cos(pa) * 1.9, 6.85, Math.sin(pa) * 1.9);
      edge.rotation.z = Math.cos(pa) * 0.72;
      edge.rotation.x = -Math.sin(pa) * 0.72;
      root.add(edge);
    }

    // Twin-Blade War Crown Finial
    const apexRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.11, 8, 18),
      goldEdgeMat
    );
    apexRing.position.y = 9.35;
    root.add(apexRing);

    const apexNeedle = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 1.55, 4),
      goldEdgeMat
    );
    apexNeedle.position.y = 10.15;
    root.add(apexNeedle);

    // 3. Inner Solar Forge Core + Gyro Ring
    const anvilBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.65, 1.25, 6),
      obsidianMat
    );
    anvilBase.position.y = 1.62;
    root.add(anvilBase);

    const altarCrystal = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.88, 0),
      forgeGlowMat
    );
    altarCrystal.position.y = 3.05;
    root.add(altarCrystal);

    const ringMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.7, 0.085, 8, 24),
      goldEdgeMat
    );
    ringMesh.rotation.x = Math.PI / 2.6;
    ringMesh.position.y = 3.05;
    root.add(ringMesh);

    const plaqueTex = createWorldTagTexture(
      `CAPITAL J2 · ${kingdomName.toUpperCase()}`,
      'Ciudadela Bastión · Jugador 2',
      accentCss
    );
    const plaque = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: plaqueTex,
        transparent: true,
        depthWrite: false,
      })
    );
    plaque.position.set(0, 11.4, 0);
    plaque.scale.set(12.8, 3.1, 1);
    root.add(plaque);

    return { root, altarCrystal, ringMesh };
  }

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    map: makeCanvasTex(getAshlarCanvas(), 3, 2),
    roughness: 0.72,
    metalness: 0.22,
  });
  const trimSteelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.26,
    metalness: 0.84,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.22,
    metalness: 0.9,
  });
  const crystalGlowMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.55,
    roughness: 0.16,
    metalness: 0.65,
  });

  // Soft contact shadow disc flush on ground
  const contactShadow = createContactShadowDisc(15.0, 0.45);
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  const apronBeaconRing = new THREE.Mesh(
    new THREE.TorusGeometry(8.8, 0.14, 8, 48),
    crystalGlowMat
  );
  apronBeaconRing.rotation.x = Math.PI / 2;
  apronBeaconRing.position.y = 0.1;
  root.add(apronBeaconRing);

  // 1. Stepped Octagonal Ashlar Plinth + Outer Citadel Dwarf-Wall Ring
  const plinthOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(5.9, 6.6, 0.55, 8),
    stoneMat
  );
  plinthOuter.position.y = 0.275;
  plinthOuter.receiveShadow = true;
  plinthOuter.castShadow = true;
  root.add(plinthOuter);

  const plinthInner = new THREE.Mesh(
    new THREE.CylinderGeometry(4.5, 4.95, 0.52, 8),
    trimSteelMat
  );
  plinthInner.position.y = 0.81;
  plinthInner.receiveShadow = true;
  plinthInner.castShadow = true;
  root.add(plinthInner);

  // 8 Citadel Guard Pillars around Capital apron
  for (let gp = 0; gp < 8; gp += 1) {
    const ga = (gp / 8) * Math.PI * 2 + Math.PI / 8;
    const guardPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.36, 1.85, 8),
      stoneMat
    );
    guardPost.position.set(Math.cos(ga) * 7.8, 0.925, Math.sin(ga) * 7.8);
    guardPost.castShadow = true;
    root.add(guardPost);

    const guardOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26, 0),
      crystalGlowMat
    );
    guardOrb.position.set(Math.cos(ga) * 7.8, 2.08, Math.sin(ga) * 7.8);
    root.add(guardOrb);
  }

  // 4 Cardinal Threshold Ramps
  const rampGeo = new THREE.BoxGeometry(2.4, 0.36, 1.75);
  for (let r = 0; r < 4; r += 1) {
    const a = (r * Math.PI) / 2;
    const ramp = new THREE.Mesh(rampGeo, stoneMat);
    ramp.position.set(Math.sin(a) * 5.95, 0.18, Math.cos(a) * 5.95);
    ramp.rotation.y = a;
    ramp.receiveShadow = true;
    root.add(ramp);
  }

  // 2. 6 Colonnade Pillars + Cornice Collar supporting the Small Dome
  const colGeo = new THREE.CylinderGeometry(0.24, 0.32, 3.05, 8);
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(colGeo, stoneMat);
    col.position.set(Math.cos(ang) * 3.75, 2.48, Math.sin(ang) * 3.75);
    col.castShadow = true;
    root.add(col);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.28, 0.28, 8),
      goldTrimMat
    );
    cap.position.set(Math.cos(ang) * 3.75, 4.02, Math.sin(ang) * 3.75);
    root.add(cap);
  }

  const corniceRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.78, 0.28, 10, 32),
    trimSteelMat
  );
  corniceRing.rotation.x = Math.PI / 2;
  corniceRing.position.y = 4.18;
  corniceRing.castShadow = true;
  root.add(corniceRing);

  // 3. Small Geodesic Translucent Dome ("Cúpula Pequeña")
  const domeMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        roughness: 0.16,
        metalness: 0.25,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xdbeafe,
        roughness: 0.1,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        ior: 1.48,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });

  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(
      3.72,
      24,
      14,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.52
    ),
    domeMat
  );
  domeShell.position.y = 4.18;
  domeShell.renderOrder = 2;
  root.add(domeShell);

  // 3 Golden Meridian Ribs arching over the small dome
  for (let m = 0; m < 3; m += 1) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(3.76, 0.08, 8, 32, Math.PI),
      goldTrimMat
    );
    rib.position.y = 4.18;
    rib.rotation.y = (m * Math.PI) / 3;
    root.add(rib);
  }

  // Crown Finial Spire
  const finialBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.72, 0.45, 8),
    goldTrimMat
  );
  finialBase.position.y = 7.98;
  root.add(finialBase);

  const finialSpire = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 1.35, 8),
    goldTrimMat
  );
  finialSpire.position.y = 8.85;
  root.add(finialSpire);

  // 4. Inner Treasury Altar + Spinning Resource Crystal + Delivery Halo
  const altarBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.45, 1.1, 8),
    stoneMat
  );
  altarBase.position.y = 1.5;
  root.add(altarBase);

  const altarCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.82, 0),
    crystalGlowMat
  );
  altarCrystal.position.y = 2.85;
  root.add(altarCrystal);

  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.07, 8, 28),
    crystalGlowMat
  );
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 2.85;
  root.add(ringMesh);

  // Capital Plaque
  const plaqueTex = createWorldTagTexture(
    `CAPITAL J1 · ${kingdomName.toUpperCase()}`,
    'Cúpula Cristalina · Jugador 1',
    accentCss
  );
  const plaque = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: plaqueTex,
      transparent: true,
      depthWrite: false,
    })
  );
  plaque.position.set(0, 10.6, 0);
  plaque.scale.set(12.2, 3.0, 1);
  root.add(plaque);

  return { root, altarCrystal, ringMesh };
}









