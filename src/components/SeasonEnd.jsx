import { C } from '../constants';
import { Btn, Card } from './ui';

export function SeasonEnd({ G, onNew }) {
  const ds = Object.entries(G.dPts)
    .sort((a, b) => b[1] - a[1])
    .map(([id, pts]) => ({ d: G.drivers.find((x) => x.id === +id), pts }))
    .filter((s) => s.d);

  const ts = Object.entries(G.tPts)
    .sort((a, b) => b[1] - a[1])
    .map(([id, pts]) => ({ t: G.teams.find((t) => t.id === id), pts }))
    .filter((s) => s.t);

  const won = ts[0]?.t?.id === G.tid;

  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontFamily: "Orbitron", fontSize: 10, color: C.gold, letterSpacing: 4 }}>
        TEMPORADA {G.season}
      </div>
      <div style={{ fontFamily: "Orbitron", fontSize: 24, fontWeight: 900, color: C.gold, marginTop: 4 }}>
        🏆 {ds[0]?.d?.nat} {ds[0]?.d?.name}
      </div>
      <div style={{ fontFamily: "Share Tech Mono", fontSize: 13, color: C.dim }}>
        {ds[0]?.pts} pontos
      </div>

      <Card title="Top 5 Construtores" accent={won ? C.gold : C.dim} style={{ marginTop: 16, textAlign: "left" }}>
        {ts.slice(0, 5).map((s, i) => (
          <div key={i} style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "4px 0",
            borderBottom: `1px solid ${C.border}`,
            fontFamily: "Barlow Condensed",
            fontSize: 11,
          }}>
            <span style={{ color: i < 3 ? C.gold : C.text }}>{i + 1}. {s.t?.name}</span>
            <span style={{ fontWeight: 700 }}>{s.pts}</span>
          </div>
        ))}
      </Card>

      {won && (
        <div style={{ fontFamily: "Orbitron", fontSize: 12, color: C.gold, marginTop: 12 }}>
          🎉 CAMPEÃO! 🎉
        </div>
      )}

      <Btn onClick={onNew} v="gold" style={{ marginTop: 14, padding: "10px 30px", fontSize: 13 }}>
        NOVA TEMPORADA →
      </Btn>
    </div>
  );
}
