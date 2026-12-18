import { useCallback, useEffect, useRef, useState } from 'react';
import { createLogEntry, LogEntry, LogLevel } from '../types/lab';
import {
  drawLabRoomBackdrop,
  syncCanvasResolution,
} from '../utils/canvasBackdrop';
import { PhysicsLogPanel } from './PhysicsLogPanel';

interface ThermodynamicsRoomProps {
  isActive: boolean;
  isPaused: boolean;
  resetSignal: number;
}

interface Molecule {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  m: number;
}

const TH_W = 6.0;
const TH_H = 4.5;
const PISTON_MASS = 18.0;

export function ThermodynamicsRoom({
  isActive,
  isPaused,
  resetSignal,
}: ThermodynamicsRoomProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [targetTemp, setTargetTemp] = useState<number>(300);
  const [externalPressure, setExternalPressure] = useState<number>(1.0);
  const [isIsothermal, setIsIsothermal] = useState<boolean>(true);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [telemetry, setTelemetry] = useState({
    pressure: '101.3',
    volume: '18.00',
    temp: '300.0',
    vrms: '0',
  });

  const pistonRef = useRef({ y: 1.5, vy: 0, dragging: false });
  const moleculesRef = useRef<Molecule[]>([]);
  const pressureAccumRef = useRef({
    wallImpulse: 0,
    measuredKpa: 101.3,
    timer: 0,
  });
  const paramsRef = useRef({
    targetTemp,
    externalPressure,
    isIsothermal,
    isPaused,
  });

  useEffect(() => {
    paramsRef.current = { targetTemp, externalPressure, isIsothermal, isPaused };
  }, [targetTemp, externalPressure, isIsothermal, isPaused]);

  const appendLog = useCallback((msg: string, level: LogLevel = 'info') => {
    setLogs((prev) => [...prev.slice(-40), createLogEntry(msg, level)]);
  }, []);

  const spawnMolecules = useCallback((count: number, tempVal: number) => {
    const speedScale = Math.sqrt(tempVal / 300) * 3.4;
    const pY = pistonRef.current.y;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speedScale * (0.6 + Math.random() * 0.8);
      moleculesRef.current.push({
        x: 0.2 + Math.random() * (TH_W - 0.4),
        y: pY + 0.2 + Math.random() * Math.max(0.4, TH_H - pY - 0.4),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 0.065,
        m: 0.08,
      });
    }
  }, []);

  const initRoom = useCallback(() => {
    pistonRef.current = { y: 1.5, vy: 0, dragging: false };
    moleculesRef.current = [];
    pressureAccumRef.current = { wallImpulse: 0, measuredKpa: 101.3, timer: 0 };
    spawnMolecules(75, 300);
    appendLog('Cámara termodinámica inicializada con 75 moléculas.', 'ok');
  }, [appendLog, spawnMolecules]);

  useEffect(() => {
    initRoom();
  }, [initRoom, resetSignal]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const padTop = rect.height * 0.05;
    const innerH = rect.height - padTop - rect.height * 0.075;
    const my = ((e.clientY - rect.top - padTop) / innerH) * TH_H;
    if (Math.abs(my - pistonRef.current.y) < 0.45) {
      pistonRef.current.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pistonRef.current.dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const padTop = rect.height * 0.05;
    const innerH = rect.height - padTop - rect.height * 0.075;
    const nextY = Math.max(
      0.35,
      Math.min(TH_H - 0.85, ((e.clientY - rect.top - padTop) / innerH) * TH_H)
    );
    pistonRef.current.vy = (nextY - pistonRef.current.y) * 28;
    pistonRef.current.y = nextY;
  };

  const handlePointerUp = () => {
    pistonRef.current.dragging = false;
  };

  useEffect(() => {
    if (!isActive) return;
    let rafId = 0;
    let lastTs = performance.now();
    let lastUiSync = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 1 / 30);
      lastTs = now;
      const cfg = paramsRef.current;
      const mols = moleculesRef.current;
      const pis = pistonRef.current;
      const pAcc = pressureAccumRef.current;

      if (!cfg.isPaused) {
        const subDt = dt / 4;
        for (let s = 0; s < 4; s++) {
          if (!pis.dragging) {
            pis.vy =
              (pis.vy + ((cfg.externalPressure * 135) / PISTON_MASS) * subDt) *
              0.96;
            pis.y += pis.vy * subDt;
            if (pis.y < 0.35) {
              pis.y = 0.35;
              pis.vy = Math.max(0, pis.vy);
            }
            if (pis.y > TH_H - 0.75) {
              pis.y = TH_H - 0.75;
              pis.vy = Math.min(0, pis.vy);
            }
          }

          for (const m of mols) {
            m.x += m.vx * subDt;
            m.y += m.vy * subDt;

            if (m.x - m.r < 0) {
              m.x = m.r;
              pAcc.wallImpulse += 2 * m.m * Math.abs(m.vx);
              m.vx = Math.abs(m.vx);
            } else if (m.x + m.r > TH_W) {
              m.x = TH_W - m.r;
              pAcc.wallImpulse += 2 * m.m * Math.abs(m.vx);
              m.vx = -Math.abs(m.vx);
            }

            if (m.y + m.r > TH_H) {
              m.y = TH_H - m.r;
              pAcc.wallImpulse += 2 * m.m * Math.abs(m.vy);
              m.vy = -Math.abs(m.vy);
              if (cfg.isIsothermal) {
                const curKe = 0.5 * m.m * (m.vx * m.vx + m.vy * m.vy);
                const targetKe =
                  0.5 * m.m * (cfg.targetTemp / 300) * 11.56;
                const blend = Math.sqrt(
                  (curKe * 0.4 + targetKe * 0.6) / Math.max(curKe, 1e-6)
                );
                m.vx *= blend;
                m.vy *= blend;
              }
            }

            if (m.y - m.r < pis.y) {
              m.y = pis.y + m.r;
              if (m.vy < pis.vy) {
                const vMol = m.vy;
                const vPis = pis.vy;
                const newVMol =
                  ((m.m - PISTON_MASS) * vMol + 2 * PISTON_MASS * vPis) /
                  (m.m + PISTON_MASS);
                const newVPis =
                  ((PISTON_MASS - m.m) * vPis + 2 * m.m * vMol) /
                  (m.m + PISTON_MASS);
                pAcc.wallImpulse += m.m * Math.abs(newVMol - vMol);
                m.vy = newVMol;
                if (!pis.dragging) pis.vy = newVPis;
              }
            }
          }

          for (let i = 0; i < mols.length; i++) {
            for (let j = i + 1; j < mols.length; j++) {
              const a = mols[i];
              const b = mols[j];
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const minD = a.r + b.r;
              const dist2 = dx * dx + dy * dy;
              if (dist2 < minD * minD && dist2 > 1e-8) {
                const dist = Math.sqrt(dist2);
                const nx = dx / dist;
                const ny = dy / dist;
                const ov = (minD - dist) * 0.5;
                a.x -= nx * ov;
                a.y -= ny * ov;
                b.x += nx * ov;
                b.y += ny * ov;
                const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
                if (vn < 0) {
                  a.vx += vn * nx;
                  a.vy += vn * ny;
                  b.vx -= vn * nx;
                  b.vy -= vn * ny;
                }
              }
            }
          }
        }

        pAcc.timer += dt;
        if (pAcc.timer >= 0.25) {
          const perim = 2 * TH_W + 2 * (TH_H - pis.y);
          pAcc.measuredKpa =
            pAcc.measuredKpa * 0.55 +
            ((pAcc.wallImpulse / (perim * pAcc.timer)) * 3.1) * 0.45;
          pAcc.wallImpulse = 0;
          pAcc.timer = 0;
        }
      }

      // Render frame
      const canvas = canvasRef.current;
      let sumV2 = 0;
      if (canvas && syncCanvasResolution(canvas)) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const W = canvas.width;
          const H = canvas.height;
          ctx.clearRect(0, 0, W, H);
          const room = drawLabRoomBackdrop(ctx, W, H, TH_W, TH_H);
          const sx = room.innerW / TH_W;
          const sy = room.innerH / TH_H;

          const pisPy = room.padTop + pis.y * sy;
          ctx.fillStyle = 'rgba(148, 163, 184, 0.32)';
          ctx.fillRect(
            room.padX + room.innerW * 0.46,
            room.padTop,
            room.innerW * 0.08,
            pisPy - room.padTop
          );

          const gradPis = ctx.createLinearGradient(0, pisPy - 14, 0, pisPy);
          gradPis.addColorStop(0, '#1e3a8a');
          gradPis.addColorStop(1, '#06b6d4');
          ctx.fillStyle = gradPis;
          ctx.fillRect(room.padX, pisPy - 14, room.innerW, 14);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(room.padX, pisPy - 14, room.innerW, 14);

          if (cfg.isIsothermal) {
            ctx.strokeStyle =
              cfg.targetTemp > 350
                ? 'rgba(244, 63, 94, 0.75)'
                : cfg.targetTemp < 220
                  ? 'rgba(6, 182, 212, 0.75)'
                  : 'rgba(245, 158, 11, 0.7)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(room.padX, room.floorY);
            ctx.lineTo(room.padX + room.innerW, room.floorY);
            ctx.stroke();
          }

          for (const m of mols) {
            const v2 = m.vx * m.vx + m.vy * m.vy;
            sumV2 += v2;
            const ratio = Math.min(1, Math.sqrt(v2) / 8.0);
            ctx.fillStyle = `rgb(${Math.round(40 + ratio * 215)},${Math.round(
              230 - ratio * 150
            )},${Math.round(255 - ratio * 210)})`;
            ctx.beginPath();
            ctx.arc(
              room.padX + m.x * sx,
              room.padTop + m.y * sy,
              Math.max(3.5, m.r * sx),
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
      }

      if (now - lastUiSync > 90) {
        lastUiSync = now;
        const avgV2 = mols.length ? sumV2 / mols.length : 0;
        setTelemetry({
          pressure: pAcc.measuredKpa.toFixed(1),
          volume: (TH_W * (TH_H - pis.y)).toFixed(2),
          temp: ((avgV2 / 11.56) * 300).toFixed(1),
          vrms: (Math.sqrt(avgV2) * 140).toFixed(0),
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.75fr_1fr]">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#080f1f] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
          <span>
            <strong className="text-cyan-400">Ley activa:</strong> PV = nRT ·
            Colisión elástica pistón-molécula · Arrastra el pistón azul
          </span>
          <span className="font-semibold text-slate-200">
            Régimen: {isIsothermal ? 'Isotérmico' : 'Adiabático (Q = 0)'}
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
            <div className="text-[11px] text-slate-400">Presión Interna (P)</div>
            <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
              {telemetry.pressure}{' '}
              <span className="text-xs text-slate-400">kPa</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">Volumen Cámara (V)</div>
            <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
              {telemetry.volume}{' '}
              <span className="text-xs text-slate-400">m³</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">Temperatura (T)</div>
            <div className="mt-0.5 text-sm font-semibold text-amber-400 tabular-nums">
              {telemetry.temp}{' '}
              <span className="text-xs text-amber-500/80">K</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">
              v<sub>rms</sub> Promedio
            </div>
            <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
              {telemetry.vrms}{' '}
              <span className="text-xs text-slate-400">m/s</span>
            </div>
          </div>
        </div>
      </div>

      <aside className="flex flex-col gap-3.5 rounded-xl border border-slate-800 bg-[#080f1f] p-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 font-mono text-xs font-semibold text-cyan-400">
          <span>Control Termodinámico</span>
          <span className="text-slate-400">PV = nRT</span>
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Temperatura Placa Basal</span>
              <span className="font-semibold text-cyan-400 tabular-nums">
                {targetTemp} K
              </span>
            </div>
            <input
              type="range"
              className="sci-range"
              min={80}
              max={900}
              step={10}
              value={targetTemp}
              onChange={(e) => setTargetTemp(Number(e.target.value))}
            />
          </label>

          <label className="flex flex-col gap-1.5 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Presión Externa Pistón</span>
              <span className="font-semibold text-cyan-400 tabular-nums">
                {externalPressure.toFixed(2)} atm
              </span>
            </div>
            <input
              type="range"
              className="sci-range"
              min={0.3}
              max={3.0}
              step={0.05}
              value={externalPressure}
              onChange={(e) => setExternalPressure(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !isIsothermal;
              setIsIsothermal(next);
              appendLog(
                next
                  ? 'Baño térmico activado (régimen isotérmico).'
                  : 'Cámara aislada (compresión adiabática).',
                'info'
              );
            }}
            className={`rounded-md border px-2.5 py-2 font-mono text-xs transition-colors cursor-pointer ${
              isIsothermal
                ? 'border-cyan-400 bg-violet-950/50 font-semibold text-white'
                : 'border-violet-500/40 bg-[#0d1933] text-violet-200 hover:border-cyan-400'
            }`}
          >
            {isIsothermal ? 'Baño Térmico: ON' : 'Adiabático (Q=0)'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (moleculesRef.current.length < 220) {
                spawnMolecules(25, targetTemp);
                appendLog(
                  `+25 moléculas inyectadas (total: ${moleculesRef.current.length}).`,
                  'info'
                );
              }
            }}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2.5 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            + 25 Moléculas
          </button>

          <button
            type="button"
            onClick={() => {
              if (moleculesRef.current.length > 25) {
                moleculesRef.current.splice(0, 25);
                appendLog(
                  `-25 moléculas extraídas (total: ${moleculesRef.current.length}).`,
                  'warn'
                );
              }
            }}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2.5 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            - 25 Moléculas
          </button>

          <button
            type="button"
            onClick={initRoom}
            className="rounded-md border border-rose-500/40 bg-[#1a0d18] px-2.5 py-2 font-mono text-xs text-rose-300 transition-colors hover:border-rose-400 hover:bg-rose-950/50 cursor-pointer"
          >
            Reiniciar Cámara
          </button>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#040814] p-3 font-mono">
          <div className="text-[11px] font-semibold text-slate-300">
            Prueba de Compresión Adiabática
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Cambia a modo adiabático y arrastra el pistón hacia abajo con el
            ratón: el trabajo mecánico W = -PΔV calentará las moléculas en
            tiempo real.
          </p>
        </div>

        <PhysicsLogPanel logs={logs} />
      </aside>
    </div>
  );
}
