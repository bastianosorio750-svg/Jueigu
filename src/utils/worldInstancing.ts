import * as THREE from 'three';
import { RESOURCE_SPECS, ScientificResourceKey } from './quantumTech100';
import {
  CharacterGender,
  CharacterMeshParts,
  buildCharacterMesh,
  buildKingdomWallCordon,
  createCharacterNameplateTexture,
  createWorldTagTexture,
  updateCharacterArmorVisuals,
} from './stadium3d';

// ============================================================================
// 1. GENERADOR DE NOMBRES ÚNICOS PARA 1,000+ REINOS
// ============================================================================

const BASE_KINGDOM_NAMES = [
  'Reino de Aéter',
  'Soberanía Solar',
  'Bastión Cuántico',
  'Dominio Oricalco',
  'Corona del Vacío',
  'Ciudadela Fractal',
  'Imperio Crystalline',
  'Pacto Estelar',
  'Liga del Horizonte',
  'Trono de Diamantix',
  'Hermandad del Núcleo',
  'Dominio de Oricalia',
];

const KINGDOM_TITLES = [
  'Reino de',
  'Soberanía de',
  'Bastión de',
  'Dominio de',
  'Corona de',
  'Ciudadela de',
  'Principado de',
  'Marca de',
  'Liga de',
  'Hegemonía de',
  'Ducado de',
  'Orden de',
];

const KINGDOM_ROOTS = [
  'Aethel',
  'Valkor',
  'Solari',
  'Noxis',
  'Oricalia',
  'Crystalia',
  'Barión',
  'Kaelen',
  'Drakmar',
  'Zephira',
  'Lumis',
  'Thalor',
  'Vortix',
  'Eryndor',
  'Alden',
  'Myrria',
  'Astris',
  'Korath',
  'Selenia',
  'Obsidion',
  'Valoria',
  'Arctis',
  'Caelum',
  'Ferro',
  'Veridia',
  'Ignis',
  'Nébula',
  'Tauris',
  'Onyxia',
  'Helion',
];

const KINGDOM_SUFFIXES = [
  'Norte',
  'Sur',
  'Alba',
  'Ocaso',
  'Áureo',
  'Eterno',
  'Austral',
  'Boreal',
  'Central',
  'Profundo',
  'Real',
  'Sideral',
];

export function generateUniqueKingdomName(index: number): string {
  if (index < BASE_KINGDOM_NAMES.length) {
    return BASE_KINGDOM_NAMES[index];
  }
  const adjIdx = index - BASE_KINGDOM_NAMES.length;
  const title = KINGDOM_TITLES[adjIdx % KINGDOM_TITLES.length];
  const root =
    KINGDOM_ROOTS[
      Math.floor(adjIdx / KINGDOM_TITLES.length) % KINGDOM_ROOTS.length
    ];
  const round = Math.floor(
    adjIdx / (KINGDOM_TITLES.length * KINGDOM_ROOTS.length)
  );
  if (round === 0) {
    return `${title} ${root}`;
  }
  const suffix = KINGDOM_SUFFIXES[round % KINGDOM_SUFFIXES.length];
  const sectorNum = Math.floor(round / KINGDOM_SUFFIXES.length);
  return sectorNum > 0
    ? `${title} ${root} ${suffix} ${sectorNum + 1}`
    : `${title} ${root} ${suffix}`;
}

// ============================================================================
// 2. SPATIAL HASH GRID (Cero asignaciones en consultas de radio)
// ============================================================================

export class SpatialHashGrid<T extends { x: number; z: number }> {
  readonly cellSize: number;
  private buckets = new Map<number, T[]>();

  constructor(cellSize: number) {
    this.cellSize = cellSize;
  }

  private hashKey(cx: number, cz: number): number {
    // Coordenadas de celda en rango [-1000..1000] mapeadas a entero seguro JS
    return (cx + 4096) * 8192 + (cz + 4096);
  }

  clear(): void {
    for (const arr of this.buckets.values()) {
      arr.length = 0;
    }
  }

  insert(item: T): void {
    const cx = Math.floor(item.x / this.cellSize);
    const cz = Math.floor(item.z / this.cellSize);
    const key = this.hashKey(cx, cz);
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = [];
      this.buckets.set(key, bucket);
    }
    bucket.push(item);
  }

  insertAll(items: readonly T[]): void {
    this.clear();
    for (let i = 0; i < items.length; i += 1) {
      this.insert(items[i]);
    }
  }

  queryRadius(x: number, z: number, radius: number, out: T[]): T[] {
    out.length = 0;
    const minCx = Math.floor((x - radius) / this.cellSize);
    const maxCx = Math.floor((x + radius) / this.cellSize);
    const minCz = Math.floor((z - radius) / this.cellSize);
    const maxCz = Math.floor((z + radius) / this.cellSize);

    for (let cx = minCx; cx <= maxCx; cx += 1) {
      for (let cz = minCz; cz <= maxCz; cz += 1) {
        const bucket = this.buckets.get(this.hashKey(cx, cz));
        if (!bucket || bucket.length === 0) continue;
        for (let i = 0; i < bucket.length; i += 1) {
          out.push(bucket[i]);
        }
      }
    }
    return out;
  }
}

// ============================================================================
// 3. CAPA DE RECURSOS INSTANCIADOS GPU (Árboles, Minas y Vetas Científicas)
// ============================================================================

export interface InstancedTreeRecord {
  id: string;
  kind: 'maderero' | 'frutal';
  x: number;
  z: number;
  remaining: number;
  baseScale: number;
  instIdx: number;
}

export interface InstancedMineRecord {
  id: string;
  x: number;
  z: number;
  remaining: number;
  instIdx: number;
}

export interface InstancedDepositRecord {
  id: string;
  resourceKey: ScientificResourceKey;
  label: string;
  x: number;
  z: number;
  remaining: number;
  instIdx: number;
}

const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();
const _col = new THREE.Color();

export class InstancedResourceLayer {
  readonly group = new THREE.Group();

  // Maderero Pines
  private pineTrunkInst: THREE.InstancedMesh;
  private pineLowInst: THREE.InstancedMesh;
  private pineTopInst: THREE.InstancedMesh;

  // Frutal Trees
  private fruitTrunkInst: THREE.InstancedMesh;
  private fruitCanopyInst: THREE.InstancedMesh;
  private fruitOrbsInst: THREE.InstancedMesh;

  // Mineral Mines
  private mineDomeInst: THREE.InstancedMesh;
  private mineVeinInst: THREE.InstancedMesh;

  // Scientific Deposits
  private depBaseInst: THREE.InstancedMesh;
  private depCrystalInst: THREE.InstancedMesh;
  private depTimeUniform = { value: 0 };

  // Pooled nearby resource label sprites (max 12 visible within 68m)
  private labelPool: THREE.Sprite[] = [];
  private labelTexCache = new Map<string, THREE.CanvasTexture>();
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];
  private elevationFn: (x: number, z: number) => number;

  constructor(
    maxPines = 3200,
    maxFruits = 1800,
    maxMines = 2000,
    maxDeposits = 2800,
    elevationFn: (x: number, z: number) => number = () => 0
  ) {
    this.elevationFn = elevationFn;
    // 1. Pine (maderero)
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.2, 7);
    trunkGeo.translate(0, 1.1, 0);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x5c3a21,
      roughness: 0.92,
    });
    const pineLowGeo = new THREE.ConeGeometry(1.38, 2.45, 7);
    pineLowGeo.translate(0, 2.65, 0);
    const pineLowMat = new THREE.MeshStandardMaterial({
      color: 0x1e5c3a,
      roughness: 0.85,
    });
    const pineTopGeo = new THREE.ConeGeometry(1.02, 2.05, 7);
    pineTopGeo.translate(0, 3.85, 0);
    const pineTopMat = new THREE.MeshStandardMaterial({
      color: 0x166534,
      roughness: 0.85,
    });

    this.pineTrunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, maxPines);
    this.pineLowInst = new THREE.InstancedMesh(pineLowGeo, pineLowMat, maxPines);
    this.pineTopInst = new THREE.InstancedMesh(pineTopGeo, pineTopMat, maxPines);

    // 2. Frutal
    const fCanopyGeo = new THREE.DodecahedronGeometry(1.25, 1);
    fCanopyGeo.translate(0, 2.8, 0);
    const fCanopyMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.82,
    });
    const fOrbGeo = new THREE.OctahedronGeometry(0.32, 0);
    fOrbGeo.translate(0.75, 2.65, 0.45);
    const fOrbMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0x9a3412,
      emissiveIntensity: 0.65,
      roughness: 0.4,
    });
    this.fruitTrunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, maxFruits);
    this.fruitCanopyInst = new THREE.InstancedMesh(
      fCanopyGeo,
      fCanopyMat,
      maxFruits
    );
    this.fruitOrbsInst = new THREE.InstancedMesh(fOrbGeo, fOrbMat, maxFruits);

    // 3. Mines
    const mineDomeGeo = new THREE.DodecahedronGeometry(1.9, 0);
    mineDomeGeo.scale(1.1, 0.72, 1.0);
    mineDomeGeo.translate(0, 0.72, 0);
    const mineDomeMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.9,
      metalness: 0.25,
    });
    const mineVeinGeo = new THREE.OctahedronGeometry(0.65, 0);
    mineVeinGeo.translate(0.55, 1.15, 0.45);
    const mineVeinMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.9,
      roughness: 0.28,
      metalness: 0.8,
    });
    this.mineDomeInst = new THREE.InstancedMesh(mineDomeGeo, mineDomeMat, maxMines);
    this.mineVeinInst = new THREE.InstancedMesh(mineVeinGeo, mineVeinMat, maxMines);

    // 4. Scientific Deposits (per-instance color + shader Y-spin on crystal!)
    const depBaseGeo = new THREE.CylinderGeometry(1.15, 1.55, 0.55, 6);
    depBaseGeo.translate(0, 0.28, 0);
    const depBaseMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.65,
      metalness: 0.45,
    });
    const depCrystalGeo = new THREE.OctahedronGeometry(0.85, 0);
    depCrystalGeo.scale(0.85, 1.45, 0.85);
    depCrystalGeo.translate(0, 1.55, 0);
    const depCrystalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
      metalness: 0.55,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.55,
    });
    depCrystalMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.depTimeUniform;
      shader.vertexShader =
        `uniform float uTime;\n` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          float cAng = uTime * 1.1;
          float cs = cos(cAng);
          float sn = sin(cAng);
          transformed.xz = vec2(
            transformed.x * cs - transformed.z * sn,
            transformed.x * sn + transformed.z * cs
          );
          transformed.y += sin(uTime * 2.2) * 0.12;
          `
        );
    };
    this.depBaseInst = new THREE.InstancedMesh(depBaseGeo, depBaseMat, maxDeposits);
    this.depCrystalInst = new THREE.InstancedMesh(
      depCrystalGeo,
      depCrystalMat,
      maxDeposits
    );

    const allInst = [
      this.pineTrunkInst,
      this.pineLowInst,
      this.pineTopInst,
      this.fruitTrunkInst,
      this.fruitCanopyInst,
      this.fruitOrbsInst,
      this.mineDomeInst,
      this.mineVeinInst,
      this.depBaseInst,
      this.depCrystalInst,
    ];
    for (const im of allInst) {
      im.frustumCulled = false;
      im.count = 0;
      this.group.add(im);
    }

    this.geometries.push(
      trunkGeo,
      pineLowGeo,
      pineTopGeo,
      fCanopyGeo,
      fOrbGeo,
      mineDomeGeo,
      mineVeinGeo,
      depBaseGeo,
      depCrystalGeo
    );
    this.materials.push(
      trunkMat,
      pineLowMat,
      pineTopMat,
      fCanopyMat,
      fOrbMat,
      mineDomeMat,
      mineVeinMat,
      depBaseMat,
      depCrystalMat
    );

    // Pooled resource labels (reused dynamically near camera)
    for (let i = 0; i < 12; i += 1) {
      const spr = new THREE.Sprite(
        new THREE.SpriteMaterial({
          transparent: true,
          depthWrite: false,
        })
      );
      spr.visible = false;
      spr.scale.set(4.6, 1.15, 1);
      this.group.add(spr);
      this.labelPool.push(spr);
    }
  }

  private getOrCreateLabelTex(
    cacheKey: string,
    title: string,
    subtitle: string,
    accentCss: string
  ): THREE.CanvasTexture {
    const cached = this.labelTexCache.get(cacheKey);
    if (cached) return cached;
    const tex = createWorldTagTexture(title, subtitle, accentCss);
    this.labelTexCache.set(cacheKey, tex);
    return tex;
  }

  clear(): void {
    this.pineTrunkInst.count = 0;
    this.pineLowInst.count = 0;
    this.pineTopInst.count = 0;
    this.fruitTrunkInst.count = 0;
    this.fruitCanopyInst.count = 0;
    this.fruitOrbsInst.count = 0;
    this.mineDomeInst.count = 0;
    this.mineVeinInst.count = 0;
    this.depBaseInst.count = 0;
    this.depCrystalInst.count = 0;
    for (const s of this.labelPool) s.visible = false;
  }

  syncAll(
    trees: InstancedTreeRecord[],
    mines: InstancedMineRecord[],
    deposits: InstancedDepositRecord[]
  ): void {
    let pIdx = 0;
    let fIdx = 0;
    _quat.identity();

    for (let i = 0; i < trees.length; i += 1) {
      const t = trees[i];
      const sc = t.remaining > 0 ? t.baseScale : t.baseScale * 0.3;
      const gy = this.elevationFn(t.x, t.z);
      _pos.set(t.x, gy, t.z);
      _euler.set(0, ((i * 1.37) % 6.28), 0);
      _quat.setFromEuler(_euler);
      _scale.set(sc, sc, sc);
      _mat4.compose(_pos, _quat, _scale);

      if (t.kind === 'maderero') {
        if (pIdx < this.pineTrunkInst.instanceMatrix.count) {
          t.instIdx = pIdx;
          this.pineTrunkInst.setMatrixAt(pIdx, _mat4);
          this.pineLowInst.setMatrixAt(pIdx, _mat4);
          this.pineTopInst.setMatrixAt(pIdx, _mat4);
          const shade = 0.78 + ((i * 13) % 9) * 0.05;
          _col.setRGB(0.11 * shade, 0.38 * shade, 0.21 * shade);
          this.pineLowInst.setColorAt(pIdx, _col);
          _col.setRGB(0.09 * shade, 0.44 * shade, 0.22 * shade);
          this.pineTopInst.setColorAt(pIdx, _col);
          pIdx += 1;
        }
      } else {
        if (fIdx < this.fruitTrunkInst.instanceMatrix.count) {
          t.instIdx = fIdx;
          this.fruitTrunkInst.setMatrixAt(fIdx, _mat4);
          this.fruitCanopyInst.setMatrixAt(fIdx, _mat4);
          this.fruitOrbsInst.setMatrixAt(fIdx, _mat4);
          const shade = 0.8 + ((i * 11) % 8) * 0.045;
          _col.setRGB(0.1 * shade, 0.52 * shade, 0.24 * shade);
          this.fruitCanopyInst.setColorAt(fIdx, _col);
          fIdx += 1;
        }
      }
    }
    this.pineTrunkInst.count = pIdx;
    this.pineLowInst.count = pIdx;
    this.pineTopInst.count = pIdx;
    this.pineTrunkInst.instanceMatrix.needsUpdate = true;
    this.pineLowInst.instanceMatrix.needsUpdate = true;
    this.pineTopInst.instanceMatrix.needsUpdate = true;
    if (this.pineLowInst.instanceColor) this.pineLowInst.instanceColor.needsUpdate = true;
    if (this.pineTopInst.instanceColor) this.pineTopInst.instanceColor.needsUpdate = true;

    this.fruitTrunkInst.count = fIdx;
    this.fruitCanopyInst.count = fIdx;
    this.fruitOrbsInst.count = fIdx;
    this.fruitTrunkInst.instanceMatrix.needsUpdate = true;
    this.fruitCanopyInst.instanceMatrix.needsUpdate = true;
    this.fruitOrbsInst.instanceMatrix.needsUpdate = true;
    if (this.fruitCanopyInst.instanceColor) this.fruitCanopyInst.instanceColor.needsUpdate = true;

    // Mines
    let mIdx = 0;
    for (let i = 0; i < mines.length && mIdx < this.mineDomeInst.instanceMatrix.count; i += 1) {
      const m = mines[i];
      m.instIdx = mIdx;
      const sc = m.remaining > 0 ? 1 : 0.0001;
      const gy = this.elevationFn(m.x, m.z);
      _pos.set(m.x, gy, m.z);
      _euler.set(0, ((i * 0.91) % 6.28), 0);
      _quat.setFromEuler(_euler);
      _scale.set(sc, sc, sc);
      _mat4.compose(_pos, _quat, _scale);
      this.mineDomeInst.setMatrixAt(mIdx, _mat4);
      this.mineVeinInst.setMatrixAt(mIdx, _mat4);
      mIdx += 1;
    }
    this.mineDomeInst.count = mIdx;
    this.mineVeinInst.count = mIdx;
    this.mineDomeInst.instanceMatrix.needsUpdate = true;
    this.mineVeinInst.instanceMatrix.needsUpdate = true;

    // Scientific Deposits
    let dIdx = 0;
    _quat.identity();
    for (
      let i = 0;
      i < deposits.length && dIdx < this.depBaseInst.instanceMatrix.count;
      i += 1
    ) {
      const d = deposits[i];
      d.instIdx = dIdx;
      const sc = d.remaining > 0 ? 1 : 0.0001;
      const gy = this.elevationFn(d.x, d.z);
      _pos.set(d.x, gy, d.z);
      _scale.set(sc, sc, sc);
      _mat4.compose(_pos, _quat, _scale);
      this.depBaseInst.setMatrixAt(dIdx, _mat4);
      this.depCrystalInst.setMatrixAt(dIdx, _mat4);

      const spec = RESOURCE_SPECS.find((r) => r.key === d.resourceKey);
      _col.setHex(spec?.colorHex ?? 0x38bdf8);
      this.depCrystalInst.setColorAt(dIdx, _col);
      dIdx += 1;
    }
    this.depBaseInst.count = dIdx;
    this.depCrystalInst.count = dIdx;
    this.depBaseInst.instanceMatrix.needsUpdate = true;
    this.depCrystalInst.instanceMatrix.needsUpdate = true;
    if (this.depCrystalInst.instanceColor) {
      this.depCrystalInst.instanceColor.needsUpdate = true;
    }
  }

  updateTreeScale(t: InstancedTreeRecord, active: boolean): void {
    const sc = active ? t.baseScale : t.baseScale * 0.3;
    _pos.set(t.x, this.elevationFn(t.x, t.z), t.z);
    _quat.identity();
    _scale.set(sc, sc, sc);
    _mat4.compose(_pos, _quat, _scale);
    if (t.kind === 'maderero') {
      this.pineTrunkInst.setMatrixAt(t.instIdx, _mat4);
      this.pineLowInst.setMatrixAt(t.instIdx, _mat4);
      this.pineTopInst.setMatrixAt(t.instIdx, _mat4);
      this.pineTrunkInst.instanceMatrix.needsUpdate = true;
      this.pineLowInst.instanceMatrix.needsUpdate = true;
      this.pineTopInst.instanceMatrix.needsUpdate = true;
    } else {
      this.fruitTrunkInst.setMatrixAt(t.instIdx, _mat4);
      this.fruitCanopyInst.setMatrixAt(t.instIdx, _mat4);
      this.fruitOrbsInst.setMatrixAt(t.instIdx, _mat4);
      this.fruitTrunkInst.instanceMatrix.needsUpdate = true;
      this.fruitCanopyInst.instanceMatrix.needsUpdate = true;
      this.fruitOrbsInst.instanceMatrix.needsUpdate = true;
    }
  }

  updateMineActive(m: InstancedMineRecord, active: boolean): void {
    const sc = active ? 1 : 0.0001;
    _pos.set(m.x, this.elevationFn(m.x, m.z), m.z);
    _quat.identity();
    _scale.set(sc, sc, sc);
    _mat4.compose(_pos, _quat, _scale);
    this.mineDomeInst.setMatrixAt(m.instIdx, _mat4);
    this.mineVeinInst.setMatrixAt(m.instIdx, _mat4);
    this.mineDomeInst.instanceMatrix.needsUpdate = true;
    this.mineVeinInst.instanceMatrix.needsUpdate = true;
  }

  updateDepositActive(d: InstancedDepositRecord, active: boolean): void {
    const sc = active ? 1 : 0.0001;
    _pos.set(d.x, this.elevationFn(d.x, d.z), d.z);
    _quat.identity();
    _scale.set(sc, sc, sc);
    _mat4.compose(_pos, _quat, _scale);
    this.depBaseInst.setMatrixAt(d.instIdx, _mat4);
    this.depCrystalInst.setMatrixAt(d.instIdx, _mat4);
    this.depBaseInst.instanceMatrix.needsUpdate = true;
    this.depCrystalInst.instanceMatrix.needsUpdate = true;
  }

  updateFrame(
    elapsed: number,
    camX: number,
    camZ: number,
    nearbyDeposits: readonly InstancedDepositRecord[],
    nearbyMines: readonly InstancedMineRecord[]
  ): void {
    this.depTimeUniform.value = elapsed;

    let slot = 0;
    const maxSlots = this.labelPool.length;
    const labelRSq = 65 * 65;

    for (let i = 0; i < nearbyDeposits.length && slot < maxSlots; i += 1) {
      const d = nearbyDeposits[i];
      if (d.remaining <= 0) continue;
      const d2 = (d.x - camX) ** 2 + (d.z - camZ) ** 2;
      if (d2 > labelRSq) continue;
      const spec = RESOURCE_SPECS.find((r) => r.key === d.resourceKey);
      const tex = this.getOrCreateLabelTex(
        `dep-${d.resourceKey}`,
        spec?.label ?? d.label,
        `Veta Científica (${spec?.shortLabel ?? d.resourceKey})`,
        spec?.colorCss ?? '#38bdf8'
      );
      const spr = this.labelPool[slot];
      const mat = spr.material as THREE.SpriteMaterial;
      if (mat.map !== tex) {
        mat.map = tex;
        mat.needsUpdate = true;
      }
      spr.position.set(d.x, this.elevationFn(d.x, d.z) + 3.1, d.z);
      spr.visible = true;
      slot += 1;
    }

    for (let i = 0; i < nearbyMines.length && slot < maxSlots; i += 1) {
      const m = nearbyMines[i];
      if (m.remaining <= 0) continue;
      const d2 = (m.x - camX) ** 2 + (m.z - camZ) ** 2;
      if (d2 > labelRSq) continue;
      const tex = this.getOrCreateLabelTex(
        'mine-mineral',
        'Mina de Minerales',
        'Extracción Estratégica',
        '#fbbf24'
      );
      const spr = this.labelPool[slot];
      const mat = spr.material as THREE.SpriteMaterial;
      if (mat.map !== tex) {
        mat.map = tex;
        mat.needsUpdate = true;
      }
      spr.position.set(m.x, this.elevationFn(m.x, m.z) + 2.8, m.z);
      spr.visible = true;
      slot += 1;
    }

    for (; slot < maxSlots; slot += 1) {
      this.labelPool[slot].visible = false;
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const tex of this.labelTexCache.values()) tex.dispose();
    this.labelTexCache.clear();
    for (const s of this.labelPool) {
      (s.material as THREE.SpriteMaterial).dispose();
    }
  }
}

// ============================================================================
// 4. CAPA DE 1,000+ REINOS INSTANCIADOS + POOL DE CORDONES N² DETALLADOS
// ============================================================================

export interface InstancedKingdomRecord {
  id: string;
  name: string;
  accentHex: number;
  accentCss: string;
  centerX: number;
  centerZ: number;
  wallRadius: number;
  memberCount: number;
  fortificationLevel?: number;
  isPlayer?: boolean;
}

interface PooledKingdomCordon {
  kingdomId: string;
  expansionTier: number;
  fortificationLevel: number;
  group: THREE.Group;
  lastUsedFrame: number;
}

export class InstancedKingdomLayer {
  readonly group = new THREE.Group();
  readonly detailedGroup = new THREE.Group();

  private keepInst: THREE.InstancedMesh;
  private spireInst: THREE.InstancedMesh;
  private ringInst: THREE.InstancedMesh;
  private beaconInst: THREE.InstancedMesh;
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  private cordonPool = new Map<string, PooledKingdomCordon>();
  private readonly maxDetailedCordons = 10;
  private detailedHiddenIds = new Set<string>();
  private lastRecords: InstancedKingdomRecord[] = [];
  private recordIndexById = new Map<string, number>();
  private elevationFn: (x: number, z: number) => number;

  constructor(
    maxKingdoms = 1400,
    elevationFn: (x: number, z: number) => number = () => 0
  ) {
    this.elevationFn = elevationFn;
    this.group.add(this.detailedGroup);

    const keepGeo = new THREE.CylinderGeometry(3.2, 4.4, 5.2, 8);
    keepGeo.translate(0, 2.6, 0);
    const keepMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.72,
      metalness: 0.35,
    });

    const spireGeo = new THREE.ConeGeometry(3.8, 3.8, 8);
    spireGeo.translate(0, 7.1, 0);
    const spireMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.5,
    });

    const ringGeo = new THREE.RingGeometry(0.92, 1.0, 24);
    ringGeo.rotateX(-Math.PI / 2);
    ringGeo.translate(0, 0.14, 0);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const beaconGeo = new THREE.OctahedronGeometry(1.45, 0);
    beaconGeo.translate(0, 10.4, 0);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.6,
    });

    this.keepInst = new THREE.InstancedMesh(keepGeo, keepMat, maxKingdoms);
    this.spireInst = new THREE.InstancedMesh(spireGeo, spireMat, maxKingdoms);
    this.ringInst = new THREE.InstancedMesh(ringGeo, ringMat, maxKingdoms);
    this.beaconInst = new THREE.InstancedMesh(beaconGeo, beaconMat, maxKingdoms);

    for (const im of [
      this.keepInst,
      this.spireInst,
      this.ringInst,
      this.beaconInst,
    ]) {
      im.frustumCulled = false;
      im.count = 0;
      this.group.add(im);
    }

    this.geometries.push(keepGeo, spireGeo, ringGeo, beaconGeo);
    this.materials.push(keepMat, spireMat, ringMat, beaconMat);
  }

  clear(): void {
    this.keepInst.count = 0;
    this.spireInst.count = 0;
    this.ringInst.count = 0;
    this.beaconInst.count = 0;
    this.lastRecords = [];
    this.recordIndexById.clear();
    this.detailedHiddenIds.clear();
    for (const item of this.cordonPool.values()) {
      this.detailedGroup.remove(item.group);
      this.disposeTree(item.group);
    }
    this.cordonPool.clear();
  }

  private disposeTree(obj: THREE.Object3D): void {
    obj.traverse((ch) => {
      if (ch instanceof THREE.Mesh || ch instanceof THREE.Sprite) {
        ch.geometry?.dispose();
        const m = ch.material;
        const dm = (mat: THREE.Material) => {
          const anyM = mat as THREE.MeshStandardMaterial;
          anyM.map?.dispose();
          mat.dispose();
        };
        if (Array.isArray(m)) m.forEach(dm);
        else if (m) dm(m);
      }
    });
  }

  syncAll(records: InstancedKingdomRecord[]): void {
    this.lastRecords = records;
    this.recordIndexById.clear();
    let idx = 0;
    _quat.identity();

    for (
      let i = 0;
      i < records.length && idx < this.keepInst.instanceMatrix.count;
      i += 1
    ) {
      const k = records[i];
      if (k.isPlayer) continue; // Mi Reino usa su propio cordonGroup + capitalParts siempre visible
      this.recordIndexById.set(k.id, idx);

      const hideMacro = this.detailedHiddenIds.has(k.id);
      const sc = hideMacro ? 0.0001 : 1;
      const gy = this.elevationFn(k.centerX, k.centerZ);
      _pos.set(k.centerX, gy, k.centerZ);
      _scale.set(sc, sc, sc);
      _mat4.compose(_pos, _quat, _scale);
      this.keepInst.setMatrixAt(idx, _mat4);
      this.spireInst.setMatrixAt(idx, _mat4);
      this.beaconInst.setMatrixAt(idx, _mat4);

      const ringScale = hideMacro ? 0.0001 : Math.max(12, k.wallRadius);
      _scale.set(ringScale, 1, ringScale);
      _mat4.compose(_pos, _quat, _scale);
      this.ringInst.setMatrixAt(idx, _mat4);

      _col.setHex(k.accentHex);
      this.spireInst.setColorAt(idx, _col);
      this.ringInst.setColorAt(idx, _col);
      this.beaconInst.setColorAt(idx, _col);
      idx += 1;
    }

    this.keepInst.count = idx;
    this.spireInst.count = idx;
    this.ringInst.count = idx;
    this.beaconInst.count = idx;
    this.keepInst.instanceMatrix.needsUpdate = true;
    this.spireInst.instanceMatrix.needsUpdate = true;
    this.ringInst.instanceMatrix.needsUpdate = true;
    this.beaconInst.instanceMatrix.needsUpdate = true;
    if (this.spireInst.instanceColor) this.spireInst.instanceColor.needsUpdate = true;
    if (this.ringInst.instanceColor) this.ringInst.instanceColor.needsUpdate = true;
    if (this.beaconInst.instanceColor)
      this.beaconInst.instanceColor.needsUpdate = true;
  }

  updateDetailedNearby(
    camX: number,
    camZ: number,
    nearbyKingdoms: readonly InstancedKingdomRecord[],
    frameTick: number
  ): void {
    const detailRSq = 780 * 780;
    const candidates: { rec: InstancedKingdomRecord; d2: number }[] = [];

    for (let i = 0; i < nearbyKingdoms.length; i += 1) {
      const k = nearbyKingdoms[i];
      if (k.isPlayer) continue;
      const d2 = (k.centerX - camX) ** 2 + (k.centerZ - camZ) ** 2;
      if (d2 <= detailRSq) {
        candidates.push({ rec: k, d2 });
      }
    }
    candidates.sort((a, b) => a.d2 - b.d2);

    const activeIds = new Set<string>();
    const limit = Math.min(this.maxDetailedCordons, candidates.length);
    let maskChanged = false;

    for (let i = 0; i < limit; i += 1) {
      const k = candidates[i].rec;
      activeIds.add(k.id);
      let entry = this.cordonPool.get(k.id);
      const nextTier = Math.floor(Math.max(0, k.memberCount) / 100);
      const nextFort = k.fortificationLevel ?? 0;
      if (
        entry &&
        (entry.expansionTier !== nextTier ||
          entry.fortificationLevel !== nextFort)
      ) {
        this.detailedGroup.remove(entry.group);
        this.disposeTree(entry.group);
        this.cordonPool.delete(k.id);
        entry = undefined;
      }
      if (!entry) {
        // Evict LRU if pool is full
        while (this.cordonPool.size >= this.maxDetailedCordons) {
          let oldestKey: string | null = null;
          let oldestFrame = Infinity;
          for (const [ek, ev] of this.cordonPool.entries()) {
            if (!activeIds.has(ek) && ev.lastUsedFrame < oldestFrame) {
              oldestFrame = ev.lastUsedFrame;
              oldestKey = ek;
            }
          }
          if (!oldestKey) break;
          const victim = this.cordonPool.get(oldestKey)!;
          this.detailedGroup.remove(victim.group);
          this.disposeTree(victim.group);
          this.cordonPool.delete(oldestKey);
        }
        const built = buildKingdomWallCordon(
          Math.max(1, k.memberCount),
          k.accentHex,
          k.accentCss,
          k.name,
          { fortificationLevel: nextFort }
        );
        const gy = this.elevationFn(k.centerX, k.centerZ);
        built.group.position.set(k.centerX, gy, k.centerZ);
        this.detailedGroup.add(built.group);
        entry = {
          kingdomId: k.id,
          expansionTier: nextTier,
          fortificationLevel: nextFort,
          group: built.group,
          lastUsedFrame: frameTick,
        };
        this.cordonPool.set(k.id, entry);
      }
      entry.group.visible = true;
      entry.group.position.set(k.centerX, this.elevationFn(k.centerX, k.centerZ), k.centerZ);
      entry.lastUsedFrame = frameTick;
      if (!this.detailedHiddenIds.has(k.id)) {
        this.detailedHiddenIds.add(k.id);
        maskChanged = true;
      }
    }

    for (const [eid, entry] of this.cordonPool.entries()) {
      if (!activeIds.has(eid)) {
        entry.group.visible = false;
        if (this.detailedHiddenIds.has(eid)) {
          this.detailedHiddenIds.delete(eid);
          maskChanged = true;
        }
      }
    }

    if (maskChanged && this.lastRecords.length > 0) {
      this.syncAll(this.lastRecords);
    }
  }

  dispose(): void {
    this.clear();
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
  }
}

// ============================================================================
// 5. MULTITUD DE NODOS VIRTUALIZADA (GPU Instanced Crowd + 80 Rigs Pool)
// ============================================================================

export interface VirtualNodeView {
  id: string;
  name: string;
  gender: CharacterGender;
  cardNumber: number;
  personalityLabel: string;
  professionLabel: string;
  accentCss: string;
  accentHex: number;
  thought: string;
  innerThought: string;
  x: number;
  z: number;
  rotY: number;
  walkPhase: number;
  hp: number;
  maxHp: number;
  isCombat: boolean;
  isInteracting: boolean;
  isFallen: boolean;
  respawnTimer: number;
  isPlayerOwned?: boolean;
  kingdomRank: string;
  hasKingdom: boolean;
  unlockedCount: number;
  spriteKey: string;
  attackSwingTimer: number;
  squadSize?: number;
}

interface PooledRigSlot {
  parts: CharacterMeshParts;
  gender: CharacterGender;
  boundNodeId: string | null;
  lastAccentHex: number;
  lastSpriteKey: string;
  lastUsedTick: number;
}

export class VirtualizedNodeCrowdLayer {
  readonly group = new THREE.Group();
  readonly activeRigsGroup = new THREE.Group();

  private crowdBodyInst: THREE.InstancedMesh;
  private crowdHeadInst: THREE.InstancedMesh;
  private bodyGeo: THREE.BufferGeometry;
  private headGeo: THREE.BufferGeometry;
  private bodyMat: THREE.MeshStandardMaterial;
  private headMat: THREE.MeshStandardMaterial;

  private malePool: PooledRigSlot[] = [];
  private femalePool: PooledRigSlot[] = [];
  private boundSlotByNodeId = new Map<string, PooledRigSlot>();

  // Bounded LRU texture cache for overhead nameplates
  private nameplateCache = new Map<string, THREE.CanvasTexture>();
  private readonly maxNameplateCache = 96;

  private readonly maxPoolPerGender = 42; // up to 84 detailed rigs total
  private elevationFn: (x: number, z: number) => number;

  constructor(
    maxCrowdInstances = 2800,
    elevationFn: (x: number, z: number) => number = () => 0
  ) {
    this.elevationFn = elevationFn;
    this.group.add(this.activeRigsGroup);

    this.bodyGeo = new THREE.CylinderGeometry(0.24, 0.3, 1.32, 7);
    this.bodyGeo.translate(0, 0.66, 0);
    this.bodyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.62,
      metalness: 0.14,
    });

    this.headGeo = new THREE.SphereGeometry(0.21, 7, 6);
    this.headGeo.translate(0, 1.56, 0);
    this.headMat = new THREE.MeshStandardMaterial({
      color: 0xe6b89c,
      roughness: 0.72,
    });

    this.crowdBodyInst = new THREE.InstancedMesh(
      this.bodyGeo,
      this.bodyMat,
      maxCrowdInstances
    );
    this.crowdHeadInst = new THREE.InstancedMesh(
      this.headGeo,
      this.headMat,
      maxCrowdInstances
    );
    this.crowdBodyInst.frustumCulled = false;
    this.crowdHeadInst.frustumCulled = false;
    this.crowdBodyInst.count = 0;
    this.crowdHeadInst.count = 0;
    this.group.add(this.crowdBodyInst);
    this.group.add(this.crowdHeadInst);
  }

  getInteractiveTargets(): THREE.Object3D[] {
    return this.activeRigsGroup.children;
  }

  getBoundRig(nodeId: string): CharacterMeshParts | null {
    return this.boundSlotByNodeId.get(nodeId)?.parts ?? null;
  }

  clearAssignments(): void {
    this.boundSlotByNodeId.clear();
    for (const s of this.malePool) {
      s.boundNodeId = null;
      s.parts.root.visible = false;
    }
    for (const s of this.femalePool) {
      s.boundNodeId = null;
      s.parts.root.visible = false;
    }
    this.crowdBodyInst.count = 0;
    this.crowdHeadInst.count = 0;
  }

  private getOrCreateRigSlot(
    gender: CharacterGender,
    tick: number,
    activeIds: ReadonlySet<string>
  ): PooledRigSlot | null {
    const pool = gender === 'masculino' ? this.malePool : this.femalePool;

    // 1. Free slot?
    for (let i = 0; i < pool.length; i += 1) {
      if (!pool[i].boundNodeId || !activeIds.has(pool[i].boundNodeId!)) {
        return pool[i];
      }
    }

    // 2. Grow pool up to budget
    if (pool.length < this.maxPoolPerGender) {
      const parts = buildCharacterMesh(gender, 0x38bdf8);
      parts.root.visible = false;
      this.activeRigsGroup.add(parts.root);
      const slot: PooledRigSlot = {
        parts,
        gender,
        boundNodeId: null,
        lastAccentHex: 0x38bdf8,
        lastSpriteKey: '',
        lastUsedTick: tick,
      };
      pool.push(slot);
      return slot;
    }

    // 3. Steal oldest slot not in activeIds
    let oldest: PooledRigSlot | null = null;
    let oldestTick = Infinity;
    for (let i = 0; i < pool.length; i += 1) {
      const s = pool[i];
      if (!activeIds.has(s.boundNodeId ?? '') && s.lastUsedTick < oldestTick) {
        oldestTick = s.lastUsedTick;
        oldest = s;
      }
    }
    return oldest;
  }

  private getNameplateTexture(v: VirtualNodeView): THREE.CanvasTexture {
    const cached = this.nameplateCache.get(v.spriteKey);
    if (cached) {
      // Refresh LRU position
      this.nameplateCache.delete(v.spriteKey);
      this.nameplateCache.set(v.spriteKey, cached);
      return cached;
    }
    if (this.nameplateCache.size >= this.maxNameplateCache) {
      const oldestKey = this.nameplateCache.keys().next().value;
      if (oldestKey !== undefined) {
        const oldTex = this.nameplateCache.get(oldestKey);
        oldTex?.dispose();
        this.nameplateCache.delete(oldestKey);
      }
    }
    const kTag =
      v.kingdomRank === 'rey' ? '👑 ' : v.hasKingdom ? '🏰 ' : '';
    const tex = createCharacterNameplateTexture({
      name: `${kTag}${v.name} #${v.cardNumber}`,
      gender: v.gender,
      personalityLabel: v.personalityLabel,
      professionLabel: v.professionLabel,
      accentCss: v.accentCss,
      thought: v.thought,
      innerThought:
        v.isInteracting || v.isCombat || v.innerThought
          ? v.innerThought
          : undefined,
      isInteracting: v.isInteracting,
      isCombat: v.isCombat,
      hpRatio: v.hp / Math.max(1, v.maxHp),
      unlockedCount: v.unlockedCount,
    });
    this.nameplateCache.set(v.spriteKey, tex);
    return tex;
  }

  updateFrame(
    allNodes: readonly VirtualNodeView[],
    camX: number,
    camZ: number,
    renderRadiusSq: number,
    maxDetailedRigs: number,
    armorTier: number,
    priorityIds: ReadonlySet<string>,
    tick: number
  ): void {
    const detailDistSq = Math.min(renderRadiusSq, 230 * 230);
    const spriteDistSq = 165 * 165;

    // 1. Collect detailed candidates (priority nodes + closest nodes within 230m)
    const detailCandidates: { node: VirtualNodeView; d2: number; prio: boolean }[] = [];

    for (let i = 0; i < allNodes.length; i += 1) {
      const n = allNodes[i];
      if (n.isFallen || n.respawnTimer > 0) continue;
      const d2 = (n.x - camX) ** 2 + (n.z - camZ) ** 2;
      const isPrio = priorityIds.has(n.id) || Boolean(n.isPlayerOwned && d2 <= renderRadiusSq);
      if (isPrio || d2 <= detailDistSq) {
        detailCandidates.push({ node: n, d2, prio: isPrio });
      }
    }

    if (detailCandidates.length > maxDetailedRigs) {
      detailCandidates.sort((a, b) => {
        if (a.prio !== b.prio) return a.prio ? -1 : 1;
        return a.d2 - b.d2;
      });
      detailCandidates.length = maxDetailedRigs;
    }

    const activeDetailedSet = new Set<string>();
    for (let i = 0; i < detailCandidates.length; i += 1) {
      activeDetailedSet.add(detailCandidates[i].node.id);
    }

    // Release slots no longer detailed
    for (const [nid, slot] of this.boundSlotByNodeId.entries()) {
      if (!activeDetailedSet.has(nid)) {
        slot.boundNodeId = null;
        slot.parts.root.visible = false;
        this.boundSlotByNodeId.delete(nid);
      }
    }

    // Bind & animate detailed rigs
    for (let i = 0; i < detailCandidates.length; i += 1) {
      const { node, d2, prio } = detailCandidates[i];
      let slot = this.boundSlotByNodeId.get(node.id);
      if (!slot) {
        slot = this.getOrCreateRigSlot(node.gender, tick, activeDetailedSet) ?? undefined;
        if (!slot) continue;
        if (slot.boundNodeId) {
          this.boundSlotByNodeId.delete(slot.boundNodeId);
        }
        slot.boundNodeId = node.id;
        slot.lastSpriteKey = '';
        this.boundSlotByNodeId.set(node.id, slot);
        slot.parts.root.traverse((ch) => {
          ch.userData.interactiveTarget = { kind: 'node', id: node.id };
        });
      }

      slot.lastUsedTick = tick;
      const parts = slot.parts;
      const nodeGroundY = this.elevationFn(node.x, node.z);
      parts.root.visible = true;
      parts.root.position.set(node.x, nodeGroundY, node.z);
      parts.root.rotation.y = node.rotY;
      const squadMul = node.squadSize && node.squadSize > 1 ? 1.24 : 1.0;
      parts.root.scale.setScalar(squadMul);

      if (slot.lastAccentHex !== node.accentHex) {
        slot.lastAccentHex = node.accentHex;
        parts.outfitMat?.color.setHex(node.accentHex);
        (parts.auraRing.material as THREE.MeshBasicMaterial).color.setHex(
          node.accentHex
        );
      }

      updateCharacterArmorVisuals(parts, armorTier);

      if (prio || d2 <= spriteDistSq) {
        if (slot.lastSpriteKey !== node.spriteKey) {
          slot.lastSpriteKey = node.spriteKey;
          const tex = this.getNameplateTexture(node);
          const sMat = parts.nameSprite.material as THREE.SpriteMaterial;
          sMat.map = tex;
          sMat.needsUpdate = true;
        }
        parts.nameSprite.visible = true;
      } else {
        parts.nameSprite.visible = false;
      }

      const swing = Math.sin(node.walkPhase) * 0.55;
      parts.leftLegPivot.rotation.x = swing;
      parts.rightLegPivot.rotation.x = -swing;
      parts.leftArmPivot.rotation.x = -swing * 0.7;
      if (node.attackSwingTimer > 0) {
        parts.rightArmPivot.rotation.x =
          -1.6 + Math.sin(node.attackSwingTimer * 18) * 1.1;
      } else {
        parts.rightArmPivot.rotation.x = swing * 0.7;
      }
    }

    // 2. Render remaining visible nodes within renderRadiusSq as GPU instanced crowd (2 draw calls!)
    let crowdCount = 0;
    const maxCrowd = this.crowdBodyInst.instanceMatrix.count;
    for (let i = 0; i < allNodes.length && crowdCount < maxCrowd; i += 1) {
      const n = allNodes[i];
      if (n.isFallen || n.respawnTimer > 0 || activeDetailedSet.has(n.id)) {
        continue;
      }
      const d2 = (n.x - camX) ** 2 + (n.z - camZ) ** 2;
      if (d2 > renderRadiusSq) continue;

      const bob = Math.abs(Math.sin(n.walkPhase)) * 0.08;
      const nGroundY = this.elevationFn(n.x, n.z);
      _pos.set(n.x, nGroundY + bob, n.z);
      _euler.set(0, n.rotY, 0);
      _quat.setFromEuler(_euler);
      const scaleMul =
        n.squadSize && n.squadSize > 1 ? 1.24 : n.kingdomRank === 'rey' ? 1.16 : 1.0;
      _scale.set(scaleMul, scaleMul, scaleMul);
      _mat4.compose(_pos, _quat, _scale);

      this.crowdBodyInst.setMatrixAt(crowdCount, _mat4);
      this.crowdHeadInst.setMatrixAt(crowdCount, _mat4);
      _col.setHex(n.isCombat ? 0xf43f5e : n.accentHex);
      this.crowdBodyInst.setColorAt(crowdCount, _col);
      crowdCount += 1;
    }

    this.crowdBodyInst.count = crowdCount;
    this.crowdHeadInst.count = crowdCount;
    this.crowdBodyInst.instanceMatrix.needsUpdate = true;
    this.crowdHeadInst.instanceMatrix.needsUpdate = true;
    if (this.crowdBodyInst.instanceColor) {
      this.crowdBodyInst.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    this.clearAssignments();
    for (const tex of this.nameplateCache.values()) {
      tex.dispose();
    }
    this.nameplateCache.clear();
    this.bodyGeo.dispose();
    this.headGeo.dispose();
    this.bodyMat.dispose();
    this.headMat.dispose();
  }
}
