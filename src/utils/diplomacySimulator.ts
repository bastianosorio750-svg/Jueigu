import { ScientificResourceKey, ScientificResources } from './quantumTech100';

export type DiplomaticProposalType =
  | 'tratado-comercial'
  | 'alianza-defensiva'
  | 'alto-el-fuego'
  | 'corredor-libre'
  | 'tributo-paz';

export interface DiplomaticOfferTerms {
  kingdomId: string;
  proposalType: DiplomaticProposalType;
  offerAuQ: number;
  offerResourceKey: ScientificResourceKey;
  offerResourceAmount: number;
  offerDones: number;
  escortGuarantee: boolean;
  tariffDiscountPct: number; // 0..30
}

export interface DiplomaticKingdomProfile {
  id: string;
  name: string;
  kingName: string;
  members: number;
  wallLevel: number;
  attackPct: number;
  gatheringPct: number;
  playStyle: string;
  score: number;
  currentStatus: 'neutral' | 'paz' | 'guerra';
  preferredResources: ScientificResourceKey[];
  warsDeclared: number;
  treatiesSigned: number;
}

export interface DiplomaticSimulationResult {
  acceptanceProbabilityPct: number;
  verdictLabel: 'Aceptación Muy Probable' | 'Negociable (Requiere Ajustes)' | 'Riesgo de Rechazo';
  projectedTrustDelta: number;
  newStatusOnSuccess: 'paz' | 'neutral';
  estimatedTradeIncomeAuQ: number;
  estimatedDefenseReductionPct: number;
  kingdomMotivation: string;
  counterOfferSuggestion: {
    label: string;
    recommendedAuQ: number;
    recommendedResourceAmount: number;
    recommendedDones: number;
    expectedAcceptancePct: number;
  };
  criteriaImpact: {
    resourceCostRating: number;  // 0..100 (higher = cheaper/better ROI)
    defenseGainRating: number;   // 0..100
    diplomacyGainRating: number; // 0..100
  };
}

export const PROPOSAL_TYPE_LABELS: Record<
  DiplomaticProposalType,
  { label: string; description: string; baseDifficulty: number }
> = {
  'tratado-comercial': {
    label: 'Tratado Comercial Mutuo',
    description: 'Intercambio prioritario de caravanas y reducción de riesgos en frontera.',
    baseDifficulty: 18,
  },
  'alianza-defensiva': {
    label: 'Alianza Defensiva Formal',
    description: 'Pacto de paz estable, apoyo ante emboscadas y tránsito libre por carreteras.',
    baseDifficulty: 32,
  },
  'alto-el-fuego': {
    label: 'Alto el Fuego Inmediato',
    description: 'Detiene hostilidades activas y restablece postura neutral verificable.',
    baseDifficulty: 38,
  },
  'corredor-libre': {
    label: 'Corredor Vial Protegido',
    description: 'Compromiso conjunto de escolta en carreteras con rebaja de peaje.',
    baseDifficulty: 22,
  },
  'tributo-paz': {
    label: 'Pacto de No Agresión con Tributo',
    description: 'Entrega directa de reservas para asegurar calma en la frontera.',
    baseDifficulty: 12,
  },
};

export function simulateDiplomaticNegotiation(
  target: DiplomaticKingdomProfile,
  terms: DiplomaticOfferTerms,
  playerState: {
    resources: ScientificResources;
    donesBalance: number;
    playerStrengthScore: number;
    playerWallLevel: number;
  }
): DiplomaticSimulationResult {
  const proposalMeta = PROPOSAL_TYPE_LABELS[terms.proposalType];

  const isPreferredResource = target.preferredResources.includes(terms.offerResourceKey);
  const resourceSynergyMult = isPreferredResource ? 1.45 : 1.0;

  const strengthRatio =
    playerState.playerStrengthScore / Math.max(120, target.score);
  const deterrenceBonus = Math.max(-12, Math.min(22, Math.round((strengthRatio - 0.85) * 28)));

  const statusPenalty =
    target.currentStatus === 'guerra'
      ? -28 - target.warsDeclared * 4
      : target.currentStatus === 'paz'
        ? 18
        : 0;

  const styleMod =
    target.playStyle.includes('Mercantil')
      ? terms.proposalType === 'tratado-comercial' || terms.proposalType === 'corredor-libre'
        ? 16
        : 6
      : target.playStyle.includes('Militar')
        ? terms.escortGuarantee
          ? 12
          : -8
        : target.playStyle.includes('Fortificador')
          ? terms.proposalType === 'alianza-defensiva'
            ? 14
            : 4
          : 8;

  const offerPower =
    terms.offerAuQ * 0.24 +
    terms.offerResourceAmount * 0.35 * resourceSynergyMult +
    terms.offerDones * 0.42 +
    (terms.escortGuarantee ? 11 : 0) +
    terms.tariffDiscountPct * 0.55;

  const rawProb =
    56 -
    proposalMeta.baseDifficulty +
    deterrenceBonus +
    statusPenalty +
    styleMod +
    offerPower;

  const acceptanceProbabilityPct = Math.max(6, Math.min(98, Math.round(rawProb)));

  const verdictLabel: DiplomaticSimulationResult['verdictLabel'] =
    acceptanceProbabilityPct >= 72
      ? 'Aceptación Muy Probable'
      : acceptanceProbabilityPct >= 44
        ? 'Negociable (Requiere Ajustes)'
        : 'Riesgo de Rechazo';

  const newStatusOnSuccess: 'paz' | 'neutral' =
    terms.proposalType === 'alto-el-fuego' && target.currentStatus === 'guerra'
      ? 'neutral'
      : 'paz';

  const estimatedTradeIncomeAuQ = Math.round(
    (terms.proposalType === 'tratado-comercial' ? 135 : 85) *
      (1 + target.gatheringPct / 140) *
      (1 - terms.tariffDiscountPct / 150)
  );

  const estimatedDefenseReductionPct =
    target.currentStatus === 'guerra'
      ? 24
      : terms.proposalType === 'alianza-defensiva'
        ? 18
        : 10;

  let kingdomMotivation = `${target.name} (${target.playStyle}) valora especialmente ${
    target.preferredResources.map((r) => r.toUpperCase()).join(', ') || 'Au-Q y estabilidad'
  }.`;
  if (target.currentStatus === 'guerra') {
    kingdomMotivation = `${target.name} mantiene hostilidad activa (${target.warsDeclared} guerra/s). Necesita disuasión militar o compensación en ${
      target.preferredResources[0]?.toUpperCase() ?? 'Au-Q'
    } y Dones.`;
  } else if (target.playStyle.includes('Mercantil')) {
    kingdomMotivation = `${target.name} prioriza rutas seguras y rebajas de peaje para multiplicar sus entregas.`;
  }

  const gapTo78 = Math.max(0, 78 - acceptanceProbabilityPct);
  const recommendedAuQ = Math.round(terms.offerAuQ + gapTo78 * 1.4);
  const recommendedResourceAmount = Math.round(
    terms.offerResourceAmount + (isPreferredResource ? gapTo78 * 0.8 : gapTo78 * 1.1)
  );
  const recommendedDones = Math.round(terms.offerDones + (target.currentStatus === 'guerra' ? gapTo78 * 0.7 : 0));

  const totalResourceOutlay =
    terms.offerAuQ + terms.offerResourceAmount * 1.2 + terms.offerDones * 1.5;
  const availableBudget =
    playerState.resources.auQ +
    (playerState.resources[terms.offerResourceKey] ?? 0) +
    playerState.donesBalance;
  const costRatio = totalResourceOutlay / Math.max(100, availableBudget);

  const resourceCostRating = Math.max(10, Math.min(98, Math.round(94 - costRatio * 120)));
  const defenseGainRating = Math.max(
    18,
    Math.min(
      98,
      Math.round(
        45 +
          estimatedDefenseReductionPct * 1.6 +
          (terms.escortGuarantee ? 14 : 0) +
          (target.currentStatus === 'guerra' ? 18 : 0)
      )
    )
  );
  const diplomacyGainRating = Math.max(
    15,
    Math.min(
      99,
      Math.round(acceptanceProbabilityPct * 0.75 + (terms.proposalType === 'alianza-defensiva' ? 24 : 16))
    )
  );

  return {
    acceptanceProbabilityPct,
    verdictLabel,
    projectedTrustDelta:
      acceptanceProbabilityPct >= 50
        ? Math.round(14 + offerPower * 0.35)
        : -6,
    newStatusOnSuccess,
    estimatedTradeIncomeAuQ,
    estimatedDefenseReductionPct,
    kingdomMotivation,
    counterOfferSuggestion: {
      label:
        gapTo78 <= 4
          ? 'Términos óptimos: listo para firmar.'
          : `Contrapropuesta sugerida: ${recommendedAuQ} Au-Q + ${recommendedResourceAmount} ${terms.offerResourceKey.toUpperCase()}${
              recommendedDones > 0 ? ` + ${recommendedDones} Dones` : ''
            }`,
      recommendedAuQ,
      recommendedResourceAmount,
      recommendedDones,
      expectedAcceptancePct: Math.min(96, acceptanceProbabilityPct + gapTo78),
    },
    criteriaImpact: {
      resourceCostRating,
      defenseGainRating,
      diplomacyGainRating,
    },
  };
}
