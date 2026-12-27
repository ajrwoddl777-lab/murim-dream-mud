window.MURIM = window.MURIM || {};

MURIM.APP_VERSION = "v9.4";
MURIM.SAVE_KEY = "murim_dream_v9";
MURIM.LEGACY_SAVE_KEY = "murim_dream_v8";
MURIM.OPPOSITE_DIR = { 북:"남", 남:"북", 동:"서", 서:"동" };

MURIM.SECTS = {
  none:  { name:"무문파",   side:"none",  atkMult:1.0,  healMult:1.0 },
  ortho: { name:"화산정파", side:"ortho", atkMult:1.12, healMult:1.15 },
  evil:  { name:"무극사파", side:"evil",  atkMult:1.24, healMult:0.92 }
};

MURIM.REGIONS = {
  luoyang:{ name:"낙양성",   color:"#fbbf24", labelX:165,  labelY:360 },
  sichuan:{ name:"사천촉중", color:"#34d399", labelX:-165, labelY:144 },
  jianghu:{ name:"강호외곽", color:"#c084fc", labelX:165,  labelY:-232 },
  huashan:{ name:"화산파",   color:"#38bdf8", labelX:-412, labelY:-356 },
  abyss:  { name:"명경심연", color:"#f87171", labelX:225,  labelY:-1080 },
  dungeon:{ name:"수련비경", color:"#55ffff", labelX:495,  labelY:340 },
  shaolin:{ name:"소림사",   color:"#f59e0b", labelX:660,  labelY:-160 },
  northsea:{ name:"북해빙궁", color:"#67e8f9", labelX:660,  labelY:-888 },
  tomb:    { name:"지하 무덤", color:"#a855f7", labelX:330,  labelY:-520 }
};

// v9.0 레벨업 필요 경험치 (Lv.1=102 → Lv.10,000=약 6,370만)
MURIM.expToNextLevel = function (lv) {
  const n = Math.max(1, Math.floor(lv));
  if (n < 30)   return Math.round(80 + n * 22);
  if (n < 100)  return Math.round(740 + (n - 30) * 65);
  if (n < 300)  return Math.round(5300 + (n - 100) * 180);
  if (n < 700)  return Math.round(41300 + (n - 300) * 480);
  if (n < 1000) return Math.round(233300 + (n - 700) * 1100);
  if (n < 2000) return Math.round(563300 + (n - 1000) * 2200);
  if (n < 5000) return Math.round(2763300 + (n - 2000) * 4500);
  return Math.round(16263300 + (n - 5000) * 9500);
};

MURIM.REALMS = [
  { id:0, name:"삼류(三流)",     reqLv:1,     statMult:1.0,  maxHp:110,     maxMp:70,      atkBonus:8,      defBonus:3,      quest:null },
  { id:1, name:"이류(二流)",     reqLv:30,    statMult:1.6,  maxHp:450,     maxMp:300,     atkBonus:35,     defBonus:15,     quest:null },
  { id:2, name:"일류(一流)",     reqLv:100,   statMult:2.6,  maxHp:1800,    maxMp:1200,    atkBonus:140,    defBonus:60,     quest:null },
  { id:3, name:"절정(絕頂)",     reqLv:300,   statMult:4.2,  maxHp:8500,    maxMp:5500,    atkBonus:620,    defBonus:260,    quest:null },
  { id:4, name:"초절정",         reqLv:700,   statMult:6.8,  maxHp:32000,   maxMp:21000,   atkBonus:2400,   defBonus:950,    quest:null },
  { id:5, name:"화경(化境)",     reqLv:1000,  statMult:10.5, maxHp:110000,  maxMp:72000,   atkBonus:8500,   defBonus:3200,   quest:null },
  { id:6, name:"현경(玄境)",     reqLv:2000,  statMult:16.0, maxHp:380000,  maxMp:250000,  atkBonus:29000,  defBonus:11000,  quest:{ title:"검총의 기운 체득", killMob:"swordman", silverCost:3000 } },
  { id:7, name:"생사경(生死境)", reqLv:5000,  statMult:24.0, maxHp:1250000, maxMp:820000,  atkBonus:95000,  defBonus:36000,  quest:{ title:"독무림 심마 극복", killMob:"venom",    silverCost:12000 } },
  { id:8, name:"자연경(自然境)", reqLv:10000, statMult:36.0, maxHp:3800000, maxMp:2600000, atkBonus:280000, defBonus:110000, quest:{ title:"천겁의 경지 증명", killMob:"boss",     silverCost:50000 } }
];

// 19종 몬스터 (v8.7 정밀 조율) — T0→T8 단조 증가, T7 정예 보강, 상위 장비·비급 드랍률 완화
MURIM.MONSTERS = {
  alley_rat: {
    name:"시정 부랑아", tier:0, hp:45, atk:9, exp:18, silver:12, isBoss:false, aggressive:false, sound:"palm",
    ultName:"밀치기", ultChance:0.08,
    drops:[ { item:"금창약", chance:0.28 }, { item:"목검", chance:0.09 } ]
  },
  wild_dog: {
    name:"들개", tier:0, hp:68, atk:11, exp:24, silver:16, isBoss:false, aggressive:false, sound:"palm",
    ultName:"목덜미 물어뜯기", ultChance:0.10,
    drops:[ { item:"금창약", chance:0.24 }, { item:"모시머리띠", chance:0.07 } ]
  },
  bandit: {
    name:"떠돌이 왈패", tier:0, hp:95, atk:15, exp:32, silver:24, isBoss:false, aggressive:false, sound:"palm",
    ultName:"난타 몽둥이질", ultChance:0.12,
    drops:[
      { item:"금창약", chance:0.30 }, { item:"목검", chance:0.08 },
      { item:"무명도복", chance:0.06 }, { item:"삼재검법비급", chance:0.045 }, { item:"일지관수비급", chance:0.04 }, { item:"초상비비급", chance:0.04 }
    ]
  },
  brawler: {
    name:"주점 싸움꾼", tier:0, hp:125, atk:19, exp:40, silver:32, isBoss:false, aggressive:false, sound:"palm",
    ultName:"주먹 연타", ultChance:0.13,
    drops:[
      { item:"금창약", chance:0.28 }, { item:"무명도복", chance:0.07 },
      { item:"모시머리띠", chance:0.06 }, { item:"삼재검법비급", chance:0.04 }, { item:"초상비비급", chance:0.04 }
    ]
  },
  street_thug: {
    name:"뒷골목 무뢰배", tier:0, hp:158, atk:24, exp:48, silver:40, isBoss:false, aggressive:true, sound:"palm",
    ultName:"기습 발차기", ultChance:0.14,
    drops:[
      { item:"금창약", chance:0.28 }, { item:"청심단", chance:0.14 },
      { item:"철검", chance:0.04 }, { item:"일지관수비급", chance:0.04 }
    ]
  },
  forest_boar: {
    name:"야생 멧돼지", tier:1, hp:195, atk:29, exp:62, silver:48, isBoss:false, aggressive:false, sound:"palm",
    ultName:"어금니 돌진", ultChance:0.14,
    drops:[
      { item:"금창약", chance:0.26 }, { item:"청심단", chance:0.15 }, { item:"금강석아대", chance:0.04 }, { item:"초상비비급", chance:0.04 }
    ]
  },
  wolf: {
    name:"산늑대", tier:1, hp:250, atk:35, exp:78, silver:56, isBoss:false, aggressive:true, sound:"palm",
    ultName:"광포한 도약", ultChance:0.15,
    drops:[ { item:"청심단", chance:0.18 }, { item:"금강석아대", chance:0.045 }, { item:"금강불괴비급", chance:0.035 } ]
  },
  rogue: {
    name:"흑풍채 객잔자", tier:1, hp:315, atk:42, exp:95, silver:74, isBoss:false, aggressive:true, sound:"sword",
    ultName:"흑풍 발도참", ultChance:0.18,
    drops:[
      { item:"금창약", chance:0.26 }, { item:"청심단", chance:0.16 }, { item:"철검", chance:0.05 },
      { item:"경공신발", chance:0.04 }, { item:"화산매화검비급", chance:0.035 }, { item:"낙화유수비급", chance:0.035 }, { item:"답설무흔비급", chance:0.035 }
    ]
  },
  fort_scout: {
    name:"흑풍채 척후", tier:2, hp:390, atk:49, exp:120, silver:98, isBoss:false, aggressive:true, sound:"sword",
    ultName:"쾌검 견제", ultChance:0.19,
    drops:[
      { item:"청심단", chance:0.24 }, { item:"철검", chance:0.05 },
      { item:"경공신발", chance:0.045 }, { item:"낙화유수비급", chance:0.04 }, { item:"답설무흔비급", chance:0.035 }
    ]
  },
  venom_scout: {
    name:"촉중 약초도둑", tier:2, hp:470, atk:57, exp:145, silver:118, isBoss:false, aggressive:false, sound:"qi",
    ultName:"독가루 투척", ultChance:0.20,
    drops:[
      { item:"청심단", chance:0.26 }, { item:"호박노리개", chance:0.04 },
      { item:"철갑포", chance:0.04 }, { item:"탄지신공비급", chance:0.035 }
    ]
  },
  bandit_chief: {
    name:"흑풍채 두목급", tier:2, hp:555, atk:66, exp:170, silver:145, isBoss:false, aggressive:true, sound:"palm",
    ultName:"철퇴 내려찍기", ultChance:0.21,
    drops:[
      { item:"청심단", chance:0.24 }, { item:"백초환", chance:0.08 },
      { item:"철갑포", chance:0.045 }, { item:"천마장풍비급", chance:0.04 }, { item:"귀영보비급", chance:0.035 }
    ]
  },
  assassin: {
    name:"독침 자객", tier:3, hp:660, atk:96, exp:230, silver:168, isBoss:false, aggressive:true, sound:"sword",
    ultName:"암영 급소찌르기", ultChance:0.24,
    drops:[
      { item:"청심단", chance:0.22 }, { item:"호박노리개", chance:0.045 },
      { item:"천마장풍비급", chance:0.04 }, { item:"탄지신공비급", chance:0.035 }, { item:"귀영보비급", chance:0.04 }
    ]
  },
  venom: {
    name:"촉중 독사수", tier:3, hp:810, atk:80, exp:255, silver:180, isBoss:false, aggressive:true, sound:"qi",
    ultName:"만독 분사", ultChance:0.22,
    drops:[
      { item:"청심단", chance:0.26 }, { item:"백초환", chance:0.10 }, { item:"청동검", chance:0.045 },
      { item:"철갑포", chance:0.04 }, { item:"혈천공비급", chance:0.035 }, { item:"만천화우비급", chance:0.03 },
      { item:"음양속고구환단", chance:0.035 }
    ]
  },
  cliff_guard: {
    name:"종남 수호무사", tier:4, hp:1180, atk:126, exp:385, silver:270, isBoss:false, aggressive:true, sound:"sword",
    ultName:"파운검결", ultChance:0.23,
    drops:[
      { item:"백초환", chance:0.18 }, { item:"청동검", chance:0.045 },
      { item:"청홍갑", chance:0.035 }, { item:"달마삼검비급", chance:0.035 }
    ]
  },
  swordman: {
    name:"검총 수호령", tier:5, hp:1720, atk:168, exp:575, silver:380, isBoss:false, aggressive:false, sound:"sword",
    ultName:"검강 일섬", ultChance:0.24,
    drops:[
      { item:"백초환", chance:0.22 }, { item:"화산명검", chance:0.035 }, { item:"청홍갑", chance:0.035 },
      { item:"달마삼검비급", chance:0.04 }, { item:"운기조식비급", chance:0.04 }, { item:"답설무흔비급", chance:0.04 }
    ]
  },
  shade: {
    name:"심연 잔영", tier:6, hp:2120, atk:200, exp:760, silver:450, isBoss:false, aggressive:true, sound:"qi",
    ultName:"영혼 잠식파", ultChance:0.23,
    drops:[
      { item:"백초환", chance:0.20 }, { item:"혈마도", chance:0.03 }, { item:"태극옥패", chance:0.025 },
      { item:"흡성대법비급", chance:0.035 }, { item:"태극무극진기비급", chance:0.03 }, { item:"능파미보비급", chance:0.025 }
    ]
  },
  blood_monk: {
    name:"혈마승", tier:6, hp:2520, atk:228, exp:880, silver:520, isBoss:false, aggressive:true, sound:"palm",
    ultName:"혈마 대수인", ultChance:0.25,
    drops:[
      { item:"백초환", chance:0.24 }, { item:"음양속고구환단", chance:0.06 },
      { item:"혈마도", chance:0.03 }, { item:"천마검비급", chance:0.035 }, { item:"강룡십팔장비급", chance:0.03 }, { item:"능파미보비급", chance:0.03 }
    ]
  },
  abyss_general: {
    name:"심연 마장", tier:7, hp:3200, atk:275, exp:1180, silver:680, isBoss:false, aggressive:true, sound:"sword",
    ultName:"혈옥 파천참", ultChance:0.27,
    drops:[
      { item:"백초환", chance:0.28 }, { item:"음양속고구환단", chance:0.08 },
      { item:"현천보갑", chance:0.03 }, { item:"태극옥패", chance:0.03 },
      { item:"천마검비급", chance:0.04 }, { item:"독고구검비급", chance:0.035 }, { item:"능파미보비급", chance:0.035 }
    ]
  },
  boss: {
    name:"천겁 마존", tier:8, hp:8800, atk:420, exp:3800, silver:1800, isBoss:true, aggressive:true, sound:"palm",
    ultName:"천겁 멸세뢰", ultChance:0.32,
    drops:[
      { item:"천겁신검", chance:0.20 }, { item:"현천보갑", chance:0.18 },
      { item:"강룡십팔장비급", chance:0.22 }, { item:"독고구검비급", chance:0.20 }, { item:"능파미보비급", chance:0.18 },
      { item:"음양속고구환단", chance:0.45 }
    ]  },
  jiangshi_white: {
    name:"백강시", tier:2, hp:520, atk:60, exp:165, silver:135, isBoss:false, aggressive:false, sound:"palm",
    ultName:"한기 할퀴기", ultChance:0.16,
    drops:[
      { item:"청심단", chance:0.24 }, { item:"철검", chance:0.06 }, { item:"철갑포", chance:0.05 },
      { item:"낙화유수비급", chance:0.04 }, { item:"답설무흔비급", chance:0.04 }
    ]
  },
  jiangshi_human: {
    name:"인강시", tier:3, hp:780, atk:88, exp:250, silver:185, isBoss:false, aggressive:true, sound:"palm",
    ultName:"시독 강타", ultChance:0.19,
    drops:[
      { item:"청심단", chance:0.22 }, { item:"백초환", chance:0.10 }, { item:"청동검", chance:0.055 },
      { item:"호박노리개", chance:0.05 }, { item:"천마장풍비급", chance:0.045 }, { item:"귀영보비급", chance:0.04 }
    ]
  },
  jiangshi_bronze: {
    name:"동강시", tier:4, hp:1220, atk:130, exp:400, silver:285, isBoss:false, aggressive:true, sound:"palm",
    ultName:"동피 철권", ultChance:0.20,
    drops:[
      { item:"백초환", chance:0.18 }, { item:"청동검", chance:0.05 }, { item:"청홍갑", chance:0.045 },
      { item:"달마삼검비급", chance:0.04 }, { item:"혈천공비급", chance:0.04 }
    ]
  },
  jiangshi_iron: {
    name:"철강시", tier:5, hp:1780, atk:172, exp:590, silver:395, isBoss:false, aggressive:true, sound:"palm",
    ultName:"철갑 파쇄장", ultChance:0.22,
    drops:[
      { item:"백초환", chance:0.22 }, { item:"화산명검", chance:0.045 }, { item:"청홍갑", chance:0.045 },
      { item:"운기조식비급", chance:0.045 }, { item:"만천화우비급", chance:0.04 }
    ]
  },
  jiangshi_silver: {
    name:"은강시", tier:5, hp:1950, atk:185, exp:640, silver:430, isBoss:false, aggressive:true, sound:"sword",
    ultName:"은조 찢기", ultChance:0.23,
    drops:[
      { item:"백초환", chance:0.24 }, { item:"화산명검", chance:0.05 }, { item:"음양속고구환단", chance:0.05 },
      { item:"흡성대법비급", chance:0.04 }, { item:"답설무흔비급", chance:0.045 }
    ]
  },
  jiangshi_blood: {
    name:"혈강시", tier:6, hp:2480, atk:225, exp:870, silver:530, isBoss:false, aggressive:true, sound:"qi",
    ultName:"혈시 흡혈파", ultChance:0.24,
    drops:[
      { item:"백초환", chance:0.25 }, { item:"혈마도", chance:0.045 }, { item:"태극옥패", chance:0.035 },
      { item:"천마검비급", chance:0.04 }, { item:"태극무극진기비급", chance:0.035 }, { item:"능파미보비급", chance:0.035 }
    ]
  },
  jiangshi_gold: {
    name:"금강시", tier:7, hp:3350, atk:285, exp:1240, silver:720, isBoss:false, aggressive:true, sound:"palm",
    ultName:"금강 멸혼장", ultChance:0.26,
    drops:[
      { item:"음양속고구환단", chance:0.09 }, { item:"현천보갑", chance:0.04 }, { item:"태극옥패", chance:0.04 },
      { item:"강룡십팔장비급", chance:0.045 }, { item:"독고구검비급", chance:0.04 }, { item:"능파미보비급", chance:0.04 }
    ]
  },
  jiangshi_heaven: {
    name:"천강시", tier:8, hp:2200, atk:320, exp:1850, silver:1100, isBoss:false, aggressive:true, sound:"qi",
    ultName:"천시 뇌격파", ultChance:0.28,
    drops:[
      { item:"음양속고구환단", chance:0.14 }, { item:"천겁신검", chance:0.045 }, { item:"현천보갑", chance:0.045 },
      { item:"독고구검비급", chance:0.05 }, { item:"강룡십팔장비급", chance:0.05 }, { item:"능파미보비급", chance:0.05 }
    ]
  },
  jiangshi_king: {
    name:"고대 강시왕", tier:8, hp:9200, atk:440, exp:4200, silver:2200, isBoss:true, aggressive:true, sound:"palm",
    ultName:"황릉 멸세진", ultChance:0.32,
    drops:[
      { item:"천겁신검", chance:0.24 }, { item:"현천보갑", chance:0.22 }, { item:"태극옥패", chance:0.20 },
      { item:"독고구검비급", chance:0.24 }, { item:"강룡십팔장비급", chance:0.24 }, { item:"능파미보비급", chance:0.22 },
      { item:"음양속고구환단", chance:0.50 }
    ]
  }
};

// v9.0 티어별 스케일링 (초반 삼류는 체력 45~160 유지, 생사경~자연경은 수백만~수천만)
MURIM.TIER_SCALE = [
  { hp:1,     atk:1,    exp:1,     silver:1 },     // T0 삼류
  { hp:2.8,   atk:2.4,  exp:3.5,   silver:1.8 },   // T1 이류
  { hp:9,     atk:6.5,  exp:14,    silver:3.2 },   // T2 일류
  { hp:32,    atk:18,   exp:55,    silver:6 },     // T3 절정
  { hp:95,    atk:48,   exp:180,   silver:12 },    // T4 초절정
  { hp:260,   atk:125,  exp:550,   silver:22 },    // T5 화경
  { hp:750,   atk:340,  exp:1800,  silver:40 },    // T6 현경
  { hp:1650,  atk:780,  exp:5200,  silver:75 },    // T7 생사경
  { hp:4000,  atk:1650, exp:22000, silver:180 }    // T8 자연경 보스 (천겁 마존 HP 3,520만)
];

for (const m of Object.values(MURIM.MONSTERS)) {
  const sc = MURIM.TIER_SCALE[m.tier] || MURIM.TIER_SCALE[0];
  m.hp = Math.round(m.hp * sc.hp);
  m.atk = Math.round(m.atk * sc.atk);
  m.exp = Math.round(m.exp * sc.exp);
  m.silver = Math.round(m.silver * sc.silver);
}

// 7단계 계급 테이블 (졸개 → 행동대원 → 부조장 → 조장 → 총관 → 부두목 → 두목)
MURIM.MOB_RANKS = [
  { key:"r1", title:"졸개",     hpM:1.0,  atkM:1.0,  expM:1.0,  silM:1.0,  agg:false },
  { key:"r2", title:"행동대원", hpM:1.35, atkM:1.25, expM:1.4,  silM:1.3,  agg:false },
  { key:"r3", title:"부조장",   hpM:1.8,  atkM:1.55, expM:2.0,  silM:1.7,  agg:true  },
  { key:"r4", title:"조장",     hpM:2.5,  atkM:1.95, expM:2.9,  silM:2.3,  agg:true  },
  { key:"r5", title:"총관",     hpM:3.6,  atkM:2.5,  expM:4.2,  silM:3.2,  agg:true  },
  { key:"r6", title:"부두목",   hpM:5.2,  atkM:3.2,  expM:6.2,  silM:4.5,  agg:true  },
  { key:"r7", title:"두목",     hpM:7.8,  atkM:4.2,  expM:9.5,  silM:6.8,  agg:true  }
];

// 세력별 계급 몬스터 35종 동적 생성
MURIM.FACTION_BASES = [
  { prefix:"thug",   label:"저잣거리 건달", tier:0, baseHp:65,      baseAtk:12,     baseExp:28,      baseSil:18,    sound:"palm",  ult:"난타 몽둥이질", drops:[{item:"금창약",chance:0.28},{item:"삼재검법비급",chance:0.04},{item:"초상비비급",chance:0.035}] },
  { prefix:"bandit", label:"흑풍채 산적",   tier:2, baseHp:1800,    baseAtk:210,    baseExp:1100,    baseSil:240,   sound:"sword", ult:"흑풍 쾌검참",   drops:[{item:"청심단",chance:0.25},{item:"낙화유수비급",chance:0.04},{item:"철갑포",chance:0.04}] },
  { prefix:"sichuan",label:"독사단 무사",   tier:3, baseHp:14000,   baseAtk:950,    baseExp:9200,    baseSil:780,   sound:"qi",    ult:"만독 비침",     drops:[{item:"백초환",chance:0.15},{item:"만천화우비급",chance:0.035},{item:"혈천공비급",chance:0.035}] },
  { prefix:"cliff",  label:"종남 검객",     tier:5, baseHp:240000,  baseAtk:11500,  baseExp:180000,  baseSil:4200,  sound:"sword", ult:"파운 검강",     drops:[{item:"백초환",chance:0.25},{item:"달마삼검비급",chance:0.04},{item:"화산명검",chance:0.03}] },
  { prefix:"demon",  label:"마교 혈마",     tier:7, baseHp:1800000, baseAtk:115000, baseExp:3200000, baseSil:28000, sound:"palm",  ult:"천마 혈뢰장",   drops:[{item:"음양속고구환단",chance:0.10},{item:"천마검비급",chance:0.04},{item:"독고구검비급",chance:0.035},{item:"강룡십팔장비급",chance:0.035}] },
  { prefix:"shaolin",label:"소림 타락승",   tier:4, baseHp:52000,   baseAtk:3400,   baseExp:42000,   baseSil:1800,  sound:"palm",  ult:"나한 금강권",   drops:[{item:"백초환",chance:0.20},{item:"달마삼검비급",chance:0.04},{item:"금강불괴비급",chance:0.045},{item:"탄지신공비급",chance:0.04}] },
  { prefix:"ice",    label:"북해 빙궁무사", tier:7, baseHp:2400000, baseAtk:145000, baseExp:4500000, baseSil:36000, sound:"qi",    ult:"만년 빙하장",   drops:[{item:"음양속고구환단",chance:0.12},{item:"태극무극진기비급",chance:0.04},{item:"능파미보비급",chance:0.035},{item:"현천보갑",chance:0.03}] }
];

for (const fb of MURIM.FACTION_BASES) {
  for (const rk of MURIM.MOB_RANKS) {
    const id = `${fb.prefix}_${rk.key}`;
    MURIM.MONSTERS[id] = {
      name: `${fb.label} ${rk.title}`,
      tier: fb.tier,
      hp: Math.round(fb.baseHp * rk.hpM),
      atk: Math.round(fb.baseAtk * rk.atkM),
      exp: Math.round(fb.baseExp * rk.expM),
      silver: Math.round(fb.baseSil * rk.silM),
      isBoss: rk.key === "r7" && fb.tier >= 5,
      aggressive: rk.agg,
      sound: fb.sound,
      ultName: fb.ult,
      ultChance: rk.key === "r7" ? 0.28 : 0.16,
      drops: fb.drops
    };
  }
}

// 권역 기본 폴백 (각 방에 spawnRule이 있으면 spawnRule이 최우선!)
MURIM.REGION_SPAWN_RULES = {
  luoyang: { min:1, max:3,  pool:["alley_rat","wild_dog","bandit"] },
  jianghu: { min:2, max:4,  pool:["forest_boar","wolf","rogue"] },
  huashan: { min:3, max:6,  pool:["rogue","fort_scout","assassin","swordman"] },
  sichuan: { min:3, max:6,  pool:["venom_scout","venom","assassin"] },
  abyss:   { min:5, max:7,  pool:["shade","blood_monk","abyss_general"] },
  tomb:    { min:8, max:24, pool:["jiangshi_white","jiangshi_human","jiangshi_bronze"] }
};

// 45방 — 전 전투 구역 2~4단계 분할 (안전 거점 8방·만마혈전터 1방 유지)
// 방위 일치(북=y감소, 남=y증가, 동=x증가, 서=x감소) & 무중복 좌표(mx, my) & 인접 간격 <=165x88
MURIM.ROOMS = {
  // ── 낙양성 (8방, 삼류 초→말) ──
  ly_escort:   { region:"luoyang", name:"낙양 표국",      mx:0,    my:432,  safe:true,  escort:true, exits:{ 북:"ly_inn" }, spawns:[], desc:"표두가 은전을 맡아 표국보험을 관리한다. (명령: 입금 <금액>, 조회)" },
  ly_inn:      { region:"luoyang", name:"낙양 객잔",      mx:0,    my:360,  safe:true,  exits:{ 북:"ly_market", 남:"ly_escort" }, spawns:[], desc:"강호의 첫 기착지. 북쪽으로 낙양 저잣거리 1, 남쪽으로 낙양 표국이 이어진다." },
  ly_market:   { region:"luoyang", name:"낙양 저잣거리 1", mx:0,    my:288,  safe:false, exits:{ 남:"ly_inn", 동:"ly_dojo", 서:"ly_pawn", 북:"ly_market_2" }, spawns:["alley_rat","wild_dog"], spawnRule:{ min:1, max:2, pool:["alley_rat","alley_rat","wild_dog"] }, desc:"객잔 앞 첫 저잣거리. 시정 부랑아와 들개만 배회하는 입문 사냥터다. (삼류 초)" },
  ly_dojo:     { region:"luoyang", name:"청풍 무관",      mx:165,  my:288,  safe:true,  exits:{ 서:"ly_market", 동:"dg_exp_1" }, spawns:[], desc:"목검과 수련대가 정돈된 입문 도장이다. 동쪽으로 경험치 던전 [수련비경]이 열려 있다." },
  ly_pawn:     { region:"luoyang", name:"회춘당 전당포",  mx:-165, my:288,  safe:true,  shop:true, exits:{ 동:"ly_market", 서:"sc_entry" }, spawns:[], desc:"약재와 장비를 거래하는 상점. (명령: 목록, 구매 <품명>, 판매 <품명>, 중복정리)" },
  ly_market_2: { region:"luoyang", name:"낙양 저잣거리 2", mx:0,    my:216,  safe:false, exits:{ 남:"ly_market", 북:"ly_market_3" }, spawns:["thug_r1","thug_r2","bandit"], spawnRule:{ min:2, max:4, pool:["thug_r1","thug_r2","bandit"] }, desc:"상단 수레가 드나드는 번화가 안쪽. 저잣거리 건달 졸개·행동대원이 서성인다. (삼류 초중)" },
  ly_market_3: { region:"luoyang", name:"낙양 저잣거리 3", mx:0,    my:144,  safe:false, exits:{ 남:"ly_market_2", 북:"ly_market_4" }, spawns:["thug_r3","thug_r4","brawler"], spawnRule:{ min:2, max:4, pool:["thug_r3","thug_r4","brawler"] }, desc:"술집과 객사가 늘어선 거리. 건달 부조장·조장과 싸움꾼들이 시비를 건다. (삼류 중후)" },
  ly_market_4: { region:"luoyang", name:"낙양 저잣거리 4", mx:0,    my:72,   safe:false, exits:{ 남:"ly_market_3", 북:"jh_bamboo" }, spawns:["thug_r5","thug_r6","thug_r7","street_thug"], spawnRule:{ min:2, max:4, pool:["thug_r5","thug_r6","thug_r7","street_thug"] }, desc:"낙양 북문 앞 뒷골목. 건달 총관·부두목·두목이 영역을 지키고 있다. (삼류 말)" },

  // ── 강호외곽 (11방, 이류 초 → 절정 초) ──
  jh_bamboo:   { region:"jianghu", name:"창랑 대나무숲 1", mx:0,    my:-16,  safe:false, exits:{ 남:"ly_market_4", 서:"jh_ferry", 동:"jh_temple_1", 북:"jh_bamboo_2" }, spawns:["street_thug","forest_boar"], spawnRule:{ min:2, max:3, pool:["street_thug","forest_boar","forest_boar"] }, desc:"성문 밖 대나무숲 초입. 서쪽 황하 나루, 동쪽 백년 폐사찰 1로 갈라진다. (이류 초)" },
  jh_ferry:    { region:"jianghu", name:"황하 나루",      mx:-165, my:-16,  safe:true,  exits:{ 동:"jh_bamboo", 서:"hs_gate" }, spawns:[], desc:"나룻배가 오가는 강변 거점." },
  jh_temple_1: { region:"jianghu", name:"백년 폐사찰 1",  mx:165,  my:-16,  safe:false, exits:{ 서:"jh_bamboo", 동:"jh_temple_2" }, spawns:["forest_boar","wolf"], spawnRule:{ min:2, max:3, pool:["forest_boar","forest_boar","wolf"] }, desc:"무너진 사찰 바깥 마당. 들짐승들이 무리 지어 배회한다. (이류 초중)" },
  jh_temple_2: { region:"jianghu", name:"백년 폐사찰 2",  mx:330,  my:-16,  safe:false, exits:{ 서:"jh_temple_1", 북:"jh_temple", 동:"sl_gate" }, spawns:["wolf","rogue"], spawnRule:{ min:2, max:4, pool:["wolf","rogue","rogue"] }, desc:"이끼 낀 대웅전 안쪽. 흑풍채 잔당이 폐사찰을 은신처로 삼았다. (이류 중후)" },
  jh_temple:   { region:"jianghu", name:"백년 폐사찰 3",  mx:330,  my:-88,  safe:false, exits:{ 남:"jh_temple_2", 북:"tm_f1" }, spawns:["rogue","fort_scout"], spawnRule:{ min:3, max:4, pool:["rogue","fort_scout","fort_scout"] }, desc:"금간 불상 뒤 장군묘로 이어지는 심처다. 척후들이 석함을 지키고 있다. (일류 초)" },
  jh_bamboo_2: { region:"jianghu", name:"창랑 대나무숲 2", mx:0,    my:-88,  safe:false, exits:{ 남:"jh_bamboo", 북:"jh_bamboo_3" }, spawns:["forest_boar","wolf"], spawnRule:{ min:2, max:4, pool:["forest_boar","wolf","wolf"] }, desc:"안개가 끼기 시작한 대숲 중턱. 야생 짐승들이 모습을 드러낸다. (이류 중)" },
  jh_bamboo_3: { region:"jianghu", name:"창랑 대나무숲 3", mx:0,    my:-160, safe:false, exits:{ 남:"jh_bamboo_2", 북:"jh_bamboo_4" }, spawns:["wolf","rogue"], spawnRule:{ min:3, max:4, pool:["wolf","rogue","rogue"] }, desc:"대잎 스치는 소리가 검기처럼 울리는 깊은 숲. 흑풍채 패거리가 잠복해 있다. (이류 후)" },
  jh_bamboo_4: { region:"jianghu", name:"창랑 대나무숲 4", mx:0,    my:-232, safe:false, exits:{ 남:"jh_bamboo_3", 북:"jh_fort" }, spawns:["rogue","fort_scout"], spawnRule:{ min:3, max:5, pool:["rogue","fort_scout","fort_scout"] }, desc:"흑풍채 산채로 이어지는 마지막 숲길. 척후들이 길을 감시한다. (일류 초)" },
  jh_fort:     { region:"jianghu", name:"흑풍채 산채 1",  mx:0,    my:-304, safe:false, exits:{ 남:"jh_bamboo_4", 북:"jh_fort_2" }, spawns:["bandit_r1","bandit_r2","bandit_r3","fort_scout"], spawnRule:{ min:3, max:5, pool:["bandit_r1","bandit_r2","bandit_r3","fort_scout"] }, desc:"산적 소굴의 바깥 망루. 흑풍채 산적 졸개~부조장이 경계를 서고 있다. (일류 초중)" },
  jh_fort_2:   { region:"jianghu", name:"흑풍채 연무장 2", mx:0,    my:-376, safe:false, exits:{ 남:"jh_fort", 북:"jh_fort_3" }, spawns:["bandit_r4","bandit_r5","bandit_chief"], spawnRule:{ min:3, max:5, pool:["bandit_r4","bandit_r5","bandit_chief"] }, desc:"산적들이 칼을 맞추는 연무장. 산적 조장·총관이 지휘한다. (일류 중후)" },
  jh_fort_3:   { region:"jianghu", name:"흑풍채 내성 3",  mx:0,    my:-448, safe:false, exits:{ 남:"jh_fort_2", 북:"ab_cliff" }, spawns:["bandit_r6","bandit_r7","assassin"], spawnRule:{ min:3, max:5, pool:["bandit_r6","bandit_r7","assassin"] }, desc:"산채의 중심 안뜰. 산적 부두목·두목과 독침 자객이 도사린다. (일류 말~절정)" },

  // ── 화산파 (7방, 이류 → 화경) ──
  hs_gate:     { region:"huashan", name:"화산 산문",      mx:-330, my:-16,  safe:true,  exits:{ 동:"jh_ferry", 북:"hs_peak_1" }, spawns:[], desc:"운무가 감도는 정파의 문루다." },
  hs_peak_1:   { region:"huashan", name:"옥녀봉 1",       mx:-330, my:-88,  safe:false, exits:{ 남:"hs_gate", 북:"hs_peak" }, spawns:["wolf","rogue"], spawnRule:{ min:2, max:4, pool:["wolf","rogue","rogue"] }, desc:"가파른 돌계단이 이어지는 옥녀봉 초입 비탈길이다. (이류~일류)" },
  hs_peak:     { region:"huashan", name:"옥녀봉 2",       mx:-330, my:-160, safe:false, exits:{ 남:"hs_peak_1", 서:"hs_tomb_1", 북:"hs_hall" }, spawns:["rogue","fort_scout","assassin"], spawnRule:{ min:3, max:5, pool:["rogue","fort_scout","assassin"] }, desc:"바람이 칼날처럼 스치는 옥녀봉 정상. 서쪽으로 검총 석실 1, 북쪽으로 장문전이 이어진다. (일류~절정)" },
  hs_hall:     { region:"huashan", name:"화산 장문전",    mx:-330, my:-232, safe:true,  joinSect:"ortho", exits:{ 남:"hs_peak" }, spawns:[], desc:"정파 장문인의 전당. (명령: 문파 정파)" },
  hs_tomb_1:   { region:"huashan", name:"검총 석실 1",    mx:-495, my:-160, safe:false, exits:{ 동:"hs_peak", 북:"hs_tomb_2" }, spawns:["assassin","cliff_guard"], spawnRule:{ min:3, max:5, pool:["assassin","cliff_guard","cliff_guard"] }, desc:"부러진 고검들이 꽂힌 지하 석실 초입이다. (절정~초절정)" },
  hs_tomb_2:   { region:"huashan", name:"검총 석실 2",    mx:-495, my:-232, safe:false, exits:{ 남:"hs_tomb_1", 북:"hs_tomb" }, spawns:["cliff_guard","swordman"], spawnRule:{ min:4, max:5, pool:["cliff_guard","cliff_guard","swordman"] }, desc:"검기가 서늘하게 감도는 검림 회랑이다. (초절정~화경)" },
  hs_tomb:     { region:"huashan", name:"검총 석실 3",    mx:-495, my:-304, safe:false, exits:{ 남:"hs_tomb_2" }, spawns:["swordman"], spawnRule:{ min:4, max:6, pool:["swordman"] }, desc:"오래된 명검과 지하왕릉 석관이 봉인된 최심부다. (화경)" },

  // ── 사천촉중 (8방, 이류 → 초절정) ──
  sc_entry:    { region:"sichuan", name:"촉중 입구 1",    mx:-330, my:288,  safe:false, exits:{ 동:"ly_pawn", 북:"sc_entry_2" }, spawns:["forest_boar","rogue","venom_scout"], spawnRule:{ min:2, max:4, pool:["forest_boar","rogue","venom_scout"] }, desc:"회춘당 서쪽 협곡 초입. 습한 안개와 약초도둑이 섞여 있다. (이류~일류)" },
  sc_entry_2:  { region:"sichuan", name:"촉중 협곡 2",    mx:-330, my:216,  safe:false, exits:{ 남:"sc_entry", 북:"sc_woods_1" }, spawns:["venom_scout","assassin"], spawnRule:{ min:3, max:4, pool:["venom_scout","venom_scout","assassin"] }, desc:"독안개가 짙어지기 시작하는 좁은 협곡. 자객의 기습을 조심하자. (일류~절정)" },
  sc_woods_1:  { region:"sichuan", name:"촉중 독무림 1",  mx:-330, my:144,  safe:false, exits:{ 남:"sc_entry_2", 북:"sc_woods_2" }, spawns:["venom_scout","assassin"], spawnRule:{ min:3, max:4, pool:["venom_scout","assassin","assassin"] }, desc:"옅은 보랏빛 안개가 깔린 독무림 초입이다. (일류 후~절정 초)" },
  sc_woods_2:  { region:"sichuan", name:"촉중 독무림 2",  mx:-330, my:72,   safe:false, exits:{ 남:"sc_woods_1", 서:"sc_woods" }, spawns:["assassin","venom"], spawnRule:{ min:3, max:5, pool:["assassin","venom","venom"] }, desc:"기이한 독목이 우거진 숲 중턱. 촉중 독사수들이 매복해 있다. (절정 중)" },
  sc_woods:    { region:"sichuan", name:"촉중 독무림 3",  mx:-495, my:72,   safe:false, exits:{ 동:"sc_woods_2", 서:"sc_manor", 북:"sc_garden_1" }, spawns:["venom","assassin"], spawnRule:{ min:4, max:6, pool:["venom","venom","assassin"] }, desc:"보랏빛 수액이 뚝뚝 떨어지는 독무림 심처. 서쪽으로 당가 별채, 북쪽으로 비취 약초답 1이 열린다. (절정)" },
  sc_manor:    { region:"sichuan", name:"당가 별채",      mx:-660, my:72,   safe:true,  exits:{ 동:"sc_woods" }, spawns:[], desc:"암기와 해독서가 보관된 세가의 별채다." },
  sc_garden_1: { region:"sichuan", name:"비취 약초답 1",  mx:-495, my:0,    safe:false, exits:{ 남:"sc_woods", 북:"sc_garden" }, spawns:["venom","assassin"], spawnRule:{ min:4, max:5, pool:["venom","venom","assassin"] }, desc:"약초 향과 독기가 뒤섞인 계단식 약초밭 하단이다. (절정 후)" },
  sc_garden:   { region:"sichuan", name:"비취 약초답 2",  mx:-495, my:-72,  safe:false, exits:{ 남:"sc_garden_1" }, spawns:["venom","cliff_guard"], spawnRule:{ min:4, max:7, pool:["venom","venom","cliff_guard"] }, desc:"천년초 기운이 감도는 약초밭 최상단이다. (초절정)" },

  // ── 명경심연 (11방, 절정 말 → 자연경) ──
  ab_cliff:    { region:"abyss",   name:"종남 절벽 1",    mx:0,    my:-528, safe:false, exits:{ 남:"jh_fort_3", 북:"ab_cliff_2" }, spawns:["assassin","cliff_guard"], spawnRule:{ min:3, max:5, pool:["assassin","cliff_guard","cliff_guard"] }, desc:"구름 아래로 강호가 내려다보이는 경계 절벽 초입이다. (절정~초절정)" },
  ab_cliff_2:  { region:"abyss",   name:"종남 설선 2",    mx:0,    my:-600, safe:false, exits:{ 남:"ab_cliff", 북:"ab_cliff_3" }, spawns:["cliff_guard"], spawnRule:{ min:4, max:6, pool:["cliff_guard"] }, desc:"찬바람이 몰아치는 설선 중턱이다. 수호무사들이 겹겹이 막아선다. (초절정)" },
  ab_cliff_3:  { region:"abyss",   name:"종남 설봉 3",    mx:0,    my:-672, safe:false, exits:{ 남:"ab_cliff_2", 북:"ab_ice_1" }, spawns:["cliff_guard","swordman"], spawnRule:{ min:4, max:6, pool:["cliff_guard","swordman","swordman"] }, desc:"만년설이 덮인 높은 봉우리. 화경급 수호령이 길을 막는다. (화경)" },
  ab_ice_1:    { region:"abyss",   name:"만년 빙굴 1",    mx:0,    my:-744, safe:false, exits:{ 남:"ab_cliff_3", 북:"ab_ice_2" }, spawns:["swordman","shade"], spawnRule:{ min:4, max:5, pool:["swordman","shade","shade"] }, desc:"서늘한 한기가 엄습하는 얼음 동굴 입구다. (화경~현경)" },
  ab_ice_2:    { region:"abyss",   name:"만년 빙굴 2",    mx:0,    my:-816, safe:false, exits:{ 남:"ab_ice_1", 북:"ab_ice" }, spawns:["shade","blood_monk"], spawnRule:{ min:4, max:6, pool:["shade","shade","blood_monk"] }, desc:"푸른 얼음 기둥이 줄지은 한기 회랑이다. (현경)" },
  ab_ice:      { region:"abyss",   name:"만년 빙굴 3",    mx:0,    my:-888, safe:false, exits:{ 남:"ab_ice_2", 동:"ab_altar_1" }, spawns:["shade","blood_monk"], spawnRule:{ min:4, max:6, pool:["shade","blood_monk"] }, desc:"빙굴 최심부 빙정실. 빙굴은자가 좌선하고 있다. (현경)" },
  ab_altar_1:  { region:"abyss",   name:"무극단 제단 1",  mx:165,  my:-888, safe:false, exits:{ 서:"ab_ice", 동:"ab_altar" }, spawns:["shade","blood_monk"], spawnRule:{ min:4, max:6, pool:["shade","blood_monk","blood_monk"] }, desc:"붉은 횃불이 타오르는 제단 진입 회랑이다. (현경~생사경)" },
  ab_altar:    { region:"abyss",   name:"무극단 제단 2",  mx:330,  my:-888, safe:false, joinSect:"evil", exits:{ 서:"ab_altar_1", 북:"ab_trib_1", 동:"ns_entry" }, spawns:["blood_monk","abyss_general"], spawnRule:{ min:5, max:7, pool:["blood_monk","abyss_general","abyss_general"] }, desc:"사파의 중심 본전 제단. (명령: 문파 사파) (생사경)" },
  ab_trib_1:   { region:"abyss",   name:"천겁대 1",       mx:330,  my:-960, safe:false, exits:{ 남:"ab_altar", 북:"ab_trib" }, spawns:["blood_monk","abyss_general"], spawnRule:{ min:3, max:5, pool:["blood_monk","abyss_general"] }, desc:"검은 먹구름이 감도는 천겁대 진입 계단이다. (생사경 후)" },
  ab_trib:     { region:"abyss",   name:"천겁대 2",       mx:330,  my:-1032,safe:false, exits:{ 남:"ab_trib_1", 동:"ab_horde" }, spawns:["boss","blood_monk","abyss_general"], spawnRule:{ min:3, max:5, pool:["blood_monk","abyss_general"] }, desc:"천겁 마존이 도사리는 정상 결전지. 동쪽으로 만마혈전터가 열려 있다. (자연경 보스)" },
  ab_horde:    { region:"abyss",   name:"만마혈전터",     mx:495,  my:-1032,safe:false, horde:{ min:18, max:30 }, exits:{ 서:"ab_trib" }, spawns:["shade","blood_monk","abyss_general","demon_r4","demon_r5","demon_r6","demon_r7"], desc:"사방에서 마교 혈마 대군(15~20명)이 몰려드는 초광역 격전지! 20체 광역 무공의 진가를 시험하라." },

  // ── 수련비경 (경험치 던전 5단계: 빠른 리젠 5초, 다수 출현, 경험치 2.5~3배) ──
  dg_exp_1: { region:"dungeon", name:"수련비경 1층(입문)", mx:330, my:288, safe:false, expDungeon:true, expMult:2.5, respawnMs:5000, exits:{ 서:"ly_dojo", 동:"dg_exp_2" }, spawns:["thug_r1","thug_r2","thug_r3","thug_r4"], spawnRule:{ min:5, max:9, pool:["thug_r1","thug_r2","thug_r3","thug_r4"] }, desc:"[경험치 던전 · Lv.1~99] 저잣거리 건달 무리가 끝없이 몰려오는 초급 수련장. (경험치 2.5배 · 리젠 5초)" },
  dg_exp_2: { region:"dungeon", name:"수련비경 2층(중급)", mx:495, my:288, safe:false, expDungeon:true, expMult:2.5, respawnMs:5000, exits:{ 서:"dg_exp_1", 북:"dg_exp_3" }, spawns:["bandit_r1","bandit_r2","bandit_r3","bandit_r4","bandit_r5"], spawnRule:{ min:6, max:10, pool:["bandit_r1","bandit_r2","bandit_r3","bandit_r4","bandit_r5"] }, desc:"[경험치 던전 · Lv.100~699] 흑풍채 산적 계급별 정예가 출현하는 중급 수련장. (경험치 2.5배)" },
  dg_exp_3: { region:"dungeon", name:"수련비경 3층(상급)", mx:495, my:216, safe:false, expDungeon:true, expMult:2.5, respawnMs:5000, exits:{ 남:"dg_exp_2", 북:"dg_exp_4" }, spawns:["sichuan_r3","sichuan_r4","sichuan_r5","sichuan_r6","sichuan_r7"], spawnRule:{ min:6, max:12, pool:["sichuan_r3","sichuan_r4","sichuan_r5","sichuan_r6","sichuan_r7"] }, desc:"[경험치 던전 · Lv.700~1999] 촉중 독사단 총관~두목급이 밀집한 상급 수련장. (경험치 2.5배)" },
  dg_exp_4: { region:"dungeon", name:"수련비경 4층(극상)", mx:495, my:144, safe:false, expDungeon:true, expMult:2.5, respawnMs:5000, exits:{ 남:"dg_exp_3", 북:"dg_exp_5" }, spawns:["cliff_r3","cliff_r4","cliff_r5","cliff_r6","cliff_r7"], spawnRule:{ min:7, max:12, pool:["cliff_r3","cliff_r4","cliff_r5","cliff_r6","cliff_r7"] }, desc:"[경험치 던전 · Lv.2000~9999] 종남 검객 고수들이 포진한 현경~생사경 전용 수련장. (경험치 2.5배)" },
  dg_exp_5: { region:"dungeon", name:"수련비경 5층(천겁)", mx:495, my:72,  safe:false, expDungeon:true, expMult:3.0, respawnMs:5000, exits:{ 남:"dg_exp_4" }, spawns:["demon_r3","demon_r4","demon_r5","demon_r6","demon_r7"], spawnRule:{ min:8, max:15, pool:["demon_r3","demon_r4","demon_r5","demon_r6","demon_r7"] }, desc:"[경험치 던전 · Lv.10000+ 자연경] 체력 수백만~수천만 마교 혈마 대군이 쏟아지는 최상위 비경! (경험치 3배)" },
  // ── 소림사 권역 (9방, 절정~화경 · 정파 중급~고급) ──
  sl_gate:     { region:"shaolin", name:"숭산 소림산문",  mx:495,  my:-16,  safe:true,  exits:{ 서:"jh_temple_2", 북:"sl_step_1" }, spawns:[], desc:"천하 무림의 태산북두 소림사의 산문이다. 은은한 목탁 소리가 울린다. (안전)" },
  sl_step_1:   { region:"shaolin", name:"숭산 석계단 1",  mx:495,  my:-88,  safe:false, exits:{ 남:"sl_gate", 북:"sl_step_2" }, spawns:["shaolin_r1","shaolin_r2"], spawnRule:{ min:3, max:5, pool:["shaolin_r1","shaolin_r2"] }, desc:"소림사로 오르는 가파른 돌계단. 심마에 물든 타락승 졸개들이 길을 막는다. (절정~초절정)" },
  sl_step_2:   { region:"shaolin", name:"숭산 석계단 2",  mx:495,  my:-160, safe:false, exits:{ 남:"sl_step_1", 동:"sl_hall", 북:"sl_wood" }, spawns:["shaolin_r2","shaolin_r3"], spawnRule:{ min:3, max:5, pool:["shaolin_r2","shaolin_r3"] }, desc:"안개 낀 숭산 중턱. 동쪽으로 나한당, 북쪽으로 목인항이 이어진다. (초절정)" },
  sl_hall:     { region:"shaolin", name:"소림 나한당",    mx:660,  my:-160, safe:false, exits:{ 서:"sl_step_2", 북:"sl_lib" }, spawns:["shaolin_r3","shaolin_r4"], spawnRule:{ min:4, max:6, pool:["shaolin_r3","shaolin_r4"] }, desc:"십팔나한상이 늘어선 전당. 타락승 부조장·조장이 진법을 펼친다. (초절정 중)" },
  sl_wood:     { region:"shaolin", name:"소림 목인항",    mx:495,  my:-232, safe:false, exits:{ 남:"sl_step_2", 동:"sl_lib", 북:"sl_tower" }, spawns:["shaolin_r4","shaolin_r5"], spawnRule:{ min:4, max:6, pool:["shaolin_r4","shaolin_r5"] }, desc:"수십 구의 목인과 타락승 총관들이 사방에서 공격해 오는 시련의 회랑이다. (초절정 후)" },
  sl_lib:      { region:"shaolin", name:"소림 장경각",    mx:660,  my:-232, safe:false, exits:{ 남:"sl_hall", 서:"sl_wood", 북:"sl_dharma" }, spawns:["shaolin_r5","shaolin_r6"], spawnRule:{ min:4, max:6, pool:["shaolin_r5","shaolin_r6"] }, desc:"소림 칠십이절기가 보관된 장경각. 타락승 총관·부두목이 서고를 지킨다. (화경 초)" },
  sl_tower:    { region:"shaolin", name:"소림 탑림",      mx:495,  my:-304, safe:false, exits:{ 남:"sl_wood", 동:"sl_dharma" }, spawns:["shaolin_r5","shaolin_r6"], spawnRule:{ min:4, max:7, pool:["shaolin_r5","shaolin_r6"] }, desc:"역대 고승들의 사리탑이 숲을 이룬 곳. 묵직한 장풍이 사방에서 날아온다. (화경 중)" },
  sl_dharma:   { region:"shaolin", name:"소림 달마동",    mx:660,  my:-304, safe:false, exits:{ 남:"sl_lib", 서:"sl_tower", 북:"sl_peak" }, spawns:["shaolin_r6","shaolin_r7"], spawnRule:{ min:4, max:6, pool:["shaolin_r6","shaolin_r7"] }, desc:"달마대사가 면벽수련하던 석굴. 타락승 두목급 고수가 도사리고 있다. (화경 후)" },
  sl_peak:     { region:"shaolin", name:"숭산 천불봉",    mx:660,  my:-376, safe:false, exits:{ 남:"sl_dharma" }, spawns:["shaolin_r6","shaolin_r7","swordman"], spawnRule:{ min:5, max:8, pool:["shaolin_r6","shaolin_r7","swordman"] }, desc:"숭산 최고봉. 금빛 불기와 검기가 뒤엉킨 정파 최상급 수련지다. (화경 말~현경)" },

  // ── 북해빙궁 권역 (9방, 현경~자연경 · 초고급 설원) ──
  ns_entry:    { region:"northsea", name:"북해 빙원 초입", mx:495,  my:-888, safe:true,  exits:{ 서:"ab_altar", 동:"ns_plain" }, spawns:[], desc:"매서운 눈보라가 몰아치는 북해 빙원의 입구. 잠시 몸을 녹일 수 있는 쉼터다. (안전)" },
  ns_plain:    { region:"northsea", name:"만년 설원",      mx:660,  my:-888, safe:false, exits:{ 서:"ns_entry", 북:"ns_gorge" }, spawns:["ice_r1","ice_r2"], spawnRule:{ min:4, max:6, pool:["ice_r1","ice_r2"] }, desc:"끝없이 펼쳐진 백색 설원. 북해 빙궁무사 졸개·행동대원이 순찰 중이다. (현경~생사경)" },
  ns_gorge:    { region:"northsea", name:"빙하 협곡",      mx:660,  my:-816, safe:false, exits:{ 남:"ns_plain", 북:"ns_bridge" }, spawns:["ice_r2","ice_r3"], spawnRule:{ min:4, max:6, pool:["ice_r2","ice_r3"] }, desc:"거대한 얼음 절벽 사이의 좁은 길. 빙궁 부조장들이 한기를 뿜는다. (생사경 초)" },
  ns_bridge:   { region:"northsea", name:"서리 다리",      mx:660,  my:-744, safe:false, exits:{ 남:"ns_gorge", 동:"ns_gate" }, spawns:["ice_r3","ice_r4"], spawnRule:{ min:4, max:7, pool:["ice_r3","ice_r4"] }, desc:"천길 빙하 위를 잇는 얼음 다리. 빙궁 조장들이 길을 막아선다. (생사경 중)" },
  ns_gate:     { region:"northsea", name:"북해빙궁 정문",  mx:825,  my:-744, safe:false, exits:{ 서:"ns_bridge", 북:"ns_hall" }, spawns:["ice_r4","ice_r5"], spawnRule:{ min:5, max:7, pool:["ice_r4","ice_r5"] }, desc:"투명한 만년빙으로 세워진 빙궁 정문. 빙궁 총관들이 호위한다. (생사경 후)" },
  ns_hall:     { region:"northsea", name:"빙궁 수정대전",  mx:825,  my:-816, safe:false, exits:{ 남:"ns_gate", 북:"ns_vault" }, spawns:["ice_r5","ice_r6"], spawnRule:{ min:5, max:8, pool:["ice_r5","ice_r6"] }, desc:"수정처럼 빛나는 빙궁 본전. 빙궁 부두목급 강자들이 몰려든다. (생사경 말)" },
  ns_vault:    { region:"northsea", name:"만년 빙정고",    mx:825,  my:-888, safe:false, exits:{ 남:"ns_hall", 북:"ns_throne" }, spawns:["ice_r6","ice_r7"], spawnRule:{ min:5, max:8, pool:["ice_r6","ice_r7"] }, desc:"극음의 영기가 응축된 빙궁 보물고. 두목급 빙궁 무사가 지킨다. (자연경 초)" },
  ns_throne:   { region:"northsea", name:"빙궁주 옥좌",    mx:825,  my:-960, safe:false, exits:{ 남:"ns_vault", 북:"ns_summit" }, spawns:["ice_r6","ice_r7","abyss_general"], spawnRule:{ min:6, max:9, pool:["ice_r6","ice_r7","abyss_general"] }, desc:"북해빙궁의 중심 옥좌. 한기만으로도 뼈가 시린 최상위 격전지다. (자연경 중)" },
  ns_summit:   { region:"northsea", name:"북해 극빙절정",  mx:825,  my:-1032,safe:false, horde:{ min:16, max:28 }, exits:{ 남:"ns_throne" }, spawns:["ice_r5","ice_r6","ice_r7","demon_r6","demon_r7"], desc:"천하 최북단의 극빙 절정! 빙궁·마교 최정예 대군(16~28명)이 쏟아지는 자연경 최종 사냥터다." },

  // ── 지하 무덤 (고대 황릉 1~5층, 일류~자연경 · 강시 대군 최대 30체) ──
  tm_f1: { region:"tomb", name:"지하 무덤 1층", mx:330, my:-160, safe:false, exits:{ 남:"jh_temple", 북:"tm_f2" }, spawns:["jiangshi_white","jiangshi_human"], spawnRule:{ min:8, max:18, pool:["jiangshi_white","jiangshi_white","jiangshi_human"] }, desc:"백년 폐사찰 지하로 통하는 음산한 묘실 1층. 백강시와 인강시 무리가 관을 열고 일어선다. (일류~절정 · 8~18체)" },
  tm_f2: { region:"tomb", name:"지하 무덤 2층", mx:330, my:-232, safe:false, exits:{ 남:"tm_f1", 북:"tm_f3" }, spawns:["jiangshi_human","jiangshi_bronze"], spawnRule:{ min:10, max:22, pool:["jiangshi_human","jiangshi_bronze","jiangshi_bronze"] }, desc:"시독과 냉기가 자욱한 지하 2층 회랑. 인강시와 단단한 동강시들이 줄지어 몰려든다. (절정~초절정 · 10~22체)" },
  tm_f3: { region:"tomb", name:"지하 무덤 3층", mx:330, my:-304, safe:false, exits:{ 남:"tm_f2", 북:"tm_f4" }, spawns:["jiangshi_iron","jiangshi_silver"], spawnRule:{ min:12, max:26, pool:["jiangshi_iron","jiangshi_iron","jiangshi_silver"] }, desc:"고대 무장들의 석관이 늘어선 지하 3층. 철강시와 날렵한 은강시 대군이 사방을 에워싼다. (화경 · 12~26체)" },
  tm_f4: { region:"tomb", name:"지하 무덤 4층", mx:330, my:-376, safe:false, exits:{ 남:"tm_f3", 북:"tm_f5" }, spawns:["jiangshi_blood","jiangshi_gold"], spawnRule:{ min:15, max:30, pool:["jiangshi_blood","jiangshi_blood","jiangshi_gold"] }, desc:"붉은 부적이 찢겨 나간 지하 4층 제단실. 혈강시와 금강시가 최대 30체까지 쏟아진다. (현경~생사경 · 15~30체)" },
  tm_f5: { region:"tomb", name:"지하 무덤 5층(황릉)", mx:330, my:-448, safe:false, horde:{ min:18, max:30 }, exits:{ 남:"tm_f4" }, spawns:["jiangshi_king","jiangshi_heaven","jiangshi_gold"], desc:"고대 강시왕이 잠든 지하 5층 최심부 황릉! 천강시·금강시 대군(18~30체)과 강시왕이 도사리는 최상위 보물 던전이다. (자연경)" }
};

MURIM.QUICK_DESTS = [
  // 낙양성
  { id:"ly_inn",      region:"luoyang", label:"낙양 객잔 (안전)" },
  { id:"ly_escort",   region:"luoyang", label:"낙양 표국 (보험)" },
  { id:"ly_pawn",     region:"luoyang", label:"회춘당 전당포 (상점)" },
  { id:"ly_dojo",     region:"luoyang", label:"청풍 무관 (특사/관장)" },
  { id:"ly_market",   region:"luoyang", label:"낙양 저잣거리 1 (삼류 초)" },
  { id:"ly_market_2", region:"luoyang", label:"낙양 저잣거리 2 (삼류 중)" },
  { id:"ly_market_3", region:"luoyang", label:"낙양 저잣거리 3 (삼류 후)" },
  { id:"ly_market_4", region:"luoyang", label:"낙양 저잣거리 4 (삼류 말)" },
  // 강호외곽
  { id:"jh_ferry",    region:"jianghu", label:"황하 나루 (노사공)" },
  { id:"jh_bamboo",   region:"jianghu", label:"창랑 대나무숲 1 (이류 초)" },
  { id:"jh_bamboo_2", region:"jianghu", label:"창랑 대나무숲 2 (이류 중)" },
  { id:"jh_bamboo_3", region:"jianghu", label:"창랑 대나무숲 3 (이류 후)" },
  { id:"jh_bamboo_4", region:"jianghu", label:"창랑 대나무숲 4 (일류 초)" },
  { id:"jh_temple_1", region:"jianghu", label:"백년 폐사찰 1 (이류 초중)" },
  { id:"jh_temple",   region:"jianghu", label:"백년 폐사찰 3 (장군묘·일류)" },
  { id:"jh_fort",     region:"jianghu", label:"흑풍채 산채 1 (일류 초중)" },
  { id:"jh_fort_2",   region:"jianghu", label:"흑풍채 연무장 2 (일류 후)" },
  { id:"jh_fort_3",   region:"jianghu", label:"흑풍채 내성 3 (절정 초)" },
  // 화산파
  { id:"hs_gate",     region:"huashan", label:"화산 산문 (안전)" },
  { id:"hs_peak_1",   region:"huashan", label:"옥녀봉 1 (이류~일류)" },
  { id:"hs_peak",     region:"huashan", label:"옥녀봉 2 (탁본·절정)" },
  { id:"hs_hall",     region:"huashan", label:"화산 장문전 (정파)" },
  { id:"hs_tomb_1",   region:"huashan", label:"검총 석실 1 (초절정)" },
  { id:"hs_tomb",     region:"huashan", label:"검총 석실 3 (왕릉·화경)" },
  // 사천촉중
  { id:"sc_entry",    region:"sichuan", label:"촉중 입구 1 (이류~일류)" },
  { id:"sc_entry_2",  region:"sichuan", label:"촉중 협곡 2 (일류~절정)" },
  { id:"sc_woods_1",  region:"sichuan", label:"촉중 독무림 1 (절정 초)" },
  { id:"sc_woods",    region:"sichuan", label:"촉중 독무림 3 (양기화초)" },
  { id:"sc_manor",    region:"sichuan", label:"당가 별채 (당가장로)" },
  { id:"sc_garden",   region:"sichuan", label:"비취 약초답 2 (천년독초)" },
  // 명경심연
  { id:"ab_cliff",    region:"abyss",   label:"종남 절벽 1 (초절정)" },
  { id:"ab_cliff_3",  region:"abyss",   label:"종남 설봉 3 (화경)" },
  { id:"ab_ice_1",    region:"abyss",   label:"만년 빙굴 1 (화경~현경)" },
  { id:"ab_ice",      region:"abyss",   label:"만년 빙굴 3 (빙굴은자)" },
  { id:"ab_altar",    region:"abyss",   label:"무극단 제단 2 (사파)" },
  { id:"ab_trib",     region:"abyss",   label:"천겁대 2 (보스)" },
  { id:"ab_horde",    region:"abyss",   label:"만마혈전터 (15~20명)" },
  // 수련비경 (경험치 던전)
  { id:"dg_exp_1",    region:"dungeon", label:"수련비경 1층 (Lv.1~99 · ×2.5)" },
  { id:"dg_exp_2",    region:"dungeon", label:"수련비경 2층 (Lv.100~699 · ×2.5)" },
  { id:"dg_exp_3",    region:"dungeon", label:"수련비경 3층 (Lv.700~1999 · ×2.5)" },
  { id:"dg_exp_4",    region:"dungeon", label:"수련비경 4층 (Lv.2000~9999 · ×2.5)" },
  { id:"dg_exp_5",    region:"dungeon", label:"수련비경 5층 (자연경 · ×3.0)" },
  // 소림사
  { id:"sl_gate",     region:"shaolin", label:"숭산 소림산문 (안전)" },
  { id:"sl_hall",     region:"shaolin", label:"소림 나한당 (초절정)" },
  { id:"sl_lib",      region:"shaolin", label:"소림 장경각 (화경 초)" },
  { id:"sl_dharma",   region:"shaolin", label:"소림 달마동 (화경 후)" },
  { id:"sl_peak",     region:"shaolin", label:"숭산 천불봉 (화경 말)" },
  // 북해빙궁
  { id:"ns_entry",    region:"northsea", label:"북해 빙원 초입 (안전)" },
  { id:"ns_plain",    region:"northsea", label:"만년 설원 (현경~생사경)" },
  { id:"ns_hall",     region:"northsea", label:"빙궁 수정대전 (생사경 말)" },
  { id:"ns_throne",   region:"northsea", label:"빙궁주 옥좌 (자연경)" },
  { id:"ns_summit",   region:"northsea", label:"북해 극빙절정 (16~28명 대군)" },
  // 지하 무덤 (강시 1~5층)
  { id:"tm_f1",       region:"tomb",     label:"지하 무덤 1층 (백강시·인강시 · 일류~절정)" },
  { id:"tm_f2",       region:"tomb",     label:"지하 무덤 2층 (인강시·동강시 · 초절정)" },
  { id:"tm_f3",       region:"tomb",     label:"지하 무덤 3층 (철강시·은강시 · 화경)" },
  { id:"tm_f4",       region:"tomb",     label:"지하 무덤 4층 (혈강시·금강시 · 최대30체)" },
  { id:"tm_f5",       region:"tomb",     label:"지하 무덤 5층 (천강시·강시왕 · 자연경)" }
];

MURIM.GUIDE = {
  skills: [
    { name:"삼재검법", side:"공용", grade:"기본 1~4식", desc:"입문 검법. 4식 삼재귀원은 최대 10체 광역." },
    { name:"일지관수", side:"공용", grade:"비급 1~4식", desc:"검지에 기를 모아 급소를 꿰뚫는 빠른 지공." },
    { name:"금강불괴", side:"공용", grade:"호신 1~4식", desc:"단전과 피부를 금강처럼 굳혀 6초간 호신강기+회복." },
    { name:"화산매화검", side:"정파", grade:"상급 1~4식", desc:"매화 검영 연계. 10성 시 최대 12체 타격." },
    { name:"낙화유수", side:"정파", grade:"비급 1~4식", desc:"유연한 연환 검법. 높은 명중률과 부드러운 연계." },
    { name:"탄지신공", side:"정파", grade:"비급 1~4식", desc:"손가락 튕김으로 다수 적의 혈도를 타격(최대 10체)." },
    { name:"달마삼검", side:"정파", grade:"고급 1~4식", desc:"소림 절기. 10성 시 최대 15체 광역 검강." },
    { name:"천마장풍", side:"사파", grade:"상급 1~4식", desc:"묵중한 마기 장풍. 10성 시 최대 12체 타격." },
    { name:"혈천공", side:"사파", grade:"비급 1~4식", desc:"핏빛 구름으로 사방을 뒤덮는 광역(최대 15체)." },
    { name:"만천화우", side:"사파", grade:"비급·20체광역", desc:"사천당가 절기. 온 하늘의 암기로 최대 20명 동시 타격!" },
    { name:"천마검", side:"사파", grade:"특급·20체광역", desc:"무형 심검의 극치. 최대 20명 동시 타격!" },
    { name:"흡성대법", side:"사파", grade:"비급·흡수", desc:"적을 타격함과 동시에 기혈과 내공을 흡수합니다." },
    { name:"태극무극진기", side:"극의", grade:"특급·20체광역", desc:"음양 합일 진기. 10성 시 최대 20명 동시 타격!" },
    { name:"강룡십팔장", side:"전설", grade:"전설·20체광역", desc:"고금 제일의 장법. 최대 20명 동시 타격!" },
    { name:"독고구검", side:"전설", grade:"전설·20체광역", desc:"무초승유초의 극의. 최대 20명 동시 타격!" },
    { name:"운기조식", side:"공용", grade:"회복 1~4식", desc:"비전투 전용 회복. 교전 중 시전 불가." },
    { name:"초상비", side:"공용", grade:"입문 신법", desc:"기본 해금 신법. 회피 +8~17%, 도망·귀환·경계유예 상승 (교전 틱당 내공 4~5)." },
    { name:"답설무흔", side:"정파", grade:"중급 신법", desc:"정파 신법 비급. 회피 +12~22%, 경계유예 +1.5~2.1초 (교전 틱당 내공 6~7)." },
    { name:"귀영보", side:"사파", grade:"중급 신법", desc:"사파 신법 비급. 회피 +14~24%, 도망 +14~22% (교전 틱당 내공 6~7)." },
    { name:"능파미보", side:"전설", grade:"극의 신법", desc:"전설 신법 비급. 회피 +18~32%, 경계유예 +2.5초 (교전 틱당 내공 8~9)." }
  ],
  commands: [
    { name:"가부좌·운기 경지 돌파", usage:"돌파 | 중단 | 일어나", desc:"조건 충족 시 약 6초 5단계 가부좌·운기조식(착좌→소주천→경맥관통→환골탈태→완성)으로 경지가 상승합니다. 은량은 완료 시에만 차감됩니다." },
    { name:"길찾기 / 즉시 이동", usage:"이동 <장소> | 가 <장소> | 지도", desc:"45개 지역 어디든 최단 경로로 이동합니다. 좌측 [빠른이동] 드롭다운은 5대 권역별로 묶여 있습니다." },
    { name:"자동무공 / 자동사냥 / 자동물약", usage:"자동무공 <무공>, 자동사냥 [끔], 자동물약 <비율|끔>", desc:"자동사냥 시 현재 방에서 교전·운기조식·물약 복용·재출현 재진입을 자동 수행하며, 약품 소진+기혈 25% 이하 시 비상 귀환합니다." },
    { name:"신법(경공) 운용", usage:"신법 <이름> | 신법 끔", desc:"토글형 신법으로 회피(최대 65%)·도망·비상 귀환·경계유예가 상승하며, 회피/도망 시 숙련도가 오릅니다. 내공 30 이하에선 자동 휴지됩니다." },
    { name:"귀환", usage:"귀환", desc:"낙양 객잔으로 즉시 귀환합니다. (실시간교전 중엔 내공 20 소모, 75% 확률 비상 귀환)" },
    { name:"실시간 공방 / 차단 / 호신", usage:"공격, 시전 <무공>, 차단, 호신, 도망", desc:"경계 유예 중에는 싸우지 않고 이동·대화·뒤져가 가능합니다." },
    { name:"대화 / 전달 / 뒤져 / 임무", usage:"대화 [NPC], 전달 <NPC> <물품>, 뒤져, 임무", desc:"NPC와 대화해 기연을 받고, 요구 물품을 전하거나 숨겨진 장소를 뒤져 단서를 찾으세요." },
    { name:"장비 / 비급 / 중복정리 / 보험", usage:"입어/벗어, 연독, 판매 <품명> [수량|전체], 중복정리", desc:"10성 만렙 비급 연독과 동일 장비 재착용이 차단되며, 회춘당 [중복정리]로 여분 장비·만렙 비급을 일괄 판매합니다." }
  ],
  events: [
    { name:"v9.0 클래식 머드 · 1만 레벨 자연경 · 계급몹 · 수련비경", meta:"단군의 땅 스타일 · 운기 내기 수련 · 신공 배율", desc:"칠흑 터미널과 도트 고정폭 폰트(DungGeunMo)를 적용하고, Lv.1~10,000 레벨업 시스템·7단계 계급 몬스터(35종)·경험치 던전 5층(2.5~3배)·운기조식 영구 내기 상승·등급별 무공 계수를 전면 개편했습니다." },
    { name:"v8.9 가부좌·운기 돌파 & 45방 단계별 확장", meta:"권역별 빠른이동 · 주화입마 방지", desc:"경지 돌파 시 약 6초 5단계 가부좌·운기조식(상위 경지 심마/천뢰 분기)을 거쳐 능력치 변화와 새 착용 가능 장비를 안내합니다. 나머지 단일/2단계 전투 구역도 모두 2~3단계(총 45방)로 세분화했습니다." },
    { name:"v8.8 초반 무공 밸런스 · 자동사냥 · 신법(경공)", meta:"자동물약 · 동적 무공 바", desc:"새 게임은 삼재검법·운기조식·초상비로 시작하며, 매화/천마/진기는 비급·기연으로 해금합니다. 자동사냥(+자동물약 40%·위험 시 비상 귀환), 토글형 신법 4종, 해금 무공 동적 빠른 버튼을 지원합니다." },
    { name:"v8.7 중복 차단 · 경지 제한 · 밸런스 정밀 조율", meta:"T7 심연 마장 · 최소 관통", desc:"10성 만렙 비급 연독과 동일 장비 재착용을 차단하고, 장비 경지 제한(reqRealm)과 전당포 [중복정리] 일괄판매를 추가했습니다." },
    { name:"v8.6 경계 유예 & 리젠 재선공", meta:"흔들림 제거", desc:"선공몹 3.5초(+신법) 경계 유예, 2단계 이상 하위 적 위압, 리젠 자동 감시·재선공, 화면 흔들림 제거가 적용되어 있습니다." }
  ],
  maps: {
    강호전체도: `                                               [천겁대 2]──동──[만마혈전터(15~20명)]\n                                                  │\n                                               [천겁대 1]\n                                                  │\n                         [만년 빙굴 3]─[제단 1]─[무극단 제단 2]\n                              │\n                         [만년 빙굴 2]\n                              │\n                         [만년 빙굴 1]\n                              │\n                         [종남 설봉 3]\n                              │\n                         [종남 설선 2]\n                              │\n                         [종남 절벽 1]\n                              │\n                         [흑풍채 내성 3]\n                              │\n                         [흑풍채 연무장 2]\n                              │\n  [검총 석실 3]          [흑풍채 산채 1]\n       │                      │\n  [검총 석실 2]─[장문전] [창랑 대나무숲 4]\n       │           │          │\n  [검총 석실 1]─[옥녀봉 2] [창랑 대나무숲 3]\n                   │          │           [백년 폐사찰 3]\n                [옥녀봉 1] [창랑 대나무숲 2]      │\n                   │          │                   │\n  [비취 약초답 2][화산산문]─[황하나루]─[대숲 1]─[폐사찰 1]─[폐사찰 2]\n       │                      │\n  [비취 약초답 1]        [저잣거리 4]\n       │                      │\n[당가]─[독무림 3]─[독무림 2] [저잣거리 3]\n                   │          │\n                  [독무림 1] [저잣거리 2]\n                   │          │\n                  [협곡 2]    │\n                   │          │\n                  [입구 1]─[회춘당]─[저잣거리 1]─[청풍 무관]\n                              │\n                          [낙양 객잔]\n                              │\n                          [낙양 표국]`
  }
};
