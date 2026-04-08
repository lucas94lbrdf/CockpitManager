// ════════════════════════════════════════════════════════════
//  F1 COCKPIT MANAGER v4 — NEGOTIATION SYSTEM
// ════════════════════════════════════════════════════════════
//
//  Calcula atratividade da equipe, exigências do piloto,
//  probabilidade de aceitação e geração de contra-propostas.
// ════════════════════════════════════════════════════════════

import { CL } from './helpers';

/**
 * Calcula a atratividade de uma equipe (0–100).
 * Baseado em: desempenho do carro, posição no campeonato, 
 * investimento em desenvolvimento e orçamento restante.
 */
export function calcTeamAttractiveness(team, G) {
  const carPerf = (team.car + team.aero + team.pwr) / 3;

  // Bônus por posição no campeonato
  const tPtsArr = Object.entries(G.tPts).sort((a, b) => b[1] - a[1]);
  const champPos = tPtsArr.findIndex(([id]) => id === team.id) + 1;
  const champBonus = champPos <= 3 ? (4 - champPos) * 4 : champPos <= 5 ? 2 : 0;

  // Bônus por desenvolvimento feito
  const devTotal =
    G.dev.d1.aero + G.dev.d1.pwr + G.dev.d1.rel +
    G.dev.d2.aero + G.dev.d2.pwr + G.dev.d2.rel;
  const devBonus = devTotal * 0.2;

  // Bônus por orçamento saudável
  const budgetHealth = ((G.budgetCap - G.spent) / G.budgetCap) * 5;

  return CL(Math.round(carPerf + champBonus + devBonus + budgetHealth), 0, 100);
}

/**
 * Calcula o salário esperado pelo piloto (em $M).
 * Pilotos top esperam muito mais que pilotos medianos.
 */
export function calcExpectedSalary(driver) {
  if (driver.status === "pay_driver") return 1;
  if (driver.status === "academy") return Math.max(1, Math.round(driver.sk * 0.05));

  const skillFactor = driver.sk * 0.45;
  const marketFactor = driver.marketVal * 0.2;
  const ageFactor = driver.age >= 35 ? -3 : driver.age <= 23 ? -2 : 0;
  return Math.max(1, Math.round(skillFactor + marketFactor + ageFactor));
}

/**
 * Calcula o contrato mínimo que o piloto aceita (em anos).
 */
export function calcMinContractYears(driver) {
  if (driver.status === "pay_driver" || driver.status === "academy") return 1;
  if (driver.age >= 36) return 1;
  if (driver.sk >= 90) return 2; // Tops exigem pelo menos 2 anos
  if (driver.sk >= 80) return 1;
  return 1;
}

/**
 * Gera as exigências do piloto para a negociação.
 */
export function calcDriverDemands(driver, teamAttr) {
  const expectedSal = calcExpectedSalary(driver);
  const minYears = calcMinContractYears(driver);
  const maxYears = driver.age >= 36 ? 2 : driver.age >= 32 ? 3 : 5;

  // Quanto o piloto "quer" baseado na diferença de nível
  const skillGap = driver.sk - teamAttr;
  const salaryPremium = skillGap > 0 ? Math.round(skillGap * 0.4) : 0;

  return {
    expectedSalary: expectedSal,
    minimumSalary: Math.max(1, Math.round(expectedSal * 0.7)),
    idealSalary: expectedSal + salaryPremium,
    minYears,
    maxYears,
    wantsFirstDriver: driver.sk >= 88,
    isPayDriver: driver.status === "pay_driver",
    isAcademy: driver.status === "academy",
  };
}

/**
 * Calcula a probabilidade de aceitação (0–100) baseada na proposta.
 * 
 * @param {object} driver    - Dados do piloto
 * @param {object} team      - Equipe do jogador
 * @param {object} G         - Estado global do jogo
 * @param {object} offer     - { salary, years, bonus, role: 'first'|'second'|'equal' }
 * @returns {number}         - Probabilidade 0–100
 */
export function calcAcceptance(driver, team, G, offer) {
  const teamAttr = calcTeamAttractiveness(team, G);
  const demands = calcDriverDemands(driver, teamAttr);
  const skillGap = driver.sk - teamAttr;

  // ── BASE: quanto maior o gap (piloto > equipe), menor a chance ──
  let prob = 75 - skillGap * 2.5;

  // ── SALÁRIO ──
  const salaryRatio = offer.salary / Math.max(1, demands.expectedSalary);
  if (salaryRatio >= 2.0) prob += 25;
  else if (salaryRatio >= 1.5) prob += 18;
  else if (salaryRatio >= 1.2) prob += 10;
  else if (salaryRatio >= 1.0) prob += 5;
  else if (salaryRatio >= 0.8) prob -= 10;
  else if (salaryRatio >= 0.6) prob -= 25;
  else prob -= 40;

  // ── BÔNUS DE ASSINATURA ──
  prob += Math.min(15, offer.bonus * 0.8);

  // ── DURAÇÃO DO CONTRATO ──
  if (offer.years < demands.minYears) prob -= 20;
  if (offer.years > demands.maxYears) prob -= 10;
  // Pilotos preferem estabilidade mas não demais
  if (offer.years >= 2 && offer.years <= 3) prob += 5;

  // ── PAPEL NA EQUIPE ──
  if (demands.wantsFirstDriver) {
    if (offer.role === "first") prob += 12;
    else if (offer.role === "equal") prob += 3;
    else prob -= 18; // Piloto top como segundo = ofensa
  } else {
    if (offer.role === "first") prob += 8;
    else if (offer.role === "equal") prob += 5;
    // Ser segundo não incomoda tanto pilotos menos estabelecidos
  }

  // ── IDADE ── Pilotos velhos são mais flexíveis
  if (driver.age >= 36) prob += 18;
  else if (driver.age >= 33) prob += 10;
  else if (driver.age >= 30) prob += 5;

  // ── MORAL ── Moral baixa = quer sair
  if (driver.mor < 50) prob += 20;
  else if (driver.mor < 65) prob += 10;
  else if (driver.mor > 85) prob -= 5; // Feliz onde está

  // ── STATUS ESPECIAL ──
  if (driver.status === "pay_driver") prob += 40; // Pagam para correr
  if (driver.status === "academy") prob += 35;    // Programa junior, obedece
  if (driver.status === "free") prob += 12;       // Sem contrato, quer voltar
  if (driver.status === "veteran") prob += 15;    // Quer última chance

  // ── PILOTO EM GRID de outra equipe = mais difícil ──
  if (driver.status === "grid") {
    prob -= 10;
    // Se contrato atual é longo, ainda mais difícil
    if (driver.contract > G.season + 1) prob -= 15;
  }

  return CL(Math.round(prob), 0, 99); // Nunca 100% garantido
}

/**
 * Retorna a "disposição" textual e cor baseada na probabilidade.
 */
export function getDispositionLabel(prob) {
  if (prob >= 85) return { text: "🟢 Muito interessado!", color: "#00d46a" };
  if (prob >= 70) return { text: "🟢 Interessado", color: "#00d46a" };
  if (prob >= 55) return { text: "🟡 Disposto a ouvir", color: "#ffc800" };
  if (prob >= 40) return { text: "🟠 Hesitante", color: "#ff7700" };
  if (prob >= 25) return { text: "🔴 Pouco interesse", color: "#e8002d" };
  if (prob >= 10) return { text: "🔴 Quase impossível", color: "#e8002d" };
  return { text: "⛔ Não vai aceitar", color: "#660015" };
}

/**
 * Tenta enviar a proposta. Rola os dados contra a probabilidade.
 * Retorna: "accepted" | "rejected" | "counter"
 * 
 * Counter-offer acontece quando prob está entre 25-60% e o piloto
 * acha que poderia aceitar com melhores condições.
 */
export function sendOffer(driver, team, G, offer) {
  const prob = calcAcceptance(driver, team, G, offer);
  const roll = Math.random() * 100;

  if (roll < prob) {
    return { result: "accepted", prob };
  }

  // Chance de contra-proposta se prob entre 20-65%
  if (prob >= 20 && prob <= 65 && Math.random() < 0.6) {
    const demands = calcDriverDemands(driver, calcTeamAttractiveness(team, G));
    const counterSalary = Math.max(
      offer.salary + 3,
      Math.round(demands.idealSalary * 1.2)
    );
    const counterBonus = Math.max(offer.bonus + 2, Math.round(driver.marketVal * 0.2));
    const counterYears = Math.max(demands.minYears, Math.min(offer.years, demands.maxYears));

    return {
      result: "counter",
      prob,
      counter: {
        salary: counterSalary,
        bonus: counterBonus,
        years: counterYears,
        role: demands.wantsFirstDriver ? "first" : offer.role,
      },
    };
  }

  return { result: "rejected", prob };
}

/**
 * Gera uma mensagem de resultado de negociação para o feed de notícias.
 */
export function getNegotiationMessage(driver, result, offer) {
  const name = `${driver.f} ${driver.name}`;
  switch (result) {
    case "accepted":
      return `✅ ${name} aceitou a proposta! Salário: $${offer.salary}M/ano, ${offer.years} anos, bônus: $${offer.bonus}M.`;
    case "rejected":
      return `❌ ${name} rejeitou a proposta. Não tem interesse nas condições oferecidas.`;
    case "counter":
      return `🤝 ${name} fez uma contra-proposta! Quer renegociar as condições.`;
    default:
      return `📋 Negociação com ${name} encerrada.`;
  }
}
