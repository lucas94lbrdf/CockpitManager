import { useState, useMemo } from 'react';
import { C, TRACKS } from '../constants';
import {
  J, RI,
  calcRaceIncome,
  calcRaceExpenses,
  generateForecast,
  calcCreditScore,
  getCreditRating,
  calcTotalDebt,
  calcDebtCapacity,
  generateLoanOptions,
} from '../utils';
import { Bar, Btn, Card, SubTabs, StatBox } from './ui';

export function Office({ G, setG }) {
  const [sub, setSub] = useState("finance");
  const team = G.teams.find((t) => t.id === G.tid);
  const remaining = G.budgetCap - G.spent;

  // ── Financial calculations ──
  const income = useMemo(() => calcRaceIncome(G), [G]);
  const expenses = useMemo(() => calcRaceExpenses(G), [G]);
  const forecast = useMemo(() => generateForecast(G, TRACKS.length - G.ri), [G]);
  const creditScore = useMemo(() => calcCreditScore(G), [G]);
  const creditRating = getCreditRating(creditScore);
  const totalDebt = useMemo(() => calcTotalDebt(G), [G]);
  const debtCapacity = useMemo(() => calcDebtCapacity(G), [G]);
  const loanOptions = useMemo(() => generateLoanOptions(G), [G]);

  const netPerRace = +(income.total - expenses.total).toFixed(1);
  const firstDeficitRace = forecast.find((f) => f.deficit);
  const loanPayments = G.loans.reduce((a, l) => a + l.interest, 0);

  const sponsorIncome =
    G.teamSponsors.filter((s) => s.active).reduce((a, s) => a + s.val, 0) +
    G.driverSponsors.d1.reduce((a, s) => a + s.val, 0) +
    G.driverSponsors.d2.reduce((a, s) => a + s.val, 0);

  return (
    <div>
      <SubTabs
        tabs={[
          { key: "finance", icon: "💰", label: "Finanças" },
          { key: "forecast", icon: "📈", label: "Previsão" },
          { key: "sponsors", icon: "🤝", label: "Patrocinadores" },
          { key: "loans", icon: "🏦", label: "Crédito" },
        ]}
        active={sub}
        onChange={setSub}
        color={C.gold}
      />

      {/* ═══════════════════════════════════════
           FINANÇAS — Dashboard
         ═══════════════════════════════════════ */}
      {sub === "finance" && (
        <>
          {/* Stat boxes */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 12 }}>
            <StatBox label="SALDO" value={`$${remaining.toFixed(0)}M`} color={remaining < 0 ? C.red : remaining < 20 ? C.orange : C.green} />
            <StatBox label="BUDGET CAP" value={`$${G.budgetCap.toFixed(0)}M`} color={C.gold} />
            <StatBox label="GASTO" value={`$${G.spent.toFixed(0)}M`} color={C.text} />
            <StatBox label="CRÉDITO" value={creditRating.grade} color={creditRating.color} sub={creditRating.label} />
          </div>

          {/* Per-race summary */}
          <Card title="💰 Fluxo por Corrida" accent={C.gold} style={{ marginBottom: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {/* Income */}
              <div>
                <div style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.green, marginBottom: 4, textTransform: "uppercase" }}>
                  📥 Receitas / corrida
                </div>
                {[
                  ["Prêmio (posição)", `+$${income.prize}M`, C.gold],
                  ["Patrocínios", `+$${income.sponsors}M`, C.cyan],
                  ["Base (TV, merch)", `+$${income.base}M`, C.dim],
                ].map(([l, v, c]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", fontFamily: "Share Tech Mono", fontSize: 9 }}>
                    <span style={{ color: C.dim }}>{l}</span>
                    <span style={{ color: c }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderTop: `1px solid ${C.border}`, fontFamily: "Orbitron", fontSize: 10, marginTop: 4 }}>
                  <span style={{ color: C.green }}>TOTAL</span>
                  <span style={{ color: C.green }}>+${income.total}M</span>
                </div>
              </div>
              {/* Expenses */}
              <div>
                <div style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.red, marginBottom: 4, textTransform: "uppercase" }}>
                  📤 Despesas / corrida
                </div>
                {[
                  ["Operacional", `-$${expenses.operations}M`, C.orange],
                  ["Salários", `-$${expenses.salaries}M`, C.dim],
                  ["Empréstimos", `-$${expenses.loans}M`, expenses.loans > 0 ? C.red : C.dim],
                  ["Dívida obscura", `-$${expenses.shadyDebt}M`, expenses.shadyDebt > 0 ? C.purple : C.dim],
                ].map(([l, v, c]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", fontFamily: "Share Tech Mono", fontSize: 9 }}>
                    <span style={{ color: C.dim }}>{l}</span>
                    <span style={{ color: c }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderTop: `1px solid ${C.border}`, fontFamily: "Orbitron", fontSize: 10, marginTop: 4 }}>
                  <span style={{ color: C.red }}>TOTAL</span>
                  <span style={{ color: C.red }}>-${expenses.total}M</span>
                </div>
              </div>
            </div>
            {/* Net */}
            <div style={{
              marginTop: 8, padding: "8px 12px", borderRadius: 4,
              background: netPerRace >= 0 ? `${C.green}10` : `${C.red}10`,
              border: `1px solid ${netPerRace >= 0 ? C.green : C.red}30`,
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <span style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.dim }}>
                RESULTADO LÍQUIDO POR CORRIDA
              </span>
              <span style={{ fontFamily: "Orbitron", fontSize: 16, fontWeight: 800, color: netPerRace >= 0 ? C.green : C.red }}>
                {netPerRace >= 0 ? "+" : ""}${netPerRace}M
              </span>
            </div>
          </Card>

          {/* Deficit warning */}
          {G.deficitRaces > 0 && (
            <Card accent={C.red} style={{ marginBottom: 10, background: `${C.red}08` }}>
              <div style={{ fontFamily: "Orbitron", fontSize: 12, fontWeight: 700, color: C.red, marginBottom: 4 }}>
                🚨 EM DÉFICIT — {G.deficitRaces} corrida{G.deficitRaces > 1 ? "s" : ""}
              </div>
              <div style={{ fontFamily: "Barlow", fontSize: 10, color: C.text, lineHeight: 1.6 }}>
                {G.deficitRaces >= 5
                  ? "Crise crítica! Patrocinadores podem sair, penalidades de pontos iminentes."
                  : G.deficitRaces >= 3
                    ? "FIA investigando. Moral dos pilotos caindo. Reduza custos ou consiga receita."
                    : "Orçamento negativo. Busque patrocinadores, empréstimos ou reduza despesas."}
              </div>
            </Card>
          )}

          {/* Shady investor */}
          <Card title="🕵️ Investidor Obscuro" accent={C.purple} style={{ marginBottom: 8 }}>
            <div style={{ fontFamily: "Barlow", fontSize: 10, color: C.dim, marginBottom: 6 }}>
              Dinheiro suspeito. Cada empréstimo aumenta Risco FIA. Pagará 2% de juros/corrida.
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              <Btn onClick={() => setG((p) => { const n = J(p); n.budgetCap += 10; n.shadyDebt += 10; n.fiaRisk += RI(3, 8); n.news.push({ r: n.ri + 1, t: "shady", text: `💰 Investidor liberou $10M. Risco FIA subiu.` }); return n; })} v="purple" small>$10M</Btn>
              <Btn onClick={() => setG((p) => { const n = J(p); n.budgetCap += 25; n.shadyDebt += 25; n.fiaRisk += RI(6, 12); n.news.push({ r: n.ri + 1, t: "shady", text: `💰 Investidor liberou $25M. Risco FIA subiu muito.` }); return n; })} v="purple" small>$25M</Btn>
              {G.shadyDebt > 0 && (
                <span style={{ fontFamily: "Share Tech Mono", fontSize: 10, color: C.red }}>Dívida: ${G.shadyDebt}M</span>
              )}
              {G.shadyDebt > 0 && (
                <Btn onClick={() => setG((p) => { const n = J(p); const pay = Math.min(10, n.shadyDebt); n.spent += pay; n.shadyDebt -= pay; n.fiaRisk = Math.max(0, n.fiaRisk - 3); return n; })} v="secondary" small>Pagar $10M</Btn>
              )}
            </div>
          </Card>

          {/* FIA Risk */}
          <Card title="⚖️ Risco FIA" accent={G.fiaRisk > 40 ? C.red : G.fiaRisk > 20 ? C.orange : C.green}>
            <Bar val={G.fiaRisk} max={100} color={G.fiaRisk > 40 ? C.red : G.fiaRisk > 20 ? C.orange : C.green} h={8} label="Nível" right={`${G.fiaRisk}%`} />
            <div style={{ fontFamily: "Barlow", fontSize: 10, color: C.dim, marginTop: 4 }}>
              {G.fiaRisk > 60 ? "🚨 PERIGO! Inspeção quase certa!" : G.fiaRisk > 30 ? "⚠️ FIA de olho." : "✅ Limpo."}
            </div>
          </Card>
        </>
      )}

      {/* ═══════════════════════════════════════
           PREVISÃO — Race-by-race forecast
         ═══════════════════════════════════════ */}
      {sub === "forecast" && (
        <>
          {/* Summary */}
          <Card accent={netPerRace >= 0 ? C.green : C.red} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.dim }}>PROJEÇÃO FINANCEIRA</div>
                <div style={{ fontFamily: "Barlow", fontSize: 9, color: C.muted, marginTop: 2 }}>
                  {firstDeficitRace
                    ? `⚠️ Déficit projetado na corrida ${firstDeficitRace.raceNum} (${firstDeficitRace.flag} ${firstDeficitRace.name})`
                    : "✅ Orçamento positivo até o final da temporada"}
                </div>
              </div>
              <div style={{ fontFamily: "Orbitron", fontSize: 14, fontWeight: 800, color: netPerRace >= 0 ? C.green : C.red }}>
                {netPerRace >= 0 ? "+" : ""}${netPerRace}M/corrida
              </div>
            </div>
          </Card>

          {/* Race history */}
          {G.raceFinances && G.raceFinances.length > 0 && (
            <Card title="📋 Histórico Financeiro" accent={C.blue} style={{ marginBottom: 10 }}>
              <div style={{ display: "grid", gridTemplateColumns: "40px 1fr 55px 55px 55px 65px", gap: 2, alignItems: "center", marginBottom: 4 }}>
                {["RD", "CORRIDA", "RECEITA", "DESPESA", "NET", "SALDO"].map((h) => (
                  <div key={h} style={{ fontFamily: "Share Tech Mono", fontSize: 7, color: C.muted, textAlign: "center" }}>{h}</div>
                ))}
              </div>
              {G.raceFinances.map((rf, i) => (
                <div key={i} style={{
                  display: "grid", gridTemplateColumns: "40px 1fr 55px 55px 55px 65px", gap: 2,
                  alignItems: "center", padding: "3px 0",
                  borderBottom: `1px solid ${C.border}08`,
                  background: rf.balance < 0 ? `${C.red}08` : "transparent",
                }}>
                  <span style={{ fontFamily: "Orbitron", fontSize: 8, color: C.dim, textAlign: "center" }}>{rf.race}</span>
                  <span style={{ fontFamily: "Barlow Condensed", fontSize: 9, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {TRACKS[rf.race - 1]?.flag} {TRACKS[rf.race - 1]?.name}
                  </span>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.green, textAlign: "right" }}>+${rf.income.toFixed(1)}</span>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.red, textAlign: "right" }}>-${rf.expenses.toFixed(1)}</span>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: rf.net >= 0 ? C.green : C.red, textAlign: "right" }}>{rf.net >= 0 ? "+" : ""}${rf.net.toFixed(1)}</span>
                  <span style={{ fontFamily: "Orbitron", fontSize: 8, fontWeight: 700, color: rf.balance >= 0 ? C.green : C.red, textAlign: "right" }}>${rf.balance.toFixed(0)}M</span>
                </div>
              ))}
            </Card>
          )}

          {/* Future forecast */}
          <Card title="🔮 Previsão — Próximas Corridas" accent={C.gold} style={{ marginBottom: 10 }}>
            <div style={{ fontFamily: "Barlow", fontSize: 9, color: C.dim, marginBottom: 6 }}>
              Projeção baseada em receitas e despesas atuais. Valores reais podem variar com resultados e mudanças de patrocínio.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "35px 1fr 55px 55px 55px 65px", gap: 2, marginBottom: 4 }}>
              {["RD", "CORRIDA", "RECEITA", "DESPESA", "NET", "SALDO"].map((h) => (
                <div key={h} style={{ fontFamily: "Share Tech Mono", fontSize: 7, color: C.muted, textAlign: "center" }}>{h}</div>
              ))}
            </div>
            {forecast.map((f, i) => (
              <div key={i} style={{
                display: "grid", gridTemplateColumns: "35px 1fr 55px 55px 55px 65px", gap: 2,
                alignItems: "center", padding: "3px 0",
                borderBottom: `1px solid ${C.border}08`,
                background: f.critical ? `${C.red}15` : f.deficit ? `${C.red}08` : "transparent",
              }}>
                <span style={{ fontFamily: "Orbitron", fontSize: 8, color: f.deficit ? C.red : C.dim, textAlign: "center" }}>{f.raceNum}</span>
                <span style={{ fontFamily: "Barlow Condensed", fontSize: 9, color: f.deficit ? C.red : C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {f.flag} {f.name}
                </span>
                <span style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.green, textAlign: "right" }}>+${f.income.toFixed(1)}</span>
                <span style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.red, textAlign: "right" }}>-${f.expenses.toFixed(1)}</span>
                <span style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: f.net >= 0 ? C.green : C.red, textAlign: "right" }}>{f.net >= 0 ? "+" : ""}${f.net.toFixed(1)}</span>
                <span style={{ fontFamily: "Orbitron", fontSize: 8, fontWeight: 700, color: f.deficit ? C.red : C.green, textAlign: "right" }}>
                  ${f.cumulative.toFixed(0)}M {f.deficit ? "⚠️" : ""}
                </span>
              </div>
            ))}
          </Card>
        </>
      )}

      {/* ═══════════════════════════════════════
           PATROCINADORES
         ═══════════════════════════════════════ */}
      {sub === "sponsors" && (
        <>
          <Card title="🏎️ Patrocinadores da Equipe" accent={C.cyan} style={{ marginBottom: 10 }}>
            {G.teamSponsors.map((sp, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: `1px solid ${C.border}` }}>
                <div>
                  <span style={{ fontFamily: "Barlow Condensed", fontSize: 12, color: C.text, fontWeight: 600 }}>{sp.name}</span>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: C.dim, marginLeft: 8 }}>{sp.type} • req: {sp.req}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: "Orbitron", fontSize: 11, color: C.cyan }}>${sp.val}M</span>
                  <Btn onClick={() => setG((p) => { const n = J(p); n.teamSponsors = n.teamSponsors.filter((_, j) => j !== i); n.budgetCap -= sp.val; return n; })} v="danger" small>Rescindir</Btn>
                </div>
              </div>
            ))}
            <div style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.dim, marginTop: 8 }}>Disponíveis:</div>
            {G.availTeamSponsors.map((sp, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 0", borderBottom: `1px solid ${C.border}` }}>
                <span style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.dim }}>{sp.name} ({sp.type}) — ${sp.val}M/temp</span>
                <Btn onClick={() => setG((p) => { const n = J(p); n.teamSponsors.push({ ...sp, active: true }); n.availTeamSponsors = n.availTeamSponsors.filter((_, j) => j !== i); n.budgetCap += sp.val; return n; })} v="cyan" small>Assinar</Btn>
              </div>
            ))}
          </Card>
          <Card title="👤 Patrocinadores dos Pilotos" accent={C.pink} style={{ marginBottom: 10 }}>
            {["d1", "d2"].map((dk) => {
              const driver = G.drivers.find((d) => d.id === team.d[dk === "d1" ? 0 : 1]);
              return (
                <div key={dk} style={{ marginBottom: 8 }}>
                  <div style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: team.color, fontWeight: 600, marginBottom: 4 }}>{driver?.nat} {driver?.name}</div>
                  {G.driverSponsors[dk].map((sp, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", fontFamily: "Share Tech Mono", fontSize: 10 }}>
                      <span style={{ color: C.text }}>{sp.name}</span>
                      <span style={{ color: C.pink }}>${sp.val}M</span>
                    </div>
                  ))}
                </div>
              );
            })}
            <div style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.dim, marginTop: 4 }}>Disponíveis:</div>
            {G.availDriverSponsors.map((sp, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "3px 0" }}>
                <span style={{ fontFamily: "Share Tech Mono", fontSize: 10, color: C.dim }}>{sp.name} — ${sp.val}M</span>
                <div style={{ display: "flex", gap: 4 }}>
                  <Btn onClick={() => setG((p) => { const n = J(p); n.driverSponsors.d1.push({ ...sp, active: true }); n.availDriverSponsors = n.availDriverSponsors.filter((_, j) => j !== i); n.budgetCap += sp.val; return n; })} v="pink" small>→ D1</Btn>
                  <Btn onClick={() => setG((p) => { const n = J(p); n.driverSponsors.d2.push({ ...sp, active: true }); n.availDriverSponsors = n.availDriverSponsors.filter((_, j) => j !== i); n.budgetCap += sp.val; return n; })} v="pink" small>→ D2</Btn>
                </div>
              </div>
            ))}
          </Card>
        </>
      )}

      {/* ═══════════════════════════════════════
           CRÉDITO — Credit Score + Loans
         ═══════════════════════════════════════ */}
      {sub === "loans" && (
        <>
          {/* Credit Score Dashboard */}
          <Card title="📊 Score de Crédito" accent={creditRating.color} style={{ marginBottom: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 16, alignItems: "center" }}>
              {/* Score visual */}
              <div style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "Orbitron", fontSize: 36, fontWeight: 900, color: creditRating.color }}>
                  {creditScore}
                </div>
                <div style={{
                  fontFamily: "Orbitron", fontSize: 14, fontWeight: 700, color: creditRating.color,
                  padding: "4px 12px", borderRadius: 4,
                  background: `${creditRating.color}15`, border: `1px solid ${creditRating.color}30`,
                  marginTop: 4,
                }}>
                  {creditRating.grade}
                </div>
                <div style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.dim, marginTop: 4 }}>
                  {creditRating.label}
                </div>
              </div>
              {/* Details */}
              <div>
                {[
                  ["Dívida Atual", `$${totalDebt.toFixed(0)}M`, totalDebt > 0 ? C.orange : C.green],
                  ["Teto de Dívida", `$${creditRating.maxDebt}M`, C.dim],
                  ["Capacidade Restante", `$${debtCapacity.toFixed(0)}M`, debtCapacity > 0 ? C.green : C.red],
                  ["Empréstimos Ativos", `${G.loans.length}`, G.loans.length > 0 ? C.orange : C.dim],
                  ["Pagamentos Realizados", `${G.loanHistory?.repaid || 0}`, C.green],
                  ["Pagamentos Atrasados", `${G.loanHistory?.missed || 0}`, (G.loanHistory?.missed || 0) > 0 ? C.red : C.dim],
                ].map(([l, v, c]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", borderBottom: `1px solid ${C.border}08` }}>
                    <span style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.dim }}>{l}</span>
                    <span style={{ fontFamily: "Share Tech Mono", fontSize: 10, color: c, fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ fontFamily: "Barlow", fontSize: 9, color: C.dim, marginTop: 8 }}>
              O score depende de: desempenho do carro, posição no campeonato, saúde financeira, histórico de pagamentos e relação dívida/receita.
            </div>
          </Card>

          {/* Available Loans */}
          <Card title="🏦 Empréstimos Disponíveis" accent={C.blue} style={{ marginBottom: 10 }}>
            {loanOptions.length === 0 ? (
              <div style={{ fontFamily: "Barlow", fontSize: 11, color: C.red, textAlign: "center", padding: 16 }}>
                {debtCapacity <= 0
                  ? "⛔ Teto de dívida atingido. Pague empréstimos existentes primeiro."
                  : "⛔ Crédito insuficiente. Melhore seu score para obter empréstimos."}
              </div>
            ) : (
              loanOptions.map((loan) => {
                const totalRepay = +(loan.interest * loan.term).toFixed(1);
                return (
                  <div key={loan.id} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "10px 0", borderBottom: `1px solid ${C.border}`,
                  }}>
                    <div>
                      <div style={{ fontFamily: "Barlow Condensed", fontSize: 12, color: C.text, fontWeight: 600 }}>
                        {loan.name}
                        <span style={{
                          marginLeft: 6, padding: "1px 6px", borderRadius: 3, fontSize: 8,
                          fontFamily: "Share Tech Mono",
                          background: loan.riskLevel === "low" ? `${C.green}20` : loan.riskLevel === "high" ? `${C.orange}20` : `${C.blue}20`,
                          color: loan.riskLevel === "low" ? C.green : loan.riskLevel === "high" ? C.orange : C.blue,
                        }}>
                          {loan.riskLevel === "low" ? "BAIXO RISCO" : loan.riskLevel === "high" ? "ALTO RISCO" : "RISCO MÉDIO"}
                        </span>
                      </div>
                      <div style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: C.dim, marginTop: 2 }}>
                        ${loan.amount}M • {loan.interest}%/corrida • {loan.term} corridas • Retorno total: ${totalRepay}M
                      </div>
                    </div>
                    <Btn
                      onClick={() => setG((p) => {
                        const n = J(p);
                        n.budgetCap += loan.amount;
                        n.loans.push({ ...loan, remaining: loan.term });
                        if (!n.loanHistory) n.loanHistory = { taken: 0, repaid: 0, missed: 0 };
                        n.loanHistory.taken++;
                        n.news.push({ r: n.ri + 1, t: "bank", text: `🏦 Empréstimo "$${loan.name}" aprovado: $${loan.amount}M. Juros: $${loan.interest}M/corrida por ${loan.term} corridas.` });
                        return n;
                      })}
                      v="blue"
                      small
                    >
                      Contratar
                    </Btn>
                  </div>
                );
              })
            )}
            <div style={{ fontFamily: "Barlow", fontSize: 9, color: C.dim, marginTop: 8 }}>
              💡 Taxas e valores disponíveis variam com seu score de crédito. Melhore posição no campeonato e mantenha finanças saudáveis para melhores condições.
            </div>
          </Card>

          {/* Active Loans */}
          {G.loans.length > 0 && (
            <Card title="📋 Empréstimos Ativos" accent={C.orange} style={{ marginBottom: 10 }}>
              {G.loans.map((l, i) => (
                <div key={i} style={{
                  display: "grid", gridTemplateColumns: "1fr 80px 80px 60px", gap: 8,
                  alignItems: "center", padding: "6px 0", borderBottom: `1px solid ${C.border}`,
                }}>
                  <span style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.text }}>{l.name}</span>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: C.orange }}>${l.interest}M/corrida</span>
                  <div>
                    <Bar val={l.remaining} max={l.term} color={C.orange} h={4} />
                  </div>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: C.dim, textAlign: "right" }}>{l.remaining}/{l.term}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontFamily: "Share Tech Mono", fontSize: 9 }}>
                <span style={{ color: C.dim }}>Total juros/corrida:</span>
                <span style={{ color: C.red }}>${loanPayments.toFixed(1)}M</span>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
