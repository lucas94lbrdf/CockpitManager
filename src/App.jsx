import { useState } from 'react';
import { C, FONTS, TRACKS } from './constants';
import { mkState } from './utils';
import {
  Office,
  DriverMarket,
  Factory,
  Garage,
  StrategySetup,
  PitWall,
  Standings,
  News,
  SeasonEnd,
  TeamSelect,
} from './components';

// ═══════════════════════════════
//  MAIN APP
// ═══════════════════════════════
export default function App() {
  const [screen, setScreen] = useState("select");
  const [G, setG] = useState(null);
  const [strat, setStrat] = useState(null);

  const TABS = [
    { key: "office", icon: "💼", label: "Escritório" },
    { key: "market", icon: "🔄", label: "Pilotos" },
    { key: "factory", icon: "🏭", label: "Fábrica" },
    { key: "garage", icon: "🔧", label: "Garagem" },
    { key: "pitwall", icon: "🏁", label: "Corrida" },
    { key: "standings", icon: "🏆", label: "Tabela" },
    { key: "news", icon: "📰", label: "News" },
  ];

  const team = G ? G.teams.find((t) => t.id === G.tid) : null;
  const seasonOver = G && G.ri >= TRACKS.length;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "Barlow, sans-serif" }}>
      <style>{FONTS}</style>
      <style>{`*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:${C.bg}}::-webkit-scrollbar-thumb{background:${C.border};border-radius:2px}@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {screen === "select" && (
        <TeamSelect onPick={(id) => { setG(mkState(id)); setScreen("main"); }} />
      )}

      {screen === "main" && G && !seasonOver && (
        <div style={{ maxWidth: 860, margin: "0 auto", padding: "10px 12px 50px", animation: "fadeIn .2s ease" }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, padding: "6px 0", borderBottom: `1px solid ${C.border}` }}>
            <div>
              <div style={{ fontFamily: "Orbitron", fontSize: 13, fontWeight: 800, color: team?.color }}>{team?.name}</div>
              <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.dim }}>
                {G.season} • RD {G.ri + 1}/{TRACKS.length} {TRACKS[G.ri] && `• ${TRACKS[G.ri].flag} ${TRACKS[G.ri].name}`}
              </div>
            </div>
            <div style={{ fontFamily: "Share Tech Mono", fontSize: 9, textAlign: "right", display: "flex", gap: 10 }}>
              <span style={{ color: C.gold }}>${(G.budgetCap - G.spent).toFixed(0)}M</span>
              {G.fiaRisk > 15 && <span style={{ color: C.red }}>FIA:{G.fiaRisk}%</span>}
              {G.shadyDebt > 0 && <span style={{ color: C.purple }}>Dív:${G.shadyDebt}M</span>}
              {G.loans.length > 0 && <span style={{ color: C.blue }}>Emp:{G.loans.length}</span>}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div style={{ display: "flex", gap: 1, marginBottom: 12, overflowX: "auto" }}>
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setG((p) => ({ ...p, tab: t.key }))}
                style={{
                  padding: "5px 10px",
                  fontFamily: "Barlow Condensed",
                  fontSize: 10,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  background: G.tab === t.key ? `${team?.color || C.gold}15` : "transparent",
                  color: G.tab === t.key ? (team?.color || C.gold) : C.muted,
                  border: "none",
                  borderBottom: G.tab === t.key ? `2px solid ${team?.color || C.gold}` : "2px solid transparent",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {G.tab === "office" && <Office G={G} setG={setG} />}
          {G.tab === "market" && <DriverMarket G={G} setG={setG} />}
          {G.tab === "factory" && <Factory G={G} setG={setG} />}
          {G.tab === "garage" && <Garage G={G} setG={setG} />}
          {G.tab === "pitwall" && !strat && <StrategySetup G={G} onStart={(s) => { setStrat(s); }} />}
          {G.tab === "pitwall" && strat && (
            <PitWall
              G={G}
              setG={setG}
              strat={strat}
              onEnd={() => { setStrat(null); setG((p) => ({ ...p, tab: "office" })); }}
            />
          )}
          {G.tab === "standings" && <Standings G={G} />}
          {G.tab === "news" && <News G={G} />}
        </div>
      )}

      {screen === "main" && G && seasonOver && (
        <div style={{ maxWidth: 600, margin: "0 auto", padding: "40px 12px", animation: "fadeIn .2s ease" }}>
          <SeasonEnd
            G={G}
            onNew={() => {
              const ns = mkState(G.tid);
              ns.season = G.season + 1;
              setG(ns);
            }}
          />
        </div>
      )}
    </div>
  );
}
