// ════════════════════════════════════════════════════════════
//  F1 COCKPIT MANAGER v4 — FINANCIAL ENGINE
// ════════════════════════════════════════════════════════════
//
//  Sistema financeiro completo:
//  - Previsão corrida-a-corrida
//  - Motor de crédito / credit scoring
//  - Geração dinâmica de empréstimos
//  - Consequências de déficit
// ════════════════════════════════════════════════════════════

import { CL, RI } from './helpers';
import { TRACKS, TEAMS_DATA } from '../constants';

// ── Prize money per constructors' position (per race, in $M) ──
const PRIZE_PER_RACE = [4.5, 3.8, 3.3, 2.9, 2.5, 2.2, 1.9, 1.7, 1.5, 1.3];

/**
 * Calcula a posição atual no campeonato de construtores (1-indexed).
 */
export function getConstructorsPosition(tid, G) {
  const sorted = Object.entries(G.tPts).sort((a, b) => b[1] - a[1]);
  const pos = sorted.findIndex(([id]) => id === tid);
  return pos >= 0 ? pos + 1 : 10;
}

/**
 * Calcula receita por corrida (em $M).
 */
export function calcRaceIncome(G) {
  const team = G.teams.find((t) => t.id === G.tid);
  const pos = getConstructorsPosition(G.tid, G);
  const totalRaces = TRACKS.length;

  // 1. Prêmio por posição no campeonato
  const prizeMoney = PRIZE_PER_RACE[pos - 1] || 1.3;

  // 2. Cota de patrocínio por corrida
  const totalSponsorValue =
    G.teamSponsors.filter((s) => s.active).reduce((a, s) => a + s.val, 0) +
    G.driverSponsors.d1.reduce((a, s) => a + s.val, 0) +
    G.driverSponsors.d2.reduce((a, s) => a + s.val, 0);
  const sponsorPerRace = totalSponsorValue / totalRaces;

  // 3. Receita base (merchandise, TV, etc) — varia por prestígio da equipe
  const carPerf = (team.car + team.aero + team.pwr) / 3;
  const baseIncome = 1.0 + (carPerf - 70) * 0.05; // ~1.0M a ~2.5M

  return {
    prize: +prizeMoney.toFixed(1),
    sponsors: +sponsorPerRace.toFixed(1),
    base: +baseIncome.toFixed(1),
    total: +(prizeMoney + sponsorPerRace + baseIncome).toFixed(1),
  };
}

/**
 * Calcula despesas por corrida (em $M).
 */
export function calcRaceExpenses(G) {
  const team = G.teams.find((t) => t.id === G.tid);
  const d1 = G.drivers.find((d) => d.id === team.d[0]);
  const d2 = G.drivers.find((d) => d.id === team.d[1]);
  const totalRaces = TRACKS.length;

  // 1. Custo operacional base (logística, equipe, infraestrutura)
  const opsCost = 3.5;

  // 2. Salários por corrida
  const salaryPerRace = ((d1?.sal || 0) + (d2?.sal || 0)) / totalRaces;

  // 3. Pagamentos de empréstimos bancários
  const loanPayments = G.loans.reduce((a, l) => a + l.interest, 0);

  // 4. Juros dívida obscura
  const shadyInterest = G.shadyDebt > 0 ? G.shadyDebt * 0.02 : 0;

  return {
    operations: +opsCost.toFixed(1),
    salaries: +salaryPerRace.toFixed(1),
    loans: +loanPayments.toFixed(1),
    shadyDebt: +shadyInterest.toFixed(1),
    total: +(opsCost + salaryPerRace + loanPayments + shadyInterest).toFixed(1),
  };
}

/**
 * Gera previsão financeira para as próximas N corridas.
 * Retorna um array de projeções com saldo acumulado.
 */
export function generateForecast(G, numRaces) {
  const income = calcRaceIncome(G);
  const expenses = calcRaceExpenses(G);
  const netPerRace = income.total - expenses.total;
  let cumulative = G.budgetCap - G.spent; // Saldo atual

  const forecast = [];
  const startRace = G.ri;

  for (let i = 0; i < numRaces && startRace + i < TRACKS.length; i++) {
    const raceIdx = startRace + i;
    const track = TRACKS[raceIdx];
    cumulative += netPerRace;

    forecast.push({
      raceNum: raceIdx + 1,
      name: track.name,
      flag: track.flag,
      income: income.total,
      expenses: expenses.total,
      net: +netPerRace.toFixed(1),
      cumulative: +cumulative.toFixed(1),
      deficit: cumulative < 0,
      critical: cumulative < -20,
    });
  }

  return forecast;
}


// ════════════════════════════════════════════════════════════
//  CREDIT SCORING SYSTEM
// ════════════════════════════════════════════════════════════

/**
 * Calcula o credit score da equipe (0-100).
 * 
 * Fatores:
 * - Desempenho do carro (0-20)
 * - Posição no campeonato (0-20)
 * - Saúde financeira (0-25)
 * - Histórico de pagamentos (0-25)
 * - Proporção dívida/receita (0-10)
 */
export function calcCreditScore(G) {
  const team = G.teams.find((t) => t.id === G.tid);
  const pos = getConstructorsPosition(G.tid, G);

  // 1. Desempenho do carro (0-20)
  const carPerf = (team.car + team.aero + team.pwr) / 3;
  const perfScore = CL(((carPerf - 70) / 30) * 20, 0, 20);

  // 2. Posição no campeonato (0-20)
  const posScore = CL(((11 - pos) / 10) * 20, 0, 20);

  // 3. Saúde financeira (0-25)
  const remaining = G.budgetCap - G.spent;
  const healthRatio = remaining / G.budgetCap;
  let finScore = CL(healthRatio * 25, 0, 25);
  if (remaining < 0) finScore = CL(finScore - 10, 0, 25);
  if (G.deficitRaces > 0) finScore = CL(finScore - G.deficitRaces * 3, 0, 25);

  // 4. Histórico de pagamentos (0-25)
  const history = G.loanHistory || { taken: 0, repaid: 0, missed: 0 };
  let histScore = 20; // Base
  histScore += Math.min(5, history.repaid * 2); // Bônus por pagamentos feitos
  histScore -= history.missed * 5; // Penalidade por atrasos
  histScore = CL(histScore, 0, 25);

  // 5. Proporção dívida/receita (0-10)
  const income = calcRaceIncome(G);
  const seasonIncome = income.total * TRACKS.length;
  const totalDebt = G.loans.reduce((a, l) => a + l.amount, 0) + G.shadyDebt;
  const debtRatio = seasonIncome > 0 ? totalDebt / seasonIncome : 1;
  const debtScore = CL((1 - debtRatio) * 10, 0, 10);

  return CL(Math.round(perfScore + posScore + finScore + histScore + debtScore), 0, 100);
}

/**
 * Retorna informações sobre o rating de crédito.
 */
export function getCreditRating(score) {
  if (score >= 80) return { grade: "AAA", label: "Excelente", color: "#00d46a", maxDebt: 80 };
  if (score >= 65) return { grade: "AA", label: "Bom", color: "#00d46a", maxDebt: 60 };
  if (score >= 50) return { grade: "A", label: "Aceitável", color: "#ffc800", maxDebt: 40 };
  if (score >= 35) return { grade: "BBB", label: "Arriscado", color: "#ff7700", maxDebt: 25 };
  if (score >= 20) return { grade: "BB", label: "Alto Risco", color: "#e8002d", maxDebt: 10 };
  return { grade: "C", label: "Insolvente", color: "#660015", maxDebt: 0 };
}

/**
 * Calcula a dívida total atual (empréstimos ativos).
 */
export function calcTotalDebt(G) {
  const bankDebt = G.loans.reduce((a, l) => a + (l.amount * l.remaining / l.term), 0);
  return +(bankDebt + G.shadyDebt).toFixed(1);
}

/**
 * Calcula quanto de dívida nova ainda pode ser contratada.
 */
export function calcDebtCapacity(G) {
  const score = calcCreditScore(G);
  const rating = getCreditRating(score);
  const currentDebt = calcTotalDebt(G);
  return Math.max(0, +(rating.maxDebt - currentDebt).toFixed(1));
}

/**
 * Gera opções de empréstimo dinâmicas baseadas no credit score.
 * Retorna até 3 opções disponíveis.
 */
export function generateLoanOptions(G) {
  const score = calcCreditScore(G);
  const rating = getCreditRating(score);
  const capacity = calcDebtCapacity(G);

  if (capacity <= 0 || rating.grade === "C") {
    return []; // Sem crédito disponível
  }

  // Base interest depende do rating
  const baseInterest = score >= 80 ? 1.0
    : score >= 65 ? 1.5
      : score >= 50 ? 2.5
        : score >= 35 ? 4.0
          : 6.0;

  const options = [];

  // Empréstimo pequeno
  const smallAmount = Math.min(10, capacity);
  if (smallAmount >= 5) {
    options.push({
      id: `loan_s_${Date.now()}`,
      name: "Empréstimo Conservador",
      amount: smallAmount,
      interest: +baseInterest.toFixed(1),
      term: 8,
      desc: `$${smallAmount}M • ${baseInterest.toFixed(1)}%/corrida • 8 corridas`,
      riskLevel: "low",
    });
  }

  // Empréstimo médio
  const medAmount = Math.min(25, capacity);
  if (medAmount >= 10 && score >= 35) {
    const medInterest = +(baseInterest * 1.4).toFixed(1);
    options.push({
      id: `loan_m_${Date.now()}`,
      name: "Empréstimo Standard",
      amount: medAmount,
      interest: medInterest,
      term: 12,
      desc: `$${medAmount}M • ${medInterest}%/corrida • 12 corridas`,
      riskLevel: "medium",
    });
  }

  // Empréstimo grande
  const bigAmount = Math.min(45, capacity);
  if (bigAmount >= 20 && score >= 50) {
    const bigInterest = +(baseInterest * 1.8).toFixed(1);
    options.push({
      id: `loan_l_${Date.now()}`,
      name: "Empréstimo Agressivo",
      amount: bigAmount,
      interest: bigInterest,
      term: 18,
      desc: `$${bigAmount}M • ${bigInterest}%/corrida • 18 corridas`,
      riskLevel: "high",
    });
  }

  return options;
}


// ════════════════════════════════════════════════════════════
//  RACE FINANCIAL PROCESSING
// ════════════════════════════════════════════════════════════

/**
 * Processa as finanças ao final de uma corrida.
 * Chamado por PitWall.finishRace() — retorna o estado mutado.
 * 
 * @param {object} n - Estado do jogo (já clonado com J())
 * @returns {object} - Estado atualizado + array de news a adicionar
 */
export function processRaceFinances(n) {
  const news = [];
  const income = calcRaceIncome(n);
  const expenses = calcRaceExpenses(n);

  // Aplicar receita
  n.budgetCap += income.total;

  // Aplicar despesas operacionais e salários
  n.spent += expenses.operations + expenses.salaries;

  // Juros dívida obscura
  if (expenses.shadyDebt > 0) {
    n.spent += expenses.shadyDebt;
  }

  // Registrar no histórico
  if (!n.raceFinances) n.raceFinances = [];
  n.raceFinances.push({
    race: n.ri + 1,
    income: income.total,
    expenses: expenses.total,
    net: +(income.total - expenses.total).toFixed(1),
    balance: +(n.budgetCap - n.spent).toFixed(1),
  });

  // ── Processar empréstimos ──
  n.loans = n.loans.map((l) => {
    n.spent += l.interest;
    if (!n.loanHistory) n.loanHistory = { taken: 0, repaid: 0, missed: 0 };
    n.loanHistory.repaid++;
    return { ...l, remaining: l.remaining - 1 };
  }).filter((l) => {
    if (l.remaining <= 0) {
      news.push({ r: n.ri + 1, t: "bank", text: `🏦 Empréstimo "${l.name}" quitado!` });
      return false;
    }
    return true;
  });

  // ── Verificar déficit ──
  const remaining = n.budgetCap - n.spent;

  if (remaining < 0) {
    if (!n.deficitRaces) n.deficitRaces = 0;
    n.deficitRaces++;

    if (n.deficitRaces === 1) {
      news.push({ r: n.ri + 1, t: "finance", text: `⚠️ ALERTA: Orçamento negativo! Equipe em déficit pela primeira vez.` });
      n.fiaRisk += 5;
    } else if (n.deficitRaces === 3) {
      news.push({ r: n.ri + 1, t: "finance", text: `🚨 DÉFICIT GRAVE (${n.deficitRaces} corridas): FIA abre investigação. Moral dos pilotos caindo.` });
      n.fiaRisk += 10;
      // Moral dos pilotos cai
      const team = n.teams.find((t) => t.id === n.tid);
      team.d.forEach((dId) => {
        const d = n.drivers.find((x) => x.id === dId);
        if (d) d.mor = CL(d.mor - 8, 20, 100);
      });
    } else if (n.deficitRaces >= 5) {
      news.push({ r: n.ri + 1, t: "finance", text: `🔴 CRISE FINANCEIRA (${n.deficitRaces}x)! Patrocinadores podem sair. Penalidades iminentes.` });
      n.fiaRisk += 15;
      // Moral despenca
      const team = n.teams.find((t) => t.id === n.tid);
      team.d.forEach((dId) => {
        const d = n.drivers.find((x) => x.id === dId);
        if (d) d.mor = CL(d.mor - 15, 20, 100);
      });
      // Chance de perder patrocinador
      if (n.teamSponsors.length > 0 && Math.random() < 0.3) {
        const lostSponsor = n.teamSponsors.pop();
        n.budgetCap -= lostSponsor.val;
        news.push({ r: n.ri + 1, t: "finance", text: `💔 ${lostSponsor.name} rescindiu contrato! -$${lostSponsor.val}M/temporada.` });
      }
    } else if (n.deficitRaces >= 2) {
      news.push({ r: n.ri + 1, t: "finance", text: `⚠️ Déficit contínuo (${n.deficitRaces} corridas). Risco FIA aumentando.` });
      n.fiaRisk += 5;
    }

    // Penalidade de pontos a cada 4 corridas em déficit
    if (n.deficitRaces > 0 && n.deficitRaces % 4 === 0) {
      const pen = 10;
      n.tPts[n.tid] = Math.max(0, (n.tPts[n.tid] || 0) - pen);
      news.push({ r: n.ri + 1, t: "fia", text: `⚖️ FIA aplica -${pen} pontos por irregularidade financeira contínua!` });
    }
  } else {
    // Reset de déficit se voltou ao positivo
    if (n.deficitRaces > 0) {
      n.deficitRaces = 0;
      news.push({ r: n.ri + 1, t: "finance", text: `✅ Orçamento voltou ao positivo! Situação estabilizada.` });
    }
  }

  // ── Receita da corrida no feed ──
  const net = income.total - expenses.total;
  news.push({
    r: n.ri + 1,
    t: "finance",
    text: `💰 Finanças RD${n.ri + 1}: +$${income.total.toFixed(1)}M receita, -$${expenses.total.toFixed(1)}M despesas = ${net >= 0 ? "+" : ""}$${net.toFixed(1)}M. Saldo: $${remaining.toFixed(1)}M`,
  });

  return { state: n, news };
}
