import { useCallback, useEffect, useRef, useState } from 'react';
import { createLogEntry, LogEntry, LogLevel } from '../types/lab';
import {
  drawArrow,
  drawLabRoomBackdrop,
  syncCanvasResolution,
} from '../utils/canvasBackdrop';
import { PhysicsLogPanel } from './PhysicsLogPanel';

interface ElectromagnetismRoomProps {
  isActive: boolean;
  isPaused: boolean;
  showVectors: boolean;
  resetSignal: number;
}

interface ChargeParticle {
  q: number;
  m: number;
  r: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
}

const EM_W = 8.0;
const EM_H = 5.0;

export function ElectromagnetismRoom({
  isActive,
  isPaused,
  showVectors,
  resetSignal,
}: ElectromagnetismRoomProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [exVal, setExVal] = useState<number>(0);
  const [eyVal, setEyVal] = useState<number>(0);
  const [bzVal, setBzVal] = useState<number>(1.2);
  const [chargeCount, setChargeCount] = useState<number>(4);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [telemetry, setTelemetry] = useState({
    eMag: '0',
    bVal: '1.20',
    qNet: '0.0',
    ek: '0.0',
  });

  const chargesRef = useRef<ChargeParticle[]>([]);
  const paramsRef = useRef({ exVal, eyVal, bzVal, isPaused, showVectors });

  useEffect(() => {
    paramsRef.current = { exVal, eyVal, bzVal, isPaused, showVectors };
  }, [exVal, eyVal, bzVal, isPaused, showVectors]);

  const appendLog = useCallback((msg: string, level: LogLevel = 'info') => {
    setLogs((prev) => [...prev.slice(-40), createLogEntry(msg, level)]);
  }, []);

  const spawnCharge = useCallback(
    (
      qSign: 1 | -1,
      x: number | null = null,
      y: number | null = null,
      vx: number | null = null,
      vy: number | null = null
    ) => {
      if (chargesRef.current.length >= 24) {
        appendLog('Límite de 24 cargas alcanzado.', 'warn');
        return;
      }
      chargesRef.current.push({
        q: qSign * 2.0,
        m: 1.0,
        r: 0.16,
        x: x ?? 1.5 + Math.random() * 5.0,
        y: y ?? 1.0 + Math.random() * 3.0,
        vx: vx ?? (Math.random() - 0.5) * 3.0,
        vy: vy ?? (Math.random() - 0.5) * 3.0,
        trail: [],
      });
      setChargeCount(chargesRef.current.length);
    },
    [appendLog]
  );

  const initRoom = useCallback(() => {
    chargesRef.current = [];
    spawnCharge(1, 2.5, 2.5, 0, 2.6);
    spawnCharge(-1, 5.5, 2.5, 0, -2.6);
    spawnCharge(1, 4.0, 1.5, 2.2, 0);
    spawnCharge(-1, 4.0, 3.5, -2.2, 0);
    setChargeCount(4);
    appendLog('Cámara electromagnética inicializada (integrador Boris).', 'ok');
  }, [appendLog, spawnCharge]);

  useEffect(() => {
    initRoom();
  }, [initRoom, resetSignal]);

  const handleCyclotronMode = () => {
    setExVal(0);
    setEyVal(0);
    setBzVal(1.6);
    chargesRef.current = [];
    spawnCharge(1, 4.0, 1.4, 2.8, 0);
    spawnCharge(-1, 4.0, 3.6, -2.8, 0);
    setChargeCount(2);
    appendLog('Configuración de Ciclotrón activada (Bz = +1.60 T).', 'ok');
  };

  const handleClear = () => {
    chargesRef.current = [];
    setChargeCount(0);
    appendLog('Todas las cargas eliminadas.', 'warn');
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const padX = rect.width * 0.045;
    const padTop = rect.height * 0.05;
    const padBot = rect.height * 0.075;
    const mx = ((e.clientX - rect.left - padX) / (rect.width - padX * 2)) * EM_W;
    const myPhys =
      EM_H -
      ((e.clientY - rect.top - padTop) / (rect.height - padTop - padBot)) * EM_H;
    const sign: 1 | -1 = e.shiftKey ? -1 : 1;
    spawnCharge(
      sign,
      Math.max(0.3, Math.min(EM_W - 0.3, mx)),
      Math.max(0.3, Math.min(EM_H - 0.3, myPhys)),
      1.8,
      0.8
    );
    appendLog(
      `Inyectada carga ${sign > 0 ? '+q' : '-q'} en (${mx.toFixed(1)}m, ${myPhys.toFixed(1)}m).`,
      'info'
    );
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
      const charges = chargesRef.current;

      if (!cfg.isPaused) {
        const Ex = cfg.exVal * 0.015;
        const Ey = cfg.eyVal * 0.015;
        const Bz = cfg.bzVal;
        const subDt = dt / 6;

        for (let s = 0; s < 6; s++) {
          const fields = charges.map((c, i) => {
            let ex = Ex;
            let ey = Ey;
            for (let j = 0; j < charges.length; j++) {
              if (i === j) continue;
              const o = charges[j];
              const dx = c.x - o.x;
              const dy = c.y - o.y;
              const r2 = dx * dx + dy * dy + 0.08;
              const r = Math.sqrt(r2);
              const fMag = (1.8 * o.q) / r2;
              ex += fMag * (dx / r);
              ey += fMag * (dy / r);
            }
            return { ex, ey };
          });

          for (let i = 0; i < charges.length; i++) {
            const c = charges[i];
            const qm = c.q / c.m;
            const { ex, ey } = fields[i];
            const vmx = c.vx + qm * ex * (subDt * 0.5);
            const vmy = c.vy + qm * ey * (subDt * 0.5);
            const tz = qm * Bz * (subDt * 0.5);
            const sz = (2 * tz) / (1 + tz * tz);
            const vpx = vmx + vmy * tz;
            const vpy = vmy - vmx * tz;
            c.vx = vmx + vpy * sz + qm * ex * (subDt * 0.5);
            c.vy = vmy - vpx * sz + qm * ey * (subDt * 0.5);
            c.x += c.vx * subDt;
            c.y += c.vy * subDt;

            if (c.x - c.r < 0) {
              c.x = c.r;
              c.vx = Math.abs(c.vx);
            }
            if (c.x + c.r > EM_W) {
              c.x = EM_W - c.r;
              c.vx = -Math.abs(c.vx);
            }
            if (c.y - c.r < 0) {
              c.y = c.r;
              c.vy = Math.abs(c.vy);
            }
            if (c.y + c.r > EM_H) {
              c.y = EM_H - c.r;
              c.vy = -Math.abs(c.vy);
            }
          }
        }

        for (const c of charges) {
          c.trail.push({ x: c.x, y: c.y });
          if (c.trail.length > 36) c.trail.shift();
        }
      }

      // Render frame
      const canvas = canvasRef.current;
      let totalQ = 0;
      let totalEk = 0;

      if (canvas && syncCanvasResolution(canvas)) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const W = canvas.width;
          const H = canvas.height;
          ctx.clearRect(0, 0, W, H);
          const room = drawLabRoomBackdrop(ctx, W, H, EM_W, EM_H);
          const sx = room.innerW / EM_W;
          const sy = room.innerH / EM_H;

          if (Math.abs(cfg.bzVal) > 0.05) {
            ctx.fillStyle =
              cfg.bzVal > 0
                ? 'rgba(6, 182, 212, 0.25)'
                : 'rgba(168, 85, 247, 0.28)';
            ctx.font = `${Math.max(12, W * 0.018)}px "JetBrains Mono", monospace`;
            ctx.textAlign = 'center';
            const sym = cfg.bzVal > 0 ? '⊙' : '⊗';
            for (let gx = 1; gx < EM_W; gx += 1.5) {
              for (let gy = 1; gy < EM_H; gy += 1.5) {
                ctx.fillText(
                  sym,
                  room.padX + gx * sx,
                  room.padTop + (EM_H - gy) * sy
                );
              }
            }
          }

          if (Math.hypot(cfg.exVal, cfg.eyVal) > 5) {
            drawArrow(
              ctx,
              room.padX + 45,
              room.padTop + 45,
              room.padX + 45 + cfg.exVal * 0.14,
              room.padTop + 45 - cfg.eyVal * 0.14,
              '#f59e0b'
            );
          }

          for (const c of charges) {
            const isPos = c.q > 0;
            const color = isPos ? '#f43f5e' : '#06b6d4';
            if (c.trail.length > 1) {
              ctx.strokeStyle = isPos
                ? 'rgba(244, 63, 94, 0.45)'
                : 'rgba(6, 182, 212, 0.45)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              c.trail.forEach((pt, idx) => {
                const px = room.padX + pt.x * sx;
                const py = room.padTop + (EM_H - pt.y) * sy;
                if (idx === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              });
              ctx.stroke();
            }

            const px = room.padX + c.x * sx;
            const py = room.padTop + (EM_H - c.y) * sy;
            const pr = c.r * sx;

            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.fillStyle = '#ffffff';
            ctx.font = `bold ${Math.max(11, pr * 0.9)}px "JetBrains Mono", monospace`;
            ctx.textAlign = 'center';
            ctx.fillText(isPos ? '+' : '−', px, py + 4);

            if (cfg.showVectors) {
              drawArrow(
                ctx,
                px,
                py,
                px + c.vx * 14,
                py - c.vy * 14,
                '#10b981'
              );
            }

            totalQ += c.q;
            totalEk += 0.5 * c.m * (c.vx * c.vx + c.vy * c.vy);
          }
        }
      }

      if (now - lastUiSync > 90) {
        lastUiSync = now;
        setTelemetry({
          eMag: Math.hypot(cfg.exVal, cfg.eyVal).toFixed(0),
          bVal: cfg.bzVal.toFixed(2),
          qNet: totalQ.toFixed(1),
          ek: totalEk.toFixed(1),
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
            <strong className="text-cyan-400">Ley activa:</strong> F = q(E + v ×
            B) · Coulomb k·q₁q₂/r² · Clic (+q) / Shift+Clic (-q)
          </span>
          <span className="font-semibold text-slate-200 tabular-nums">
            Cargas: {chargeCount}
          </span>
        </div>

        <div className="relative aspect-[16/10] min-h-[340px] w-full overflow-hidden rounded-lg border border-slate-800 bg-[#030712]">
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            className="block h-full w-full cursor-crosshair touch-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">Campo Eléctrico |E|</div>
            <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
              {telemetry.eMag}{' '}
              <span className="text-xs text-slate-400">N/C</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">
              Campo Magnético B<sub>z</sub>
            </div>
            <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
              {telemetry.bVal} <span className="text-xs text-slate-400">T</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">Carga Neta (Σq)</div>
            <div className="mt-0.5 text-sm font-semibold text-cyan-400 tabular-nums">
              {telemetry.qNet}{' '}
              <span className="text-xs text-cyan-500/80">μC</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">Energía Cinética</div>
            <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
              {telemetry.ek} <span className="text-xs text-slate-400">mJ</span>
            </div>
          </div>
        </div>
      </div>

      <aside className="flex flex-col gap-3.5 rounded-xl border border-slate-800 bg-[#080f1f] p-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 font-mono text-xs font-semibold text-cyan-400">
          <span>Campos de la Cámara</span>
          <span className="text-slate-400">Maxwell</span>
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>
                Campo Eléctrico E<sub>x</sub>
              </span>
              <span className="font-semibold text-cyan-400 tabular-nums">
                {exVal} N/C
              </span>
            </div>
            <input
              type="range"
              className="sci-range"
              min={-300}
              max={300}
              step={10}
              value={exVal}
              onChange={(e) => setExVal(Number(e.target.value))}
            />
          </label>

          <label className="flex flex-col gap-1.5 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>
                Campo Eléctrico E<sub>y</sub>
              </span>
              <span className="font-semibold text-cyan-400 tabular-nums">
                {eyVal} N/C
              </span>
            </div>
            <input
              type="range"
              className="sci-range"
              min={-300}
              max={300}
              step={10}
              value={eyVal}
              onChange={(e) => setEyVal(Number(e.target.value))}
            />
          </label>

          <label className="flex flex-col gap-1.5 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>
                Campo Magnético B<sub>z</sub>
              </span>
              <span className="font-semibold text-cyan-400 tabular-nums">
                {bzVal >= 0 ? '+' : ''}
                {bzVal.toFixed(2)} T
              </span>
            </div>
            <input
              type="range"
              className="sci-range"
              min={-3.0}
              max={3.0}
              step={0.1}
              value={bzVal}
              onChange={(e) => setBzVal(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="flex items-center justify-between border-b border-slate-800 pb-2 font-mono text-xs font-semibold text-cyan-400">
          <span>Inyectar Partículas Cargadas</span>
          <span className="text-slate-400">q</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              spawnCharge(1);
              appendLog('Inyectada carga positiva (+q).', 'info');
            }}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2.5 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            + Carga Positiva (+q)
          </button>
          <button
            type="button"
            onClick={() => {
              spawnCharge(-1);
              appendLog('Inyectada carga negativa (-q).', 'info');
            }}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2.5 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            - Carga Negativa (-q)
          </button>
          <button
            type="button"
            onClick={handleCyclotronMode}
            className="rounded-md border border-violet-500/40 bg-[#0d1933] px-2.5 py-2 font-mono text-xs text-violet-200 transition-colors hover:border-cyan-400 cursor-pointer"
          >
            Modo Ciclotrón
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-md border border-rose-500/40 bg-[#1a0d18] px-2.5 py-2 font-mono text-xs text-rose-300 transition-colors hover:border-rose-400 hover:bg-rose-950/50 cursor-pointer"
          >
            Vaciar Cargas
          </button>
        </div>

        <PhysicsLogPanel logs={logs} />
      </aside>
    </div>
  );
}
