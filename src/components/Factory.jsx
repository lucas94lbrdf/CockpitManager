import { useState } from 'react';
import { C } from '../constants';
import { J, CL } from '../utils';
import { Bar, Btn, Card, SubTabs } from './ui';

export function Factory({ G, setG }) {
  const [sub, setSub] = useState("dev");
  const team = G.teams.find((t) => t.id === G.tid);
  const remaining = G.budgetCap - G.spent;

  const devAreas = [
    { key: "aero", label: "Aero", icon: "💨", color: C.blue, cost: 5 },
    { key: "pwr", label: "Motor", icon: "⚡", color: C.red, cost: 5 },
    { key: "rel", label: "Confiab.", icon: "🔧", color: C.green, cost: 4 },
  ];
  const trainAreas = [
    { key: "sk", label: "Habilidade", icon: "🎯", color: C.gold, cost: 2 },
    { key: "rc", label: "Racecraft", icon: "🏎️", color: C.orange, cost: 2 },
    { key: "wet", label: "Chuva", icon: "🌧️", color: C.blue, cost: 2 },
    { key: "con", label: "Consistência", icon: "📊", color: C.green, cost: 2 },
  ];
  const greyParts = [
    { key: "flexi_wing", label: "Asa Flexível", bonus: "+3 aero", risk: 12, cost: 8 },
    { key: "trick_floor", label: "Fundo Irregular", bonus: "+3 car", risk: 15, cost: 10 },
    { key: "trick_diffuser", label: "Difusor Truque", bonus: "+2 aero/pwr", risk: 10, cost: 6 },
  ];

  return (
    <div>
      <SubTabs
        tabs={[
          { key: "dev", icon: "📈", label: "Desenvolvimento" },
          { key: "train", icon: "🏋️", label: "Treinamento" },
          { key: "grey", icon: "🕶️", label: "Área Cinzenta" },
        ]}
        active={sub}
        onChange={setSub}
        color={C.orange}
      />

      {sub === "dev" && ["d1", "d2"].map((dk) => {
        const driver = G.drivers.find((d) => d.id === team.d[dk === "d1" ? 0 : 1]);
        return driver && (
          <Card key={dk} title={`${driver.nat} ${driver.name}`} accent={team.color} style={{ marginBottom: 8 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
              {devAreas.map((a) => (
                <div key={a.key} style={{ background: C.bg2, borderRadius: 3, padding: "6px 8px" }}>
                  <div style={{ fontFamily: "Barlow Condensed", fontSize: 9, color: C.dim }}>{a.icon} {a.label}</div>
                  <Bar val={G.dev[dk][a.key]} max={15} color={a.color} h={4} right={`${G.dev[dk][a.key]}/15`} />
                  <Btn
                    onClick={() => setG((p) => {
                      const n = J(p);
                      if (n.spent + a.cost > n.budgetCap || n.dev[dk][a.key] >= 15) return p;
                      n.dev[dk][a.key]++;
                      n.spent += a.cost;
                      return n;
                    })}
                    v="secondary"
                    small
                    disabled={G.spent + a.cost > G.budgetCap || G.dev[dk][a.key] >= 15}
                    style={{ marginTop: 4, width: "100%", fontSize: 9 }}
                  >
                    +1 (${a.cost}M)
                  </Btn>
                </div>
              ))}
            </div>
          </Card>
        );
      })}

      {sub === "train" && ["d1", "d2"].map((dk) => {
        const driver = G.drivers.find((d) => d.id === team.d[dk === "d1" ? 0 : 1]);
        return driver && (
          <Card key={dk} title={`${driver.nat} ${driver.name}`} accent={team.color} style={{ marginBottom: 8 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 4 }}>
              {trainAreas.map((a) => (
                <div key={a.key} style={{ background: C.bg2, borderRadius: 3, padding: "6px", textAlign: "center" }}>
                  <div style={{ fontFamily: "Barlow Condensed", fontSize: 8, color: C.dim }}>{a.icon} {a.label}</div>
                  <div style={{ fontFamily: "Orbitron", fontSize: 14, fontWeight: 700, color: a.color }}>{Math.round(driver[a.key])}</div>
                  <div style={{ fontFamily: "Share Tech Mono", fontSize: 7, color: C.muted }}>+{G.training[dk][a.key]}/8</div>
                  <Btn
                    onClick={() => setG((p) => {
                      const n = J(p);
                      if (n.spent + 2 > n.budgetCap || n.training[dk][a.key] >= 8) return p;
                      n.training[dk][a.key]++;
                      n.spent += 2;
                      const dId = team.d[dk === "d1" ? 0 : 1];
                      n.drivers.find((x) => x.id === dId)[a.key] = CL(n.drivers.find((x) => x.id === dId)[a.key] + 1, 0, 99);
                      return n;
                    })}
                    v="secondary"
                    small
                    disabled={G.spent + 2 > G.budgetCap || G.training[dk][a.key] >= 8}
                    style={{ marginTop: 3, width: "100%", fontSize: 8 }}
                  >
                    Treinar $2M
                  </Btn>
                </div>
              ))}
            </div>
          </Card>
        );
      })}

      {sub === "grey" && (
        <>
          <Bar val={G.fiaRisk} max={100} color={G.fiaRisk > 40 ? C.red : C.orange} h={8} label="🚨 Risco FIA" right={`${G.fiaRisk}%`} />
          <div style={{ marginTop: 10 }}>
            {greyParts.map((gp) => (
              <Card key={gp.key} accent={G.greyParts[gp.key] ? C.red : C.muted} style={{ marginBottom: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.text }}>{gp.label}</div>
                    <div style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: C.dim }}>Bônus: {gp.bonus} • Risco: +{gp.risk}%</div>
                  </div>
                  <Btn
                    onClick={() => setG((p) => {
                      const n = J(p);
                      if (n.greyParts[gp.key]) {
                        n.greyParts[gp.key] = false;
                        n.fiaRisk = Math.max(0, n.fiaRisk - gp.risk / 2);
                      } else {
                        if (n.spent + gp.cost > n.budgetCap) return p;
                        n.greyParts[gp.key] = true;
                        n.spent += gp.cost;
                        n.fiaRisk += gp.risk;
                      }
                      return n;
                    })}
                    v={G.greyParts[gp.key] ? "danger" : "purple"}
                    small
                  >
                    {G.greyParts[gp.key] ? "Remover" : `Instalar ($${gp.cost}M)`}
                  </Btn>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
