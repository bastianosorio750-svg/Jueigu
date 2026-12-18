import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Award,
  Coins,
  Eraser,
  Flame,
  Hammer,
  Palette,
  RotateCw,
  Sparkles,
  Ticket,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  BANCO_PAZ_DIPLOMA_DONES_COST,
  FLOATING_CITY_MAX_TICKET_AUQ,
  FLOATING_CITY_MIN_TICKET_AUQ,
  FloatingCityRecord,
  MINIATURE_ITEM_CATALOG,
  MINIATURE_ROOM_THEMES,
  MiniatureItemKind,
  MiniaturePlacedPiece,
  MiniatureRoomState,
  MiniatureRoomTheme,
  createPresetMiniatureRoom,
} from '../utils/floatingCities';

function disposeObjectTree(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        m.dispose();
      }
    }
  });
}

interface MiniatureFloatingRoomModalProps {
  city: FloatingCityRecord;
  donesBalance: number;
  hasPlayerDiploma: boolean;
  onUpdateRoom: (cityId: string, nextRoom: MiniatureRoomState) => void;
  onToggleTourism: (cityId: string, open: boolean) => void;
  onChangeTicketPrice: (cityId: string, priceAuQ: number) => void;
  onOpenBancoPazForDiploma: () => void;
  onTipHost?: (cityId: string) => void;
  onClose: () => void;
}

const ROOM_HALF_CELLS = 5; // -5..5 => 11 x 11 grid
const CELL_SIZE = 1.25;

function buildMiniaturePieceMesh(
  piece: MiniaturePlacedPiece,
  accentHex: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(piece.gridX * CELL_SIZE, 0, piece.gridZ * CELL_SIZE);
  g.rotation.y = (piece.rotQuarter % 4) * (Math.PI / 2);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.72,
    metalness: 0.18,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.8,
    metalness: 0.14,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xb45309,
    emissiveIntensity: 0.25,
    roughness: 0.26,
    metalness: 0.8,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.45,
    roughness: 0.28,
    metalness: 0.6,
  });

  if (piece.kind === 'mini-muro') {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.56, 0.36),
      stoneMat
    );
    base.position.y = 0.28;
    g.add(base);
    for (let i = -1; i <= 1; i += 1) {
      const merlon = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.18, 0.38),
        darkStoneMat
      );
      merlon.position.set(i * 0.36, 0.64, 0);
      g.add(merlon);
    }
  } else if (piece.kind === 'mini-torre') {
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.48, 0.95, 8),
      stoneMat
    );
    plinth.position.y = 0.475;
    g.add(plinth);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.45, 8), accentMat);
    roof.position.y = 1.15;
    g.add(roof);
  } else if (piece.kind === 'mini-soldado') {
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.35, 0.08, 12),
      darkStoneMat
    );
    ped.position.y = 0.04;
    g.add(ped);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 0.42, 10),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.35,
        metalness: 0.6,
      })
    );
    body.position.y = 0.29;
    g.add(body);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 })
    );
    head.position.y = 0.58;
    g.add(head);
    const helmet = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.14, 8),
      goldMat
    );
    helmet.position.y = 0.69;
    g.add(helmet);
    const shield = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.28, 0.22),
      goldMat
    );
    shield.position.set(0.18, 0.34, 0.06);
    g.add(shield);
    const spear = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.72, 6),
      stoneMat
    );
    spear.position.set(-0.18, 0.42, 0);
    g.add(spear);
  } else if (piece.kind === 'mini-centinela') {
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.1, 12),
      darkStoneMat
    );
    ped.position.y = 0.05;
    g.add(ped);
    const robe = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.56, 10),
      new THREE.MeshStandardMaterial({
        color: 0x7c3aed,
        emissive: 0x4c1d95,
        emissiveIntensity: 0.35,
        roughness: 0.38,
      })
    );
    robe.position.y = 0.36;
    g.add(robe);
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x22d3ee,
        emissiveIntensity: 0.9,
      })
    );
    orb.position.set(0.2, 0.62, 0.1);
    g.add(orb);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      goldMat
    );
    head.position.y = 0.68;
    g.add(head);
  } else if (piece.kind === 'mini-cristal') {
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.44, 0.12, 8),
      darkStoneMat
    );
    ped.position.y = 0.06;
    g.add(ped);
    const cMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.75,
      roughness: 0.16,
      metalness: 0.65,
    });
    const heights = [0.64, 0.44, 0.38];
    const offsets = [
      [0, 0],
      [-0.18, 0.14],
      [0.18, -0.12],
    ];
    offsets.forEach(([ox, oz], idx) => {
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16 - idx * 0.02, 0),
        cMat
      );
      shard.scale.set(1, heights[idx] / 0.28, 1);
      shard.position.set(ox, heights[idx] * 0.5 + 0.08, oz);
      shard.rotation.z = (idx - 1) * 0.22;
      g.add(shard);
    });
  } else if (piece.kind === 'mini-oro') {
    const chest = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.12, 0.6),
      darkStoneMat
    );
    chest.position.y = 0.06;
    g.add(chest);
    for (let row = 0; row < 2; row += 1) {
      for (let col = -1; col <= 1; col += 2) {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.12, 0.42),
          goldMat
        );
        bar.position.set(col * 0.16, 0.18 + row * 0.12, 0);
        bar.rotation.y = row * 0.25;
        g.add(bar);
      }
    }
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.7,
        roughness: 0.12,
      })
    );
    gem.position.set(0, 0.44, 0);
    g.add(gem);
  } else if (piece.kind === 'mini-arbol') {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.2, 0.2, 10),
      darkStoneMat
    );
    pot.position.y = 0.1;
    g.add(pot);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.1, 0.45, 7),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
    );
    trunk.position.y = 0.36;
    g.add(trunk);
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.72,
    });
    const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), leafMat);
    canopy1.position.y = 0.72;
    g.add(canopy1);
    const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), leafMat);
    canopy2.position.set(0.14, 0.92, 0.08);
    g.add(canopy2);
  } else if (piece.kind === 'mini-oricalco') {
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.24, 0.36),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0x9a3412,
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.75,
      })
    );
    block.position.y = 0.24;
    g.add(block);
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.14, 0.24),
      darkStoneMat
    );
    stand.position.y = 0.07;
    g.add(stand);
  } else if (piece.kind === 'mini-estandarte') {
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, 0.1, 10),
      darkStoneMat
    );
    base.position.y = 0.05;
    g.add(base);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1.05, 8),
      goldMat
    );
    pole.position.y = 0.56;
    g.add(pole);
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.3, 0.04),
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xbe123c,
        emissiveIntensity: 0.35,
        roughness: 0.45,
      })
    );
    flag.position.set(0.24, 0.88, 0);
    g.add(flag);
  } else if (piece.kind === 'mini-cupula') {
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.52, 0.28, 16),
      stoneMat
    );
    base.position.y = 0.14;
    g.add(base);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      goldMat
    );
    dome.position.y = 0.28;
    g.add(dome);
    const fin = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.09, 0),
      accentMat
    );
    fin.position.y = 0.78;
    g.add(fin);
  }

  g.traverse((ch) => {
    ch.userData.miniPieceId = piece.id;
  });

  return g;
}

export function MiniatureFloatingRoomModal({
  city,
  donesBalance,
  hasPlayerDiploma,
  onUpdateRoom,
  onToggleTourism,
  onChangeTicketPrice,
  onOpenBancoPazForDiploma,
  onTipHost,
  onClose,
}: MiniatureFloatingRoomModalProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [selectedTool, setSelectedTool] = useState<'place' | 'rotate' | 'remove'>(
    'place'
  );
  const [selectedKind, setSelectedKind] =
    useState<MiniatureItemKind>('mini-muro');
  const [rotQuarter, setRotQuarter] = useState<number>(0);
  const [tipped, setTipped] = useState<boolean>(false);

  const selectedToolRef = useRef(selectedTool);
  selectedToolRef.current = selectedTool;
  const selectedKindRef = useRef(selectedKind);
  selectedKindRef.current = selectedKind;
  const rotQuarterRef = useRef(rotQuarter);
  rotQuarterRef.current = rotQuarter;

  const cityRef = useRef(city);
  cityRef.current = city;
  const onUpdateRoomRef = useRef(onUpdateRoom);
  onUpdateRoomRef.current = onUpdateRoom;

  const isReadOnlyTourist = !city.isPlayerOwned;
  const isDiplomaOwnedForCity = city.isPlayerOwned
    ? hasPlayerDiploma || city.hasBancoPazDiploma
    : city.hasBancoPazDiploma;

  // Refs for synchronizing room geometry updates without recreating renderer
  const syncPiecesFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const rendererProbe = new THREE.WebGLRenderer({ antialias: false });
    const gl = rendererProbe.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const glName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software|mesa/i.test(glName);
    rendererProbe.dispose();

    const width = Math.max(host.clientWidth, 320);
    const height = Math.max(host.clientHeight, 260);
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: isSoftwareGl ? 'default' : 'high-performance',
    });
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75)
    );
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050a14);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 140);
    camera.position.set(10.5, 10.2, 12.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.4, 0);
    controls.minDistance = 6;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.47;

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.95);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.45);
    keyLight.position.set(9, 16, 10);
    scene.add(keyLight);

    const chamberGroup = new THREE.Group();
    scene.add(chamberGroup);
    const piecesGroup = new THREE.Group();
    scene.add(piecesGroup);

    const roomSpan = (ROOM_HALF_CELLS * 2 + 1) * CELL_SIZE;

    const rebuildRoomAndPieces = () => {
      for (const ch of [...chamberGroup.children]) {
        chamberGroup.remove(ch);
        disposeObjectTree(ch);
      }
      for (const ch of [...piecesGroup.children]) {
        piecesGroup.remove(ch);
        disposeObjectTree(ch);
      }

      const curCity = cityRef.current;
      const themeSpec =
        MINIATURE_ROOM_THEMES.find(
          (t) => t.id === curCity.miniatureRoom.theme
        ) ?? MINIATURE_ROOM_THEMES[0];

      // Suelo de la habitación miniatura
      const floorGeo = new THREE.BoxGeometry(roomSpan + 0.8, 0.4, roomSpan + 0.8);
      const floorMat = new THREE.MeshStandardMaterial({
        color: themeSpec.floorHex,
        roughness: 0.72,
        metalness: 0.18,
      });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.position.y = -0.2;
      floorMesh.userData.isMiniatureFloor = true;
      chamberGroup.add(floorMesh);

      // Cuadrícula sutil de casillas
      const gridHelper = new THREE.GridHelper(
        roomSpan,
        ROOM_HALF_CELLS * 2 + 1,
        themeSpec.trimHex,
        0x334155
      );
      gridHelper.position.y = 0.012;
      chamberGroup.add(gridHelper);

      // Paredes decorativas bajas de la habitación miniatura (3 lados abiertos al frente)
      const wallMat = new THREE.MeshStandardMaterial({
        color: themeSpec.wallHex,
        roughness: 0.82,
        metalness: 0.14,
      });
      const trimMat = new THREE.MeshStandardMaterial({
        color: themeSpec.trimHex,
        emissive: themeSpec.trimHex,
        emissiveIntensity: 0.35,
        roughness: 0.35,
      });

      const backWall = new THREE.Mesh(
        new THREE.BoxGeometry(roomSpan + 0.8, 2.2, 0.35),
        wallMat
      );
      backWall.position.set(0, 1.1, -(roomSpan * 0.5 + 0.25));
      chamberGroup.add(backWall);

      const leftWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 2.2, roomSpan + 0.8),
        wallMat
      );
      leftWall.position.set(-(roomSpan * 0.5 + 0.25), 1.1, 0);
      chamberGroup.add(leftWall);

      const rightWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 2.2, roomSpan + 0.8),
        wallMat
      );
      rightWall.position.set(roomSpan * 0.5 + 0.25, 1.1, 0);
      chamberGroup.add(rightWall);

      const trimBack = new THREE.Mesh(
        new THREE.BoxGeometry(roomSpan + 0.9, 0.1, 0.42),
        trimMat
      );
      trimBack.position.set(0, 2.22, -(roomSpan * 0.5 + 0.25));
      chamberGroup.add(trimBack);

      for (const piece of curCity.miniatureRoom.pieces) {
        const mesh = buildMiniaturePieceMesh(piece, curCity.accentHex);
        piecesGroup.add(mesh);
      }
    };

    syncPiecesFnRef.current = rebuildRoomAndPieces;
    rebuildRoomAndPieces();

    // Hover highlight tile
    const hoverMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(CELL_SIZE * 0.92, CELL_SIZE * 0.92),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
      })
    );
    hoverMesh.rotation.x = -Math.PI / 2;
    hoverMesh.position.y = 0.025;
    hoverMesh.visible = false;
    scene.add(hoverMesh);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPt = new THREE.Vector3();
    let downX = 0;
    let downY = 0;

    const toCell = (worldVal: number) =>
      Math.max(
        -ROOM_HALF_CELLS,
        Math.min(ROOM_HALF_CELLS, Math.round(worldVal / CELL_SIZE))
      );

    const onPointerMove = (e: PointerEvent) => {
      if (!cityRef.current.isPlayerOwned) {
        hoverMesh.visible = false;
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(groundPlane, hitPt)) {
        const gx = toCell(hitPt.x);
        const gz = toCell(hitPt.z);
        hoverMesh.position.set(gx * CELL_SIZE, 0.025, gz * CELL_SIZE);
        hoverMesh.visible = true;
        (hoverMesh.material as THREE.MeshBasicMaterial).color.setHex(
          selectedToolRef.current === 'remove'
            ? 0xf43f5e
            : selectedToolRef.current === 'rotate'
              ? 0xfbbf24
              : 0x22d3ee
        );
      } else {
        hoverMesh.visible = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.button !== 0 || !cityRef.current.isPlayerOwned) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);

      const curRoom = cityRef.current.miniatureRoom;
      const tool = selectedToolRef.current;

      if (tool === 'remove' || tool === 'rotate') {
        const hits = raycaster.intersectObjects(piecesGroup.children, true);
        let pieceId: string | undefined;
        for (const h of hits) {
          if (typeof h.object.userData.miniPieceId === 'string') {
            pieceId = h.object.userData.miniPieceId;
            break;
          }
        }
        if (!pieceId && raycaster.ray.intersectPlane(groundPlane, hitPt)) {
          const gx = toCell(hitPt.x);
          const gz = toCell(hitPt.z);
          const atTile = curRoom.pieces.find(
            (p) => p.gridX === gx && p.gridZ === gz
          );
          if (atTile) pieceId = atTile.id;
        }
        if (!pieceId) return;

        const nextPieces =
          tool === 'remove'
            ? curRoom.pieces.filter((p) => p.id !== pieceId)
            : curRoom.pieces.map((p) =>
                p.id === pieceId
                  ? { ...p, rotQuarter: (p.rotQuarter + 1) % 4 }
                  : p
              );
        onUpdateRoomRef.current(cityRef.current.id, {
          ...curRoom,
          pieces: nextPieces,
        });
        return;
      }

      if (raycaster.ray.intersectPlane(groundPlane, hitPt)) {
        const gx = toCell(hitPt.x);
        const gz = toCell(hitPt.z);
        const existingIdx = curRoom.pieces.findIndex(
          (p) => p.gridX === gx && p.gridZ === gz
        );
        const nextPiece: MiniaturePlacedPiece = {
          id: `mp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          kind: selectedKindRef.current,
          gridX: gx,
          gridZ: gz,
          rotQuarter: rotQuarterRef.current,
        };
        const nextPieces =
          existingIdx >= 0
            ? curRoom.pieces.map((p, idx) => (idx === existingIdx ? nextPiece : p))
            : [...curRoom.pieces, nextPiece];
        onUpdateRoomRef.current(cityRef.current.id, {
          ...curRoom,
          pieces: nextPieces,
        });
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let animId = 0;
    let timerId = 0;
    let disposed = false;

    const glCtx = isSoftwareGl ? renderer.getContext() : null;
    const afterDraw = (cb: () => void) => {
      if (
        glCtx &&
        typeof WebGL2RenderingContext !== 'undefined' &&
        glCtx instanceof WebGL2RenderingContext
      ) {
        const sync = glCtx.fenceSync(glCtx.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          glCtx.flush();
          const poll = () => {
            if (disposed) {
              glCtx.deleteSync(sync);
              return;
            }
            const status = glCtx.clientWaitSync(sync, 0, 0);
            if (status === glCtx.TIMEOUT_EXPIRED) {
              timerId = window.setTimeout(poll, 16);
              return;
            }
            glCtx.deleteSync(sync);
            timerId = window.setTimeout(cb, 28);
          };
          timerId = window.setTimeout(poll, 16);
          return;
        }
      }
      timerId = window.setTimeout(cb, 40);
    };

    const tick = () => {
      if (disposed) return;
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(() => {
          if (!disposed) animId = requestAnimationFrame(tick);
        });
      } else {
        animId = requestAnimationFrame(tick);
      }
    };
    animId = requestAnimationFrame(tick);

    const onResize = () => {
      if (!host) return;
      const w = Math.max(host.clientWidth, 320);
      const h = Math.max(host.clientHeight, 260);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      if (timerId) window.clearTimeout(timerId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      disposeObjectTree(scene);
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      syncPiecesFnRef.current = null;
    };
  }, [city.id]);

  // Re-sync miniature room meshes whenever pieces or theme change
  useEffect(() => {
    syncPiecesFnRef.current?.();
  }, [city.miniatureRoom, city.accentHex]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/92 p-0 sm:p-4 font-sans text-slate-100"
    >
      <div className="mobile-sheet-surface animate-mobile-sheet flex h-[92dvh] sm:h-[94dvh] max-h-[94dvh] sm:max-h-[calc(100dvh-2rem)] w-full max-w-full sm:max-w-[min(72rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border-t sm:border border-cyan-500/50 bg-[#050a16] pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-2xl">
        <div className="flex sm:hidden justify-center bg-[#081022] pt-2 pb-1">
          <span className="h-1 w-11 rounded-full bg-slate-600/85" aria-hidden="true" />
        </div>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#081022] px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-300 shrink-0" />
              <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
                Dimensión Miniatura · {city.name}
              </h2>
              <span className="rounded border border-cyan-500/45 bg-cyan-950/75 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                {isReadOnlyTourist ? 'Visita Turística (Con Boleto)' : 'Tu Habitación Personalizable'}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {isReadOnlyTourist
                ? `Propietario: ${city.ownerName} · Arrastra para orbitar y admirar muros pequeños, soldados miniatura y recursos.`
                : 'Minijuego decorativo: adorna tu habitación con muros pequeños, soldados miniatura y recursos a escala. Arrastra para orbitar.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
            <span>Salir al Mapa</span>
          </button>
        </div>

        {/* Main Split Body: 3D Diorama + Controls */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* 3D Canvas Host */}
          <div className="relative min-h-[200px] sm:min-h-[280px] flex-1 bg-[#040812]">
            <div ref={hostRef} className="h-full w-full cursor-crosshair" />
            <div className="pointer-events-none absolute top-3 left-3 rounded-lg border border-slate-800 bg-[#050a16]/90 px-2.5 py-1.5 text-[10px] text-slate-300">
              {isReadOnlyTourist
                ? `Piezas en exhibición: ${city.miniatureRoom.pieces.length} · Solo inspección turística`
                : selectedTool === 'place'
                  ? 'Clic en una casilla para colocar miniatura · Arrastra para rotar cámara'
                  : selectedTool === 'rotate'
                    ? 'Clic sobre una miniatura para girarla 90°'
                    : 'Clic sobre una miniatura para quitarla'}
            </div>
          </div>

          {/* Right Sidebar: Customization & Tourism */}
          <div className="sci-scroll flex w-full shrink-0 flex-col gap-4 overflow-y-auto border-t border-slate-800 bg-[#070e1d] p-4 lg:w-[360px] lg:border-t-0 lg:border-l">
            {!isReadOnlyTourist ? (
              <>
                {/* Tools */}
                <section className="space-y-2">
                  <div className="text-xs font-bold text-cyan-200">
                    Herramientas de Decoración ({city.miniatureRoom.pieces.length} piezas)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSelectedTool('place')}
                      className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 font-semibold cursor-pointer ${
                        selectedTool === 'place'
                          ? 'border-cyan-400 bg-cyan-600 text-white'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      <Hammer className="h-3.5 w-3.5" />
                      <span>Colocar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedTool('rotate')}
                      className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 font-semibold cursor-pointer ${
                        selectedTool === 'rotate'
                          ? 'border-amber-400 bg-amber-600 text-slate-950'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      <span>Girar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedTool('remove')}
                      className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 font-semibold cursor-pointer ${
                        selectedTool === 'remove'
                          ? 'border-rose-400 bg-rose-600 text-white'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      <Eraser className="h-3.5 w-3.5" />
                      <span>Quitar</span>
                    </button>
                  </div>

                  {selectedTool === 'place' && (
                    <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#050a14] px-2.5 py-1.5 text-[11px]">
                      <span className="text-slate-400">Orientación inicial:</span>
                      <button
                        type="button"
                        onClick={() => setRotQuarter((q) => (q + 1) % 4)}
                        className="flex items-center gap-1 rounded border border-cyan-500/50 bg-cyan-950/75 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
                      >
                        <RotateCw className="h-3 w-3" />
                        <span>{rotQuarter * 90}°</span>
                      </button>
                    </div>
                  )}
                </section>

                {/* Miniature Item Palette */}
                <section className="space-y-2 border-t border-slate-800 pt-3">
                  <div className="text-xs font-bold text-amber-300">
                    Piezas Miniatura (Solo Personalización)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    {MINIATURE_ITEM_CATALOG.map((item) => {
                      const active = selectedKind === item.kind;
                      return (
                        <button
                          key={item.kind}
                          type="button"
                          onClick={() => {
                            setSelectedKind(item.kind);
                            setSelectedTool('place');
                          }}
                          title={item.description}
                          className={`rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                            active && selectedTool === 'place'
                              ? 'border-cyan-400 bg-cyan-950/80 text-white'
                              : 'border-slate-800 bg-[#050a14] text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div
                            className="font-semibold truncate"
                            style={{ color: item.accentCss }}
                          >
                            {item.label}
                          </div>
                          <div className="mt-0.5 text-[9px] text-slate-400 uppercase">
                            {item.category}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Room Atmosphere & Presets */}
                <section className="space-y-2 border-t border-slate-800 pt-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                    <Palette className="h-3.5 w-3.5 text-violet-300" />
                    <span>Ambiente y Diseños Rápidos</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                    {MINIATURE_ROOM_THEMES.map((th) => (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() =>
                          onUpdateRoom(city.id, {
                            ...city.miniatureRoom,
                            theme: th.id as MiniatureRoomTheme,
                          })
                        }
                        className={`rounded-lg border px-2 py-1.5 font-semibold cursor-pointer ${
                          city.miniatureRoom.theme === th.id
                            ? 'border-violet-400 bg-violet-950/80 text-white'
                            : 'border-slate-800 bg-[#050a14] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {th.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateRoom(
                          city.id,
                          createPresetMiniatureRoom(
                            'ciudadela-mini',
                            city.miniatureRoom.theme
                          )
                        )
                      }
                      className="flex-1 rounded-lg border border-cyan-500/50 bg-cyan-950/60 px-2.5 py-1.5 font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                    >
                      Ciudadela Mini
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateRoom(
                          city.id,
                          createPresetMiniatureRoom(
                            'jardin-recursos',
                            city.miniatureRoom.theme
                          )
                        )
                      }
                      className="flex-1 rounded-lg border border-emerald-500/50 bg-emerald-950/60 px-2.5 py-1.5 font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer"
                    >
                      Jardín Recursos
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateRoom(
                          city.id,
                          createPresetMiniatureRoom(
                            'limpiar',
                            city.miniatureRoom.theme
                          )
                        )
                      }
                      className="flex items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-950/60 px-2.5 py-1.5 font-semibold text-rose-200 hover:bg-rose-900 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Vaciar</span>
                    </button>
                  </div>
                </section>

                {/* Tourism & Banco Paz Diploma Panel */}
                <section className="space-y-2.5 border-t border-slate-800 pt-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <Ticket className="h-3.5 w-3.5" />
                      <span>Turismo y Boletos</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                      Dones: {donesBalance.toLocaleString('es-ES')}
                    </span>
                  </div>

                  {!isDiplomaOwnedForCity ? (
                    <div className="rounded-xl border border-amber-500/45 bg-[#140e06] p-3 text-[11px]">
                      <div className="flex items-center gap-1.5 font-bold text-amber-200">
                        <Award className="h-4 w-4 text-amber-400 shrink-0" />
                        <span>Requiere Diploma de Banco Paz</span>
                      </div>
                      <p className="mt-1 text-slate-300 leading-relaxed">
                        Como las ciudades flotantes son muy raras, puedes cobrar boleto de entrada turística si adquieres el diploma en <strong className="text-amber-300">Banco Paz</strong> por <strong className="text-white">{BANCO_PAZ_DIPLOMA_DONES_COST} Dones</strong>.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenBancoPazForDiploma();
                        }}
                        className="mt-2.5 w-full rounded-lg border border-amber-400/80 bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
                      >
                        Ir a Banco Paz (Comprar Diploma · 100 Dones)
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5 rounded-xl border border-emerald-500/45 bg-[#061813] p-3 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 font-bold text-emerald-300">
                          <Award className="h-3.5 w-3.5" />
                          <span>Diploma Banco Paz Activo</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleTourism(city.id, !city.tourismOpen)}
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                            city.tourismOpen
                              ? 'border-emerald-400 bg-emerald-600 text-white'
                              : 'border-slate-600 bg-slate-800 text-slate-300'
                          }`}
                        >
                          {city.tourismOpen ? 'Abierto al Público' : 'Cerrado'}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-300">Precio Boleto:</span>
                        <div className="flex items-center gap-1 font-mono tabular-nums">
                          <input
                            type="range"
                            min={FLOATING_CITY_MIN_TICKET_AUQ}
                            max={FLOATING_CITY_MAX_TICKET_AUQ}
                            step={25}
                            value={city.ticketPriceAuQ}
                            onChange={(e) =>
                              onChangeTicketPrice(city.id, Number(e.target.value))
                            }
                            className="w-24 accent-amber-400"
                          />
                          <strong className="text-amber-300">
                            {city.ticketPriceAuQ} Au-Q
                          </strong>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 font-mono text-[10px] tabular-nums text-slate-300">
                        <div className="rounded border border-slate-800 bg-[#040a12] px-2 py-1">
                          <Users className="mr-1 inline h-3 w-3 text-cyan-300" />
                          Boletos: <strong className="text-white">{city.ticketsSold}</strong>
                        </div>
                        <div className="rounded border border-slate-800 bg-[#040a12] px-2 py-1">
                          <Coins className="mr-1 inline h-3 w-3 text-amber-300" />
                          Ingresos: <strong className="text-amber-300">{city.tourismRevenueAuQ}</strong>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              </>
            ) : (
              /* Read-Only Tourist Visit Sidebar */
              <section className="space-y-3 text-[11px]">
                <div className="rounded-xl border border-amber-500/50 bg-[#120d06] p-3">
                  <div className="flex items-center gap-2 font-display text-xs font-bold text-amber-300">
                    <Ticket className="h-4 w-4 shrink-0" />
                    <span>Boleto Turístico Verificado</span>
                  </div>
                  <p className="mt-1.5 text-slate-300 leading-relaxed">
                    Estás visitando la dimensión interior de <strong className="text-white">{city.name}</strong>, propiedad de <strong style={{ color: city.accentCss }}>{city.ownerName}</strong>.
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[10px] tabular-nums">
                    <div className="rounded border border-slate-800 bg-[#050a14] px-2 py-1.5">
                      Miniaturas: <strong className="text-cyan-300">{city.miniatureRoom.pieces.length}</strong>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#050a14] px-2 py-1.5">
                      Entrada: <strong className="text-amber-300">{city.ticketPriceAuQ} Au-Q</strong>
                    </div>
                  </div>
                </div>

                {onTipHost && (
                  <button
                    type="button"
                    disabled={tipped}
                    onClick={() => {
                      setTipped(true);
                      onTipHost(city.id);
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-400/75 bg-emerald-900/80 px-3 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Flame className="h-3.5 w-3.5 text-amber-300" />
                    <span>
                      {tipped ? 'Propina enviada (+25 Au-Q)' : 'Dejar Propina Turística (25 Au-Q)'}
                    </span>
                  </button>
                )}

                <div className="rounded-xl border border-slate-800 bg-[#050a14] p-3 text-slate-400">
                  Recuerda: las ciudades flotantes tienen un límite estricto de 1 por propietario (junto a 1 reino en tierra) y solo cobran entrada si tienen el Diploma de Banco Paz.
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
