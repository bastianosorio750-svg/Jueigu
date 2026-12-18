import React, { useMemo, useState } from 'react';
import {
  Brain,
  ChevronRight,
  Compass,
  FastForward,
  Handshake,
  MessageSquareText,
  Send,
  Shield,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import {
  ActiveEnvoyMissionUi,
  KingdomPersonalPreference,
  SmartNpcMind,
  TreatyConversationRecord,
  getEnvoyProfessionBonus,
} from '../utils/envoyTreatyMind';
import {
  ACTION_LABELS,
  AiAutoPilotActionType,
  AiAutoPilotTurnRecord,
  AiGuideNpcState,
  GuideRulesContext,
  computeLegalGuideActions,
} from '../utils/aiGuideNpc';
import {
  DiplomaticProposalType,
  PROPOSAL_TYPE_LABELS,
} from '../utils/diplomacySimulator';
import { NodeProfessionKey } from '../utils/techTree';
import { getNpcPersonalityFromCard } from '../utils/stadiumCards50';

export interface EnvoyChamberKingdomSummary {
  id: string;
  name: string;
  kingName: string;
  playStyle: string;
  accentCss: string;
  diplomacyStatus: 'neutral' | 'paz' | 'guerra';
  members: number;
  wallLevel: number;
  x: number;
  z: number;
}

export interface EnvoyChamberNodeSummary {
  id: string;
  name: string;
  cardNumber: number;
  profession: NodeProfessionKey;
  hp: number;
  maxHp: number;
  isAlive: boolean;
  isPlayerOwned: boolean;
}

interface EnvoyTreatyChamberProps {
  kingdoms: EnvoyChamberKingdomSummary[];
  kingdomPreferences: Record<string, KingdomPersonalPreference>;
  availableNodes: EnvoyChamberNodeSummary[];
  activeEnvoys: ActiveEnvoyMissionUi[];
  treatyTalks: TreatyConversationRecord[];
  smartNpcs: SmartNpcMind[];
  npcLearningBusyId: string | null;
  autoNpcLearning: boolean;
  envoyError: string | null;
  isNegotiating: boolean;
  onDispatchEnvoy: (payload: {
    nodeId: string;
    kingdomId: string;
    proposalType: DiplomaticProposalType;
    message: string;
  }) => void;
  onFocusEnvoy: (messengerId: string) => void;
  onAccelerateEnvoy: (messengerId: string) => void;
  onPlayTalkAudio: (talk: TreatyConversationRecord) => void;
  onTriggerNpcLearn: (npcId: string) => void;
  onToggleAutoNpcLearning: () => void;
  onFocusCoords: (x: number, z: number) => void;
  aiGuideNpc?: AiGuideNpcState;
  aiAutoPlayEnabled?: boolean;
  aiAutoPlayBusy?: boolean;
  aiAutoPlayLog?: AiAutoPilotTurnRecord[];
  guideRulesContext?: GuideRulesContext;
  onToggleAiAutoPlay?: () => void;
  onTriggerAiAutoPlayNow?: () => void;
  onSpeakGuideLine?: (text: string) => void;
  onSendGuideChat?: (message: string) => Promise<string | null>;
  guideChatBusy?: boolean;
}

type ChamberTab = 'emisario' | 'charlas' | 'npcs' | 'ia-jugando';

const PROFESSION_LABELS: Record<NodeProfessionKey, string> = {
  guerrero: 'Guerrero',
  comerciante: 'Comerciante',
  constructor: 'Constructor',
  herrero: 'Herrero',
  minero: 'Minero',
  lenador: 'Leñador',
  erudito: 'Erudito',
  'recolector-dones': 'Recolector',
};

const TEMPERAMENT_LABELS: Record<string, string> = {
  diplomatico: 'Diplomático',
  expansivo: 'Expansivo',
  mercantil: 'Mercantil',
  militar: 'Militarista',
  mistico: 'Místico',
  protector: 'Protector',
};

const HABIT_LABELS: Record<string, string> = {
  comerciar: 'Comerciar',
  construir: 'Construir',
  vigilar: 'Vigilar',
  negociar: 'Negociar',
  entrenar: 'Entrenar',
  explorar: 'Explorar',
};

export function EnvoyTreatyChamber({
  kingdoms,
  kingdomPreferences,
  availableNodes,
  activeEnvoys,
  treatyTalks,
  smartNpcs,
  npcLearningBusyId,
  autoNpcLearning,
  envoyError,
  isNegotiating,
  onDispatchEnvoy,
  onFocusEnvoy,
  onAccelerateEnvoy,
  onPlayTalkAudio,
  onTriggerNpcLearn,
  onToggleAutoNpcLearning,
  onFocusCoords,
  aiGuideNpc,
  aiAutoPlayEnabled = false,
  aiAutoPlayBusy = false,
  aiAutoPlayLog = [],
  guideRulesContext,
  onToggleAiAutoPlay,
  onTriggerAiAutoPlayNow,
  onSpeakGuideLine,
  onSendGuideChat,
  guideChatBusy = false,
}: EnvoyTreatyChamberProps) {
  const [tab, setTab] = useState<ChamberTab>('ia-jugando');
  const [guideChatInput, setGuideChatInput] = useState('');
  const [guideChatHistory, setGuideChatHistory] = useState<
    Array<{ role: 'user' | 'aurelia'; text: string }>
  >([]);

  const legalCheck = useMemo(() => {
    if (!aiGuideNpc || !guideRulesContext) return null;
    return computeLegalGuideActions(aiGuideNpc, guideRulesContext);
  }, [aiGuideNpc, guideRulesContext]);

  const livingNodes = useMemo(
    () =>
      availableNodes
        .filter((n) => n.isAlive)
        .sort((a, b) => Number(b.isPlayerOwned) - Number(a.isPlayerOwned) || a.cardNumber - b.cardNumber),
    [availableNodes]
  );

  const [selectedNodeId, setSelectedNodeId] = useState<string>('');
  const [selectedKingdomId, setSelectedKingdomId] = useState<string>('');
  const [proposalType, setProposalType] =
    useState<DiplomaticProposalType>('tratado-comercial');
  const [message, setMessage] = useState<string>(
    'Proponemos abrir un acuerdo justo y estable entre nuestras capitales.'
  );

  const resolvedNode = useMemo(
    () => livingNodes.find((n) => n.id === selectedNodeId) ?? livingNodes[0] ?? null,
    [livingNodes, selectedNodeId]
  );

  const resolvedKingdom = useMemo(
    () => kingdoms.find((k) => k.id === selectedKingdomId) ?? kingdoms[0] ?? null,
    [kingdoms, selectedKingdomId]
  );

  const selectedPref = resolvedKingdom
    ? kingdomPreferences[resolvedKingdom.id]
    : undefined;

  const envoyBonus = resolvedNode
    ? getEnvoyProfessionBonus(resolvedNode.profession)
    : null;

  const resolvedNodeArcano = resolvedNode
    ? getNpcPersonalityFromCard(resolvedNode.cardNumber)
    : null;

  const isSynergyMatch =
    Boolean(envoyBonus && envoyBonus.bestFor === proposalType) ||
    Boolean(selectedPref && selectedPref.favoriteTreaty === proposalType);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedNode || !resolvedKingdom || !message.trim()) return;
    onDispatchEnvoy({
      nodeId: resolvedNode.id,
      kingdomId: resolvedKingdom.id,
      proposalType,
      message: message.trim(),
    });
  };

  return (
    <div className="flex flex-col gap-2.5 text-stone-100">
      {/* Hairline compact tabs */}
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-white/10 pb-2">
        <button
          type="button"
          onClick={() => setTab('ia-jugando')}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
            tab === 'ia-jugando'
              ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
              : 'bg-white/5 text-stone-300 hover:bg-white/10'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>IA Jugando</span>
          {aiAutoPlayEnabled && (
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setTab('emisario')}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
            tab === 'emisario'
              ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
              : 'bg-white/5 text-stone-300 hover:bg-white/10'
          }`}
        >
          <Send className="h-3.5 w-3.5" />
          <span>Emisarios</span>
          {activeEnvoys.length > 0 && (
            <span className="ml-0.5 rounded bg-amber-400/25 px-1 text-[10px] font-bold text-amber-200 tabular-nums">
              {activeEnvoys.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setTab('charlas')}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
            tab === 'charlas'
              ? 'bg-teal-500/20 text-teal-200 ring-1 ring-teal-400/40'
              : 'bg-white/5 text-stone-300 hover:bg-white/10'
          }`}
        >
          <MessageSquareText className="h-3.5 w-3.5" />
          <span>Charlas ({treatyTalks.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('npcs')}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
            tab === 'npcs'
              ? 'bg-violet-500/20 text-violet-200 ring-1 ring-violet-400/40'
              : 'bg-white/5 text-stone-300 hover:bg-white/10'
          }`}
        >
          <Brain className="h-3.5 w-3.5" />
          <span>NPCs IA ({smartNpcs.length})</span>
        </button>
      </div>

      {/* TAB 0: IA JUGANDO (AUTOPILOTO DIRECTO + NPC PROPIO) */}
      {tab === 'ia-jugando' && aiGuideNpc && (
        <div className="flex flex-col gap-2.5">
          <div className="rounded-xl border border-cyan-400/30 bg-[#0d1620]/95 p-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-cyan-300" />
                  <span className="text-[12px] font-bold text-cyan-100">
                    {aiGuideNpc.name}
                  </span>
                  <span className="text-[10px] text-cyan-300/80">
                    · {aiGuideNpc.title}
                  </span>
                </div>
                <div className="mt-0.5 text-[10px] text-stone-400 tabular-nums">
                  Nv. {aiGuideNpc.level} · Ánimo: {aiGuideNpc.mood} · Jugadas:{' '}
                  {aiGuideNpc.movesExecuted} · En ({Math.round(aiGuideNpc.x)},{' '}
                  {Math.round(aiGuideNpc.z)})
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => onFocusCoords(aiGuideNpc.x, aiGuideNpc.z)}
                  className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-semibold text-stone-200 hover:bg-white/20"
                >
                  <Compass className="h-3 w-3" />
                  Ver
                </button>
                <button
                  type="button"
                  onClick={() => onToggleAiAutoPlay?.()}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition ${
                    aiAutoPlayEnabled
                      ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50'
                      : 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/45 hover:bg-cyan-500/35'
                  }`}
                >
                  {aiAutoPlayEnabled ? 'Gobernando Reino: ON' : 'Preparar y Gobernar Reino'}
                </button>
              </div>
            </div>

            {/* Vital bars obeying strict game rules */}
            <div className="mt-2 grid grid-cols-3 gap-2 text-[10px] tabular-nums">
              <div className="rounded-lg bg-black/40 p-1.5">
                <div className="flex justify-between text-stone-400">
                  <span>Vida</span>
                  <span className="text-emerald-200 font-semibold">
                    {Math.round(aiGuideNpc.hp)}/{aiGuideNpc.maxHp}
                  </span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-emerald-400 transition-all"
                    style={{ width: `${Math.min(100, (aiGuideNpc.hp / aiGuideNpc.maxHp) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="rounded-lg bg-black/40 p-1.5">
                <div className="flex justify-between text-stone-400">
                  <span>Energía</span>
                  <span className="text-cyan-200 font-semibold">
                    {Math.round(aiGuideNpc.stamina)}/{aiGuideNpc.maxStamina}
                  </span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-cyan-400 transition-all"
                    style={{ width: `${Math.min(100, (aiGuideNpc.stamina / aiGuideNpc.maxStamina) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="rounded-lg bg-black/40 p-1.5">
                <div className="flex justify-between text-stone-400">
                  <span>Bolsa propia</span>
                  <span className="text-amber-200 font-semibold">
                    {Math.round(aiGuideNpc.auQPurse)} Au-Q
                  </span>
                </div>
                <div className="mt-1 text-[9px] text-stone-400 truncate">
                  {aiGuideNpc.currentDestinationLabel}
                </div>
              </div>
            </div>

            {/* Eloquent latest self-narration */}
            <div className="mt-2 rounded-lg border border-cyan-400/20 bg-cyan-950/30 p-2 text-[11px] leading-relaxed italic text-cyan-50">
              “{aiGuideNpc.lastSpokenLine}”
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={aiAutoPlayBusy}
                  onClick={() => onTriggerAiAutoPlayNow?.()}
                  className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-500 to-teal-500 px-2.5 py-1.5 text-[10px] font-bold text-stone-950 transition hover:brightness-110 disabled:opacity-50"
                >
                  <Zap className="h-3 w-3" />
                  {aiAutoPlayBusy ? 'Pensando y actuando...' : 'Ejecutar jugada ahora'}
                </button>
                <button
                  type="button"
                  onClick={() => onSpeakGuideLine?.(aiGuideNpc.lastSpokenLine)}
                  className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-[10px] font-semibold text-stone-100 hover:bg-white/20"
                >
                  <Volume2 className="h-3 w-3 text-cyan-300" />
                  Escuchar relato
                </button>
              </div>
              <span className="text-[10px] text-stone-400">
                {aiAutoPlayEnabled
                  ? 'Pensando, persuadiendo y narrando cada cambio.'
                  : 'En pausa hasta activar.'}
              </span>
            </div>

            {/* Direct dialogue with Aurelia (Philosopher-Genius-Diplomat) */}
            {onSendGuideChat && (
              <div className="mt-2.5 border-t border-white/10 pt-2">
                <div className="mb-1 flex items-center justify-between text-[10px]">
                  <span className="font-semibold text-cyan-200">
                    Diálogo directo con Aurelia (Filósofa y Diplomática)
                  </span>
                  <span className="text-stone-500">Voz activa al responder</span>
                </div>
                {guideChatHistory.length > 0 && (
                  <div className="sci-scroll mb-1.5 flex max-h-[120px] flex-col gap-1 overflow-y-auto rounded-lg bg-black/35 p-1.5 text-[10.5px]">
                    {guideChatHistory.slice(-6).map((item, i) => (
                      <div
                        key={i}
                        className={`rounded-md px-2 py-1 leading-snug ${
                          item.role === 'aurelia'
                            ? 'bg-cyan-950/50 text-cyan-50 border border-cyan-400/20 italic'
                            : 'bg-white/10 text-stone-100 text-right'
                        }`}
                      >
                        {item.text}
                      </div>
                    ))}
                  </div>
                )}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const text = guideChatInput.trim();
                    if (!text || guideChatBusy) return;
                    setGuideChatInput('');
                    setGuideChatHistory((prev) => [...prev, { role: 'user', text }]);
                    const reply = await onSendGuideChat(text);
                    if (reply) {
                      setGuideChatHistory((prev) => [
                        ...prev,
                        { role: 'aurelia', text: reply },
                      ]);
                    }
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={guideChatInput}
                    onChange={(e) => setGuideChatInput(e.target.value)}
                    placeholder="Consúltale sobre estrategia, tratados o persuasión..."
                    className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-[11px] text-stone-100 outline-none placeholder:text-stone-500 focus:border-cyan-400/60"
                  />
                  <button
                    type="submit"
                    disabled={guideChatBusy || !guideChatInput.trim()}
                    className="shrink-0 rounded-lg bg-cyan-500/25 px-2.5 py-1.5 text-[10.5px] font-bold text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/35 disabled:opacity-45 cursor-pointer"
                  >
                    {guideChatBusy ? '...' : 'Hablar'}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Live Rule Compliance Status */}
          {legalCheck && (
            <div className="rounded-xl border border-white/10 bg-[#12161f]/90 p-2">
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Reglas reales que acata Aurelia ahora
              </div>
              <div className="grid grid-cols-2 gap-1 text-[10px]">
                {(Object.keys(ACTION_LABELS) as AiAutoPilotActionType[]).map((act) => {
                  const allowed = legalCheck.allowed.includes(act);
                  const reason = legalCheck.blockedReasons[act];
                  return (
                    <div
                      key={act}
                      className={`rounded-md border px-1.5 py-1 ${
                        allowed
                          ? 'border-emerald-400/25 bg-emerald-950/25 text-emerald-200'
                          : 'border-white/10 bg-black/30 text-stone-400'
                      }`}
                    >
                      <div className="font-semibold truncate">{ACTION_LABELS[act]}</div>
                      {!allowed && reason && (
                        <div className="text-[9px] text-stone-500 truncate">{reason}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Chronicle of autonomous moves */}
          <div className="flex flex-col gap-1.5">
            {aiAutoPlayLog.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#12161f]/80 p-3 text-center text-[11px] text-stone-400">
                Activa el Juego Automático o pulsa «Ejecutar jugada ahora» para ver y escuchar las decisiones propias de Aurelia.
              </div>
            ) : (
              aiAutoPlayLog.slice(0, 8).map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-white/10 bg-[#12161f]/95 p-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold text-cyan-200">
                      {entry.actionLabel} · {entry.ts}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSpeakGuideLine?.(entry.narration)}
                      className="flex items-center gap-1 rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-stone-200 hover:bg-white/20"
                    >
                      <Volume2 className="h-2.5 w-2.5 text-cyan-300" />
                      Voz
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-stone-100">
                    “{entry.narration}”
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[10px] text-stone-400">
                    <span>Coste real: {entry.costSummary}</span>
                    <span>·</span>
                    <span className="text-emerald-300">{entry.outcomeSummary}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {envoyError && (
        <div className="rounded-lg border border-rose-400/35 bg-rose-950/50 px-2.5 py-1.5 text-[11px] text-rose-200">
          {envoyError}
        </div>
      )}

      {/* TAB 1: ENVIAR EMISARIO */}
      {tab === 'emisario' && (
        <div className="flex flex-col gap-2.5">
          {/* Active envoys on road */}
          {activeEnvoys.length > 0 && (
            <div className="rounded-xl border border-amber-400/25 bg-[#1a1610]/90 p-2">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Emisarios cruzando el mapa
                </span>
                <span className="text-[10px] text-stone-400 tabular-nums">
                  {activeEnvoys.length} activos
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                {activeEnvoys.map((env) => (
                  <div
                    key={env.id}
                    className="rounded-lg border border-white/10 bg-black/35 p-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <div className="min-w-0 truncate">
                        <span className="font-semibold text-stone-100">
                          {env.envoyName}
                        </span>
                        <span className="mx-1 text-stone-500">→</span>
                        <span
                          className="font-semibold"
                          style={{ color: env.accentCss }}
                        >
                          {env.direction === 'player-to-npc'
                            ? env.targetKingdomName
                            : 'Tu Capital'}
                        </span>
                      </div>
                      <span className="shrink-0 text-[10px] text-stone-400 tabular-nums">
                        {Math.round(env.remainingMeters)} m
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(5, Math.min(100, env.progressPct))}%`,
                          backgroundColor: env.accentCss,
                        }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-stone-400 truncate">
                        {PROPOSAL_TYPE_LABELS[env.proposalType].label} ·{' '}
                        {PROFESSION_LABELS[env.envoyProfession]}
                      </span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onFocusEnvoy(env.id)}
                          className="flex items-center gap-1 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-stone-200 hover:bg-white/20"
                        >
                          <Compass className="h-3 w-3" />
                          Ver
                        </button>
                        <button
                          type="button"
                          onClick={() => onAccelerateEnvoy(env.id)}
                          className="flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/35"
                        >
                          <FastForward className="h-3 w-3" />
                          Llegar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#12161f]/90 p-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Despacho Diplomático Físico
              </span>
              {isNegotiating && (
                <span className="flex items-center gap-1 text-[10px] font-semibold text-teal-300">
                  <Sparkles className="h-3 w-3 animate-pulse" />
                  Negociando con IA...
                </span>
              )}
            </div>

            <p className="text-[11px] leading-snug text-stone-300">
              Ningún mensaje se envía en el vacío: elige cualquier tropa o habitante vivo para cruzar el mapa como emisario.
            </p>

            {/* Target Kingdom */}
            <label className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold text-stone-400">
                Reino destinatario
              </span>
              <select
                value={resolvedKingdom?.id ?? ''}
                onChange={(e) => setSelectedKingdomId(e.target.value)}
                className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-stone-100 outline-none focus:border-amber-400/60"
              >
                {kingdoms.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name} · {k.diplomacyStatus.toUpperCase()} ({k.kingName})
                  </option>
                ))}
              </select>
            </label>

            {/* Selected Kingdom personal preference readout */}
            {resolvedKingdom && selectedPref && (
              <div className="rounded-lg border border-white/10 bg-black/35 p-2 text-[10px]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: resolvedKingdom.accentCss }}
                    />
                    <span className="truncate font-semibold text-stone-100">
                      {TEMPERAMENT_LABELS[selectedPref.temperament] ??
                        selectedPref.temperament}
                    </span>
                    <span className="text-stone-500">·</span>
                    <span className="text-stone-300 truncate">
                      Favorito:{' '}
                      {PROPOSAL_TYPE_LABELS[selectedPref.favoriteTreaty].label}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onFocusCoords(resolvedKingdom.x, resolvedKingdom.z)
                    }
                    className="shrink-0 text-[10px] font-semibold text-amber-300 hover:underline"
                  >
                    Ubicar
                  </button>
                </div>
                <div className="mt-1.5 flex items-center gap-3 text-stone-300 tabular-nums">
                  <span>
                    Confianza:{' '}
                    <strong
                      className={
                        selectedPref.trustScore >= 60
                          ? 'text-emerald-300'
                          : selectedPref.trustScore <= 35
                            ? 'text-rose-300'
                            : 'text-amber-200'
                      }
                    >
                      {selectedPref.trustScore}/100
                    </strong>
                  </span>
                  <span>
                    Valora:{' '}
                    <strong className="text-stone-100">
                      {selectedPref.preferredResources
                        .map((r) => r.toUpperCase())
                        .join(', ')}
                    </strong>
                  </span>
                </div>
                <div className="mt-1 text-stone-400 leading-snug">
                  Meta propia: {selectedPref.autonomousGoal}
                </div>
              </div>
            )}

            {/* Envoy Node selector */}
            <label className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold text-stone-400">
                Tropa / Nodo emisario ({livingNodes.length} vivos)
              </span>
              <select
                value={resolvedNode?.id ?? ''}
                onChange={(e) => setSelectedNodeId(e.target.value)}
                className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-stone-100 outline-none focus:border-amber-400/60"
              >
                {livingNodes.map((n) => {
                  const bonus = getEnvoyProfessionBonus(n.profession);
                  const arc = getNpcPersonalityFromCard(n.cardNumber);
                  return (
                    <option key={n.id} value={n.id}>
                      #{n.cardNumber} {n.name} · {arc.archetypeTitle} ({arc.gladiatorClass}) ·{' '}
                      {PROFESSION_LABELS[n.profession]} (+{bonus.bonusPct}%)
                    </option>
                  );
                })}
              </select>
            </label>

            {envoyBonus && resolvedNodeArcano && (
              <div className="flex flex-col gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-[10px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1 text-stone-200 truncate">
                    <Shield className="h-3 w-3 shrink-0" style={{ color: resolvedNodeArcano.accentHex }} />
                    <strong style={{ color: resolvedNodeArcano.accentHex }}>
                      {resolvedNodeArcano.archetypeTitle}
                    </strong>
                    <span className="text-stone-400">· {resolvedNodeArcano.gladiatorClass}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-amber-200 tabular-nums">
                    +{envoyBonus.bonusPct}% pers.
                  </span>
                </div>
                <div className="text-[9.5px] text-stone-300 leading-snug">
                  <span className="text-cyan-200 font-semibold">{resolvedNodeArcano.donTitle}:</span>{' '}
                  {resolvedNodeArcano.donDesc}
                </div>
              </div>
            )}

            {/* Treaty type */}
            <label className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold text-stone-400">
                Tratado a negociar
              </span>
              <select
                value={proposalType}
                onChange={(e) =>
                  setProposalType(e.target.value as DiplomaticProposalType)
                }
                className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-stone-100 outline-none focus:border-amber-400/60"
              >
                {(
                  Object.keys(PROPOSAL_TYPE_LABELS) as DiplomaticProposalType[]
                ).map((k) => (
                  <option key={k} value={k}>
                    {PROPOSAL_TYPE_LABELS[k].label}
                  </option>
                ))}
              </select>
            </label>

            {/* Message */}
            <label className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold text-stone-400">
                Mensaje que llevará el emisario
              </span>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={220}
                placeholder="Escribe los términos o saludo diplomático..."
                className="resize-none rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-stone-100 outline-none focus:border-amber-400/60"
              />
            </label>

            <button
              type="submit"
              disabled={!resolvedNode || !resolvedKingdom || !message.trim()}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-[11px] font-bold text-stone-950 shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Handshake className="h-3.5 w-3.5" />
              <span>
                Despachar Emisario 3D
                {isSynergyMatch ? ' (Sinergia)' : ''}
              </span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: CHARLAS Y TRATADOS */}
      {tab === 'charlas' && (
        <div className="flex flex-col gap-2">
          {treatyTalks.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#12161f]/90 p-4 text-center text-[11px] text-stone-400">
              Aún no hay charlas diplomáticas registradas. Envía un emisario o espera a que un reino envíe uno a tu capital.
            </div>
          ) : (
            treatyTalks.map((talk) => {
              const outcomeStyles =
                talk.outcome === 'aceptado'
                  ? 'border-emerald-400/35 bg-emerald-950/35 text-emerald-200'
                  : talk.outcome === 'contrapropuesta'
                    ? 'border-amber-400/35 bg-amber-950/35 text-amber-200'
                    : 'border-rose-400/35 bg-rose-950/35 text-rose-200';
              return (
                <div
                  key={talk.id}
                  className="rounded-xl border border-white/10 bg-[#12161f]/95 p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: talk.accentCss }}
                        />
                        <span className="truncate text-[11px] font-bold text-stone-100">
                          {talk.kingdomName}
                        </span>
                        <span className="text-[10px] text-stone-500">
                          {talk.direction === 'npc-to-player'
                            ? '· Emisario entrante'
                            : '· Tu emisario'}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10px] text-stone-400">
                        {PROPOSAL_TYPE_LABELS[talk.proposalType].label} ·{' '}
                        {talk.envoyName} ({PROFESSION_LABELS[talk.envoyProfession]}) ·{' '}
                        {talk.ts}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${outcomeStyles}`}
                      >
                        {talk.outcome}
                      </span>
                      <span className="text-[9px] text-stone-400 tabular-nums">
                        {talk.trustDelta >= 0 ? `+${talk.trustDelta}` : talk.trustDelta} conf.
                      </span>
                    </div>
                  </div>

                  {/* Conversation turns */}
                  <div className="mt-2 flex flex-col gap-1.5 border-t border-white/10 pt-2">
                    {talk.turns.map((turn, idx) => (
                      <div
                        key={idx}
                        className={`rounded-lg px-2 py-1.5 text-[11px] leading-snug ${
                          turn.speakerRole === 'guia'
                            ? 'bg-teal-950/40 text-teal-100 border border-teal-400/20'
                            : turn.speakerRole === 'reino'
                              ? 'bg-white/5 text-stone-100 border border-white/10'
                              : 'bg-amber-950/30 text-amber-100 border border-amber-400/20'
                        }`}
                      >
                        <div className="mb-0.5 text-[9px] font-bold uppercase tracking-wider opacity-75">
                          {turn.speakerName}
                        </div>
                        <div>{turn.text}</div>
                      </div>
                    ))}
                  </div>

                  {talk.counterOfferNote && (
                    <div className="mt-1.5 rounded bg-amber-500/10 px-2 py-1 text-[10px] text-amber-200">
                      Contrapropuesta: {talk.counterOfferNote}
                    </div>
                  )}

                  <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-stone-400">
                    <span className="truncate">
                      Aprendizaje: {talk.learnedLesson}
                    </span>
                    <button
                      type="button"
                      onClick={() => onPlayTalkAudio(talk)}
                      className="flex shrink-0 items-center gap-1 rounded bg-white/10 px-2 py-1 text-[10px] font-semibold text-stone-100 hover:bg-white/20"
                      title="Reproduce en orden: Emisario → Reino → IA Guía"
                    >
                      <Volume2 className="h-3 w-3 text-teal-300" />
                      Escuchar voces
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: NPCs INTELIGENTES */}
      {tab === 'npcs' && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between rounded-xl border border-violet-400/25 bg-violet-950/25 px-2.5 py-2">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-violet-100">
                Mentes Autónomas con IA
              </div>
              <div className="text-[10px] text-violet-200/75">
                Observan el mapa real, aprenden hábitos y opinan por sí solas.
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleAutoNpcLearning}
              className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                autoNpcLearning
                  ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                  : 'bg-white/10 text-stone-300'
              }`}
            >
              Auto: {autoNpcLearning ? 'ON' : 'OFF'}
            </button>
          </div>

          {smartNpcs.map((npc) => {
            const busy = npcLearningBusyId === npc.id;
            return (
              <div
                key={npc.id}
                className="rounded-xl border border-white/10 bg-[#12161f]/95 p-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: npc.accentCss }}
                      />
                      <span className="truncate text-[11px] font-bold text-stone-100">
                        {npc.name}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[10px] text-stone-400">
                      {npc.homeKingdomName} · {PROFESSION_LABELS[npc.profession]} ·{' '}
                      Hábito: <span className="text-stone-200">{HABIT_LABELS[npc.currentHabit] ?? npc.currentHabit}</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <div className="text-[10px] font-bold text-violet-200">
                      Nv. {npc.knowledgeLevel}
                    </div>
                    <div
                      className={`text-[9px] font-semibold ${
                        npc.playerOpinion >= 0
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }`}
                    >
                      Opinión: {npc.playerOpinion >= 0 ? `+${npc.playerOpinion}` : npc.playerOpinion}
                    </div>
                  </div>
                </div>

                <div className="mt-1.5 rounded-lg bg-black/35 px-2 py-1.5 text-[11px] italic text-stone-200">
                  “{npc.lastThought}”
                </div>

                <div className="mt-1.5 text-[10px] text-stone-300">
                  <span className="text-stone-400">Meta: </span>
                  {npc.autonomousGoal}
                </div>

                {npc.learnedSkills.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {npc.learnedSkills.slice(-4).map((skill, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-white/5 px-1.5 py-0.5 text-[9px] text-stone-300 border border-white/10"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {npc.memoryLog.length > 0 && (
                  <div className="mt-1.5 border-t border-white/10 pt-1.5 text-[10px] text-stone-400">
                    <span className="text-violet-300 font-semibold">
                      Última lección ({npc.memoryLog[0].ts}):
                    </span>{' '}
                    {npc.memoryLog[0].lesson}
                  </div>
                )}

                <div className="mt-2 flex items-center justify-between">
                  <div className="h-1 flex-1 mr-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-violet-400 transition-all"
                      style={{ width: `${Math.min(100, npc.experiencePoints % 100)}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onTriggerNpcLearn(npc.id)}
                    className="flex shrink-0 items-center gap-1 rounded-lg bg-violet-500/20 px-2 py-1 text-[10px] font-semibold text-violet-200 hover:bg-violet-500/35 disabled:opacity-50"
                  >
                    <Zap className="h-3 w-3" />
                    {busy ? 'Aprendiendo...' : 'Aprender ahora'}
                    {!busy && <ChevronRight className="h-3 w-3" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
