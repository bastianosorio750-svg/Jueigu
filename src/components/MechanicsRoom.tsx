import { useCallback, useEffect, useRef, useState } from 'react';
import { createLogEntry, LogEntry, LogLevel } from '../types/lab';
import { playLabTone } from '../utils/audio';
import {
  drawArrow,
  drawLabRoomBackdrop,
  syncCanvasResolution,
} from '../utils/canvasBackdrop';
import { PhysicsLogPanel } from './PhysicsLogPanel';

interface MechanicsRoomProps {
  isActive: boolean;
  isPaused: boolean;
  showVectors: boolean;
  audioEnabled: boolean;
  resetSignal: number;
}

type MaterialKey = 'madera' | 'caucho' | 'acero' | 'plomo';

interface MaterialDef {
  name: string;
  density: number;
  e: number;
  r: number;
  color: string;
}

const MATERIALS: Record<MaterialKey, MaterialDef> = {
  madera: { name: 'Madera', density: 650, e: 0.65, r: 0.24, color: '#d97706' },
  caucho: { name: 'Caucho', density: 1100, e: 0.92, r: 0.22, color: '#06b6d4' },
  acero: { name: 'Acero', density: 7850, e: 0.85, r: 0.22, color: '#94a3b8' },
  plomo: { name: 'Plomo', density: 11340, e: 0.25, r: 0.26, color: '#a855f7' },
};

interface RigidBody {
  id: string;
  matKey: MaterialKey;
  name: string;
  density: number;
  r: number;
  vol: number;
  m: number;
  e: number;
  color: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const MECH_W = 8.0;
const MECH_H = 5.0;
const WATER_SURFACE_Y = 1.35;
const SPRING_ANCHOR = { x: 4.0, y: 0.0, L0: 1.9 };

function makeBody(
  matKey: MaterialKey,
  x: number,
  y: number,
  vx = 0,
  vy = 0
): RigidBody {
  const mat = MATERIALS[matKey];
  const vol = (4 / 3) * Math.PI * Math.pow(mat.r, 3);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    matKey,
    name: mat.name,
    density: mat.density,
    r: mat.r,
    vol,
    m: mat.density * vol,
    e: mat.e,
    color: mat.color,
    x,
    y,
    vx,
    vy,
  };
}

export function MechanicsRoom({
  isActive,
  isPaused,
  showVectors,
  audioEnabled,
  resetSignal,
}: MechanicsRoomProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Simulation parameters
  const [gravity, setGravity] = useState<number>(9.81);
  const [fluidRho, setFluidRho] = useState<number>(1.225);
  const [restitution, setRestitution] = useState<number>(1.0);
  const [friction, setFriction] = useState<number>(0.18);
  const [springK, setSpringK] = useState<number>(1200);
  const [springAttachedId, setSpringAttachedId] = useState<string | null>(null);
  const [objCount, setObjCount] = useState<number>(5);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [telemetry, setTelemetry] = useState({
    ek: '0.0',
    ep: '0.0',
    et: '0.0',
    mom: '0.0',
  });

  // Mutable physics state refs
  const bodiesRef = useRef<RigidBody[]>([]);
  const grabbedIdRef = useRef<string | null>(null);
  const grabTargetRef = useRef({ x: 0, y: 0, prevX: 0, prevY: 0, vx: 0, vy: 0 });
  const paramsRef = useRef({
    gravity,
    fluidRho,
    restitution,
    friction,
    springK,
    springAttachedId,
    isPaused,
    showVectors,
    audioEnabled,
  });

  useEffect(() => {
    paramsRef.current = {
      gravity,
      fluidRho,
      restitution,
      friction,
      springK,
      springAttachedId,
      isPaused,
      showVectors,
      audioEnabled,
    };
  }, [
    gravity,
    fluidRho,
    restitution,
    friction,
    springK,
    springAttachedId,
    isPaused,
    showVectors,
    audioEnabled,
  ]);

  const appendLog = useCallback((msg: string, level: LogLevel = 'info') => {
    setLogs((prev) => [...prev.slice(-40), createLogEntry(msg, level)]);
  }, []);

  const initRoom = useCallback(() => {
    const initialBodies = [
      makeBody('acero', 2.0, 1.4, 2.2, 0),
      makeBody('caucho', 4.2, 1.0, -1.6, 0),
      makeBody('madera', 5.8, 2.1, -0.8, 0),
      makeBody('plomo', 3.1, 3.8, 1.4, 0),
      makeBody('caucho', 6.4, 3.0, -2.0, -1.2),
    ];
    bodiesRef.current = initialBodies;
    grabbedIdRef.current = null;
    setSpringAttachedId(null);
    setObjCount(initialBodies.length);
    appendLog('Cámara de Mecánica inicializada (8.0 m × 5.0 m).', 'ok');
  }, [appendLog]);

  useEffect(() => {
    initRoom();
  }, [initRoom, resetSignal]);

  const handleSpawn = (matKey: MaterialKey) => {
    if (bodiesRef.current.length >= 18) {
      appendLog('Límite de 18 cuerpos alcanzado.', 'warn');
      return;
    }
    const b = makeBody(
      matKey,
      1.5 + Math.random() * 5,
      0.8 + Math.random(),
      (Math.random() - 0.5) * 3,
      0
    );
    bodiesRef.current.push(b);
    setObjCount(bodiesRef.current.length);
    appendLog(`Cuerpo creado: ${b.name} (m = ${b.m.toFixed(1)} kg).`, 'info');
  };

  const handleToggleSpring = () => {
    if (springAttachedId) {
      setSpringAttachedId(null);
      appendLog('Resorte de techo desacoplado.', 'info');
    } else if (bodiesRef.current.length > 0) {
      const target = bodiesRef.current[0];
      setSpringAttachedId(target.id);
      appendLog(`Resorte Hooke acoplado a ${target.name}.`, 'ok');
    }
  };

  const handleClear = () => {
    bodiesRef.current = [];
    grabbedIdRef.current = null;
    setSpringAttachedId(null);
    setObjCount(0);
    appendLog('Habitación vaciada.', 'warn');
  };

  const pointerToMeters = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 4, y: 2.5 };
    const rect = canvas.getBoundingClientRect();
    const padX = rect.width * 0.045;
    const padTop = rect.height * 0.05;
    const padBot = rect.height * 0.075;
    const mx = ((clientX - rect.left - padX) / (rect.width - padX * 2)) * MECH_W;
    const my =
      ((clientY - rect.top - padTop) / (rect.height - padTop - padBot)) * MECH_H;
    return {
      x: Math.max(0.25, Math.min(MECH_W - 0.25, mx)),
      y: Math.max(0.25, Math.min(MECH_H - 0.25, my)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = pointerToMeters(e.clientX, e.clientY);
    for (let i = bodiesRef.current.length - 1; i >= 0; i--) {
      const b = bodiesRef.current[i];
      if (Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 0.14) {
        grabbedIdRef.current = b.id;
        grabTargetRef.current = {
          x: p.x,
          y: p.y,
          prevX: p.x,
          prevY: p.y,
          vx: 0,
          vy: 0,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
        break;
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!grabbedIdRef.current) return;
    const p = pointerToMeters(e.clientX, e.clientY);
    grabTargetRef.current.x = p.x;
    grabTargetRef.current.y = p.y;
  };

  const handlePointerUp = () => {
    if (!grabbedIdRef.current) return;
    const b = bodiesRef.current.find((item) => item.id === grabbedIdRef.current);
    if (b) {
      b.vx = Math.max(-14, Math.min(14, grabTargetRef.current.vx));
      b.vy = Math.max(-14, Math.min(14, grabTargetRef.current.vy));
    }
    grabbedIdRef.current = null;
  };

  // Main physics + render loop
  useEffect(() => {
    if (!isActive) return;
    let rafId = 0;
    let lastTs = performance.now();
    let lastUiSync = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 1 / 30);
      lastTs = now;
      const cfg = paramsRef.current;
      const bodies = bodiesRef.current;

      if (!cfg.isPaused) {
        const g = cfg.gravity;
        const fluidRho = cfg.fluidRho;
        const isLiquid = fluidRho > 50;
        const restMult = cfg.restitution;
        const mu = cfg.friction;
        const kSpring = cfg.springK;

        if (grabbedIdRef.current) {
          grabTargetRef.current.vx =
            (grabTargetRef.current.x - grabTargetRef.current.prevX) /
            Math.max(dt, 0.004);
          grabTargetRef.current.vy =
            (grabTargetRef.current.y - grabTargetRef.current.prevY) /
            Math.max(dt, 0.004);
          grabTargetRef.current.prevX = grabTargetRef.current.x;
          grabTargetRef.current.prevY = grabTargetRef.current.y;
        }

        const SUBSTEPS = 8;
        const subDt = dt / SUBSTEPS;

        for (let s = 0; s < SUBSTEPS; s++) {
          for (const b of bodies) {
            if (b.id === grabbedIdRef.current) {
              b.x = grabTargetRef.current.x;
              b.y = grabTargetRef.current.y;
              b.vx = 0;
              b.vy = 0;
              continue;
            }
            let fx = 0;
            let fy = b.m * g;

            if (fluidRho > 0) {
              const subFrac = isLiquid
                ? Math.max(
                    0,
                    Math.min(1, (b.y + b.r - WATER_SURFACE_Y) / (2 * b.r))
                  )
                : 1.0;
              if (subFrac > 0) {
                fy -= fluidRho * (b.vol * subFrac) * g;
                const area = Math.PI * b.r * b.r * subFrac;
                const speed = Math.hypot(b.vx, b.vy);
                const dragCoef =
                  0.5 * fluidRho * 0.47 * area * speed +
                  (isLiquid ? 35 * b.r * subFrac : 0);
                fx -= dragCoef * b.vx;
                fy -= dragCoef * b.vy;
              }
            }

            if (b.id === cfg.springAttachedId) {
              const dx = b.x - SPRING_ANCHOR.x;
              const dy = b.y - SPRING_ANCHOR.y;
              const dist = Math.hypot(dx, dy) || 0.001;
              const ux = dx / dist;
              const uy = dy / dist;
              const fNet =
                -kSpring * (dist - SPRING_ANCHOR.L0) -
                6.0 * (b.vx * ux + b.vy * uy);
              fx += fNet * ux;
              fy += fNet * uy;
            }

            b.vx += (fx / b.m) * subDt;
            b.vy += (fy / b.m) * subDt;
            b.x += b.vx * subDt;
            b.y += b.vy * subDt;
          }

          // Pairwise collisions
          for (let i = 0; i < bodies.length; i++) {
            for (let j = i + 1; j < bodies.length; j++) {
              const a = bodies[i];
              const b = bodies[j];
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const dist = Math.hypot(dx, dy);
              const minDist = a.r + b.r;
              if (dist < minDist) {
                const nx = dist > 1e-6 ? dx / dist : 1;
                const ny = dist > 1e-6 ? dy / dist : 0;
                const overlap = minDist - dist;
                const invMa = a.id === grabbedIdRef.current ? 0 : 1 / a.m;
                const invMb = b.id === grabbedIdRef.current ? 0 : 1 / b.m;
                const invSum = invMa + invMb;
                if (invSum === 0) continue;

                a.x -= nx * overlap * (invMa / invSum);
                a.y -= ny * overlap * (invMa / invSum);
                b.x += nx * overlap * (invMb / invSum);
                b.y += ny * overlap * (invMb / invSum);

                const rvx = b.vx - a.vx;
                const rvy = b.vy - a.vy;
                const vn = rvx * nx + rvy * ny;
                if (vn < 0) {
                  let e = Math.min(a.e, b.e) * restMult;
                  if (Math.abs(vn) < 0.14 && g > 0) e = 0;
                  const jImp = (-(1 + e) * vn) / invSum;
                  a.vx -= jImp * nx * invMa;
                  a.vy -= jImp * ny * invMa;
                  b.vx += jImp * nx * invMb;
                  b.vy += jImp * ny * invMb;

                  const tx = -ny;
                  const ty = nx;
                  let jt = -(rvx * tx + rvy * ty) / invSum;
                  jt = Math.max(-mu * jImp, Math.min(mu * jImp, jt));
                  a.vx -= jt * tx * invMa;
                  a.vy -= jt * ty * invMa;
                  b.vx += jt * tx * invMb;
                  b.vy += jt * ty * invMb;

                  if (s === 0 && Math.abs(vn) > 1.3) {
                    playLabTone(
                      cfg.audioEnabled,
                      220 + Math.min(400, Math.abs(vn) * 45),
                      0.04,
                      'sine',
                      0.02
                    );
                  }
                }
              }
            }
          }

          // Room wall & floor collisions
          for (const b of bodies) {
            const eWall = b.e * restMult;
            if (b.x - b.r < 0) {
              b.x = b.r;
              if (b.vx < 0) b.vx = -b.vx * eWall;
            } else if (b.x + b.r > MECH_W) {
              b.x = MECH_W - b.r;
              if (b.vx > 0) b.vx = -b.vx * eWall;
            }
            if (b.y - b.r < 0) {
              b.y = b.r;
              if (b.vy < 0) b.vy = -b.vy * eWall;
            } else if (b.y + b.r > MECH_H) {
              b.y = MECH_H - b.r;
              if (b.vy > 0) {
                if (b.vy < 0.1 && g > 0.1) b.vy = 0;
                else {
                  if (s === 0 && b.vy > 1.2) {
                    playLabTone(cfg.audioEnabled, 160, 0.05, 'triangle', 0.02);
                  }
                  b.vy = -b.vy * eWall;
                }
              }
              if (mu > 0 && g > 0) {
                const decel = mu * g * subDt;
                if (Math.abs(b.vx) <= decel) b.vx = 0;
                else b.vx -= Math.sign(b.vx) * decel;
              }
            }
          }
        }
      }

      // Render frame
      const canvas = canvasRef.current;
      let totalEk = 0;
      let totalEp = 0;
      let totalPx = 0;
      let totalPy = 0;

      if (canvas && syncCanvasResolution(canvas)) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const W = canvas.width;
          const H = canvas.height;
          ctx.clearRect(0, 0, W, H);
          const room = drawLabRoomBackdrop(ctx, W, H, MECH_W, MECH_H);
          const sx = room.innerW / MECH_W;
          const sy = room.innerH / MECH_H;

          // Liquid tank fill
          if (cfg.fluidRho > 50) {
            const waterPy = room.padTop + WATER_SURFACE_Y * sy;
            ctx.fillStyle =
              cfg.fluidRho > 5000
                ? 'rgba(148, 163, 184, 0.24)'
                : 'rgba(6, 182, 212, 0.15)';
            ctx.fillRect(
              room.padX,
              waterPy,
              room.innerW,
              room.floorY - waterPy
            );
            ctx.strokeStyle =
              cfg.fluidRho > 5000
                ? 'rgba(226, 232, 240, 0.65)'
                : 'rgba(6, 182, 212, 0.65)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(room.padX, waterPy);
            ctx.lineTo(room.padX + room.innerW, waterPy);
            ctx.stroke();
          }

          // Hooke spring
          if (cfg.springAttachedId) {
            const target = bodies.find((b) => b.id === cfg.springAttachedId);
            if (target) {
              const ax = room.padX + SPRING_ANCHOR.x * sx;
              const ay = room.padTop + SPRING_ANCHOR.y * sy;
              const bx = room.padX + target.x * sx;
              const by = room.padTop + target.y * sy;
              const dx = bx - ax;
              const dy = by - ay;
              const len = Math.hypot(dx, dy) || 1;
              const nx = -dy / len;
              const ny = dx / len;
              ctx.strokeStyle = '#f59e0b';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              for (let i = 1; i < 12; i++) {
                const t = i / 12;
                const side = i % 2 === 0 ? 1 : -1;
                ctx.lineTo(
                  ax + dx * t + nx * side * 9,
                  ay + dy * t + ny * side * 9
                );
              }
              ctx.lineTo(bx, by);
              ctx.stroke();
            }
          }

          // Bodies
          for (const b of bodies) {
            const px = room.padX + b.x * sx;
            const py = room.padTop + b.y * sy;
            const pr = b.r * sx;
            const hAboveFloor = Math.max(0, MECH_H - b.r - b.y);

            ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(
              0.08,
              0.55 - hAboveFloor * 0.1
            )})`;
            ctx.beginPath();
            ctx.ellipse(
              px,
              room.floorY + 4,
              pr * (1 + hAboveFloor * 0.08),
              Math.max(3, pr * 0.24),
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();

            const grad = ctx.createRadialGradient(
              px - pr * 0.32,
              py - pr * 0.32,
              pr * 0.12,
              px,
              py,
              pr
            );
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.32, b.color);
            grad.addColorStop(1, '#091020');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle =
              b.id === grabbedIdRef.current
                ? '#ffffff'
                : 'rgba(255,255,255,0.28)';
            ctx.lineWidth = b.id === grabbedIdRef.current ? 2.5 : 1.2;
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = `bold ${Math.max(9, pr * 0.44)}px "JetBrains Mono", monospace`;
            ctx.textAlign = 'center';
            ctx.fillText(`${b.m.toFixed(0)}kg`, px, py + 4);

            if (cfg.showVectors) {
              drawArrow(ctx, px, py, px + b.vx * 18, py + b.vy * 18, '#10b981');
            }

            totalEk += 0.5 * b.m * (b.vx * b.vx + b.vy * b.vy);
            totalEp += b.m * cfg.gravity * hAboveFloor;
            if (b.id === cfg.springAttachedId) {
              const stretch =
                Math.hypot(b.x - SPRING_ANCHOR.x, b.y - SPRING_ANCHOR.y) -
                SPRING_ANCHOR.L0;
              totalEp += 0.5 * cfg.springK * stretch * stretch;
            }
            totalPx += b.m * b.vx;
            totalPy += b.m * b.vy;
          }
        }
      }

      if (now - lastUiSync > 90) {
        lastUiSync = now;
        setTelemetry({
          ek: totalEk.toFixed(1),
          ep: totalEp.toFixed(1),
          et: (totalEk + totalEp).toFixed(1),
          mom: Math.hypot(totalPx, totalPy).toFixed(1),
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.75fr_1fr]">
      {/* Viewport */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#080f1f] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
          <span>
            <strong className="text-cyan-400">Leyes activas:</strong> ΣF = m·a ·
            Impulso · Arrastre F<sub>d</sub> = ½ρC<sub>d</sub>Av² · Arquímedes F
            <sub>b</sub> = ρ<sub>f</sub>Vg
          </span>
          <span className="font-semibold text-slate-200 tabular-nums">
            Objetos: {objCount}
          </span>
        </div>

        <div className="relative aspect-[16/10] min-h-[340px] w-full overflow-hidden rounded-lg border border-slate-800 bg-[#030712]">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block h-full w-full cursor-crosshair touch-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">
              Energía Cinética (E<sub>k</sub>)
            </div>
            <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
              {telemetry.ek} <span className="text-xs text-slate-400">J</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">
              Energía Potencial (E<sub>p</sub> + E<sub>el</sub>)
            </div>
            <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
              {telemetry.ep} <span className="text-xs text-slate-400">J</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">
              Energía Mecánica (E<sub>T</sub>)
            </div>
            <div className="mt-0.5 text-sm font-semibold text-cyan-400 tabular-nums">
              {telemetry.et} <span className="text-xs text-cyan-500/80">J</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">Momento Lineal |Σp|</div>
            <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
              {telemetry.mom}{' '}
              <span className="text-xs text-slate-400">kg·m/s</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Sidebar */}
      <aside className="flex flex-col gap-3.5 rounded-xl border border-slate-800 bg-[#080f1f] p-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 font-mono text-xs font-semibold text-cyan-400">
          <span>Parámetros Físicos</span>
          <span className="text-slate-400">SI</span>
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 font-mono text-xs text-slate-300">
            <span className="text-slate-400">Entorno Gravitatorio (g)</span>
            <select
              value={gravity}
              onChange={(e) => setGravity(Number(e.target.value))}
              className="rounded-md border border-slate-700 bg-[#060e20] px-2.5 py-2 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none cursor-pointer"
            >
              <option value={9.81}>Tierra (g = 9.81 m/s²)</option>
              <option value={1.62}>Luna (g = 1.62 m/s²)</option>
              <option value={3.72}>Marte (g = 3.72 m/s²)</option>
              <option value={24.79}>Júpiter (g = 24.79 m/s²)</option>
              <option value={0}>Microgravedad Orbital (0.00 m/s²)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 font-mono text-xs text-slate-300">
            <span className="text-slate-400">
              Fluido en la Habitación (ρ<sub>f</sub>)
            </span>
            <select
              value={fluidRho}
              onChange={(e) => setFluidRho(Number(e.target.value))}
              className="rounded-md border border-slate-700 bg-[#060e20] px-2.5 py-2 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none cursor-pointer"
            >
              <option value={0}>Vacío Absoluto (ρ = 0 kg/m³)</option>
              <option value={1.225}>Aire Estándar (ρ = 1.225 kg/m³)</option>
              <option value={1000}>Tanque de Agua (ρ = 1000 kg/m³)</option>
              <option value={13534}>Mercurio Líquido (ρ = 13534 kg/m³)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Restitución Global (e)</span>
              <span className="font-semibold text-cyan-400 tabular-nums">
                {restitution.toFixed(2)}×
              </span>
            </div>
            <input
              type="range"
              className="sci-range"
              min={0.1}
              max={1.0}
              step={0.05}
              value={restitution}
              onChange={(e) => setRestitution(Number(e.target.value))}
            />
          </label>

          <label className="flex flex-col gap-1.5 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Fricción de Contacto (μ)</span>
              <span className="font-semibold text-cyan-400 tabular-nums">
                {friction.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              className="sci-range"
              min={0}
              max={0.8}
              step={0.02}
              value={friction}
              onChange={(e) => setFriction(Number(e.target.value))}
            />
          </label>

          <label className="flex flex-col gap-1.5 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Constante Resorte Hooke (k)</span>
              <span className="font-semibold text-cyan-400 tabular-nums">
                {springK} N/m
              </span>
            </div>
            <input
              type="range"
              className="sci-range"
              min={300}
              max={4000}
              step={100}
              value={springK}
              onChange={(e) => setSpringK(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="flex items-center justify-between border-b border-slate-800 pb-2 font-mono text-xs font-semibold text-cyan-400">
          <span>Añadir Cuerpos Reales</span>
          <span className="text-slate-400">Material</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleSpawn('madera')}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2.5 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            + Madera (650)
          </button>
          <button
            type="button"
            onClick={() => handleSpawn('caucho')}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2.5 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            + Caucho (e=0.92)
          </button>
          <button
            type="button"
            onClick={() => handleSpawn('acero')}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2.5 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            + Acero (7850)
          </button>
          <button
            type="button"
            onClick={() => handleSpawn('plomo')}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2.5 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            + Plomo (11340)
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleToggleSpring}
            className={`rounded-md border px-2.5 py-2 font-mono text-xs transition-colors cursor-pointer ${
              springAttachedId
                ? 'border-cyan-400 bg-violet-950/50 font-semibold text-white'
                : 'border-violet-500/40 bg-[#0d1933] text-violet-200 hover:border-cyan-400'
            }`}
          >
            Resorte Techo: {springAttachedId ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-md border border-rose-500/40 bg-[#1a0d18] px-2.5 py-2 font-mono text-xs text-rose-300 transition-colors hover:border-rose-400 hover:bg-rose-950/50 cursor-pointer"
          >
            Vaciar Habitación
          </button>
        </div>

        <PhysicsLogPanel logs={logs} />
      </aside>
    </div>
  );
}
