import { useCallback, useEffect, useState } from 'react';
import { GlobalMapRoom } from './components/GlobalMapRoom';
import {
  createLogEntry,
  LogEntry,
  ROOM_METADATA,
} from './types/lab';
import { playLabTone } from './utils/audio';

export default function App() {
  const [globalInitialNodes, setGlobalInitialNodes] = useState<number>(1000);
  const [globalRegenSignal, setGlobalRegenSignal] = useState<number>(0);

  const [globalMapLogs, setGlobalMapLogs] = useState<LogEntry[]>(() => [
    createLogEntry(
      'Piara Eterno · Centro de Mando Unificado y Director IA activos.',
      'ok'
    ),
  ]);

  const dimMeta = ROOM_METADATA['mapa-global'];

  useEffect(() => {
    document.title = 'Piara Eterno · Convergencia Dimensional';
    if (window.location.hash !== dimMeta.hash) {
      window.location.hash = dimMeta.hash;
    }
  }, [dimMeta.hash]);

  const handleRegenerateDimension = useCallback(() => {
    setGlobalRegenSignal((s) => s + 1);
    playLabTone(true, 520, 0.07, 'triangle', 0.025);
  }, []);

  const handleAppendGlobalMapLog = useCallback(
    (msg: string, level: 'info' | 'ok' | 'warn' = 'info') => {
      setGlobalMapLogs((prev) => [...prev.slice(-30), createLogEntry(msg, level)]);
    },
    []
  );

  return (
    <div className="fixed inset-0 flex h-[100dvh] w-full flex-col overflow-hidden bg-[#040814] text-slate-100">
      <main className="relative flex-1 min-h-0 w-full overflow-hidden">
        <GlobalMapRoom
          logs={globalMapLogs}
          initialNodeCount={globalInitialNodes}
          regenerateSignal={globalRegenSignal}
          defaultProfession="guerrero"
          onChangeInitialNodeCount={setGlobalInitialNodes}
          onRegenerateWorld={handleRegenerateDimension}
          onAppendLog={handleAppendGlobalMapLog}
        />
      </main>
    </div>
  );
}
