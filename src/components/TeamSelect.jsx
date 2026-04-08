import { useState } from 'react';
import { C, ALL_DRIVERS, TEAMS_DATA } from '../constants';
import { Bar } from './ui';

export function TeamSelect({ onPick }) {
  const [hov, setHov] = useState(null);

  return (
    <div style={{
      minHeight: "100vh",
      background: `radial-gradient(ellipse at 50% 0%,#0a0a2a 0%,${C.bg} 70%)`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
    }}>
      <div style={{ fontFamily: "Orbitron", fontSize: 26, fontWeight: 900, color: C.text, letterSpacing: 5 }}>
        COCKPIT MANAGER
      </div>
      <div style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: C.gold, letterSpacing: 8, marginBottom: 6 }}>
        FORMULA 1 • 2024
      </div>
      <div style={{ fontFamily: "Barlow", fontSize: 11, color: C.dim, marginBottom: 28, maxWidth: 480, textAlign: "center", lineHeight: 1.6 }}>
        Finanças, pilotos, componentes, investidores obscuros, peças ilegais, academia de jovens. O submundo da F1.
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 8, maxWidth: 1000, width: "100%" }}>
        {TEAMS_DATA.map((t) => {
          const h = hov === t.id;
          return (
            <div
              key={t.id}
              onClick={() => onPick(t.id)}
              onMouseEnter={() => setHov(t.id)}
              onMouseLeave={() => setHov(null)}
              style={{
                background: h ? C.bg2 : C.bg1,
                border: `1px solid ${h ? t.color : C.border}`,
                borderLeft: `3px solid ${t.color}`,
                borderRadius: 5,
                padding: "11px 13px",
                cursor: "pointer",
                transition: "all .15s",
              }}
            >
              <div style={{ fontFamily: "Orbitron", fontSize: 10, fontWeight: 700, color: t.color }}>
                {t.name}
              </div>
              <div style={{ fontFamily: "Barlow", fontSize: 9, color: C.dim, marginTop: 2 }}>
                {ALL_DRIVERS[t.d[0]]?.nat} {ALL_DRIVERS[t.d[0]]?.name} & {ALL_DRIVERS[t.d[1]]?.nat} {ALL_DRIVERS[t.d[1]]?.name}
              </div>
              <div style={{ display: "flex", gap: 5, marginTop: 6 }}>
                <Bar val={t.car} label="CAR" color={t.color} h={3} />
                <Bar val={t.pwr} label="PWR" color={t.color} h={3} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
