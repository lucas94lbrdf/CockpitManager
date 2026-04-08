// ════════════════════════════════════════════════════════════
//  F1 COCKPIT MANAGER v4 — SPONSOR NEGOTIATION ENGINE
// ════════════════════════════════════════════════════════════

import { CL } from './helpers';

// ── Verifica se um requisito está sendo cumprido ──
export function checkReq(req, G, driverId = null) {
  const tPtsArr = Object.entries(G.tPts).sort((a, b) => b[1] - a[1]);
  const champPos = tPtsArr.findIndex(([id]) => id === G.tid) + 1;

  const dPtsArr = Object.entries(G.dPts).sort((a, b) => b[1] - a[1]);
  const driverPos = driverId
    ? dPtsArr.findIndex(([id]) => +id === driverId) + 1
    : null;

  switch (req) {
    case "top3_champ":  return champPos <= 3;
    case "top5_champ":  return champPos <= 5;
    case "top8_champ":  return champPos <= 8;
    case "any_champ":   return true;
    case "none":        return true;
    // Driver-specific
    case "podium_race": return driverPos !== null && driverPos <= 10; // simplified: top 10 in drivers
    case "win_race":    return driverPos !== null && driverPos <= 5;
    case "points_race": return driverPos !== null && driverPos <= 15;
    default:            return true;
  }
}

// ── Calcula o valor efetivo do patrocínio (base + bônus - penalidades) ──
export function calcSponsorValue(sponsor, G, driverId = null) {
  const base = sponsor.baseVal || sponsor.val || 0;
  const bonusEarned = sponsor.bonusEarned || 0;
  const penaltyApplied = sponsor.penaltyApplied || false;

  const penalty = penaltyApplied && !checkReq(sponsor.req, G, driverId)
    ? Math.round(base * (sponsor.penalty / 100))
    : 0;

  return Math.max(0, base + bonusEarned - penalty);
}

// ── Calcula status do contrato ──
export function getSponsorStatus(sponsor, G, driverId = null) {
  const reqMet = checkReq(sponsor.req, G, driverId);
  const bonusReqMet = checkReq(sponsor.bonusReq, G, driverId);
  const halfSeason = G.ri >= 11; // após a metade da temporada

  if (!reqMet && halfSeason && sponsor.req !== "none") {
    return { status: "at_risk", label: "⚠️ EM RISCO", color: "#ff7700" };
  }
  if (!reqMet && !halfSeason && sponsor.req !== "none") {
    return { status: "pending", label: "🕐 Pendente", color: "#ffc800" };
  }
  if (bonusReqMet && sponsor.bonus > 0) {
    return { status: "bonus", label: "🌟 Com bônus", color: "#00d46a" };
  }
  return { status: "ok", label: "✅ OK", color: "#00d46a" };
}

// ── Calcula probabilidade de aceitar proposta de patrocínio ──
// offer: { proposedVal, years, exclusivity }
export function calcSponsorAcceptance(sponsor, G, offer, isDriverSponsor = false) {
  const tPtsArr = Object.entries(G.tPts).sort((a, b) => b[1] - a[1]);
  const champPos = tPtsArr.findIndex(([id]) => id === G.tid) + 1;
  const reqMet = checkReq(sponsor.req, G);

  let prob = 50; // base

  // ── Posição no campeonato (quanto melhor, maior o interesse) ──
  if (sponsor.tier === "S") {
    prob += champPos <= 3 ? 30 : champPos <= 5 ? 10 : champPos <= 8 ? -10 : -25;
  } else if (sponsor.tier === "A") {
    prob += champPos <= 3 ? 20 : champPos <= 5 ? 15 : champPos <= 8 ? 5 : -10;
  } else if (sponsor.tier === "B") {
    prob += champPos <= 5 ? 15 : champPos <= 8 ? 10 : 5;
  } else { // C
    prob += 15; // Fácil de fechar
  }

  // ── Requisito sendo cumprido ──
  if (reqMet) prob += 15;
  else if (sponsor.req === "none") prob += 10;
  else prob -= 20;

  // ── Valor proposto vs. baseVal ──
  const ratio = offer.proposedVal / (sponsor.baseVal || 1);
  if (ratio >= 1.2) prob += 20;
  else if (ratio >= 1.0) prob += 10;
  else if (ratio >= 0.8) prob -= 5;
  else prob -= 20;

  // ── Duração do contrato (patroc prefere contratos mais longos) ──
  if (offer.years >= sponsor.duration) prob += 8;
  else prob -= 10;

  // ── Exclusividade ──
  if (offer.exclusivity) prob -= 15; // patrocinador não quer exclusividade — caro

  // ── Estágio da temporada (mais difícil fechar perto do fim) ──
  if (G.ri > 16) prob -= 15;
  else if (G.ri > 10) prob -= 5;

  return CL(Math.round(prob), 5, 95);
}

// ── Gera contra-proposta do patrocinador ──
export function generateSponsorCounter(sponsor, G, offer) {
  const minAcceptable = Math.round(sponsor.baseVal * 0.85);
  const ideal = sponsor.baseVal;

  return {
    proposedVal: Math.max(minAcceptable, Math.min(ideal, offer.proposedVal + 2)),
    years: Math.max(sponsor.duration, offer.years),
    exclusivity: false,
  };
}

// ── Gera label de tier ──
export function getTierLabel(tier) {
  switch (tier) {
    case "S": return { label: "TÍTULO", color: "#ffd700", bg: "#ffd70020" };
    case "A": return { label: "PRINCIPAL", color: "#c0c0c0", bg: "#c0c0c020" };
    case "B": return { label: "SECUNDÁRIO", color: "#cd7f32", bg: "#cd7f3220" };
    default:  return { label: "MENOR", color: "#888", bg: "#88888815" };
  }
}

// ── Processa bônus e penalidades ao final da temporada ──
// Chamado em SeasonEnd — retorna { newsItems, budgetDelta }
export function processSponsorEndOfSeason(G) {
  const news = [];
  let budgetDelta = 0;

  const processGroup = (sponsors, label, driverId = null) => {
    sponsors.forEach((sp) => {
      const reqMet = checkReq(sp.req, G, driverId);
      const bonusMet = checkReq(sp.bonusReq, G, driverId);

      if (!reqMet && sp.penalty > 0) {
        const pen = Math.round((sp.baseVal || 0) * (sp.penalty / 100));
        budgetDelta -= pen;
        news.push({ t: "sponsor", text: `😥 ${sp.name} (${label}) aplicou penalidade de $${pen}M por não cumprir meta: "${sp.reqLabel}".` });
      } else if (reqMet && sp.req !== "none") {
        news.push({ t: "sponsor", text: `✅ ${sp.name} (${label}) meta cumprida! Contrato renovado automaticamente.` });
      }

      if (bonusMet && sp.bonus > 0) {
        budgetDelta += sp.bonus;
        news.push({ t: "sponsor", text: `🌟 ${sp.name} (${label}) bônus de performance: +$${sp.bonus}M!` });
      }
    });
  };

  processGroup(G.teamSponsors.filter((s) => s.active), "equipe");
  processGroup(G.driverSponsors.d1.filter((s) => s.active), "D1", G.teams.find(t => t.id === G.tid)?.d[0]);
  processGroup(G.driverSponsors.d2.filter((s) => s.active), "D2", G.teams.find(t => t.id === G.tid)?.d[1]);

  return { news, budgetDelta };
}
