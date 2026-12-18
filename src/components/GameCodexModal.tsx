import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Code2,
  Copy,
  Download,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { playLabTone } from '../utils/audio';
import {
  CodexSection,
  FULL_GAME_CODEX_TEXT,
  buildCodexSections,
} from '../utils/fullGameCodex';

interface GameCodexModalProps {
  onClose: () => void;
}

interface CodexContentViewProps {
  compact?: boolean;
  onClose?: () => void;
}

interface SourcePartManifestEntry {
  partNumber: number;
  fileName: string;
  title: string;
  lines: number;
  bytes: number;
  filesIncluded: string[];
}

interface SourceBundleManifest {
  totalParts: number;
  totalFiles: number;
  totalLines: number;
  totalBytes: number;
  unifiedFileName?: string;
  unifiedBytes?: number;
  parts: SourcePartManifestEntry[];
}

export const FULL_CODEX_CONTENT = FULL_GAME_CODEX_TEXT;

export function CodexContentView({
  compact = false,
  onClose,
}: CodexContentViewProps) {
  const sections: CodexSection[] = useMemo(() => buildCodexSections(), []);
  const [docMode, setDocMode] = useState<'codex' | 'source'>('codex');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedMode, setCopiedMode] = useState<
    'none' | 'all' | 'view' | 'part'
  >('none');

  // Full source multi-part state
  const [manifest, setManifest] = useState<SourceBundleManifest | null>(null);
  const [manifestError, setManifestError] = useState<string | null>(null);
  const [selectedPartNum, setSelectedPartNum] = useState<number>(1);
  const [partTextCache, setPartTextCache] = useState<Record<number, string>>({});
  const [partLoading, setPartLoading] = useState<boolean>(false);
  const [unifiedDownloading, setUnifiedDownloading] = useState<boolean>(false);
  const [sourceSearch, setSourceSearch] = useState<string>('');

  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (docMode !== 'source' || manifest) return;
    let cancelled = false;
    fetch('/CODIGO_COMPLETO_INDICE.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SourceBundleManifest>;
      })
      .then((data) => {
        if (cancelled) return;
        setManifest(data);
        setManifestError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setManifestError(
          'No se pudo cargar el índice del código fuente completo.'
        );
      });
    return () => {
      cancelled = true;
    };
  }, [docMode, manifest]);

  useEffect(() => {
    if (docMode !== 'source' || !manifest) return;
    const partMeta = manifest.parts.find(
      (p) => p.partNumber === selectedPartNum
    );
    if (!partMeta || partTextCache[selectedPartNum] !== undefined) return;
    let cancelled = false;
    setPartLoading(true);
    fetch(`/${partMeta.fileName}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((txt) => {
        if (cancelled) return;
        setPartTextCache((prev) => ({ ...prev, [selectedPartNum]: txt }));
        setPartLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setPartLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [docMode, manifest, selectedPartNum, partTextCache]);

  const displayedCodexText = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q && selectedSectionId === 'all') {
      return FULL_GAME_CODEX_TEXT;
    }

    const activeSections =
      selectedSectionId === 'all'
        ? sections
        : sections.filter((s) => s.id === selectedSectionId);

    const divider =
      '================================================================================';

    if (!q) {
      return activeSections
        .map((s) => `${divider}\n${s.number}. ${s.title}\n${divider}\n${s.content}`)
        .join('\n\n');
    }

    const matchedBlocks: string[] = [];
    for (const sec of activeSections) {
      const secLines = sec.content.split('\n');
      const matchingLines = secLines.filter(
        (ln) =>
          ln.toLowerCase().includes(q) ||
          sec.title.toLowerCase().includes(q)
      );
      if (matchingLines.length > 0) {
        matchedBlocks.push(
          `${divider}\n${sec.number}. ${sec.title} (${matchingLines.length} coincidencias)\n${divider}\n${matchingLines.join('\n')}`
        );
      }
    }

    if (matchedBlocks.length === 0) {
      return `Sin resultados para "${searchQuery.trim()}". Borra el filtro para ver el códice completo.`;
    }
    return matchedBlocks.join('\n\n');
  }, [sections, selectedSectionId, searchQuery]);

  const activePartMeta = useMemo(
    () => manifest?.parts.find((p) => p.partNumber === selectedPartNum) ?? null,
    [manifest, selectedPartNum]
  );

  const activePartRawText = partTextCache[selectedPartNum] ?? '';

  const displayedSourceText = useMemo(() => {
    if (manifestError) return manifestError;
    if (!manifest || partLoading) {
      return 'Cargando parte del código fuente completo...';
    }
    if (!activePartRawText) {
      return 'Selecciona una parte para cargar su código fuente.';
    }
    const q = sourceSearch.trim().toLowerCase();
    if (!q) return activePartRawText;
    const lines = activePartRawText.split('\n');
    const hits = lines
      .map((ln, idx) => ({ ln, num: idx + 1 }))
      .filter((entry) => entry.ln.toLowerCase().includes(q));
    if (hits.length === 0) {
      return `Sin coincidencias en Parte ${selectedPartNum} para "${sourceSearch.trim()}".`;
    }
    return hits.map((h) => `[L${h.num}] ${h.ln}`).join('\n');
  }, [
    manifestError,
    manifest,
    partLoading,
    activePartRawText,
    sourceSearch,
    selectedPartNum,
  ]);

  const totalStats = useMemo(() => {
    const linesCount = FULL_GAME_CODEX_TEXT.split('\n').length;
    const kb = Math.max(1, Math.round(FULL_GAME_CODEX_TEXT.length / 1024));
    return { linesCount, kb };
  }, []);

  const copyStringSafely = async (
    text: string,
    mode: 'all' | 'view' | 'part'
  ): Promise<void> => {
    if (!text) return;
    let success = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        success = true;
      }
    } catch {
      success = false;
    }
    if (!success && textAreaRef.current) {
      try {
        const el = textAreaRef.current;
        const prev = el.value;
        if (prev !== text) el.value = text;
        el.focus();
        el.select();
        el.setSelectionRange(0, text.length);
        success = document.execCommand('copy');
        if (prev !== text) el.value = prev;
      } catch {
        success = false;
      }
    }
    if (success) {
      setCopiedMode(mode);
      playLabTone(true, 800, 0.08, 'sine', 0.03);
      setTimeout(() => setCopiedMode('none'), 2600);
    }
  };

  const handleDownloadTextFile = (filename: string, text: string) => {
    if (!text) return;
    try {
      const blob = new Blob([text], {
        type: 'text/plain;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      playLabTone(true, 920, 0.09, 'triangle', 0.03);
    } catch {
      void copyStringSafely(text, docMode === 'codex' ? 'all' : 'part');
    }
  };

  const handleDownloadUnifiedSource = async () => {
    const targetFile =
      manifest?.unifiedFileName ?? 'CODIGO_COMPLETO_UNIFICADO.txt';
    setUnifiedDownloading(true);
    try {
      const res = await fetch(`/${targetFile}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const txt = await res.text();
      handleDownloadTextFile(targetFile, txt);
    } catch {
      const a = document.createElement('a');
      a.href = `/${targetFile}`;
      a.download = targetFile;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setUnifiedDownloading(false);
    }
  };

  const handleSelectAllInViewer = () => {
    const el = textAreaRef.current;
    if (!el) return;
    el.focus();
    el.select();
    el.setSelectionRange(0, el.value.length);
  };

  const isFilteredCodex =
    selectedSectionId !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="flex flex-col gap-3 text-slate-200">
      {/* Mode Switcher: Códice del Juego vs Código Fuente Completo (en Partes .txt) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/25 pb-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDocMode('codex')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
              docMode === 'codex'
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-slate-800 bg-[#070c18] text-slate-400 hover:border-amber-500/40 hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Códice del Juego (.txt)</span>
          </button>
          <button
            type="button"
            onClick={() => setDocMode('source')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
              docMode === 'source'
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-800 bg-[#070c18] text-slate-400 hover:border-cyan-500/40 hover:text-slate-200'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>
              Código Fuente Completo{' '}
              {manifest ? `(${manifest.totalParts} Partes .txt)` : '(Partes .txt)'}
            </span>
          </button>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0b1120] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-300 transition-colors hover:border-amber-400/50 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Cerrar</span>
          </button>
        )}
      </div>

      {docMode === 'codex' ? (
        <>
          {/* Codex Header Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0">
              <h2
                className={`${compact ? 'text-sm' : 'text-base'} truncate font-bold text-amber-100`}
              >
                Códice Maestro (.TXT) · Piara Eterno
              </h2>
              <p className="font-mono text-[11px] text-amber-300/80 tabular-nums">
                {sections.length} secciones · {totalStats.linesCount} líneas ·{' '}
                {totalStats.kb} KB texto plano copiable
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void copyStringSafely(FULL_GAME_CODEX_TEXT, 'all')}
                className="flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-[#1a1408] px-3 py-1.5 font-mono text-[11px] font-semibold text-amber-200 transition-colors hover:border-amber-300 hover:bg-[#271e0c] cursor-pointer"
              >
                {copiedMode === 'all' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-300">¡Todo copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-amber-300" />
                    <span>Copiar todo</span>
                  </>
                )}
              </button>

              {isFilteredCodex && (
                <button
                  type="button"
                  onClick={() => void copyStringSafely(displayedCodexText, 'view')}
                  className="flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-[#081725] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-[#0d2236] cursor-pointer"
                >
                  {copiedMode === 'view' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copiado</span>
                    </>
                  ) : (
                    <>
                      <FileText className="h-3.5 w-3.5 text-cyan-300" />
                      <span>Copiar vista</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  handleDownloadTextFile(
                    'CODICE_PIARA_ETERNO.txt',
                    FULL_GAME_CODEX_TEXT
                  )
                }
                className="flex items-center gap-1.5 rounded-lg border border-emerald-400/55 bg-[#081a14] px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-200 transition-colors hover:border-emerald-300 hover:bg-[#0e2920] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-emerald-300" />
                <span>Descargar .txt</span>
              </button>

              <button
                type="button"
                onClick={handleSelectAllInViewer}
                className="rounded-lg border border-slate-700 bg-[#0b1220] px-2.5 py-1.5 font-mono text-[11px] font-medium text-slate-300 transition-colors hover:border-amber-400/45 hover:text-amber-100 cursor-pointer"
              >
                Seleccionar
              </button>
            </div>
          </div>

          {/* Filter & Section Selector */}
          <div className="flex flex-col gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-amber-300/70" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar menú, oficio, don #1–50, estadio, arma, estructura..."
                className="w-full rounded-lg border border-amber-400/30 bg-[#040914] py-1.5 pl-8 pr-8 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="sci-scroll flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedSectionId('all')}
                className={`shrink-0 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                  selectedSectionId === 'all'
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-800 bg-[#070c18] text-slate-400 hover:border-amber-500/40 hover:text-slate-200'
                }`}
              >
                Todo ({sections.length})
              </button>
              {sections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`shrink-0 rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                    selectedSectionId === sec.id
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-800 bg-[#070c18] text-slate-400 hover:border-amber-500/40 hover:text-slate-200'
                  }`}
                  title={sec.title}
                >
                  {sec.number}. {sec.title.split(':')[0].split(',')[0]}
                </button>
              ))}
            </div>
          </div>

          <textarea
            ref={textAreaRef}
            readOnly
            value={displayedCodexText}
            aria-label="Códice completo en texto plano copiable"
            spellCheck={false}
            className={`sci-scroll w-full resize-none rounded-lg border border-amber-500/30 bg-[#030711] p-3.5 font-mono text-[11.5px] leading-relaxed text-amber-50/95 selection:bg-amber-500/35 selection:text-white focus:border-amber-400 focus:outline-none ${
              compact ? 'h-[400px]' : 'h-[56vh] min-h-[340px]'
            }`}
          />
        </>
      ) : (
        <>
          {/* Source Code Bundle Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0">
              <h2
                className={`${compact ? 'text-sm' : 'text-base'} truncate font-bold text-cyan-100`}
              >
                Código Fuente Completo · {manifest ? `${manifest.totalParts} Partes (.txt)` : 'Cargando...'}
              </h2>
              <p className="font-mono text-[11px] text-cyan-300/80 tabular-nums">
                {manifest
                  ? `${manifest.totalFiles} archivos · ${manifest.totalLines.toLocaleString('es-ES')} líneas · ${Math.round(manifest.totalBytes / 1024).toLocaleString('es-ES')} KB totales`
                  : 'Preparando archivos divididos para copia rápida'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={!activePartRawText || partLoading}
                onClick={() =>
                  void copyStringSafely(
                    sourceSearch.trim() ? displayedSourceText : activePartRawText,
                    'part'
                  )
                }
                className="flex items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-[#081725] px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-[#0d2338] disabled:opacity-45 cursor-pointer"
              >
                {copiedMode === 'part' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-300">
                      ¡Parte {selectedPartNum} copiada!
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-cyan-300" />
                    <span>Copiar Parte {selectedPartNum}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!activePartRawText || !activePartMeta || partLoading}
                onClick={() =>
                  activePartMeta &&
                  handleDownloadTextFile(
                    activePartMeta.fileName,
                    activePartRawText
                  )
                }
                className="flex items-center gap-1.5 rounded-lg border border-emerald-400/55 bg-[#081a14] px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-200 transition-colors hover:border-emerald-300 hover:bg-[#0e2920] disabled:opacity-45 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-emerald-300" />
                <span>Descargar Parte {selectedPartNum} (.txt)</span>
              </button>

              <button
                type="button"
                disabled={unifiedDownloading}
                onClick={() => void handleDownloadUnifiedSource()}
                className="flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-[#1a1408] px-3 py-1.5 font-mono text-[11px] font-semibold text-amber-200 transition-colors hover:border-amber-300 hover:bg-[#271e0c] disabled:opacity-45 cursor-pointer"
                title="Descargar todo el código fuente unido en un solo archivo .txt"
              >
                <Download className="h-3.5 w-3.5 text-amber-300" />
                <span>
                  {unifiedDownloading
                    ? 'Preparando...'
                    : `Descargar Unificado (${manifest?.unifiedBytes ? `${(manifest.unifiedBytes / (1024 * 1024)).toFixed(1)} MB` : '.txt'})`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSelectAllInViewer}
                className="rounded-lg border border-slate-700 bg-[#0b1220] px-2.5 py-1.5 font-mono text-[11px] font-medium text-slate-300 transition-colors hover:border-cyan-400/45 hover:text-cyan-100 cursor-pointer"
              >
                Seleccionar
              </button>
            </div>
          </div>

          {/* Parts Selector Pills */}
          {manifest && (
            <div className="flex flex-col gap-2">
              <div className="sci-scroll flex items-center gap-1.5 overflow-x-auto pb-1">
                {manifest.parts.map((part) => (
                  <button
                    key={part.partNumber}
                    type="button"
                    onClick={() => setSelectedPartNum(part.partNumber)}
                    className={`shrink-0 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                      selectedPartNum === part.partNumber
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                        : 'border-slate-800 bg-[#070c18] text-slate-400 hover:border-cyan-500/40 hover:text-slate-200'
                    }`}
                  >
                    Parte {part.partNumber} ({Math.round(part.bytes / 1024)} KB)
                  </button>
                ))}
              </div>

              {activePartMeta && (
                <div className="rounded-lg border border-cyan-500/25 bg-[#040a16] px-3 py-2 font-mono text-[10.5px] text-slate-300">
                  <div className="font-semibold text-cyan-200">
                    {activePartMeta.fileName} — {activePartMeta.title} (
                    {activePartMeta.lines.toLocaleString('es-ES')} líneas)
                  </div>
                  <div className="mt-0.5 truncate text-slate-400">
                    Incluye: {activePartMeta.filesIncluded.join(' · ')}
                  </div>
                </div>
              )}

              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyan-300/70" />
                <input
                  type="text"
                  value={sourceSearch}
                  onChange={(e) => setSourceSearch(e.target.value)}
                  placeholder={`Filtrar texto dentro de Parte ${selectedPartNum}...`}
                  className="w-full rounded-lg border border-cyan-400/30 bg-[#040914] py-1.5 pl-8 pr-8 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                {sourceSearch && (
                  <button
                    type="button"
                    onClick={() => setSourceSearch('')}
                    aria-label="Limpiar filtro"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          <textarea
            ref={textAreaRef}
            readOnly
            value={displayedSourceText}
            aria-label="Código fuente completo en texto plano copiable"
            spellCheck={false}
            className={`sci-scroll w-full resize-none rounded-lg border border-cyan-500/30 bg-[#030711] p-3.5 font-mono text-[11px] leading-relaxed text-cyan-50/95 selection:bg-cyan-500/35 selection:text-white focus:border-cyan-400 focus:outline-none ${
              compact ? 'h-[370px]' : 'h-[52vh] min-h-[320px]'
            }`}
          />
        </>
      )}
    </div>
  );
}

export function GameCodexModal({ onClose }: GameCodexModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Códice y Código Fuente de Piara Eterno"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#03060e]/90 p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="mobile-sheet-surface lg:aeter-panel animate-mobile-sheet sci-scroll flex max-h-[92dvh] sm:max-h-[94dvh] w-full max-w-full sm:max-w-[min(64rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border-t sm:border border-amber-400/35 bg-[#060b16] p-4 sm:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-2xl"
      >
        <div className="mb-2 flex sm:hidden justify-center">
          <span className="h-1 w-11 rounded-full bg-slate-600/85" aria-hidden="true" />
        </div>
        <div className="sci-scroll flex-1 overflow-y-auto pr-1">
          <CodexContentView onClose={onClose} />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-amber-500/25 pt-3">
          <span className="font-mono text-[11px] text-amber-300/80">
            Archivos: CODICE_PIARA_ETERNO.txt · CODIGO_COMPLETO_UNIFICADO.txt · CODIGO_COMPLETO_PARTE_*.txt
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] rounded-xl border border-amber-400/50 bg-[#1a1409] px-4 py-1.5 font-mono text-xs font-semibold text-amber-100 hover:bg-[#271d0c] cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
