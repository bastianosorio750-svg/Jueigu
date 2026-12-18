import { useCallback, useEffect, useRef, useState } from 'react';
import { createLogEntry, LogEntry, LogLevel } from '../types/lab';
import { playLabTone } from '../utils/audio';
import { syncCanvasResolution } from '../utils/canvasBackdrop';
import { PhysicsLogPanel } from './PhysicsLogPanel';

interface QuantumRoomProps {
  isActive: boolean;
  audioEnabled: boolean;
  resetSignal: number;
}

interface QubitState {
  id: number;
  ar: number;
  ai: number;
  br: number;
  bi: number;
  entangledWith: number | null;
}

type QuantumGate = 'H' | 'X' | 'Z' | 'S' | 'ENTANGLE' | 'M';

function createInitialQubits(): QubitState[] {
  return Array.from({ length: 8 }, (_, id) => ({
    id,
    ar: 1,
    ai: 0,
    br: 0,
    bi: 0,
    entangledWith: null,
  }));
}

function getQubitProbs(q: QubitState) {
  return {
    p0: q.ar * q.ar + q.ai * q.ai,
    p1: q.br * q.br + q.bi * q.bi,
  };
}

export function QuantumRoom({
  isActive,
  audioEnabled,
  resetSignal,
}: QuantumRoomProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [qubits, setQubits] = useState<QubitState[]>(createInitialQubits);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const selectedQubitRef = useRef<QubitState>(qubits[0]);
  const blochRotRef = useRef({
    rotY: 0.6,
    rotX: 0.35,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    selectedQubitRef.current = qubits[selectedIdx];
  }, [qubits, selectedIdx]);

  const appendLog = useCallback((msg: string, level: LogLevel = 'info') => {
    setLogs((prev) => [...prev.slice(-40), createLogEntry(msg, level)]);
  }, []);

  const resetQuantum = useCallback(() => {
    setQubits(createInitialQubits());
    appendLog('Registro de 8 qubits calibrado a |0⟩.', 'ok');
  }, [appendLog]);

  useEffect(() => {
    resetQuantum();
  }, [resetQuantum, resetSignal]);

  const applyGate = (gate: QuantumGate) => {
    const inv = 1 / Math.SQRT2;
    setQubits((prev) => {
      const next = prev.map((item) => ({ ...item }));
      const q = next[selectedIdx];

      if (gate === 'H') {
        const nar = (q.ar + q.br) * inv;
        const nai = (q.ai + q.bi) * inv;
        const nbr = (q.ar - q.br) * inv;
        const nbi = (q.ai - q.bi) * inv;
        q.ar = nar;
        q.ai = nai;
        q.br = nbr;
        q.bi = nbi;
        appendLog(`Puerta Hadamard (H) aplicada a Q${selectedIdx}.`, 'info');
      } else if (gate === 'X') {
        [q.ar, q.br] = [q.br, q.ar];
        [q.ai, q.bi] = [q.bi, q.ai];
        appendLog(`Puerta Pauli-X (NOT) aplicada a Q${selectedIdx}.`, 'info');
      } else if (gate === 'Z') {
        q.br = -q.br;
        q.bi = -q.bi;
        appendLog(`Puerta Pauli-Z (Fase) aplicada a Q${selectedIdx}.`, 'info');
      } else if (gate === 'S') {
        const nbr = -q.bi;
        const nbi = q.br;
        q.br = nbr;
        q.bi = nbi;
        appendLog(`Puerta S (π/2) aplicada a Q${selectedIdx}.`, 'info');
      } else if (gate === 'ENTANGLE') {
        const partnerIdx = selectedIdx % 2 === 0 ? selectedIdx + 1 : selectedIdx - 1;
        const p = next[partnerIdx];
        q.ar = inv;
        q.ai = 0;
        q.br = inv;
        q.bi = 0;
        p.ar = inv;
        p.ai = 0;
        p.br = inv;
        p.bi = 0;
        q.entangledWith = partnerIdx;
        p.entangledWith = selectedIdx;
        appendLog(
          `Entrelazamiento Bell creado: Q${selectedIdx} ∞ Q${partnerIdx}.`,
          'ok'
        );
      } else if (gate === 'M') {
        const { p0 } = getQubitProbs(q);
        const res = Math.random() < p0 ? 0 : 1;
        const collapseKet = (target: QubitState) => {
          target.ar = res === 0 ? 1 : 0;
          target.ai = 0;
          target.br = res === 1 ? 1 : 0;
          target.bi = 0;
        };
        collapseKet(q);
        if (q.entangledWith !== null) {
          const partner = next[q.entangledWith];
          collapseKet(partner);
          partner.entangledWith = null;
          q.entangledWith = null;
        }
        appendLog(`Medición Q${selectedIdx} colapsada a |${res}⟩.`, 'warn');
      }
      return next;
    });

    playLabTone(audioEnabled, 620, 0.06, 'sine', 0.03);
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const rot = blochRotRef.current;
      if (!rot.dragging) return;
      rot.rotY += (e.clientX - rot.lastX) * 0.01;
      rot.rotX += (e.clientY - rot.lastY) * 0.01;
      rot.lastX = e.clientX;
      rot.lastY = e.clientY;
    };
    const handlePointerUp = () => {
      blochRotRef.current.dragging = false;
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  useEffect(() => {
    if (!isActive) return;
    let rafId = 0;

    const renderBloch = () => {
      const canvas = canvasRef.current;
      if (canvas && syncCanvasResolution(canvas)) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const W = canvas.width;
          const H = canvas.height;
          const cx = W / 2;
          const cy = H / 2;
          const rad = Math.min(W, H) * 0.34;
          ctx.clearRect(0, 0, W, H);

          const rot = blochRotRef.current;
          if (!rot.dragging) rot.rotY += 0.004;

          const proj = (x: number, y: number, z: number) => {
            const cy1 = Math.cos(rot.rotY);
            const sy1 = Math.sin(rot.rotY);
            const x1 = x * cy1 - z * sy1;
            const z1 = x * sy1 + z * cy1;
            const cx1 = Math.cos(rot.rotX);
            const sx1 = Math.sin(rot.rotX);
            const y2 = y * cx1 - z1 * sx1;
            const z2 = y * sx1 + z1 * cx1;
            const p = 3.2 / (3.2 - z2);
            return { px: cx + x1 * rad * p, py: cy - y2 * rad * p };
          };

          // Great circles on Bloch sphere
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
          ctx.lineWidth = 1.3;
          for (let r = 0; r < 3; r++) {
            ctx.beginPath();
            for (let a = 0; a <= Math.PI * 2 + 0.08; a += 0.1) {
              const pt =
                r === 0
                  ? proj(Math.cos(a), 0, Math.sin(a))
                  : r === 1
                    ? proj(Math.cos(a), Math.sin(a), 0)
                    : proj(0, Math.cos(a), Math.sin(a));
              if (a === 0) ctx.moveTo(pt.px, pt.py);
              else ctx.lineTo(pt.px, pt.py);
            }
            ctx.stroke();
          }

          // Axes
          const axisX = proj(1.1, 0, 0);
          const axisNegX = proj(-1.1, 0, 0);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(axisNegX.px, axisNegX.py);
          ctx.lineTo(axisX.px, axisX.py);
          ctx.stroke();

          // State vector
          const q = selectedQubitRef.current;
          const bx = 2 * (q.ar * q.br + q.ai * q.bi);
          const by = 2 * (q.ar * q.bi - q.ai * q.br);
          const bz = q.ar * q.ar + q.ai * q.ai - (q.br * q.br + q.bi * q.bi);
          const tip = proj(bx, bz, by);

          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(tip.px, tip.py);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(tip.px, tip.py, 7, 0, Math.PI * 2);
          ctx.fill();

          const north = proj(0, 1.18, 0);
          const south = proj(0, -1.2, 0);
          ctx.font = `bold ${Math.max(13, W * 0.025)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#22d3ee';
          ctx.fillText('|0⟩', north.px, north.py);
          ctx.fillStyle = '#d8b4fe';
          ctx.fillText('|1⟩', south.px, south.py);
        }
      }
      rafId = requestAnimationFrame(renderBloch);
    };

    rafId = requestAnimationFrame(renderBloch);
    return () => cancelAnimationFrame(rafId);
  }, [isActive]);

  const activeQubit = qubits[selectedIdx];
  const { p0, p1 } = getQubitProbs(activeQubit);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.75fr_1fr]">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#080f1f] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
          <span>
            <strong className="text-cyan-400">Sistema cuántico:</strong> Esfera
            de Bloch 3D · Vector de estado |ψ⟩ = α|0⟩ + β|1⟩
          </span>
          <span className="font-semibold text-slate-200 tabular-nums">
            Qubit activo: Q{selectedIdx}
          </span>
        </div>

        <div className="relative aspect-[16/10] min-h-[340px] w-full overflow-hidden rounded-lg border border-slate-800 bg-[#030712]">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              blochRotRef.current.dragging = true;
              blochRotRef.current.lastX = e.clientX;
              blochRotRef.current.lastY = e.clientY;
            }}
            className="block h-full w-full cursor-grab active:cursor-grabbing touch-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">Estado Cuántico</div>
            <div className="mt-0.5 text-xs font-semibold text-slate-100 tabular-nums">
              |ψ{selectedIdx}⟩ = {activeQubit.ar.toFixed(2)}|0⟩ +{' '}
              {activeQubit.br.toFixed(2)}|1⟩
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">Probabilidad |0⟩</div>
            <div className="mt-0.5 text-sm font-semibold text-cyan-400 tabular-nums">
              {(p0 * 100).toFixed(1)}%
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-2.5 font-mono">
            <div className="text-[11px] text-slate-400">Probabilidad |1⟩</div>
            <div className="mt-0.5 text-sm font-semibold text-violet-400 tabular-nums">
              {(p1 * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      <aside className="flex flex-col gap-3.5 rounded-xl border border-slate-800 bg-[#080f1f] p-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 font-mono text-xs font-semibold text-cyan-400">
          <span>Registro de 8 Qubits</span>
          <span className="text-slate-400">Q-CORE</span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {qubits.map((q, i) => {
            const probs = getQubitProbs(q);
            const ketLabel =
              probs.p0 > 0.98 ? '|0⟩' : probs.p1 > 0.98 ? '|1⟩' : '|ψ⟩';
            const isSel = i === selectedIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setSelectedIdx(i)}
                className={`rounded-lg border px-1.5 py-2 text-center font-mono transition-colors cursor-pointer ${
                  isSel
                    ? 'border-cyan-400 bg-cyan-950/50 text-white'
                    : 'border-slate-800 bg-[#060d1f] text-slate-300 hover:border-cyan-500/40'
                }`}
              >
                <div className="text-[11px] text-slate-400">
                  Q{i}
                  {q.entangledWith !== null ? ' ∞' : ''}
                </div>
                <div className="text-xs font-bold">{ketLabel}</div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-b border-slate-800 pb-2 font-mono text-xs font-semibold text-cyan-400">
          <span>Puertas Cuánticas</span>
          <span className="text-slate-400">Unitarias</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => applyGate('H')}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            H (Hadamard)
          </button>
          <button
            type="button"
            onClick={() => applyGate('X')}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            X (NOT)
          </button>
          <button
            type="button"
            onClick={() => applyGate('Z')}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            Z (Fase)
          </button>
          <button
            type="button"
            onClick={() => applyGate('S')}
            className="rounded-md border border-slate-700 bg-[#0d1933] px-2 py-2 font-mono text-xs text-slate-100 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
          >
            S (π/2)
          </button>
          <button
            type="button"
            onClick={() => applyGate('ENTANGLE')}
            className="rounded-md border border-violet-500/40 bg-[#0d1933] px-2 py-2 font-mono text-xs text-violet-200 transition-colors hover:border-cyan-400 cursor-pointer"
          >
            CNOT (∞)
          </button>
          <button
            type="button"
            onClick={() => applyGate('M')}
            className="rounded-md border border-rose-500/40 bg-[#1a0d18] px-2 py-2 font-mono text-xs text-rose-300 transition-colors hover:border-rose-400 hover:bg-rose-950/50 cursor-pointer"
          >
            M (Medir)
          </button>
        </div>

        <button
          type="button"
          onClick={resetQuantum}
          className="rounded-md border border-slate-700 bg-[#0d1933] px-3 py-2 font-mono text-xs text-slate-200 transition-colors hover:border-cyan-400 hover:bg-cyan-950/40 cursor-pointer"
        >
          Calibrar Qubits a |0⟩
        </button>

        <PhysicsLogPanel logs={logs} />
      </aside>
    </div>
  );
}
