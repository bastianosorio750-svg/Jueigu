import * as THREE from 'three';
import { SkyPresetId } from '../types/lab';

export type GlobeBiomeId =
  | 'oceano'
  | 'costa'
  | 'pradera'
  | 'bosque'
  | 'meseta'
  | 'montana';

export interface GlobeBiomeSample {
  elevation: number;
  biome: GlobeBiomeId;
  moisture: number;
  continentMask: number;
}

export interface TerrainSlopeSample {
  elev: number;
  gradX: number;
  gradZ: number;
  slope: number;
}

/**
 * Deterministic multi-octave planetary heightfield (zero GC allocations).
 * Produces:
 * - Smooth leveled sanctuary plateau around (0, 0) so the Central Nucleus stays flush.
 * - Solid continental valleys, emerald meadows, forest basins, mesas, and alpine ridges.
 * - Minimal coastal ocean rim ONLY along the outermost perimeter (94.5%..99.2% of worldHalf)
 *   so interior gameplay stays solid and dry.
 */
export function getTerrainElevation(
  x: number,
  z: number,
  worldHalf = 50000
): number {
  const rOrigin = Math.hypot(x, z);
  const originFlatten =
    rOrigin < 150
      ? 0
      : rOrigin < 340
        ? ((rOrigin - 150) / 190) ** 2 * (3 - 2 * ((rOrigin - 150) / 190))
        : 1;

  if (originFlatten === 0) return 0;

  // Minimal outer ocean perimeter (only outermost 5.5% drops below sea level)
  const edgeRatio = Math.max(Math.abs(x), Math.abs(z)) / Math.max(1000, worldHalf);
  const coastStart = 0.945;
  const coastEnd = 0.992;
  let borderOceanDrop = 0;
  let continentFactor = 1;
  if (edgeRatio > coastStart) {
    const t = Math.min(1, (edgeRatio - coastStart) / (coastEnd - coastStart));
    const smoothT = t * t * (3 - 2 * t);
    continentFactor = 1 - smoothT;
    borderOceanDrop = -5.6 * smoothT;
  }

  // Multi-scale smooth organic continental relief (wavelengths >= 260m)
  const s1 =
    Math.sin(x * 0.0022 + 0.4) * Math.cos(z * 0.0019 - 0.3) * 6.8 +
    Math.sin((x + z) * 0.0013) * 5.2;
  const s2 =
    Math.sin(x * 0.0068 - z * 0.0056) * 2.9 +
    Math.cos(x * 0.0049 + z * 0.0076) * 2.4;
  const s3 =
    Math.sin(x * 0.015 + 1.1) * Math.cos(z * 0.014 - 0.7) * 0.95;

  // Sharp ridged mountain chains across continents
  const ridgeRaw =
    1 - Math.abs(Math.sin(x * 0.0016 + Math.cos(z * 0.0014) * 1.15));
  const ridge = Math.pow(Math.max(0, ridgeRaw), 2.2) * 18.5;

  // Keep interior dry & solid (>= 0.45m) with soft valley floor clamping
  const rawElev = s1 + s2 + s3 + ridge + 3.6;
  const valleyFloor = rawElev < 0.45 ? 0.45 + Math.max(-0.2, (rawElev - 0.45) * 0.08) : rawElev;
  const sculpted =
    valleyFloor > 26
      ? 26 + (valleyFloor - 26) * 0.42
      : valleyFloor;

  return (sculpted * continentFactor + borderOceanDrop) * originFlatten;
}

export function getTerrainSlope(
  x: number,
  z: number,
  worldHalf = 50000
): TerrainSlopeSample {
  const d = 2.6;
  const elev = getTerrainElevation(x, z, worldHalf);
  const hx = getTerrainElevation(x + d, z, worldHalf) - getTerrainElevation(x - d, z, worldHalf);
  const hz = getTerrainElevation(x, z + d, worldHalf) - getTerrainElevation(x, z - d, worldHalf);
  const gradX = hx / (d * 2);
  const gradZ = hz / (d * 2);
  const slope = Math.hypot(gradX, gradZ);
  return { elev, gradX, gradZ, slope };
}

/**
 * Computes an impenetrable solid-ground ceiling around (x, z) over a circular footprint,
 * guaranteeing the camera near-frustum never slices through triangle faces on steep slopes.
 */
export function getSolidSurfaceCeiling(
  x: number,
  z: number,
  worldHalf = 50000,
  footprint = 4.2
): number {
  let maxE = getTerrainElevation(x, z, worldHalf);
  const halfR = footprint * 0.5;
  const diag = footprint * 0.7071;

  const s0 = getTerrainElevation(x + footprint, z, worldHalf);
  const s1 = getTerrainElevation(x - footprint, z, worldHalf);
  const s2 = getTerrainElevation(x, z + footprint, worldHalf);
  const s3 = getTerrainElevation(x, z - footprint, worldHalf);
  const s4 = getTerrainElevation(x + diag, z + diag, worldHalf);
  const s5 = getTerrainElevation(x - diag, z + diag, worldHalf);
  const s6 = getTerrainElevation(x + diag, z - diag, worldHalf);
  const s7 = getTerrainElevation(x - diag, z - diag, worldHalf);
  const s8 = getTerrainElevation(x + halfR, z, worldHalf);
  const s9 = getTerrainElevation(x - halfR, z, worldHalf);
  const s10 = getTerrainElevation(x, z + halfR, worldHalf);
  const s11 = getTerrainElevation(x, z - halfR, worldHalf);

  if (s0 > maxE) maxE = s0;
  if (s1 > maxE) maxE = s1;
  if (s2 > maxE) maxE = s2;
  if (s3 > maxE) maxE = s3;
  if (s4 > maxE) maxE = s4;
  if (s5 > maxE) maxE = s5;
  if (s6 > maxE) maxE = s6;
  if (s7 > maxE) maxE = s7;
  if (s8 > maxE) maxE = s8;
  if (s9 > maxE) maxE = s9;
  if (s10 > maxE) maxE = s10;
  if (s11 > maxE) maxE = s11;

  return maxE;
}

export function getTerrainMoisture(x: number, z: number): number {
  const m =
    0.5 +
    0.28 * Math.sin(x * 0.0031 + z * 0.0024 + 0.8) +
    0.22 * Math.cos(x * 0.0067 - z * 0.0052);
  return Math.max(0, Math.min(1, m));
}

export function sampleGlobeBiome(
  x: number,
  z: number,
  worldHalf = 50000
): GlobeBiomeSample {
  const elevation = getTerrainElevation(x, z, worldHalf);
  const moisture = getTerrainMoisture(x, z);
  const edgeRatio = Math.max(Math.abs(x), Math.abs(z)) / Math.max(1000, worldHalf);
  const continentMask = Math.max(0, Math.min(1, 1 - (edgeRatio - 0.94) / 0.055));

  let biome: GlobeBiomeId = 'pradera';
  if (elevation < -1.8) {
    biome = 'oceano';
  } else if (elevation < 0.25 && edgeRatio > 0.935) {
    biome = 'costa';
  } else if (elevation >= 16.5) {
    biome = 'montana';
  } else if (elevation >= 9.6) {
    biome = 'meseta';
  } else if (moisture >= 0.54) {
    biome = 'bosque';
  } else {
    biome = 'pradera';
  }

  return { elevation, biome, moisture, continentMask };
}

const _cOceanDeep = new THREE.Color(0x0b2a47);
const _cOceanShallow = new THREE.Color(0x16537e);
const _cSand = new THREE.Color(0x9a8862);
const _cMeadow = new THREE.Color(0x2f6b41);
const _cForest = new THREE.Color(0x194a2b);
const _cHighland = new THREE.Color(0x525d4c);
const _cCliffRock = new THREE.Color(0x5b5750);
const _cMountain = new THREE.Color(0x646e7d);
const _cSnow = new THREE.Color(0xe2e8f0);
const _tmpCol = new THREE.Color();

export function computeTerrainVertexColor(
  elev: number,
  moisture: number,
  slope: number,
  out: THREE.Color
): THREE.Color {
  if (elev < -1.8) {
    const t = Math.max(0, Math.min(1, (elev + 5.5) / 3.7));
    return out.copy(_cOceanDeep).lerp(_cOceanShallow, t);
  }
  if (elev < 0.15) {
    const t = Math.max(0, Math.min(1, (elev + 1.8) / 1.95));
    return out.copy(_cSand).lerp(_cMeadow, t * 0.8);
  }
  if (elev < 9.5) {
    const forestMix = Math.max(0, Math.min(1, (moisture - 0.4) * 2.3));
    out.copy(_cMeadow).lerp(_cForest, forestMix);
    if (elev > 6.0) {
      out.lerp(_cHighland, (elev - 6.0) / 3.8);
    }
  } else if (elev < 16.8) {
    const t = (elev - 9.5) / 7.3;
    out.copy(_cHighland).lerp(_cMountain, t);
  } else {
    const snowT = Math.max(0, Math.min(1, (elev - 17.5) / 8.5));
    out.copy(_cMountain).lerp(_cSnow, snowT);
  }

  if (slope > 0.16 && elev > 0.2) {
    const cliffBlend = Math.min(0.82, (slope - 0.16) * 2.2);
    out.lerp(_cCliffRock, cliffBlend);
  }
  return out;
}

export interface GlobeTerrainSystem {
  groundMesh: THREE.Mesh;
  oceanMesh: THREE.Mesh;
  globeRimGroup: THREE.Group;
  updatePatchAroundCamera: (
    camX: number,
    camZ: number,
    worldHalf: number,
    elapsed: number,
    skyPreset: SkyPresetId,
    forceRebuild?: boolean
  ) => void;
  dispose: () => void;
}

export function createGlobeTerrainSystem(
  groundPbr: {
    map: THREE.CanvasTexture;
    normalMap: THREE.CanvasTexture;
    roughnessMap: THREE.CanvasTexture;
  },
  _groundPatchSize: number,
  _initialWorldHalf: number,
  isSoftwareGl: boolean
): GlobeTerrainSystem {
  // Single seamless radial-warped terrain mesh spanning 9,600m (4,800m radius)
  // Ultra-dense (~10-18m) around the camera and stretching past fog with ZERO overlapping seams or Z-fighting.
  const segs = isSoftwareGl ? 88 : 128;
  const maxHalfSpan = 4800;
  const groundGeo = new THREE.PlaneGeometry(2, 2, segs, segs);
  groundGeo.rotateX(-Math.PI / 2);

  const posAttrInit = groundGeo.attributes.position as THREE.BufferAttribute;
  const localOffsetsX = new Float32Array(posAttrInit.count);
  const localOffsetsZ = new Float32Array(posAttrInit.count);
  for (let i = 0; i < posAttrInit.count; i += 1) {
    const nx = posAttrInit.getX(i); // [-1, 1]
    const nz = posAttrInit.getZ(i); // [-1, 1]
    const wx = nx * (0.13 + 0.87 * nx * nx) * maxHalfSpan;
    const wz = nz * (0.13 + 0.87 * nz * nz) * maxHalfSpan;
    localOffsetsX[i] = wx;
    localOffsetsZ[i] = wz;
    posAttrInit.setXYZ(i, wx, 0, wz);
  }

  const colorArr = new Float32Array(posAttrInit.count * 3);
  groundGeo.setAttribute('color', new THREE.BufferAttribute(colorArr, 3));

  groundPbr.map.repeat.set(1, 1);
  groundPbr.map.offset.set(0, 0);
  groundPbr.normalMap.repeat.set(1, 1);
  groundPbr.normalMap.offset.set(0, 0);
  groundPbr.roughnessMap.repeat.set(1, 1);
  groundPbr.roughnessMap.offset.set(0, 0);

  const groundMat = new THREE.MeshStandardMaterial({
    map: groundPbr.map,
    normalMap: groundPbr.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: groundPbr.roughnessMap,
    roughness: 0.94,
    metalness: 0.02,
    vertexColors: true,
    side: THREE.FrontSide,
  });

  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.receiveShadow = true;

  // Outer perimeter ocean shell positioned strictly below continental valleys (-3.4m)
  const oceanGeo = new THREE.PlaneGeometry(14000, 14000, 24, 24);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanTimeUniform = { value: 0 };
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x0d3b66,
    emissive: 0x061e36,
    emissiveIntensity: 0.28,
    roughness: 0.42,
    metalness: 0.22,
    transparent: false,
  });
  oceanMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = oceanTimeUniform;
    shader.vertexShader =
      `uniform float uTime;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float w1 = sin(position.x * 0.025 + uTime * 1.25) * cos(position.z * 0.022 + uTime * 1.0);
        transformed.y += w1 * 0.16;
        `
      );
  };
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.y = -3.4;
  oceanMesh.receiveShadow = true;

  // Geodesic Globe Meridians & Equatorial Frontier Rings
  const globeRimGroup = new THREE.Group();
  const meridianMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const equatorMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const globeMeridianGeos: THREE.BufferGeometry[] = [];
  const createFrontierBorderFrame = (halfSize: number) => {
    while (globeRimGroup.children.length > 0) {
      const ch = globeRimGroup.children[0];
      globeRimGroup.remove(ch);
    }
    for (const g of globeMeridianGeos) g.dispose();
    globeMeridianGeos.length = 0;

    const borderSpan = halfSize * 2;
    const framePts = [
      new THREE.Vector3(-halfSize, 1.5, -halfSize),
      new THREE.Vector3(halfSize, 1.5, -halfSize),
      new THREE.Vector3(halfSize, 1.5, halfSize),
      new THREE.Vector3(-halfSize, 1.5, halfSize),
      new THREE.Vector3(-halfSize, 1.5, -halfSize),
    ];
    const borderLineGeo = new THREE.BufferGeometry().setFromPoints(framePts);
    const borderLine = new THREE.Line(borderLineGeo, equatorMat);
    globeRimGroup.add(borderLine);
    globeMeridianGeos.push(borderLineGeo);

    const arcRadius = Math.min(5200, Math.max(2400, borderSpan * 0.055));
    for (let m = 0; m < 6; m += 1) {
      const arcGeo = new THREE.TorusGeometry(arcRadius, 3.8, 6, 96);
      const arcMesh = new THREE.Mesh(
        arcGeo,
        m === 0 ? equatorMat : meridianMat
      );
      if (m === 0) {
        arcMesh.rotation.x = Math.PI / 2;
        arcMesh.position.y = 4;
      } else {
        arcMesh.rotation.y = (m / 5) * Math.PI;
        arcMesh.rotation.x = 0.08;
        arcMesh.position.y = 140;
      }
      globeRimGroup.add(arcMesh);
      globeMeridianGeos.push(arcGeo);
    }
  };

  let lastBuiltWorldHalf = -1;
  let lastSnapGx = Infinity;
  let lastSnapGz = Infinity;

  const updatePatchAroundCamera = (
    camX: number,
    camZ: number,
    worldHalf: number,
    elapsed: number,
    skyPreset: SkyPresetId,
    forceRebuild = false
  ) => {
    oceanTimeUniform.value = elapsed;

    if (lastBuiltWorldHalf !== worldHalf) {
      lastBuiltWorldHalf = worldHalf;
      createFrontierBorderFrame(worldHalf);
    }

    const oSnap = 256;
    oceanMesh.position.set(
      Math.round(camX / oSnap) * oSnap,
      -3.4,
      Math.round(camZ / oSnap) * oSnap
    );

    if (skyPreset === 'noche-estrellada') {
      oceanMat.color.setHex(0x061b36);
      oceanMat.emissive.setHex(0x030e20);
    } else if (skyPreset === 'atardecer') {
      oceanMat.color.setHex(0x1f3654);
      oceanMat.emissive.setHex(0x2a1830);
    } else if (skyPreset === 'onirico-sueno') {
      oceanMat.color.setHex(0x162b54);
      oceanMat.emissive.setHex(0x1d1240);
    } else {
      oceanMat.color.setHex(0x0e416e);
      oceanMat.emissive.setHex(0x062038);
    }

    const snapGrid = 32;
    const gx = Math.round(camX / snapGrid) * snapGrid;
    const gz = Math.round(camZ / snapGrid) * snapGrid;

    if (!forceRebuild && gx === lastSnapGx && gz === lastSnapGz) {
      return;
    }
    lastSnapGx = gx;
    lastSnapGz = gz;

    groundMesh.position.set(gx, 0, gz);

    const posAttr = groundGeo.attributes.position as THREE.BufferAttribute;
    const colAttr = groundGeo.attributes.color as THREE.BufferAttribute;
    const uvAttr = groundGeo.attributes.uv as THREE.BufferAttribute;
    const uvScale = 0.048;

    for (let i = 0; i < posAttr.count; i += 1) {
      const lx = localOffsetsX[i];
      const lz = localOffsetsZ[i];
      const wx = gx + lx;
      const wz = gz + lz;
      const slopeData = getTerrainSlope(wx, wz, worldHalf);
      const moist = getTerrainMoisture(wx, wz);
      posAttr.setY(i, slopeData.elev);
      uvAttr.setXY(i, wx * uvScale, -wz * uvScale);
      computeTerrainVertexColor(slopeData.elev, moist, slopeData.slope, _tmpCol);
      colAttr.setXYZ(i, _tmpCol.r, _tmpCol.g, _tmpCol.b);
    }
    posAttr.needsUpdate = true;
    uvAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    groundGeo.computeVertexNormals();
  };

  const dispose = () => {
    groundGeo.dispose();
    groundMat.dispose();
    oceanGeo.dispose();
    oceanMat.dispose();
    meridianMat.dispose();
    equatorMat.dispose();
    for (const g of globeMeridianGeos) g.dispose();
  };

  return {
    groundMesh,
    oceanMesh,
    globeRimGroup,
    updatePatchAroundCamera,
    dispose,
  };
}
