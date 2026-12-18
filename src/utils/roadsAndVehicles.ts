import * as THREE from 'three';
import { ScientificResources } from './quantumTech100';

// ============================================================================
// 1. NIVELES DE FORTIFICACIÓN (MURALLAS Y CARRETERAS)
// ============================================================================

export interface FortificationTierSpec {
  level: number;
  name: string;
  description: string;
  accentHex: number;
  accentCss: string;
  wallColorHex: number;
  trimColorHex: number;
  roadSurfaceHex: number;
  speedBonus: number;
  tollMultiplier: number;
  defenseBonusPct: number;
  cost: Partial<ScientificResources>;
}

export const WALL_FORTIFICATION_TIERS: FortificationTierSpec[] = [
  {
    level: 0,
    name: 'Muralla Base',
    description: 'Cordón inicial de piedra y argamasa.',
    accentHex: 0x64748b,
    accentCss: '#94a3b8',
    wallColorHex: 0x262d38,
    trimColorHex: 0x475569,
    roadSurfaceHex: 0x334155,
    speedBonus: 0,
    tollMultiplier: 1,
    defenseBonusPct: 0,
    cost: {},
  },
  {
    level: 1,
    name: 'Empalizada Reforzada',
    description: 'Vigas de madera selladas y contrafuertes minerales.',
    accentHex: 0xf59e0b,
    accentCss: '#fbbf24',
    wallColorHex: 0x334155,
    trimColorHex: 0xd97706,
    roadSurfaceHex: 0x3f4756,
    speedBonus: 0,
    tollMultiplier: 1,
    defenseBonusPct: 20,
    cost: { madera: 45, minerales: 35, auQ: 25 },
  },
  {
    level: 2,
    name: 'Piedra Ciclópea',
    description: 'Bloques ensamblados de alta densidad y almenas de acero.',
    accentHex: 0x38bdf8,
    accentCss: '#38bdf8',
    wallColorHex: 0x1e293b,
    trimColorHex: 0x94a3b8,
    roadSurfaceHex: 0x273449,
    speedBonus: 0,
    tollMultiplier: 1,
    defenseBonusPct: 45,
    cost: { madera: 80, minerales: 85, auQ: 50 },
  },
  {
    level: 3,
    name: 'Bastión Cristal Cry',
    description: 'Refuerzo cristalino Cry que disipa impactos de asedio.',
    accentHex: 0x22d3ee,
    accentCss: '#22d3ee',
    wallColorHex: 0x172554,
    trimColorHex: 0x22d3ee,
    roadSurfaceHex: 0x1e3a5f,
    speedBonus: 0,
    tollMultiplier: 1,
    defenseBonusPct: 80,
    cost: { minerales: 110, cry: 30, auQ: 90 },
  },
  {
    level: 4,
    name: 'Ciudadela de Oricalco',
    description: 'Blindaje áureo de Oricalco con torres estabilizadoras.',
    accentHex: 0xfacc15,
    accentCss: '#fde047',
    wallColorHex: 0x292524,
    trimColorHex: 0xfacc15,
    roadSurfaceHex: 0x2d2a24,
    speedBonus: 0,
    tollMultiplier: 1,
    defenseBonusPct: 130,
    cost: { minerales: 140, cry: 40, ori: 20, auQ: 140 },
  },
  {
    level: 5,
    name: 'Muralla Cuántica Eterna',
    description: 'Barrera diamantina de rango soberano máximo.',
    accentHex: 0xc084fc,
    accentCss: '#e879f9',
    wallColorHex: 0x1e1b4b,
    trimColorHex: 0xc084fc,
    roadSurfaceHex: 0x1b1a3a,
    speedBonus: 0,
    tollMultiplier: 1,
    defenseBonusPct: 200,
    cost: { minerales: 180, cry: 60, ori: 35, dia: 15, auQ: 220 },
  },
];

export const ROAD_FORTIFICATION_TIERS: FortificationTierSpec[] = [
  {
    level: 0,
    name: 'Terracería Vial',
    description: 'Calzada estándar con bordes nivelados (+5 Vel).',
    accentHex: 0x94a3b8,
    accentCss: '#cbd5e1',
    wallColorHex: 0x334155,
    trimColorHex: 0x64748b,
    roadSurfaceHex: 0x334155,
    speedBonus: 5.0,
    tollMultiplier: 1.0,
    defenseBonusPct: 0,
    cost: {},
  },
  {
    level: 1,
    name: 'Calzada Empedrada',
    description: 'Adoquines y bordillos de madera/mineral (+6.5 Vel · ×1.25 peaje).',
    accentHex: 0xfbbf24,
    accentCss: '#fbbf24',
    wallColorHex: 0x475569,
    trimColorHex: 0xd97706,
    roadSurfaceHex: 0x3b4252,
    speedBonus: 6.5,
    tollMultiplier: 1.25,
    defenseBonusPct: 15,
    cost: { madera: 25, minerales: 25, auQ: 15 },
  },
  {
    level: 2,
    name: 'Vía Imperial',
    description: 'Doble carril con refuerzo metálico (+8.5 Vel · ×1.55 peaje).',
    accentHex: 0x38bdf8,
    accentCss: '#38bdf8',
    wallColorHex: 0x1e293b,
    trimColorHex: 0x94a3b8,
    roadSurfaceHex: 0x263244,
    speedBonus: 8.5,
    tollMultiplier: 1.55,
    defenseBonusPct: 35,
    cost: { madera: 45, minerales: 55, auQ: 30 },
  },
  {
    level: 3,
    name: 'Autopista Cry',
    description: 'Rieles conductores de cristal Cry (+11.0 Vel · ×1.9 peaje).',
    accentHex: 0x22d3ee,
    accentCss: '#22d3ee',
    wallColorHex: 0x172554,
    trimColorHex: 0x22d3ee,
    roadSurfaceHex: 0x162a45,
    speedBonus: 11.0,
    tollMultiplier: 1.9,
    defenseBonusPct: 60,
    cost: { minerales: 65, cry: 20, auQ: 55 },
  },
  {
    level: 4,
    name: 'Corredor de Oricalco',
    description: 'Calzada blindada áurea para convoyes pesados (+13.5 Vel · ×2.3 peaje).',
    accentHex: 0xfacc15,
    accentCss: '#fde047',
    wallColorHex: 0x292524,
    trimColorHex: 0xfacc15,
    roadSurfaceHex: 0x24221d,
    speedBonus: 13.5,
    tollMultiplier: 2.3,
    defenseBonusPct: 90,
    cost: { minerales: 85, cry: 25, ori: 15, auQ: 90 },
  },
  {
    level: 5,
    name: 'Vía Cuántica Eterna',
    description: 'Levitación magnética sobre trazado curvo perfecto (+16.5 Vel · ×2.8 peaje).',
    accentHex: 0xe879f9,
    accentCss: '#e879f9',
    wallColorHex: 0x1e1b4b,
    trimColorHex: 0xc084fc,
    roadSurfaceHex: 0x181736,
    speedBonus: 16.5,
    tollMultiplier: 2.8,
    defenseBonusPct: 140,
    cost: { minerales: 110, cry: 35, ori: 25, dia: 10, auQ: 140 },
  },
];

export function formatResourceCostText(cost: Partial<ScientificResources>): string {
  const parts: string[] = [];
  if (cost.madera) parts.push(`${cost.madera} Mad`);
  if (cost.minerales) parts.push(`${cost.minerales} Min`);
  if (cost.cry) parts.push(`${cost.cry} Cry`);
  if (cost.ori) parts.push(`${cost.ori} Ori`);
  if (cost.dia) parts.push(`${cost.dia} Dia`);
  if (cost.eo) parts.push(`${cost.eo} Eo`);
  if (cost.auQ) parts.push(`${cost.auQ} Au-Q`);
  return parts.join(' · ') || 'Sin costo';
}

export function canAffordCost(
  res: ScientificResources,
  cost: Partial<ScientificResources>
): boolean {
  return (Object.keys(cost) as (keyof ScientificResources)[]).every((k) => {
    const req = cost[k] ?? 0;
    return req <= 0 || (res[k] ?? 0) >= req;
  });
}

export function negateCost(
  cost: Partial<ScientificResources>
): Partial<ScientificResources> {
  const out: Partial<ScientificResources> = {};
  (Object.keys(cost) as (keyof ScientificResources)[]).forEach((k) => {
    const v = cost[k];
    if (typeof v === 'number' && v > 0) out[k] = -v;
  });
  return out;
}

// ============================================================================
// 2. SUAVIZADO DE TRAZOS Y REPARACIÓN DE BORDES PARA CARRETERAS CURVAS
// ============================================================================

export interface RoadPoint2D {
  x: number;
  z: number;
}

export interface SmoothedRoadResult {
  points: RoadPoint2D[];
  lengthMeters: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Filtra temblores de dedo manteniendo fielmente rectas y curvas del jugador,
 * luego suaviza mediante spline Catmull-Rom centrípeto y muestreo uniforme.
 */
export function smoothAndRepairRoadPath(
  rawPoints: RoadPoint2D[]
): SmoothedRoadResult {
  if (rawPoints.length === 0) {
    return { points: [], lengthMeters: 0, minX: 0, maxX: 0, minZ: 0, maxZ: 0 };
  }
  if (rawPoints.length === 1) {
    const p = rawPoints[0];
    return {
      points: [{ x: p.x, z: p.z }],
      lengthMeters: 0,
      minX: p.x,
      maxX: p.x,
      minZ: p.z,
      maxZ: p.z,
    };
  }

  // Paso 1: Filtrar micro-temblores (< 3.5m) manteniendo primer y último punto exactos
  const filtered: RoadPoint2D[] = [{ ...rawPoints[0] }];
  for (let i = 1; i < rawPoints.length - 1; i += 1) {
    const prev = filtered[filtered.length - 1];
    const cur = rawPoints[i];
    if (Math.hypot(cur.x - prev.x, cur.z - prev.z) >= 3.5) {
      filtered.push({ x: cur.x, z: cur.z });
    }
  }
  const last = rawPoints[rawPoints.length - 1];
  const tail = filtered[filtered.length - 1];
  if (Math.hypot(last.x - tail.x, last.z - tail.z) >= 1.5) {
    filtered.push({ x: last.x, z: last.z });
  } else if (filtered.length > 1) {
    filtered[filtered.length - 1] = { x: last.x, z: last.z };
  }

  // Paso 2: Despunte de picos de un solo punto (evita quiebres chuecos manteniendo curvas)
  const despiked: RoadPoint2D[] = filtered.map((p) => ({ ...p }));
  for (let pass = 0; pass < 2 && despiked.length >= 3; pass += 1) {
    for (let i = 1; i < despiked.length - 1; i += 1) {
      const a = despiked[i - 1];
      const b = despiked[i];
      const c = despiked[i + 1];
      const mx = (a.x + c.x) * 0.5;
      const mz = (a.z + c.z) * 0.5;
      // Blend 35% hacia punto medio local: endereza zigzags sin borrar curvas reales
      despiked[i] = {
        x: b.x * 0.65 + mx * 0.35,
        z: b.z * 0.65 + mz * 0.35,
      };
    }
  }

  // Paso 3: Spline Catmull-Rom centrípeto con muestreo uniforme cada ~4.2m
  let rawLen = 0;
  for (let i = 1; i < despiked.length; i += 1) {
    rawLen += Math.hypot(
      despiked[i].x - despiked[i - 1].x,
      despiked[i].z - despiked[i - 1].z
    );
  }

  let finalPoints: RoadPoint2D[];
  if (despiked.length === 2 || rawLen < 8) {
    const steps = Math.max(2, Math.min(60, Math.ceil(rawLen / 4.2)));
    finalPoints = [];
    const a = despiked[0];
    const b = despiked[despiked.length - 1];
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      finalPoints.push({
        x: a.x + (b.x - a.x) * t,
        z: a.z + (b.z - a.z) * t,
      });
    }
  } else {
    const vecs = despiked.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(vecs, false, 'centripetal', 0.45);
    const sampleCount = Math.max(8, Math.min(180, Math.ceil(rawLen / 4.2)));
    const sampled = curve.getSpacedPoints(sampleCount);
    finalPoints = sampled.map((v) => ({ x: v.x, z: v.z }));
  }

  let lengthMeters = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < finalPoints.length; i += 1) {
    const p = finalPoints[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
    if (i > 0) {
      lengthMeters += Math.hypot(
        p.x - finalPoints[i - 1].x,
        p.z - finalPoints[i - 1].z
      );
    }
  }

  return {
    points: finalPoints,
    lengthMeters: Math.round(lengthMeters),
    minX,
    maxX,
    minZ,
    maxZ,
  };
}

export function computeDrawnRoadCost(
  lengthMeters: number
): Partial<ScientificResources> {
  const units = Math.max(1, Math.round(lengthMeters / 22));
  return {
    madera: Math.max(12, units * 6),
    minerales: Math.max(8, units * 5),
    auQ: Math.max(10, units * 4),
  };
}

export function pointToPolylineDistance(
  px: number,
  pz: number,
  points: readonly RoadPoint2D[]
): number {
  if (points.length === 0) return Infinity;
  if (points.length === 1) {
    return Math.hypot(px - points[0].x, pz - points[0].z);
  }
  let bestSq = Infinity;
  for (let i = 1; i < points.length; i += 1) {
    const ax = points[i - 1].x;
    const az = points[i - 1].z;
    const bx = points[i].x;
    const bz = points[i].z;
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 0.0001) {
      const dSq = (px - ax) * (px - ax) + (pz - az) * (pz - az);
      if (dSq < bestSq) bestSq = dSq;
      continue;
    }
    const t = Math.max(
      0,
      Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq)
    );
    const dx = px - (ax + abx * t);
    const dz = pz - (az + abz * t);
    const dSq = dx * dx + dz * dz;
    if (dSq < bestSq) bestSq = dSq;
  }
  return Math.sqrt(bestSq);
}

function buildRibbonGeometry(
  points: RoadPoint2D[],
  innerOffset: number,
  outerOffset: number,
  yBottom: number,
  yTop: number
): THREE.BufferGeometry {
  const n = points.length;
  const positions: number[] = [];
  const indices: number[] = [];

  if (n < 2) return new THREE.BufferGeometry();

  // Compute mitered perpendicular right-vectors with clamped miter length so curved edges never pinch
  const leftPts: RoadPoint2D[] = [];
  const rightPts: RoadPoint2D[] = [];

  for (let i = 0; i < n; i += 1) {
    let tx = 0;
    let tz = 0;
    if (i === 0) {
      tx = points[1].x - points[0].x;
      tz = points[1].z - points[0].z;
    } else if (i === n - 1) {
      tx = points[n - 1].x - points[n - 2].x;
      tz = points[n - 1].z - points[n - 2].z;
    } else {
      const dx1 = points[i].x - points[i - 1].x;
      const dz1 = points[i].z - points[i - 1].z;
      const l1 = Math.hypot(dx1, dz1) || 1;
      const dx2 = points[i + 1].x - points[i].x;
      const dz2 = points[i + 1].z - points[i].z;
      const l2 = Math.hypot(dx2, dz2) || 1;
      tx = dx1 / l1 + dx2 / l2;
      tz = dz1 / l1 + dz2 / l2;
    }
    const tLen = Math.hypot(tx, tz);
    let nx = 1;
    let nz = 0;
    if (tLen > 0.0001) {
      // Right normal in XZ plane
      nx = -tz / tLen;
      nz = tx / tLen;
    } else if (i > 0) {
      const prevDx = points[i].x - points[i - 1].x;
      const prevDz = points[i].z - points[i - 1].z;
      const pl = Math.hypot(prevDx, prevDz) || 1;
      nx = -prevDz / pl;
      nz = prevDx / pl;
    }
    leftPts.push({
      x: points[i].x + nx * innerOffset,
      z: points[i].z + nz * innerOffset,
    });
    rightPts.push({
      x: points[i].x + nx * outerOffset,
      z: points[i].z + nz * outerOffset,
    });
  }

  for (let i = 0; i < n; i += 1) {
    const l = leftPts[i];
    const r = rightPts[i];
    // 4 vertices per cross-section: 0:L-top, 1:R-top, 2:L-bot, 3:R-bot
    positions.push(
      l.x,
      yTop,
      l.z,
      r.x,
      yTop,
      r.z,
      l.x,
      yBottom,
      l.z,
      r.x,
      yBottom,
      r.z
    );
  }

  for (let i = 0; i < n - 1; i += 1) {
    const a = i * 4;
    const b = (i + 1) * 4;
    // Top face
    indices.push(a + 0, a + 1, b + 0, a + 1, b + 1, b + 0);
    // Left wall
    indices.push(a + 2, a + 0, b + 2, a + 0, b + 0, b + 2);
    // Right wall
    indices.push(a + 1, a + 3, b + 1, a + 3, b + 3, b + 1);
  }

  // Start & end caps (repaired clean closed edges)
  indices.push(0, 2, 1, 1, 2, 3);
  const end = (n - 1) * 4;
  indices.push(end + 0, end + 1, end + 2, end + 1, end + 3, end + 2);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface CurvedRoadBuildOptions {
  fortificationLevel: number;
  isFunctional: boolean;
  isBlueprint: boolean;
  connectedToMarketHint?: boolean;
}

/**
 * Construye una malla 3D suavizada y con bordes reparados/fortificados para una carretera curva o recta.
 */
export function buildCurvedRoadMesh(
  points: RoadPoint2D[],
  options: CurvedRoadBuildOptions
): THREE.Group {
  const group = new THREE.Group();
  if (points.length < 2) return group;

  const fortLv = Math.max(0, Math.min(5, options.fortificationLevel));
  const tier = ROAD_FORTIFICATION_TIERS[fortLv];
  const halfWidth = 1.7 + fortLv * 0.22;

  if (options.isBlueprint) {
    const bpColor = options.connectedToMarketHint ? 0x22d3ee : 0xfbbf24;
    const deckGeo = buildRibbonGeometry(
      points,
      -halfWidth,
      halfWidth,
      0.04,
      0.16
    );
    const deckMat = new THREE.MeshBasicMaterial({
      color: bpColor,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const deck = new THREE.Mesh(deckGeo, deckMat);
    group.add(deck);

    const lineGeo = buildRibbonGeometry(points, -0.22, 0.22, 0.14, 0.24);
    const lineMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    group.add(new THREE.Mesh(lineGeo, lineMat));

    // Endpoint blueprint beacons
    for (const pt of [points[0], points[points.length - 1]]) {
      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.75, 2.8, 8),
        new THREE.MeshBasicMaterial({
          color: bpColor,
          transparent: true,
          opacity: 0.85,
        })
      );
      pin.position.set(pt.x, 1.4, pt.z);
      group.add(pin);
    }
    return group;
  }

  // 1. Calzada principal suavizada
  const deckGeo = buildRibbonGeometry(
    points,
    -halfWidth,
    halfWidth,
    0.01,
    0.16 + fortLv * 0.02
  );
  const deckMat = new THREE.MeshStandardMaterial({
    color: options.isFunctional ? tier.roadSurfaceHex : 0x1e293b,
    roughness: fortLv >= 3 ? 0.38 : 0.84,
    metalness: fortLv >= 2 ? 0.42 : 0.12,
  });
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.receiveShadow = true;
  group.add(deckMesh);

  // 2. Bordes reparados y fortificados (bordillos laterales izquierdo y derecho)
  const curbWidth = 0.36 + fortLv * 0.08;
  const curbHeight = 0.26 + fortLv * 0.11;
  const curbMat = new THREE.MeshStandardMaterial({
    color: options.isFunctional ? tier.trimColorHex : 0x475569,
    emissive: options.isFunctional && fortLv >= 3 ? tier.accentHex : 0x000000,
    emissiveIntensity: options.isFunctional && fortLv >= 3 ? 0.35 : 0,
    roughness: 0.48,
    metalness: 0.45,
  });
  const leftCurb = new THREE.Mesh(
    buildRibbonGeometry(
      points,
      -halfWidth - curbWidth,
      -halfWidth + 0.05,
      0.01,
      curbHeight
    ),
    curbMat
  );
  const rightCurb = new THREE.Mesh(
    buildRibbonGeometry(
      points,
      halfWidth - 0.05,
      halfWidth + curbWidth,
      0.01,
      curbHeight
    ),
    curbMat
  );
  leftCurb.castShadow = fortLv >= 2;
  rightCurb.castShadow = fortLv >= 2;
  leftCurb.receiveShadow = true;
  rightCurb.receiveShadow = true;
  group.add(leftCurb);
  group.add(rightCurb);

  // 3. Línea guía central (iluminada solo si la carretera conecta con un Mercado)
  const stripeGeo = buildRibbonGeometry(
    points,
    -0.16 - fortLv * 0.02,
    0.16 + fortLv * 0.02,
    0.15 + fortLv * 0.02,
    0.2 + fortLv * 0.025
  );
  const stripeMat = new THREE.MeshStandardMaterial({
    color: options.isFunctional ? tier.accentHex : 0x64748b,
    emissive: options.isFunctional ? tier.accentHex : 0x334155,
    emissiveIntensity: options.isFunctional ? 0.85 : 0.12,
    roughness: 0.3,
  });
  group.add(new THREE.Mesh(stripeGeo, stripeMat));

  // 4. Hitos de peaje y soporte en los extremos del tramo
  for (const pt of [points[0], points[points.length - 1]]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.44, 1.5 + fortLv * 0.25, 8),
      curbMat
    );
    post.position.set(pt.x, (1.5 + fortLv * 0.25) * 0.5, pt.z);
    group.add(post);

    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      stripeMat
    );
    orb.position.set(pt.x, 1.75 + fortLv * 0.25, pt.z);
    group.add(orb);
  }

  return group;
}

// ============================================================================
// 3. FACCIONES DE VEHÍCULOS CON DIFERENTES VELOCIDADES DE TRANSPORTE
// ============================================================================

export type VehicleFactionId =
  | 'caravana-munddi'
  | 'expreso-paz'
  | 'convoy-fe'
  | 'deslizador-cuantico'
  | 'flota-nomada';

export interface VehicleFactionSpec {
  id: VehicleFactionId;
  name: string;
  shortLabel: string;
  baseSpeed: number; // m/s fuera de carretera
  cargoCapacity: number;
  accentHex: number;
  accentCss: string;
  chassisLength: number;
  chassisWidth: number;
  description: string;
  cost: Partial<ScientificResources>;
}

export const VEHICLE_FACTIONS: VehicleFactionSpec[] = [
  {
    id: 'caravana-munddi',
    name: 'Caravana Gremial Munddi',
    shortLabel: 'Caravana (9.5 m/s)',
    baseSpeed: 9.5,
    cargoCapacity: 24,
    accentHex: 0xfbbf24,
    accentCss: '#fbbf24',
    chassisLength: 3.1,
    chassisWidth: 1.55,
    description:
      'Carreta mercantil equilibrada de alto rendimiento entre mercados y minas.',
    cost: { madera: 35, minerales: 20, auQ: 30 },
  },
  {
    id: 'expreso-paz',
    name: 'Expreso Ferro-Paz',
    shortLabel: 'Expreso (15.5 m/s)',
    baseSpeed: 15.5,
    cargoCapacity: 14,
    accentHex: 0x34d399,
    accentCss: '#34d399',
    chassisLength: 2.9,
    chassisWidth: 1.25,
    description:
      'Mensajero veloz especializado en rutas entre reinos y entrega rápida a Capital.',
    cost: { madera: 30, minerales: 35, auQ: 55 },
  },
  {
    id: 'convoy-fe',
    name: 'Convoy Blindado Fe',
    shortLabel: 'Convoy (7.0 m/s)',
    baseSpeed: 7.0,
    cargoCapacity: 46,
    accentHex: 0xfb7185,
    accentCss: '#fb7185',
    chassisLength: 3.9,
    chassisWidth: 2.0,
    description:
      'Transporte pesado acorazado con enorme capacidad de minerales y cristales.',
    cost: { madera: 50, minerales: 55, cry: 10, auQ: 45 },
  },
  {
    id: 'deslizador-cuantico',
    name: 'Deslizador Aerocuántico',
    shortLabel: 'Aerocuántico (23.5 m/s)',
    baseSpeed: 23.5,
    cargoCapacity: 18,
    accentHex: 0x22d3ee,
    accentCss: '#22d3ee',
    chassisLength: 2.7,
    chassisWidth: 1.35,
    description:
      'Vehículo de levitación ultrarrápida optimizado para autopistas fortificadas.',
    cost: { minerales: 25, cry: 25, ori: 12, auQ: 90 },
  },
  {
    id: 'flota-nomada',
    name: 'Flota Mercantil Nómada',
    shortLabel: 'Nómada (12.5 m/s)',
    baseSpeed: 12.5,
    cargoCapacity: 28,
    accentHex: 0xc084fc,
    accentCss: '#c084fc',
    chassisLength: 3.3,
    chassisWidth: 1.6,
    description:
      'Todoterreno versátil de larga distancia para sectores lejanos del mapa.',
    cost: { madera: 40, minerales: 30, eo: 8, auQ: 50 },
  },
];

export function getVehicleFactionSpec(id: VehicleFactionId): VehicleFactionSpec {
  return VEHICLE_FACTIONS.find((f) => f.id === id) ?? VEHICLE_FACTIONS[0];
}

export interface InstancedVehicleView {
  x: number;
  z: number;
  rotY: number;
  factionId: VehicleFactionId;
  cargoTotal: number;
  onFunctionalRoad: boolean;
}

const _vPos = new THREE.Vector3();
const _vQuat = new THREE.Quaternion();
const _vEuler = new THREE.Euler();
const _vScale = new THREE.Vector3();
const _vMat4 = new THREE.Matrix4();
const _vCol = new THREE.Color();

export class InstancedVehicleLayer {
  readonly group = new THREE.Group();
  private chassisInst: THREE.InstancedMesh;
  private cargoInst: THREE.InstancedMesh;
  private beaconInst: THREE.InstancedMesh;
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];
  private elevationFn: (x: number, z: number) => number;

  constructor(
    maxVehicles = 320,
    elevationFn: (x: number, z: number) => number = () => 0
  ) {
    this.elevationFn = elevationFn;
    const chassisGeo = new THREE.BoxGeometry(1.3, 0.72, 2.8);
    chassisGeo.translate(0, 0.56, 0);
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.55,
    });

    const cargoGeo = new THREE.BoxGeometry(1.02, 0.58, 1.55);
    cargoGeo.translate(0, 1.15, -0.22);
    const cargoMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.65,
      metalness: 0.25,
    });

    const beaconGeo = new THREE.OctahedronGeometry(0.28, 0);
    beaconGeo.translate(0, 1.7, 0.75);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    });

    this.chassisInst = new THREE.InstancedMesh(chassisGeo, chassisMat, maxVehicles);
    this.cargoInst = new THREE.InstancedMesh(cargoGeo, cargoMat, maxVehicles);
    this.beaconInst = new THREE.InstancedMesh(beaconGeo, beaconMat, maxVehicles);

    for (const im of [this.chassisInst, this.cargoInst, this.beaconInst]) {
      im.frustumCulled = false;
      im.count = 0;
      this.group.add(im);
    }
    this.geometries.push(chassisGeo, cargoGeo, beaconGeo);
    this.materials.push(chassisMat, cargoMat, beaconMat);
  }

  updateFrame(
    vehicles: readonly InstancedVehicleView[],
    camX: number,
    camZ: number,
    renderRadiusSq: number,
    elapsed: number
  ): void {
    let idx = 0;
    const maxCount = this.chassisInst.instanceMatrix.count;

    for (let i = 0; i < vehicles.length && idx < maxCount; i += 1) {
      const v = vehicles[i];
      const d2 = (v.x - camX) ** 2 + (v.z - camZ) ** 2;
      if (d2 > renderRadiusSq) continue;

      const spec = getVehicleFactionSpec(v.factionId);
      const groundY = this.elevationFn(v.x, v.z);
      const hoverY =
        groundY +
        (v.factionId === 'deslizador-cuantico'
          ? 0.42 + Math.sin(elapsed * 5.2 + i) * 0.1
          : 0.08 + Math.sin(elapsed * 8 + i) * 0.03);

      _vPos.set(v.x, hoverY, v.z);
      _vEuler.set(0, v.rotY, 0);
      _vQuat.setFromEuler(_vEuler);

      const sx = spec.chassisWidth / 1.3;
      const sz = spec.chassisLength / 2.8;
      _vScale.set(sx, 1, sz);
      _vMat4.compose(_vPos, _vQuat, _vScale);
      this.chassisInst.setMatrixAt(idx, _vMat4);

      const cargoScaleY = v.cargoTotal > 0 ? 1.0 : 0.45;
      _vScale.set(sx, cargoScaleY, sz);
      _vMat4.compose(_vPos, _vQuat, _vScale);
      this.cargoInst.setMatrixAt(idx, _vMat4);

      const bScale = v.onFunctionalRoad ? 1.35 : 0.85;
      _vScale.set(bScale, bScale, bScale);
      _vMat4.compose(_vPos, _vQuat, _vScale);
      this.beaconInst.setMatrixAt(idx, _vMat4);

      _vCol.setHex(spec.accentHex);
      this.chassisInst.setColorAt(idx, _vCol);
      _vCol.setHex(v.onFunctionalRoad ? 0x22d3ee : spec.accentHex);
      this.beaconInst.setColorAt(idx, _vCol);
      idx += 1;
    }

    this.chassisInst.count = idx;
    this.cargoInst.count = idx;
    this.beaconInst.count = idx;
    this.chassisInst.instanceMatrix.needsUpdate = true;
    this.cargoInst.instanceMatrix.needsUpdate = true;
    this.beaconInst.instanceMatrix.needsUpdate = true;
    if (this.chassisInst.instanceColor)
      this.chassisInst.instanceColor.needsUpdate = true;
    if (this.beaconInst.instanceColor)
      this.beaconInst.instanceColor.needsUpdate = true;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
  }
}

// ============================================================================
// 4. ANIMACIÓN DE PARTÍCULAS DE PROCESO DE CONSTRUCCIÓN / REPARACIÓN / FORTIFICACIÓN
// ============================================================================

interface ActiveConstructionParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  life: number;
  baseScale: number;
  rotSpeed: number;
  colorHex: number;
  kind: 'spark' | 'stone' | 'ring';
}

interface ActiveConstructionJob {
  kind: 'wall' | 'road';
  centerX: number;
  centerZ: number;
  halfExtent: number;
  roadPoints?: RoadPoint2D[];
  accentHex: number;
  elapsed: number;
  duration: number;
  emitAcc: number;
}

const _pPos = new THREE.Vector3();
const _pQuat = new THREE.Quaternion();
const _pEuler = new THREE.Euler();
const _pScale = new THREE.Vector3();
const _pMat4 = new THREE.Matrix4();
const _pCol = new THREE.Color();

/**
 * Sistema GPU-instanciado de partículas para representar visualmente el proceso de
 * construcción, reparación o fortificación de carreteras y murallas en el mapa 3D.
 */
export class ConstructionParticleSystem {
  readonly group = new THREE.Group();
  private sparkInst: THREE.InstancedMesh;
  private stoneInst: THREE.InstancedMesh;
  private particles: ActiveConstructionParticle[] = [];
  private jobs: ActiveConstructionJob[] = [];
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];
  private elevationFn: (x: number, z: number) => number;

  constructor(
    maxParticles = 380,
    elevationFn: (x: number, z: number) => number = () => 0
  ) {
    this.elevationFn = elevationFn;
    const sparkGeo = new THREE.OctahedronGeometry(0.32, 0);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
    });

    const stoneGeo = new THREE.BoxGeometry(0.46, 0.36, 0.46);
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.6,
      metalness: 0.3,
    });

    this.sparkInst = new THREE.InstancedMesh(sparkGeo, sparkMat, maxParticles);
    this.stoneInst = new THREE.InstancedMesh(stoneGeo, stoneMat, maxParticles);
    this.sparkInst.frustumCulled = false;
    this.stoneInst.frustumCulled = false;
    this.sparkInst.count = 0;
    this.stoneInst.count = 0;
    this.group.add(this.sparkInst);
    this.group.add(this.stoneInst);

    this.geometries.push(sparkGeo, stoneGeo);
    this.materials.push(sparkMat, stoneMat);

    for (let i = 0; i < maxParticles; i += 1) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        life: 1,
        baseScale: 1,
        rotSpeed: 2,
        colorHex: 0x38bdf8,
        kind: 'spark',
      });
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    life: number,
    baseScale: number,
    colorHex: number,
    kind: 'spark' | 'stone'
  ): void {
    for (let i = 0; i < this.particles.length; i += 1) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.z = z;
        p.vx = vx;
        p.vy = vy;
        p.vz = vz;
        p.age = 0;
        p.life = life;
        p.baseScale = baseScale;
        p.rotSpeed = (Math.random() - 0.5) * 9;
        p.colorHex = colorHex;
        p.kind = kind;
        return;
      }
    }
  }

  emitWallConstruction(
    centerX: number,
    centerZ: number,
    halfExtent: number,
    accentHex = 0x22d3ee,
    durationSec = 2.8
  ): void {
    this.jobs.push({
      kind: 'wall',
      centerX,
      centerZ,
      halfExtent,
      accentHex,
      elapsed: 0,
      duration: durationSec,
      emitAcc: 0,
    });
    // Estallido inicial inmediato alrededor de las 4 esquinas y puertas de la muralla
    for (let i = 0; i < 36; i += 1) {
      const side = i % 4;
      const t = ((i / 36) * 2 - 1) * halfExtent;
      const wx =
        side === 0 ? centerX + t : side === 1 ? centerX + t : side === 2 ? centerX - halfExtent : centerX + halfExtent;
      const wz =
        side === 0 ? centerZ - halfExtent : side === 1 ? centerZ + halfExtent : centerZ + t;
      this.spawnParticle(
        wx + (Math.random() - 0.5) * 2.4,
        1.2 + Math.random() * 2.5,
        wz + (Math.random() - 0.5) * 2.4,
        (Math.random() - 0.5) * 4.2,
        5.5 + Math.random() * 6.5,
        (Math.random() - 0.5) * 4.2,
        0.75 + Math.random() * 0.55,
        0.95 + Math.random() * 0.65,
        i % 2 === 0 ? accentHex : 0xfbbf24,
        i % 3 === 0 ? 'stone' : 'spark'
      );
    }
  }

  emitRoadConstruction(
    points: RoadPoint2D[],
    accentHex = 0x38bdf8,
    durationSec = 2.5
  ): void {
    if (points.length === 0) return;
    const mid = points[Math.floor(points.length / 2)];
    this.jobs.push({
      kind: 'road',
      centerX: mid.x,
      centerZ: mid.z,
      halfExtent: 12,
      roadPoints: points.map((p) => ({ ...p })),
      accentHex,
      elapsed: 0,
      duration: durationSec,
      emitAcc: 0,
    });

    const step = Math.max(1, Math.floor(points.length / 24));
    for (let i = 0; i < points.length; i += step) {
      const pt = points[i];
      const baseY = this.elevationFn(pt.x, pt.z);
      this.spawnParticle(
        pt.x + (Math.random() - 0.5) * 2.2,
        baseY + 0.45 + Math.random() * 0.9,
        pt.z + (Math.random() - 0.5) * 2.2,
        (Math.random() - 0.5) * 3.4,
        4.2 + Math.random() * 5.2,
        (Math.random() - 0.5) * 3.4,
        0.65 + Math.random() * 0.5,
        0.8 + Math.random() * 0.55,
        i % 2 === 0 ? accentHex : 0xfde047,
        i % 3 === 0 ? 'stone' : 'spark'
      );
    }
  }

  emitNodeMaterialization(
    x: number,
    z: number,
    accentHex = 0x22d3ee,
    count = 22
  ): void {
    const gy = this.elevationFn(x, z);
    for (let i = 0; i < count; i += 1) {
      const ang = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.35;
      const spd = 1.8 + Math.random() * 4.2;
      this.spawnParticle(
        x + Math.cos(ang) * 0.7,
        gy + 0.6 + Math.random() * 1.4,
        z + Math.sin(ang) * 0.7,
        Math.cos(ang) * spd,
        4.2 + Math.random() * 5.8,
        Math.sin(ang) * spd,
        0.6 + Math.random() * 0.45,
        0.78 + Math.random() * 0.5,
        i % 3 === 0 ? 0xfbbf24 : accentHex,
        i % 5 === 0 ? 'stone' : 'spark'
      );
    }
  }

  updateFrame(dt: number): void {
    const safeDt = Math.min(dt, 0.06);

    // 1. Actualizar emisores activos de proceso de construcción
    for (let ji = this.jobs.length - 1; ji >= 0; ji -= 1) {
      const job = this.jobs[ji];
      job.elapsed += safeDt;
      job.emitAcc += safeDt * 58; // ~58 partículas/seg por obra activa

      while (job.emitAcc >= 1) {
        job.emitAcc -= 1;
        if (job.kind === 'wall') {
          const progress = Math.min(1, job.elapsed / Math.max(0.1, job.duration));
          const side = Math.floor(Math.random() * 4);
          const span = (Math.random() * 2 - 1) * job.halfExtent;
          const wx =
            side === 0 || side === 1
              ? job.centerX + span
              : side === 2
                ? job.centerX - job.halfExtent
                : job.centerX + job.halfExtent;
          const wz =
            side === 0
              ? job.centerZ - job.halfExtent
              : side === 1
                ? job.centerZ + job.halfExtent
                : job.centerZ + span;
          const isSpark = Math.random() < 0.65;
          this.spawnParticle(
            wx + (Math.random() - 0.5) * 1.8,
            0.8 + progress * 4.2 + Math.random() * 1.4,
            wz + (Math.random() - 0.5) * 1.8,
            (Math.random() - 0.5) * 3.2,
            4.5 + Math.random() * 5.0,
            (Math.random() - 0.5) * 3.2,
            0.55 + Math.random() * 0.45,
            0.85 + Math.random() * 0.6,
            isSpark
              ? Math.random() < 0.5
                ? job.accentHex
                : 0xfacc15
              : 0x94a3b8,
            isSpark ? 'spark' : 'stone'
          );
        } else if (job.roadPoints && job.roadPoints.length > 0) {
          // Onda constructiva que recorre la forma/curva exacta de la carretera
          const progress = Math.min(1, job.elapsed / Math.max(0.1, job.duration));
          const centerIdx = Math.min(
            job.roadPoints.length - 1,
            Math.floor(progress * job.roadPoints.length)
          );
          const jitterIdx = Math.max(
            0,
            Math.min(
              job.roadPoints.length - 1,
              centerIdx + Math.floor((Math.random() - 0.5) * 8)
            )
          );
          const pt = job.roadPoints[jitterIdx];
          const isSpark = Math.random() < 0.62;
          this.spawnParticle(
            pt.x + (Math.random() - 0.5) * 3.0,
            0.35 + Math.random() * 0.9,
            pt.z + (Math.random() - 0.5) * 3.0,
            (Math.random() - 0.5) * 2.8,
            3.8 + Math.random() * 4.4,
            (Math.random() - 0.5) * 2.8,
            0.5 + Math.random() * 0.4,
            0.75 + Math.random() * 0.55,
            isSpark
              ? Math.random() < 0.5
                ? job.accentHex
                : 0xfbbf24
              : 0xcbd5e1,
            isSpark ? 'spark' : 'stone'
          );
        }
      }

      if (job.elapsed >= job.duration) {
        this.jobs.splice(ji, 1);
      }
    }

    // 2. Simular física ligera e instanciar GPU
    let sparkCount = 0;
    let stoneCount = 0;
    const maxS = this.sparkInst.instanceMatrix.count;
    const maxB = this.stoneInst.instanceMatrix.count;

    for (let i = 0; i < this.particles.length; i += 1) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.age += safeDt;
      if (p.age >= p.life) {
        p.active = false;
        continue;
      }

      const t = p.age / p.life;
      p.vy -= (p.kind === 'stone' ? 14.5 : 8.5) * safeDt;
      p.x += p.vx * safeDt;
      const floorY = this.elevationFn(p.x, p.z) + 0.15;
      p.y = Math.max(floorY, p.y + p.vy * safeDt);
      p.z += p.vz * safeDt;

      const fade = Math.max(0.05, 1 - t * t);
      const sc = p.baseScale * fade;
      _pPos.set(p.x, p.y, p.z);
      _pEuler.set(p.age * p.rotSpeed, p.age * p.rotSpeed * 0.8, 0);
      _pQuat.setFromEuler(_pEuler);
      _pScale.set(sc, sc, sc);
      _pMat4.compose(_pPos, _pQuat, _pScale);
      _pCol.setHex(p.colorHex);

      if (p.kind === 'spark' && sparkCount < maxS) {
        this.sparkInst.setMatrixAt(sparkCount, _pMat4);
        this.sparkInst.setColorAt(sparkCount, _pCol);
        sparkCount += 1;
      } else if (p.kind === 'stone' && stoneCount < maxB) {
        this.stoneInst.setMatrixAt(stoneCount, _pMat4);
        this.stoneInst.setColorAt(stoneCount, _pCol);
        stoneCount += 1;
      }
    }

    this.sparkInst.count = sparkCount;
    this.stoneInst.count = stoneCount;
    if (sparkCount > 0 || this.sparkInst.instanceMatrix.needsUpdate) {
      this.sparkInst.instanceMatrix.needsUpdate = true;
      if (this.sparkInst.instanceColor)
        this.sparkInst.instanceColor.needsUpdate = true;
    }
    if (stoneCount > 0 || this.stoneInst.instanceMatrix.needsUpdate) {
      this.stoneInst.instanceMatrix.needsUpdate = true;
      if (this.stoneInst.instanceColor)
        this.stoneInst.instanceColor.needsUpdate = true;
    }
  }

  hasActiveAnimations(): boolean {
    return this.jobs.length > 0;
  }

  clear(): void {
    this.jobs.length = 0;
    for (const p of this.particles) p.active = false;
    this.sparkInst.count = 0;
    this.stoneInst.count = 0;
  }

  dispose(): void {
    this.clear();
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
  }
}

export interface DrawnWallEntity {
  id: string;
  ownerNodeId: string;
  ownerName: string;
  points: RoadPoint2D[];
  lengthMeters: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  fortificationLevel: number;
  hp: number;
  maxHp: number;
  isFunctional: boolean;
  isBlueprint: boolean;
  snappedToEdge: boolean;
  mesh?: THREE.Group;
}

export interface CurvedWallBuildOptions {
  fortificationLevel: number;
  isFunctional?: boolean;
  isBlueprint: boolean;
  snappedToEdge?: boolean;
  hpRatio?: number;
}

export function computeDrawnWallCost(lengthMeters: number): Partial<ScientificResources> {
  const base = Math.max(1, Math.round(lengthMeters));
  return {
    madera: Math.round(base * 0.4),
    minerales: Math.round(base * 0.6),
    auQ: Math.round(base * 0.25),
  };
}

export function buildSmartWallMesh(
  points: RoadPoint2D[],
  options: CurvedWallBuildOptions
): THREE.Group {
  const group = new THREE.Group();
  if (points.length < 2) return group;

  const fortLv = Math.max(0, Math.min(5, options.fortificationLevel));
  const tier = WALL_FORTIFICATION_TIERS[fortLv] || WALL_FORTIFICATION_TIERS[0];
  const halfThickness = 1.15 + fortLv * 0.2;
  const wallHeight = 3.0 + fortLv * 0.65;

  if (options.isBlueprint) {
    const bpColor = 0x22d3ee;
    const wallGeo = buildRibbonGeometry(points, -halfThickness, halfThickness, 0.05, wallHeight);
    const wallMat = new THREE.MeshBasicMaterial({
      color: bpColor,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    group.add(new THREE.Mesh(wallGeo, wallMat));

    const crestGeo = buildRibbonGeometry(points, -0.25, 0.25, wallHeight, wallHeight + 0.35);
    group.add(
      new THREE.Mesh(
        crestGeo,
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.78 })
      )
    );

    for (const pt of [points[0], points[points.length - 1]]) {
      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.95, wallHeight + 1.5, 8),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 })
      );
      pin.position.set(pt.x, (wallHeight + 1.5) * 0.5, pt.z);
      group.add(pin);
    }
    return group;
  }

  const wallGeo = buildRibbonGeometry(points, -halfThickness, halfThickness, 0, wallHeight);
  const wallMat = new THREE.MeshStandardMaterial({
    color: tier.wallColorHex,
    roughness: 0.58,
    metalness: 0.38,
  });
  const wallMesh = new THREE.Mesh(wallGeo, wallMat);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  group.add(wallMesh);

  const topGeo = buildRibbonGeometry(points, -halfThickness * 1.12, halfThickness * 1.12, wallHeight - 0.35, wallHeight + 0.12);
  const topMat = new THREE.MeshStandardMaterial({
    color: tier.trimColorHex,
    roughness: 0.34,
    metalness: 0.68,
  });
  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.castShadow = true;
  group.add(topMesh);

  // Glowing Aether defense crest along the parapet center
  const crestGeo = buildRibbonGeometry(points, -0.18, 0.18, wallHeight + 0.12, wallHeight + 0.34);
  const crestMat = new THREE.MeshStandardMaterial({
    color: tier.accentHex,
    emissive: tier.accentHex,
    emissiveIntensity: 0.75 + fortLv * 0.22,
    roughness: 0.2,
    metalness: 0.5,
  });
  group.add(new THREE.Mesh(crestGeo, crestMat));

  // Corner / interval armored bastions with beacon crown
  const bastionGeo = new THREE.CylinderGeometry(halfThickness * 1.35, halfThickness * 1.65, wallHeight + 1.25, 6);
  const crystalGeo = new THREE.OctahedronGeometry(0.55, 0);
  const step = Math.max(1, Math.floor(points.length / 6));
  for (let i = 0; i < points.length; i += step) {
    const pt = points[i];
    const bastion = new THREE.Mesh(bastionGeo, wallMat);
    bastion.position.set(pt.x, (wallHeight + 1.25) * 0.5, pt.z);
    bastion.castShadow = true;
    bastion.receiveShadow = true;
    group.add(bastion);

    const gem = new THREE.Mesh(crystalGeo, crestMat);
    gem.position.set(pt.x, wallHeight + 1.7, pt.z);
    group.add(gem);
  }
  const lastPt = points[points.length - 1];
  const endBastion = new THREE.Mesh(bastionGeo, wallMat);
  endBastion.position.set(lastPt.x, (wallHeight + 1.25) * 0.5, lastPt.z);
  endBastion.castShadow = true;
  group.add(endBastion);
  const endGem = new THREE.Mesh(crystalGeo, crestMat);
  endGem.position.set(lastPt.x, wallHeight + 1.7, lastPt.z);
  group.add(endGem);

  return group;
}

// ============================================================================
// 7. RUTAS DIRECTAS DE MENSAJEROS Y CONVERSIÓN EN CARRETERAS
// ============================================================================

export function computeDirectRouteConversionCost(
  lengthMeters: number
): Partial<ScientificResources> {
  const units = Math.min(26, Math.max(2, Math.round(lengthMeters / 48)));
  return {
    madera: units * 6,
    minerales: units * 5,
    auQ: units * 8,
  };
}

export function buildDirectRouteMesh(
  points: RoadPoint2D[],
  accentHex: number,
  getElev?: (x: number, z: number) => number
): THREE.Group {
  const group = new THREE.Group();
  if (points.length < 2) return group;

  const sampleY = (pt: RoadPoint2D) => (getElev ? getElev(pt.x, pt.z) : 0);

  // 1. Senda de tierra despejada por mensajeros (cinta sutil translúcida)
  const positions: number[] = [];
  const indices: number[] = [];
  const halfW = 0.72;
  for (let i = 0; i < points.length; i += 1) {
    const cur = points[i];
    const next = points[Math.min(points.length - 1, i + 1)];
    const prev = points[Math.max(0, i - 1)];
    const tx = next.x - prev.x;
    const tz = next.z - prev.z;
    const tLen = Math.hypot(tx, tz) || 1;
    const nx = -tz / tLen;
    const nz = tx / tLen;
    const y = sampleY(cur) + 0.14;
    positions.push(
      cur.x - nx * halfW,
      y,
      cur.z - nz * halfW,
      cur.x + nx * halfW,
      y,
      cur.z + nz * halfW
    );
  }
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = i * 2;
    const b = (i + 1) * 2;
    indices.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  trailGeo.setIndex(indices);
  trailGeo.computeVertexNormals();
  const trailMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  group.add(new THREE.Mesh(trailGeo, trailMat));

  // 2. Línea guía discontinua elevada para lectura táctica de ruta directa
  const linePts = points.map(
    (p) => new THREE.Vector3(p.x, sampleY(p) + 0.42, p.z)
  );
  const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
  const lineMat = new THREE.LineDashedMaterial({
    color: accentHex,
    dashSize: 3.2,
    gapSize: 2.2,
    transparent: true,
    opacity: 0.85,
  });
  const line = new THREE.Line(lineGeo, lineMat);
  line.computeLineDistances();
  group.add(line);

  // 3. Hitos de relevo de mensajeros a intervalos regulares
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.65,
    metalness: 0.25,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  const postGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.5, 6);
  const beaconGeo = new THREE.OctahedronGeometry(0.28, 0);
  const stride = Math.max(3, Math.floor(points.length / 10));
  for (let i = 0; i < points.length; i += stride) {
    const pt = points[i];
    const y = sampleY(pt);
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(pt.x, y + 0.75, pt.z);
    group.add(post);

    const gem = new THREE.Mesh(beaconGeo, beaconMat);
    gem.position.set(pt.x, y + 1.72, pt.z);
    group.add(gem);
  }

  return group;
}

export function createMessengerMesh(accentHex: number): THREE.Group {
  const root = new THREE.Group();

  // Montura veloz / deslizador ligero de mensajero
  const mountMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.45,
    metalness: 0.35,
  });
  const cloakMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.45,
    roughness: 0.4,
    metalness: 0.3,
  });
  const scrollMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });

  const mountBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.55, 1.85),
    mountMat
  );
  mountBody.position.y = 0.65;
  mountBody.castShadow = true;
  root.add(mountBody);

  // Jinete heraldo
  const riderTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.95, 8),
    cloakMat
  );
  riderTorso.position.set(0, 1.25, -0.05);
  riderTorso.castShadow = true;
  root.add(riderTorso);

  const riderHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 10),
    mountMat
  );
  riderHead.position.set(0, 1.9, -0.05);
  root.add(riderHead);

  // Estandarte / pendón de reino
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 2.3, 6),
    mountMat
  );
  pole.position.set(-0.34, 2.0, -0.35);
  root.add(pole);

  const pennant = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.65, 1.05),
    cloakMat
  );
  pennant.position.set(-0.34, 2.8, -0.88);
  root.add(pennant);

  // Pergamino / cristal luminoso flotante sobre el mensajero
  const scrollBeacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    scrollMat
  );
  scrollBeacon.position.set(0, 2.85, 0.15);
  scrollBeacon.name = 'messengerScrollBeacon';
  root.add(scrollBeacon);

  return root;
}


