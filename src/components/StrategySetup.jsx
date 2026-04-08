import { useState } from 'react';
import { C, TRACKS, TIRES } from '../constants';
import { J } from '../utils';
import { Btn, Card } from './ui';

export function StrategySetup({ G, onStart }) {
  const team = G.teams.find((t) => t.id === G.tid);
  const track = TRACKS[G.ri];
  const [st, setSt] = useState({ d1: ["medium", "hard", "soft"], d2: ["medium", "hard", "soft"] });

  if (!track) return null;

  return (
    <div>
      <Card title={`${track.flag} ${track.name} — ${track.laps}v`} accent={C.gold} style={{ marginBottom: 10 }}>
        <div style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.dim, display: "flex", gap: 16 }}>
          <span>Chuva: {(track.rain * 100).toFixed(0)}%</span>
          <span>Desgaste: {track.wear > .6 ? "⚠️ Alto" : "Normal"}</span>
          <span>Ultrapassagem: {(track.over * 100).toFixed(0)}%</span>
        </div>
      </Card>

      {["d1", "d2"].map((dk) => {
        const driver = G.drivers.find((d) => d.id === team.d[dk === "d1" ? 0 : 1]);
        return driver && (
          <Card key={dk} title={`${driver.nat} ${driver.name}`} accent={team.color} style={{ marginBottom: 8 }}>
            {[0, 1, 2].map((si) => (
              <div key={si} style={{ marginBottom: 6 }}>
                <div style={{ fontFamily: "Barlow Condensed", fontSize: 9, color: C.muted, marginBottom: 3 }}>
                  {si === 0 ? "1º STINT (Largada)" : si === 1 ? "2º STINT" : "3º STINT"}
                </div>
                <div style={{ display: "flex", gap: 3 }}>
                  {Object.entries(TIRES).map(([k, td]) => (
                    <button
                      key={k}
                      onClick={() => setSt((p) => { const n = J(p); n[dk][si] = k; return n; })}
                      style={{
                        padding: "3px 10px",
                        fontFamily: "Barlow Condensed",
                        fontSize: 9,
                        background: st[dk][si] === k ? `${td.color}22` : "transparent",
                        color: st[dk][si] === k ? td.color : C.muted,
                        border: `1px solid ${st[dk][si] === k ? td.color : C.border}`,
                        borderRadius: 3,
                        cursor: "pointer",
                      }}
                    >
                      {td.icon} {td.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.dim }}>
              {st[dk].map((t) => TIRES[t].icon).join(" → PIT → ")}
            </div>
          </Card>
        );
      })}
      <Btn onClick={() => onStart(st)} v="primary" style={{ width: "100%", padding: 12, fontSize: 14 }}>
        🏁 INICIAR CORRIDA
      </Btn>
    </div>
  );
}
