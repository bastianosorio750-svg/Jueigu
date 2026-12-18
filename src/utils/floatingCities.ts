import * as THREE from 'three';
import { RESOURCE_SPECS, ScientificResources } from './quantumTech100';

export const FLOATING_CITY_DONES_COST = 100_000;
export const FLOATING_CITY_RESOURCE_COST = 200_000;
export const BANCO_PAZ_DIPLOMA_DONES_COST = 100;
export const PLAYER_INITIAL_DONES_TREASURY = 250_000;

export const FLOATING_CITY_MIN_TICKET_AUQ = 25;
export const FLOATING_CITY_MAX_TICKET_AUQ = 500;

export type MiniatureItemKind =
  | 'mini-muro'
  | 'mini-torre'
  | 'mini-soldado'
  | 'mini-centinela'
  | 'mini-cristal'
  | 'mini-oro'
  | 'mini-arbol'
  | 'mini-oricalco'
  | 'mini-estandarte'
  | 'mini-cupula';

export type MiniatureRoomTheme =
  | 'obsidian-aeter'
  | 'marmol-solar'
  | 'bosque-cristal';

export interface MiniatureItemCatalogSpec {
  kind: MiniatureItemKind;
  label: string;
  category: 'muros' | 'tropa' | 'recursos' | 'emblema';
  accentCss: string;
  accentHex: number;
  description: string;
}

export const MINIATURE_ITEM_CATALOG: MiniatureItemCatalogSpec[] = [
  {
    kind: 'mini-muro',
    label: 'Muro Miniatura',
    category: 'muros',
    accentCss: '#94a3b8',
    accentHex: 0x94a3b8,
    description: 'Pequeño tramo almenado de piedra tallada para bordear tu habitación.',
  },
  {
    kind: 'mini-torre',
    label: 'Torre Vigía Mini',
    category: 'muros',
    accentCss: '#cbd5e1',
    accentHex: 0xcbd5e1,
    description: 'Torreta miniatura de esquina con fanal luminoso.',
  },
  {
    kind: 'mini-soldado',
    label: 'Soldado Pequeño',
    category: 'tropa',
    accentCss: '#38bdf8',
    accentHex: 0x38bdf8,
    description: 'Figurita articulada de soldado con escudo y lanza ceremonial.',
  },
  {
    kind: 'mini-centinela',
    label: 'Centinela Arcano',
    category: 'tropa',
    accentCss: '#a78bfa',
    accentHex: 0xa78bfa,
    description: 'Pequeño guardián dorado del Aéter que decora pasillos reales.',
  },
  {
    kind: 'mini-cristal',
    label: 'Cristales Mini',
    category: 'recursos',
    accentCss: '#22d3ee',
    accentHex: 0x22d3ee,
    description: 'Racimo miniatura de Energía Oscura y cristales luminiscentes.',
  },
  {
    kind: 'mini-oro',
    label: 'Reserva Au-Q Mini',
    category: 'recursos',
    accentCss: '#fbbf24',
    accentHex: 0xfbbf24,
    description: 'Pequeña bóveda decorativa con lingotes y diamantes en escala reducida.',
  },
  {
    kind: 'mini-arbol',
    label: 'Bonsái Real',
    category: 'recursos',
    accentCss: '#34d399',
    accentHex: 0x34d399,
    description: 'Árbol miniatura viviente con copa esmeralda para jardines interiores.',
  },
  {
    kind: 'mini-oricalco',
    label: 'Yunque Oricalco',
    category: 'recursos',
    accentCss: '#f97316',
    accentHex: 0xf97316,
    description: 'Mineral raro y pequeño yunque ornamental de forja soberana.',
  },
  {
    kind: 'mini-estandarte',
    label: 'Estandarte Mini',
    category: 'emblema',
    accentCss: '#f43f5e',
    accentHex: 0xf43f5e,
    description: 'Banderín ceremonial en miniatura para turistas y visitantes.',
  },
  {
    kind: 'mini-cupula',
    label: 'Cúpula Central',
    category: 'emblema',
    accentCss: '#fde047',
    accentHex: 0xfde047,
    description: 'Maqueta de la cúpula soberana en miniatura como pieza central.',
  },
];

export const MINIATURE_ROOM_THEMES: {
  id: MiniatureRoomTheme;
  label: string;
  floorHex: number;
  wallHex: number;
  trimHex: number;
  accentCss: string;
}[] = [
  {
    id: 'obsidian-aeter',
    label: 'Obsidiana del Aéter',
    floorHex: 0x162238,
    wallHex: 0x0f172a,
    trimHex: 0x38bdf8,
    accentCss: '#38bdf8',
  },
  {
    id: 'marmol-solar',
    label: 'Mármol Solar',
    floorHex: 0x2a241b,
    wallHex: 0x1c1917,
    trimHex: 0xfbbf24,
    accentCss: '#fbbf24',
  },
  {
    id: 'bosque-cristal',
    label: 'Invernadero Cristal',
    floorHex: 0x122620,
    wallHex: 0x0c1b18,
    trimHex: 0x34d399,
    accentCss: '#34d399',
  },
];

export interface MiniaturePlacedPiece {
  id: string;
  kind: MiniatureItemKind;
  gridX: number; // -5..5
  gridZ: number; // -5..5
  rotQuarter: number; // 0..3
}

export interface MiniatureRoomState {
  theme: MiniatureRoomTheme;
  pieces: MiniaturePlacedPiece[];
}

export interface FloatingCityRecord {
  id: string;
  name: string;
  ownerId: string;
  ownerName: string;
  isPlayerOwned: boolean;
  x: number;
  z: number;
  altitude: number;
  accentHex: number;
  accentCss: string;
  hasBancoPazDiploma: boolean;
  tourismOpen: boolean;
  ticketPriceAuQ: number;
  ticketsSold: number;
  tourismRevenueAuQ: number;
  tourismRevenueDones: number;
  lastVisitorNote: string | null;
  miniatureRoom: MiniatureRoomState;
  createdAt: number;
}

export function createPresetMiniatureRoom(
  preset: 'ciudadela-mini' | 'jardin-recursos' | 'limpiar',
  theme: MiniatureRoomTheme = 'obsidian-aeter'
): MiniatureRoomState {
  if (preset === 'limpiar') {
    return { theme, pieces: [] };
  }
  if (preset === 'jardin-recursos') {
    const pieces: MiniaturePlacedPiece[] = [
      { id: 'mp-1', kind: 'mini-cupula', gridX: 0, gridZ: 0, rotQuarter: 0 },
      { id: 'mp-2', kind: 'mini-arbol', gridX: -2, gridZ: -2, rotQuarter: 0 },
      { id: 'mp-3', kind: 'mini-arbol', gridX: 2, gridZ: -2, rotQuarter: 1 },
      { id: 'mp-4', kind: 'mini-arbol', gridX: -2, gridZ: 2, rotQuarter: 2 },
      { id: 'mp-5', kind: 'mini-arbol', gridX: 2, gridZ: 2, rotQuarter: 3 },
      { id: 'mp-6', kind: 'mini-cristal', gridX: -3, gridZ: 0, rotQuarter: 0 },
      { id: 'mp-7', kind: 'mini-oro', gridX: 3, gridZ: 0, rotQuarter: 1 },
      { id: 'mp-8', kind: 'mini-oricalco', gridX: 0, gridZ: -3, rotQuarter: 0 },
      { id: 'mp-9', kind: 'mini-estandarte', gridX: -1, gridZ: 3, rotQuarter: 0 },
      { id: 'mp-10', kind: 'mini-estandarte', gridX: 1, gridZ: 3, rotQuarter: 0 },
      { id: 'mp-11', kind: 'mini-centinela', gridX: -4, gridZ: -4, rotQuarter: 0 },
      { id: 'mp-12', kind: 'mini-centinela', gridX: 4, gridZ: -4, rotQuarter: 0 },
    ];
    return { theme, pieces };
  }

  // Default: 'ciudadela-mini' — habitación decorada con muros pequeños, soldados pequeños y recursos
  const pieces: MiniaturePlacedPiece[] = [
    { id: 'mp-c0', kind: 'mini-cupula', gridX: 0, gridZ: 0, rotQuarter: 0 },
    { id: 'mp-t1', kind: 'mini-torre', gridX: -4, gridZ: -4, rotQuarter: 0 },
    { id: 'mp-t2', kind: 'mini-torre', gridX: 4, gridZ: -4, rotQuarter: 0 },
    { id: 'mp-t3', kind: 'mini-torre', gridX: -4, gridZ: 4, rotQuarter: 0 },
    { id: 'mp-t4', kind: 'mini-torre', gridX: 4, gridZ: 4, rotQuarter: 0 },
    { id: 'mp-m1', kind: 'mini-muro', gridX: -2, gridZ: -4, rotQuarter: 0 },
    { id: 'mp-m2', kind: 'mini-muro', gridX: 0, gridZ: -4, rotQuarter: 0 },
    { id: 'mp-m3', kind: 'mini-muro', gridX: 2, gridZ: -4, rotQuarter: 0 },
    { id: 'mp-m4', kind: 'mini-muro', gridX: -4, gridZ: -2, rotQuarter: 1 },
    { id: 'mp-m5', kind: 'mini-muro', gridX: -4, gridZ: 2, rotQuarter: 1 },
    { id: 'mp-m6', kind: 'mini-muro', gridX: 4, gridZ: -2, rotQuarter: 1 },
    { id: 'mp-m7', kind: 'mini-muro', gridX: 4, gridZ: 2, rotQuarter: 1 },
    { id: 'mp-s1', kind: 'mini-soldado', gridX: -1, gridZ: 2, rotQuarter: 0 },
    { id: 'mp-s2', kind: 'mini-soldado', gridX: 1, gridZ: 2, rotQuarter: 0 },
    { id: 'mp-s3', kind: 'mini-centinela', gridX: -2, gridZ: 0, rotQuarter: 1 },
    { id: 'mp-r1', kind: 'mini-cristal', gridX: 2, gridZ: -1, rotQuarter: 0 },
    { id: 'mp-r2', kind: 'mini-oro', gridX: -2, gridZ: -2, rotQuarter: 0 },
    { id: 'mp-r3', kind: 'mini-arbol', gridX: 2, gridZ: 2, rotQuarter: 0 },
    { id: 'mp-r4', kind: 'mini-oricalco', gridX: 0, gridZ: -2, rotQuarter: 0 },
  ];
  return { theme, pieces };
}

export function getFloatingCityMissingResources(
  resources: ScientificResources,
  donesBalance: number
): { label: string; have: number; need: number }[] {
  const missing: { label: string; have: number; need: number }[] = [];
  if (donesBalance < FLOATING_CITY_DONES_COST) {
    missing.push({
      label: 'Dones',
      have: donesBalance,
      need: FLOATING_CITY_DONES_COST,
    });
  }
  for (const spec of RESOURCE_SPECS) {
    const have = resources[spec.key] ?? 0;
    if (have < FLOATING_CITY_RESOURCE_COST) {
      missing.push({
        label: spec.shortLabel,
        have,
        need: FLOATING_CITY_RESOURCE_COST,
      });
    }
  }
  return missing;
}

export function buildFloatingCityPurchaseDelta(): Partial<ScientificResources> {
  const delta: Partial<ScientificResources> = {};
  for (const spec of RESOURCE_SPECS) {
    delta[spec.key] = -FLOATING_CITY_RESOURCE_COST;
  }
  return delta;
}

export function canOwnerAcquireFloatingCity(
  ownerId: string,
  existingCities: readonly FloatingCityRecord[]
): boolean {
  return !existingCities.some((c) => c.ownerId === ownerId);
}

export interface FloatingCity3DHandles {
  root: THREE.Group;
  citadelGroup: THREE.Group;
  haloRing: THREE.Mesh;
  portalRing: THREE.Mesh;
  crystalCore: THREE.Mesh;
  baseAltitude: number;
}

/**
 * Construye una Ciudad Flotante comprada en el mapa global 3D:
 * - Isla cristalina invertida con ciudadela amurallada y cúpula central suspendida en el cielo.
 * - Anillo portal en tierra + columna de ascensión para clicarla fácilmente desde cualquier vista.
 */
export function buildFloatingCity3DMesh(
  city: FloatingCityRecord
): FloatingCity3DHandles {
  const root = new THREE.Group();
  root.position.set(city.x, 0, city.z);

  const citadelGroup = new THREE.Group();
  citadelGroup.position.y = city.altitude;
  root.add(citadelGroup);

  const accentColor = new THREE.Color(city.accentHex);

  // Casco inferior de roca flotante invertida
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x263449,
    roughness: 0.85,
    metalness: 0.2,
    flatShading: true,
  });
  const hull = new THREE.Mesh(new THREE.ConeGeometry(16.5, 19, 8), hullMat);
  hull.rotation.x = Math.PI;
  hull.position.y = -9.5;
  citadelGroup.add(hull);

  // Núcleo de cristal antigravedad bajo la quilla
  const crystalMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.95,
    roughness: 0.18,
    metalness: 0.65,
  });
  const crystalCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(3.8, 0),
    crystalMat
  );
  crystalCore.position.y = -21.2;
  citadelGroup.add(crystalCore);

  // Terraza octogonal superior
  const terraceMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.72,
    metalness: 0.3,
  });
  const terrace = new THREE.Mesh(
    new THREE.CylinderGeometry(16.8, 17.5, 2.2, 8),
    terraceMat
  );
  terrace.position.y = 1.1;
  citadelGroup.add(terrace);

  // Anillo levitador energético giratorio
  const haloMat = new THREE.MeshBasicMaterial({
    color: city.isPlayerOwned ? 0x22d3ee : city.accentHex,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(20.5, 0.45, 10, 48),
    haloMat
  );
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.y = -1.2;
  citadelGroup.add(haloRing);

  // Muralla perimetral miniatura en la ciudadela flotante + 4 torretas
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.65,
    metalness: 0.25,
  });
  const towerMat = new THREE.MeshStandardMaterial({
    color: city.isPlayerOwned ? 0x38bdf8 : city.accentHex,
    emissive: accentColor,
    emissiveIntensity: 0.4,
    roughness: 0.35,
    metalness: 0.55,
  });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(10.2, 2.6, 1.3), wallMat);
    seg.position.set(Math.cos(a) * 13.8, 3.4, Math.sin(a) * 13.8);
    seg.rotation.y = -a + Math.PI / 2;
    citadelGroup.add(seg);

    if (i % 2 === 0) {
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.4, 6.2, 8),
        wallMat
      );
      spire.position.set(Math.cos(a + 0.39) * 14.4, 5.1, Math.sin(a + 0.39) * 14.4);
      citadelGroup.add(spire);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.4, 8), towerMat);
      cap.position.set(spire.position.x, 9.2, spire.position.z);
      citadelGroup.add(cap);
    }
  }

  // Cúpula central de la Ciudad Flotante (representa la dimensión interior)
  const domeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(5.8, 6.6, 2.2, 16),
    wallMat
  );
  domeBase.position.y = 3.2;
  citadelGroup.add(domeBase);

  const domeMat = new THREE.MeshStandardMaterial({
    color: city.hasBancoPazDiploma ? 0xfbbf24 : city.accentHex,
    emissive: city.hasBancoPazDiploma ? 0xd97706 : accentColor,
    emissiveIntensity: 0.52,
    roughness: 0.22,
    metalness: 0.65,
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(5.6, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    domeMat
  );
  dome.position.y = 4.2;
  citadelGroup.add(dome);

  // Columna de ascensión sutil desde el suelo hasta el cristal de la isla
  const beamMat = new THREE.MeshBasicMaterial({
    color: city.isPlayerOwned ? 0x22d3ee : city.accentHex,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beamH = Math.max(12, city.altitude - 18);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 2.2, beamH, 12, 1, true),
    beamMat
  );
  beam.position.y = beamH * 0.5;
  root.add(beam);

  // Portal clickable en el suelo (para acceder cómodamente aunque la cámara esté cerca del suelo)
  const portalMat = new THREE.MeshBasicMaterial({
    color: city.hasBancoPazDiploma ? 0xfbbf24 : city.accentHex,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const portalRing = new THREE.Mesh(
    new THREE.RingGeometry(4.2, 6.0, 32),
    portalMat
  );
  portalRing.rotation.x = -Math.PI / 2;
  portalRing.position.y = 0.28;
  root.add(portalRing);

  const portalPad = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 4.2, 0.36, 24),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: accentColor,
      emissiveIntensity: 0.28,
      roughness: 0.4,
      metalness: 0.5,
    })
  );
  portalPad.position.y = 0.18;
  root.add(portalPad);

  // Hitboxes amplias y transparentes para selección fiable tanto arriba como abajo
  const skyHit = new THREE.Mesh(
    new THREE.SphereGeometry(21, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  skyHit.position.y = 0;
  citadelGroup.add(skyHit);

  const groundHit = new THREE.Mesh(
    new THREE.CylinderGeometry(6.5, 6.5, 6, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  groundHit.position.y = 2.8;
  root.add(groundHit);

  root.traverse((obj) => {
    obj.userData.interactiveTarget = {
      kind: 'ciudad-flotante',
      id: city.id,
    };
  });

  return {
    root,
    citadelGroup,
    haloRing,
    portalRing,
    crystalCore,
    baseAltitude: city.altitude,
  };
}
