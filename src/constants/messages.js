// ════════════════════════════════════════════════════════════
//  F1 COCKPIT MANAGER v4 — RACE & DRAMA MESSAGES
// ════════════════════════════════════════════════════════════

export const RACE_MSGS = [
  "{d} ultrapassa {d2} na curva {c}!",
  "{d} defende contra {d2}!",
  "⚡ VOLTA RÁPIDA — {d}!",
  "{d} trava pneus na curva {c}!",
  "{d} abre DRS contra {d2}!",
  '📻 "{d}: Pneus mortos!"',
  "{d} erra curva {c}!",
  "🔥 Roda a roda: {d} vs {d2}!",
  '📻 Eng→{d}: "Ritmo bom."',
  "{d}: vibração traseira.",
  '📻 "{d}: Falta potência..."',
  "{d} ultrapassa {d2} na reta!",
];

export const SAFETY_MSGS = [
  "🟡 SAFETY CAR!",
  "🟡 VSC — incidente curva {c}.",
  "🟡 SC após {d} bater!",
];

export const DRAMA_MSGS = [
  { t: "{d1} e {d2} discutem!", m1: -10, m2: -8 },
  { t: "{d1} critica estratégia.", m1: -6, m2: 0 },
  { t: "{d1} motivacional!", m1: 10, m2: 5 },
  { t: "Upgrade funciona!", m1: 8, m2: 8 },
  { t: "{d1} se recusa ordem.", m1: -8, m2: -12 },
  { t: "FIA investiga {team}!", m1: -5, m2: -5, fr: 5 },
  { t: "{d1} com dores.", m1: -12, m2: 0 },
  { t: "{d1} pódio! Moral alta!", m1: 15, m2: 8 },
];
