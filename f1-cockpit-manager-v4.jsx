import { useState, useEffect, useCallback, useRef, useMemo } from "react";

// ════════════════════════════════════════════════════════════
//  F1 COCKPIT MANAGER v4 — FULL MANAGEMENT SIMULATION
// ════════════════════════════════════════════════════════════

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Barlow:wght@300;400;500;600;700&family=Barlow+Condensed:wght@300;400;500;600;700&family=Share+Tech+Mono&display=swap');`;
const C = {
  bg:"#050509",bg1:"#0a0a14",bg2:"#0f0f1e",bg3:"#161630",border:"#1a1a38",borderLit:"#2a2a58",
  text:"#e2e2f0",dim:"#7070a0",muted:"#404068",red:"#e8002d",redDim:"#2a0008",green:"#00d46a",
  greenDim:"#001a0d",gold:"#ffc800",goldDim:"#2a2200",blue:"#2288ff",blueDim:"#001040",
  orange:"#ff7700",orangeDim:"#2a1500",purple:"#9944ff",purpleDim:"#1a0040",cyan:"#00ccdd",
  cyanDim:"#001a1e",pink:"#ff44aa",pinkDim:"#2a0018",
};
const PTS=[25,18,15,12,10,8,6,4,2,1];
const TIRES={soft:{color:"#e8002d",label:"SOFT",pace:3.5,wear:4.5,icon:"🔴"},medium:{color:"#ffc800",label:"MED",pace:1.8,wear:2.6,icon:"🟡"},hard:{color:"#e2e2f0",label:"HARD",pace:0,wear:1.4,icon:"⚪"},inter:{color:"#00cc55",label:"INT",pace:-1.5,wear:2,icon:"🟢"},wet:{color:"#2288ff",label:"WET",pace:-4,wear:1.6,icon:"🔵"}};
const COMP_DEFS=[
  {key:"ice",name:"Motor (ICE)",icon:"🔥",limit:4,cost:7,wr:[6,13]},
  {key:"turbo",name:"Turbo",icon:"💨",limit:4,cost:4,wr:[5,11]},
  {key:"mguh",name:"MGU-H",icon:"⚡",limit:4,cost:3,wr:[4,9]},
  {key:"mguk",name:"MGU-K",icon:"🔋",limit:4,cost:3,wr:[4,9]},
  {key:"gearbox",name:"Câmbio",icon:"⚙️",limit:4,cost:3,wr:[3,8]},
  {key:"ce",name:"Elem. Controle",icon:"🖥️",limit:4,cost:2,wr:[2,6]},
  {key:"exhaust",name:"Escapamento",icon:"💀",limit:8,cost:1,wr:[3,7]},
];
const TRACKS=[
  {name:"Bahrain GP",flag:"🇧🇭",laps:57,rain:.05,wear:.7,over:.7},
  {name:"Saudi Arabian GP",flag:"🇸🇦",laps:50,rain:.03,wear:.6,over:.5},
  {name:"Australian GP",flag:"🇦🇺",laps:58,rain:.3,wear:.5,over:.5},
  {name:"Japanese GP",flag:"🇯🇵",laps:53,rain:.35,wear:.8,over:.4},
  {name:"Chinese GP",flag:"🇨🇳",laps:56,rain:.25,wear:.6,over:.6},
  {name:"Miami GP",flag:"🇺🇸",laps:57,rain:.2,wear:.5,over:.6},
  {name:"Emilia Romagna GP",flag:"🇮🇹",laps:63,rain:.25,wear:.6,over:.3},
  {name:"Monaco GP",flag:"🇲🇨",laps:78,rain:.1,wear:.3,over:.1},
  {name:"Canadian GP",flag:"🇨🇦",laps:70,rain:.35,wear:.5,over:.6},
  {name:"Spanish GP",flag:"🇪🇸",laps:66,rain:.1,wear:.7,over:.4},
  {name:"Austrian GP",flag:"🇦🇹",laps:71,rain:.3,wear:.5,over:.6},
  {name:"British GP",flag:"🇬🇧",laps:52,rain:.45,wear:.7,over:.6},
  {name:"Hungarian GP",flag:"🇭🇺",laps:70,rain:.2,wear:.6,over:.3},
  {name:"Belgian GP",flag:"🇧🇪",laps:44,rain:.5,wear:.7,over:.7},
  {name:"Dutch GP",flag:"🇳🇱",laps:72,rain:.3,wear:.6,over:.3},
  {name:"Italian GP",flag:"🇮🇹",laps:53,rain:.15,wear:.4,over:.7},
  {name:"Singapore GP",flag:"🇸🇬",laps:62,rain:.4,wear:.6,over:.4},
  {name:"US GP",flag:"🇺🇸",laps:56,rain:.15,wear:.6,over:.6},
  {name:"Mexico GP",flag:"🇲🇽",laps:71,rain:.2,wear:.5,over:.6},
  {name:"São Paulo GP",flag:"🇧🇷",laps:71,rain:.45,wear:.6,over:.7},
  {name:"Las Vegas GP",flag:"🇺🇸",laps:50,rain:.02,wear:.5,over:.6},
  {name:"Abu Dhabi GP",flag:"🇦🇪",laps:58,rain:.02,wear:.5,over:.5},
];

// ── ALL DRIVERS (grid + free agents + veterans + academy) ──
const ALL_DRIVERS = [
  // Grid drivers
  {id:0,name:"Verstappen",f:"Max",n:1,nat:"🇳🇱",sk:98,rc:97,wet:95,con:94,ag:85,mor:90,sal:55,age:26,status:"grid",contract:2028,marketVal:80},
  {id:1,name:"Pérez",f:"Sergio",n:11,nat:"🇲🇽",sk:82,rc:84,wet:80,con:72,ag:65,mor:70,sal:20,age:34,status:"grid",contract:2025,marketVal:18},
  {id:2,name:"Hamilton",f:"Lewis",n:44,nat:"🇬🇧",sk:93,rc:96,wet:96,con:90,ag:70,mor:80,sal:50,age:39,status:"grid",contract:2026,marketVal:45},
  {id:3,name:"Russell",f:"George",n:63,nat:"🇬🇧",sk:89,rc:86,wet:85,con:87,ag:75,mor:85,sal:18,age:26,status:"grid",contract:2027,marketVal:30},
  {id:4,name:"Leclerc",f:"Charles",n:16,nat:"🇲🇨",sk:93,rc:91,wet:88,con:82,ag:78,mor:82,sal:25,age:26,status:"grid",contract:2029,marketVal:50},
  {id:5,name:"Sainz",f:"Carlos",n:55,nat:"🇪🇸",sk:88,rc:87,wet:84,con:86,ag:68,mor:78,sal:18,age:29,status:"grid",contract:2025,marketVal:25},
  {id:6,name:"Norris",f:"Lando",n:4,nat:"🇬🇧",sk:91,rc:88,wet:85,con:85,ag:72,mor:88,sal:20,age:24,status:"grid",contract:2027,marketVal:40},
  {id:7,name:"Piastri",f:"Oscar",n:81,nat:"🇦🇺",sk:87,rc:85,wet:82,con:86,ag:70,mor:90,sal:10,age:23,status:"grid",contract:2027,marketVal:30},
  {id:8,name:"Alonso",f:"Fernando",n:14,nat:"🇪🇸",sk:88,rc:93,wet:90,con:85,ag:80,mor:75,sal:20,age:42,status:"grid",contract:2025,marketVal:15},
  {id:9,name:"Stroll",f:"Lance",n:18,nat:"🇨🇦",sk:74,rc:72,wet:70,con:68,ag:60,mor:65,sal:10,age:25,status:"grid",contract:2026,marketVal:8},
  {id:10,name:"Gasly",f:"Pierre",n:10,nat:"🇫🇷",sk:82,rc:80,wet:78,con:80,ag:70,mor:75,sal:10,age:28,status:"grid",contract:2026,marketVal:15},
  {id:11,name:"Ocon",f:"Esteban",n:31,nat:"🇫🇷",sk:80,rc:78,wet:76,con:78,ag:72,mor:70,sal:8,age:27,status:"grid",contract:2025,marketVal:12},
  {id:12,name:"Albon",f:"Alex",n:23,nat:"🇹🇭",sk:82,rc:80,wet:79,con:82,ag:62,mor:80,sal:8,age:28,status:"grid",contract:2026,marketVal:14},
  {id:13,name:"Sargeant",f:"Logan",n:2,nat:"🇺🇸",sk:68,rc:65,wet:62,con:60,ag:55,mor:60,sal:3,age:23,status:"grid",contract:2024,marketVal:4},
  {id:14,name:"Tsunoda",f:"Yuki",n:22,nat:"🇯🇵",sk:80,rc:78,wet:75,con:72,ag:80,mor:78,sal:5,age:24,status:"grid",contract:2025,marketVal:10},
  {id:15,name:"Ricciardo",f:"Daniel",n:3,nat:"🇦🇺",sk:80,rc:83,wet:82,con:75,ag:68,mor:68,sal:10,age:34,status:"grid",contract:2024,marketVal:8},
  {id:16,name:"Magnussen",f:"Kevin",n:20,nat:"🇩🇰",sk:76,rc:77,wet:74,con:72,ag:85,mor:70,sal:6,age:31,status:"grid",contract:2025,marketVal:7},
  {id:17,name:"Hülkenberg",f:"Nico",n:27,nat:"🇩🇪",sk:78,rc:76,wet:76,con:78,ag:60,mor:72,sal:5,age:36,status:"grid",contract:2025,marketVal:6},
  {id:18,name:"Bottas",f:"Valtteri",n:77,nat:"🇫🇮",sk:80,rc:76,wet:78,con:82,ag:55,mor:65,sal:8,age:34,status:"grid",contract:2025,marketVal:8},
  {id:19,name:"Zhou",f:"Guanyu",n:24,nat:"🇨🇳",sk:72,rc:70,wet:68,con:70,ag:58,mor:68,sal:4,age:25,status:"grid",contract:2024,marketVal:5},
  // Free agents / Veterans
  {id:20,name:"Vettel",f:"Sebastian",n:5,nat:"🇩🇪",sk:85,rc:88,wet:86,con:84,ag:60,mor:60,sal:15,age:37,status:"free",contract:0,marketVal:12},
  {id:21,name:"Räikkönen",f:"Kimi",n:7,nat:"🇫🇮",sk:78,rc:82,wet:80,con:80,ag:50,mor:55,sal:8,age:44,status:"veteran",contract:0,marketVal:5},
  {id:22,name:"Grosjean",f:"Romain",n:8,nat:"🇫🇷",sk:72,rc:74,wet:70,con:65,ag:60,mor:60,sal:4,age:38,status:"free",contract:0,marketVal:3},
  {id:23,name:"Kvyat",f:"Daniil",n:26,nat:"🇷🇺",sk:74,rc:72,wet:72,con:70,ag:70,mor:62,sal:4,age:30,status:"free",contract:0,marketVal:4},
  {id:24,name:"Vandoorne",f:"Stoffel",n:5,nat:"🇧🇪",sk:76,rc:74,wet:74,con:76,ag:55,mor:65,sal:5,age:32,status:"free",contract:0,marketVal:5},
  {id:25,name:"Giovinazzi",f:"Antonio",n:99,nat:"🇮🇹",sk:72,rc:70,wet:68,con:72,ag:58,mor:60,sal:3,age:30,status:"free",contract:0,marketVal:3},
  {id:26,name:"Haryanto",f:"Rio",n:88,nat:"🇮🇩",sk:58,rc:55,wet:52,con:55,ag:50,mor:50,sal:1,age:31,status:"pay_driver",contract:0,marketVal:1,bringsMoney:8},
  {id:27,name:"Latifi",f:"Nicholas",n:6,nat:"🇨🇦",sk:62,rc:60,wet:58,con:58,ag:52,mor:55,sal:1,age:29,status:"pay_driver",contract:0,marketVal:1,bringsMoney:12},
  {id:28,name:"Mazepin",f:"Nikita",n:9,nat:"🇷🇺",sk:55,rc:52,wet:50,con:50,ag:65,mor:45,sal:1,age:25,status:"pay_driver",contract:0,marketVal:1,bringsMoney:15},
  // Academy prospects
  {id:30,name:"Bearman",f:"Oliver",n:38,nat:"🇬🇧",sk:75,rc:73,wet:72,con:70,ag:68,mor:88,sal:1,age:19,status:"academy",contract:0,marketVal:6,potential:92},
  {id:31,name:"Antonelli",f:"Kimi",n:12,nat:"🇮🇹",sk:78,rc:76,wet:74,con:72,ag:70,mor:90,sal:1,age:18,status:"academy",contract:0,marketVal:8,potential:95},
  {id:32,name:"Hadjar",f:"Isack",n:40,nat:"🇫🇷",sk:73,rc:72,wet:70,con:68,ag:72,mor:85,sal:1,age:19,status:"academy",contract:0,marketVal:5,potential:88},
  {id:33,name:"Bortoleto",f:"Gabriel",n:41,nat:"🇧🇷",sk:72,rc:70,wet:68,con:66,ag:65,mor:88,sal:1,age:19,status:"academy",contract:0,marketVal:5,potential:87},
  {id:34,name:"O'Sullivan",f:"Zak",n:42,nat:"🇺🇸",sk:68,rc:66,wet:64,con:64,ag:62,mor:82,sal:1,age:19,status:"academy",contract:0,marketVal:3,potential:84},
  {id:35,name:"Crawford",f:"Jak",n:43,nat:"🇺🇸",sk:66,rc:64,wet:62,con:62,ag:60,mor:80,sal:1,age:20,status:"academy",contract:0,marketVal:2,potential:80},
];

const TEAMS_DATA = [
  {id:"rbr",name:"Red Bull Racing",s:"RBR",color:"#1E41FF",eng:"Honda RBPT",car:95,aero:94,pwr:96,rel:90,d:[0,1]},
  {id:"mer",name:"Mercedes-AMG",s:"MER",color:"#27F4D2",eng:"Mercedes",car:90,aero:91,pwr:92,rel:92,d:[2,3]},
  {id:"fer",name:"Scuderia Ferrari",s:"FER",color:"#E8002D",eng:"Ferrari",car:91,aero:90,pwr:93,rel:86,d:[4,5]},
  {id:"mcl",name:"McLaren",s:"MCL",color:"#FF8000",eng:"Mercedes",car:89,aero:88,pwr:92,rel:90,d:[6,7]},
  {id:"amr",name:"Aston Martin",s:"AMR",color:"#358C75",eng:"Mercedes",car:83,aero:82,pwr:92,rel:88,d:[8,9]},
  {id:"alp",name:"Alpine",s:"ALP",color:"#FF87BC",eng:"Renault",car:79,aero:78,pwr:82,rel:82,d:[10,11]},
  {id:"wil",name:"Williams",s:"WIL",color:"#64C4FF",eng:"Mercedes",car:75,aero:74,pwr:92,rel:87,d:[12,13]},
  {id:"rb",name:"RB",s:"RB",color:"#6692FF",eng:"Honda RBPT",car:77,aero:76,pwr:96,rel:85,d:[14,15]},
  {id:"has",name:"Haas",s:"HAS",color:"#B6BABD",eng:"Ferrari",car:74,aero:73,pwr:93,rel:83,d:[16,17]},
  {id:"sau",name:"Kick Sauber",s:"SAU",color:"#52E252",eng:"Ferrari",car:72,aero:71,pwr:93,rel:81,d:[18,19]},
];

// ── SPONSORS DATABASE ──
const TEAM_SPONSORS_POOL = [
  {id:"s1",name:"Oracle",val:25,req:"top3",type:"title"},{id:"s2",name:"Petronas",val:22,req:"top3",type:"title"},
  {id:"s3",name:"Shell",val:18,req:"top5",type:"major"},{id:"s4",name:"AWS",val:15,req:"top5",type:"major"},
  {id:"s5",name:"Crypto.com",val:12,req:"any",type:"major"},{id:"s6",name:"Snapdragon",val:10,req:"any",type:"minor"},
  {id:"s7",name:"Puma",val:8,req:"any",type:"minor"},{id:"s8",name:"Estrella Galicia",val:6,req:"any",type:"minor"},
  {id:"s9",name:"Richard Mille",val:20,req:"top3",type:"major"},{id:"s10",name:"Tommy Hilfiger",val:7,req:"any",type:"minor"},
  {id:"s11",name:"Alfa Romeo",val:14,req:"top5",type:"major"},{id:"s12",name:"Ray-Ban",val:5,req:"any",type:"minor"},
  {id:"s13",name:"Salesforce",val:11,req:"any",type:"major"},{id:"s14",name:"DHL",val:8,req:"any",type:"minor"},
  {id:"s15",name:"Lenovo",val:9,req:"any",type:"minor"},{id:"s16",name:"Monster Energy",val:7,req:"any",type:"minor"},
];
const DRIVER_SPONSORS_POOL = [
  {id:"ds1",name:"Red Bull (personal)",val:5},{id:"ds2",name:"Nike",val:4},{id:"ds3",name:"Beats",val:3},
  {id:"ds4",name:"Bell Helmets",val:2},{id:"ds5",name:"Alpinestars",val:2},{id:"ds6",name:"Bose",val:3},
  {id:"ds7",name:"Tag Heuer",val:4},{id:"ds8",name:"Hugo Boss",val:3},{id:"ds9",name:"Oakley",val:2},
];
const BANK_LOANS = [
  {id:"b1",name:"Empréstimo Pequeno",amount:15,interest:2,term:6,desc:"$15M • 2%/corrida • 6 corridas"},
  {id:"b2",name:"Empréstimo Médio",amount:30,interest:3,term:10,desc:"$30M • 3%/corrida • 10 corridas"},
  {id:"b3",name:"Empréstimo Grande",amount:50,interest:5,term:16,desc:"$50M • 5%/corrida • 16 corridas"},
];
const RACE_MSGS=[ "{d} ultrapassa {d2} na curva {c}!","{d} defende contra {d2}!","⚡ VOLTA RÁPIDA — {d}!",
  "{d} trava pneus na curva {c}!","{d} abre DRS contra {d2}!",'📻 "{d}: Pneus mortos!"',
  "{d} erra curva {c}!","🔥 Roda a roda: {d} vs {d2}!",'📻 Eng→{d}: "Ritmo bom."',
  "{d}: vibração traseira.",'📻 "{d}: Falta potência..."',"{d} ultrapassa {d2} na reta!"];
const SAFETY_MSGS=["🟡 SAFETY CAR!","🟡 VSC — incidente curva {c}.","🟡 SC após {d} bater!"];
const DRAMA_MSGS=[
  {t:"{d1} e {d2} discutem!",m1:-10,m2:-8},{t:"{d1} critica estratégia.",m1:-6,m2:0},
  {t:"{d1} motivacional!",m1:10,m2:5},{t:"Upgrade funciona!",m1:8,m2:8},
  {t:"{d1} se recusa ordem.",m1:-8,m2:-12},{t:"FIA investiga {team}!",m1:-5,m2:-5,fr:5},
  {t:"{d1} com dores.",m1:-12,m2:0},{t:"{d1} pódio! Moral alta!",m1:15,m2:8},
];

const R=(a,b)=>Math.random()*(b-a)+a;
const RI=(a,b)=>Math.floor(R(a,b+1));
const CL=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const PK=a=>a[Math.floor(Math.random()*a.length)];
const J=o=>JSON.parse(JSON.stringify(o));

function mkComps(){const c={};COMP_DEFS.forEach(cd=>{c[cd.key]={units:[{id:1,life:100}],active:1}});return c;}

function mkState(tid){
  const team=TEAMS_DATA.find(t=>t.id===tid);
  const availSponsors=TEAM_SPONSORS_POOL.sort(()=>Math.random()-.5).slice(0,4);
  const availDriverSponsors=DRIVER_SPONSORS_POOL.sort(()=>Math.random()-.5).slice(0,3);
  return {
    tid,season:2024,ri:0,tab:"office",subTab:"finance",
    teams:J(TEAMS_DATA),drivers:J(ALL_DRIVERS),
    dPts:Object.fromEntries(ALL_DRIVERS.filter(d=>d.status==="grid").map(d=>[d.id,0])),
    tPts:Object.fromEntries(TEAMS_DATA.map(t=>[t.id,0])),
    comps:{d1:mkComps(),d2:mkComps()},
    dev:{d1:{aero:0,pwr:0,rel:0},d2:{aero:0,pwr:0,rel:0}},
    training:{d1:{sk:0,rc:0,wet:0,con:0},d2:{sk:0,rc:0,wet:0,con:0}},
    // Financial
    budgetCap:145,spent:0,income:0,
    teamSponsors:availSponsors.slice(0,2).map(s=>({...s,active:true})),
    availTeamSponsors:availSponsors.slice(2),
    driverSponsors:{d1:availDriverSponsors.slice(0,1).map(s=>({...s,active:true})),d2:[]},
    availDriverSponsors:availDriverSponsors.slice(1),
    loans:[],shadyDebt:0,fiaRisk:0,
    greyParts:{flexi_wing:false,trick_floor:false,trick_diffuser:false},
    // Market
    contractOffers:[], // {driverId, type:'immediate'|'next_season', cost}
    academyInvestment:0,
    news:[],
  };
}

// ── UI Primitives ──
function Bar({val,max=100,color=C.green,h=5,label,right}){
  return(<div style={{width:"100%"}}>{(label||right)&&<div style={{display:"flex",justifyContent:"space-between",fontSize:10,fontFamily:"Barlow Condensed",color:C.dim,marginBottom:2}}><span>{label}</span><span style={{color:C.text,fontWeight:600}}>{right??Math.round(val)}</span></div>}<div style={{height:h,background:"#08081a",borderRadius:h/2,overflow:"hidden"}}><div style={{height:"100%",width:`${CL((val/max)*100,0,100)}%`,background:color,borderRadius:h/2,transition:"width 0.3s"}}/></div></div>);
}
function Btn({children,onClick,v="primary",disabled,small,style:sx}){
  const V={primary:[C.red,"#fff"],secondary:["#121228",C.text],gold:[C.goldDim,C.gold],green:[C.greenDim,C.green],danger:[C.redDim,C.red],blue:[C.blueDim,C.blue],purple:[C.purpleDim,C.purple],orange:[C.orangeDim,C.orange],cyan:[C.cyanDim,C.cyan],pink:[C.pinkDim,C.pink]};
  const[bg,c]=V[v]||V.primary;
  return<button onClick={onClick} disabled={disabled} style={{padding:small?"4px 10px":"8px 16px",fontSize:small?10:12,fontFamily:"Barlow Condensed",fontWeight:600,textTransform:"uppercase",letterSpacing:1,background:bg,color:disabled?C.muted:c,border:`1px solid ${disabled?C.border:c}33`,borderRadius:3,cursor:disabled?"not-allowed":"pointer",opacity:disabled?.45:1,transition:"all 0.15s",...sx}}>{children}</button>;
}
function Card({children,title,accent,style:sx}){
  return(<div style={{background:C.bg1,border:`1px solid ${C.border}`,borderRadius:5,padding:"12px 14px",borderTop:accent?`2px solid ${accent}`:undefined,...sx}}>{title&&<div style={{fontFamily:"Orbitron",fontSize:9,fontWeight:700,color:accent||C.dim,textTransform:"uppercase",letterSpacing:2,marginBottom:8}}>{title}</div>}{children}</div>);
}
function SubTabs({tabs,active,onChange,color=C.gold}){
  return(<div style={{display:"flex",gap:1,marginBottom:12,overflowX:"auto"}}>{tabs.map(t=>(<button key={t.key} onClick={()=>onChange(t.key)} style={{padding:"5px 12px",fontFamily:"Barlow Condensed",fontSize:10,fontWeight:600,textTransform:"uppercase",background:active===t.key?`${color}15`:"transparent",color:active===t.key?color:C.muted,border:"none",borderBottom:active===t.key?`2px solid ${color}`:"2px solid transparent",cursor:"pointer",whiteSpace:"nowrap"}}>{t.icon} {t.label}</button>))}</div>);
}
function StatBox({label,value,color=C.text,sub}){
  return(<div><div style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.muted}}>{label}</div><div style={{fontFamily:"Orbitron",fontSize:14,fontWeight:700,color}}>{value}</div>{sub&&<div style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.dim}}>{sub}</div>}</div>);
}

// ═══════════════════════════════
//  OFFICE
// ═══════════════════════════════
function Office({G,setG}){
  const[sub,setSub]=useState("finance");
  const team=G.teams.find(t=>t.id===G.tid);
  const remaining=G.budgetCap-G.spent;
  const sponsorIncome=G.teamSponsors.filter(s=>s.active).reduce((a,s)=>a+s.val,0)+G.driverSponsors.d1.reduce((a,s)=>a+s.val,0)+G.driverSponsors.d2.reduce((a,s)=>a+s.val,0);
  const loanPayments=G.loans.reduce((a,l)=>a+l.interest,0);

  return(<div>
    <SubTabs tabs={[{key:"finance",icon:"💰",label:"Finanças"},{key:"sponsors",icon:"🤝",label:"Patrocinadores"},{key:"loans",icon:"🏦",label:"Empréstimos"},{key:"budget",icon:"📊",label:"Orçamento"}]} active={sub} onChange={setSub} color={C.gold}/>

    {sub==="finance"&&(<>
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:8,marginBottom:12}}>
        <StatBox label="BUDGET CAP" value={`$${G.budgetCap}M`} color={C.gold}/>
        <StatBox label="GASTO" value={`$${G.spent.toFixed(0)}M`} color={remaining<0?C.red:C.text}/>
        <StatBox label="RESTANTE" value={`$${remaining.toFixed(0)}M`} color={remaining<20?C.orange:C.green}/>
        <StatBox label="PATROCÍNIOS" value={`$${sponsorIncome}M`} color={C.cyan} sub="/temporada"/>
        <StatBox label="PRESTAÇÕES" value={`$${loanPayments}M`} color={loanPayments>0?C.red:C.dim} sub="/corrida"/>
      </div>
      <Card title="🕵️ Investidor Obscuro" accent={C.purple} style={{marginBottom:8}}>
        <div style={{fontFamily:"Barlow",fontSize:10,color:C.dim,marginBottom:6}}>Dinheiro suspeito. Cada empréstimo aumenta Risco FIA. Não pagar = consequências.</div>
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          <Btn onClick={()=>setG(p=>{const n=J(p);n.budgetCap+=10;n.shadyDebt+=10;n.fiaRisk+=RI(3,8);n.news.push({r:n.ri+1,t:"shady",text:`💰 Investidor liberou $10M. Risco FIA subiu.`});return n;})} v="purple" small>$10M</Btn>
          <Btn onClick={()=>setG(p=>{const n=J(p);n.budgetCap+=25;n.shadyDebt+=25;n.fiaRisk+=RI(6,12);n.news.push({r:n.ri+1,t:"shady",text:`💰 Investidor liberou $25M. Risco FIA subiu muito.`});return n;})} v="purple" small>$25M</Btn>
          {G.shadyDebt>0&&<span style={{fontFamily:"Share Tech Mono",fontSize:10,color:C.red}}>Dívida: ${G.shadyDebt}M</span>}
          {G.shadyDebt>0&&<Btn onClick={()=>setG(p=>{const n=J(p);const pay=Math.min(10,n.shadyDebt);n.spent+=pay;n.shadyDebt-=pay;n.fiaRisk=Math.max(0,n.fiaRisk-3);return n;})} v="secondary" small>Pagar $10M</Btn>}
        </div>
      </Card>
      <Card title="⚖️ Risco FIA" accent={G.fiaRisk>40?C.red:G.fiaRisk>20?C.orange:C.green}>
        <Bar val={G.fiaRisk} max={100} color={G.fiaRisk>40?C.red:G.fiaRisk>20?C.orange:C.green} h={8} label="Nível" right={`${G.fiaRisk}%`}/>
        <div style={{fontFamily:"Barlow",fontSize:10,color:C.dim,marginTop:4}}>{G.fiaRisk>60?"🚨 PERIGO! Inspeção quase certa!":G.fiaRisk>30?"⚠️ FIA de olho.":"✅ Limpo."}</div>
      </Card>
    </>)}

    {sub==="sponsors"&&(<>
      <Card title="🏎️ Patrocinadores da Equipe" accent={C.cyan} style={{marginBottom:10}}>
        {G.teamSponsors.map((sp,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:`1px solid ${C.border}`}}>
          <div><span style={{fontFamily:"Barlow Condensed",fontSize:12,color:C.text,fontWeight:600}}>{sp.name}</span><span style={{fontFamily:"Share Tech Mono",fontSize:9,color:C.dim,marginLeft:8}}>{sp.type} • req: {sp.req}</span></div>
          <div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontFamily:"Orbitron",fontSize:11,color:C.cyan}}>${sp.val}M</span>
          <Btn onClick={()=>setG(p=>{const n=J(p);n.teamSponsors=n.teamSponsors.filter((_,j)=>j!==i);n.budgetCap-=sp.val;return n;})} v="danger" small>Rescindir</Btn></div>
        </div>))}
        <div style={{fontFamily:"Barlow Condensed",fontSize:10,color:C.dim,marginTop:8}}>Disponíveis:</div>
        {G.availTeamSponsors.map((sp,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"4px 0",borderBottom:`1px solid ${C.border}`}}>
          <span style={{fontFamily:"Barlow Condensed",fontSize:11,color:C.dim}}>{sp.name} ({sp.type}) — ${sp.val}M/temp</span>
          <Btn onClick={()=>setG(p=>{const n=J(p);n.teamSponsors.push({...sp,active:true});n.availTeamSponsors=n.availTeamSponsors.filter((_,j)=>j!==i);n.budgetCap+=sp.val;return n;})} v="cyan" small>Assinar</Btn>
        </div>))}
      </Card>
      <Card title="👤 Patrocinadores dos Pilotos" accent={C.pink} style={{marginBottom:10}}>
        {["d1","d2"].map(dk=>{const driver=G.drivers.find(d=>d.id===team.d[dk==="d1"?0:1]);return(<div key={dk} style={{marginBottom:8}}>
          <div style={{fontFamily:"Barlow Condensed",fontSize:11,color:team.color,fontWeight:600,marginBottom:4}}>{driver?.nat} {driver?.name}</div>
          {G.driverSponsors[dk].map((sp,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",padding:"3px 0",fontFamily:"Share Tech Mono",fontSize:10}}>
            <span style={{color:C.text}}>{sp.name}</span><span style={{color:C.pink}}>${sp.val}M</span>
          </div>))}
        </div>);})}
        <div style={{fontFamily:"Barlow Condensed",fontSize:10,color:C.dim,marginTop:4}}>Disponíveis:</div>
        {G.availDriverSponsors.map((sp,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"3px 0"}}>
          <span style={{fontFamily:"Share Tech Mono",fontSize:10,color:C.dim}}>{sp.name} — ${sp.val}M</span>
          <div style={{display:"flex",gap:4}}>
            <Btn onClick={()=>setG(p=>{const n=J(p);n.driverSponsors.d1.push({...sp,active:true});n.availDriverSponsors=n.availDriverSponsors.filter((_,j)=>j!==i);n.budgetCap+=sp.val;return n;})} v="pink" small>→ D1</Btn>
            <Btn onClick={()=>setG(p=>{const n=J(p);n.driverSponsors.d2.push({...sp,active:true});n.availDriverSponsors=n.availDriverSponsors.filter((_,j)=>j!==i);n.budgetCap+=sp.val;return n;})} v="pink" small>→ D2</Btn>
          </div>
        </div>))}
      </Card>
    </>)}

    {sub==="loans"&&(<>
      <Card title="🏦 Empréstimos Bancários" accent={C.blue} style={{marginBottom:10}}>
        <div style={{fontFamily:"Barlow",fontSize:10,color:C.dim,marginBottom:8}}>Empréstimos legais. Juros pagos automaticamente a cada corrida. Sem risco FIA.</div>
        {BANK_LOANS.map(loan=>(<div key={loan.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
          <div><div style={{fontFamily:"Barlow Condensed",fontSize:12,color:C.text}}>{loan.name}</div><div style={{fontFamily:"Share Tech Mono",fontSize:9,color:C.dim}}>{loan.desc}</div></div>
          <Btn onClick={()=>setG(p=>{const n=J(p);n.budgetCap+=loan.amount;n.loans.push({...loan,remaining:loan.term});n.news.push({r:n.ri+1,t:"bank",text:`🏦 Empréstimo de $${loan.amount}M aprovado. Juros: $${loan.interest}M/corrida por ${loan.term} corridas.`});return n;})} v="blue" small>Contratar</Btn>
        </div>))}
      </Card>
      {G.loans.length>0&&<Card title="📋 Empréstimos Ativos" accent={C.orange}>
        {G.loans.map((l,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",fontFamily:"Share Tech Mono",fontSize:10,borderBottom:`1px solid ${C.border}`}}>
          <span style={{color:C.text}}>{l.name}</span>
          <span style={{color:C.orange}}>${l.interest}M/corrida • {l.remaining} restantes</span>
        </div>))}
      </Card>}
    </>)}

    {sub==="budget"&&(<>
      <Card title="📊 Gerenciamento de Orçamento" accent={C.gold} style={{marginBottom:10}}>
        <div style={{fontFamily:"Orbitron",fontSize:20,fontWeight:800,color:C.gold,textAlign:"center",margin:"12px 0"}}>BUDGET CAP: ${G.budgetCap}M</div>
        <div style={{display:"flex",justifyContent:"center",gap:8,marginBottom:12}}>
          <Btn onClick={()=>setG(p=>({...p,budgetCap:p.budgetCap+5}))} v="green" small>+ $5M</Btn>
          <Btn onClick={()=>setG(p=>({...p,budgetCap:p.budgetCap+10}))} v="green" small>+ $10M</Btn>
          <Btn onClick={()=>setG(p=>({...p,budgetCap:Math.max(80,p.budgetCap-5)}))} v="danger" small>- $5M</Btn>
          <Btn onClick={()=>setG(p=>({...p,budgetCap:Math.max(80,p.budgetCap-10)}))} v="danger" small>- $10M</Btn>
        </div>
        <div style={{fontFamily:"Barlow",fontSize:10,color:C.dim,textAlign:"center"}}>
          ⚠️ Aumentar acima de $145M sem justificativa pode atrair atenção da FIA. Diminuir limita gastos.
        </div>
        <div style={{marginTop:12,display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          <div style={{background:C.bg2,borderRadius:4,padding:10}}>
            <StatBox label="TOTAL GASTO" value={`$${G.spent.toFixed(0)}M`} color={G.spent>G.budgetCap?C.red:C.text}/>
          </div>
          <div style={{background:C.bg2,borderRadius:4,padding:10}}>
            <StatBox label="DISPONÍVEL" value={`$${(G.budgetCap-G.spent).toFixed(0)}M`} color={remaining<10?C.red:C.green}/>
          </div>
        </div>
      </Card>
    </>)}
  </div>);
}

// ═══════════════════════════════
//  DRIVER MARKET
// ═══════════════════════════════
function DriverMarket({G,setG}){
  const[sub,setSub]=useState("market");
  const team=G.teams.find(t=>t.id===G.tid);
  const d1=G.drivers.find(d=>d.id===team.d[0]),d2=G.drivers.find(d=>d.id===team.d[1]);
  const remaining=G.budgetCap-G.spent;

  const freeAgents=G.drivers.filter(d=>["free","veteran","pay_driver"].includes(d.status));
  const academy=G.drivers.filter(d=>d.status==="academy");
  const gridDrivers=G.drivers.filter(d=>d.status==="grid"&&!team.d.includes(d.id));

  const hireDriver=(driverId,slot,immediate)=>{
    setG(p=>{
      const n=J(p);
      const driver=n.drivers.find(d=>d.id===driverId);
      if(!driver)return p;
      const cost=immediate?(driver.marketVal*2):(driver.marketVal);
      if(n.spent+cost>n.budgetCap&&!driver.bringsMoney)return p;

      const oldDriverId=team.d[slot==="d1"?0:1];
      const oldDriver=n.drivers.find(d=>d.id===oldDriverId);

      if(immediate){
        // Swap now
        const teamIdx=n.teams.findIndex(t=>t.id===n.tid);
        n.teams[teamIdx].d[slot==="d1"?0:1]=driverId;
        if(oldDriver){oldDriver.status="free";oldDriver.contract=0;}
        driver.status="grid";
        driver.contract=n.season+2;
        n.spent+=cost;
        if(driver.bringsMoney){n.budgetCap+=driver.bringsMoney;n.news.push({r:n.ri+1,t:"market",text:`💰 ${driver.name} traz $${driver.bringsMoney}M em patrocínio pessoal.`});}
        n.dPts[driverId]=0;
        n.news.push({r:n.ri+1,t:"market",text:`🔄 ${driver.f} ${driver.name} contratado IMEDIATAMENTE para ${slot.toUpperCase()}! Custo: $${cost}M. ${oldDriver?.name||""} dispensado.`});
      }else{
        n.contractOffers.push({driverId,slot,cost,type:"next_season"});
        n.spent+=cost;
        n.news.push({r:n.ri+1,t:"market",text:`📝 Pré-contrato: ${driver.f} ${driver.name} assinado para ${n.season+1}. Custo: $${cost}M.`});
      }
      return n;
    });
  };

  const investAcademy=(amount)=>{
    setG(p=>{
      const n=J(p);
      if(n.spent+amount>n.budgetCap)return p;
      n.academyInvestment+=amount;n.spent+=amount;
      // Improve academy drivers
      academy.forEach(ad=>{
        const driver=n.drivers.find(d=>d.id===ad.id);
        if(driver){
          const boost=amount/5;
          driver.sk=CL(driver.sk+R(0,boost),0,driver.potential||95);
          driver.rc=CL(driver.rc+R(0,boost*.8),0,driver.potential||95);
          driver.wet=CL(driver.wet+R(0,boost*.6),0,driver.potential||95);
          driver.con=CL(driver.con+R(0,boost*.7),0,driver.potential||95);
        }
      });
      n.news.push({r:n.ri+1,t:"academy",text:`🎓 Investimento de $${amount}M na academia. Jovens pilotos evoluíram!`});
      return n;
    });
  };

  const DriverRow=({driver,showHire,isAcademy})=>(
    <div style={{display:"grid",gridTemplateColumns:isAcademy?"40px 1fr 50px 50px 50px 80px":"40px 1fr 50px 50px 60px 140px",alignItems:"center",padding:"6px 0",borderBottom:`1px solid ${C.border}`,gap:4}}>
      <span style={{fontFamily:"Share Tech Mono",fontSize:10,color:C.dim}}>#{driver.n}</span>
      <div>
        <span style={{fontFamily:"Barlow Condensed",fontSize:12,color:C.text,fontWeight:600}}>{driver.nat} {driver.f} {driver.name}</span>
        <span style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.muted,marginLeft:6}}>
          {driver.age}y {driver.status==="pay_driver"?"💰PAY":""}
          {driver.bringsMoney?` +$${driver.bringsMoney}M`:""}
        </span>
      </div>
      <div style={{textAlign:"center"}}><div style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.dim}}>SKL</div><div style={{fontFamily:"Orbitron",fontSize:10,color:C.gold}}>{Math.round(driver.sk)}</div></div>
      <div style={{textAlign:"center"}}><div style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.dim}}>RC</div><div style={{fontFamily:"Orbitron",fontSize:10,color:C.orange}}>{Math.round(driver.rc)}</div></div>
      {isAcademy?<div style={{textAlign:"center"}}><div style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.dim}}>POT</div><div style={{fontFamily:"Orbitron",fontSize:10,color:C.cyan}}>{driver.potential}</div></div>
      :<div style={{textAlign:"center"}}><div style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.dim}}>VAL</div><div style={{fontFamily:"Orbitron",fontSize:10,color:C.green}}>${driver.marketVal}M</div></div>}
      {showHire&&<div style={{display:"flex",gap:3}}>
        <Btn onClick={()=>hireDriver(driver.id,"d1",true)} v="primary" small disabled={remaining<driver.marketVal*2}>D1 já!</Btn>
        <Btn onClick={()=>hireDriver(driver.id,"d2",true)} v="orange" small disabled={remaining<driver.marketVal*2}>D2 já!</Btn>
      </div>}
      {isAcademy&&<div style={{display:"flex",gap:3}}>
        <Btn onClick={()=>hireDriver(driver.id,"d1",true)} v="cyan" small disabled={remaining<driver.marketVal*2}>Promover D1</Btn>
      </div>}
    </div>
  );

  return(<div>
    <SubTabs tabs={[{key:"market",icon:"🔄",label:"Mercado"},{key:"contracts",icon:"📝",label:"Contratos"},{key:"academy",icon:"🎓",label:"Academia"}]} active={sub} onChange={setSub} color={C.orange}/>

    {sub==="market"&&(<>
      <Card title="Seus Pilotos" accent={team.color} style={{marginBottom:10}}>
        {[d1,d2].map((d,i)=>d&&(<div key={d.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:`1px solid ${C.border}`}}>
          <div><span style={{fontFamily:"Barlow Condensed",fontSize:12,color:team.color,fontWeight:600}}>{d.nat} {d.f} {d.name}</span>
          <span style={{fontFamily:"Share Tech Mono",fontSize:9,color:C.dim,marginLeft:8}}>Contrato até {d.contract} • Salário: ${d.sal}M</span></div>
          <div style={{fontFamily:"Orbitron",fontSize:11,color:C.gold}}>SKL {Math.round(d.sk)}</div>
        </div>))}
      </Card>
      <Card title="🔄 Agentes Livres & Veteranos" accent={C.green} style={{marginBottom:10}}>
        <div style={{fontFamily:"Barlow",fontSize:9,color:C.dim,marginBottom:6}}>Contratação imediata custa 2x o valor de mercado. 💰 = piloto pagante (traz dinheiro).</div>
        {freeAgents.map(d=>(<DriverRow key={d.id} driver={d} showHire/>))}
      </Card>
      <Card title="🏎️ Pilotos de Outras Equipes" accent={C.blue}>
        <div style={{fontFamily:"Barlow",fontSize:9,color:C.dim,marginBottom:6}}>Pré-contrato para próxima temporada (custo normal). Imediato = 2x + multa.</div>
        {gridDrivers.slice(0,10).map(d=>(<DriverRow key={d.id} driver={d} showHire/>))}
      </Card>
    </>)}

    {sub==="contracts"&&(<>
      <Card title="📝 Contratos Atuais" accent={team.color} style={{marginBottom:10}}>
        {[{d:d1,k:"d1"},{d:d2,k:"d2"}].map(({d,k})=>d&&(
          <div key={d.id} style={{background:C.bg2,borderRadius:4,padding:"10px 12px",marginBottom:8}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontFamily:"Orbitron",fontSize:12,fontWeight:700,color:team.color}}>{d.nat} {d.f} {d.name} #{d.n}</div>
                <div style={{fontFamily:"Share Tech Mono",fontSize:10,color:C.dim}}>Contrato: {G.season}–{d.contract} • Salário: ${d.sal}M/ano • Idade: {d.age}</div>
              </div>
              <div>
                <Btn onClick={()=>setG(p=>{const n=J(p);const dr=n.drivers.find(x=>x.id===d.id);if(dr){dr.contract=n.season+3;n.spent+=Math.round(dr.sal*0.5);n.news.push({r:n.ri+1,t:"contract",text:`📝 ${dr.name} renovou até ${n.season+3}! Bônus: $${Math.round(dr.sal*0.5)}M.`});}return n;})} v="green" small>Renovar (+3 anos)</Btn>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:4,marginTop:8}}>
              {[["SKL",d.sk,C.gold],["RC",d.rc,C.orange],["WET",d.wet,C.blue],["CON",d.con,C.green],["AGG",d.ag,C.red],["MOR",d.mor,d.mor>70?C.green:C.red]].map(([l,v,c])=>(
                <div key={l} style={{textAlign:"center"}}><div style={{fontFamily:"Share Tech Mono",fontSize:7,color:C.muted}}>{l}</div><div style={{fontFamily:"Orbitron",fontSize:12,fontWeight:700,color:c}}>{Math.round(v)}</div></div>
              ))}
            </div>
          </div>
        ))}
      </Card>
      {G.contractOffers.length>0&&<Card title="📋 Pré-Contratos Assinados" accent={C.orange}>
        {G.contractOffers.map((co,i)=>{const dr=G.drivers.find(d=>d.id===co.driverId);return(<div key={i} style={{fontFamily:"Barlow Condensed",fontSize:11,color:C.text,padding:"4px 0"}}>{dr?.nat} {dr?.f} {dr?.name} → {co.slot.toUpperCase()} em {G.season+1} (${co.cost}M)</div>);})}
      </Card>}
    </>)}

    {sub==="academy"&&(<>
      <Card title="🎓 Academia de Pilotos Jovens" accent={C.cyan} style={{marginBottom:10}}>
        <div style={{fontFamily:"Barlow",fontSize:10,color:C.dim,marginBottom:8}}>Invista para desenvolver jovens talentos. Quanto mais investir, mais rápido evoluem. Potencial indica o teto de habilidade.</div>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
          <span style={{fontFamily:"Share Tech Mono",fontSize:10,color:C.cyan}}>Investido: ${G.academyInvestment}M</span>
          <Btn onClick={()=>investAcademy(5)} v="cyan" small disabled={remaining<5}>Investir $5M</Btn>
          <Btn onClick={()=>investAcademy(10)} v="cyan" small disabled={remaining<10}>Investir $10M</Btn>
          <Btn onClick={()=>investAcademy(20)} v="cyan" small disabled={remaining<20}>Investir $20M</Btn>
        </div>
        {academy.map(d=>(<DriverRow key={d.id} driver={d} isAcademy/>))}
      </Card>
    </>)}
  </div>);
}

// ═══════════════════════════════
//  FACTORY
// ═══════════════════════════════
function Factory({G,setG}){
  const[sub,setSub]=useState("dev");
  const team=G.teams.find(t=>t.id===G.tid);
  const remaining=G.budgetCap-G.spent;
  const devAreas=[{key:"aero",label:"Aero",icon:"💨",color:C.blue,cost:5},{key:"pwr",label:"Motor",icon:"⚡",color:C.red,cost:5},{key:"rel",label:"Confiab.",icon:"🔧",color:C.green,cost:4}];
  const trainAreas=[{key:"sk",label:"Habilidade",icon:"🎯",color:C.gold,cost:2},{key:"rc",label:"Racecraft",icon:"🏎️",color:C.orange,cost:2},{key:"wet",label:"Chuva",icon:"🌧️",color:C.blue,cost:2},{key:"con",label:"Consistência",icon:"📊",color:C.green,cost:2}];
  const greyParts=[{key:"flexi_wing",label:"Asa Flexível",bonus:"+3 aero",risk:12,cost:8},{key:"trick_floor",label:"Fundo Irregular",bonus:"+3 car",risk:15,cost:10},{key:"trick_diffuser",label:"Difusor Truque",bonus:"+2 aero/pwr",risk:10,cost:6}];

  return(<div>
    <SubTabs tabs={[{key:"dev",icon:"📈",label:"Desenvolvimento"},{key:"train",icon:"🏋️",label:"Treinamento"},{key:"grey",icon:"🕶️",label:"Área Cinzenta"}]} active={sub} onChange={setSub} color={C.orange}/>
    {sub==="dev"&&["d1","d2"].map(dk=>{const driver=G.drivers.find(d=>d.id===team.d[dk==="d1"?0:1]);return driver&&(
      <Card key={dk} title={`${driver.nat} ${driver.name}`} accent={team.color} style={{marginBottom:8}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6}}>
          {devAreas.map(a=>(<div key={a.key} style={{background:C.bg2,borderRadius:3,padding:"6px 8px"}}>
            <div style={{fontFamily:"Barlow Condensed",fontSize:9,color:C.dim}}>{a.icon} {a.label}</div>
            <Bar val={G.dev[dk][a.key]} max={15} color={a.color} h={4} right={`${G.dev[dk][a.key]}/15`}/>
            <Btn onClick={()=>setG(p=>{const n=J(p);if(n.spent+a.cost>n.budgetCap||n.dev[dk][a.key]>=15)return p;n.dev[dk][a.key]++;n.spent+=a.cost;return n;})} v="secondary" small disabled={G.spent+a.cost>G.budgetCap||G.dev[dk][a.key]>=15} style={{marginTop:4,width:"100%",fontSize:9}}>+1 (${a.cost}M)</Btn>
          </div>))}
        </div>
      </Card>);})}
    {sub==="train"&&["d1","d2"].map(dk=>{const driver=G.drivers.find(d=>d.id===team.d[dk==="d1"?0:1]);return driver&&(
      <Card key={dk} title={`${driver.nat} ${driver.name}`} accent={team.color} style={{marginBottom:8}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:4}}>
          {trainAreas.map(a=>(<div key={a.key} style={{background:C.bg2,borderRadius:3,padding:"6px",textAlign:"center"}}>
            <div style={{fontFamily:"Barlow Condensed",fontSize:8,color:C.dim}}>{a.icon} {a.label}</div>
            <div style={{fontFamily:"Orbitron",fontSize:14,fontWeight:700,color:a.color}}>{Math.round(driver[a.key])}</div>
            <div style={{fontFamily:"Share Tech Mono",fontSize:7,color:C.muted}}>+{G.training[dk][a.key]}/8</div>
            <Btn onClick={()=>setG(p=>{const n=J(p);if(n.spent+2>n.budgetCap||n.training[dk][a.key]>=8)return p;n.training[dk][a.key]++;n.spent+=2;const dId=team.d[dk==="d1"?0:1];n.drivers.find(x=>x.id===dId)[a.key]=CL(n.drivers.find(x=>x.id===dId)[a.key]+1,0,99);return n;})} v="secondary" small disabled={G.spent+2>G.budgetCap||G.training[dk][a.key]>=8} style={{marginTop:3,width:"100%",fontSize:8}}>Treinar $2M</Btn>
          </div>))}
        </div>
      </Card>);})}
    {sub==="grey"&&(<>
      <Bar val={G.fiaRisk} max={100} color={G.fiaRisk>40?C.red:C.orange} h={8} label="🚨 Risco FIA" right={`${G.fiaRisk}%`}/>
      <div style={{marginTop:10}}>{greyParts.map(gp=>(<Card key={gp.key} accent={G.greyParts[gp.key]?C.red:C.muted} style={{marginBottom:6}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div><div style={{fontFamily:"Barlow Condensed",fontSize:11,color:C.text}}>{gp.label}</div><div style={{fontFamily:"Share Tech Mono",fontSize:9,color:C.dim}}>Bônus: {gp.bonus} • Risco: +{gp.risk}%</div></div>
          <Btn onClick={()=>setG(p=>{const n=J(p);if(n.greyParts[gp.key]){n.greyParts[gp.key]=false;n.fiaRisk=Math.max(0,n.fiaRisk-gp.risk/2);}else{if(n.spent+gp.cost>n.budgetCap)return p;n.greyParts[gp.key]=true;n.spent+=gp.cost;n.fiaRisk+=gp.risk;}return n;})} v={G.greyParts[gp.key]?"danger":"purple"} small>{G.greyParts[gp.key]?"Remover":`Instalar ($${gp.cost}M)`}</Btn>
        </div>
      </Card>))}</div>
    </>)}
  </div>);
}

// ═══════════════════════════════
//  GARAGE
// ═══════════════════════════════
function Garage({G,setG}){
  const team=G.teams.find(t=>t.id===G.tid);
  return(<div>
    <div style={{fontFamily:"Share Tech Mono",fontSize:10,color:C.dim,marginBottom:8}}>Escolha qual unidade usar. Budget: ${(G.budgetCap-G.spent).toFixed(0)}M</div>
    {["d1","d2"].map(dk=>{const driver=G.drivers.find(d=>d.id===team.d[dk==="d1"?0:1]);return driver&&(
      <Card key={dk} title={`${driver.nat} ${driver.name} #${driver.n}`} accent={team.color} style={{marginBottom:10}}>
        {COMP_DEFS.map(cd=>{const comp=G.comps[dk][cd.key];const over=comp.units.length>cd.limit;return(
          <div key={cd.key} style={{marginBottom:8}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:3}}>
              <span style={{fontFamily:"Barlow Condensed",fontSize:10,color:C.dim}}>{cd.icon} {cd.name} <span style={{color:over?C.red:C.muted}}>({comp.units.length}/{cd.limit})</span></span>
              <Btn onClick={()=>setG(p=>{const n=J(p);const c=COMP_DEFS.find(c=>c.key===cd.key);if(n.spent+c.cost>n.budgetCap)return p;const units=n.comps[dk][cd.key].units;const nid=units.length+1;units.push({id:nid,life:100});n.comps[dk][cd.key].active=nid;n.spent+=c.cost;if(units.length>c.limit)n.fiaRisk+=3;return n;})} v="blue" small disabled={G.spent+cd.cost>G.budgetCap}>+ Novo (${cd.cost}M)</Btn>
            </div>
            <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
              {comp.units.map(u=>{const a=comp.active===u.id;const lc=u.life>50?C.green:u.life>25?C.orange:C.red;return(
                <button key={u.id} onClick={()=>setG(p=>{const n=J(p);n.comps[dk][cd.key].active=u.id;return n;})} style={{padding:"3px 8px",fontFamily:"Share Tech Mono",fontSize:9,background:a?`${lc}22`:C.bg2,color:a?lc:C.muted,border:`1px solid ${a?lc:C.border}`,borderRadius:3,cursor:"pointer",minWidth:56,textAlign:"center"}}>#{u.id} {Math.round(u.life)}%</button>
              );})}
            </div>
          </div>);})}
      </Card>);})}
  </div>);
}

// ═══════════════════════════════
//  STRATEGY + PIT WALL (Race)
// ═══════════════════════════════
function StrategySetup({G,onStart}){
  const team=G.teams.find(t=>t.id===G.tid);const track=TRACKS[G.ri];
  const[st,setSt]=useState({d1:["medium","hard","soft"],d2:["medium","hard","soft"]});
  if(!track)return null;
  return(<div>
    <Card title={`${track.flag} ${track.name} — ${track.laps}v`} accent={C.gold} style={{marginBottom:10}}>
      <div style={{fontFamily:"Barlow Condensed",fontSize:11,color:C.dim,display:"flex",gap:16}}>
        <span>Chuva: {(track.rain*100).toFixed(0)}%</span><span>Desgaste: {track.wear>.6?"⚠️ Alto":"Normal"}</span><span>Ultrapassagem: {(track.over*100).toFixed(0)}%</span>
      </div>
    </Card>
    {["d1","d2"].map(dk=>{const driver=G.drivers.find(d=>d.id===team.d[dk==="d1"?0:1]);return driver&&(
      <Card key={dk} title={`${driver.nat} ${driver.name}`} accent={team.color} style={{marginBottom:8}}>
        {[0,1,2].map(si=>(<div key={si} style={{marginBottom:6}}>
          <div style={{fontFamily:"Barlow Condensed",fontSize:9,color:C.muted,marginBottom:3}}>{si===0?"1º STINT (Largada)":si===1?"2º STINT":"3º STINT"}</div>
          <div style={{display:"flex",gap:3}}>{Object.entries(TIRES).map(([k,td])=>(<button key={k} onClick={()=>setSt(p=>{const n=J(p);n[dk][si]=k;return n;})} style={{padding:"3px 10px",fontFamily:"Barlow Condensed",fontSize:9,background:st[dk][si]===k?`${td.color}22`:"transparent",color:st[dk][si]===k?td.color:C.muted,border:`1px solid ${st[dk][si]===k?td.color:C.border}`,borderRadius:3,cursor:"pointer"}}>{td.icon} {td.label}</button>))}</div>
        </div>))}
        <div style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.dim}}>{st[dk].map(t=>TIRES[t].icon).join(" → PIT → ")}</div>
      </Card>);})}
    <Btn onClick={()=>onStart(st)} v="primary" style={{width:"100%",padding:12,fontSize:14}}>🏁 INICIAR CORRIDA</Btn>
  </div>);
}

function PitWall({G,setG,strat,onEnd}){
  const team=G.teams.find(t=>t.id===G.tid);const track=TRACKS[G.ri];
  const weather=useRef(Math.random()<track.rain?(Math.random()<.5?"wet":"damp"):"dry").current;
  const[grid,setGrid]=useState(()=>{
    const g=[];G.teams.forEach(tm=>{tm.d.forEach(dId=>{
      const d=G.drivers.find(x=>x.id===dId);if(!d)return;
      const car=(tm.car+tm.aero+tm.pwr)/3;const isP=tm.id===G.tid;
      const dk=isP?(dId===team.d[0]?"d1":"d2"):null;
      let dev=0,grey=0,compB=0;
      if(isP&&dk){dev=(G.dev[dk].aero+G.dev[dk].pwr)*.3;if(G.greyParts.flexi_wing)grey+=3;if(G.greyParts.trick_floor)grey+=3;if(G.greyParts.trick_diffuser)grey+=2;
        COMP_DEFS.forEach(cd=>{const ac=G.comps[dk][cd.key].units.find(u=>u.id===G.comps[dk][cd.key].active);if(ac)compB+=(ac.life-50)*.01;});
      }
      const qs=car*.4+d.sk*.35+d.rc*.15+(d.mor-70)*.1+dev+grey+compB+R(-3,3);
      const startTire=isP?strat[dk][0]:"medium";
      g.push({dId,tId:tm.id,dk,qs,pos:0,gPos:0,tire:startTire,tireLife:100,lapsOnTire:0,pits:0,dnf:false,ret:false,sc:0,fl:false,pts:0,si:0});
    });});g.sort((a,b)=>b.qs-a.qs);g.forEach((x,i)=>{x.pos=i+1;x.gPos=i+1;});return g;
  });
  const[lap,setLap]=useState(0);
  const[events,setEvents]=useState([{lap:0,msg:`🟢 LUZES APAGADAS! ${track.flag} ${track.name} — ${weather==="dry"?"☀️ Seco":weather==="damp"?"🌦️ Úmido":"🌧️ Chuva"}`}]);
  const[done,setDone]=useState(false);const[busy,setBusy]=useState(false);
  const[pitModal,setPitModal]=useState(null);const[pitTire,setPitTire]=useState("medium");
  const feedRef=useRef(null);
  useEffect(()=>{feedRef.current?.scrollTo(0,feedRef.current.scrollHeight);},[events]);
  const playerCars=useMemo(()=>grid.filter(g=>g.tId===G.tid),[grid]);

  const advance=useCallback((action)=>{
    if(done||busy)return;setBusy(true);
    const newEvs=[];const block=Math.min(5,track.laps-lap);
    grid.forEach(e=>{
      if(e.dnf||e.ret)return;
      const d=G.drivers.find(x=>x.id===e.dId);const tm=G.teams.find(t=>t.id===e.tId);if(!d||!tm)return;
      const isP=e.tId===G.tid;
      if(isP&&action){
        if(action.pit===e.dId){e.tire=action.pitTire;e.tireLife=100;e.lapsOnTire=0;e.pits++;e.si++;e.sc-=22;newEvs.push({lap:lap+1,msg:`🔧 PIT — ${d.nat} ${d.name} → ${TIRES[action.pitTire].icon} ${TIRES[action.pitTire].label}`});}
        if(action.retire===e.dId){e.ret=true;newEvs.push({lap:lap+1,msg:`🏳️ ${d.nat} ${d.name} abandona.`});return;}
      }
      const td=TIRES[e.tire];e.tireLife=CL(e.tireLife-td.wear*track.wear*block*.35,0,100);e.lapsOnTire+=block;
      const car=(tm.car+tm.aero+tm.pwr)/3;
      const wetP=weather==="wet"&&!["wet","inter"].includes(e.tire)?-15:0;
      const intB=weather==="damp"&&e.tire==="inter"?3:0;
      const tP=td.pace*(e.tireLife/100);const tD=e.tireLife<30?-(30-e.tireLife)*.2:0;
      let dev=0,grey=0,cB=0;
      if(isP&&e.dk){dev=(G.dev[e.dk].aero+G.dev[e.dk].pwr+G.dev[e.dk].rel)*.15;if(G.greyParts.flexi_wing)grey+=2;if(G.greyParts.trick_floor)grey+=2.5;if(G.greyParts.trick_diffuser)grey+=1.5;
        COMP_DEFS.forEach(cd=>{const ac=G.comps[e.dk][cd.key].units.find(u=>u.id===G.comps[e.dk][cd.key].active);if(ac)cB+=(ac.life-50)*.01;});
      }
      e.sc+=(car*.35+d.sk*.2+d.rc*.1*track.over+tP+tD+wetP+intB+(d.mor-70)*.08+dev+grey+cB+R(-2.5,2.5))*block;
      if(!isP&&e.tireLife<20&&e.pits<3){const nt=weather==="wet"?"wet":weather==="damp"?"inter":(e.pits===0?"hard":"medium");e.tire=nt;e.tireLife=100;e.lapsOnTire=0;e.pits++;e.sc-=22;newEvs.push({lap:lap+RI(1,block),msg:`🔧 PIT — ${d.nat} ${d.name} → ${TIRES[nt].icon}`});}
      const relB=isP&&e.dk?G.dev[e.dk].rel*2:0;
      if(Math.random()*100>(tm.rel+relB)*1.05&&Math.random()<.035*block){e.dnf=true;newEvs.push({lap:lap+RI(1,block),msg:`💥 DNF — ${d.nat} ${d.name}!`});}
    });
    if(Math.random()<.65){const ac=grid.filter(g=>!g.dnf&&!g.ret);if(ac.length>=2){const s=[...ac].sort((a,b)=>b.sc-a.sc);const i1=RI(0,Math.min(8,s.length-1));const i2=(i1+RI(1,3))%s.length;const d1n=G.drivers.find(x=>x.id===s[i1].dId),d2n=G.drivers.find(x=>x.id===s[i2].dId);if(d1n&&d2n)newEvs.push({lap:lap+RI(1,block),msg:PK(RACE_MSGS).replace("{d}",`${d1n.nat} ${d1n.name}`).replace("{d2}",`${d2n.nat} ${d2n.name}`).replace("{c}",RI(1,18))});}}
    if(Math.random()<.12){const ac=grid.filter(g=>!g.dnf&&!g.ret);const rnd=PK(ac);const dn=rnd?G.drivers.find(x=>x.id===rnd.dId):null;newEvs.push({lap:lap+RI(1,block),msg:PK(SAFETY_MSGS).replace("{c}",RI(1,18)).replace("{d}",dn?.name||"piloto")});const avg=ac.reduce((s,g)=>s+g.sc,0)/ac.length;ac.forEach(g=>{g.sc=g.sc*.85+avg*.15;});}
    const alive=grid.filter(g=>!g.dnf&&!g.ret).sort((a,b)=>b.sc-a.sc);alive.forEach((g,i)=>{g.pos=i+1;});grid.filter(g=>g.dnf||g.ret).forEach((g,i)=>{g.pos=alive.length+i+1;});
    const nLap=Math.min(lap+block,track.laps);newEvs.push({lap:nLap,msg:`─── V${nLap}/${track.laps} ───`,m:true});
    setGrid([...grid]);setEvents(p=>[...p,...newEvs]);setLap(nLap);
    if(nLap>=track.laps){const t10=alive.slice(0,10);if(t10.length){PK(t10).fl=true;}alive.forEach((g,i)=>{g.pts=(PTS[i]||0)+(g.fl&&i<10?1:0);});setDone(true);}
    setTimeout(()=>setBusy(false),200);
  },[grid,G,lap,track,weather,done,busy,team]);

  const finishRace=()=>{
    const alive=grid.filter(g=>!g.dnf&&!g.ret).sort((a,b)=>b.sc-a.sc);
    setG(prev=>{
      const n=J(prev);
      alive.forEach((g,i)=>{const pts=(PTS[i]||0)+(g.fl&&i<10?1:0);n.dPts[g.dId]=(n.dPts[g.dId]||0)+pts;n.tPts[g.tId]=(n.tPts[g.tId]||0)+pts;});
      ["d1","d2"].forEach((dk,i)=>{const entry=grid.find(g=>g.dId===team.d[i]);const mult=entry?.ret?.3:1;
        if(entry&&!entry.dnf){COMP_DEFS.forEach(cd=>{const ac=n.comps[dk][cd.key].units.find(u=>u.id===n.comps[dk][cd.key].active);if(ac)ac.life=CL(ac.life-R(cd.wr[0],cd.wr[1])*mult,0,100);});}
      });
      // Loan payments
      n.loans=n.loans.map(l=>{n.spent+=l.interest;return{...l,remaining:l.remaining-1};}).filter(l=>l.remaining>0);
      // FIA inspection
      if(Math.random()*100<n.fiaRisk){const caught=Object.keys(n.greyParts).filter(k=>n.greyParts[k]);
        if(caught.length>0){const pen=caught.length*15;n.tPts[n.tid]=Math.max(0,(n.tPts[n.tid]||0)-pen);n.spent+=caught.length*10;caught.forEach(k=>{n.greyParts[k]=false;});n.fiaRisk=CL(n.fiaRisk-20,0,100);n.news.push({r:n.ri+1,t:"fia",text:`🚨 FIA! Peças ilegais! -${pen}pts, multa $${caught.length*10}M!`});}
        else{n.fiaRisk=Math.max(0,n.fiaRisk-5);n.news.push({r:n.ri+1,t:"fia",text:`⚖️ Inspeção FIA. Nada encontrado.`});}}
      // Drama
      if(Math.random()<.5){const dr=PK(DRAMA_MSGS);const dd1=n.drivers.find(x=>x.id===team.d[0]),dd2=n.drivers.find(x=>x.id===team.d[1]);if(dd1&&dd2){const txt=dr.t.replace("{d1}",dd1.name).replace("{d2}",dd2.name).replace("{team}",team.name);dd1.mor=CL(dd1.mor+dr.m1,20,100);dd2.mor=CL(dd2.mor+dr.m2,20,100);if(dr.fr)n.fiaRisk+=dr.fr;n.news.push({r:n.ri+1,t:"drama",text:txt});}}
      const p1r=alive.find(g=>g.dId===team.d[0]),p2r=alive.find(g=>g.dId===team.d[1]);
      n.news.push({r:n.ri+1,t:"result",text:`${track.flag} ${track.name}: ${n.drivers.find(x=>x.id===team.d[0])?.name} ${p1r?`P${alive.indexOf(p1r)+1}(+${p1r.pts})`:"OUT"} | ${n.drivers.find(x=>x.id===team.d[1])?.name} ${p2r?`P${alive.indexOf(p2r)+1}(+${p2r.pts})`:"OUT"}`});
      n.ri++;return n;
    });onEnd();
  };

  return(<div>
    {pitModal!==null&&(<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <Card accent={C.gold} style={{width:340,background:C.bg}}>
        <div style={{fontFamily:"Orbitron",fontSize:11,color:C.gold,marginBottom:8}}>🔧 PIT — {G.drivers.find(d=>d.id===pitModal)?.name}</div>
        <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:10}}>{Object.entries(TIRES).map(([k,td])=>(<button key={k} onClick={()=>setPitTire(k)} style={{padding:"5px 12px",fontFamily:"Barlow Condensed",fontSize:10,background:pitTire===k?`${td.color}22`:"transparent",color:pitTire===k?td.color:C.muted,border:`1px solid ${pitTire===k?td.color:C.border}`,borderRadius:3,cursor:"pointer"}}>{td.icon} {td.label}</button>))}</div>
        <div style={{display:"flex",gap:6}}><Btn onClick={()=>{advance({pit:pitModal,pitTire});setPitModal(null);}} v="gold" style={{flex:1}}>OK</Btn><Btn onClick={()=>setPitModal(null)} v="secondary" style={{flex:1}}>X</Btn></div>
      </Card>
    </div>)}
    <div style={{textAlign:"center",marginBottom:8}}>
      <div style={{fontFamily:"Share Tech Mono",fontSize:9,color:C.gold,letterSpacing:3}}>RD {G.ri+1} • PIT WALL</div>
      <div style={{fontFamily:"Orbitron",fontSize:16,fontWeight:800,color:C.text}}>{track.flag} {track.name}</div>
      <div style={{fontFamily:"Share Tech Mono",fontSize:10,color:C.dim}}>V{lap}/{track.laps} • {weather==="dry"?"☀️":weather==="damp"?"🌦️":"🌧️"}</div>
      <div style={{width:"100%",height:3,background:C.border,borderRadius:2,marginTop:5}}><div style={{height:"100%",width:`${(lap/track.laps)*100}%`,background:`linear-gradient(90deg,${C.red},${C.gold})`,borderRadius:2,transition:"width .3s"}}/></div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
      <Card title="📊 Posições" accent={C.gold} style={{maxHeight:300,overflowY:"auto"}}>
        {grid.filter(g=>!g.dnf&&!g.ret).sort((a,b)=>b.sc-a.sc).map((g,i)=>{const d=G.drivers.find(x=>x.id===g.dId);const tm=G.teams.find(t=>t.id===g.tId);const isP=g.tId===G.tid;const td=TIRES[g.tire];return d&&(
          <div key={g.dId} style={{display:"grid",gridTemplateColumns:"22px 1fr 40px 28px",alignItems:"center",padding:"2px 0",borderBottom:`1px solid ${C.border}08`,borderLeft:isP?`2px solid ${team.color}`:"2px solid transparent",paddingLeft:3,background:i===0?`${C.gold}08`:"transparent"}}>
            <span style={{fontFamily:"Orbitron",fontSize:9,fontWeight:700,color:i<3?C.gold:C.text}}>{i+1}</span>
            <span style={{fontFamily:"Barlow Condensed",fontSize:10,color:isP?team.color:C.text,fontWeight:isP?700:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.name} <span style={{color:C.muted,fontSize:8}}>{tm?.s}</span></span>
            <span style={{fontFamily:"Share Tech Mono",fontSize:8,color:td?.color}}>{td?.icon}{Math.round(g.tireLife)}%</span>
            <span style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.muted}}>P{g.pits}</span>
          </div>);})}
        {grid.filter(g=>g.dnf||g.ret).map(g=>{const d=G.drivers.find(x=>x.id===g.dId);return d&&(<div key={g.dId} style={{padding:"2px 3px",fontFamily:"Barlow Condensed",fontSize:9,color:C.red,opacity:.5}}>— {d.name} ({g.ret?"RET":"DNF"})</div>);})}
      </Card>
      <Card title="📻 Rádio" accent={C.orange} style={{maxHeight:300,overflowY:"auto"}}><div ref={feedRef} style={{maxHeight:270,overflowY:"auto"}}>
        {events.map((ev,i)=>(<div key={i} style={{padding:"2px 0",borderBottom:`1px solid ${C.border}08`,fontFamily:ev.m?"Share Tech Mono":"Barlow",fontSize:ev.m?8:9,color:ev.m?C.muted:C.text,textAlign:ev.m?"center":"left"}}>{ev.msg}</div>))}
      </div></Card>
    </div>
    <Card title="🎮 Controles" accent={team.color} style={{marginBottom:8}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
        {playerCars.map(pc=>{const d=G.drivers.find(x=>x.id===pc.dId);const td=TIRES[pc.tire];const out=pc.dnf||pc.ret;return d&&(
          <div key={pc.dId} style={{background:C.bg2,borderRadius:3,padding:"7px 9px",opacity:out?.35:1}}>
            <div style={{fontFamily:"Orbitron",fontSize:9,fontWeight:700,color:team.color}}>{d.nat} {d.name}</div>
            <div style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.dim}}>P{pc.pos} (grid P{pc.gPos}) • {pc.pits}pit</div>
            <div style={{display:"flex",alignItems:"center",gap:4,marginTop:3}}><span style={{fontFamily:"Share Tech Mono",fontSize:8,color:td?.color}}>{td?.icon}</span><div style={{flex:1}}><Bar val={pc.tireLife} color={pc.tireLife>40?C.green:pc.tireLife>20?C.orange:C.red} h={3}/></div></div>
            <div style={{display:"flex",gap:3,marginTop:4}}><Btn onClick={()=>{setPitModal(pc.dId);setPitTire(weather==="wet"?"wet":"medium");}} v="gold" small disabled={out||done}>🔧 PIT</Btn><Btn onClick={()=>advance({retire:pc.dId})} v="danger" small disabled={out||done}>🏳️</Btn></div>
          </div>);})}
      </div>
    </Card>
    {!done?<Btn onClick={()=>advance(null)} v="primary" disabled={busy} style={{width:"100%",padding:10,fontSize:12}}>▶ AVANÇAR 5 VOLTAS</Btn>
    :<div><Card accent={C.gold} style={{marginBottom:6,textAlign:"center"}}><div style={{fontFamily:"Orbitron",fontSize:12,fontWeight:800,color:C.gold}}>🏁 FIM</div>
      {playerCars.map(pc=>{const d=G.drivers.find(x=>x.id===pc.dId);const p=grid.filter(g=>!g.dnf&&!g.ret).sort((a,b)=>b.sc-a.sc).findIndex(g=>g.dId===pc.dId)+1;return d&&<div key={pc.dId} style={{fontFamily:"Barlow Condensed",fontSize:11,color:C.text,marginTop:3}}>{d.nat} {d.name}: {pc.ret?"RET":pc.dnf?"DNF":`P${p}`} {pc.fl?"⚡":""} +{pc.pts||0}pts</div>;})}
    </Card><Btn onClick={finishRace} v="gold" style={{width:"100%",padding:10,fontSize:12}}>CONTINUAR →</Btn></div>}
  </div>);
}

// ═══════════════════════════════
//  STANDINGS + NEWS + SEASON END
// ═══════════════════════════════
function Standings({G}){
  const[tab,setTab]=useState("d");
  const ds=Object.entries(G.dPts).sort((a,b)=>b[1]-a[1]).map(([id,pts])=>({d:G.drivers.find(x=>x.id===+id),pts})).filter(s=>s.d);
  const ts=Object.entries(G.tPts).sort((a,b)=>b[1]-a[1]).map(([id,pts])=>({t:G.teams.find(t=>t.id===id),pts})).filter(s=>s.t);
  return(<div><div style={{display:"flex",gap:4,marginBottom:8}}><Btn onClick={()=>setTab("d")} v={tab==="d"?"gold":"secondary"} small>Pilotos</Btn><Btn onClick={()=>setTab("t")} v={tab==="t"?"gold":"secondary"} small>Construtores</Btn></div>
    <Card>{tab==="d"?ds.map((s,i)=>{const tm=G.teams.find(t=>t.d.includes(s.d.id));const isP=tm?.id===G.tid;return(
      <div key={s.d.id} style={{display:"grid",gridTemplateColumns:"24px 1fr 45px",padding:"4px 0",borderBottom:`1px solid ${C.border}`,borderLeft:isP?`2px solid ${tm?.color}`:"2px solid transparent",paddingLeft:4}}>
        <span style={{fontFamily:"Orbitron",fontSize:10,fontWeight:700,color:i<3?C.gold:C.text}}>{i+1}</span>
        <span style={{fontFamily:"Barlow Condensed",fontSize:11,color:isP?tm?.color:C.text}}>{s.d.nat} {s.d.name}</span>
        <span style={{fontFamily:"Orbitron",fontSize:10,fontWeight:700,color:C.text,textAlign:"right"}}>{s.pts}</span></div>);})
    :ts.map((s,i)=>{const isP=s.t?.id===G.tid;return(
      <div key={s.t?.id} style={{display:"grid",gridTemplateColumns:"24px 1fr 45px",padding:"5px 0",borderBottom:`1px solid ${C.border}`,borderLeft:`2px solid ${s.t?.color||C.muted}`,paddingLeft:4}}>
        <span style={{fontFamily:"Orbitron",fontSize:10,fontWeight:700,color:i<3?C.gold:C.text}}>{i+1}</span>
        <span style={{fontFamily:"Barlow Condensed",fontSize:11,color:isP?s.t?.color:C.text}}>{s.t?.name}</span>
        <span style={{fontFamily:"Orbitron",fontSize:10,fontWeight:700,color:C.text,textAlign:"right"}}>{s.pts}</span></div>);})}</Card></div>);
}
function News({G}){return(<div>{G.news.length===0?<Card><div style={{fontFamily:"Barlow",color:C.dim,textAlign:"center",padding:16,fontSize:11}}>Sem notícias.</div></Card>
  :G.news.slice().reverse().map((n,i)=>(<Card key={i} accent={n.t==="result"?C.gold:n.t==="drama"?C.orange:n.t==="fia"?C.red:n.t==="shady"?C.purple:n.t==="market"?C.cyan:n.t==="academy"?C.cyan:n.t==="bank"?C.blue:n.t==="contract"?C.green:C.blue} style={{marginBottom:4}}>
    <div style={{fontFamily:"Share Tech Mono",fontSize:7,color:C.muted}}>RD {n.r} • {n.t?.toUpperCase()}</div>
    <div style={{fontFamily:"Barlow",fontSize:10,color:C.text}}>{n.text}</div>
  </Card>))}</div>);
}
function SeasonEnd({G,onNew}){
  const ds=Object.entries(G.dPts).sort((a,b)=>b[1]-a[1]).map(([id,pts])=>({d:G.drivers.find(x=>x.id===+id),pts})).filter(s=>s.d);
  const ts=Object.entries(G.tPts).sort((a,b)=>b[1]-a[1]).map(([id,pts])=>({t:G.teams.find(t=>t.id===id),pts})).filter(s=>s.t);
  const won=ts[0]?.t?.id===G.tid;
  return(<div style={{textAlign:"center"}}>
    <div style={{fontFamily:"Orbitron",fontSize:10,color:C.gold,letterSpacing:4}}>TEMPORADA {G.season}</div>
    <div style={{fontFamily:"Orbitron",fontSize:24,fontWeight:900,color:C.gold,marginTop:4}}>🏆 {ds[0]?.d?.nat} {ds[0]?.d?.name}</div>
    <div style={{fontFamily:"Share Tech Mono",fontSize:13,color:C.dim}}>{ds[0]?.pts} pontos</div>
    <Card title="Top 5 Construtores" accent={won?C.gold:C.dim} style={{marginTop:16,textAlign:"left"}}>
      {ts.slice(0,5).map((s,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:`1px solid ${C.border}`,fontFamily:"Barlow Condensed",fontSize:11}}><span style={{color:i<3?C.gold:C.text}}>{i+1}. {s.t?.name}</span><span style={{fontWeight:700}}>{s.pts}</span></div>))}
    </Card>
    {won&&<div style={{fontFamily:"Orbitron",fontSize:12,color:C.gold,marginTop:12}}>🎉 CAMPEÃO! 🎉</div>}
    <Btn onClick={onNew} v="gold" style={{marginTop:14,padding:"10px 30px",fontSize:13}}>NOVA TEMPORADA →</Btn>
  </div>);
}

function TeamSelect({onPick}){
  const[hov,setHov]=useState(null);
  return(<div style={{minHeight:"100vh",background:`radial-gradient(ellipse at 50% 0%,#0a0a2a 0%,${C.bg} 70%)`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:20}}>
    <div style={{fontFamily:"Orbitron",fontSize:26,fontWeight:900,color:C.text,letterSpacing:5}}>COCKPIT MANAGER</div>
    <div style={{fontFamily:"Share Tech Mono",fontSize:11,color:C.gold,letterSpacing:8,marginBottom:6}}>FORMULA 1 • 2024</div>
    <div style={{fontFamily:"Barlow",fontSize:11,color:C.dim,marginBottom:28,maxWidth:480,textAlign:"center",lineHeight:1.6}}>
      Finanças, pilotos, componentes, investidores obscuros, peças ilegais, academia de jovens. O submundo da F1.
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(230px,1fr))",gap:8,maxWidth:1000,width:"100%"}}>
      {TEAMS_DATA.map(t=>{const h=hov===t.id;return(<div key={t.id} onClick={()=>onPick(t.id)} onMouseEnter={()=>setHov(t.id)} onMouseLeave={()=>setHov(null)} style={{background:h?C.bg2:C.bg1,border:`1px solid ${h?t.color:C.border}`,borderLeft:`3px solid ${t.color}`,borderRadius:5,padding:"11px 13px",cursor:"pointer",transition:"all .15s"}}>
        <div style={{fontFamily:"Orbitron",fontSize:10,fontWeight:700,color:t.color}}>{t.name}</div>
        <div style={{fontFamily:"Barlow",fontSize:9,color:C.dim,marginTop:2}}>{ALL_DRIVERS[t.d[0]]?.nat} {ALL_DRIVERS[t.d[0]]?.name} & {ALL_DRIVERS[t.d[1]]?.nat} {ALL_DRIVERS[t.d[1]]?.name}</div>
        <div style={{display:"flex",gap:5,marginTop:6}}><Bar val={t.car} label="CAR" color={t.color} h={3}/><Bar val={t.pwr} label="PWR" color={t.color} h={3}/></div>
      </div>);})}
    </div>
  </div>);
}

// ═══════════════════════════════
//  MAIN APP
// ═══════════════════════════════
export default function App(){
  const[screen,setScreen]=useState("select");const[G,setG]=useState(null);const[strat,setStrat]=useState(null);
  const TABS=[{key:"office",icon:"💼",label:"Escritório"},{key:"market",icon:"🔄",label:"Pilotos"},{key:"factory",icon:"🏭",label:"Fábrica"},{key:"garage",icon:"🔧",label:"Garagem"},{key:"pitwall",icon:"🏁",label:"Corrida"},{key:"standings",icon:"🏆",label:"Tabela"},{key:"news",icon:"📰",label:"News"}];
  const team=G?G.teams.find(t=>t.id===G.tid):null;const seasonOver=G&&G.ri>=TRACKS.length;

  return(<div style={{minHeight:"100vh",background:C.bg,color:C.text,fontFamily:"Barlow, sans-serif"}}>
    <style>{FONTS}</style>
    <style>{`*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:${C.bg}}::-webkit-scrollbar-thumb{background:${C.border};border-radius:2px}@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>

    {screen==="select"&&<TeamSelect onPick={id=>{setG(mkState(id));setScreen("main");}}/>}

    {screen==="main"&&G&&!seasonOver&&(<div style={{maxWidth:860,margin:"0 auto",padding:"10px 12px 50px",animation:"fadeIn .2s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8,padding:"6px 0",borderBottom:`1px solid ${C.border}`}}>
        <div><div style={{fontFamily:"Orbitron",fontSize:13,fontWeight:800,color:team?.color}}>{team?.name}</div>
          <div style={{fontFamily:"Share Tech Mono",fontSize:8,color:C.dim}}>{G.season} • RD {G.ri+1}/{TRACKS.length} {TRACKS[G.ri]&&`• ${TRACKS[G.ri].flag} ${TRACKS[G.ri].name}`}</div></div>
        <div style={{fontFamily:"Share Tech Mono",fontSize:9,textAlign:"right",display:"flex",gap:10}}>
          <span style={{color:C.gold}}>${(G.budgetCap-G.spent).toFixed(0)}M</span>
          {G.fiaRisk>15&&<span style={{color:C.red}}>FIA:{G.fiaRisk}%</span>}
          {G.shadyDebt>0&&<span style={{color:C.purple}}>Dív:${G.shadyDebt}M</span>}
          {G.loans.length>0&&<span style={{color:C.blue}}>Emp:{G.loans.length}</span>}
        </div>
      </div>
      <div style={{display:"flex",gap:1,marginBottom:12,overflowX:"auto"}}>{TABS.map(t=>(<button key={t.key} onClick={()=>setG(p=>({...p,tab:t.key}))} style={{padding:"5px 10px",fontFamily:"Barlow Condensed",fontSize:10,fontWeight:600,textTransform:"uppercase",background:G.tab===t.key?`${team?.color||C.gold}15`:"transparent",color:G.tab===t.key?(team?.color||C.gold):C.muted,border:"none",borderBottom:G.tab===t.key?`2px solid ${team?.color||C.gold}`:"2px solid transparent",cursor:"pointer",whiteSpace:"nowrap"}}>{t.icon} {t.label}</button>))}</div>

      {G.tab==="office"&&<Office G={G} setG={setG}/>}
      {G.tab==="market"&&<DriverMarket G={G} setG={setG}/>}
      {G.tab==="factory"&&<Factory G={G} setG={setG}/>}
      {G.tab==="garage"&&<Garage G={G} setG={setG}/>}
      {G.tab==="pitwall"&&!strat&&<StrategySetup G={G} onStart={s=>{setStrat(s);}}/>}
      {G.tab==="pitwall"&&strat&&<PitWall G={G} setG={setG} strat={strat} onEnd={()=>{setStrat(null);setG(p=>({...p,tab:"office"}));}}/>}
      {G.tab==="standings"&&<Standings G={G}/>}
      {G.tab==="news"&&<News G={G}/>}
    </div>)}

    {screen==="main"&&G&&seasonOver&&(<div style={{maxWidth:600,margin:"0 auto",padding:"40px 12px",animation:"fadeIn .2s ease"}}>
      <SeasonEnd G={G} onNew={()=>{const ns=mkState(G.tid);ns.season=G.season+1;setG(ns);}}/>
    </div>)}
  </div>);
}
