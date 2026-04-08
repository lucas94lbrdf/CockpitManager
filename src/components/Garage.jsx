import { C, COMP_DEFS } from '../constants';
import { J } from '../utils';
import { Btn, Card } from './ui';

export function Garage({ G, setG }) {
  const team = G.teams.find((t) => t.id === G.tid);

  return (
    <div>
      <div style={{ fontFamily: "Share Tech Mono", fontSize: 10, color: C.dim, marginBottom: 8 }}>
        Escolha qual unidade usar. Budget: ${(G.budgetCap - G.spent).toFixed(0)}M
      </div>
      {["d1", "d2"].map((dk) => {
        const driver = G.drivers.find((d) => d.id === team.d[dk === "d1" ? 0 : 1]);
        return driver && (
          <Card key={dk} title={`${driver.nat} ${driver.name} #${driver.n}`} accent={team.color} style={{ marginBottom: 10 }}>
            {COMP_DEFS.map((cd) => {
              const comp = G.comps[dk][cd.key];
              const over = comp.units.length > cd.limit;
              return (
                <div key={cd.key} style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                    <span style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: C.dim }}>
                      {cd.icon} {cd.name}{" "}
                      <span style={{ color: over ? C.red : C.muted }}>({comp.units.length}/{cd.limit})</span>
                    </span>
                    <Btn
                      onClick={() => setG((p) => {
                        const n = J(p);
                        const c = COMP_DEFS.find((c) => c.key === cd.key);
                        if (n.spent + c.cost > n.budgetCap) return p;
                        const units = n.comps[dk][cd.key].units;
                        const nid = units.length + 1;
                        units.push({ id: nid, life: 100 });
                        n.comps[dk][cd.key].active = nid;
                        n.spent += c.cost;
                        if (units.length > c.limit) n.fiaRisk += 3;
                        return n;
                      })}
                      v="blue"
                      small
                      disabled={G.spent + cd.cost > G.budgetCap}
                    >
                      + Novo (${cd.cost}M)
                    </Btn>
                  </div>
                  <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                    {comp.units.map((u) => {
                      const a = comp.active === u.id;
                      const lc = u.life > 50 ? C.green : u.life > 25 ? C.orange : C.red;
                      return (
                        <button
                          key={u.id}
                          onClick={() => setG((p) => {
                            const n = J(p);
                            n.comps[dk][cd.key].active = u.id;
                            return n;
                          })}
                          style={{
                            padding: "3px 8px",
                            fontFamily: "Share Tech Mono",
                            fontSize: 9,
                            background: a ? `${lc}22` : C.bg2,
                            color: a ? lc : C.muted,
                            border: `1px solid ${a ? lc : C.border}`,
                            borderRadius: 3,
                            cursor: "pointer",
                            minWidth: 56,
                            textAlign: "center",
                          }}
                        >
                          #{u.id} {Math.round(u.life)}%
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </Card>
        );
      })}
    </div>
  );
}
