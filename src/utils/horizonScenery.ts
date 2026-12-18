import * as THREE from 'three';
import { SkyPresetId } from '../types/lab';

export interface HorizonScenerySystem {
  group: THREE.Group;
  horizonRingGroup: THREE.Group;
  nucleusBeaconGroup: THREE.Group;
  updateFrame: (
    elapsed: number,
    camX: number,
    camZ: number,
    skyPreset: SkyPresetId
  ) => void;
  dispose: () => void;
}

/**
 * Construye el entorno atmosférico y monumental de Piara Eterno:
 * 1. Anillo lejano de cordilleras y monolitos de obsidiana que enmarcan el horizonte (parallax suave).
 * 2. Halos Orbitales del Aéter gigantes inclinados en el cielo alto.
 * 3. Santuario energético del Núcleo Central (0, 0) con 4 obeliscos cardinales y doble anillo giratorio.
 * 4. Partículas ambientales GPU (0 ms CPU por frame) reactivas al preset de cielo.
 */
export function createHorizonScenerySystem(
  isSoftwareGl: boolean
): HorizonScenerySystem {
  const group = new THREE.Group();
  const horizonRingGroup = new THREE.Group();
  const nucleusBeaconGroup = new THREE.Group();
  group.add(horizonRingGroup);
  group.add(nucleusBeaconGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // 1. Cordillera lejana instanciada (1 draw call para 64 picos monumentales asentados en el horizonte)
  const peakGeo = new THREE.ConeGeometry(1, 1, 7);
  peakGeo.translate(0, 0.5, 0);
  const peakMat = new THREE.MeshStandardMaterial({
    color: 0x2c4257,
    roughness: 0.94,
    metalness: 0.05,
    flatShading: true,
  });
  const peakCount = 64;
  const peakInst = new THREE.InstancedMesh(peakGeo, peakMat, peakCount);
  peakInst.frustumCulled = false;
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  for (let i = 0; i < peakCount; i += 1) {
    const ang = (i / peakCount) * Math.PI * 2 + ((i % 3) - 1) * 0.025;
    const radius = 3650 + (i % 4) * 340;
    const width = 520 + ((i * 37) % 320);
    const height = 160 + ((i * 73) % 210);
    dummy.position.set(Math.cos(ang) * radius, -22, Math.sin(ang) * radius);
    dummy.rotation.set(0, ang * 1.7, 0);
    dummy.scale.set(width, height, width * 0.85);
    dummy.updateMatrix();
    peakInst.setMatrixAt(i, dummy.matrix);

    const shade = 0.72 + (i % 6) * 0.06;
    col.setRGB(0.16 * shade, 0.25 * shade, 0.34 * shade);
    peakInst.setColorAt(i, col);
  }
  peakInst.instanceMatrix.needsUpdate = true;
  if (peakInst.instanceColor) peakInst.instanceColor.needsUpdate = true;
  horizonRingGroup.add(peakInst);
  geometries.push(peakGeo);
  materials.push(peakMat);

  // 2. Monolitos de Cristal del Horizonte (16 torres luminosas asentadas en la cordillera)
  const spireGeo = new THREE.ConeGeometry(0.9, 1, 4);
  spireGeo.translate(0, 0.5, 0);
  const spireMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.5,
  });
  const spireCount = 16;
  const spireInst = new THREE.InstancedMesh(spireGeo, spireMat, spireCount);
  spireInst.frustumCulled = false;
  for (let i = 0; i < spireCount; i += 1) {
    const ang = (i / spireCount) * Math.PI * 2 + 0.19;
    const radius = 3350 + (i % 2) * 380;
    const h = 110 + (i % 3) * 45;
    dummy.position.set(Math.cos(ang) * radius, -12, Math.sin(ang) * radius);
    dummy.rotation.set(0, ang, 0);
    dummy.scale.set(18, h, 18);
    dummy.updateMatrix();
    spireInst.setMatrixAt(i, dummy.matrix);
    col.setHex(i % 2 === 0 ? 0x38bdf8 : 0xfbbf24);
    spireInst.setColorAt(i, col);
  }
  spireInst.instanceMatrix.needsUpdate = true;
  if (spireInst.instanceColor) spireInst.instanceColor.needsUpdate = true;
  horizonRingGroup.add(spireInst);
  geometries.push(spireGeo);
  materials.push(spireMat);

  // 2b. Halos Orbitales del Aéter suspendidos en la bóveda celeste (gran impacto visual)
  const skyOrbitGroup = new THREE.Group();
  skyOrbitGroup.position.set(0, 420, 0);
  horizonRingGroup.add(skyOrbitGroup);

  const orbitalGeoA = new THREE.TorusGeometry(2350, 7.5, 10, 96);
  const orbitalMatA = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const orbitalMeshA = new THREE.Mesh(orbitalGeoA, orbitalMatA);
  orbitalMeshA.rotation.x = Math.PI * 0.41;
  orbitalMeshA.rotation.y = 0.22;
  skyOrbitGroup.add(orbitalMeshA);

  const orbitalGeoB = new THREE.TorusGeometry(2020, 5.5, 10, 84);
  const orbitalMatB = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const orbitalMeshB = new THREE.Mesh(orbitalGeoB, orbitalMatB);
  orbitalMeshB.rotation.x = Math.PI * 0.56;
  orbitalMeshB.rotation.y = -0.28;
  skyOrbitGroup.add(orbitalMeshB);
  geometries.push(orbitalGeoA, orbitalGeoB);
  materials.push(orbitalMatA, orbitalMatB);

  // 3. Faro Energético y Santuario del Núcleo Central (0, 0)
  const beamGeo = new THREE.CylinderGeometry(0.75, 3.4, 88, 18, 1, true);
  beamGeo.translate(0, 44, 0);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  nucleusBeaconGroup.add(beamMesh);

  const haloGeo = new THREE.TorusGeometry(10.5, 0.28, 10, 54);
  haloGeo.rotateX(Math.PI / 2);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.y = 14.5;
  nucleusBeaconGroup.add(haloMesh);

  const innerHaloGeo = new THREE.TorusGeometry(6.8, 0.2, 10, 42);
  innerHaloGeo.rotateX(Math.PI / 2);
  const innerHaloMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const innerHaloMesh = new THREE.Mesh(innerHaloGeo, innerHaloMat);
  innerHaloMesh.position.y = 18.0;
  nucleusBeaconGroup.add(innerHaloMesh);

  // 4 Obeliscos Cardinales del Núcleo
  const obeliskGeo = new THREE.CylinderGeometry(0.42, 0.95, 7.2, 4);
  obeliskGeo.translate(0, 3.6, 0);
  const obeliskMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.28,
    metalness: 0.78,
  });
  const crystalCapGeo = new THREE.OctahedronGeometry(0.7, 0);
  const crystalCapMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.5,
    roughness: 0.15,
    metalness: 0.4,
  });
  const crystalCaps: THREE.Mesh[] = [];
  for (let c = 0; c < 4; c += 1) {
    const a = (c * Math.PI) / 2 + Math.PI / 4;
    const rx = Math.cos(a) * 21;
    const rz = Math.sin(a) * 21;
    const ob = new THREE.Mesh(obeliskGeo, obeliskMat);
    ob.position.set(rx, 0, rz);
    ob.rotation.y = a;
    nucleusBeaconGroup.add(ob);

    const cap = new THREE.Mesh(crystalCapGeo, crystalCapMat);
    cap.position.set(rx, 8.4, rz);
    nucleusBeaconGroup.add(cap);
    crystalCaps.push(cap);
  }
  geometries.push(beamGeo, haloGeo, innerHaloGeo, obeliskGeo, crystalCapGeo);
  materials.push(beamMat, haloMat, innerHaloMat, obeliskMat, crystalCapMat);

  // 4. Partículas Atmosféricas GPU (polen dorado diurno / luciérnagas nocturnas)
  const particleCount = isSoftwareGl ? 360 : 1050;
  const pPos = new Float32Array(particleCount * 3);
  const pSeed = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    pPos[i * 3] = (Math.random() - 0.5) * 240;
    pPos[i * 3 + 1] = 1.5 + Math.random() * 48;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 240;
    pSeed[i * 3] = Math.random() * Math.PI * 2;
    pSeed[i * 3 + 1] = 0.5 + Math.random() * 1.4;
    pSeed[i * 3 + 2] = 0.6 + Math.random() * 1.0;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 3));

  const particleUniforms = {
    uTime: { value: 0 },
    uCamPos: { value: new THREE.Vector3() },
    uColor: { value: new THREE.Color(0xfef08a) },
    uSize: { value: isSoftwareGl ? 19.0 : 26.0 },
  };

  const particleMat = new THREE.ShaderMaterial({
    uniforms: particleUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aSeed;
      uniform float uTime;
      uniform vec3 uCamPos;
      uniform float uSize;
      varying float vAlpha;

      void main() {
        vec3 span = vec3(240.0, 48.0, 240.0);
        vec3 drift = vec3(
          sin(uTime * 0.35 * aSeed.y + aSeed.x) * 4.5,
          sin(uTime * 0.55 * aSeed.y + aSeed.z * 3.0) * 2.4 + uTime * 0.65 * aSeed.z,
          cos(uTime * 0.32 * aSeed.y + aSeed.x * 1.3) * 4.5
        );
        vec3 rel = mod(position + drift - uCamPos + span * 0.5, span) - span * 0.5;
        rel.y = mod(position.y + drift.y, 46.0) + 1.2;
        vec3 worldPos = vec3(uCamPos.x + rel.x, rel.y, uCamPos.z + rel.z);
        vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
        float dist = max(10.0, -mvPosition.z);
        float edgeFade = 1.0 - smoothstep(75.0, 125.0, length(rel.xz));
        float pulse = 0.55 + 0.45 * sin(uTime * 2.2 * aSeed.y + aSeed.x);
        vAlpha = edgeFade * pulse * 0.78;
        gl_PointSize = clamp(uSize * aSeed.z * (45.0 / dist), 1.5, 10.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float soft = smoothstep(0.5, 0.06, d);
        if (soft < 0.02) discard;
        gl_FragColor = vec4(uColor, soft * vAlpha);
      }
    `,
  });
  const ambientPoints = new THREE.Points(particleGeo, particleMat);
  ambientPoints.frustumCulled = false;
  group.add(ambientPoints);
  geometries.push(particleGeo);
  materials.push(particleMat);

  const updateFrame = (
    elapsed: number,
    camX: number,
    camZ: number,
    skyPreset: SkyPresetId
  ) => {
    horizonRingGroup.position.set(camX, 0, camZ);

    orbitalMeshA.rotation.z = elapsed * 0.024;
    orbitalMeshB.rotation.z = -elapsed * 0.032;

    beamMat.opacity = 0.16 + Math.sin(elapsed * 2.1) * 0.05;
    haloMesh.position.y = 14.5 + Math.sin(elapsed * 1.6) * 0.85;
    haloMesh.rotation.z = elapsed * 0.35;
    innerHaloMesh.position.y = 18.2 + Math.cos(elapsed * 1.9) * 0.7;
    innerHaloMesh.rotation.z = -elapsed * 0.55;

    for (let i = 0; i < crystalCaps.length; i += 1) {
      crystalCaps[i].rotation.y = elapsed * 0.9 + i * 1.2;
      crystalCaps[i].position.y = 8.4 + Math.sin(elapsed * 2.2 + i) * 0.35;
    }

    particleUniforms.uTime.value = elapsed;
    particleUniforms.uCamPos.value.set(camX, 0, camZ);
    if (skyPreset === 'noche-estrellada') {
      particleUniforms.uColor.value.setHex(0x67e8f9);
      orbitalMatA.color.setHex(0x38bdf8);
      orbitalMatB.color.setHex(0x818cf8);
      peakMat.color.setHex(0x131d32);
    } else if (skyPreset === 'atardecer') {
      particleUniforms.uColor.value.setHex(0xfb923c);
      orbitalMatA.color.setHex(0xfb923c);
      orbitalMatB.color.setHex(0xf472b6);
      peakMat.color.setHex(0x3a2335);
    } else if (skyPreset === 'onirico-sueno') {
      particleUniforms.uColor.value.setHex(0xd8b4fe);
      orbitalMatA.color.setHex(0x2dd4bf);
      orbitalMatB.color.setHex(0xc084fc);
      peakMat.color.setHex(0x281e46);
    } else if (skyPreset === 'camara-oscura') {
      particleUniforms.uColor.value.setHex(0xf97316);
      orbitalMatA.color.setHex(0xf97316);
      orbitalMatB.color.setHex(0x94a3b8);
      peakMat.color.setHex(0x1b202a);
    } else {
      particleUniforms.uColor.value.setHex(0xfef08a);
      orbitalMatA.color.setHex(0x38bdf8);
      orbitalMatB.color.setHex(0xfacc15);
      peakMat.color.setHex(0x28405c);
    }
  };

  const dispose = () => {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
  };

  return {
    group,
    horizonRingGroup,
    nucleusBeaconGroup,
    updateFrame,
    dispose,
  };
}
