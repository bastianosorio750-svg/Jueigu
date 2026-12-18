import { useEffect, useRef } from 'react';
import { LogEntry } from '../types/lab';

interface PhysicsLogPanelProps {
  logs: LogEntry[];
  title?: string;
}

export function PhysicsLogPanel({
  logs,
  title = 'Registro de Eventos',
}: PhysicsLogPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="mt-auto flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs font-medium text-slate-400">
        <span>{title}</span>
        <span className="font-mono tabular-nums text-[11px] text-slate-500">
          {logs.length}
        </span>
      </div>
      <div
        ref={scrollRef}
        className="sci-scroll h-32 overflow-y-auto rounded-lg border border-slate-800 bg-[#040813] p-2.5 font-mono text-[11px] leading-relaxed"
      >
        {logs.length === 0 ? (
          <div className="text-slate-500">Sin eventos registrados aún.</div>
        ) : (
          <div className="flex flex-col gap-1">
            {logs.map((entry) => {
              const toneClass =
                entry.level === 'ok'
                  ? 'text-emerald-400'
                  : entry.level === 'warn'
                    ? 'text-amber-400'
                    : 'text-cyan-300';
              return (
                <div key={entry.id} className={toneClass}>
                  <span className="mr-1.5 text-slate-500 tabular-nums">
                    [{entry.ts}]
                  </span>
                  <span>{entry.msg}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
