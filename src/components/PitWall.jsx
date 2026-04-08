import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  C, TRACKS, TIRES, COMP_DEFS, PTS,
  RACE_MSGS, SAFETY_MSGS, DRAMA_MSGS,
} from '../constants';
import { R, RI, CL, PK, J } from '../utils';
import { processRaceFinances } from '../utils/finance';
import { Bar, Btn, Card } from './ui';

// ── Shared simulation logic (used by advance & skip) ──
function simulateBlock(grid, G, startLap, block, track, weather, team, strat, action) {
  const newEvs = [];

  grid.forEach((e) => {
    if (e.dnf || e.ret) return;
    const d = G.drivers.find((x) => x.id === e.dId);
    const tm = G.teams.find((t) => t.id === e.tId);
    if (!d || !tm) return;
    const isP = e.tId === G.tid;

    // Player actions
    if (isP && action) {
      if (action.pit === e.dId) {
        e.tire = action.pitTire;
        e.tireLife = 100;
        e.lapsOnTire = 0;
        e.pits++;
        e.si++;
        e.sc -= 22;
        newEvs.push({ lap: startLap + 1, msg: `🔧 PIT — ${d.nat} ${d.name} → ${TIRES[action.pitTire].icon} ${TIRES[action.pitTire].label}` });
      }
      if (action.retire === e.dId) {
        e.ret = true;
        newEvs.push({ lap: startLap + 1, msg: `🏳️ ${d.nat} ${d.name} abandona.` });
        return;
      }
    }

    const td = TIRES[e.tire];
    e.tireLife = CL(e.tireLife - td.wear * track.wear * block * .35, 0, 100);
    e.lapsOnTire += block;
    const car = (tm.car + tm.aero + tm.pwr) / 3;
    const wetP = weather === "wet" && !["wet", "inter"].includes(e.tire) ? -15 : 0;
    const intB = weather === "damp" && e.tire === "inter" ? 3 : 0;
    const tP = td.pace * (e.tireLife / 100);
    const tD = e.tireLife < 30 ? -(30 - e.tireLife) * .2 : 0;
    let dev = 0, grey = 0, cB = 0;
    if (isP && e.dk) {
      dev = (G.dev[e.dk].aero + G.dev[e.dk].pwr + G.dev[e.dk].rel) * .15;
      if (G.greyParts.flexi_wing) grey += 2;
      if (G.greyParts.trick_floor) grey += 2.5;
      if (G.greyParts.trick_diffuser) grey += 1.5;
      COMP_DEFS.forEach((cd) => {
        const ac = G.comps[e.dk][cd.key].units.find((u) => u.id === G.comps[e.dk][cd.key].active);
        if (ac) cB += (ac.life - 50) * .01;
      });
    }
    e.sc += (car * .35 + d.sk * .2 + d.rc * .1 * track.over + tP + tD + wetP + intB + (d.mor - 70) * .08 + dev + grey + cB + R(-2.5, 2.5)) * block;

    // AI pit stops
    if (!isP && e.tireLife < 20 && e.pits < 3) {
      const nt = weather === "wet" ? "wet" : weather === "damp" ? "inter" : (e.pits === 0 ? "hard" : "medium");
      e.tire = nt;
      e.tireLife = 100;
      e.lapsOnTire = 0;
      e.pits++;
      e.sc -= 22;
      newEvs.push({ lap: startLap + RI(1, block), msg: `🔧 PIT — ${d.nat} ${d.name} → ${TIRES[nt].icon}` });
    }

    // Reliability DNF
    const relB = isP && e.dk ? G.dev[e.dk].rel * 2 : 0;
    if (Math.random() * 100 > (tm.rel + relB) * 1.05 && Math.random() < .035 * block) {
      e.dnf = true;
      newEvs.push({ lap: startLap + RI(1, block), msg: `💥 DNF — ${d.nat} ${d.name}!` });
    }
  });

  // Race commentary
  if (Math.random() < .65) {
    const ac = grid.filter((g) => !g.dnf && !g.ret);
    if (ac.length >= 2) {
      const s = [...ac].sort((a, b) => b.sc - a.sc);
      const i1 = RI(0, Math.min(8, s.length - 1));
      const i2 = (i1 + RI(1, 3)) % s.length;
      const d1n = G.drivers.find((x) => x.id === s[i1].dId);
      const d2n = G.drivers.find((x) => x.id === s[i2].dId);
      if (d1n && d2n) {
        newEvs.push({
          lap: startLap + RI(1, block),
          msg: PK(RACE_MSGS).replace("{d}", `${d1n.nat} ${d1n.name}`).replace("{d2}", `${d2n.nat} ${d2n.name}`).replace("{c}", RI(1, 18)),
        });
      }
    }
  }

  // Safety car
  if (Math.random() < .12) {
    const ac = grid.filter((g) => !g.dnf && !g.ret);
    const rnd = PK(ac);
    const dn = rnd ? G.drivers.find((x) => x.id === rnd.dId) : null;
    newEvs.push({
      lap: startLap + RI(1, block),
      msg: PK(SAFETY_MSGS).replace("{c}", RI(1, 18)).replace("{d}", dn?.name || "piloto"),
    });
    const avg = ac.reduce((s, g) => s + g.sc, 0) / ac.length;
    ac.forEach((g) => { g.sc = g.sc * .85 + avg * .15; });
  }

  // Player auto-pit (for skip mode) — if tire below 15% and still have strategy stints
  if (!action) {
    grid.filter((g) => g.tId === G.tid && !g.dnf && !g.ret && g.tireLife < 15 && g.pits < 3).forEach((e) => {
      const d = G.drivers.find((x) => x.id === e.dId);
      if (!d) return;
      const nextTire = strat && e.dk && e.si + 1 < strat[e.dk].length
        ? strat[e.dk][e.si + 1]
        : (weather === "wet" ? "wet" : "medium");
      e.tire = nextTire;
      e.tireLife = 100;
      e.lapsOnTire = 0;
      e.pits++;
      e.si++;
      e.sc -= 22;
      newEvs.push({ lap: startLap + RI(1, block), msg: `🔧 AUTO PIT — ${d.nat} ${d.name} → ${TIRES[nextTire].icon}` });
    });
  }

  // Re-sort positions
  const alive = grid.filter((g) => !g.dnf && !g.ret).sort((a, b) => b.sc - a.sc);
  alive.forEach((g, i) => { g.pos = i + 1; });
  grid.filter((g) => g.dnf || g.ret).forEach((g, i) => { g.pos = alive.length + i + 1; });

  return newEvs;
}


export function PitWall({ G, setG, strat, onEnd }) {
  const team = G.teams.find((t) => t.id === G.tid);
  const track = TRACKS[G.ri];
  const weather = useRef(
    Math.random() < track.rain ? (Math.random() < .5 ? "wet" : "damp") : "dry"
  ).current;

  const [grid, setGrid] = useState(() => {
    const g = [];
    const seenDriverIds = new Set(); // ← FIX: prevent duplicate drivers

    G.teams.forEach((tm) => {
      tm.d.forEach((dId) => {
        if (dId < 0 || seenDriverIds.has(dId)) return; // ← skip invalid/duplicate
        seenDriverIds.add(dId);

        const d = G.drivers.find((x) => x.id === dId);
        if (!d) return;
        const car = (tm.car + tm.aero + tm.pwr) / 3;
        const isP = tm.id === G.tid;
        const dk = isP ? (dId === team.d[0] ? "d1" : "d2") : null;
        let dev = 0, grey = 0, compB = 0;
        if (isP && dk) {
          dev = (G.dev[dk].aero + G.dev[dk].pwr) * .3;
          if (G.greyParts.flexi_wing) grey += 3;
          if (G.greyParts.trick_floor) grey += 3;
          if (G.greyParts.trick_diffuser) grey += 2;
          COMP_DEFS.forEach((cd) => {
            const ac = G.comps[dk][cd.key].units.find((u) => u.id === G.comps[dk][cd.key].active);
            if (ac) compB += (ac.life - 50) * .01;
          });
        }
        const qs = car * .4 + d.sk * .35 + d.rc * .15 + (d.mor - 70) * .1 + dev + grey + compB + R(-3, 3);
        const startTire = isP ? strat[dk][0] : "medium";
        g.push({ dId, tId: tm.id, dk, qs, pos: 0, gPos: 0, tire: startTire, tireLife: 100, lapsOnTire: 0, pits: 0, dnf: false, ret: false, sc: 0, fl: false, pts: 0, si: 0 });
      });
    });
    g.sort((a, b) => b.qs - a.qs);
    g.forEach((x, i) => { x.pos = i + 1; x.gPos = i + 1; });
    return g;
  });

  const [lap, setLap] = useState(0);
  const [events, setEvents] = useState([{
    lap: 0,
    msg: `🟢 LUZES APAGADAS! ${track.flag} ${track.name} — ${weather === "dry" ? "☀️ Seco" : weather === "damp" ? "🌦️ Úmido" : "🌧️ Chuva"}`,
  }]);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pitModal, setPitModal] = useState(null);
  const [pitTire, setPitTire] = useState("medium");
  const feedRef = useRef(null);

  useEffect(() => {
    feedRef.current?.scrollTo(0, feedRef.current.scrollHeight);
  }, [events]);

  const playerCars = useMemo(() => grid.filter((g) => g.tId === G.tid), [grid]);

  // ── Advance 5 laps ──
  const advance = useCallback((action) => {
    if (done || busy) return;
    setBusy(true);
    const block = Math.min(5, track.laps - lap);
    const newEvs = simulateBlock(grid, G, lap, block, track, weather, team, strat, action);

    const nLap = Math.min(lap + block, track.laps);
    newEvs.push({ lap: nLap, msg: `─── V${nLap}/${track.laps} ───`, m: true });
    setGrid([...grid]);
    setEvents((p) => [...p, ...newEvs]);
    setLap(nLap);

    if (nLap >= track.laps) {
      finalizeRacePositions();
    }
    setTimeout(() => setBusy(false), 200);
  }, [grid, G, lap, track, weather, done, busy, team, strat]);

  // ── Skip to end ──
  const skipToEnd = useCallback(() => {
    if (done || busy) return;
    setBusy(true);
    const allEvs = [];
    let curLap = lap;

    while (curLap < track.laps) {
      const block = Math.min(5, track.laps - curLap);
      const evs = simulateBlock(grid, G, curLap, block, track, weather, team, strat, null);
      curLap = Math.min(curLap + block, track.laps);
      evs.push({ lap: curLap, msg: `─── V${curLap}/${track.laps} ───`, m: true });
      allEvs.push(...evs);
    }

    setGrid([...grid]);
    setEvents((p) => [...p, ...allEvs]);
    setLap(track.laps);
    finalizeRacePositions();
    setTimeout(() => setBusy(false), 200);
  }, [grid, G, lap, track, weather, done, busy, team, strat]);

  // ── Finalize: assign points and fastest lap ──
  const finalizeRacePositions = () => {
    const alive = grid.filter((g) => !g.dnf && !g.ret).sort((a, b) => b.sc - a.sc);
    const t10 = alive.slice(0, 10);
    if (t10.length) { PK(t10).fl = true; }
    alive.forEach((g, i) => { g.pts = (PTS[i] || 0) + (g.fl && i < 10 ? 1 : 0); });
    setDone(true);
  };

  // ── Finish race: apply results to game state ──
  const finishRace = () => {
    const alive = grid.filter((g) => !g.dnf && !g.ret).sort((a, b) => b.sc - a.sc);
    setG((prev) => {
      const n = J(prev);
      alive.forEach((g, i) => {
        const pts = (PTS[i] || 0) + (g.fl && i < 10 ? 1 : 0);
        n.dPts[g.dId] = (n.dPts[g.dId] || 0) + pts;
        n.tPts[g.tId] = (n.tPts[g.tId] || 0) + pts;
      });

      // Component wear
      ["d1", "d2"].forEach((dk, i) => {
        const entry = grid.find((g) => g.dId === team.d[i]);
        const mult = entry?.ret ? .3 : 1;
        if (entry && !entry.dnf) {
          COMP_DEFS.forEach((cd) => {
            const ac = n.comps[dk][cd.key].units.find((u) => u.id === n.comps[dk][cd.key].active);
            if (ac) ac.life = CL(ac.life - R(cd.wr[0], cd.wr[1]) * mult, 0, 100);
          });
        }
      });

      // ═══ FINANCIAL PROCESSING ═══
      const finResult = processRaceFinances(n);
      Object.assign(n, finResult.state);
      finResult.news.forEach((nw) => n.news.push(nw));

      // FIA inspection
      if (Math.random() * 100 < n.fiaRisk) {
        const caught = Object.keys(n.greyParts).filter((k) => n.greyParts[k]);
        if (caught.length > 0) {
          const pen = caught.length * 15;
          n.tPts[n.tid] = Math.max(0, (n.tPts[n.tid] || 0) - pen);
          n.spent += caught.length * 10;
          caught.forEach((k) => { n.greyParts[k] = false; });
          n.fiaRisk = CL(n.fiaRisk - 20, 0, 100);
          n.news.push({ r: n.ri + 1, t: "fia", text: `🚨 FIA! Peças ilegais! -${pen}pts, multa $${caught.length * 10}M!` });
        } else {
          n.fiaRisk = Math.max(0, n.fiaRisk - 5);
          n.news.push({ r: n.ri + 1, t: "fia", text: `⚖️ Inspeção FIA. Nada encontrado.` });
        }
      }

      // Drama events
      if (Math.random() < .5) {
        const dr = PK(DRAMA_MSGS);
        const dd1 = n.drivers.find((x) => x.id === team.d[0]);
        const dd2 = n.drivers.find((x) => x.id === team.d[1]);
        if (dd1 && dd2) {
          const txt = dr.t.replace("{d1}", dd1.name).replace("{d2}", dd2.name).replace("{team}", team.name);
          dd1.mor = CL(dd1.mor + dr.m1, 20, 100);
          dd2.mor = CL(dd2.mor + dr.m2, 20, 100);
          if (dr.fr) n.fiaRisk += dr.fr;
          n.news.push({ r: n.ri + 1, t: "drama", text: txt });
        }
      }

      // Race result news
      const p1r = alive.find((g) => g.dId === team.d[0]);
      const p2r = alive.find((g) => g.dId === team.d[1]);
      n.news.push({
        r: n.ri + 1,
        t: "result",
        text: `${track.flag} ${track.name}: ${n.drivers.find((x) => x.id === team.d[0])?.name} ${p1r ? `P${alive.indexOf(p1r) + 1}(+${p1r.pts})` : "OUT"} | ${n.drivers.find((x) => x.id === team.d[1])?.name} ${p2r ? `P${alive.indexOf(p2r) + 1}(+${p2r.pts})` : "OUT"}`,
      });

      n.ri++;
      return n;
    });
    onEnd();
  };

  return (
    <div>
      {/* Pit modal */}
      {pitModal !== null && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.85)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Card accent={C.gold} style={{ width: 340, background: C.bg }}>
            <div style={{ fontFamily: "Orbitron", fontSize: 11, color: C.gold, marginBottom: 8 }}>
              🔧 PIT — {G.drivers.find((d) => d.id === pitModal)?.name}
            </div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 10 }}>
              {Object.entries(TIRES).map(([k, td]) => (
                <button
                  key={k}
                  onClick={() => setPitTire(k)}
                  style={{
                    padding: "5px 12px",
                    fontFamily: "Barlow Condensed",
                    fontSize: 10,
                    background: pitTire === k ? `${td.color}22` : "transparent",
                    color: pitTire === k ? td.color : C.muted,
                    border: `1px solid ${pitTire === k ? td.color : C.border}`,
                    borderRadius: 3,
                    cursor: "pointer",
                  }}
                >
                  {td.icon} {td.label}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <Btn onClick={() => { advance({ pit: pitModal, pitTire }); setPitModal(null); }} v="gold" style={{ flex: 1 }}>OK</Btn>
              <Btn onClick={() => setPitModal(null)} v="secondary" style={{ flex: 1 }}>X</Btn>
            </div>
          </Card>
        </div>
      )}

      {/* Race header */}
      <div style={{ textAlign: "center", marginBottom: 8 }}>
        <div style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: C.gold, letterSpacing: 3 }}>RD {G.ri + 1} • PIT WALL</div>
        <div style={{ fontFamily: "Orbitron", fontSize: 16, fontWeight: 800, color: C.text }}>{track.flag} {track.name}</div>
        <div style={{ fontFamily: "Share Tech Mono", fontSize: 10, color: C.dim }}>
          V{lap}/{track.laps} • {weather === "dry" ? "☀️" : weather === "damp" ? "🌦️" : "🌧️"}
        </div>
        <div style={{ width: "100%", height: 3, background: C.border, borderRadius: 2, marginTop: 5 }}>
          <div style={{ height: "100%", width: `${(lap / track.laps) * 100}%`, background: `linear-gradient(90deg,${C.red},${C.gold})`, borderRadius: 2, transition: "width .3s" }} />
        </div>
      </div>

      {/* Positions + Radio */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        <Card title="📊 Posições" accent={C.gold} style={{ maxHeight: 300, overflowY: "auto" }}>
          {grid.filter((g) => !g.dnf && !g.ret).sort((a, b) => b.sc - a.sc).map((g, i) => {
            const d = G.drivers.find((x) => x.id === g.dId);
            const tm = G.teams.find((t) => t.id === g.tId);
            const isP = g.tId === G.tid;
            const td = TIRES[g.tire];
            return d && (
              <div key={g.dId} style={{
                display: "grid",
                gridTemplateColumns: "22px 1fr 40px 28px",
                alignItems: "center",
                padding: "2px 0",
                borderBottom: `1px solid ${C.border}08`,
                borderLeft: isP ? `2px solid ${team.color}` : "2px solid transparent",
                paddingLeft: 3,
                background: i === 0 ? `${C.gold}08` : "transparent",
              }}>
                <span style={{ fontFamily: "Orbitron", fontSize: 9, fontWeight: 700, color: i < 3 ? C.gold : C.text }}>{i + 1}</span>
                <span style={{ fontFamily: "Barlow Condensed", fontSize: 10, color: isP ? team.color : C.text, fontWeight: isP ? 700 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {d.name} <span style={{ color: C.muted, fontSize: 8 }}>{tm?.s}</span>
                </span>
                <span style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: td?.color }}>{td?.icon}{Math.round(g.tireLife)}%</span>
                <span style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.muted }}>P{g.pits}</span>
              </div>
            );
          })}
          {grid.filter((g) => g.dnf || g.ret).map((g) => {
            const d = G.drivers.find((x) => x.id === g.dId);
            return d && (
              <div key={g.dId} style={{ padding: "2px 3px", fontFamily: "Barlow Condensed", fontSize: 9, color: C.red, opacity: .5 }}>
                — {d.name} ({g.ret ? "RET" : "DNF"})
              </div>
            );
          })}
        </Card>

        <Card title="📻 Rádio" accent={C.orange} style={{ maxHeight: 300, overflowY: "auto" }}>
          <div ref={feedRef} style={{ maxHeight: 270, overflowY: "auto" }}>
            {events.map((ev, i) => (
              <div key={i} style={{
                padding: "2px 0",
                borderBottom: `1px solid ${C.border}08`,
                fontFamily: ev.m ? "Share Tech Mono" : "Barlow",
                fontSize: ev.m ? 8 : 9,
                color: ev.m ? C.muted : C.text,
                textAlign: ev.m ? "center" : "left",
              }}>
                {ev.msg}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Controls */}
      <Card title="🎮 Controles" accent={team.color} style={{ marginBottom: 8 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          {playerCars.map((pc) => {
            const d = G.drivers.find((x) => x.id === pc.dId);
            const td = TIRES[pc.tire];
            const out = pc.dnf || pc.ret;
            return d && (
              <div key={pc.dId} style={{ background: C.bg2, borderRadius: 3, padding: "7px 9px", opacity: out ? .35 : 1 }}>
                <div style={{ fontFamily: "Orbitron", fontSize: 9, fontWeight: 700, color: team.color }}>{d.nat} {d.name}</div>
                <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.dim }}>P{pc.pos} (grid P{pc.gPos}) • {pc.pits}pit</div>
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 3 }}>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: td?.color }}>{td?.icon}</span>
                  <div style={{ flex: 1 }}>
                    <Bar val={pc.tireLife} color={pc.tireLife > 40 ? C.green : pc.tireLife > 20 ? C.orange : C.red} h={3} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 3, marginTop: 4 }}>
                  <Btn
                    onClick={() => { setPitModal(pc.dId); setPitTire(weather === "wet" ? "wet" : "medium"); }}
                    v="gold"
                    small
                    disabled={out || done}
                  >
                    🔧 PIT
                  </Btn>
                  <Btn onClick={() => advance({ retire: pc.dId })} v="danger" small disabled={out || done}>
                    🏳️
                  </Btn>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Advance / Skip / Finish */}
      {!done ? (
        <div style={{ display: "flex", gap: 8 }}>
          <Btn onClick={() => advance(null)} v="primary" disabled={busy} style={{ flex: 2, padding: 10, fontSize: 12 }}>
            ▶ AVANÇAR 5 VOLTAS
          </Btn>
          <Btn onClick={skipToEnd} v="secondary" disabled={busy} style={{ flex: 1, padding: 10, fontSize: 11 }}>
            ⏩ IR PARA RESULTADO
          </Btn>
        </div>
      ) : (
        <div>
          <Card accent={C.gold} style={{ marginBottom: 6, textAlign: "center" }}>
            <div style={{ fontFamily: "Orbitron", fontSize: 12, fontWeight: 800, color: C.gold }}>🏁 FIM</div>
            {playerCars.map((pc) => {
              const d = G.drivers.find((x) => x.id === pc.dId);
              const p = grid.filter((g) => !g.dnf && !g.ret).sort((a, b) => b.sc - a.sc).findIndex((g) => g.dId === pc.dId) + 1;
              return d && (
                <div key={pc.dId} style={{ fontFamily: "Barlow Condensed", fontSize: 11, color: C.text, marginTop: 3 }}>
                  {d.nat} {d.name}: {pc.ret ? "RET" : pc.dnf ? "DNF" : `P${p}`} {pc.fl ? "⚡" : ""} +{pc.pts || 0}pts
                </div>
              );
            })}
          </Card>
          <Btn onClick={finishRace} v="gold" style={{ width: "100%", padding: 10, fontSize: 12 }}>
            CONTINUAR →
          </Btn>
        </div>
      )}
    </div>
  );
}
