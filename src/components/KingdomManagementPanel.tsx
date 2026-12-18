import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Package,
  Shield,
  Swords,
  Truck,
  UserPlus,
} from 'lucide-react';
import { RESOURCE_SPECS, ScientificResources } from '../utils/quantumTech100';

export type GuardAssignment =
  | 'libre'
  | 'patrulla-ruta'
  | 'escolta-caravana'
  | 'reserva-capital';

export interface MilitaryGuardUnitSnapshot {
  id: string;
  name: string;
  cardNumber: number;
  professionLabel: string;
  hp: number;
  maxHp: number;
  weaponLevel: number;
  weaponName: string;
  attackPower: number;
  combatWins: number;
  x: number;
  z: number;
  guardAssignment: GuardAssignment;
  isAlive: boolean;
}

export interface ProductionStatsSummary {
  donesPerMin: number;
  auQPerMin: number;
  deliveriesCount: number;
  deliveredResourcesTotal: number;
  activeTradeCaravans: number;
  deliveredContracts: number;
  interceptedContracts: number;
  ambushesRepelled: number;
  guardCoveragePct: number;
  activeGuardsCount: number;
  wallFortLevel: number;
  wallDefensePct: number;
}

interface KingdomManagementPanelProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  kingdomName: string | null;
  resources: ScientificResources;
  donesBalance: number;
  production: ProductionStatsSummary;
  militaryUnits: MilitaryGuardUnitSnapshot[];
  onAssignGuardRole: (nodeId: string | 'ALL', role: GuardAssignment) => void;
  onRecruitGuard: () => void;
  onFocusUnit: (x: number, z: number) => void;
  onOpenMiReinoMilitares: () => void;
  autoSupplyActive: boolean;
  onToggleAutoSupply: () => void;
}

const ROLE_LABELS: Record<GuardAssignment, string> = {
  'patrulla-ruta': 'Patrulla Vial',
  'escolta-caravana': 'Escolta Caravana',
  'reserva-capital': 'Guardia Capital',
  libre: 'Libre',
};

export function KingdomManagementPanel({
  isOpen,
  onToggleOpen,
  kingdomName,
  resources,
  donesBalance,
  production,
  militaryUnits,
  onAssignGuardRole,
  onRecruitGuard,
  onFocusUnit,
  onOpenMiReinoMilitares,
  autoSupplyActive,
  onToggleAutoSupply,
}: KingdomManagementPanelProps) {
  const [sectionView, setSectionView] = useState<'todo' | 'recursos' | 'militar'>('todo');

  const resourceBreakdown = useMemo(() => {
    const entries = RESOURCE_SPECS.map((spec) => {
      const value = Math.max(0, Math.round(resources[spec.key] ?? 0));
      return {
        ...spec,
        value,
      };
    });
    const totalVault = entries.reduce((sum, item) => sum + item.value, 0);
    return {
      totalVault,
      rows: entries.map((item) => ({
        ...item,
        pct: totalVault > 0 ? Math.round((item.value / totalVault) * 1000) / 10 : 0,
      })),
    };
  }, [resources]);

  const aliveUnits = useMemo(
    () => militaryUnits.filter((u) => u.isAlive),
    [militaryUnits]
  );

  const guardsOnRouteCount = useMemo(
    () =>
      aliveUnits.filter(
        (u) =>
          u.guardAssignment === 'patrulla-ruta' ||
          u.guardAssignment === 'escolta-caravana'
      ).length,
    [aliveUnits]
  );

  return (
    <aside
      aria-label="Panel retráctil de gestión del reino"
      className="pointer-events-none flex max-h-full items-start justify-end"
    >
      {/* Collapsed Retract Tab Handle (desktop/tablet convenience; top bar always shows Gestión button) */}
      {!isOpen && (
        <button
          type="button"
          onClick={onToggleOpen}
          title="Abrir panel de gestión del reino"
          className="pointer-events-auto hidden md:flex items-center gap-2 rounded-xl border border-amber-400/50 bg-[#050b18]/95 px-3 py-2 text-[11px] font-semibold text-amber-200 shadow-lg transition-colors hover:border-amber-300 hover:bg-[#091328] cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="h-3.5 w-3.5 text-amber-300 shrink-0" />
          <span>Gestión Reino</span>
          <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
            · {guardsOnRouteCount}/{aliveUnits.length}
          </span>
        </button>
      )}

      {/* Expanded Retractable Sidebar */}
      {isOpen && (
        <div className="pointer-events-auto flex max-h-full w-[min(340px,calc(100vw-1rem))] flex-col overflow-hidden rounded-2xl border border-slate-700/85 bg-[#050b18]/96 text-slate-100 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="truncate font-display text-xs font-bold text-amber-200">
                {kingdomName ?? 'Mi Reino'} · Gestión
              </div>
              <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-slate-400 tabular-nums">
                <span className="text-amber-300">
                  {Math.round(donesBalance).toLocaleString('es-ES')} dones
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300">
                  {guardsOnRouteCount} en rutas
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleOpen}
              title="Retraer sidebar"
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-300 hover:border-amber-400 hover:text-white cursor-pointer"
            >
              <span>Retraer</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>

          {/* Sub-navigation */}
          <div className="flex items-center gap-1 border-b border-slate-800/80 bg-[#040812] px-3 py-1.5 text-[10px] font-semibold">
            {(
              [
                ['todo', 'Vista Completa'],
                ['recursos', 'Recursos %'],
                ['militar', `Guardias (${aliveUnits.length})`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSectionView(k)}
                className={`flex-1 rounded-md px-2 py-1 text-center cursor-pointer whitespace-nowrap transition-colors ${
                  sectionView === k
                    ? 'bg-amber-600/85 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-3.5 overflow-y-auto px-3.5 py-3 text-[11px]">
            {/* 1. Resumen de Recursos con Porcentajes */}
            {(sectionView === 'todo' || sectionView === 'recursos') && (
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-display text-[11px] font-bold text-cyan-200">
                    <Package className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                    <span>Resumen de Recursos (%)</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                    Total {resourceBreakdown.totalVault.toLocaleString('es-ES')} u.
                  </span>
                </div>

                <div className="space-y-1.5 border-t border-slate-800/70 pt-2">
                  {resourceBreakdown.rows.map((r) => (
                    <div key={r.key} className="space-y-0.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-medium text-slate-200">
                          {r.label}
                        </span>
                        <span className="font-mono tabular-nums text-slate-300">
                          {r.value.toLocaleString('es-ES')}{' '}
                          <span className="font-bold text-cyan-200">
                            ({r.pct.toFixed(1)}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-1 w-full overflow-hidden rounded-sm bg-slate-800/90">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, Math.max(r.value > 0 ? 3 : 0, r.pct))}%`,
                            backgroundColor: r.colorCss,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 2. Cuadro de Estadísticas de Producción */}
            {(sectionView === 'todo' || sectionView === 'recursos') && (
              <section className="space-y-2 border-t border-slate-800/80 pt-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-display text-[11px] font-bold text-amber-200">
                    <Truck className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    <span>Cuadro de Producción y Comercio</span>
                  </div>
                </div>

                <table className="w-full border-collapse text-[10px]">
                  <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
                    <tr>
                      <td className="py-1 font-sans text-slate-400">
                        Dones / minuto
                      </td>
                      <td className="py-1 text-right font-bold text-amber-300">
                        +{production.donesPerMin.toFixed(1)}/min
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 font-sans text-slate-400">
                        Au-Q / minuto
                      </td>
                      <td className="py-1 text-right font-bold text-cyan-200">
                        +{production.auQPerMin.toFixed(1)}/min
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 font-sans text-slate-400">
                        Cargas depositadas
                      </td>
                      <td className="py-1 text-right text-emerald-300">
                        {production.deliveriesCount} ({production.deliveredResourcesTotal} u.)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 font-sans text-slate-400">
                        Caravanas comerciales
                      </td>
                      <td className="py-1 text-right text-slate-200">
                        {production.activeTradeCaravans} activas · {production.deliveredContracts} ok /{' '}
                        <span className="text-rose-300">
                          {production.interceptedContracts} robadas
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 font-sans text-slate-400">
                        Cobertura de guardia
                      </td>
                      <td className="py-1 text-right font-bold text-emerald-300">
                        {production.guardCoveragePct}% ({production.activeGuardsCount} en ruta)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 font-sans text-slate-400">
                        Muralla capital
                      </td>
                      <td className="py-1 text-right text-cyan-200">
                        Nv.{production.wallFortLevel}/5 ({production.wallDefensePct}% HP)
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Automated Supply Chain Assistant Widget */}
                <div className="mt-2.5 rounded-xl border border-indigo-500/45 bg-indigo-950/40 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-semibold text-indigo-200">
                      <Truck className="h-3.5 w-3.5 text-indigo-300 shrink-0" />
                      <span>Asistente de Suministro IA</span>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleAutoSupply}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        autoSupplyActive ? 'bg-indigo-600' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                          autoSupplyActive ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                  <div className="mt-1 text-[10px] text-slate-300">
                    {autoSupplyActive
                      ? 'Activo: Rutas y caravanas balanceadas automáticamente sin microgestión.'
                      : 'Inactivo: Las caravanas requieren despacho manual desde tratados.'}
                  </div>
                </div>
              </section>
            )}

            {/* 3. Lista de Unidades Militares para Protección de Rutas */}
            {(sectionView === 'todo' || sectionView === 'militar') && (
              <section className="space-y-2 border-t border-slate-800/80 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 font-display text-[11px] font-bold text-emerald-200">
                    <Shield className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                    <span>Unidades Militares · Rutas</span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenMiReinoMilitares}
                    className="text-[10px] font-semibold text-cyan-300 underline decoration-cyan-500/50 hover:text-cyan-200 cursor-pointer"
                  >
                    Submenú Militares
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={onRecruitGuard}
                    className="flex items-center justify-center gap-1 rounded-lg border border-emerald-500/60 bg-emerald-950/70 px-2 py-1.5 text-[10px] font-bold text-emerald-100 hover:bg-emerald-900 cursor-pointer"
                  >
                    <UserPlus className="h-3 w-3 shrink-0" />
                    <span>+ Reclutar Guardia</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAssignGuardRole('ALL', 'patrulla-ruta')}
                    className="flex items-center justify-center gap-1 rounded-lg border border-cyan-500/60 bg-cyan-950/70 px-2 py-1.5 text-[10px] font-bold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                  >
                    <Swords className="h-3 w-3 shrink-0" />
                    <span>Todas a Patrulla</span>
                  </button>
                </div>

                {aliveUnits.length === 0 ? (
                  <div className="rounded-lg border border-slate-800 bg-[#040914] p-2.5 text-[10px] text-slate-400">
                    Sin unidades militares activas. Recluta un guardia para custodiar tus carreteras y caravanas.
                  </div>
                ) : (
                  <div className="max-h-56 space-y-1.5 overflow-y-auto pr-0.5">
                    {aliveUnits.map((unit) => {
                      const hpPct =
                        unit.maxHp > 0
                          ? Math.round((unit.hp / unit.maxHp) * 100)
                          : 0;
                      return (
                        <div
                          key={unit.id}
                          className="rounded-lg border border-slate-800/90 bg-[#040914] p-2"
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="min-w-0">
                              <div className="truncate text-[11px] font-semibold text-slate-100">
                                {unit.name}{' '}
                                <span className="font-mono text-[10px] text-slate-400">
                                  #{unit.cardNumber}
                                </span>
                              </div>
                              <div className="font-mono text-[9px] text-slate-400 tabular-nums">
                                {ROLE_LABELS[unit.guardAssignment]} · HP {hpPct}% · ATQ {unit.attackPower}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onFocusUnit(unit.x, unit.z)}
                              title="Enfocar unidad"
                              className="rounded border border-slate-700 bg-slate-900 p-1 text-cyan-200 hover:border-cyan-400 cursor-pointer shrink-0"
                            >
                              <Crosshair className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="mt-1.5 grid grid-cols-4 gap-1 text-[9px] font-semibold">
                            {(
                              [
                                ['patrulla-ruta', 'Ruta'],
                                ['escolta-caravana', 'Escolta'],
                                ['reserva-capital', 'Capital'],
                                ['libre', 'Libre'],
                              ] as const
                            ).map(([roleKey, roleLbl]) => (
                              <button
                                key={roleKey}
                                type="button"
                                onClick={() => onAssignGuardRole(unit.id, roleKey)}
                                className={`rounded px-1 py-1 text-center cursor-pointer transition-colors ${
                                  unit.guardAssignment === roleKey
                                    ? roleKey === 'patrulla-ruta'
                                      ? 'bg-cyan-700 text-white'
                                      : roleKey === 'escolta-caravana'
                                        ? 'bg-emerald-700 text-white'
                                        : roleKey === 'reserva-capital'
                                          ? 'bg-amber-700 text-white'
                                          : 'bg-slate-700 text-white'
                                    : 'border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {roleLbl}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
