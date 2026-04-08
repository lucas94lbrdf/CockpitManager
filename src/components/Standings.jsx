import { useState } from 'react';
import { C } from '../constants';
import { Btn, Card } from './ui';

export function Standings({ G }) {
  const [tab, setTab] = useState("d");

  const ds = Object.entries(G.dPts)
    .sort((a, b) => b[1] - a[1])
    .map(([id, pts]) => ({ d: G.drivers.find((x) => x.id === +id), pts }))
    .filter((s) => s.d);

  const ts = Object.entries(G.tPts)
    .sort((a, b) => b[1] - a[1])
    .map(([id, pts]) => ({ t: G.teams.find((t) => t.id === id), pts }))
    .filter((s) => s.t);

  return (
    <div>
      <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
        <Btn onClick={() => setTab("d")} v={tab === "d" ? "gold" : "secondary"} small>Pilotos</Btn>
        <Btn onClick={() => setTab("t")} v={tab === "t" ? "gold" : "secondary"} small>Construtores</Btn>
      </div>

      <Card>
        {tab === "d"
          ? ds.map((s, i) => {
            const tm = G.teams.find((t) => t.d.includes(s.d.id));
            const isP = tm?.id === G.tid;
            return (
              <div key={s.d.id} style={{
                display: "grid",
                gridTemplateColumns: "24px 1fr 45px",
                padding: "4px 0",
                borderBottom: `1px solid ${C.border}`,
                borderLeft: isP ? `2px solid ${tm?.color}` : "2px solid transparent",
                paddingLeft: 4,
              }}>
                <span style={{ fontFamily: "Orbitron", fontSize: 10, fontWeight: 700, color: i < 3 ? C.gold : C.text }}>{i + 1}</span>
                <span style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: isP ? tm?.color : C.text }}>{s.d.nat} {s.d.name}</span>
                <span style={{ fontFamily: "Orbitron", fontSize: 10, fontWeight: 700, color: C.text, textAlign: "right" }}>{s.pts}</span>
              </div>
            );
          })
          : ts.map((s, i) => {
            const isP = s.t?.id === G.tid;
            return (
              <div key={s.t?.id} style={{
                display: "grid",
                gridTemplateColumns: "24px 1fr 45px",
                padding: "5px 0",
                borderBottom: `1px solid ${C.border}`,
                borderLeft: `2px solid ${s.t?.color || C.muted}`,
                paddingLeft: 4,
              }}>
                <span style={{ fontFamily: "Orbitron", fontSize: 10, fontWeight: 700, color: i < 3 ? C.gold : C.text }}>{i + 1}</span>
                <span style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: isP ? s.t?.color : C.text }}>{s.t?.name}</span>
                <span style={{ fontFamily: "Orbitron", fontSize: 10, fontWeight: 700, color: C.text, textAlign: "right" }}>{s.pts}</span>
              </div>
            );
          })}
      </Card>
    </div>
  );
}
