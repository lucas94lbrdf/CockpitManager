// ════════════════════════════════════════════════════════════
//  F1 COCKPIT MANAGER v4 — GAME DATA (STATIC)
// ════════════════════════════════════════════════════════════

// ── Points System ──
export const PTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

// ── Tire Compounds ──
export const TIRES = {
  soft: { color: "#e8002d", label: "SOFT", pace: 3.5, wear: 4.5, icon: "🔴" },
  medium: { color: "#ffc800", label: "MED", pace: 1.8, wear: 2.6, icon: "🟡" },
  hard: { color: "#e2e2f0", label: "HARD", pace: 0, wear: 1.4, icon: "⚪" },
  inter: { color: "#00cc55", label: "INT", pace: -1.5, wear: 2, icon: "🟢" },
  wet: { color: "#2288ff", label: "WET", pace: -4, wear: 1.6, icon: "🔵" },
};

// ── Power Unit & Component Definitions ──
export const COMP_DEFS = [
  { key: "ice", name: "Motor (ICE)", icon: "🔥", limit: 4, cost: 7, wr: [6, 13] },
  { key: "turbo", name: "Turbo", icon: "💨", limit: 4, cost: 4, wr: [5, 11] },
  { key: "mguh", name: "MGU-H", icon: "⚡", limit: 4, cost: 3, wr: [4, 9] },
  { key: "mguk", name: "MGU-K", icon: "🔋", limit: 4, cost: 3, wr: [4, 9] },
  { key: "gearbox", name: "Câmbio", icon: "⚙️", limit: 4, cost: 3, wr: [3, 8] },
  { key: "ce", name: "Elem. Controle", icon: "🖥️", limit: 4, cost: 2, wr: [2, 6] },
  { key: "exhaust", name: "Escapamento", icon: "💀", limit: 8, cost: 1, wr: [3, 7] },
];

// ── Race Calendar ──
export const TRACKS = [
  { name: "Bahrain GP", flag: "🇧🇭", laps: 57, rain: .05, wear: .7, over: .7 },
  { name: "Saudi Arabian GP", flag: "🇸🇦", laps: 50, rain: .03, wear: .6, over: .5 },
  { name: "Australian GP", flag: "🇦🇺", laps: 58, rain: .3, wear: .5, over: .5 },
  { name: "Japanese GP", flag: "🇯🇵", laps: 53, rain: .35, wear: .8, over: .4 },
  { name: "Chinese GP", flag: "🇨🇳", laps: 56, rain: .25, wear: .6, over: .6 },
  { name: "Miami GP", flag: "🇺🇸", laps: 57, rain: .2, wear: .5, over: .6 },
  { name: "Emilia Romagna GP", flag: "🇮🇹", laps: 63, rain: .25, wear: .6, over: .3 },
  { name: "Monaco GP", flag: "🇲🇨", laps: 78, rain: .1, wear: .3, over: .1 },
  { name: "Canadian GP", flag: "🇨🇦", laps: 70, rain: .35, wear: .5, over: .6 },
  { name: "Spanish GP", flag: "🇪🇸", laps: 66, rain: .1, wear: .7, over: .4 },
  { name: "Austrian GP", flag: "🇦🇹", laps: 71, rain: .3, wear: .5, over: .6 },
  { name: "British GP", flag: "🇬🇧", laps: 52, rain: .45, wear: .7, over: .6 },
  { name: "Hungarian GP", flag: "🇭🇺", laps: 70, rain: .2, wear: .6, over: .3 },
  { name: "Belgian GP", flag: "🇧🇪", laps: 44, rain: .5, wear: .7, over: .7 },
  { name: "Dutch GP", flag: "🇳🇱", laps: 72, rain: .3, wear: .6, over: .3 },
  { name: "Italian GP", flag: "🇮🇹", laps: 53, rain: .15, wear: .4, over: .7 },
  { name: "Singapore GP", flag: "🇸🇬", laps: 62, rain: .4, wear: .6, over: .4 },
  { name: "US GP", flag: "🇺🇸", laps: 56, rain: .15, wear: .6, over: .6 },
  { name: "Mexico GP", flag: "🇲🇽", laps: 71, rain: .2, wear: .5, over: .6 },
  { name: "São Paulo GP", flag: "🇧🇷", laps: 71, rain: .45, wear: .6, over: .7 },
  { name: "Las Vegas GP", flag: "🇺🇸", laps: 50, rain: .02, wear: .5, over: .6 },
  { name: "Abu Dhabi GP", flag: "🇦🇪", laps: 58, rain: .02, wear: .5, over: .5 },
];

// ── ALL DRIVERS (grid + free agents + veterans + academy) ──
export const ALL_DRIVERS = [
  // Grid drivers
  { id: 0, name: "Verstappen", f: "Max", n: 1, nat: "🇳🇱", sk: 98, rc: 97, wet: 95, con: 94, ag: 85, mor: 90, sal: 55, age: 26, status: "grid", contract: 2028, marketVal: 80 },
  { id: 1, name: "Pérez", f: "Sergio", n: 11, nat: "🇲🇽", sk: 82, rc: 84, wet: 80, con: 72, ag: 65, mor: 70, sal: 20, age: 34, status: "grid", contract: 2025, marketVal: 18 },
  { id: 2, name: "Hamilton", f: "Lewis", n: 44, nat: "🇬🇧", sk: 93, rc: 96, wet: 96, con: 90, ag: 70, mor: 80, sal: 50, age: 39, status: "grid", contract: 2026, marketVal: 45 },
  { id: 3, name: "Russell", f: "George", n: 63, nat: "🇬🇧", sk: 89, rc: 86, wet: 85, con: 87, ag: 75, mor: 85, sal: 18, age: 26, status: "grid", contract: 2027, marketVal: 30 },
  { id: 4, name: "Leclerc", f: "Charles", n: 16, nat: "🇲🇨", sk: 93, rc: 91, wet: 88, con: 82, ag: 78, mor: 82, sal: 25, age: 26, status: "grid", contract: 2029, marketVal: 50 },
  { id: 5, name: "Sainz", f: "Carlos", n: 55, nat: "🇪🇸", sk: 88, rc: 87, wet: 84, con: 86, ag: 68, mor: 78, sal: 18, age: 29, status: "grid", contract: 2025, marketVal: 25 },
  { id: 6, name: "Norris", f: "Lando", n: 4, nat: "🇬🇧", sk: 91, rc: 88, wet: 85, con: 85, ag: 72, mor: 88, sal: 20, age: 24, status: "grid", contract: 2027, marketVal: 40 },
  { id: 7, name: "Piastri", f: "Oscar", n: 81, nat: "🇦🇺", sk: 87, rc: 85, wet: 82, con: 86, ag: 70, mor: 90, sal: 10, age: 23, status: "grid", contract: 2027, marketVal: 30 },
  { id: 8, name: "Alonso", f: "Fernando", n: 14, nat: "🇪🇸", sk: 88, rc: 93, wet: 90, con: 85, ag: 80, mor: 75, sal: 20, age: 42, status: "grid", contract: 2025, marketVal: 15 },
  { id: 9, name: "Stroll", f: "Lance", n: 18, nat: "🇨🇦", sk: 74, rc: 72, wet: 70, con: 68, ag: 60, mor: 65, sal: 10, age: 25, status: "grid", contract: 2026, marketVal: 8 },
  { id: 10, name: "Gasly", f: "Pierre", n: 10, nat: "🇫🇷", sk: 82, rc: 80, wet: 78, con: 80, ag: 70, mor: 75, sal: 10, age: 28, status: "grid", contract: 2026, marketVal: 15 },
  { id: 11, name: "Ocon", f: "Esteban", n: 31, nat: "🇫🇷", sk: 80, rc: 78, wet: 76, con: 78, ag: 72, mor: 70, sal: 8, age: 27, status: "grid", contract: 2025, marketVal: 12 },
  { id: 12, name: "Albon", f: "Alex", n: 23, nat: "🇹🇭", sk: 82, rc: 80, wet: 79, con: 82, ag: 62, mor: 80, sal: 8, age: 28, status: "grid", contract: 2026, marketVal: 14 },
  { id: 13, name: "Sargeant", f: "Logan", n: 2, nat: "🇺🇸", sk: 68, rc: 65, wet: 62, con: 60, ag: 55, mor: 60, sal: 3, age: 23, status: "grid", contract: 2024, marketVal: 4 },
  { id: 14, name: "Tsunoda", f: "Yuki", n: 22, nat: "🇯🇵", sk: 80, rc: 78, wet: 75, con: 72, ag: 80, mor: 78, sal: 5, age: 24, status: "grid", contract: 2025, marketVal: 10 },
  { id: 15, name: "Ricciardo", f: "Daniel", n: 3, nat: "🇦🇺", sk: 80, rc: 83, wet: 82, con: 75, ag: 68, mor: 68, sal: 10, age: 34, status: "grid", contract: 2024, marketVal: 8 },
  { id: 16, name: "Magnussen", f: "Kevin", n: 20, nat: "🇩🇰", sk: 76, rc: 77, wet: 74, con: 72, ag: 85, mor: 70, sal: 6, age: 31, status: "grid", contract: 2025, marketVal: 7 },
  { id: 17, name: "Hülkenberg", f: "Nico", n: 27, nat: "🇩🇪", sk: 78, rc: 76, wet: 76, con: 78, ag: 60, mor: 72, sal: 5, age: 36, status: "grid", contract: 2025, marketVal: 6 },
  { id: 18, name: "Bottas", f: "Valtteri", n: 77, nat: "🇫🇮", sk: 80, rc: 76, wet: 78, con: 82, ag: 55, mor: 65, sal: 8, age: 34, status: "grid", contract: 2025, marketVal: 8 },
  { id: 19, name: "Zhou", f: "Guanyu", n: 24, nat: "🇨🇳", sk: 72, rc: 70, wet: 68, con: 70, ag: 58, mor: 68, sal: 4, age: 25, status: "grid", contract: 2024, marketVal: 5 },
  // Free agents / Veterans
  { id: 20, name: "Vettel", f: "Sebastian", n: 5, nat: "🇩🇪", sk: 85, rc: 88, wet: 86, con: 84, ag: 60, mor: 60, sal: 15, age: 37, status: "free", contract: 0, marketVal: 12 },
  { id: 21, name: "Räikkönen", f: "Kimi", n: 7, nat: "🇫🇮", sk: 78, rc: 82, wet: 80, con: 80, ag: 50, mor: 55, sal: 8, age: 44, status: "veteran", contract: 0, marketVal: 5 },
  { id: 22, name: "Grosjean", f: "Romain", n: 8, nat: "🇫🇷", sk: 72, rc: 74, wet: 70, con: 65, ag: 60, mor: 60, sal: 4, age: 38, status: "free", contract: 0, marketVal: 3 },
  { id: 23, name: "Kvyat", f: "Daniil", n: 26, nat: "🇷🇺", sk: 74, rc: 72, wet: 72, con: 70, ag: 70, mor: 62, sal: 4, age: 30, status: "free", contract: 0, marketVal: 4 },
  { id: 24, name: "Vandoorne", f: "Stoffel", n: 5, nat: "🇧🇪", sk: 76, rc: 74, wet: 74, con: 76, ag: 55, mor: 65, sal: 5, age: 32, status: "free", contract: 0, marketVal: 5 },
  { id: 25, name: "Giovinazzi", f: "Antonio", n: 99, nat: "🇮🇹", sk: 72, rc: 70, wet: 68, con: 72, ag: 58, mor: 60, sal: 3, age: 30, status: "free", contract: 0, marketVal: 3 },
  { id: 26, name: "Haryanto", f: "Rio", n: 88, nat: "🇮🇩", sk: 58, rc: 55, wet: 52, con: 55, ag: 50, mor: 50, sal: 1, age: 31, status: "pay_driver", contract: 0, marketVal: 1, bringsMoney: 8 },
  { id: 27, name: "Latifi", f: "Nicholas", n: 6, nat: "🇨🇦", sk: 62, rc: 60, wet: 58, con: 58, ag: 52, mor: 55, sal: 1, age: 29, status: "pay_driver", contract: 0, marketVal: 1, bringsMoney: 12 },
  { id: 28, name: "Mazepin", f: "Nikita", n: 9, nat: "🇷🇺", sk: 55, rc: 52, wet: 50, con: 50, ag: 65, mor: 45, sal: 1, age: 25, status: "pay_driver", contract: 0, marketVal: 1, bringsMoney: 15 },
  // Academy prospects
  { id: 30, name: "Bearman", f: "Oliver", n: 38, nat: "🇬🇧", sk: 75, rc: 73, wet: 72, con: 70, ag: 68, mor: 88, sal: 1, age: 19, status: "academy", contract: 0, marketVal: 6, potential: 92 },
  { id: 31, name: "Antonelli", f: "Kimi", n: 12, nat: "🇮🇹", sk: 78, rc: 76, wet: 74, con: 72, ag: 70, mor: 90, sal: 1, age: 18, status: "academy", contract: 0, marketVal: 8, potential: 95 },
  { id: 32, name: "Hadjar", f: "Isack", n: 40, nat: "🇫🇷", sk: 73, rc: 72, wet: 70, con: 68, ag: 72, mor: 85, sal: 1, age: 19, status: "academy", contract: 0, marketVal: 5, potential: 88 },
  { id: 33, name: "Bortoleto", f: "Gabriel", n: 41, nat: "🇧🇷", sk: 72, rc: 70, wet: 68, con: 66, ag: 65, mor: 88, sal: 1, age: 19, status: "academy", contract: 0, marketVal: 5, potential: 87 },
  { id: 34, name: "O'Sullivan", f: "Zak", n: 42, nat: "🇺🇸", sk: 68, rc: 66, wet: 64, con: 64, ag: 62, mor: 82, sal: 1, age: 19, status: "academy", contract: 0, marketVal: 3, potential: 84 },
  { id: 35, name: "Crawford", f: "Jak", n: 43, nat: "🇺🇸", sk: 66, rc: 64, wet: 62, con: 62, ag: 60, mor: 80, sal: 1, age: 20, status: "academy", contract: 0, marketVal: 2, potential: 80 },
];

// ── Teams ──
export const TEAMS_DATA = [
  { id: "rbr", name: "Red Bull Racing", s: "RBR", color: "#1E41FF", eng: "Honda RBPT", car: 95, aero: 94, pwr: 96, rel: 90, d: [0, 1] },
  { id: "mer", name: "Mercedes-AMG", s: "MER", color: "#27F4D2", eng: "Mercedes", car: 90, aero: 91, pwr: 92, rel: 92, d: [2, 3] },
  { id: "fer", name: "Scuderia Ferrari", s: "FER", color: "#E8002D", eng: "Ferrari", car: 91, aero: 90, pwr: 93, rel: 86, d: [4, 5] },
  { id: "mcl", name: "McLaren", s: "MCL", color: "#FF8000", eng: "Mercedes", car: 89, aero: 88, pwr: 92, rel: 90, d: [6, 7] },
  { id: "amr", name: "Aston Martin", s: "AMR", color: "#358C75", eng: "Mercedes", car: 83, aero: 82, pwr: 92, rel: 88, d: [8, 9] },
  { id: "alp", name: "Alpine", s: "ALP", color: "#FF87BC", eng: "Renault", car: 79, aero: 78, pwr: 82, rel: 82, d: [10, 11] },
  { id: "wil", name: "Williams", s: "WIL", color: "#64C4FF", eng: "Mercedes", car: 75, aero: 74, pwr: 92, rel: 87, d: [12, 13] },
  { id: "rb", name: "RB", s: "RB", color: "#6692FF", eng: "Honda RBPT", car: 77, aero: 76, pwr: 96, rel: 85, d: [14, 15] },
  { id: "has", name: "Haas", s: "HAS", color: "#B6BABD", eng: "Ferrari", car: 74, aero: 73, pwr: 93, rel: 83, d: [16, 17] },
  { id: "sau", name: "Kick Sauber", s: "SAU", color: "#52E252", eng: "Ferrari", car: 72, aero: 71, pwr: 93, rel: 81, d: [18, 19] },
];

// ── Sponsors Database ──
// req types: "top3_champ" | "top5_champ" | "top8_champ" | "any_champ"
//            "win_race"   | "podium_race" | "points_race" | "none"
// bonus: awarded when the BONUS condition is met (stacks on base val)
// penalty: % deducted from val if req not met by season midpoint
// duration: contract length in seasons
export const TEAM_SPONSORS_POOL = [
  {
    id: "s1", name: "Oracle Cloud", logo: "☁️", type: "title", tier: "S",
    baseVal: 28, bonus: 12, bonusReq: "top3_champ",
    req: "top3_champ", reqLabel: "Top 3 no campeonato",
    bonusLabel: "+$12M se ganhar o campeonato",
    penalty: 50, duration: 2,
    desc: "Parceiro tecnológico premium. Exige destaque no campeonato.",
  },
  {
    id: "s2", name: "Petronas", logo: "⛽", type: "title", tier: "S",
    baseVal: 24, bonus: 8, bonusReq: "win_race",
    req: "top3_champ", reqLabel: "Top 3 no campeonato",
    bonusLabel: "+$8M por cada vitória",
    penalty: 40, duration: 3,
    desc: "Parceiro de combustível. Prefere equipes de ponta.",
  },
  {
    id: "s3", name: "Shell", logo: "🐚", type: "major", tier: "A",
    baseVal: 16, bonus: 5, bonusReq: "podium_race",
    req: "top5_champ", reqLabel: "Top 5 no campeonato",
    bonusLabel: "+$5M por cada pódio",
    penalty: 30, duration: 2,
    desc: "Patrocinador de energia. Quer equipe competitiva.",
  },
  {
    id: "s4", name: "AWS", logo: "🧡", type: "major", tier: "A",
    baseVal: 14, bonus: 4, bonusReq: "top5_champ",
    req: "top5_champ", reqLabel: "Top 5 no campeonato",
    bonusLabel: "+$4M se terminar top 5",
    penalty: 25, duration: 2,
    desc: "Parceria em computação em nuvem.",
  },
  {
    id: "s5", name: "Crypto.com", logo: "₿", type: "major", tier: "B",
    baseVal: 11, bonus: 4, bonusReq: "points_race",
    req: "any_champ", reqLabel: "Apenas pontuar regularmente",
    bonusLabel: "+$4M se marcar pontos em 70% das corridas",
    penalty: 15, duration: 1,
    desc: "Startup de criptomoedas. Ideal para equipes menores.",
  },
  {
    id: "s6", name: "Snapdragon", logo: "🔥", type: "major", tier: "B",
    baseVal: 9, bonus: 3, bonusReq: "any_champ",
    req: "any_champ", reqLabel: "Nenhuma — parceria de visibilidade",
    bonusLabel: "+$3M se aparecer frequentemente no top 10",
    penalty: 10, duration: 1,
    desc: "Marca de tecnologia mobile. Foco em visibilidade.",
  },
  {
    id: "s7", name: "Puma", logo: "🐆", type: "minor", tier: "C",
    baseVal: 7, bonus: 2, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "Sem bônus de performance",
    penalty: 0, duration: 1,
    desc: "Patrocínio de vestuário. Sem exigências de resultado.",
  },
  {
    id: "s8", name: "Estrella Galicia", logo: "⭐", type: "minor", tier: "C",
    baseVal: 6, bonus: 0, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "Sem bônus de performance",
    penalty: 0, duration: 1,
    desc: "Cervejaria espanhola. Patrocina equipes regionais.",
  },
  {
    id: "s9", name: "Richard Mille", logo: "⌚", type: "major", tier: "A",
    baseVal: 18, bonus: 7, bonusReq: "win_race",
    req: "top5_champ", reqLabel: "Top 5 no campeonato",
    bonusLabel: "+$7M por vitória",
    penalty: 35, duration: 2,
    desc: "Relojoaria de luxo. Associação com campeões.",
  },
  {
    id: "s10", name: "Tommy Hilfiger", logo: "👔", type: "minor", tier: "C",
    baseVal: 7, bonus: 1, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "Sem bônus de performance",
    penalty: 0, duration: 1,
    desc: "Moda americana. Sem exigências.",
  },
  {
    id: "s11", name: "Alfa Romeo", logo: "🚗", type: "major", tier: "B",
    baseVal: 13, bonus: 4, bonusReq: "top8_champ",
    req: "top8_champ", reqLabel: "Top 8 no campeonato",
    bonusLabel: "+$4M se atingir top 5",
    penalty: 20, duration: 2,
    desc: "Parceria automotiva. Ideal para equipes de médio porte.",
  },
  {
    id: "s12", name: "Ray-Ban", logo: "😎", type: "minor", tier: "C",
    baseVal: 5, bonus: 0, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "Sem bônus",
    penalty: 0, duration: 1,
    desc: "Óculos de sol. Sem exigências de resultado.",
  },
  {
    id: "s13", name: "Salesforce", logo: "☁️", type: "major", tier: "B",
    baseVal: 10, bonus: 3, bonusReq: "top8_champ",
    req: "any_champ", reqLabel: "Nenhuma exigência de posição",
    bonusLabel: "+$3M se terminar top 8",
    penalty: 10, duration: 1,
    desc: "CRM enterprise. Flexível com requisitos.",
  },
  {
    id: "s14", name: "DHL", logo: "📦", type: "minor", tier: "C",
    baseVal: 8, bonus: 1, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "Sem bônus",
    penalty: 0, duration: 1,
    desc: "Logística oficial da F1.",
  },
  {
    id: "s15", name: "Lenovo", logo: "💻", type: "minor", tier: "C",
    baseVal: 9, bonus: 2, bonusReq: "points_race",
    req: "any_champ", reqLabel: "Nenhuma",
    bonusLabel: "+$2M por consistência nos pontos",
    penalty: 5, duration: 1,
    desc: "Hardware e laptops. Parceiro tecnológico acessível.",
  },
  {
    id: "s16", name: "Monster Energy", logo: "🟢", type: "minor", tier: "C",
    baseVal: 7, bonus: 2, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "Sem bônus",
    penalty: 0, duration: 1,
    desc: "Bebida energética. Foco em imagem jovem.",
  },
];

export const DRIVER_SPONSORS_POOL = [
  {
    id: "ds1", name: "Red Bull (pessoal)", logo: "🐂", tier: "A",
    baseVal: 5, bonus: 3, bonusReq: "win_race",
    req: "podium_race", reqLabel: "Pelo menos 1 pódio na temporada",
    bonusLabel: "+$3M por vitória",
    penalty: 30, duration: 2,
    desc: "Patrocínio pessoal Red Bull. Exige performances de destaque.",
  },
  {
    id: "ds2", name: "Nike", logo: "✔️", tier: "A",
    baseVal: 4, bonus: 2, bonusReq: "top5_champ",
    req: "top8_champ", reqLabel: "Top 8 no campeonato de pilotos",
    bonusLabel: "+$2M se terminar top 5",
    penalty: 25, duration: 2,
    desc: "Sportswear premium. Quer piloto competitivo.",
  },
  {
    id: "ds3", name: "Beats by Dre", logo: "🎧", tier: "B",
    baseVal: 3, bonus: 1, bonusReq: "any_champ",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "+$1M por aparições em pódio",
    penalty: 0, duration: 1,
    desc: "Marca de áudio. Foco em visibilidade midiática.",
  },
  {
    id: "ds4", name: "Bell Helmets", logo: "🪖", tier: "C",
    baseVal: 2, bonus: 0, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "Sem bônus",
    penalty: 0, duration: 1,
    desc: "Fabricante de capacetes. Sem exigências.",
  },
  {
    id: "ds5", name: "Alpinestars", logo: "🌟", tier: "C",
    baseVal: 2, bonus: 0, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "Sem bônus",
    penalty: 0, duration: 1,
    desc: "Vestuário de competição. Sem exigências.",
  },
  {
    id: "ds6", name: "Bose", logo: "🔊", tier: "B",
    baseVal: 3, bonus: 1, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "+$1M por aparição em TV",
    penalty: 0, duration: 1,
    desc: "Áudio premium. Foco em presença de mídia.",
  },
  {
    id: "ds7", name: "Tag Heuer", logo: "⌚", tier: "A",
    baseVal: 4, bonus: 2, bonusReq: "podium_race",
    req: "top8_champ", reqLabel: "Top 8 no campeonato",
    bonusLabel: "+$2M por pódio",
    penalty: 20, duration: 2,
    desc: "Relojoaria suíça. Associa marca a performances.",
  },
  {
    id: "ds8", name: "Hugo Boss", logo: "🕴️", tier: "B",
    baseVal: 3, bonus: 1, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "Sem bônus",
    penalty: 0, duration: 1,
    desc: "Moda masculina. Imagem e elegância.",
  },
  {
    id: "ds9", name: "Oakley", logo: "🕶️", tier: "C",
    baseVal: 2, bonus: 0, bonusReq: "none",
    req: "none", reqLabel: "Nenhuma",
    bonusLabel: "Sem bônus",
    penalty: 0, duration: 1,
    desc: "Óculos esportivos. Patrocínio de imagem.",
  },
];

// ── Bank Loans ──
export const BANK_LOANS = [
  { id: "b1", name: "Empréstimo Pequeno", amount: 15, interest: 2, term: 6, desc: "$15M • 2%/corrida • 6 corridas" },
  { id: "b2", name: "Empréstimo Médio", amount: 30, interest: 3, term: 10, desc: "$30M • 3%/corrida • 10 corridas" },
  { id: "b3", name: "Empréstimo Grande", amount: 50, interest: 5, term: 16, desc: "$50M • 5%/corrida • 16 corridas" },
];
