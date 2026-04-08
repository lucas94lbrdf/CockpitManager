import { useState, useMemo } from 'react';
import { C } from '../constants';
import {
  J, CL, R,
  calcTeamAttractiveness,
  calcDriverDemands,
  calcAcceptance,
  getDispositionLabel,
  sendOffer,
  getNegotiationMessage,
} from '../utils';
import { Bar, Btn, Card, SubTabs } from './ui';

// ═══════════════════════════════════════════════════
//  NEGOTIATION MODAL
// ═══════════════════════════════════════════════════
function NegotiationModal({ driver, team, G, onClose, onHire }) {
  const teamAttr = useMemo(() => calcTeamAttractiveness(team, G), [team, G]);
  const demands = useMemo(() => calcDriverDemands(driver, teamAttr), [driver, teamAttr]);

  const [offer, setOffer] = useState({
    salary: demands.expectedSalary,
    years: Math.max(demands.minYears, 2),
    bonus: 0,
    role: demands.wantsFirstDriver ? "first" : "equal",
  });
  const [phase, setPhase] = useState("negotiate"); // negotiate | result | counter
  const [result, setResult] = useState(null);
  const [counterOffer, setCounterOffer] = useState(null);

  const prob = useMemo(
    () => calcAcceptance(driver, team, G, offer),
    [driver, team, G, offer]
  );
  const disposition = getDispositionLabel(prob);

  const totalCost = offer.salary * offer.years + offer.bonus;
  const remaining = G.budgetCap - G.spent;
  const canAfford = totalCost <= remaining + (driver.bringsMoney || 0);

  const handleSendOffer = () => {
    const res = sendOffer(driver, team, G, offer);
    setResult(res);

    if (res.result === "counter") {
      setCounterOffer(res.counter);
      setPhase("counter");
    } else {
      setPhase("result");
    }
  };

  const handleAcceptCounter = () => {
    setOffer(counterOffer);
    setResult({ result: "accepted", prob });
    setPhase("result");
  };

  const handleConfirmHire = (slot) => {
    const finalOffer = phase === "result" && result?.result === "accepted"
      ? offer
      : counterOffer;
    onHire(driver.id, slot, finalOffer);
    onClose();
  };

  const updateOffer = (key, val) => setOffer((p) => ({ ...p, [key]: val }));

  // ── Salary Slider Range ──
  const minSal = Math.max(1, Math.round(demands.minimumSalary * 0.5));
  const maxSal = Math.min(65, Math.round(demands.idealSalary * 2.5));

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,.9)", zIndex: 200,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 12,
    }}>
      <div style={{
        background: C.bg, border: `1px solid ${C.border}`, borderRadius: 8,
        width: "100%", maxWidth: 680, maxHeight: "90vh", overflowY: "auto",
        boxShadow: `0 0 40px ${C.border}`,
      }}>
        {/* ── HEADER ── */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "14px 18px", borderBottom: `1px solid ${C.border}`,
          background: `linear-gradient(135deg, ${C.bg1} 0%, ${C.bg2} 100%)`,
        }}>
          <div>
            <div style={{ fontFamily: "Orbitron", fontSize: 13, fontWeight: 700, color: C.gold }}>
              🤝 NEGOCIAÇÃO
            </div>
            <div style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.dim, marginTop: 2 }}>
              {driver.nat} {driver.f} {driver.name} #{driver.n}
            </div>
          </div>
          <button onClick={onClose} style={{
            background: "none", border: `1px solid ${C.border}`, borderRadius: 4,
            color: C.muted, fontFamily: "Barlow Condensed", fontSize: 12,
            padding: "4px 12px", cursor: "pointer",
          }}>
            ✕ FECHAR
          </button>
        </div>

        <div style={{ padding: "14px 18px" }}>
          {/* ── DRIVER PROFILE ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
            {/* Stats */}
            <Card accent={C.blue} style={{ background: C.bg1 }}>
              <div style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.dim, marginBottom: 6 }}>
                PERFIL DO PILOTO
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                {[
                  ["SKL", driver.sk, C.gold], ["RC", driver.rc, C.orange], ["WET", driver.wet, C.blue],
                  ["CON", driver.con, C.green], ["AGG", driver.ag, C.red], ["MOR", driver.mor, driver.mor > 70 ? C.green : C.red],
                ].map(([l, v, c]) => (
                  <div key={l} style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "Share Tech Mono", fontSize: 7, color: C.muted }}>{l}</div>
                    <div style={{ fontFamily: "Orbitron", fontSize: 13, fontWeight: 700, color: c }}>{Math.round(v)}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 8, fontFamily: "Share Tech Mono", fontSize: 9, color: C.dim }}>
                Idade: {driver.age} • Status: {driver.status}
                {driver.contract > 0 && ` • Contrato até ${driver.contract}`}
                {driver.bringsMoney && ` • 💰 Traz $${driver.bringsMoney}M`}
              </div>
            </Card>

            {/* Team Attractiveness vs Driver Level */}
            <Card accent={team.color} style={{ background: C.bg1 }}>
              <div style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.dim, marginBottom: 6 }}>
                COMPATIBILIDADE
              </div>
              <Bar val={teamAttr} max={100} color={team.color} h={6}
                label="🏎️ Atratividade da Equipe" right={teamAttr} />
              <div style={{ height: 6 }} />
              <Bar val={driver.sk} max={100} color={C.gold} h={6}
                label="⭐ Nível do Piloto" right={Math.round(driver.sk)} />
              <div style={{ height: 6 }} />
              {teamAttr >= driver.sk ? (
                <div style={{ fontFamily: "Barlow", fontSize: 9, color: C.green, marginTop: 4 }}>
                  ✅ Equipe é atrativa para este piloto
                </div>
              ) : (
                <div style={{ fontFamily: "Barlow", fontSize: 9, color: driver.sk - teamAttr > 15 ? C.red : C.orange, marginTop: 4 }}>
                  {driver.sk - teamAttr > 15
                    ? "⚠️ Piloto muito acima do nível da equipe — vai exigir muito"
                    : "🟡 Piloto acima do nível — salário e bônus podem convencer"}
                </div>
              )}
              <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.dim, marginTop: 6 }}>
                Salário esperado: ${demands.expectedSalary}M/ano
                {demands.wantsFirstDriver && " • Quer ser #1"}
              </div>
            </Card>
          </div>

          {/* ── NEGOTIATION PHASE ── */}
          {phase === "negotiate" && (
            <>
              <Card title="📋 SUA PROPOSTA" accent={C.gold} style={{ marginBottom: 12 }}>
                {/* Salary */}
                <div style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.dim }}>💰 Salário Anual</span>
                    <span style={{ fontFamily: "Orbitron", fontSize: 13, fontWeight: 700, color: C.gold }}>
                      ${offer.salary}M
                    </span>
                  </div>
                  <input
                    type="range" min={minSal} max={maxSal} value={offer.salary}
                    onChange={(e) => updateOffer("salary", +e.target.value)}
                    style={{ width: "100%", accentColor: C.gold }}
                  />
                  <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Share Tech Mono", fontSize: 8, color: C.muted }}>
                    <span>${minSal}M</span>
                    <span style={{ color: C.dim }}>Esperado: ${demands.expectedSalary}M</span>
                    <span>${maxSal}M</span>
                  </div>
                </div>

                {/* Contract Years */}
                <div style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.dim }}>📅 Duração do Contrato</span>
                    <span style={{ fontFamily: "Orbitron", fontSize: 13, fontWeight: 700, color: C.cyan }}>
                      {offer.years} ano{offer.years > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    {[1, 2, 3, 4, 5].map((y) => (
                      <button key={y} onClick={() => updateOffer("years", y)} style={{
                        flex: 1, padding: "6px 0", fontFamily: "Orbitron", fontSize: 11,
                        fontWeight: 700, background: offer.years === y ? `${C.cyan}22` : C.bg2,
                        color: offer.years === y ? C.cyan : C.muted,
                        border: `1px solid ${offer.years === y ? C.cyan : C.border}`,
                        borderRadius: 3, cursor: "pointer",
                      }}>
                        {y}
                      </button>
                    ))}
                  </div>
                  {offer.years < demands.minYears && (
                    <div style={{ fontFamily: "Barlow", fontSize: 8, color: C.red, marginTop: 3 }}>
                      ⚠️ Piloto quer no mínimo {demands.minYears} ano{demands.minYears > 1 ? "s" : ""}
                    </div>
                  )}
                </div>

                {/* Signing Bonus */}
                <div style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.dim }}>🎁 Bônus de Assinatura</span>
                    <span style={{ fontFamily: "Orbitron", fontSize: 13, fontWeight: 700, color: C.green }}>
                      ${offer.bonus}M
                    </span>
                  </div>
                  <input
                    type="range" min={0} max={30} value={offer.bonus}
                    onChange={(e) => updateOffer("bonus", +e.target.value)}
                    style={{ width: "100%", accentColor: C.green }}
                  />
                  <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Share Tech Mono", fontSize: 8, color: C.muted }}>
                    <span>$0M</span>
                    <span>$30M</span>
                  </div>
                </div>

                {/* Role */}
                <div style={{ marginBottom: 6 }}>
                  <div style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.dim, marginBottom: 4 }}>
                    👑 Papel na Equipe
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    {[
                      { key: "first", label: "1º Piloto", icon: "👑" },
                      { key: "equal", label: "Iguais", icon: "⚖️" },
                      { key: "second", label: "2º Piloto", icon: "📋" },
                    ].map((r) => (
                      <button key={r.key} onClick={() => updateOffer("role", r.key)} style={{
                        flex: 1, padding: "6px 0", fontFamily: "Barlow Condensed", fontSize: 10,
                        background: offer.role === r.key ? `${C.purple}22` : C.bg2,
                        color: offer.role === r.key ? C.purple : C.muted,
                        border: `1px solid ${offer.role === r.key ? C.purple : C.border}`,
                        borderRadius: 3, cursor: "pointer",
                      }}>
                        {r.icon} {r.label}
                      </button>
                    ))}
                  </div>
                  {demands.wantsFirstDriver && offer.role === "second" && (
                    <div style={{ fontFamily: "Barlow", fontSize: 8, color: C.red, marginTop: 3 }}>
                      ⚠️ Piloto de elite — oferecer 2º piloto é uma ofensa!
                    </div>
                  )}
                </div>
              </Card>

              {/* ── INTEREST METER ── */}
              <Card accent={disposition.color} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.dim }}>
                    INTERESSE DO PILOTO
                  </span>
                  <span style={{ fontFamily: "Orbitron", fontSize: 14, fontWeight: 800, color: disposition.color }}>
                    {prob}%
                  </span>
                </div>
                <Bar val={prob} max={100} color={disposition.color} h={10} />
                <div style={{ fontFamily: "Barlow", fontSize: 10, color: disposition.color, marginTop: 6, textAlign: "center" }}>
                  {disposition.text}
                </div>
              </Card>

              {/* ── COST SUMMARY & SEND ── */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div>
                  <div style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: C.dim }}>
                    Custo total: ${totalCost}M (Sal: ${offer.salary * offer.years}M + Bônus: ${offer.bonus}M)
                  </div>
                  <div style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: canAfford ? C.green : C.red }}>
                    Orçamento restante: ${remaining.toFixed(0)}M {!canAfford && "⚠️ SEM BUDGET"}
                    {driver.bringsMoney ? ` (+$${driver.bringsMoney}M patrocínio)` : ""}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn
                  onClick={handleSendOffer}
                  v="gold"
                  disabled={!canAfford || prob < 1}
                  style={{ flex: 1, padding: 12, fontSize: 13 }}
                >
                  📨 ENVIAR PROPOSTA ({prob}%)
                </Btn>
                <Btn onClick={onClose} v="secondary" style={{ padding: 12, fontSize: 13 }}>
                  CANCELAR
                </Btn>
              </div>
            </>
          )}

          {/* ── COUNTER-OFFER PHASE ── */}
          {phase === "counter" && counterOffer && (
            <Card accent={C.orange} style={{ marginBottom: 12 }}>
              <div style={{ fontFamily: "Orbitron", fontSize: 12, fontWeight: 700, color: C.orange, marginBottom: 8, textAlign: "center" }}>
                🤝 CONTRA-PROPOSTA
              </div>
              <div style={{ fontFamily: "Barlow", fontSize: 11, color: C.text, textAlign: "center", marginBottom: 12, lineHeight: 1.6 }}>
                {driver.f} {driver.name} não aceitou sua proposta, mas está disposto a negociar com condições melhores:
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
                {[
                  ["Salário", `$${offer.salary}M`, `$${counterOffer.salary}M`, C.gold],
                  ["Bônus", `$${offer.bonus}M`, `$${counterOffer.bonus}M`, C.green],
                  ["Contrato", `${offer.years} anos`, `${counterOffer.years} anos`, C.cyan],
                  ["Papel", offer.role === "first" ? "1º Piloto" : offer.role === "second" ? "2º Piloto" : "Iguais",
                    counterOffer.role === "first" ? "1º Piloto" : counterOffer.role === "second" ? "2º Piloto" : "Iguais", C.purple],
                ].map(([label, yours, theirs, color]) => (
                  <div key={label} style={{ background: C.bg2, borderRadius: 4, padding: "8px 10px" }}>
                    <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.muted, marginBottom: 2 }}>{label}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.dim, textDecoration: "line-through" }}>
                        {yours}
                      </span>
                      <span style={{ fontFamily: "Orbitron", fontSize: 12, fontWeight: 700, color }}>
                        {theirs}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {(() => {
                const counterCost = counterOffer.salary * counterOffer.years + counterOffer.bonus;
                const canAffordCounter = counterCost <= remaining + (driver.bringsMoney || 0);
                return (
                  <>
                    <div style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: canAffordCounter ? C.dim : C.red, textAlign: "center", marginBottom: 8 }}>
                      Custo total: ${counterCost}M {!canAffordCounter && "⚠️ SEM BUDGET"}
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Btn onClick={handleAcceptCounter} v="green" disabled={!canAffordCounter} style={{ flex: 1, padding: 10 }}>
                        ✅ ACEITAR
                      </Btn>
                      <Btn onClick={() => { setPhase("negotiate"); setResult(null); setCounterOffer(null); }} v="orange" style={{ flex: 1, padding: 10 }}>
                        🔄 RENEGOCIAR
                      </Btn>
                      <Btn onClick={onClose} v="danger" style={{ flex: 1, padding: 10 }}>
                        ❌ RECUSAR
                      </Btn>
                    </div>
                  </>
                );
              })()}
            </Card>
          )}

          {/* ── RESULT PHASE ── */}
          {phase === "result" && result && (
            <Card
              accent={result.result === "accepted" ? C.green : C.red}
              style={{ marginBottom: 12, textAlign: "center" }}
            >
              <div style={{
                fontFamily: "Orbitron", fontSize: 16, fontWeight: 800,
                color: result.result === "accepted" ? C.green : C.red,
                marginBottom: 8,
              }}>
                {result.result === "accepted" ? "✅ PROPOSTA ACEITA!" : "❌ PROPOSTA REJEITADA"}
              </div>
              <div style={{ fontFamily: "Barlow", fontSize: 11, color: C.text, lineHeight: 1.6, marginBottom: 12 }}>
                {result.result === "accepted" ? (
                  <>
                    {driver.f} {driver.name} aceitou se juntar a {team.name}!<br />
                    <span style={{ color: C.dim }}>
                      Salário: ${offer.salary}M/ano • {offer.years} anos • Bônus: ${offer.bonus}M
                    </span>
                  </>
                ) : (
                  <>
                    {driver.f} {driver.name} não tem interesse nas condições oferecidas.<br />
                    <span style={{ color: C.dim }}>
                      Tente oferecer mais salário, bônus de assinatura, ou papel de destaque.
                    </span>
                  </>
                )}
              </div>

              {result.result === "accepted" && (
                <div style={{ display: "flex", gap: 8 }}>
                  <Btn onClick={() => handleConfirmHire("d1")} v="green" style={{ flex: 1, padding: 10, fontSize: 12 }}>
                    ASSINAR COMO D1
                  </Btn>
                  <Btn onClick={() => handleConfirmHire("d2")} v="cyan" style={{ flex: 1, padding: 10, fontSize: 12 }}>
                    ASSINAR COMO D2
                  </Btn>
                </div>
              )}
              {result.result === "rejected" && (
                <div style={{ display: "flex", gap: 8 }}>
                  <Btn onClick={() => { setPhase("negotiate"); setResult(null); }} v="orange" style={{ flex: 1, padding: 10 }}>
                    🔄 TENTAR DE NOVO
                  </Btn>
                  <Btn onClick={onClose} v="secondary" style={{ flex: 1, padding: 10 }}>
                    DESISTIR
                  </Btn>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════
//  DRIVER MARKET (main component)
// ═══════════════════════════════════════════════════
export function DriverMarket({ G, setG }) {
  const [sub, setSub] = useState("market");
  const [negotiating, setNegotiating] = useState(null); // driver object or null

  const team = G.teams.find((t) => t.id === G.tid);
  const d1 = G.drivers.find((d) => d.id === team.d[0]);
  const d2 = G.drivers.find((d) => d.id === team.d[1]);
  const remaining = G.budgetCap - G.spent;

  const teamAttr = useMemo(() => calcTeamAttractiveness(team, G), [team, G]);

  const freeAgents = G.drivers.filter((d) => ["free", "veteran", "pay_driver"].includes(d.status));
  const academy = G.drivers.filter((d) => d.status === "academy");
  const gridDrivers = G.drivers.filter((d) => d.status === "grid" && !team.d.includes(d.id));

  const handleHire = (driverId, slot, finalOffer) => {
    setG((p) => {
      const n = J(p);
      const driver = n.drivers.find((d) => d.id === driverId);
      if (!driver) return p;

      const totalCost = finalOffer.salary * finalOffer.years + finalOffer.bonus;
      if (n.spent + totalCost > n.budgetCap && !driver.bringsMoney) return p;

      const oldDriverId = team.d[slot === "d1" ? 0 : 1];
      const oldDriver = n.drivers.find((d) => d.id === oldDriverId);

      // Swap drivers
      const teamIdx = n.teams.findIndex((t) => t.id === n.tid);
      n.teams[teamIdx].d[slot === "d1" ? 0 : 1] = driverId;
      if (oldDriver) { oldDriver.status = "free"; oldDriver.contract = 0; }

      // ── FIX: Remove driver from their OLD team if they were on another grid team ──
      if (driver.status === "grid") {
        n.teams.forEach((tm, tIdx) => {
          if (tm.id === n.tid) return; // skip our team
          const dSlot = tm.d.indexOf(driverId);
          if (dSlot !== -1) {
            // Replace with the old driver we just released, or leave empty marker
            tm.d[dSlot] = oldDriver ? oldDriverId : -1;
            // The old driver joins the other team
            if (oldDriver) {
              const od = n.drivers.find((d) => d.id === oldDriverId);
              if (od) { od.status = "grid"; od.contract = n.season + 1; }
            }
          }
        });
      }

      driver.status = "grid";
      driver.contract = n.season + finalOffer.years;
      driver.sal = finalOffer.salary;
      n.spent += totalCost;

      if (driver.bringsMoney) {
        n.budgetCap += driver.bringsMoney;
        n.news.push({ r: n.ri + 1, t: "market", text: `💰 ${driver.name} traz $${driver.bringsMoney}M em patrocínio pessoal.` });
      }

      n.dPts[driverId] = n.dPts[driverId] || 0;

      const roleText = finalOffer.role === "first" ? "1º Piloto" : finalOffer.role === "second" ? "2º Piloto" : "mesmo status";
      n.news.push({
        r: n.ri + 1,
        t: "market",
        text: `🤝 ${driver.f} ${driver.name} assinou com ${team.name}! $${finalOffer.salary}M/ano, ${finalOffer.years}a, bônus $${finalOffer.bonus}M (${roleText}). ${oldDriver?.name || ""} dispensado.`,
      });

      return n;
    });
  };

  const investAcademy = (amount) => {
    setG((p) => {
      const n = J(p);
      if (n.spent + amount > n.budgetCap) return p;
      n.academyInvestment += amount;
      n.spent += amount;
      academy.forEach((ad) => {
        const driver = n.drivers.find((d) => d.id === ad.id);
        if (driver) {
          const boost = amount / 5;
          driver.sk = CL(driver.sk + R(0, boost), 0, driver.potential || 95);
          driver.rc = CL(driver.rc + R(0, boost * .8), 0, driver.potential || 95);
          driver.wet = CL(driver.wet + R(0, boost * .6), 0, driver.potential || 95);
          driver.con = CL(driver.con + R(0, boost * .7), 0, driver.potential || 95);
        }
      });
      n.news.push({ r: n.ri + 1, t: "academy", text: `🎓 Investimento de $${amount}M na academia. Jovens pilotos evoluíram!` });
      return n;
    });
  };

  // Quick interest indicator for driver rows
  const getQuickInterest = (driver) => {
    const quickOffer = {
      salary: calcDriverDemands(driver, teamAttr).expectedSalary,
      years: 2,
      bonus: 0,
      role: "equal",
    };
    const p = calcAcceptance(driver, team, G, quickOffer);
    return getDispositionLabel(p);
  };

  const DriverRow = ({ driver, showNegotiate, isAcademy }) => {
    const interest = useMemo(() => showNegotiate || isAcademy ? getQuickInterest(driver) : null, [driver]);
    return (
      <div style={{
        display: "grid",
        gridTemplateColumns: isAcademy
          ? "35px 1fr 40px 40px 40px 32px 100px"
          : "35px 1fr 40px 40px 50px 32px 110px",
        alignItems: "center",
        padding: "6px 0",
        borderBottom: `1px solid ${C.border}`,
        gap: 4,
      }}>
        <span style={{ fontFamily: "Share Tech Mono", fontSize: 10, color: C.dim }}>#{driver.n}</span>
        <div>
          <span style={{ fontFamily: "Barlow Condensed", fontSize: 12, color: C.text, fontWeight: 600 }}>
            {driver.nat} {driver.f} {driver.name}
          </span>
          <span style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.muted, marginLeft: 6 }}>
            {driver.age}y {driver.status === "pay_driver" ? "💰PAY" : ""}
            {driver.bringsMoney ? ` +$${driver.bringsMoney}M` : ""}
          </span>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.dim }}>SKL</div>
          <div style={{ fontFamily: "Orbitron", fontSize: 10, color: C.gold }}>{Math.round(driver.sk)}</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.dim }}>RC</div>
          <div style={{ fontFamily: "Orbitron", fontSize: 10, color: C.orange }}>{Math.round(driver.rc)}</div>
        </div>
        {isAcademy ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.dim }}>POT</div>
            <div style={{ fontFamily: "Orbitron", fontSize: 10, color: C.cyan }}>{driver.potential}</div>
          </div>
        ) : (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.dim }}>VAL</div>
            <div style={{ fontFamily: "Orbitron", fontSize: 10, color: C.green }}>${driver.marketVal}M</div>
          </div>
        )}
        {/* Quick interest dot */}
        <div style={{ textAlign: "center" }}>
          {interest && (
            <div style={{
              width: 8, height: 8, borderRadius: "50%", margin: "0 auto",
              background: interest.color, boxShadow: `0 0 4px ${interest.color}`,
            }}
            title={interest.text} />
          )}
        </div>
        {showNegotiate && (
          <Btn onClick={() => setNegotiating(driver)} v="gold" small>
            🤝 Negociar
          </Btn>
        )}
        {isAcademy && (
          <Btn onClick={() => setNegotiating(driver)} v="cyan" small>
            Promover
          </Btn>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* NEGOTIATION MODAL */}
      {negotiating && (
        <NegotiationModal
          driver={negotiating}
          team={team}
          G={G}
          onClose={() => setNegotiating(null)}
          onHire={handleHire}
        />
      )}

      <SubTabs
        tabs={[
          { key: "market", icon: "🔄", label: "Mercado" },
          { key: "contracts", icon: "📝", label: "Contratos" },
          { key: "academy", icon: "🎓", label: "Academia" },
        ]}
        active={sub}
        onChange={setSub}
        color={C.orange}
      />

      {sub === "market" && (
        <>
          {/* Team attractiveness indicator */}
          <Card accent={team.color} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.dim }}>ATRATIVIDADE DA EQUIPE</div>
                <div style={{ fontFamily: "Barlow", fontSize: 9, color: C.muted, marginTop: 2 }}>
                  Pilotos com habilidade acima deste nível serão mais difíceis de convencer.
                  🟢 Fácil &nbsp; 🟡 Possível &nbsp; 🔴 Difícil
                </div>
              </div>
              <div style={{ fontFamily: "Orbitron", fontSize: 18, fontWeight: 800, color: team.color }}>
                {teamAttr}
              </div>
            </div>
            <Bar val={teamAttr} max={100} color={team.color} h={5} />
          </Card>

          <Card title="Seus Pilotos" accent={team.color} style={{ marginBottom: 10 }}>
            {[d1, d2].map((d) => d && (
              <div key={d.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: `1px solid ${C.border}` }}>
                <div>
                  <span style={{ fontFamily: "Barlow Condensed", fontSize: 12, color: team.color, fontWeight: 600 }}>
                    {d.nat} {d.f} {d.name}
                  </span>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: C.dim, marginLeft: 8 }}>
                    Contrato até {d.contract} • Salário: ${d.sal}M
                  </span>
                </div>
                <div style={{ fontFamily: "Orbitron", fontSize: 11, color: C.gold }}>SKL {Math.round(d.sk)}</div>
              </div>
            ))}
          </Card>

          <Card title="🔄 Agentes Livres & Veteranos" accent={C.green} style={{ marginBottom: 10 }}>
            <div style={{ fontFamily: "Barlow", fontSize: 9, color: C.dim, marginBottom: 6 }}>
              Clique em "Negociar" para abrir uma proposta. O indicador mostra o interesse base do piloto. 💰 = piloto pagante (traz dinheiro).
            </div>
            {freeAgents.map((d) => (<DriverRow key={d.id} driver={d} showNegotiate />))}
          </Card>

          <Card title="🏎️ Pilotos de Outras Equipes" accent={C.blue}>
            <div style={{ fontFamily: "Barlow", fontSize: 9, color: C.dim, marginBottom: 6 }}>
              Pilotos com contrato ativo são mais difíceis e caros. Contratos longos dificultam muito.
            </div>
            {gridDrivers.slice(0, 10).map((d) => (<DriverRow key={d.id} driver={d} showNegotiate />))}
          </Card>
        </>
      )}

      {sub === "contracts" && (
        <>
          <Card title="📝 Contratos Atuais" accent={team.color} style={{ marginBottom: 10 }}>
            {[{ d: d1, k: "d1" }, { d: d2, k: "d2" }].map(({ d, k }) => d && (
              <div key={d.id} style={{ background: C.bg2, borderRadius: 4, padding: "10px 12px", marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontFamily: "Orbitron", fontSize: 12, fontWeight: 700, color: team.color }}>
                      {d.nat} {d.f} {d.name} #{d.n}
                    </div>
                    <div style={{ fontFamily: "Share Tech Mono", fontSize: 10, color: C.dim }}>
                      Contrato: {G.season}–{d.contract} • Salário: ${d.sal}M/ano • Idade: {d.age}
                    </div>
                  </div>
                  <div>
                    <Btn
                      onClick={() => setG((p) => {
                        const n = J(p);
                        const dr = n.drivers.find((x) => x.id === d.id);
                        if (dr) {
                          dr.contract = n.season + 3;
                          n.spent += Math.round(dr.sal * 0.5);
                          n.news.push({ r: n.ri + 1, t: "contract", text: `📝 ${dr.name} renovou até ${n.season + 3}! Bônus: $${Math.round(dr.sal * 0.5)}M.` });
                        }
                        return n;
                      })}
                      v="green"
                      small
                    >
                      Renovar (+3 anos)
                    </Btn>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 4, marginTop: 8 }}>
                  {[["SKL", d.sk, C.gold], ["RC", d.rc, C.orange], ["WET", d.wet, C.blue], ["CON", d.con, C.green], ["AGG", d.ag, C.red], ["MOR", d.mor, d.mor > 70 ? C.green : C.red]].map(([l, v, c]) => (
                    <div key={l} style={{ textAlign: "center" }}>
                      <div style={{ fontFamily: "Share Tech Mono", fontSize: 7, color: C.muted }}>{l}</div>
                      <div style={{ fontFamily: "Orbitron", fontSize: 12, fontWeight: 700, color: c }}>{Math.round(v)}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </Card>
          {G.contractOffers.length > 0 && (
            <Card title="📋 Pré-Contratos Assinados" accent={C.orange}>
              {G.contractOffers.map((co, i) => {
                const dr = G.drivers.find((d) => d.id === co.driverId);
                return (
                  <div key={i} style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.text, padding: "4px 0" }}>
                    {dr?.nat} {dr?.f} {dr?.name} → {co.slot.toUpperCase()} em {G.season + 1} (${co.cost}M)
                  </div>
                );
              })}
            </Card>
          )}
        </>
      )}

      {sub === "academy" && (
        <>
          <Card title="🎓 Academia de Pilotos Jovens" accent={C.cyan} style={{ marginBottom: 10 }}>
            <div style={{ fontFamily: "Barlow", fontSize: 10, color: C.dim, marginBottom: 8 }}>
              Invista para desenvolver jovens talentos. Quanto mais investir, mais rápido evoluem. Potencial indica o teto de habilidade.
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontFamily: "Share Tech Mono", fontSize: 10, color: C.cyan }}>Investido: ${G.academyInvestment}M</span>
              <Btn onClick={() => investAcademy(5)} v="cyan" small disabled={remaining < 5}>Investir $5M</Btn>
              <Btn onClick={() => investAcademy(10)} v="cyan" small disabled={remaining < 10}>Investir $10M</Btn>
              <Btn onClick={() => investAcademy(20)} v="cyan" small disabled={remaining < 20}>Investir $20M</Btn>
            </div>
            {academy.map((d) => (<DriverRow key={d.id} driver={d} isAcademy />))}
          </Card>
        </>
      )}
    </div>
  );
}
