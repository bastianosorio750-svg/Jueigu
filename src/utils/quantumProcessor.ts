import * as THREE from 'three';

export type QuantumQualityMode =
  | 'auto-cuantico'
  | 'ultra-fluido'
  | 'realismo-cinematico';

export interface QuantumModeSpec {
  id: QuantumQualityMode;
  label: string;
  shortLabel: string;
  description: string;
}

export const QUANTUM_QUALITY_MODES: QuantumModeSpec[] = [
  {
    id: 'auto-cuantico',
    label: 'Procesador Cuántico · Auto 60 FPS',
    shortLabel: 'Auto Cuántico',
    description:
      'Escala resolución, sombras y rango de detalle en tiempo real para mantener fluidez constante.',
  },
  {
    id: 'ultra-fluido',
    label: 'Procesador Cuántico · Ultra Fluido',
    shortLabel: 'Ultra Fluido',
    description:
      'Prioriza latencia mínima y respuesta instantánea de cámara y combate en cualquier dispositivo.',
  },
  {
    id: 'realismo-cinematico',
    label: 'Procesador Cuántico · Realismo PBR',
    shortLabel: 'Realismo Máx',
    description:
      'Activa reflejos PBR completos, sombras suaves en alta definición y resplandor óptico selectivo.',
  },
];

export interface QuantumFrameState {
  avgFrameMs: number;
  effectiveDpr: number;
  renderRadius: number;
  renderRadiusSq: number;
  bloomEnabled: boolean;
  shadowsEnabled: boolean;
  uiIntervalSec: number;
  heavySyncIntervalSec: number;
  loadFactor: number;
  maxDetailedRigs: number;
  simSliceDivisor: number;
}

/**
 * Controlador de optimización cuántica sin asignaciones en el bucle de render.
 * Ajusta DPR, distancia LOD, sombras y cadencia de React según el coste real de cada frame.
 */
export class QuantumFrameOptimizer {
  private mode: QuantumQualityMode = 'auto-cuantico';
  private isSoftwareGl: boolean;
  private nativeDpr: number;
  private avgFrameMs = 16.6;
  private adjustCooldown = 0;
  private currentDpr = 1;
  private currentRadius = 1280;

  constructor(isSoftwareGl: boolean) {
    this.isSoftwareGl = isSoftwareGl;
    this.nativeDpr =
      typeof window !== 'undefined'
        ? Math.min(window.devicePixelRatio || 1, 2)
        : 1;
    this.currentDpr = isSoftwareGl ? 1 : Math.min(this.nativeDpr, 1.5);
    this.currentRadius = isSoftwareGl ? 920 : 1280;
  }

  setMode(mode: QuantumQualityMode) {
    this.mode = mode;
    this.adjustCooldown = 0;
    if (mode === 'ultra-fluido') {
      this.currentDpr = this.isSoftwareGl ? 1 : Math.min(this.nativeDpr, 1.15);
      this.currentRadius = this.isSoftwareGl ? 780 : 980;
    } else if (mode === 'realismo-cinematico') {
      this.currentDpr = this.isSoftwareGl ? 1 : this.nativeDpr;
      this.currentRadius = this.isSoftwareGl ? 960 : 1480;
    } else {
      this.currentDpr = this.isSoftwareGl ? 1 : Math.min(this.nativeDpr, 1.5);
      this.currentRadius = this.isSoftwareGl ? 880 : 1280;
    }
  }

  getMode(): QuantumQualityMode {
    return this.mode;
  }

  step(
    rawFrameMs: number,
    renderer: THREE.WebGLRenderer,
    out: QuantumFrameState
  ): boolean {
    const clampedMs = Math.min(90, Math.max(4, rawFrameMs));
    this.avgFrameMs = this.avgFrameMs * 0.9 + clampedMs * 0.1;

    let dprChanged = false;
    this.adjustCooldown -= clampedMs / 1000;

    if (this.mode === 'auto-cuantico' && this.adjustCooldown <= 0) {
      this.adjustCooldown = 0.75;
      if (this.isSoftwareGl) {
        this.currentDpr = 1;
        this.currentRadius = this.avgFrameMs > 30 ? 680 : 880;
      } else if (this.avgFrameMs > 18.5) {
        const nextDpr = Math.max(1.0, Number((this.currentDpr - 0.15).toFixed(2)));
        if (Math.abs(nextDpr - this.currentDpr) > 0.04) {
          this.currentDpr = nextDpr;
          renderer.setPixelRatio(this.currentDpr);
          dprChanged = true;
        }
        this.currentRadius = Math.max(820, this.currentRadius - 95);
      } else if (this.avgFrameMs < 15.0) {
        const nextDpr = Math.min(
          this.nativeDpr,
          Number((this.currentDpr + 0.1).toFixed(2))
        );
        if (Math.abs(nextDpr - this.currentDpr) > 0.04) {
          this.currentDpr = nextDpr;
          renderer.setPixelRatio(this.currentDpr);
          dprChanged = true;
        }
        this.currentRadius = Math.min(1380, this.currentRadius + 60);
      }
    } else if (this.adjustCooldown <= 0) {
      this.adjustCooldown = 1.0;
      const targetDpr =
        this.isSoftwareGl
          ? 1
          : this.mode === 'ultra-fluido'
            ? Math.min(this.nativeDpr, 1.15)
            : this.nativeDpr;
      if (Math.abs(targetDpr - this.currentDpr) > 0.04) {
        this.currentDpr = targetDpr;
        renderer.setPixelRatio(this.currentDpr);
        dprChanged = true;
      }
    }

    const shadowsEnabled =
      !this.isSoftwareGl &&
      (this.mode === 'realismo-cinematico' ||
        (this.mode === 'auto-cuantico' && this.avgFrameMs < 22));

    const bloomEnabled =
      !this.isSoftwareGl &&
      (this.mode === 'realismo-cinematico' ||
        (this.mode === 'auto-cuantico' && this.avgFrameMs < 19));

    const maxDetailedRigs =
      this.mode === 'ultra-fluido'
        ? 44
        : this.mode === 'realismo-cinematico'
          ? 80
          : this.avgFrameMs > 22
            ? 48
            : 72;

    const simSliceDivisor =
      this.mode === 'ultra-fluido' ? 14 : this.avgFrameMs > 22 ? 14 : 10;

    out.avgFrameMs = this.avgFrameMs;
    out.effectiveDpr = this.currentDpr;
    out.renderRadius = this.currentRadius;
    out.renderRadiusSq = this.currentRadius * this.currentRadius;
    out.bloomEnabled = bloomEnabled;
    out.shadowsEnabled = shadowsEnabled;
    out.uiIntervalSec = this.mode === 'ultra-fluido' ? 0.55 : 0.42;
    out.heavySyncIntervalSec =
      this.mode === 'ultra-fluido' ? 1.6 : this.avgFrameMs > 22 ? 1.5 : 1.1;
    out.loadFactor = Math.min(1, Math.max(0.12, (this.avgFrameMs - 8) / 26));
    out.maxDetailedRigs = maxDetailedRigs;
    out.simSliceDivisor = simSliceDivisor;
    return dprChanged;
  }
}

export interface GroundPbrMaps {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Genera mapas PBR procedurales acoplados (Albedo SRGB + Normal lineal + Roughness lineal)
 * para un terreno medieval realista con relieve de adoquines, musgo y tierra húmeda.
 */
export function createMedievalGroundPbrMaps(
  maxAnisotropy: number
): GroundPbrMaps {
  const size = 512;

  // 1. Height field buffer [0..1] para derivar Normal Map y Roughness Map físicamente coherentes
  const height = new Float32Array(size * size);
  const hash2 = (x: number, y: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };

  // Base organic highland noise
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = y * size + x;
      const nx = (x / size) * Math.PI * 2;
      const ny = (y / size) * Math.PI * 2;
      const macro =
        Math.sin(nx * 2 + Math.cos(ny * 2)) * 0.16 +
        Math.cos(ny * 3 - Math.sin(nx * 3)) * 0.12;
      const micro = (hash2(x >> 1, y >> 1) - 0.5) * 0.22 + (hash2(x, y) - 0.5) * 0.1;
      let h = 0.45 + macro + micro;

      // King's Road cobblestone relief bands along center cross
      const inHorizRoad = Math.abs(y - size / 2) < 10;
      const inVertRoad = Math.abs(x - size / 2) < 10;
      const distCenter = Math.hypot(x - size / 2, y - size / 2);
      const inPlaza = distCenter < 18;
      if (inHorizRoad || inVertRoad || inPlaza) {
        const brickX = Math.floor((x + ((y >> 2) % 2) * 5) / 10);
        const brickY = Math.floor(y / 6);
        const edgeX = Math.abs(((x + ((y >> 2) % 2) * 5) % 10) - 5);
        const edgeY = Math.abs((y % 6) - 3);
        const seam = edgeX > 4.1 || edgeY > 2.2 ? -0.22 : 0.18 + hash2(brickX, brickY) * 0.16;
        h = 0.62 + seam;
      }

      height[idx] = Math.max(0, Math.min(1, h));
    }
  }

  // 2. Albedo Canvas (SRGB)
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#243a20');
  grad.addColorStop(0.5, '#2f4928');
  grad.addColorStop(1, '#20341c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Organic highland moss, sunlit turf & loam variation (soft radial patches)
  for (let i = 0; i < 1100; i += 1) {
    const px = (i * 89) % size;
    const py = (i * 143) % size;
    const r = 6 + (i % 6) * 4;
    const mod = i % 6;
    ctx.fillStyle =
      mod === 0
        ? 'rgba(78, 118, 52, 0.22)'
        : mod === 1
          ? 'rgba(116, 89, 50, 0.16)'
          : mod === 2
            ? 'rgba(26, 46, 22, 0.24)'
            : mod === 3
              ? 'rgba(84, 80, 68, 0.17)'
              : mod === 4
                ? 'rgba(154, 128, 72, 0.12)'
                : 'rgba(54, 88, 45, 0.18)';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle golden-bronze ley-line survey border (non-intrusive)
  ctx.strokeStyle = 'rgba(214, 180, 114, 0.11)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(226, 204, 152, 0.045)';
  ctx.lineWidth = 1;
  const step = size / 4;
  for (let k = 1; k < 4; k += 1) {
    ctx.beginPath();
    ctx.moveTo(k * step, 0);
    ctx.lineTo(k * step, size);
    ctx.moveTo(0, k * step);
    ctx.lineTo(size, k * step);
    ctx.stroke();
  }

  // Cobblestone King's Roads
  ctx.fillStyle = 'rgba(52, 46, 38, 0.94)';
  ctx.fillRect(0, size / 2 - 10, size, 20);
  ctx.fillRect(size / 2 - 10, 0, 20, size);

  for (let pos = 0; pos < size; pos += 12) {
    const shade = pos % 24 === 0 ? '#7d7262' : '#665d50';
    ctx.fillStyle = shade;
    ctx.fillRect(pos + 1, size / 2 - 7, 9, 5);
    ctx.fillRect(pos + 5, size / 2 + 2, 9, 5);
    ctx.fillRect(size / 2 - 7, pos + 1, 5, 9);
    ctx.fillRect(size / 2 + 2, pos + 5, 5, 9);
  }

  // Crossroads plaza medallion with engraved astrolabe rings
  ctx.fillStyle = '#4e463b';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 11.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // 3. Normal Map & Roughness Map from height buffer (linear colorSpace!)
  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = size;
  normalCanvas.height = size;
  const nCtx = normalCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  const strength = 3.65;
  for (let y = 0; y < size; y += 1) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x += 1) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const idx = y * size + x;
      const p4 = idx * 4;

      const dX = (height[y * size + xp] - height[y * size + xm]) * strength;
      const dY = (height[yp * size + x] - height[ym * size + x]) * strength;
      const invLen = 1 / Math.sqrt(dX * dX + dY * dY + 1);
      const nx = -dX * invLen;
      const ny = -dY * invLen;
      const nz = invLen;

      nImg.data[p4] = Math.round((nx * 0.5 + 0.5) * 255);
      nImg.data[p4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nImg.data[p4 + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nImg.data[p4 + 3] = 255;

      // Smooth stones slightly glossier (0.64) than highland moss/dirt (0.86..0.96)
      const inRoad =
        Math.abs(y - size / 2) < 10 ||
        Math.abs(x - size / 2) < 10 ||
        Math.hypot(x - size / 2, y - size / 2) < 18;
      const roughVal = inRoad
        ? Math.round((0.64 + (1 - height[idx]) * 0.24) * 255)
        : Math.round((0.82 + (1 - height[idx]) * 0.16) * 255);
      rImg.data[p4] = roughVal;
      rImg.data[p4 + 1] = roughVal;
      rImg.data[p4 + 2] = roughVal;
      rImg.data[p4 + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const configureTex = (
    c: HTMLCanvasElement,
    isColor: boolean
  ): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(96, 96);
    tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return tex;
  };

  return {
    map: configureTex(albedoCanvas, true),
    normalMap: configureTex(normalCanvas, false),
    roughnessMap: configureTex(roughCanvas, false),
  };
}

function createQuantumTagTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(4, 12, 28, 0.88)';
  ctx.beginPath();
  ctx.roundRect(8, 12, w - 16, h - 24, 18);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 28px Inter, system-ui, sans-serif';
  ctx.fillText('PROCESADOR CUÁNTICO · Q-CORE', w / 2, 56);
  ctx.fillStyle = '#67e8f9';
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText('Estabilización 60 FPS · Iluminación PBR', w / 2, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface QuantumProcessorCoreParts {
  root: THREE.Group;
  gyroOuter: THREE.Mesh;
  gyroMid: THREE.Mesh;
  gyroInner: THREE.Mesh;
  masterCrystal: THREE.Mesh;
  qubitCluster: THREE.Group;
  coreMat: THREE.MeshStandardMaterial;
}

/**
 * Construye el modelo 3D PBR compuesto del Procesador Cuántico Criogénico (12+ partes):
 * Basamento de obsidiana, placa superconductora de titanio, disipadores de cobre,
 * candelabro cuántico dorado de 3 niveles, anillos giroscópicos, cúpula de zafiro y 8 qubits.
 */
export function buildQuantumProcessorCoreMesh(
  isSoftwareGl: boolean
): QuantumProcessorCoreParts {
  const root = new THREE.Group();

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.42,
    metalness: 0.35,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xb6c4d6,
    roughness: 0.22,
    metalness: 0.9,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5b942,
    roughness: 0.16,
    metalness: 0.94,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xc86d44,
    roughness: 0.26,
    metalness: 0.88,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x06b6d4),
    emissiveIntensity: 1.9,
    roughness: 0.14,
    metalness: 0.45,
  });

  // Soft contact shadow disc on ground
  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = 128;
  contactCanvas.height = 128;
  const sctx = contactCanvas.getContext('2d')!;
  const rg = sctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  rg.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
  rg.addColorStop(0.65, 'rgba(2, 6, 23, 0.32)');
  rg.addColorStop(1, 'rgba(2, 6, 23, 0)');
  sctx.fillStyle = rg;
  sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(contactCanvas);
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(13.5, 13.5),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  // Stepped cryogenic plinth
  const plinth1 = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 6.2, 0.5, 6),
    obsidianMat
  );
  plinth1.position.y = 0.25;
  plinth1.castShadow = true;
  plinth1.receiveShadow = true;
  root.add(plinth1);

  const plinth2 = new THREE.Mesh(
    new THREE.CylinderGeometry(4.3, 4.7, 0.45, 12),
    titaniumMat
  );
  plinth2.position.y = 0.725;
  plinth2.castShadow = true;
  plinth2.receiveShadow = true;
  root.add(plinth2);

  // Glow ring embedded on deck
  const deckRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.85, 0.09, 10, 48),
    coreMat
  );
  deckRing.rotation.x = Math.PI / 2;
  deckRing.position.y = 0.98;
  root.add(deckRing);

  // 3 Cryogenic copper/titanium cooling columns supporting the upper chandelier crown
  for (let i = 0; i < 3; i += 1) {
    const ang = (i * Math.PI * 2) / 3;
    const px = Math.cos(ang) * 3.45;
    const pz = Math.sin(ang) * 3.45;

    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 6.8, 12),
      titaniumMat
    );
    col.position.set(px, 0.95 + 3.4, pz);
    col.castShadow = true;
    root.add(col);

    // Copper heat-sink cooling fins along each pillar
    for (let f = 0; f < 4; f += 1) {
      const fin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.54, 0.54, 0.14, 12),
        copperMat
      );
      fin.position.set(px, 2.1 + f * 1.35, pz);
      fin.castShadow = true;
      root.add(fin);
    }
  }

  // Upper cryogenic dilution chandelier plates (gold tiered plates)
  const plateRadii = [3.6, 2.7, 1.9];
  const plateHeights = [7.8, 6.95, 6.1];
  for (let idx = 0; idx < plateRadii.length; idx += 1) {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(plateRadii[idx], plateRadii[idx], 0.2, 24),
      goldMat
    );
    plate.position.y = plateHeights[idx];
    plate.castShadow = true;
    root.add(plate);

    // Vertical gold coaxial conduits between chandelier levels
    if (idx < plateRadii.length - 1) {
      for (let w = 0; w < 6; w += 1) {
        const wa = (w * Math.PI * 2) / 6;
        const r = plateRadii[idx + 1] * 0.78;
        const wire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.045, 0.82, 8),
          copperMat
        );
        wire.position.set(
          Math.cos(wa) * r,
          (plateHeights[idx] + plateHeights[idx + 1]) * 0.5,
          Math.sin(wa) * r
        );
        root.add(wire);
      }
    }
  }

  // Top dome cap
  const crownCap = new THREE.Mesh(
    new THREE.ConeGeometry(2.1, 1.1, 12),
    obsidianMat
  );
  crownCap.position.y = 8.45;
  crownCap.castShadow = true;
  root.add(crownCap);

  // Gyroscopic containment rings around center (y = 3.85)
  const gyroOuter = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.11, 14, 48),
    goldMat
  );
  gyroOuter.position.y = 3.85;
  root.add(gyroOuter);

  const gyroMid = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.09, 12, 42),
    titaniumMat
  );
  gyroMid.position.y = 3.85;
  gyroMid.rotation.x = Math.PI / 3;
  root.add(gyroMid);

  const gyroInner = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.065, 10, 36),
    coreMat
  );
  gyroInner.position.y = 3.85;
  gyroInner.rotation.y = Math.PI / 4;
  root.add(gyroInner);

  // Master Quantum Crystal
  const masterCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.95, 1),
    coreMat
  );
  masterCrystal.position.y = 3.85;
  root.add(masterCrystal);

  // 8 orbiting Qubits
  const qubitCluster = new THREE.Group();
  qubitCluster.position.y = 3.85;
  const qGeo = new THREE.OctahedronGeometry(0.22, 0);
  for (let q = 0; q < 8; q += 1) {
    const qa = (q * Math.PI * 2) / 8;
    const qubit = new THREE.Mesh(qGeo, q % 2 === 0 ? coreMat : goldMat);
    qubit.position.set(
      Math.cos(qa) * 1.95,
      Math.sin(qa * 2) * 0.45,
      Math.sin(qa) * 1.95
    );
    qubitCluster.add(qubit);
  }
  root.add(qubitCluster);

  // Optical sapphire containment shell (no transmission on software GL, depthWrite false so interior stays sharp)
  const glassMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        roughness: 0.12,
        metalness: 0.15,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.08,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        ior: 1.48,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      });

  const glassCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(2.85, 2.85, 4.9, 28, 1, true),
    glassMat
  );
  glassCylinder.position.y = 3.55;
  root.add(glassCylinder);

  const plaque = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createQuantumTagTexture(),
      transparent: true,
      depthWrite: false,
    })
  );
  plaque.position.set(0, 10.1, 0);
  plaque.scale.set(9.4, 2.35, 1);
  root.add(plaque);

  return {
    root,
    gyroOuter,
    gyroMid,
    gyroInner,
    masterCrystal,
    qubitCluster,
    coreMat,
  };
}

export function animateQuantumProcessor(
  parts: QuantumProcessorCoreParts | null,
  elapsed: number,
  rawDt: number,
  loadFactor: number
) {
  if (!parts) return;
  const speedMul = 0.85 + (1 - loadFactor) * 0.65;
  parts.gyroOuter.rotation.y += rawDt * 0.72 * speedMul;
  parts.gyroOuter.rotation.x = Math.sin(elapsed * 0.55) * 0.35;
  parts.gyroMid.rotation.z -= rawDt * 0.95 * speedMul;
  parts.gyroInner.rotation.x += rawDt * 1.25 * speedMul;
  parts.gyroInner.rotation.y += rawDt * 0.8 * speedMul;
  parts.masterCrystal.rotation.y -= rawDt * 1.15 * speedMul;
  parts.masterCrystal.position.y = 3.85 + Math.sin(elapsed * 2.4) * 0.18;
  parts.qubitCluster.rotation.y += rawDt * 1.45 * speedMul;
  parts.coreMat.emissiveIntensity = 1.65 + Math.sin(elapsed * 3.2) * 0.35;
}

export function createAtmosphericSkyMaterial(
  isSoftwareGl: boolean
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uPresetIdx: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.45, 0.42, -0.78).normalize() },
      uCloudDetail: { value: isSoftwareGl ? 0.0 : 1.0 },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uPresetIdx;
      uniform vec3 uSunDir;
      uniform float uCloudDetail;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float hash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }

      float noise2D(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float cloudFbm(vec2 p) {
        float val = 0.0;
        float amp = 0.54;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        val += amp * noise2D(p); p = rot * p * 2.04 + vec2(1.7, 9.2); amp *= 0.5;
        val += amp * noise2D(p); p = rot * p * 2.06 + vec2(8.3, 2.8); amp *= 0.5;
        val += amp * noise2D(p); p = rot * p * 2.02 + vec2(4.1, 5.7); amp *= 0.5;
        if (uCloudDetail > 0.5) {
          val += amp * noise2D(p);
        }
        return val;
      }

      float starLayer(vec3 dir, float scale, float threshold) {
        vec3 cell = floor(dir * scale);
        vec3 fracPos = fract(dir * scale) - 0.5;
        float rnd = hash31(cell);
        if (rnd < threshold) return 0.0;
        vec3 jitter = vec3(
          hash31(cell + 1.1),
          hash31(cell + 2.3),
          hash31(cell + 3.7)
        ) - 0.5;
        float d = length(fracPos - jitter * 0.6);
        float twinkle = 0.68 + 0.32 * sin(uTime * (1.8 + rnd * 4.5) + rnd * 62.8);
        float core = smoothstep(0.24, 0.02, d);
        return core * core * twinkle;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float elev = clamp(dir.y, -0.25, 1.0);
        float hFade = smoothstep(-0.08, 0.35, elev);
        float zFade = pow(max(0.0, elev), 0.62);

        vec3 sunDir = normalize(uSunDir);
        float sunCos = max(0.0, dot(dir, sunDir));

        // Base atmospheric Rayleigh gradient by preset
        vec3 zenithCol = vec3(0.04, 0.24, 0.54);
        vec3 midSkyCol = vec3(0.18, 0.52, 0.82);
        vec3 horizCol  = vec3(0.68, 0.84, 0.96);
        vec3 sunCoreCol = vec3(1.0, 0.96, 0.84);
        vec3 sunGlowCol = vec3(1.0, 0.82, 0.52);
        vec3 cloudLitCol = vec3(0.99, 0.98, 0.96);
        vec3 cloudShdCol = vec3(0.36, 0.45, 0.58);
        float cloudCover = 0.50;
        float cloudContrast = 0.24;
        float nightWeight = 0.0;
        float auroraWeight = 0.0;

        if (uPresetIdx > 0.5 && uPresetIdx < 1.5) {
          // 1: Atardecer dramático
          zenithCol = vec3(0.06, 0.08, 0.22);
          midSkyCol = vec3(0.46, 0.14, 0.34);
          horizCol  = vec3(0.95, 0.46, 0.18);
          sunCoreCol = vec3(1.0, 0.92, 0.65);
          sunGlowCol = vec3(0.98, 0.42, 0.14);
          cloudLitCol = vec3(1.0, 0.62, 0.32);
          cloudShdCol = vec3(0.18, 0.09, 0.16);
          cloudCover = 0.47;
          cloudContrast = 0.25;
        } else if (uPresetIdx >= 1.5 && uPresetIdx < 2.5) {
          // 2: Noche Estrellada
          zenithCol = vec3(0.006, 0.015, 0.05);
          midSkyCol = vec3(0.025, 0.055, 0.14);
          horizCol  = vec3(0.075, 0.12, 0.22);
          sunCoreCol = vec3(0.92, 0.95, 1.0);
          sunGlowCol = vec3(0.42, 0.58, 0.92);
          cloudLitCol = vec3(0.24, 0.30, 0.46);
          cloudShdCol = vec3(0.035, 0.05, 0.10);
          cloudCover = 0.58;
          cloudContrast = 0.22;
          nightWeight = 1.0;
        } else if (uPresetIdx >= 2.5 && uPresetIdx < 3.5) {
          // 3: Onírico / Auroras
          zenithCol = vec3(0.03, 0.02, 0.12);
          midSkyCol = vec3(0.14, 0.08, 0.30);
          horizCol  = vec3(0.10, 0.38, 0.42);
          sunCoreCol = vec3(0.92, 0.86, 1.0);
          sunGlowCol = vec3(0.55, 0.32, 0.88);
          cloudLitCol = vec3(0.46, 0.72, 0.76);
          cloudShdCol = vec3(0.09, 0.06, 0.20);
          cloudCover = 0.56;
          cloudContrast = 0.23;
          nightWeight = 0.68;
          auroraWeight = 1.0;
        } else if (uPresetIdx >= 3.5) {
          // 4: Cámara Oscura / Tormenta Medieval de Guerra
          zenithCol = vec3(0.05, 0.06, 0.085);
          midSkyCol = vec3(0.14, 0.16, 0.19);
          horizCol  = vec3(0.26, 0.22, 0.24);
          sunCoreCol = vec3(0.86, 0.78, 0.72);
          sunGlowCol = vec3(0.65, 0.26, 0.18);
          cloudLitCol = vec3(0.32, 0.34, 0.38);
          cloudShdCol = vec3(0.07, 0.075, 0.095);
          cloudCover = 0.38;
          cloudContrast = 0.26;
        }

        vec3 sky = mix(horizCol, midSkyCol, smoothstep(0.0, 0.34, max(0.0, elev)));
        sky = mix(sky, zenithCol, zFade);

        // Below-horizon ground reflection bounce
        if (elev < 0.0) {
          sky = mix(horizCol * 0.45, zenithCol * 0.35, clamp(-elev * 4.0, 0.0, 1.0));
        }

        // Mie forward scattering + solar/lunar disc + subtle horizon rim glow
        float horizonBand = exp(-abs(elev) * 14.0) * 0.22;
        sky += sunGlowCol * horizonBand;
        float coronaWide = pow(sunCos, 5.5) * 0.34;
        float coronaTight = pow(sunCos, 64.0) * 0.72;
        float disc = smoothstep(0.9986, 0.99945, sunCos);
        sky += sunGlowCol * (coronaWide + coronaTight);
        sky = mix(sky, sunCoreCol * 1.4, disc * hFade);

        // Starfield + Milky Way band (visible at night / dream skies)
        if (nightWeight > 0.05 && elev > -0.02) {
          float s1 = starLayer(dir, 145.0, 0.945);
          float s2 = starLayer(dir, 260.0, 0.962) * 0.7;
          float milkyDiag = exp(-pow((dir.x * 0.65 + dir.y * 0.5 - dir.z * 0.45) * 3.8, 2.0));
          float dustNoise = cloudFbm(dir.xz * 3.5 + 4.2);
          vec3 milkyCol = mix(vec3(0.12, 0.18, 0.38), vec3(0.32, 0.42, 0.68), dustNoise);
          sky += milkyCol * milkyDiag * 0.22 * nightWeight * hFade;
          vec3 starTint = mix(vec3(0.84, 0.90, 1.0), vec3(1.0, 0.92, 0.76), hash31(floor(dir * 145.0)));
          sky += starTint * (s1 + s2) * nightWeight * hFade;
        }

        // Aurora Borealis ribbons (Onirico)
        if (auroraWeight > 0.1 && elev > 0.02) {
          float az = atan(dir.z, dir.x);
          float wave = sin(az * 3.0 + uTime * 0.22) * 0.08 + cos(az * 6.0 - uTime * 0.15) * 0.04;
          float band = exp(-pow((elev - 0.28 - wave) * 9.0, 2.0));
          float shimmer = 0.55 + 0.45 * noise2D(vec2(az * 6.0 + uTime * 0.3, elev * 12.0));
          vec3 aurCol = mix(vec3(0.12, 0.88, 0.72), vec3(0.68, 0.34, 0.95), smoothstep(0.18, 0.42, elev));
          sky += aurCol * band * shimmer * 0.55 * auroraWeight;
        }

        // Perspective-projected drifting 3D volumetric cloud strata
        if (elev > 0.005) {
          vec2 skyPlane = dir.xz / (elev + 0.16);
          vec2 wind = vec2(uTime * 0.018, uTime * 0.009);
          float cBase = cloudFbm(skyPlane * 0.52 + wind);
          float cDetail = cloudFbm(skyPlane * 1.18 - wind * 1.4 + vec2(3.1, 7.4));
          float density = cBase * 0.74 + cDetail * 0.26;
          float cloudAlpha = smoothstep(cloudCover, cloudCover + cloudContrast, density);
          // Fade softly at very low horizon so fog integrates seamlessly
          float horizMask = smoothstep(0.005, 0.14, elev);
          cloudAlpha *= horizMask * 0.92;

          // Directional lighting across cloud thickness
          vec2 sunProj = normalize(vec2(sunDir.x, sunDir.z) + vec2(0.0001));
          float lightSample = cloudFbm((skyPlane + sunProj * 0.11) * 0.52 + wind);
          float selfShadow = clamp(0.58 + (cBase - lightSample) * 3.2 + sunCos * 0.25, 0.0, 1.0);
          vec3 cloudCol = mix(cloudShdCol, cloudLitCol, selfShadow);
          // Silver lining near sun
          cloudCol += sunGlowCol * pow(sunCos, 10.0) * (1.0 - cloudAlpha * 0.4) * 0.48;
          sky = mix(sky, cloudCol, cloudAlpha);
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

