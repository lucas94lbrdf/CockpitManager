// ════════════════════════════════════════════════════════════
//  F1 COCKPIT MANAGER v4 — GAME STATE FACTORY
// ════════════════════════════════════════════════════════════

import {
  TEAMS_DATA, ALL_DRIVERS, COMP_DEFS,
  TEAM_SPONSORS_POOL, DRIVER_SPONSORS_POOL,
} from '../constants';
import { J } from './helpers';

/** Create initial component units for a driver slot */
export function mkComps() {
  const c = {};
  COMP_DEFS.forEach((cd) => {
    c[cd.key] = { units: [{ id: 1, life: 100 }], active: 1 };
  });
  return c;
}

/** Create initial game state for a given team ID */
export function mkState(tid) {
  const team = TEAMS_DATA.find((t) => t.id === tid);
  const availSponsors = TEAM_SPONSORS_POOL.sort(() => Math.random() - .5).slice(0, 4);
  const availDriverSponsors = DRIVER_SPONSORS_POOL.sort(() => Math.random() - .5).slice(0, 3);

  return {
    tid,
    season: 2024,
    ri: 0,
    tab: "office",
    subTab: "finance",
    teams: J(TEAMS_DATA),
    drivers: J(ALL_DRIVERS),
    dPts: Object.fromEntries(
      ALL_DRIVERS.filter((d) => d.status === "grid").map((d) => [d.id, 0])
    ),
    tPts: Object.fromEntries(TEAMS_DATA.map((t) => [t.id, 0])),
    comps: { d1: mkComps(), d2: mkComps() },
    dev: { d1: { aero: 0, pwr: 0, rel: 0 }, d2: { aero: 0, pwr: 0, rel: 0 } },
    training: {
      d1: { sk: 0, rc: 0, wet: 0, con: 0 },
      d2: { sk: 0, rc: 0, wet: 0, con: 0 },
    },
    // Financial
    budgetCap: 145,
    spent: 0,
    income: 0,
    teamSponsors: availSponsors.slice(0, 2).map((s) => ({ ...s, active: true })),
    availTeamSponsors: availSponsors.slice(2),
    driverSponsors: {
      d1: availDriverSponsors.slice(0, 1).map((s) => ({ ...s, active: true })),
      d2: [],
    },
    availDriverSponsors: availDriverSponsors.slice(1),
    loans: [],
    shadyDebt: 0,
    fiaRisk: 0,
    greyParts: { flexi_wing: false, trick_floor: false, trick_diffuser: false },
    // Credit & Finance
    loanHistory: { taken: 0, repaid: 0, missed: 0 },
    raceFinances: [],   // histórico: [{race, income, expenses, net, balance}]
    deficitRaces: 0,    // corridas consecutivas em déficit
    // Market
    contractOffers: [], // {driverId, type:'immediate'|'next_season', cost}
    academyInvestment: 0,
    news: [],
  };
}
