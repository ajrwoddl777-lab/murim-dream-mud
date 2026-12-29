window.MURIM = window.MURIM || {};

MURIM.APP_VERSION = "v10.2";
MURIM.SCHEMA_VERSION = 10;
MURIM.SAVE_KEY = "murim_dream_v10";
MURIM.LEGACY_SAVE_KEY = "murim_dream_v9";
MURIM.LEGACY_SAVE_KEYS = ["murim_dream_v9", "murim_dream_v8"];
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
  tomb:    { name:"지하 무덤", color:"#a855f7", labelX:330,  labelY:-520 },
  tower:   { name:"무한의 탑", color:"#f472b6", labelX:165,  labelY:486 }
};

// v10.0 9단계 경지 톱니바퀴형(Sawtooth) 경험치 곡선 (Lv.1~10,000, 총 누적 약 95.2억)
MURIM.sawtoothMult = function (p) {
  const x = Math.max(0, Math.min(1, Number(p) || 0));
  if (x <= 0.25) return 0.35 + (x / 0.25) * 0.20;
  if (x <= 0.55) return 0.55 + ((x - 0.25) / 0.30) * 0.45;
  if (x <= 0.85) return 1.00 + ((x - 0.55) / 0.30) * 0.90;
  return 1.90 + ((x - 0.85) / 0.15) * 1.60;
};

MURIM.REALMS = [
  { id:0, name:"삼류(三流)",     reqLv:1,    maxLv:29,    tierBaseExp:150,     statMult:1.0,  maxHp:110,     maxMp:70,      atkBonus:8,      defBonus:3,      quest:null },
  { id:1, name:"이류(二流)",     reqLv:30,   maxLv:99,    tierBaseExp:1200,    statMult:1.6,  maxHp:450,     maxMp:300,     atkBonus:35,     defBonus:15,     quest:null },
  { id:2, name:"일류(一流)",     reqLv:100,  maxLv:200,   tierBaseExp:8000,    statMult:2.6,  maxHp:1800,    maxMp:1200,    atkBonus:140,    defBonus:60,     quest:null },
  { id:3, name:"절정(絕頂)",     reqLv:201,  maxLv:1000,  tierBaseExp:24000,   statMult:4.2,  maxHp:8500,    maxMp:5500,    atkBonus:620,    defBonus:260,    quest:{ title:"소주천 돌파 · 인강시 우두머리", killMob:"boss_ingangsi_chief", silverCost:500, weakClue:"clue_pawnshop_herb", locHint:"지하 무덤 1층" } },
  { id:4, name:"초절정",         reqLv:1001, maxLv:2500,  tierBaseExp:68000,   statMult:6.8,  maxHp:32000,   maxMp:21000,   atkBonus:2400,   defBonus:950,    quest:{ title:"대주천 돌파 · 혈부 천강시 & 심마전", killMob:"boss_cheongangsi", silverCost:2000, weakClue:"clue_tomb_stele", triggerInnerDemon:true, locHint:"지하 무덤 2층" } },
  { id:5, name:"화경(化境)",     reqLv:2501, maxLv:4500,  tierBaseExp:180000,  statMult:10.5, maxHp:110000,  maxMp:72000,   atkBonus:8500,   defBonus:3200,   quest:null },
  { id:6, name:"현경(玄境)",     reqLv:4501, maxLv:6500,  tierBaseExp:480000,  statMult:16.0, maxHp:380000,  maxMp:250000,  atkBonus:29000,  defBonus:11000,  quest:{ title:"봉인각 청운 대장로 돌파", killMob:"boss_hwagyeong_gatekeeper", silverCost:5000, weakClue:"clue_sect_seal", locHint:"봉인각 최심부" } },
  { id:7, name:"생사경(生死境)", reqLv:6501, maxLv:8500,  tierBaseExp:1200000, statMult:24.0, maxHp:1250000, maxMp:820000,  atkBonus:95000,  defBonus:36000,  quest:{ title:"독무림 심마 극복", killMob:"venom", silverCost:12000, locHint:"촉중 독무림 3" } },
  { id:8, name:"자연경(自然境)", reqLv:8501, maxLv:10000, tierBaseExp:2800000, statMult:36.0, maxHp:3800000, maxMp:2600000, atkBonus:280000, defBonus:110000, quest:{ title:"천겁 마존(1·2P) 정면 돌파", killMob:"boss", silverCost:50000, weakClue:"clue_demon_echo", locHint:"천겁대 2" } }
];

MURIM.expToNextLevel = function (lv) {
  const n = Math.max(1, Math.floor(lv));
  let idx = 0;
  for (let i = MURIM.REALMS.length - 1; i >= 0; i--) {
    if (n >= MURIM.REALMS[i].reqLv) { idx = i; break; }
  }
  const r = MURIM.REALMS[idx];
  const next = MURIM.REALMS[idx + 1];
  const span = Math.max(1, (next ? next.reqLv : 10000) - r.reqLv);
  const p = Math.max(0, Math.min(1, (n - r.reqLv) / span));
  return Math.max(20, Math.round(r.tierBaseExp * MURIM.sawtoothMult(p)));
};

MURIM.getRealmSubStage = function (lv, realmId) {
  const r = MURIM.REALMS[Math.max(0, Math.min(MURIM.REALMS.length - 1, realmId || 0))];
  const next = MURIM.REALMS[r.id + 1];
  const span = Math.max(1, (next ? next.reqLv : 10000) - r.reqLv);
  const p = Math.max(0, Math.min(1, ((lv || 1) - r.reqLv) / span));
  if (p < 0.25) return "초기";
  if (p < 0.55) return "중기";
  if (p < 0.85) return "후기";
  return "원만";
};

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
    name:"천겁 마존", tier:8, hp:13200, atk:546, exp:3800, silver:1800, isBoss:true, isStoryBoss:true, aggressive:true, sound:"palm",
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
    name:"고대 강시왕", tier:8, hp:13800, atk:572, exp:4200, silver:2200, isBoss:true, isStoryBoss:true, aggressive:true, sound:"palm",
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
  { hp:1,     atk:1,    exp:1.0,  silver:1 },     // T0 삼류
  { hp:2.8,   atk:2.4,  exp:3.5,  silver:1.8 },   // T1 이류
  { hp:9,     atk:6.5,  exp:14,   silver:3.2 },   // T2 일류
  { hp:32,    atk:18,   exp:42,   silver:6 },     // T3 절정
  { hp:95,    atk:48,   exp:110,  silver:12 },    // T4 초절정
  { hp:260,   atk:125,  exp:240,  silver:22 },    // T5 화경
  { hp:750,   atk:340,  exp:420,  silver:40 },    // T6 현경
  { hp:1650,  atk:780,  exp:700,  silver:75 },    // T7 생사경
  { hp:4000,  atk:1650, exp:1400, silver:180 }    // T8 자연경 보스 (천겁 마존 HP 3,520만)
];

for (const m of Object.values(MURIM.MONSTERS)) {
  const sc = MURIM.TIER_SCALE[m.tier] || MURIM.TIER_SCALE[0];
  m.hp = Math.round(m.hp * sc.hp);
  m.atk = Math.round(m.atk * sc.atk);
  m.exp = Math.round(m.exp * sc.exp);
  m.silver = Math.round(m.silver * sc.silver);
}

// 7단계 계급 능력치 배율 테이블 (r1 최하급 → r7 최상급, 실제 명칭은 각 세력별 titles에서 개별 정의)
MURIM.MOB_RANKS = [
  { key:"r1", title:"하급",   hpM:1.0,  atkM:1.0,  expM:1.0,  silM:1.0,  agg:false },
  { key:"r2", title:"중하급", hpM:1.35, atkM:1.25, expM:1.4,  silM:1.3,  agg:false },
  { key:"r3", title:"중급",   hpM:1.8,  atkM:1.55, expM:2.0,  silM:1.7,  agg:true  },
  { key:"r4", title:"중상급", hpM:2.5,  atkM:1.95, expM:2.9,  silM:2.3,  agg:true  },
  { key:"r5", title:"상급",   hpM:3.6,  atkM:2.5,  expM:4.2,  silM:3.2,  agg:true  },
  { key:"r6", title:"고수",   hpM:5.2,  atkM:3.2,  expM:6.2,  silM:4.5,  agg:true  },
  { key:"r7", title:"수장",   hpM:7.8,  atkM:4.2,  expM:9.5,  silM:6.8,  agg:true  }
];

// v10.1 세력별 고유 7단계 명칭 몬스터 49종 동적 생성 (기존 ID thug_r1 ~ ice_r7 100% 유지)
// - 정파·명문(종남파): 삼대제자 → 이대제자 → 일대제자 → 검각고수 → 호법 → 장로 → 장문인
// - 불문(소림사): 행자승 → 사미승 → 무승 → 나한승 → 계율승 → 장로승 → 수좌
// - 녹림 산채(흑풍채): 졸개 → 행동대원 → 부조장 → 조장 → 총관 → 부두목 → 채주
MURIM.FACTION_BASES = [
  {
    prefix:"thug", label:"저잣거리 건달", tier:0, baseHp:65, baseAtk:12, baseExp:28, baseSil:18,
    sound:"palm", ult:"난타 몽둥이질",
    titles:["저잣거리 풋내기","저잣거리 행동대원","저잣거리 싸움패","저잣거리 골목대장","저잣거리 행수","저잣거리 부두목","저잣거리 두목"],
    drops:[{item:"금창약",chance:0.28},{item:"삼재검법비급",chance:0.04},{item:"초상비비급",chance:0.035}]
  },
  {
    prefix:"bandit", label:"흑풍채 산적", tier:2, baseHp:1800, baseAtk:210, baseExp:1100, baseSil:240,
    sound:"sword", ult:"흑풍 쾌검참",
    titles:["흑풍채 졸개","흑풍채 행동대원","흑풍채 부조장","흑풍채 조장","흑풍채 총관","흑풍채 부두목","흑풍채 채주"],
    drops:[{item:"청심단",chance:0.25},{item:"낙화유수비급",chance:0.04},{item:"철갑포",chance:0.04}]
  },
  {
    prefix:"sichuan", label:"독사단", tier:3, baseHp:14000, baseAtk:950, baseExp:9200, baseSil:780,
    sound:"qi", ult:"만독 비침",
    titles:["독사단 외문문도","독사단 독수","독사단 살수","독사단 집사","독사단 당주","독사단 장로","독사단 단주"],
    drops:[{item:"백초환",chance:0.15},{item:"만천화우비급",chance:0.035},{item:"혈천공비급",chance:0.035}]
  },
  {
    prefix:"cliff", label:"종남파", tier:5, baseHp:240000, baseAtk:11500, baseExp:180000, baseSil:4200,
    sound:"sword", ult:"파운 검강",
    titles:["종남파 삼대제자","종남파 이대제자","종남파 일대제자","종남파 검각고수","종남파 호법","종남파 장로","종남파 장문인"],
    drops:[{item:"백초환",chance:0.25},{item:"달마삼검비급",chance:0.04},{item:"화산명검",chance:0.03}]
  },
  {
    prefix:"demon", label:"마교 혈마", tier:7, baseHp:1800000, baseAtk:115000, baseExp:850000, baseSil:28000,
    sound:"palm", ult:"천마 혈뢰장",
    titles:["마교 혈교도","마교 혈귀병","마교 혈마무사","마교 흑혈집사","마교 혈당주","마교 혈마호법","마교 혈마장로"],
    drops:[{item:"음양속고구환단",chance:0.10},{item:"천마검비급",chance:0.04},{item:"독고구검비급",chance:0.035},{item:"강룡십팔장비급",chance:0.035}]
  },
  {
    prefix:"shaolin", label:"소림 타락승", tier:4, baseHp:52000, baseAtk:3400, baseExp:42000, baseSil:1800,
    sound:"palm", ult:"나한 금강권",
    titles:["소림 타락 행자승","소림 타락 사미승","소림 타락 무승","소림 타락 나한승","소림 타락 계율승","소림 타락 장로승","소림 타락 수좌"],
    drops:[{item:"백초환",chance:0.20},{item:"달마삼검비급",chance:0.04},{item:"금강불괴비급",chance:0.045},{item:"탄지신공비급",chance:0.04}]
  },
  {
    prefix:"ice", label:"북해빙궁", tier:7, baseHp:2400000, baseAtk:145000, baseExp:1100000, baseSil:36000,
    sound:"qi", ult:"만년 빙하장",
    titles:["북해빙궁 외문무사","북해빙궁 한빙제자","북해빙궁 정예무사","북해빙궁 한설대주","북해빙궁 호법","북해빙궁 장로","북해빙궁 대장로"],
    drops:[{item:"음양속고구환단",chance:0.12},{item:"태극무극진기비급",chance:0.04},{item:"능파미보비급",chance:0.035},{item:"현천보갑",chance:0.03}]
  }
];

for (const fb of MURIM.FACTION_BASES) {
  MURIM.MOB_RANKS.forEach((rk, idx) => {
    const id = `${fb.prefix}_${rk.key}`;
    const mobName = (Array.isArray(fb.titles) && fb.titles[idx]) ? fb.titles[idx] : `${fb.label} ${rk.title}`;
    MURIM.MONSTERS[id] = {
      name: mobName,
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
  });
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
  ly_inn:      { region:"luoyang", name:"낙양 객잔",      mx:0,    my:360,  safe:true,  exits:{ 북:"ly_market", 남:"ly_escort", 동:"tw_entry" }, spawns:[], desc:"강호의 첫 기착지. 북쪽으로 낙양 저잣거리 1, 남쪽으로 낙양 표국, 동쪽으로 무한의 탑 입구가 이어진다." },
  ly_market:   { region:"luoyang", name:"낙양 저잣거리 1", mx:0,    my:288,  safe:false, exits:{ 남:"ly_inn", 동:"ly_dojo", 서:"ly_pawn", 북:"ly_market_2" }, spawns:["alley_rat","wild_dog"], spawnRule:{ min:1, max:2, pool:["alley_rat","alley_rat","wild_dog"] }, desc:"객잔 앞 첫 저잣거리. 시정 부랑아와 들개만 배회하는 입문 사냥터다. (삼류 초)" },
  ly_dojo:     { region:"luoyang", name:"청풍 무관",      mx:165,  my:288,  safe:true,  exits:{ 서:"ly_market", 동:"dg_exp_1", 남:"tw_entry" }, spawns:[], desc:"목검과 수련대가 정돈된 입문 도장이다. 동쪽으로 [수련비경], 남쪽으로 [무한의 탑 입구]가 열려 있다." },
  ly_pawn:     { region:"luoyang", name:"회춘당 전당포",  mx:-165, my:288,  safe:true,  shop:true, exits:{ 동:"ly_market", 서:"sc_entry" }, spawns:[], desc:"약재와 장비를 거래하는 상점. (명령: 목록, 구매 <품명>, 판매 <품명>, 중복정리)" },
  ly_market_2: { region:"luoyang", name:"낙양 저잣거리 2", mx:0,    my:216,  safe:false, exits:{ 남:"ly_market", 북:"ly_market_3" }, spawns:["thug_r1","thug_r2","bandit"], spawnRule:{ min:2, max:4, pool:["thug_r1","thug_r2","bandit"] }, desc:"상단 수레가 드나드는 번화가 안쪽. 저잣거리 풋내기·행동대원이 서성인다. (삼류 초중)" },
  ly_market_3: { region:"luoyang", name:"낙양 저잣거리 3", mx:0,    my:144,  safe:false, exits:{ 남:"ly_market_2", 북:"ly_market_4" }, spawns:["thug_r3","thug_r4","brawler"], spawnRule:{ min:2, max:4, pool:["thug_r3","thug_r4","brawler"] }, desc:"술집과 객사가 늘어선 거리. 저잣거리 싸움패·골목대장과 싸움꾼들이 시비를 건다. (삼류 중후)" },
  ly_market_4: { region:"luoyang", name:"낙양 저잣거리 4", mx:0,    my:72,   safe:false, exits:{ 남:"ly_market_3", 북:"jh_bamboo" }, spawns:["thug_r5","thug_r6","thug_r7","street_thug"], spawnRule:{ min:2, max:4, pool:["thug_r5","thug_r6","thug_r7","street_thug"] }, desc:"낙양 북문 앞 뒷골목. 저잣거리 행수·부두목·두목이 영역을 지키고 있다. (삼류 말)" },

  // ── 강호외곽 (11방, 이류 초 → 절정 초) ──
  jh_bamboo:   { region:"jianghu", name:"창랑 대나무숲 1", mx:0,    my:-16,  safe:false, exits:{ 남:"ly_market_4", 서:"jh_ferry", 동:"jh_temple_1", 북:"jh_bamboo_2" }, spawns:["street_thug","forest_boar"], spawnRule:{ min:2, max:3, pool:["street_thug","forest_boar","forest_boar"] }, desc:"성문 밖 대나무숲 초입. 서쪽 황하 나루, 동쪽 백년 폐사찰 1로 갈라진다. (이류 초)" },
  jh_ferry:    { region:"jianghu", name:"황하 나루",      mx:-165, my:-16,  safe:true,  exits:{ 동:"jh_bamboo", 서:"hs_gate" }, spawns:[], desc:"나룻배가 오가는 강변 거점." },
  jh_temple_1: { region:"jianghu", name:"백년 폐사찰 1",  mx:165,  my:-16,  safe:false, exits:{ 서:"jh_bamboo", 동:"jh_temple_2" }, spawns:["forest_boar","wolf"], spawnRule:{ min:2, max:3, pool:["forest_boar","forest_boar","wolf"] }, desc:"무너진 사찰 바깥 마당. 들짐승들이 무리 지어 배회한다. (이류 초중)" },
  jh_temple_2: { region:"jianghu", name:"백년 폐사찰 2",  mx:330,  my:-16,  safe:false, exits:{ 서:"jh_temple_1", 북:"jh_temple", 동:"sl_gate" }, spawns:["wolf","rogue"], spawnRule:{ min:2, max:4, pool:["wolf","rogue","rogue"] }, desc:"이끼 낀 대웅전 안쪽. 흑풍채 잔당이 폐사찰을 은신처로 삼았다. (이류 중후)" },
  jh_temple:   { region:"jianghu", name:"백년 폐사찰 3",  mx:330,  my:-88,  safe:false, exits:{ 남:"jh_temple_2", 북:"tm_f1" }, spawns:["rogue","fort_scout"], spawnRule:{ min:3, max:4, pool:["rogue","fort_scout","fort_scout"] }, desc:"금간 불상 뒤 장군묘로 이어지는 심처다. 척후들이 석함을 지키고 있다. (일류 초)" },
  jh_bamboo_2: { region:"jianghu", name:"창랑 대나무숲 2", mx:0,    my:-88,  safe:false, exits:{ 남:"jh_bamboo", 북:"jh_bamboo_3" }, spawns:["forest_boar","wolf"], spawnRule:{ min:2, max:4, pool:["forest_boar","wolf","wolf"] }, desc:"안개가 끼기 시작한 대숲 중턱. 야생 짐승들이 모습을 드러낸다. (이류 중)" },
  jh_bamboo_3: { region:"jianghu", name:"창랑 대나무숲 3", mx:0,    my:-160, safe:false, exits:{ 남:"jh_bamboo_2", 북:"jh_bamboo_4" }, spawns:["wolf","rogue"], spawnRule:{ min:3, max:4, pool:["wolf","rogue","rogue"] }, desc:"대잎 스치는 소리가 검기처럼 울리는 깊은 숲. 흑풍채 패거리가 잠복해 있다. (이류 후)" },
  jh_bamboo_4: { region:"jianghu", name:"창랑 대나무숲 4", mx:0,    my:-232, safe:false, exits:{ 남:"jh_bamboo_3", 북:"jh_fort" }, spawns:["rogue","fort_scout"], spawnRule:{ min:3, max:5, pool:["rogue","fort_scout","fort_scout"] }, desc:"흑풍채 산채로 이어지는 마지막 숲길. 척후들이 길을 감시한다. (일류 초)" },
  jh_fort:     { region:"jianghu", name:"흑풍채 산채 1",  mx:0,    my:-304, safe:false, exits:{ 남:"jh_bamboo_4", 북:"jh_fort_2" }, spawns:["bandit_r1","bandit_r2","bandit_r3","fort_scout"], spawnRule:{ min:3, max:5, pool:["bandit_r1","bandit_r2","bandit_r3","fort_scout"] }, desc:"산적 소굴의 바깥 망루. 흑풍채 졸개~부조장이 경계를 서고 있다. (일류 초중)" },
  jh_fort_2:   { region:"jianghu", name:"흑풍채 연무장 2", mx:0,    my:-376, safe:false, exits:{ 남:"jh_fort", 북:"jh_fort_3" }, spawns:["bandit_r4","bandit_r5","bandit_chief"], spawnRule:{ min:3, max:5, pool:["bandit_r4","bandit_r5","bandit_chief"] }, desc:"산적들이 칼을 맞추는 연무장. 흑풍채 조장·총관이 지휘한다. (일류 중후)" },
  jh_fort_3:   { region:"jianghu", name:"흑풍채 내성 3",  mx:0,    my:-448, safe:false, exits:{ 남:"jh_fort_2", 북:"ab_cliff" }, spawns:["bandit_r6","bandit_r7","assassin"], spawnRule:{ min:3, max:5, pool:["bandit_r6","bandit_r7","assassin"] }, desc:"산채의 중심 안뜰. 흑풍채 부두목·채주와 독침 자객이 도사린다. (일류 말~절정)" },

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
  ab_cliff_3:  { region:"abyss",   name:"종남 설봉 3",    mx:0,    my:-672, safe:false, exits:{ 남:"ab_cliff_2", 북:"ab_ice_1", 동:"ab_seal" }, spawns:["cliff_guard","swordman"], spawnRule:{ min:4, max:6, pool:["cliff_guard","swordman","swordman"] }, desc:"만년설이 덮인 높은 봉우리. 화경급 수호령이 길을 막는다. (화경)" },
  ab_seal:     { region:"abyss",   name:"봉인각 최심부",  mx:165,  my:-672, safe:false, exits:{ 서:"ab_cliff_3" }, spawns:["boss_hwagyeong_gatekeeper"], spawnRule:{ min:1, max:1, pool:["boss_hwagyeong_gatekeeper"] }, desc:"명문 정파가 수백 년간 숨겨 온 봉인각 최심부. 백발의 청운 대장로가 통로를 가로막는다. (화경→현경 돌파 보스)" },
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
  dg_exp_2: { region:"dungeon", name:"수련비경 2층(중급)", mx:495, my:288, safe:false, expDungeon:true, expMult:2.5, respawnMs:5000, exits:{ 서:"dg_exp_1", 북:"dg_exp_3" }, spawns:["bandit_r1","bandit_r2","bandit_r3","bandit_r4","bandit_r5"], spawnRule:{ min:6, max:10, pool:["bandit_r1","bandit_r2","bandit_r3","bandit_r4","bandit_r5"] }, desc:"[경험치 던전 · Lv.100~699] 흑풍채 졸개~총관이 출현하는 중급 수련장. (경험치 2.5배)" },
  dg_exp_3: { region:"dungeon", name:"수련비경 3층(상급)", mx:495, my:216, safe:false, expDungeon:true, expMult:2.5, respawnMs:5000, exits:{ 남:"dg_exp_2", 북:"dg_exp_4" }, spawns:["sichuan_r3","sichuan_r4","sichuan_r5","sichuan_r6","sichuan_r7"], spawnRule:{ min:6, max:12, pool:["sichuan_r3","sichuan_r4","sichuan_r5","sichuan_r6","sichuan_r7"] }, desc:"[경험치 던전 · Lv.700~1999] 독사단 살수·집사~당주·장로·단주가 밀집한 상급 수련장. (경험치 2.5배)" },
  dg_exp_4: { region:"dungeon", name:"수련비경 4층(극상)", mx:495, my:144, safe:false, expDungeon:true, expMult:2.5, respawnMs:5000, exits:{ 남:"dg_exp_3", 북:"dg_exp_5" }, spawns:["cliff_r3","cliff_r4","cliff_r5","cliff_r6","cliff_r7"], spawnRule:{ min:7, max:12, pool:["cliff_r3","cliff_r4","cliff_r5","cliff_r6","cliff_r7"] }, desc:"[경험치 던전 · Lv.2000~9999] 종남파 일대제자·검각고수~장로·장문인이 포진한 현경~생사경 전용 수련장. (경험치 2.5배)" },
  dg_exp_5: { region:"dungeon", name:"수련비경 5층(천겁)", mx:495, my:72,  safe:false, expDungeon:true, expMult:3.0, respawnMs:5000, exits:{ 남:"dg_exp_4" }, spawns:["demon_r3","demon_r4","demon_r5","demon_r6","demon_r7"], spawnRule:{ min:8, max:15, pool:["demon_r3","demon_r4","demon_r5","demon_r6","demon_r7"] }, desc:"[경험치 던전 · Lv.10000+ 자연경] 마교 혈마무사·흑혈집사~혈당주·혈마호법·혈마장로 대군이 쏟아지는 최상위 비경! (경험치 3배)" },
  // ── 소림사 권역 (9방, 절정~화경 · 정파 중급~고급) ──
  sl_gate:     { region:"shaolin", name:"숭산 소림산문",  mx:495,  my:-16,  safe:true,  exits:{ 서:"jh_temple_2", 북:"sl_step_1" }, spawns:[], desc:"천하 무림의 태산북두 소림사의 산문이다. 은은한 목탁 소리가 울린다. (안전)" },
  sl_step_1:   { region:"shaolin", name:"숭산 석계단 1",  mx:495,  my:-88,  safe:false, exits:{ 남:"sl_gate", 북:"sl_step_2" }, spawns:["shaolin_r1","shaolin_r2"], spawnRule:{ min:3, max:5, pool:["shaolin_r1","shaolin_r2"] }, desc:"소림사로 오르는 가파른 돌계단. 심마에 물든 타락 행자승·사미승들이 길을 막는다. (절정~초절정)" },
  sl_step_2:   { region:"shaolin", name:"숭산 석계단 2",  mx:495,  my:-160, safe:false, exits:{ 남:"sl_step_1", 동:"sl_hall", 북:"sl_wood" }, spawns:["shaolin_r2","shaolin_r3"], spawnRule:{ min:3, max:5, pool:["shaolin_r2","shaolin_r3"] }, desc:"안개 낀 숭산 중턱. 동쪽으로 나한당, 북쪽으로 목인항이 이어진다. (초절정)" },
  sl_hall:     { region:"shaolin", name:"소림 나한당",    mx:660,  my:-160, safe:false, exits:{ 서:"sl_step_2", 북:"sl_lib" }, spawns:["shaolin_r3","shaolin_r4"], spawnRule:{ min:4, max:6, pool:["shaolin_r3","shaolin_r4"] }, desc:"십팔나한상이 늘어선 전당. 타락 무승·나한승들이 진법을 펼친다. (초절정 중)" },
  sl_wood:     { region:"shaolin", name:"소림 목인항",    mx:495,  my:-232, safe:false, exits:{ 남:"sl_step_2", 동:"sl_lib", 북:"sl_tower" }, spawns:["shaolin_r4","shaolin_r5"], spawnRule:{ min:4, max:6, pool:["shaolin_r4","shaolin_r5"] }, desc:"수십 구의 목인과 타락 나한승·계율승들이 사방에서 공격해 오는 시련의 회랑이다. (초절정 후)" },
  sl_lib:      { region:"shaolin", name:"소림 장경각",    mx:660,  my:-232, safe:false, exits:{ 남:"sl_hall", 서:"sl_wood", 북:"sl_dharma" }, spawns:["shaolin_r5","shaolin_r6"], spawnRule:{ min:4, max:6, pool:["shaolin_r5","shaolin_r6"] }, desc:"소림 칠십이절기가 보관된 장경각. 타락 계율승·장로승들이 서고를 지킨다. (화경 초)" },
  sl_tower:    { region:"shaolin", name:"소림 탑림",      mx:495,  my:-304, safe:false, exits:{ 남:"sl_wood", 동:"sl_dharma" }, spawns:["shaolin_r5","shaolin_r6"], spawnRule:{ min:4, max:7, pool:["shaolin_r5","shaolin_r6"] }, desc:"역대 고승들의 사리탑이 숲을 이룬 곳. 묵직한 장풍이 사방에서 날아온다. (화경 중)" },
  sl_dharma:   { region:"shaolin", name:"소림 달마동",    mx:660,  my:-304, safe:false, exits:{ 남:"sl_lib", 서:"sl_tower", 북:"sl_peak" }, spawns:["shaolin_r6","shaolin_r7"], spawnRule:{ min:4, max:6, pool:["shaolin_r6","shaolin_r7"] }, desc:"달마대사가 면벽수련하던 석굴. 타락 장로승·수좌가 도사리고 있다. (화경 후)" },
  sl_peak:     { region:"shaolin", name:"숭산 천불봉",    mx:660,  my:-376, safe:false, exits:{ 남:"sl_dharma" }, spawns:["shaolin_r6","shaolin_r7","swordman"], spawnRule:{ min:5, max:8, pool:["shaolin_r6","shaolin_r7","swordman"] }, desc:"숭산 최고봉. 금빛 불기와 검기가 뒤엉킨 정파 최상급 수련지다. (화경 말~현경)" },

  // ── 북해빙궁 권역 (9방, 현경~자연경 · 초고급 설원) ──
  ns_entry:    { region:"northsea", name:"북해 빙원 초입", mx:495,  my:-888, safe:true,  exits:{ 서:"ab_altar", 동:"ns_plain" }, spawns:[], desc:"매서운 눈보라가 몰아치는 북해 빙원의 입구. 잠시 몸을 녹일 수 있는 쉼터다. (안전)" },
  ns_plain:    { region:"northsea", name:"만년 설원",      mx:660,  my:-888, safe:false, exits:{ 서:"ns_entry", 북:"ns_gorge" }, spawns:["ice_r1","ice_r2"], spawnRule:{ min:4, max:6, pool:["ice_r1","ice_r2"] }, desc:"끝없이 펼쳐진 백색 설원. 북해빙궁 외문무사·한빙제자가 순찰 중이다. (현경~생사경)" },
  ns_gorge:    { region:"northsea", name:"빙하 협곡",      mx:660,  my:-816, safe:false, exits:{ 남:"ns_plain", 북:"ns_bridge" }, spawns:["ice_r2","ice_r3"], spawnRule:{ min:4, max:6, pool:["ice_r2","ice_r3"] }, desc:"거대한 얼음 절벽 사이의 좁은 길. 북해빙궁 한빙제자·정예무사들이 한기를 뿜는다. (생사경 초)" },
  ns_bridge:   { region:"northsea", name:"서리 다리",      mx:660,  my:-744, safe:false, exits:{ 남:"ns_gorge", 동:"ns_gate" }, spawns:["ice_r3","ice_r4"], spawnRule:{ min:4, max:7, pool:["ice_r3","ice_r4"] }, desc:"천길 빙하 위를 잇는 얼음 다리. 북해빙궁 정예무사·한설대주들이 길을 막아선다. (생사경 중)" },
  ns_gate:     { region:"northsea", name:"북해빙궁 정문",  mx:825,  my:-744, safe:false, exits:{ 서:"ns_bridge", 북:"ns_hall" }, spawns:["ice_r4","ice_r5"], spawnRule:{ min:5, max:7, pool:["ice_r4","ice_r5"] }, desc:"투명한 만년빙으로 세워진 빙궁 정문. 북해빙궁 한설대주·호법들이 호위한다. (생사경 후)" },
  ns_hall:     { region:"northsea", name:"빙궁 수정대전",  mx:825,  my:-816, safe:false, exits:{ 남:"ns_gate", 북:"ns_vault" }, spawns:["ice_r5","ice_r6"], spawnRule:{ min:5, max:8, pool:["ice_r5","ice_r6"] }, desc:"수정처럼 빛나는 빙궁 본전. 북해빙궁 호법·장로들이 몰려든다. (생사경 말)" },
  ns_vault:    { region:"northsea", name:"만년 빙정고",    mx:825,  my:-888, safe:false, exits:{ 남:"ns_hall", 북:"ns_throne" }, spawns:["ice_r6","ice_r7"], spawnRule:{ min:5, max:8, pool:["ice_r6","ice_r7"] }, desc:"극음의 영기가 응축된 빙궁 보물고. 북해빙궁 장로·대장로가 지킨다. (자연경 초)" },
  ns_throne:   { region:"northsea", name:"빙궁주 옥좌",    mx:825,  my:-960, safe:false, exits:{ 남:"ns_vault", 북:"ns_summit" }, spawns:["ice_r6","ice_r7","abyss_general"], spawnRule:{ min:6, max:9, pool:["ice_r6","ice_r7","abyss_general"] }, desc:"북해빙궁의 중심 옥좌. 한기만으로도 뼈가 시린 최상위 격전지다. (자연경 중)" },
  ns_summit:   { region:"northsea", name:"북해 극빙절정",  mx:825,  my:-1032,safe:false, horde:{ min:16, max:28 }, exits:{ 남:"ns_throne" }, spawns:["ice_r5","ice_r6","ice_r7","demon_r6","demon_r7"], desc:"천하 최북단의 극빙 절정! 북해빙궁 호법~대장로·마교 혈마호법~장로 대군(16~28명)이 쏟아지는 자연경 최종 사냥터다." },

  // ── 지하 무덤 (고대 황릉 1~5층, 일류~자연경 · 강시 대군 최대 30체) ──
  tm_f1: { region:"tomb", name:"지하 무덤 1층", mx:330, my:-160, safe:false, exits:{ 남:"jh_temple", 북:"tm_f2" }, spawns:["boss_ingangsi_chief","jiangshi_white","jiangshi_human"], spawnRule:{ min:8, max:18, pool:["jiangshi_white","jiangshi_white","jiangshi_human"] }, desc:"백년 폐사찰 지하로 통하는 음산한 묘실 1층. 백강시와 인강시 무리가 관을 열고 일어선다. (일류~절정 · 8~18체)" },
  tm_f2: { region:"tomb", name:"지하 무덤 2층", mx:330, my:-232, safe:false, exits:{ 남:"tm_f1", 북:"tm_f3" }, spawns:["boss_cheongangsi","jiangshi_human","jiangshi_bronze"], spawnRule:{ min:10, max:22, pool:["jiangshi_human","jiangshi_bronze","jiangshi_bronze"] }, desc:"시독과 냉기가 자욱한 지하 2층 회랑. 인강시와 단단한 동강시들이 줄지어 몰려든다. (절정~초절정 · 10~22체)" },
  tm_f3: { region:"tomb", name:"지하 무덤 3층", mx:330, my:-304, safe:false, exits:{ 남:"tm_f2", 북:"tm_f4" }, spawns:["jiangshi_iron","jiangshi_silver"], spawnRule:{ min:12, max:26, pool:["jiangshi_iron","jiangshi_iron","jiangshi_silver"] }, desc:"고대 무장들의 석관이 늘어선 지하 3층. 철강시와 날렵한 은강시 대군이 사방을 에워싼다. (화경 · 12~26체)" },
  tm_f4: { region:"tomb", name:"지하 무덤 4층", mx:330, my:-376, safe:false, exits:{ 남:"tm_f3", 북:"tm_f5" }, spawns:["jiangshi_blood","jiangshi_gold"], spawnRule:{ min:15, max:30, pool:["jiangshi_blood","jiangshi_blood","jiangshi_gold"] }, desc:"붉은 부적이 찢겨 나간 지하 4층 제단실. 혈강시와 금강시가 최대 30체까지 쏟아진다. (현경~생사경 · 15~30체)" },
  tm_f5: { region:"tomb", name:"지하 무덤 5층(황릉)", mx:330, my:-448, safe:false, horde:{ min:18, max:30 }, exits:{ 남:"tm_f4" }, spawns:["jiangshi_king","jiangshi_heaven","jiangshi_gold"], desc:"고대 강시왕이 잠든 지하 5층 최심부 황릉! 천강시·금강시 대군(18~30체)과 강시왕이 도사리는 최상위 보물 던전이다. (자연경)" },

  // ── 무한의 탑 (실제 2노드 · 가상 1~100층 · 90층+ 고속 리젠 · 100층 0.6초 무한증원) ──
  tw_entry: { region:"tower", name:"무한의 탑 입구", mx:165, my:360, safe:true,  isTowerEntry:true, exits:{ 서:"ly_inn", 북:"ly_dojo", 남:"tw_arena" }, spawns:[], desc:"하늘 끝까지 솟아오른 백 층의 시련탑 앞마당. 1~100층에 도전하며 해금한 층으로 자유롭게 점프할 수 있다. (명령: 탑 <층수>)" },
  tw_arena: { region:"tower", name:"무한의 탑",      mx:165, my:432, safe:false, isTower:true,      exits:{ 북:"tw_entry" }, spawns:[], desc:"수많은 강호 고수의 잔영이 끝없이 솟아나는 시련의 탑. 90층 이상은 고속 리젠, 100층은 0.6초마다 최대 30체 무한 생성!" }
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
  { id:"ab_seal",     region:"abyss",   label:"봉인각 최심부 (청운 대장로 · 현경 돌파)" },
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
  { id:"tm_f1",       region:"tomb",     label:"지하 무덤 1층 (인강시 우두머리 · 절정 돌파)" },
  { id:"tm_f2",       region:"tomb",     label:"지하 무덤 2층 (혈부 천강시·봉인비 · 초절정 돌파)" },
  { id:"tm_f3",       region:"tomb",     label:"지하 무덤 3층 (철강시·은강시 · 화경)" },
  { id:"tm_f4",       region:"tomb",     label:"지하 무덤 4층 (혈강시·금강시 · 최대30체)" },
  { id:"tm_f5",       region:"tomb",     label:"지하 무덤 5층 (천강시·강시왕 · 자연경)" },
  // 무한의 탑
  { id:"tw_entry",    region:"tower",    label:"무한의 탑 입구 (1~100층 안내 · 안전)" },
  { id:"tw_arena",    region:"tower",    label:"무한의 탑 도전 (해금 층 · 100층 무한)" }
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
    강호전체도: `                                               [천겁대 2]──동──[만마혈전터(15~20명)]\n                                                  │\n                                               [천겁대 1]\n                                                  │\n                         [만년 빙굴 3]─[제단 1]─[무극단 제단 2]\n                              │\n                         [만년 빙굴 2]\n                              │\n                         [만년 빙굴 1]\n                              │\n                         [종남 설봉 3]\n                              │\n                         [종남 설선 2]\n                              │\n                         [종남 절벽 1]\n                              │\n                         [흑풍채 내성 3]\n                              │\n                         [흑풍채 연무장 2]\n                              │\n  [검총 석실 3]          [흑풍채 산채 1]\n       │                      │\n  [검총 석실 2]─[장문전] [창랑 대나무숲 4]\n       │           │          │\n  [검총 석실 1]─[옥녀봉 2] [창랑 대나무숲 3]\n                   │          │           [백년 폐사찰 3]\n                [옥녀봉 1] [창랑 대나무숲 2]      │\n                   │          │                   │\n  [비취 약초답 2][화산산문]─[황하나루]─[대숲 1]─[폐사찰 1]─[폐사찰 2]\n       │                      │\n  [비취 약초답 1]        [저잣거리 4]\n       │                      │\n[당가]─[독무림 3]─[독무림 2] [저잣거리 3]\n                   │          │\n                  [독무림 1] [저잣거리 2]\n                   │          │\n                  [협곡 2]    │\n                   │          │\n                  [입구 1]─[회춘당]─[저잣거리 1]─[청풍 무관]\n                              │\n                          [낙양 객잔]──동──[무한의 탑 입구]\n                              │                    │\n                          [낙양 표국]          [무한의 탑 1~100층]`
  }
};


// ============================================================================
// v10.0 월드 확장 패치: 전조(Telegraph) 보스 5종 · 6플래그 단서 · 엔딩 4분기 · 환경/탁기 · 8슬롯 드랍 연동
// ============================================================================
(function () {
  // 1) 신규 스토리 보스 5종 (_v10Direct: TIER_SCALE·applyV93MonsterBalance 이중 곱셈 방지)
  //    (엔진 기본 데미지 공식 기준 절정/초절정/화경 체급에 정확히 맞춤)
  Object.assign(MURIM.MONSTERS, {
    boss_ingangsi_chief: {
      name:"인강시 우두머리", tier:2, hp:51000, atk:2060, exp:24000, silver:1800,
      isBoss:true, isStoryBoss:true, _v10Direct:true, _v93Scaled:true, aggressive:true, sound:"palm",
      ultName:"관 뚜껑 쇄도", ultChance:0.0, taintPerTurn:4, weakClue:"clue_pawnshop_herb",
      drops:[
        { item:"청심환(하)", chance:1.0 },
        { item:"청동쇠말뚝", chance:0.30 },
        { item:"낡은삼베호부", chance:0.32 },
        { item:"노끈봉인요대", chance:0.22 },
        { item:"백골야행관", chance:0.10 }
      ],
      telegraphs:[
        { id:"coffin_rush", name:"관 뚜껑 쇄도", everyTurns:3, text:"썩은 손톱이 바닥을 긁더니, 몸을 낮춰 붉은 눈빛으로 도약한다!",
          dmgMult:2.8, taintGain:0, breakReq:35, canBreak:true, weakNote:"무릎 아래 관절이 굳어 있어 신법으로 흘리기 쉽다." },
        { id:"rot_mist", name:"부패의 독무", hpTriggers:[0.65, 0.30], text:"목구멍 깊은 곳에서 푸른 약재 냄새가 섞인 검은 김이 새어 나온다!",
          dmgMult:1.7, taintGain:18, weakTaintGain:9, canBreak:false, weakNote:"[단서 반응: 약재 장부] 쓴 약내가 퍼지는 순간 바람을 비껴가라!" },
        { id:"talisman_curse", name:"부적 흉살", belowHp:0.45, everyTurns:4, text:"이마에 붙은 찢긴 노란 부적이 붉게 타오르며 공기를 짓누른다!",
          dmgMult:3.2, taintGain:6, healBlockTurns:2, breakReq:50, canBreak:true, defDrop:0.15, weakNote:"부적 귀퉁이가 들떠 있다!" }
      ]
    },
    boss_cheongangsi: {
      name:"혈부 천강시", tier:3, hp:390000, atk:8120, exp:160000, silver:9500,
      isBoss:true, isStoryBoss:true, _v10Direct:true, _v93Scaled:true, aggressive:true, sound:"qi",
      ultName:"붉은 살기", ultChance:0.0, taintPerTurn:6, weakClue:"clue_tomb_stele", auxClue:"clue_tomb_talisman",
      shieldTriggers:[0.70, 0.35], shieldRatio:0.12,
      drops:[
        { item:"청심환(상)", chance:1.0 },
        { item:"천강철골단", chance:0.40 },
        { item:"파부장검", chance:0.22 },
        { item:"한철음양호심경", chance:0.24 },
        { item:"혈옥진기패", chance:0.10 }
      ],
      telegraphs:[
        { id:"red_aura", name:"붉은 살기", everyTurns:3, text:"찢긴 정파 부적을 치켜들며 붉은 발톱을 모은다!",
          dmgMult:3.0, taintGain:4, breakReq:85, canBreak:true, shieldCutRatio:0.45, weakNote:"[단서 반응: 봉인비 해독] 부적 이음새가 오른쪽 옆구리에서 떨린다!" },
        { id:"dark_talisman", name:"검은 부적", hpTriggers:[0.70], everyTurns:5, text:"청동빛 가슴팍에서 수십 장의 부적이 솟아나 검은 잿가루를 흩뿌린다!",
          dmgMult:1.8, taintGain:25, healBlockTurns:2, canBreak:false, weakNote:"부적이 흩날리는 중앙 대신 외곽으로 비껴가라!" },
        { id:"break_array", name:"파쇄진", belowHp:0.40, everyTurns:4, text:"발밑 음기가 소용돌이치며 역류한 정파 진기를 사방으로 뿜어낸다!",
          dmgMult:2.6, taintGain:8, gaugeLoss:45, breakReq:110, canBreak:true, stunOnBreak:true, weakNote:"발밑의 음기가 교차하는 맥을 강공으로 쳐라!" }
      ]
    },
    boss_inner_demon_evil: {
      name:"혈영 심마", tier:4, hp:510000, atk:4030, exp:320000, silver:16000,
      isBoss:true, isStoryBoss:true, isInnerDemon:true, _v10Direct:true, _v93Scaled:true, aggressive:true, sound:"qi",
      ultName:"혈독 폭주", ultChance:0.0, taintPerTurn:8, weakClue:"clue_sect_seal", drops:[],
      telegraphs:[
        { id:"dantian_strike", name:"단전 역습", everyTurns:4, text:"상대가 숨을 깊이 들이마셔 거꾸로 흐르는 진기를 심맥에 모은다!",
          dmgMult:2.6, gaugeLoss:30, breakReq:95, canBreak:true, weakNote:"숨을 멈추는 순간이 바로 빈틈이다." },
        { id:"blood_rage", name:"혈독 폭주", hpTriggers:[0.70, 0.30], text:"당신의 입가를 닮은 그림자가 붉은 핏물을 토하며 광기를 폭발시킨다!",
          dmgMult:3.0, taintGain:22, breakReq:90, canBreak:true, selfDmgOnBreak:18000, weakNote:"광기가 솟는 심장을 강공으로 찔러라!" },
        { id:"taint_burn", name:"내상 전염", belowHp:0.50, everyTurns:3, text:"저잣거리 노인의 웃음소리가 귓전에 울리며 피부 밑 검은 핏줄이 끓는다!",
          dmgMult:1.8, taintScaleDmg:180, cleanseOnDodge:15, canBreak:false, weakNote:"신법으로 흘려내면 탁기가 15만큼 소각된다!" }
      ]
    },
    boss_inner_demon_ortho: {
      name:"백의 집행자", tier:4, hp:570000, atk:3510, exp:320000, silver:16000,
      isBoss:true, isStoryBoss:true, isInnerDemon:true, _v10Direct:true, _v93Scaled:true, aggressive:true, sound:"sword",
      ultName:"입막음의 일격", ultChance:0.0, taintPerTurn:2, weakClue:"clue_sect_seal", drops:[],
      telegraphs:[
        { id:"dantian_strike", name:"단전 역습", everyTurns:4, text:"상대가 숨을 깊이 들이마셔 거꾸로 흐르는 진기를 심맥에 모은다!",
          dmgMult:2.5, gaugeLoss:30, breakReq:95, canBreak:true, weakNote:"검끝이 미세하게 떨린다." },
        { id:"sword_array", name:"정파 검진", hpTriggers:[0.75, 0.35], text:"백의 집행자가 소매를 젖혀 일곱 갈래의 청명한 검기를 세운다!",
          dmgMult:2.2, grantShieldRatio:0.12, breakReq:105, canBreak:true, stunOnBreak:true, weakNote:"중앙의 제사검을 부수면 검진이 무너진다!" },
        { id:"silent_kill", name:"입막음의 일격", belowHp:0.45, everyTurns:4, text:"“네가 본 것은 없다.” 흰 칼날이 흔적도 없이 목울대를 겨눈다!",
          dmgMult:3.2, sealTurns:1, canBreak:false, weakNote:"파쇄 불가! 오직 신법으로 흘려내라!" }
      ]
    },
    boss_hwagyeong_gatekeeper: {
      name:"청운 대장로", tier:5, hp:3600000, atk:18850, exp:1800000, silver:65000,
      isBoss:true, isStoryBoss:true, _v10Direct:true, _v93Scaled:true, aggressive:true, sound:"sword",
      ultName:"청운 봉인검", ultChance:0.0, taintPerTurn:4, weakClue:"clue_sect_seal", auxClue:"clue_pawnshop_herb",
      shieldTriggers:[0.60, 0.30], shieldRatio:0.11,
      drops:[
        { item:"청심환(극)", chance:1.0 },
        { item:"무문청운검", chance:0.22 },
        { item:"칠성옥류도포", chance:0.24 },
        { item:"태허답운화", chance:0.12 },
        { item:"청운파갑호완", chance:0.26 },
        { item:"칠성금부요대", chance:0.26 }
      ],
      telegraphs:[
        { id:"seal_sword", name:"청운 봉인검", everyTurns:3, text:"백발을 휘날린 대장로가 정파 칠성검을 거꾸로 쥐며 심맥을 겨눈다!",
          dmgMult:3.1, taintGain:2, breakReq:140, canBreak:true, shieldCutRatio:0.40, weakNote:"역수 검법의 손목 꺾임이 보인다!" },
        { id:"hidden_incense", name:"은폐의 향로", hpTriggers:[0.60, 0.25], text:"소매 끝에서 달콤한 백단향과 함께 전당포의 쓴 약내가 짙게 퍼진다!",
          dmgMult:1.9, taintGain:24, gaugeLoss:40, canBreak:false, weakNote:"[단서 반응: 약재 장부] 오염원은 동쪽 향로다!" },
        { id:"gold_talisman_cage", name:"만천 금부진", belowHp:0.45, everyTurns:4, text:"바닥의 청석 아래서 수백 장의 붉은 금부가 솟아나 사방을 잠근다!",
          dmgMult:2.8, sealTurns:1, breakReq:175, canBreak:true, stunOnBreak:true, defDrop:0.15, weakNote:"모서리 금부 세 장이 약점이다!" }
      ]
    }
  });

  // 2) 기존 최종 보스(천겁 마존) 1·2페이즈 전조 및 신규 전설 드랍 장착
  if (MURIM.MONSTERS.boss) {
    const b = MURIM.MONSTERS.boss;
    b.weakClue = "clue_demon_echo";
    b.taintPerTurn = 6;
    b.shieldTriggers = [0.50];
    b.shieldRatio = 0.08;
    b.drops = [
      { item:"천겁을가른검", chance:0.22 },
      { item:"무극도의", chance:0.22 },
      { item:"태초혼원지환", chance:0.18 },
      { item:"천겁신검", chance:0.18 },
      { item:"태초혼원단", chance:0.35 },
      { item:"청심환(극)", chance:0.65 },
      { item:"생사멸갑권비급", chance:0.20 },
      { item:"독고구검비급", chance:0.20 },
      { item:"강룡십팔장비급", chance:0.20 },
      { item:"능파미보비급", chance:0.18 }
    ];
    b.telegraphs = [
      // 1페이즈
      { id:"karma_chain", phase:1, name:"업화 추락", everyTurns:3, text:"찢긴 사슬 수십 가닥이 먹구름을 가르며 붉은 쇳덩이처럼 쏟아진다!",
        dmgMult:2.8, breakReq:190, canBreak:true, shieldCutRatio:0.40, weakNote:"사슬이 엮인 매듭을 노려라!" },
      { id:"reverse_sect", phase:1, name:"역류한 정파진", hpTriggers:[0.65, 0.30], text:"마존의 등 뒤에서 명문 정파의 검기가 거꾸로 솟아오르며 탁기를 뿜는다!",
        dmgMult:1.8, taintGain:30, healBlockTurns:2, canBreak:false, weakNote:"[단서 반응: 청동 봉인패] 균열은 봉인된 인장 쪽이다!" },
      { id:"thunder_bind", phase:1, name:"천겁의 구속", belowHp:0.45, everyTurns:4, text:"하늘이 갈라진 틈으로 청백색 번개가 단전의 기혈을 휘감는다!",
        dmgMult:2.5, gaugeLoss:60, breakReq:230, canBreak:true, stunOnBreak:true, weakNote:"번개 줄기를 쳐서 기혈을 끊어라!" },
      // 2페이즈
      { id:"heaven_bolt", phase:2, name:"천벌 낙뢰", everyTurns:3, text:"마존이 정파의 깨진 패를 밟아 부수자, 정수리 위로 새하얀 천벌이 고인다!",
        dmgMult:3.3, taintGain:15, breakReq:220, canBreak:true, stopReflectTurns:2, weakNote:"간파 시 천겁 반사가 2턴 동안 멈춘다!" },
      { id:"karma_reap", phase:2, name:"업보 회수", hpTriggers:[0.70, 0.35], text:"“네가 삼킨 것도, 네가 덮은 것도 모두 여기 있다!” 탁한 기운이 온몸의 핏줄을 역으로 잡아당긴다!",
        dmgMult:2.0, taintScaleDmg:2800, cleanseOnDodge:20, canBreak:false, weakNote:"신법으로 흘리거나 청심환(극)으로 탁기를 먼저 씻어라!" },
      { id:"void_palm", phase:2, name:"무극 파멸장", belowHp:0.35, everyTurns:4, text:"하늘과 땅의 기운이 마존의 손바닥 한 점으로 빨려 들어간다!",
        dmgMult:3.0, gaugeLoss:100, sealTurns:1, breakReq:270, canBreak:true, stunOnBreak:true, defDrop:0.06, weakNote:"[6단서 공명] 손바닥 중앙의 진기 매듭이 보인다!" }
    ];
  }

  // 기존 고대 강시왕에도 가벼운 전조 2종 부여
  if (MURIM.MONSTERS.jiangshi_king) {
    MURIM.MONSTERS.jiangshi_king.taintPerTurn = 5;
    MURIM.MONSTERS.jiangshi_king.telegraphs = [
      { id:"tomb_quake", name:"황릉 멸세진", everyTurns:4, text:"고대 강시왕이 황릉 바닥을 내려치며 검은 진동을 터뜨린다!",
        dmgMult:2.8, taintGain:18, breakReq:200, canBreak:true, weakNote:"도약 직전 왼쪽 발이 무겁다." },
      { id:"king_roar", name:"시왕 포효", belowHp:0.50, everyTurns:5, text:"수천 년 묵은 시기가 터져 나오며 숨을 틀어막는다!",
        dmgMult:2.1, gaugeLoss:40, canBreak:false, weakNote:"신법으로 옆으로 빠져라!" }
    ];
  }

  // 3) 기존 몹 드랍표에 신규 8슬롯 장비·권법 비급 추가 (선 득템 구조와 자연 연결)
  const EXTRA_DROPS = {
    bandit:       [{ item:"가죽호완", chance:0.06 }, { item:"삼짚보법화", chance:0.06 }, { item:"삼베요대", chance:0.05 }],
    street_thug:  [{ item:"저잣거리청옥패", chance:0.04 }, { item:"철산고비급", chance:0.035 }],
    forest_boar:  [{ item:"녹슨구리지환", chance:0.035 }, { item:"삼베요대", chance:0.05 }],
    rogue:        [{ item:"저잣거리청옥패", chance:0.045 }, { item:"철산고비급", chance:0.04 }],
    fort_scout:   [{ item:"녹슨구리지환", chance:0.04 }, { item:"노끈봉인요대", chance:0.035 }],
    jiangshi_white:[{ item:"낡은삼베호부", chance:0.05 }, { item:"노끈봉인요대", chance:0.04 }],
    jiangshi_human:[{ item:"청동쇠말뚝", chance:0.045 }, { item:"백골야행관", chance:0.04 }, { item:"청심환(하)", chance:0.18 }],
    jiangshi_bronze:[{ item:"유영흑포화", chance:0.035 }, { item:"음기응축지환", chance:0.04 }],
    jiangshi_iron:[{ item:"청운파갑호완", chance:0.035 }, { item:"파계옥관", chance:0.04 }],
    jiangshi_silver:[{ item:"칠성금부요대", chance:0.035 }, { item:"청심환(상)", chance:0.14 }],
    jiangshi_blood:[{ item:"생사반전완갑", chance:0.03 }, { item:"황천망혼옥", chance:0.035 }],
    jiangshi_gold:[{ item:"음양윤회지환", chance:0.03 }, { item:"생사멸갑권비급", chance:0.04 }],
    jiangshi_heaven:[{ item:"천겁을가른검", chance:0.03 }, { item:"무극도의", chance:0.03 }, { item:"청심환(극)", chance:0.16 }],
    cliff_guard:  [{ item:"청운파갑호완", chance:0.035 }, { item:"파계옥관", chance:0.04 }],
    swordman:     [{ item:"칠성금부요대", chance:0.04 }, { item:"무문청운검", chance:0.025 }],
    blood_monk:   [{ item:"황천망혼옥", chance:0.03 }, { item:"생사멸갑권비급", chance:0.035 }],
    abyss_general:[{ item:"생사반전완갑", chance:0.03 }, { item:"음양윤회지환", chance:0.03 }, { item:"청심환(극)", chance:0.14 }],
    bandit_r5:    [{ item:"청동쇠말뚝", chance:0.04 }, { item:"노끈봉인요대", chance:0.04 }],
    sichuan_r5:   [{ item:"백골야행관", chance:0.035 }, { item:"유영흑포화", chance:0.03 }],
    shaolin_r5:   [{ item:"파계옥관", chance:0.04 }, { item:"청운파갑호완", chance:0.03 }],
    cliff_r6:     [{ item:"칠성금부요대", chance:0.035 }, { item:"태허답운화", chance:0.02 }],
    ice_r6:       [{ item:"황천망혼옥", chance:0.03 }, { item:"생사반전완갑", chance:0.025 }],
    demon_r7:     [{ item:"음양윤회지환", chance:0.03 }, { item:"태초혼원지환", chance:0.02 }, { item:"생사멸갑권비급", chance:0.04 }]
  };
  for (const [mid, arr] of Object.entries(EXTRA_DROPS)) {
    const m = MURIM.MONSTERS[mid];
    if (!m) continue;
    m.drops = Array.isArray(m.drops) ? [...m.drops] : [];
    for (const d of arr) {
      if (!m.drops.some((x) => x.item === d.item)) m.drops.push(d);
    }
  }

  // 4) 보스 핵심 장비 천장(Pity) 테이블 (3~4회 격파 시 확정)
  MURIM.BOSS_PITY_DROPS = {
    boss_ingangsi_chief:       { limit:3, items:["청동쇠말뚝", "낡은삼베호부", "노끈봉인요대"] },
    boss_cheongangsi:          { limit:4, items:["파부장검", "한철음양호심경", "혈옥진기패"] },
    boss_hwagyeong_gatekeeper: { limit:4, items:["무문청운검", "칠성옥류도포", "태허답운화"] },
    boss:                      { limit:3, items:["천겁을가른검", "무극도의", "태초혼원지환"] }
  };

  // 5) 권역별 기운(qiType) 및 턴/웨이브당 탁기 누적치(taintRate)
  MURIM.REGION_ENV = {
    luoyang:  { qiType:"평정", taintRate:0 },
    jianghu:  { qiType:"평정", taintRate:0 },
    huashan:  { qiType:"정기", taintRate:0 },
    shaolin:  { qiType:"정기", taintRate:0 },
    sichuan:  { qiType:"음독", taintRate:2 },
    tomb:     { qiType:"음기", taintRate:3 },
    northsea: { qiType:"극음", taintRate:2 },
    dungeon:  { qiType:"혼탁", taintRate:4 },
    abyss:    { qiType:"천겁 혼돈", taintRate:3 },
    tower:    { qiType:"혼돈 수련기", taintRate:1 }
  };

  // 6) 단서 획득 후 변화하는 조건부 방 묘사 (2줄 법칙)
  MURIM.ROOM_COND_DESC = {
    ly_pawn: {
      flag:"clue_pawnshop_herb",
      text:"진열대 아래 놓인 약봉지에서 지하 무덤에서 맡던 것과 똑같은 쓴 약내가 배어 나온다. 전당포 뒷방의 장부는 어딘가 지워진 자국이 많다."
    },
    tm_f1: {
      flag:"clue_tomb_talisman",
      text:"관 뚜껑 안쪽에 손톱 자국이 겹겹이 패어 있다. 찢긴 부적 틈에서 놀랍게도 정파 도가의 향 냄새가 밴다."
    },
    tm_f2: {
      flag:"clue_tomb_stele",
      text:"부서진 봉인비의 글귀가 머릿속에 맴돈다. 되살아난 강시들은 마귀가 아니라, 봉인을 위해 희생된 옛 정파 고수들이었다."
    },
    ab_trib: {
      flag:"clue_demon_echo",
      text:"먹구름 속에서 수백 개의 정파 명패가 부서지는 소리가 들린다. 천겁 마존은 누군가 미뤄 둔 업보가 뭉쳐 태어난 형상이다."
    }
  };

  // 7) 6개 복선 체인 메타데이터 (강호 수첩 탭 연동)
  MURIM.STORY_CLUES = [
    { id:"clue_pawnshop_herb", title:"전당포 약재 장부", where:"회춘당 전당포 ('뒤져')", effect:"인강시 우두머리 [부패의 독무] 약화 · 청운 대장로 오염원 노출" },
    { id:"choice_oldman_pill", title:"수상한 노인의 환약", where:"낙양 저잣거리 1 ('수상한노인')", effect:"초절정 심마전 보스·비전 무공·엔딩 방향 2분기" },
    { id:"clue_tomb_talisman", title:"찢긴 정파 부적", where:"지하 무덤 1층 ('인강시 우두머리')", effect:"천강시 보조 약점 · 봉인각 보호막 절반 약화" },
    { id:"clue_tomb_stele",    title:"지하 봉인비 탁본", where:"지하 무덤 2층 ('뒤져')", effect:"혈부 천강시 보호막 50% 감소 · 방어 하락 · 옆구리 약점 표시" },
    { id:"clue_sect_seal",     title:"청동 봉인패", where:"지하 무덤 2층 ('혈부 천강시')", effect:"심마전·청운 대장로 약화 · 봉인각 서고 열람 근거" },
    { id:"clue_demon_echo",    title:"심마의 잔향", where:"절정→초절정 돌파 심마전 승리", effect:"천겁 마존 2페이즈 방어 하락 · 6단서 공명 해금" }
  ];

  // 8) 엔딩 4분기 정의 (위에서 아래 순서로 판정)
  MURIM.ENDINGS = [
    { id:"enlighten", name:"해탈 (진 엔딩)", title:"자연경 · 업보를 씻은 자",
      desc:"순수한 진기로 정파의 업보와 천겁의 뿌리를 함께 씻어 내렸다. 먹구름이 걷히고 낙양 위로 첫 새벽빛이 내려앉는다." },
    { id:"inherit",   name:"승계 (패도 엔딩)", title:"천겁의 새 주인",
      desc:"마존의 힘을 온전히 삼키고 붉은 하늘을 등졌다. 이제 강호는 정파가 아니라 당신의 숨결 아래 떨게 된다." },
    { id:"seal",      name:"봉인 (정도 엔딩)", title:"고독한 봉인주",
      desc:"무너진 천겁대 위에 홀로 가부좌를 틀어 다음 백 년을 버틸 새 봉인이 되었다. 세상은 평온하나 이름은 곧 잊혀 간다." },
    { id:"destroy",   name:"파괴 (일반 엔딩)", title:"천겁을 부순 자",
      desc:"천겁 마존은 꺾였으나 정파가 덮어 둔 원인은 여전히 지하에 남아, 먼 훗날 또 다른 뇌운을 예고한다." }
  ];

  // 9) 강호안내서(GUIDE) v10.0 갱신 (24종 무공 + 신규 명령어 + 최신 이력)
  if (MURIM.GUIDE) {
    MURIM.GUIDE.skills = [
      ...MURIM.GUIDE.skills,
      { name:"철산고",     side:"공용", grade:"중급 권법 · 1~12성", desc:"어깨로 들이받아 내상을 쌓고 전조를 저지하는 중급 권법. (12성: 다수전 전체 방어 하락)" },
      { name:"생사멸갑권", side:"극의", grade:"신공 권법 · 1~12성", desc:"최상위 파쇄력·저체력 폭딜 신공. (12성: 치명 피해 1회 버팀)" },
      { name:"혈염천마결", side:"패도", grade:"분기 비전 · 1~12성", desc:"수상한 노인의 환약을 삼킨 뒤 심마전 승리 시 해금. 탁기 50+ 방어 무시!" },
      { name:"청명태허결", side:"정도", grade:"분기 비전 · 1~12성", desc:"환약을 신고하고 심마전 승리 시 해금. 탁기 30 이하 시 전조 자동 정화!" }
    ];
    MURIM.GUIDE.commands.unshift(
      { name:"12성 대성 · 무학심득 · 도감", usage:"무공 탭 → [승급] / [심득 대체]", desc:"10성 이후 11·12성 대성으로 승급해 변이·오의를 해금합니다. 12성 완료 무공서는 자동으로 무학심득으로 환원됩니다." },
      { name:"8슬롯 장비 · 강화 · 분해 · 자동분해", usage:"강화 <장비>, 분해 <장비>, 자동분해 켬/끔", desc:"무기·갑옷·투구·호완·신발·요대·옥패·지환 8슬롯 체계. 지난 경지 일반/고급 장비는 자동 분해되어 정련석으로 환원됩니다." },
      { name:"전조 3택 (신법 · 강공 · 운기)", usage:"전조 예고 시 버튼 클릭 (수동 +25%p)", desc:"보스가 전조를 띄우면 신법(간파→허점), 강공(파쇄→경직), 운기(주천 충전)로 대응하세요." },
      { name:"6플래그 강호 수첩 & 4엔딩", usage:"수첩", desc:"전당포 약재, 노인의 환약, 무덤 부적·봉인비·봉인패, 심마의 잔향 6개를 모아 천겁 마존 2페이즈의 진실을 여세요." }
    );
    MURIM.GUIDE.events.unshift({
      name:"v10.1 세력별 고유 직위 명칭 개편",
      meta:"7대 세력 49종 문파·방파 고증 호칭 적용 (세이브·임무 100% 호환)",
      desc:"산적식(부조장·조장·총관·부두목·두목) 일괄 명칭을 흑풍채·저잣거리에만 남기고, 종남파(삼·이·일대제자→검각고수→호법→장로→장문인), 소림사(행자승→사미승→무승→나한승→계율승→장로승→수좌), 독사단(외문문도→독수→살수→집사→당주→장로→단주), 마교(혈교도→혈귀병→혈마무사→흑혈집사→혈당주→혈마호법→혈마장로), 북해빙궁(외문무사→한빙제자→정예무사→한설대주→호법→장로→대장로)으로 전면 개편했습니다."
    });
    MURIM.GUIDE.events.unshift({
      name:"v10.0 대개편 (12성 대성 · 8슬롯 파밍 · 전조 전투 · 6플래그 서사)",
      meta:"24종 무공 · 톱니바퀴 EXP · 2A 자동분해 · 3A 세이브 이관 · 4엔딩",
      desc:"9단계 경지 톱니바퀴 EXP 곡선(주천 저장고), 8슬롯 장비·5등급·접두사·4세트·선 득템·목표 핀·정련석 강화, 24종 무공 12성 대성·무학심득·도감, 전조 3택·내상/허점/주천/탁기/살기 전투, 6플래그·엔딩 4분기를 전면 적용했습니다."
    });
  }
})();


// ============================================================================
// v10.2 확장 패치: 무한의 탑 (1~100층 · 90층+ 고속 리젠 · 100층 0.6초 30체 슬라이딩 풀)
// ============================================================================
(function () {
  MURIM.TOWER_CONFIG = {
    maxFloor: 100,
    regularGoal: 10,       // 일반층 해금 목표 처치 수
    maxPool: 30,           // 100층 고정 슬라이딩 풀 최대 동시 수
    fastFloorStart: 90,    // 90층 이상 고속 리젠 구간
    endlessFloor: 100,     // 100층 무한 생성 구간
    endlessRespawnMs: 600, // 0.6초 즉시 증원
    endlessDropMult: 0.45, // 무한 물결 가방 포화 완화
    milestones100: [50, 100, 200, 500, 1000]
  };

  const TOWER_THEMES = [
    { min:1,  max:10,  tier:0, label:"저잣거리 수련장",   sound:"palm",  ult:"난타 몽둥이질", mobs:["저잣거리 풋내기","저잣거리 싸움패","저잣거리 골목대장"], boss:"저잣거리 거두" },
    { min:11, max:20,  tier:1, label:"흑풍채 산채",       sound:"sword", ult:"흑풍 쾌검참",   mobs:["흑풍채 행동대원","흑풍채 부조장","흑풍채 조장"],     boss:"흑풍채 대채주" },
    { min:21, max:30,  tier:2, label:"지하 무덤 초층",    sound:"palm",  ult:"시독 할퀴기",   mobs:["백강시","인강시","동강시"],                         boss:"무덤 수문 강시" },
    { min:31, max:40,  tier:3, label:"촉중 독사단",       sound:"qi",    ult:"만독 비침",     mobs:["독사단 독수","독사단 살수","독사단 집사"],           boss:"독사단 대단주" },
    { min:41, max:50,  tier:4, label:"소림 나한회랑",     sound:"palm",  ult:"나한 금강권",   mobs:["소림 타락 무승","소림 타락 나한승","소림 타락 계율승"], boss:"소림 타락 대수좌" },
    { min:51, max:60,  tier:5, label:"종남파 검각",       sound:"sword", ult:"파운 검강",     mobs:["종남파 일대제자","종남파 검각고수","종남파 호법"],   boss:"종남파 태상장로" },
    { min:61, max:70,  tier:6, label:"황릉 심층",         sound:"qi",    ult:"혈시 흡혈파",   mobs:["철강시","은강시","혈강시"],                         boss:"황릉 대강시왕" },
    { min:71, max:80,  tier:7, label:"북해빙궁 수정전",   sound:"qi",    ult:"만년 빙하장",   mobs:["북해빙궁 한빙제자","북해빙궁 한설대주","북해빙궁 호법"], boss:"북해빙궁 대장로" },
    { min:81, max:89,  tier:7, label:"마교 혈전회랑",     sound:"palm",  ult:"천마 혈뢰장",   mobs:["마교 혈마무사","마교 흑혈집사","마교 혈당주"],       boss:"마교 혈마대호법" },
    { min:90, max:99,  tier:8, label:"심연 천겁계단",     sound:"sword", ult:"혈옥 파천참",   mobs:["마교 혈마호법","북해빙궁 장로","금강시","심연 마장"], boss:"심연 천겁수문장" },
    { min:100,max:100, tier:8, label:"무한의 제단",       sound:"qi",    ult:"무극 천벌뢰",   mobs:["무한의 잔영","천강시 군단","마교 혈마장로","북해빙궁 대장로"], boss:"무한천마 화신" }
  ];

  // 층별 몬스터/보스/리젠/풀 크기 절차 생성기 (1~100층)
  MURIM.getTowerFloorConfig = function (floorInput) {
    const floor = Math.max(1, Math.min(100, Math.floor(Number(floorInput) || 1)));
    const theme = TOWER_THEMES.find((t) => floor >= t.min && floor <= t.max) || TOWER_THEMES[TOWER_THEMES.length - 1];
    const isEndless = floor === 100;
    const isFast = floor >= 90;
    const isBossFloor = (floor % 10 === 0);

    // 1~100층 지수 성장 (1층 HP 75 -> 50층 ~28만 -> 90층 ~420만 -> 100층 ~863만 / 보스 ~5,600만)
    const expProg = (floor - 1) / 99;
    const hpBase = Math.round(75 * Math.pow(115000, expProg));
    const atkBase = Math.round(14 * Math.pow(16000, expProg));
    const expBase = Math.round(45 * Math.pow(24000, expProg));
    const silBase = Math.round(22 * Math.pow(1600, expProg));

    let respawnMs, poolMin, poolMax;
    if (isEndless) {
      respawnMs = 600;       // 100층: 0.6초 거의 무한 증원
      poolMin = 30;
      poolMax = 30;
    } else if (isFast) {
      respawnMs = Math.max(1500, 2500 - (floor - 90) * 100); // 90~99층: 2.5초 -> 1.6초 고속 리젠
      poolMin = 18;
      poolMax = 26;
    } else if (floor >= 70) {
      respawnMs = Math.max(5200, 6600 - (floor - 70) * 70);
      poolMin = 10;
      poolMax = 16;
    } else if (floor >= 40) {
      respawnMs = Math.max(6600, 8000 - (floor - 40) * 45);
      poolMin = 6;
      poolMax = 12;
    } else {
      respawnMs = Math.max(8000, 9200 - floor * 30);
      poolMin = 4;
      poolMax = 8;
    }

    const tierDrops = [];
    if (floor <= 15)      tierDrops.push({ item:"금창약", chance:0.26 }, { item:"목검", chance:0.06 }, { item:"가죽호완", chance:0.06 }, { item:"삼짚보법화", chance:0.05 }, { item:"삼재검법비급", chance:0.04 });
    else if (floor <= 30) tierDrops.push({ item:"청심단", chance:0.22 }, { item:"청동쇠말뚝", chance:0.05 }, { item:"낡은삼베호부", chance:0.05 }, { item:"노끈봉인요대", chance:0.045 }, { item:"청심환(하)", chance:0.12 });
    else if (floor <= 50) tierDrops.push({ item:"백초환", chance:0.20 }, { item:"백골야행관", chance:0.045 }, { item:"유영흑포화", chance:0.04 }, { item:"파부장검", chance:0.035 }, { item:"청심환(상)", chance:0.10 });
    else if (floor <= 70) tierDrops.push({ item:"백초환", chance:0.22 }, { item:"청운파갑호완", chance:0.04 }, { item:"칠성금부요대", chance:0.04 }, { item:"무문청운검", chance:0.025 }, { item:"청심환(상)", chance:0.12 });
    else if (floor <= 89) tierDrops.push({ item:"청심환(극)", chance:0.12 }, { item:"생사반전완갑", chance:0.03 }, { item:"황천망혼옥", chance:0.035 }, { item:"음양윤회지환", chance:0.03 }, { item:"생사멸갑권비급", chance:0.035 });
    else                  tierDrops.push({ item:"청심환(극)", chance:0.14 }, { item:"천겁을가른검", chance:0.025 }, { item:"무극도의", chance:0.025 }, { item:"태초혼원지환", chance:0.025 }, { item:"독고구검비급", chance:0.03 });

    const mobId = `tw_mob_${floor}`;
    const bossId = `tw_boss_${floor}`;
    const bossDrops = isBossFloor ? [
      ...tierDrops.map((d) => ({ item:d.item, chance:Math.min(0.85, d.chance * 2.2) })),
      { item: floor >= 80 ? "태초혼원단" : floor >= 40 ? "천강철골단" : "음양속고구환단", chance: 0.45 }
    ] : [];

    const bossTelegraphs = isBossFloor ? [
      { id:`tw_tg1_${floor}`, name:theme.ult, everyTurns:3, text:`[${theme.boss}]의 기세가 폭주하며 사방을 짓누른다!`,
        dmgMult: isEndless ? 3.0 : 2.6, taintGain: floor >= 50 ? 12 : 4,
        breakReq: 30 + Math.round(floor * 2.2), canBreak:true, weakNote:"신법으로 흘리거나 강공으로 저지할 수 있다!" },
      { id:`tw_tg2_${floor}`, name:"탑의 압박", belowHp:0.45, everyTurns:4, text:"층 전체의 혼돈 기운이 하나로 모여 폭발하려 한다!",
        dmgMult: isEndless ? 3.2 : 2.4, gaugeLoss: isEndless ? 45 : 25, canBreak:false, weakNote:"신법 간파 시 주천 게이지를 얻는다!" }
    ] : [];

    return {
      floor,
      themeLabel: theme.label,
      tier: theme.tier,
      isBossFloor,
      isFast,
      isEndless,
      goal: isEndless ? 0 : (isBossFloor ? 1 : MURIM.TOWER_CONFIG.regularGoal),
      respawnMs,
      poolMin,
      poolMax,
      dropMult: isEndless ? MURIM.TOWER_CONFIG.endlessDropMult : 1.0,
      mobId,
      bossId,
      mobDef: {
        name: `${theme.mobs[floor % theme.mobs.length]} (${floor}층)`,
        tier: theme.tier,
        hp: hpBase,
        atk: atkBase,
        exp: expBase,
        silver: silBase,
        isBoss: false,
        isTowerMob: true,
        towerFloor: floor,
        _v10Direct: true,
        _v93Scaled: true,
        aggressive: floor >= 15,
        sound: theme.sound,
        ultName: theme.ult,
        ultChance: floor >= 70 ? 0.20 : 0.12,
        drops: tierDrops
      },
      bossDef: isBossFloor ? {
        name: `[수문장] ${theme.boss} (${floor}층)`,
        tier: Math.min(8, theme.tier + (floor % 20 === 0 && theme.tier < 8 ? 1 : 0)),
        hp: Math.round(hpBase * (isEndless ? 6.5 : 5.2)),
        atk: Math.round(atkBase * 1.55),
        exp: Math.round(expBase * 6.0),
        silver: Math.round(silBase * 6.5),
        isBoss: true,
        isTowerMob: true,
        isTowerBoss: true,
        towerFloor: floor,
        _v10Direct: true,
        _v93Scaled: true,
        aggressive: true,
        sound: theme.sound,
        ultName: theme.ult,
        ultChance: 0.0,
        taintPerTurn: floor >= 80 ? 4 : 2,
        drops: bossDrops,
        telegraphs: bossTelegraphs
      } : null
    };
  };

  // 층 최초 정복 보상
  MURIM.TOWER_FIRST_CLEAR = function (floor) {
    const f = Math.max(1, Math.min(100, Math.floor(floor)));
    const isBoss = f % 10 === 0;
    const exp = Math.round(120 * Math.pow(1.135, f) * (isBoss ? 2.5 : 1.0));
    const silver = Math.round(120 * Math.pow(1.075, f) * (isBoss ? 2.5 : 1.0));
    const items = [];
    items.push({ name:"정련석", qty: (isBoss ? 15 : 3) + Math.floor(f / 8) });
    if (isBoss || f % 5 === 0) items.push({ name:"무학심득", qty: (isBoss ? 20 : 5) + Math.floor(f / 10) * 3 });
    if (f === 10) items.push({ name:"청심환(하)", qty:2 });
    if (f === 30) items.push({ name:"청동쇠말뚝", qty:1 });
    if (f === 50) items.push({ name:"파부장검", qty:1 }, { name:"천강철골단", qty:1 });
    if (f === 70) items.push({ name:"무문청운검", qty:1 }, { name:"청심환(상)", qty:2 });
    if (f === 90) items.push({ name:"청심환(극)", qty:3 }, { name:"태초혼원단", qty:1 });
    if (f === 100) items.push({ name:"천겁을가른검", qty:1 }, { name:"무극도의", qty:1 }, { name:"태초혼원지환", qty:1 });
    return { exp, silver, items };
  };

  // 가이드 업데이트
  if (MURIM.GUIDE) {
    MURIM.GUIDE.commands.unshift(
      { name:"무한의 탑 (1~100층 · 무한 생성)", usage:"탑 | 탑 <층수> | 다음층 | 이전층 | 자동등반 [끔]", desc:"낙양 객잔 동쪽 / 청풍 무관 남쪽에서 입장합니다. 목표 처치(10체, 10층 단위 보스 1체) 시 다음 층 해금 및 최초 클리어 보상을 지급합니다. 90층+ 고속 리젠(1.6~2.5초), 100층은 30체 고정 풀 + 0.6초 무한 증원!" },
      { name:"장비 최적 일괄착용", usage:"일괄착용 | 최적장착 (장비·가방 탭 버튼)", desc:"가방에 있는 착용 가능 장비 중 종합 전투력(공격·방어·기혈·내공·파쇄·기폭·회피·저항 등)이 가장 높은 8슬롯 장비를 한 번에 장착합니다." }
    );
    MURIM.GUIDE.events.unshift({
      name:"v10.2 장비 일괄착용 & 무한의 탑 1~100층 추가",
      meta:"종합 전투력 최적 장착 · 90층+ 고속 리젠 · 100층 0.6초 30체 슬라이딩 풀 · 자동 등반",
      desc:"8슬롯 장비/가방 탭과 명령어에 [최적 일괄착용] 기능을 추가하고, 낙양 객잔 동쪽에 가상 100층 구조의 [무한의 탑](2노드, 76방)을 신설했습니다. 90~99층은 1.6~2.5초 고속 리젠, 100층은 최대 30체 고정 풀에서 0.6초마다 무한 증원되며 save 쓰로틀링과 묶음 요약 카드로 모바일 렉을 방지했습니다."
    });
  }
})();
// ============================================================================
// v11.0 월드 확장 패치 (1A·2A·3A):
//  - 경지 10~12단계 (초인 / 무극 / 절대자, Lv.30,000)
//  - 신규 지역 3곳(15방) + 수련비경 6~8층(3방) = 18방 추가 (76 → 94방, 좌표 충돌 0)
//  - 무한의 탑 101~150층 심층 추가 (1~99층 원형 보존, 100층 클리어 → 101층 해금, 150층 무한 생성)
//  - SAVE_KEY는 기존 세이브 보호를 위해 "murim_dream_v10" 유지 (SCHEMA_VERSION=11)
// ============================================================================
(function () {
  MURIM.APP_VERSION = "v11.0";
  MURIM.SCHEMA_VERSION = 11;

  // 1) 신규 권역 3곳 (기존 10권역 보존)
  Object.assign(MURIM.REGIONS, {
    desert:   { name:"서역·포달랍궁", color:"#f59e0b", labelX:-825, labelY:-72 },
    tianshan: { name:"천산·마교",     color:"#e879f9", labelX:990,  labelY:-1176 },
    taeheo:   { name:"태허신전",      color:"#fef08a", labelX:330,  labelY:-1248 }
  });

  Object.assign(MURIM.REGION_ENV, {
    desert:   { qiType:"열풍 불기", taintRate:2 },
    tianshan: { qiType:"빙혈 마기", taintRate:3 },
    taeheo:   { qiType:"태허 성압", taintRate:4 }
  });

  // 2) 경지 9~11 순수 추가 (기존 인덱스 0~8 불변)
  if (!MURIM.REALMS.some((r) => r.id === 9)) {
    MURIM.REALMS.push(
      { id:9,  name:"초인(超人)",     reqLv:10001, maxLv:15000, tierBaseExp:6800000,  statMult:58.0,  maxHp:11500000,  maxMp:7600000,  atkBonus:820000,  defBonus:320000,
        quest:{ title:"대륜법왕 파드마 제압", killMob:"boss_potala_king", silverCost:150000, locHint:"포달랍궁 법왕전" } },
      { id:10, name:"무극(無極)",     reqLv:15001, maxLv:22000, tierBaseExp:16500000, statMult:95.0,  maxHp:36000000,  maxMp:24000000, atkBonus:2400000, defBonus:960000,
        quest:{ title:"천산혈마주 제압", killMob:"boss_tianshan_lord", silverCost:500000, locHint:"마교 총단 성전" } },
      { id:11, name:"절대자(絕對者)", reqLv:22001, maxLv:30000, tierBaseExp:42000000, statMult:160.0, maxHp:115000000, maxMp:78000000, atkBonus:7200000, defBonus:2900000,
        quest:{ title:"태허무극천존 정면 돌파", killMob:"boss_taeheo_apex", silverCost:1500000, locHint:"태허신전 정점" } }
    );
  }

  // 기존 expToNextLevel / getRealmSubStage의 10000 하드코딩 수정
  MURIM.expToNextLevel = function (lv) {
    const n = Math.max(1, Math.floor(lv));
    let idx = 0;
    for (let i = MURIM.REALMS.length - 1; i >= 0; i--) {
      if (n >= MURIM.REALMS[i].reqLv) { idx = i; break; }
    }
    const r = MURIM.REALMS[idx];
    const next = MURIM.REALMS[idx + 1];
    const topLv = next ? next.reqLv : (r.maxLv || 30000);
    const span = Math.max(1, topLv - r.reqLv);
    const p = Math.max(0, Math.min(1, (n - r.reqLv) / span));
    return Math.max(20, Math.round(r.tierBaseExp * MURIM.sawtoothMult(p)));
  };

  MURIM.getRealmSubStage = function (lv, realmId) {
    const r = MURIM.REALMS[Math.max(0, Math.min(MURIM.REALMS.length - 1, realmId || 0))];
    const next = MURIM.REALMS[r.id + 1];
    const topLv = next ? next.reqLv : (r.maxLv || 30000);
    const span = Math.max(1, topLv - r.reqLv);
    const p = Math.max(0, Math.min(1, ((lv || 1) - r.reqLv) / span));
    if (p < 0.25) return "초기";
    if (p < 0.55) return "중기";
    if (p < 0.85) return "후기";
    return "원만";
  };

  // 3) 신규 3대 세력 계급 몹 21종 + 지역 보스 3종 (_v10Direct: 이중 배율 차단)
  const V11_FACTIONS = [
    {
      prefix:"potala", realmTier:9, baseHp:3600000, baseAtk:460000, baseExp:900000, baseSil:65000,
      sound:"palm", ult:"대륜 금강인",
      titles:["서역 밀교 사미","서역 밀교 수행승","서역 밀교 호법","포달랍궁 금강승","포달랍궁 대륜승","포달랍궁 상좌","포달랍궁 대승정"],
      drops:[
        { item:"보리청정단", chance:0.20 }, { item:"초월각성석", chance:0.06 },
        { item:"대륜반야장비급", chance:0.03 }, { item:"밀교대일진기비급", chance:0.03 }, { item:"금강불괴보비급", chance:0.03 },
        { item:"연화금관", chance:0.035 }, { item:"사막행법화", chance:0.035 }, { item:"밀교범자호완", chance:0.03 }, { item:"만다라요대", chance:0.03 }
      ]
    },
    {
      prefix:"tianshan", realmTier:10, baseHp:28000000, baseAtk:2400000, baseExp:3200000, baseSil:220000,
      sound:"sword", ult:"천산 혈빙참",
      titles:["천산 빙교도","천산 빙혈무사","천산 혈교정예","천산 호법","마교 빙마당주","마교 천산장로","마교 부교주"],
      drops:[
        { item:"보리청정단", chance:0.24 }, { item:"초월각성석", chance:0.10 },
        { item:"빙혈천산도비급", chance:0.032 }, { item:"만마귀종신법비급", chance:0.028 }, { item:"혈해무애공비급", chance:0.026 },
        { item:"빙혈마관", chance:0.03 }, { item:"귀종빙영보화", chance:0.03 }, { item:"천마흑혈요대", chance:0.03 }, { item:"혈해파쇄호완", chance:0.025 }
      ]
    },
    {
      prefix:"taeheo", realmTier:11, baseHp:180000000, baseAtk:11000000, baseExp:11000000, baseSil:850000,
      sound:"qi", ult:"태허 성진뇌",
      titles:["태허 수호령","태허 성진병사","태허 천도집법","태허 파계신장","태허 태극화신","태허 구천신존","태허 수문신"],
      drops:[
        { item:"구천혼원약", chance:0.22 }, { item:"초월각성석", chance:0.16 },
        { item:"구천신관", chance:0.025 }, { item:"태허어공화", chance:0.025 }, { item:"건곤성진요대", chance:0.025 }, { item:"무극파천호완", chance:0.02 }
      ]
    }
  ];

  for (const fb of V11_FACTIONS) {
    MURIM.MOB_RANKS.forEach((rk, idx) => {
      const id = `${fb.prefix}_${rk.key}`;
      MURIM.MONSTERS[id] = {
        name: fb.titles[idx],
        tier: 8,
        realmTier: fb.realmTier,
        hp: Math.round(fb.baseHp * rk.hpM),
        atk: Math.round(fb.baseAtk * rk.atkM),
        exp: Math.round(fb.baseExp * rk.expM),
        silver: Math.round(fb.baseSil * rk.silM),
        isBoss: false,
        aggressive: true,
        _v10Direct: true,
        _v93Scaled: true,
        sound: fb.sound,
        ultName: fb.ult,
        ultChance: rk.key === "r7" ? 0.28 : 0.18,
        drops: fb.drops
      };
    });
  }

  Object.assign(MURIM.MONSTERS, {
    boss_potala_king: {
      name:"대륜법왕 파드마", tier:8, realmTier:9, hp:360000000, atk:2512000,
      exp:65000000, silver:900000, isBoss:true, isStoryBoss:true, _v10Direct:true, _v93Scaled:true,
      aggressive:true, sound:"palm", ultName:"만다라 멸겁윤", ultChance:0.0, taintPerTurn:5,
      shieldTriggers:[0.60, 0.25], shieldRatio:0.10,
      drops:[
        { item:"보리청정단", chance:1.0 }, { item:"법왕사리단", chance:0.40 }, { item:"초월각성석", chance:0.70 },
        { item:"대륜금강장", chance:0.25 }, { item:"법왕가사포", chance:0.25 }, { item:"보리사리옥패", chance:0.20 }, { item:"팔보지환", chance:0.22 },
        { item:"대륜반야장비급", chance:0.25 }, { item:"밀교대일진기비급", chance:0.25 }, { item:"금강불괴보비급", chance:0.22 }
      ],
      telegraphs:[
        { id:"padma_wheel", name:"만다라 법륜", everyTurns:3, text:"황금 법륜이 공중에 떠 열풍을 끌어모으며 정면을 내리찍으려 한다!",
          dmgMult:2.8, taintGain:12, breakReq:240, canBreak:true, shieldCutRatio:0.40, weakNote:"법륜의 중앙 축이 빛날 때 강공으로 꺾어라!" },
        { id:"padma_sand", name:"황사 업화", hpTriggers:[0.65, 0.30], text:"사막의 불길이 사리탑을 타고 번지며 숨통을 죄어 온다!",
          dmgMult:1.9, taintGain:26, healBlockTurns:2, canBreak:false, weakNote:"파쇄 불가! 신법으로 모래 폭풍을 비껴가라!" },
        { id:"padma_mantra", name:"밀교 봉인진언", belowHp:0.40, everyTurns:4, text:"묵직한 진언이 전당을 울리며 단전의 내공을 멈추려 한다!",
          dmgMult:2.5, sealTurns:1, breakReq:280, canBreak:true, stunOnBreak:true, weakNote:"진언의 맥을 끊으면 경직된다!" }
      ]
    },
    boss_tianshan_lord: {
      name:"천산혈마주", tier:8, realmTier:10, hp:3900000000, atk:13104000,
      exp:260000000, silver:3800000, isBoss:true, isStoryBoss:true, _v10Direct:true, _v93Scaled:true,
      aggressive:true, sound:"sword", ultName:"천산 혈빙멸세", ultChance:0.0, taintPerTurn:7,
      shieldTriggers:[0.65, 0.30], shieldRatio:0.12,
      drops:[
        { item:"구천혼원약", chance:0.80 }, { item:"천산혈정단", chance:0.40 }, { item:"초월각성석", chance:0.90 },
        { item:"천산혈마도", chance:0.22 }, { item:"만마혈린갑", chance:0.22 }, { item:"천산빙정옥패", chance:0.18 }, { item:"혈마무애지환", chance:0.20 },
        { item:"빙혈천산도비급", chance:0.25 }, { item:"만마귀종신법비급", chance:0.22 }, { item:"혈해무애공비급", chance:0.22 }
      ],
      telegraphs:[
        { id:"ts_slash", name:"혈빙 만참", everyTurns:3, text:"붉은 성에가 감긴 마도가 천산의 설기를 말아 올리며 내려벤다!",
          dmgMult:3.0, taintGain:16, breakReq:320, canBreak:true, shieldCutRatio:0.45, weakNote:"검끝이 얼어붙는 틈을 강공으로 파쇄하라!" },
        { id:"ts_storm", name:"만마 혈빙폭", hpTriggers:[0.70, 0.35], text:"수백 가닥 빙혈의 기운이 하늘에서 쏟아져 내려 기혈을 빨아들인다!",
          dmgMult:2.1, taintGain:30, gaugeLoss:60, canBreak:false, weakNote:"신법으로 흘리면 탁기가 크게 줄어든다!" },
        { id:"ts_dominion", name:"마교 성전 지배", belowHp:0.40, everyTurns:4, text:"마교 총단의 붉은 진법이 살아 움직이며 주위의 공기를 짓누른다!",
          dmgMult:2.9, sealTurns:1, breakReq:360, canBreak:true, stunOnBreak:true, defDrop:0.12, weakNote:"중앙의 혈석을 깨면 진법이 무너진다!" }
      ]
    },
    boss_taeheo_apex: {
      name:"태허무극천존", tier:8, realmTier:11, hp:63000000000, atk:60060000,
      exp:1200000000, silver:18000000, isBoss:true, isStoryBoss:true, _v10Direct:true, _v93Scaled:true,
      aggressive:true, sound:"qi", ultName:"태허 멸계신뇌", ultChance:0.0, taintPerTurn:9,
      shieldTriggers:[0.70, 0.40, 0.15], shieldRatio:0.11,
      drops:[
        { item:"구천혼원약", chance:1.0 }, { item:"태허절대단", chance:0.45 }, { item:"초월각성석", chance:1.0 },
        { item:"태허무극검", chance:0.20 }, { item:"태허천도포", chance:0.20 }, { item:"태허혼원옥패", chance:0.18 }, { item:"절대윤회지환", chance:0.18 }
      ],
      telegraphs:[
        { id:"th_thunder", name:"태허 멸계신뇌", everyTurns:3, text:"허공이 갈라지며 순백의 절대 뇌전이 천도 제단 위로 고인다!",
          dmgMult:3.2, taintGain:18, breakReq:420, canBreak:true, stopReflectTurns:2, weakNote:"간파·파쇄 시 반사 오라가 2턴간 멎는다!" },
        { id:"th_void", name:"성진 붕괴", hpTriggers:[0.70, 0.35], text:"별의 궤도가 뒤틀리며 사방의 법칙을 무너뜨리는 파동이 번진다!",
          dmgMult:2.2, gaugeLoss:90, taintGain:28, canBreak:false, weakNote:"파쇄 불가! 신법으로 허공의 빈틈을 밟아라!" },
        { id:"th_judgment", name:"절대 천도 심판", belowHp:0.35, everyTurns:4, text:"“경지의 끝을 증명하라.” 하늘 전체가 단 하나의 손바닥으로 응축된다!",
          dmgMult:3.4, sealTurns:1, breakReq:480, canBreak:true, stunOnBreak:true, defDrop:0.10, weakNote:"정중앙의 태극 매듭을 깨면 결정적 허점이 열린다!" }
      ]
    }
  });

  Object.assign(MURIM.BOSS_PITY_DROPS, {
    boss_potala_king:   { limit:3, items:["대륜금강장", "법왕가사포", "보리사리옥패"] },
    boss_tianshan_lord: { limit:4, items:["천산혈마도", "만마혈린갑", "천산빙정옥패"] },
    boss_taeheo_apex:   { limit:4, items:["태허무극검", "태허천도포", "태허혼원옥패"] }
  });

  Object.assign(MURIM.REGION_SPAWN_RULES, {
    desert:   { min:5, max:10, pool:["potala_r1","potala_r2","potala_r3","potala_r4"] },
    tianshan: { min:6, max:12, pool:["tianshan_r1","tianshan_r2","tianshan_r3","tianshan_r4"] },
    taeheo:   { min:6, max:14, pool:["taeheo_r1","taeheo_r2","taeheo_r3","taeheo_r4"] }
  });

  // 4) 기존 인접 방 양방향 출구 연결
  if (MURIM.ROOMS.sc_manor)  MURIM.ROOMS.sc_manor.exits["서"]  = "ds_gate";
  if (MURIM.ROOMS.ns_summit) MURIM.ROOMS.ns_summit.exits["동"] = "ts_road";
  if (MURIM.ROOMS.ab_trib)   MURIM.ROOMS.ab_trib.exits["북"]   = "th_rift";
  if (MURIM.ROOMS.dg_exp_5)  MURIM.ROOMS.dg_exp_5.exits["동"]  = "dg_exp_6";

  // 5) 신규 18개 방 추가 (76 → 94방, 좌표 충돌 없음)
  Object.assign(MURIM.ROOMS, {
    // 수련비경 6~8층 (초인·무극·절대자, 동쪽 확장)
    dg_exp_6: { region:"dungeon", name:"수련비경 6층(황사심마굴)", mx:660, my:72, safe:false, expDungeon:true, expMult:3.5, respawnMs:4500, exits:{ 서:"dg_exp_5", 동:"dg_exp_7" }, spawns:["potala_r1","potala_r2","potala_r3","potala_r4","potala_r5"], spawnRule:{ min:10, max:18, pool:["potala_r1","potala_r2","potala_r3","potala_r4","potala_r5"] }, desc:"[경험치 던전 · Lv.10,001~15,000 초인] 서역 밀교 무승 대군이 몰려드는 초인 전용 수련굴. (EXP ×3.5 · 리젠 4.5초)" },
    dg_exp_7: { region:"dungeon", name:"수련비경 7층(천산빙화진)", mx:825, my:72, safe:false, expDungeon:true, expMult:4.5, respawnMs:4000, exits:{ 서:"dg_exp_6", 동:"dg_exp_8" }, spawns:["tianshan_r2","tianshan_r3","tianshan_r4","tianshan_r5","tianshan_r6"], spawnRule:{ min:14, max:24, pool:["tianshan_r2","tianshan_r3","tianshan_r4","tianshan_r5","tianshan_r6"] }, desc:"[경험치 던전 · Lv.15,001~22,000 무극] 천산 빙혈 마교 대군이 몰아치는 무극 전용 수련진. (EXP ×4.5 · 리젠 4초)" },
    dg_exp_8: { region:"dungeon", name:"수련비경 8층(태허무한경)", mx:990, my:72, safe:false, expDungeon:true, expMult:6.0, respawnMs:3200, exits:{ 서:"dg_exp_7" }, spawns:["taeheo_r3","taeheo_r4","taeheo_r5","taeheo_r6","taeheo_r7"], spawnRule:{ min:18, max:30, pool:["taeheo_r3","taeheo_r4","taeheo_r5","taeheo_r6","taeheo_r7"] }, desc:"[경험치 던전 · Lv.22,001~30,000 절대자] 태허 신장 대군(최대 30체)이 쏟아지는 최종 수련경! (EXP ×6.0 · 리젠 3.2초)" },

    // 서역 사막 · 포달랍궁 (초인, 5방)
    ds_gate:   { region:"desert", name:"황사 관문",        mx:-825, my:72,   safe:false, exits:{ 동:"sc_manor", 북:"ds_canyon" }, spawns:["potala_r1","potala_r2"], spawnRule:{ min:4, max:8, pool:["potala_r1","potala_r1","potala_r2"] }, desc:"촉중 너머 끝없는 사막이 시작되는 관문. 서역 밀교 사미·수행승들이 순찰한다. (초인 초)" },
    ds_canyon: { region:"desert", name:"열풍 협곡",        mx:-825, my:0,    safe:false, exits:{ 남:"ds_gate", 북:"ds_tower" }, spawns:["potala_r2","potala_r3","potala_r4"], spawnRule:{ min:5, max:10, pool:["potala_r2","potala_r3","potala_r4"] }, desc:"붉은 모래바람이 깎아낸 협곡. 밀교 호법과 금강승들이 길을 가로막는다. (초인 중)" },
    ds_tower:  { region:"desert", name:"백탑 회랑",        mx:-825, my:-72,  safe:false, exits:{ 남:"ds_canyon", 북:"ds_plaza" }, spawns:["potala_r4","potala_r5"], spawnRule:{ min:6, max:12, pool:["potala_r4","potala_r4","potala_r5"] }, desc:"수십 기의 백탑이 줄지어 선 회랑. 금강승·대륜승의 범음이 울려 퍼진다. (초인 후)" },
    ds_plaza:  { region:"desert", name:"만다라 광장",      mx:-825, my:-144, safe:false, exits:{ 남:"ds_tower", 북:"ds_palace" }, spawns:["potala_r5","potala_r6","potala_r7"], spawnRule:{ min:7, max:14, pool:["potala_r5","potala_r6","potala_r7"] }, desc:"거대한 황금 만다라가 새겨진 광장. 포달랍궁 상좌·대승정이 집결해 있다. (초인 원만)" },
    ds_palace: { region:"desert", name:"포달랍궁 법왕전",  mx:-825, my:-216, safe:false, exits:{ 남:"ds_plaza" }, spawns:["boss_potala_king","potala_r6","potala_r7"], spawnRule:{ min:4, max:8, pool:["potala_r6","potala_r7"] }, desc:"서역 사막의 정점. [대륜법왕 파드마]가 황금 법륜 위에 좌정해 있다. (초인→무극 돌파 보스)" },

    // 천산 · 마교 총단 (무극, 5방)
    ts_road:    { region:"tianshan", name:"천산 빙설로",    mx:990, my:-1032, safe:false, exits:{ 서:"ns_summit", 북:"ts_gate" }, spawns:["tianshan_r1","tianshan_r2"], spawnRule:{ min:5, max:10, pool:["tianshan_r1","tianshan_r1","tianshan_r2"] }, desc:"북해 극빙절정 동쪽, 피와 눈이 뒤엉킨 천산 등반로다. (무극 초)" },
    ts_gate:    { region:"tianshan", name:"혈마교문",       mx:990, my:-1104, safe:false, exits:{ 남:"ts_road", 북:"ts_hall" }, spawns:["tianshan_r2","tianshan_r3","tianshan_r4"], spawnRule:{ min:6, max:12, pool:["tianshan_r2","tianshan_r3","tianshan_r4"] }, desc:"붉은 쇠사슬과 해골 깃발이 펄럭이는 천산 마교의 산문이다. (무극 중)" },
    ts_hall:    { region:"tianshan", name:"만마전 회랑",    mx:990, my:-1176, safe:false, exits:{ 남:"ts_gate", 북:"ts_vault" }, spawns:["tianshan_r4","tianshan_r5"], spawnRule:{ min:8, max:16, pool:["tianshan_r4","tianshan_r5"] }, desc:"피의 향이 진동하는 만마전 외랑. 천산 호법·빙마당주들이 진을 친다. (무극 후)" },
    ts_vault:   { region:"tianshan", name:"천마 석실",      mx:990, my:-1248, safe:false, exits:{ 남:"ts_hall", 북:"ts_sanctum" }, spawns:["tianshan_r5","tianshan_r6","tianshan_r7"], spawnRule:{ min:8, max:18, pool:["tianshan_r5","tianshan_r6","tianshan_r7"] }, desc:"옛 마교 교주들의 비급과 빙정이 잠든 석실. 장로·부교주가 지킨다. (무극 원만)" },
    ts_sanctum: { region:"tianshan", name:"마교 총단 성전", mx:990, my:-1320, safe:false, exits:{ 남:"ts_vault" }, spawns:["boss_tianshan_lord","tianshan_r6","tianshan_r7"], spawnRule:{ min:4, max:10, pool:["tianshan_r6","tianshan_r7"] }, desc:"천산 마교의 최종 성전. [천산혈마주]가 핏빛 마좌에 군림한다. (무극→절대자 돌파 보스)" },

    // 태허신전 (절대자, 5방)
    th_rift:   { region:"taeheo", name:"파계 균열",      mx:330, my:-1104, safe:false, exits:{ 남:"ab_trib", 북:"th_bridge" }, spawns:["taeheo_r1","taeheo_r2"], spawnRule:{ min:6, max:12, pool:["taeheo_r1","taeheo_r2"] }, desc:"천겁대 너머 갈라진 차원의 틈. 태허 수호령과 성진병사가 순찰한다. (절대자 초)" },
    th_bridge: { region:"taeheo", name:"허공 징검다리",  mx:330, my:-1176, safe:false, exits:{ 남:"th_rift", 북:"th_array" }, spawns:["taeheo_r2","taeheo_r3","taeheo_r4"], spawnRule:{ min:8, max:16, pool:["taeheo_r2","taeheo_r3","taeheo_r4"] }, desc:"허공 위에 떠 있는 돌다리. 천도집법과 파계신장이 길을 끊는다. (절대자 중)" },
    th_array:  { region:"taeheo", name:"태극성진",       mx:330, my:-1248, safe:false, exits:{ 남:"th_bridge", 북:"th_altar" }, spawns:["taeheo_r4","taeheo_r5"], spawnRule:{ min:10, max:20, pool:["taeheo_r4","taeheo_r5"] }, desc:"별빛과 음양이 교차하는 거대한 성진. 태극화신 대군이 에워싼다. (절대자 후)" },
    th_altar:  { region:"taeheo", name:"천도 제단",      mx:330, my:-1320, safe:false, exits:{ 남:"th_array", 북:"th_apex" }, spawns:["taeheo_r5","taeheo_r6","taeheo_r7"], spawnRule:{ min:12, max:24, pool:["taeheo_r5","taeheo_r6","taeheo_r7"] }, desc:"하늘의 법칙을 새긴 고대 제단. 구천신존과 태허수문신이 도사린다. (절대자 원만)" },
    th_apex:   { region:"taeheo", name:"태허신전 정점",  mx:330, my:-1392, safe:false, horde:{ min:14, max:26 }, exits:{ 남:"th_altar" }, spawns:["boss_taeheo_apex","taeheo_r6","taeheo_r7"], desc:"무림과 천도의 끝. [태허무극천존]이 절대자의 시험을 준비하고 있다. (최종 결전지)" }
  });

  if (MURIM.ROOMS.tw_entry) {
    MURIM.ROOMS.tw_entry.desc = "하늘 끝까지 솟아오른 백오십 층의 시련탑 앞마당. 1~100층(자연경) · 101~150층(초인·무극·절대자) 심층에 도전하며 해금한 층(10층 단위 체크포인트)으로 이동할 수 있다. (명령: 탑 <층수>)";
  }
  if (MURIM.ROOMS.tw_arena) {
    MURIM.ROOMS.tw_arena.desc = "강호 고수와 태허의 잔영이 끝없이 솟아나는 시련의 탑. 100층 정복 시 101~150층 심층이 열리며, 150층은 0.6초마다 최대 30체 무한 생성!";
  }

  // 6) 빠른 이동 목록 확장
  const V11_DESTS = [
    { id:"dg_exp_6",   region:"dungeon",  label:"수련비경 6층 (초인 · ×3.5)" },
    { id:"dg_exp_7",   region:"dungeon",  label:"수련비경 7층 (무극 · ×4.5)" },
    { id:"dg_exp_8",   region:"dungeon",  label:"수련비경 8층 (절대자 · ×6.0)" },
    { id:"ds_gate",    region:"desert",   label:"황사 관문 (초인 초)" },
    { id:"ds_tower",   region:"desert",   label:"백탑 회랑 (초인 후)" },
    { id:"ds_palace",  region:"desert",   label:"포달랍궁 법왕전 (대륜법왕)" },
    { id:"ts_road",    region:"tianshan", label:"천산 빙설로 (무극 초)" },
    { id:"ts_hall",    region:"tianshan", label:"만마전 회랑 (무극 후)" },
    { id:"ts_sanctum", region:"tianshan", label:"마교 총단 성전 (천산혈마주)" },
    { id:"th_rift",    region:"taeheo",   label:"파계 균열 (절대자 초)" },
    { id:"th_array",   region:"taeheo",   label:"태극성진 (절대자 후)" },
    { id:"th_apex",    region:"taeheo",   label:"태허신전 정점 (태허무극천존)" }
  ];
  for (const d of V11_DESTS) {
    if (!MURIM.QUICK_DESTS.some((x) => x.id === d.id)) MURIM.QUICK_DESTS.push(d);
  }
  const twEntryDest = MURIM.QUICK_DESTS.find((x) => x.id === "tw_entry");
  if (twEntryDest) twEntryDest.label = "무한의 탑 입구 (1~150층 안내 · 안전)";
  const twArenaDest = MURIM.QUICK_DESTS.find((x) => x.id === "tw_arena");
  if (twArenaDest) twArenaDest.label = "무한의 탑 도전 (1~150층 · 150층 무한)";

  // 7) 무한의 탑 101~150층 심층 확장 (1~99층 기존 수치 원형 보존)
  const _origGetTower = MURIM.getTowerFloorConfig;
  const _origFirstClear = MURIM.TOWER_FIRST_CLEAR;

  MURIM.TOWER_CONFIG = Object.assign({}, MURIM.TOWER_CONFIG, {
    maxFloor: 150,
    legacyEndlessFloor: 100,
    fastFloorStart: 135,
    endlessFloor: 150,
    checkpointStep: 10,
    endlessRespawnMs: 600,
    maxPool: 30,
    milestones150: [50, 100, 200, 500, 1000]
  });

  const DEEP_THEMES = [
    { min:101, max:115, realmTier:9,  label:"포달랍궁 심층",   sound:"palm",  ult:"만다라 멸겁윤",
      mobs:["밀교 금강승","포달랍궁 대륜승","포달랍궁 상좌","황사 심마영"], boss:"밀교 호법승왕" },
    { min:116, max:135, realmTier:10, label:"천산 마교 심층",  sound:"sword", ult:"천산 혈빙멸세",
      mobs:["천산 빙마당주","마교 천산장로","마교 부교주","천마 검혼"],   boss:"천산 혈마대장로" },
    { min:136, max:149, realmTier:11, label:"태허 성진 회랑",  sound:"qi",    ult:"태허 멸계신뇌",
      mobs:["태허 파계신장","태허 태극화신","태허 구천신존","태허 수문신"], boss:"구천 겁뢰화신" },
    { min:150, max:150, realmTier:11, label:"절대자의 옥좌",   sound:"qi",    ult:"절대 무극천벌",
      mobs:["무극 잔영","태허 수문신","구천 신존","절대 천도화신"],       boss:"태허 절대자" }
  ];

  MURIM.getTowerFloorConfig = function (floorInput) {
    const floor = Math.max(1, Math.min(150, Math.floor(Number(floorInput) || 1)));
    // 1~99층은 기존 v10.2 데이터 그대로 반환
    if (floor < 100) return _origGetTower(floor);
    // 100층은 수치 보존 + 보스 1체 처치 시 101층 해금 가능하도록 전환
    if (floor === 100) {
      const base100 = _origGetTower(100);
      base100.isEndless = false;
      base100.isFast = true;
      base100.goal = 1;
      base100.respawnMs = 1400;
      base100.poolMin = 18;
      base100.poolMax = 24;
      base100.dropMult = 1.0;
      if (base100.mobDef) base100.mobDef.towerUnlockNext = true;
      return base100;
    }

    const theme = DEEP_THEMES.find((t) => floor >= t.min && floor <= t.max) || DEEP_THEMES[DEEP_THEMES.length - 1];
    const isEndless = floor === 150;
    const isFast = floor >= 135;
    const isBossFloor = (floor % 10 === 0 || floor === 115 || floor === 135);

    const p = (floor - 100) / 50;
    // 100F(862.5만) → 115F(8,559만) → 135F(18.2억) → 150F(181억 / 보스 1,304억)
    const hpBase  = Math.round(8625000 * Math.pow(2100, p));
    const atkBase = Math.round(224000  * Math.pow(120, p));
    const expBase = Math.round(1080000 * Math.pow(250, p));
    const silBase = Math.round(35200   * Math.pow(80, p));

    let respawnMs, poolMin, poolMax;
    if (isEndless) {
      respawnMs = 600;
      poolMin = 30;
      poolMax = 30;
    } else if (isFast) {
      respawnMs = Math.max(1200, 2200 - (floor - 135) * 65);
      poolMin = 20;
      poolMax = 28;
    } else if (floor >= 116) {
      respawnMs = Math.max(2400, 3800 - (floor - 116) * 70);
      poolMin = 14;
      poolMax = 22;
    } else {
      respawnMs = Math.max(3800, 4800 - (floor - 101) * 65);
      poolMin = 10;
      poolMax = 18;
    }

    const tierDrops = floor <= 115
      ? [{ item:"보리청정단", chance:0.18 }, { item:"초월각성석", chance:0.09 }, { item:"대륜금강장", chance:0.028 }, { item:"법왕가사포", chance:0.028 }, { item:"보리사리옥패", chance:0.024 }, { item:"대륜반야장비급", chance:0.03 }]
      : floor <= 135
        ? [{ item:"보리청정단", chance:0.20 }, { item:"초월각성석", chance:0.13 }, { item:"천산혈마도", chance:0.025 }, { item:"만마혈린갑", chance:0.025 }, { item:"혈마무애지환", chance:0.022 }, { item:"혈해무애공비급", chance:0.028 }]
        : [{ item:"구천혼원약", chance:0.18 }, { item:"초월각성석", chance:0.18 }, { item:"태허무극검", chance:0.022 }, { item:"태허천도포", chance:0.022 }, { item:"태허혼원옥패", chance:0.02 }, { item:"절대윤회지환", chance:0.02 }];

    const bossDrops = isBossFloor ? [
      ...tierDrops.map((d) => ({ item: d.item, chance: Math.min(0.85, d.chance * 2.4) })),
      { item: floor >= 136 ? "태허절대단" : floor >= 116 ? "천산혈정단" : "법왕사리단", chance: 0.45 }
    ] : [];

    const bossTelegraphs = isBossFloor ? [
      { id:`tw_tg1_${floor}`, name:theme.ult, everyTurns:3, text:`[${theme.boss}]의 절대 기운이 전층을 뒤흔든다!`,
        dmgMult: isEndless ? 3.3 : 2.9, taintGain: floor >= 136 ? 20 : 12,
        breakReq: 220 + Math.round((floor - 100) * 5.2), canBreak:true, weakNote:"신법 간파 또는 강공 파쇄로 틈을 열어라!" },
      { id:`tw_tg2_${floor}`, name:"심층 천압", belowHp:0.45, everyTurns:4, text:"층 전체의 성압이 폭발 직전으로 응축된다!",
        dmgMult: isEndless ? 3.5 : 2.8, gaugeLoss: isEndless ? 75 : 45, canBreak:false, weakNote:"파쇄 불가! 신법으로 흘려내라!" }
    ] : [];

    return {
      floor,
      themeLabel: theme.label,
      tier: 8,
      realmTier: theme.realmTier,
      isBossFloor,
      isFast,
      isEndless,
      goal: isEndless ? 0 : (isBossFloor ? 1 : MURIM.TOWER_CONFIG.regularGoal),
      respawnMs,
      poolMin,
      poolMax,
      dropMult: isEndless ? MURIM.TOWER_CONFIG.endlessDropMult : 1.0,
      mobId: `tw_mob_${floor}`,
      bossId: `tw_boss_${floor}`,
      mobDef: {
        name: `${theme.mobs[floor % theme.mobs.length]} (${floor}층)`,
        tier: 8,
        realmTier: theme.realmTier,
        hp: hpBase,
        atk: atkBase,
        exp: expBase,
        silver: silBase,
        isBoss: false,
        isTowerMob: true,
        towerFloor: floor,
        _v10Direct: true,
        _v93Scaled: true,
        aggressive: true,
        sound: theme.sound,
        ultName: theme.ult,
        ultChance: 0.24,
        drops: tierDrops
      },
      bossDef: isBossFloor ? {
        name: `[수문장] ${theme.boss} (${floor}층)`,
        tier: 8,
        realmTier: theme.realmTier,
        hp: Math.round(hpBase * (isEndless ? 7.2 : 6.0)),
        atk: Math.round(atkBase * 1.65),
        exp: Math.round(expBase * 6.5),
        silver: Math.round(silBase * 7.0),
        isBoss: true,
        isTowerMob: true,
        isTowerBoss: true,
        towerFloor: floor,
        _v10Direct: true,
        _v93Scaled: true,
        aggressive: true,
        sound: theme.sound,
        ultName: theme.ult,
        ultChance: 0.0,
        taintPerTurn: floor >= 136 ? 7 : 5,
        drops: bossDrops,
        telegraphs: bossTelegraphs
      } : null
    };
  };

  MURIM.TOWER_FIRST_CLEAR = function (floor) {
    const f = Math.max(1, Math.min(150, Math.floor(Number(floor) || 1)));
    if (f <= 100) return _origFirstClear(f);
    const isBoss = (f % 10 === 0 || f === 115 || f === 135);
    const exp = Math.round(120 * Math.pow(1.135, 100) * Math.pow(1.082, f - 100) * (isBoss ? 2.5 : 1.0));
    const silver = Math.round(120 * Math.pow(1.075, 100) * Math.pow(1.062, f - 100) * (isBoss ? 2.5 : 1.0));
    const items = [
      { name:"정련석", qty: (isBoss ? 30 : 12) + Math.floor((f - 100) / 5) * 2 }
    ];
    if (isBoss || f % 5 === 0) items.push({ name:"무학심득", qty: (isBoss ? 40 : 14) + Math.floor((f - 100) / 10) * 8 });
    if (isBoss) items.push({ name:"초월각성석", qty: 3 + Math.floor((f - 100) / 10) });
    if (f === 110) items.push({ name:"보리청정단", qty:3 }, { name:"대륜금강장", qty:1 });
    if (f === 115) items.push({ name:"법왕사리단", qty:1 }, { name:"법왕가사포", qty:1 });
    if (f === 120) items.push({ name:"대륜반야장비급", qty:1 }, { name:"밀교대일진기비급", qty:1 });
    if (f === 130) items.push({ name:"천산혈마도", qty:1 }, { name:"천산혈정단", qty:1 });
    if (f === 135) items.push({ name:"만마혈린갑", qty:1 }, { name:"혈해무애공비급", qty:1 });
    if (f === 140) items.push({ name:"구천혼원약", qty:4 }, { name:"구천신관", qty:1 });
    if (f === 145) items.push({ name:"태허절대단", qty:1 }, { name:"무극파천호완", qty:1 });
    if (f === 150) items.push({ name:"태허무극검", qty:1 }, { name:"태허천도포", qty:1 }, { name:"태허혼원옥패", qty:1 }, { name:"절대윤회지환", qty:1 });
    return { exp, silver, items };
  };

  // 8) 강호안내서(GUIDE) 갱신
  if (MURIM.GUIDE) {
    MURIM.GUIDE.skills.push(
      { name:"대륜반야장",   side:"정파·서역", grade:"절기 권법 · 1~12성", desc:"포달랍궁 법왕 절기. 광역 파쇄 특화(최대 30체)." },
      { name:"밀교대일진기", side:"정파·서역", grade:"절기 기공 · 1~12성", desc:"호신강기와 탁기 정화를 동시에 수행하는 밀교 진기." },
      { name:"금강불괴보",   side:"공용·서역", grade:"절기 신법 · 1~12성", desc:"회피·간파·반격 특화 서역 신법." },
      { name:"빙혈천산도",   side:"사파·천산", grade:"절기 검도 · 1~12성", desc:"내상·기폭 특화 천산 마교 도법(최대 30체)." },
      { name:"만마귀종신법", side:"사파·천산", grade:"신공 신법 · 1~12성", desc:"최상위 회피 45%·간파·기폭 연계 마신보." },
      { name:"혈해무애공",   side:"사파·천산", grade:"신공 흡혈 · 1~12성", desc:"흡성대법 상위 다수전 흡혈 신공(최대 30체)." }
    );
    MURIM.GUIDE.commands.unshift(
      { name:"초월 각성 (초월 I~III)", usage:"초월 <무공명> (무공 탭 [초월] 버튼)", desc:"12성 대성 무공에 무학심득·초월각성석·은량을 투자해 위력을 최대 ×2.10으로 각성시킵니다." }
    );
    MURIM.GUIDE.events.unshift({
      name:"v11.0 초인·무극·절대자 확장 (Lv.30,000 · 94방 · 무한의 탑 150층)",
      meta:"포달랍궁 · 천산 마교 · 태허신전 · 수련비경 6~8층 · 무공 30종 · 초월 각성",
      desc:"자연경 위에 초인(10001~15000)·무극(15001~22000)·절대자(22001~30000) 경지를 추가하고, 서역 사막·포달랍궁, 천산·마교 총단, 태허신전 3대 권역(15방)과 수련비경 6~8층, R9~R11 전용 8슬롯 세트 3종, 신규 무공 6종(총 30종), 초월 I~III 각성, 무한의 탑 101~150층(150층 0.6초 30체 무한 생성)을 확장했습니다."
    });
  }
})();
// ============================================================================
// v11.1 밸런스·만렙 각성 패치 (A·B·A):
//  - EXP 곡선 완화: R0~R2 ×2.5, R3~R8 ×6.0, R9~R10 ×3.5, R11 ×5.0
//    (R9 포달랍궁 EXP ×2.5, R10 천산 EXP ×1.5 보정으로 경지 간 단조 증가)
//  - 수련비경 배율 정상화: 2.5~6.0× → 1.5~2.5×
//  - 만렙(Lv.30,000) 보상(B안 ×5.0배) + 극의 정진 20단계(A안 +5%/단) 설정 내장
// ============================================================================
(function () {
  MURIM.APP_VERSION = "v11.1";

  // 1) 경지별 필요 경험치 곡선 완화 (Option A)
  const CURVE_MULT = {
    0: 2.5, 1: 2.5, 2: 2.5,
    3: 6.0, 4: 6.0, 5: 6.0, 6: 6.0, 7: 6.0, 8: 6.0,
    9: 3.5, 10: 3.5, 11: 5.0
  };
  for (const r of MURIM.REALMS) {
    if (CURVE_MULT[r.id]) {
      r.tierBaseExp = Math.round(r.tierBaseExp * CURVE_MULT[r.id]);
    }
  }

  // 2) R9/R10 몬스터 EXP 단조 보정 (기존 R7 마교/빙궁보다 낮았던 R9 역전 현상 수정)
  for (const [id, m] of Object.entries(MURIM.MONSTERS)) {
    if (id.startsWith("potala_") || id === "boss_potala_king") {
      m.exp = Math.round(m.exp * 2.5);
    } else if (id.startsWith("tianshan_") || id === "boss_tianshan_lord") {
      m.exp = Math.round(m.exp * 1.5);
    }
  }

  // 3) 수련비경 배율 조정 (2.5~6.0x → 1.5~2.5x) & 방/빠른이동 설명 동기화
  const DG_PATCH = {
    dg_exp_1: { mult: 1.5, desc: "[경험치 던전 · Lv.1~99] 저잣거리 건달 무리가 끝없이 몰려오는 초급 수련장. (EXP ×1.5 · 리젠 5초)", label: "수련비경 1층 (Lv.1~99 · ×1.5)" },
    dg_exp_2: { mult: 1.5, desc: "[경험치 던전 · Lv.100~699] 흑풍채 졸개~총관이 출현하는 중급 수련장. (EXP ×1.5 · 리젠 5초)", label: "수련비경 2층 (Lv.100~699 · ×1.5)" },
    dg_exp_3: { mult: 1.5, desc: "[경험치 던전 · Lv.700~1999] 독사단 살수·집사~당주·장로·단주가 밀집한 상급 수련장. (EXP ×1.5 · 리젠 5초)", label: "수련비경 3층 (Lv.700~1999 · ×1.5)" },
    dg_exp_4: { mult: 1.5, desc: "[경험치 던전 · Lv.2000~9999] 종남파 일대제자·검각고수~장로·장문인이 포진한 현경~생사경 수련장. (EXP ×1.5 · 리젠 5초)", label: "수련비경 4층 (Lv.2000~9999 · ×1.5)" },
    dg_exp_5: { mult: 1.8, desc: "[경험치 던전 · Lv.8501~10000 자연경] 마교 혈마무사~혈마장로 대군이 쏟아지는 자연경 비경. (EXP ×1.8 · 리젠 5초)", label: "수련비경 5층 (자연경 · ×1.8)" },
    dg_exp_6: { mult: 2.0, desc: "[경험치 던전 · Lv.10,001~15,000 초인] 서역 밀교 무승 대군이 몰려드는 초인 수련굴. (EXP ×2.0 · 리젠 4.5초)", label: "수련비경 6층 (초인 · ×2.0)" },
    dg_exp_7: { mult: 2.2, desc: "[경험치 던전 · Lv.15,001~22,000 무극] 천산 빙혈 마교 대군이 몰아치는 무극 수련진. (EXP ×2.2 · 리젠 4초)", label: "수련비경 7층 (무극 · ×2.2)" },
    dg_exp_8: { mult: 2.5, desc: "[경험치 던전 · Lv.22,001~30,000 절대자] 태허 신장 대군(최대 30체)이 쏟아지는 최종 수련경. (EXP ×2.5 · 리젠 3.2초)", label: "수련비경 8층 (절대자 · ×2.5)" }
  };
  for (const [rid, patch] of Object.entries(DG_PATCH)) {
    if (MURIM.ROOMS[rid]) {
      MURIM.ROOMS[rid].expMult = patch.mult;
      MURIM.ROOMS[rid].desc = patch.desc;
    }
    const qd = MURIM.QUICK_DESTS.find((d) => d.id === rid);
    if (qd) qd.label = patch.label;
  }

  // 4) 만렙(Lv.30,000) 보상(B안 ×5.0) & 극의 정진(A안 20단계 +5%/단) 설정
  MURIM.MAX_LV_REWARD_CONFIG = {
    reqLevel: 30000,
    dmgMult: 5.0,
    dmgTakenMult: 0.85,
    jucheonAdd: 0.25,
    title: "만고절대자",
    firstSilver: 5000000,
    firstItems: [
      { name: "초월각성석", qty: 100 },
      { name: "무학심득",   qty: 500 },
      { name: "정련석",     qty: 500 },
      { name: "태허절대단", qty: 5 }
    ],
    apex: {
      maxRank: 20,
      perRankDmgPct: 0.05,
      baseExp: 100000000000,
      stepExp: 25000000000,
      overflowExp: 250000000000,
      rankRewards: { stones: 20, shards: 15, awaken: 3 },
      overflowRewards: { stones: 30, shards: 20, awaken: 5 }
    }
  };

  // 5) 강호안내서(GUIDE) 갱신
  if (MURIM.GUIDE) {
    MURIM.GUIDE.commands.unshift(
      { name: "비급개방 구간 선택 창", usage: "/비급 개방 | 버튼 클릭", desc: "자연경 입문~원만·초인·무극·절대자·만렙(Lv.30,000) 6개 구간 중 원하는 단계를 선택해 즉시 테스트/플레이할 수 있습니다." },
      { name: "만렙 각성 & 극의 정진", usage: "정진 | 만렙", desc: "Lv.30,000 도달 시 최종 피해 ×5.0·받는 피해 -15%·주천 +25% 각성이 개방되며, 초과 경험치는 극의 정진(최대 20단·피해 추가 +100%) 및 재료 환원으로 누적됩니다." }
    );
    MURIM.GUIDE.events.unshift({
      name: "v11.1 레벨 속도 완화 · 만렙(Lv.30,000) ×5.0 각성 · 극의 정진 · 비급개방 선택 창",
      meta: "EXP 곡선 A안 · 만렙 피해 ×5.0(B안) · 극의 정진 20단(A안) · 6구간 선택 모달",
      desc: "경지별 EXP 곡선 완화(2.5~6×), 수련비경 배율 정상화(1.5~2.5×), 살기 EXP 완화(+3%/스택), 동시 렙업 20캡, 저계급 감쇠를 적용했습니다. Lv.30,000 달성 시 최종 피해 ×5.0배·받피 -15%·주천 +25%·기념 보상과 극의 정진 20단계가 활성화되며, 비급개방 시 자연경 이후 6개 구간을 선택하는 창이 열립니다."
    });
  }
})();
// ============================================================================
// v11.2 윤회(World Tier) · 천외천 4방(94→98방) · 무한의 탑 151층~∞ 패치
//  - B안(1A·2A·3A): 현재 94방 차원 배율 전환 + 천외천 4방 + 탑 151층+ 절차적 무한 확장
//  - JS 안전 정수 보호: 차원 0~5차 완만 곡선 → 6차+ 선형 증가, 최대 99차 클램프
// ============================================================================
(function () {
  MURIM.APP_VERSION = "v11.2";
  MURIM.SCHEMA_VERSION = 12;

  const WT_HP_CURVE  = [1.0, 2.8, 6.0, 11.0, 18.0, 28.0];
  const WT_ATK_CURVE = [1.0, 1.55, 2.2, 3.0, 3.9, 5.0];
  const WT_NAMES     = ["현계", "선계", "천외", "혼원", "태상", "무한"];
  MURIM.WORLD_TIER_CONFIG = {
    maxTierCap: 99,
    hpMult: (t) => {
      const n = Math.max(0, Math.min(99, Math.floor(Number(t) || 0)));
      return n < WT_HP_CURVE.length ? WT_HP_CURVE[n] : +(28.0 + (n - 5) * 12.0).toFixed(2);
    },
    atkMult: (t) => {
      const n = Math.max(0, Math.min(99, Math.floor(Number(t) || 0)));
      return n < WT_ATK_CURVE.length ? WT_ATK_CURVE[n] : +(5.0 + (n - 5) * 1.1).toFixed(2);
    },
    expMult: (t) => {
      const n = Math.max(0, Math.min(99, Math.floor(Number(t) || 0)));
      return +(1.0 + n * 0.45).toFixed(2);
    },
    silverMult: (t) => {
      const n = Math.max(0, Math.min(99, Math.floor(Number(t) || 0)));
      return +(1.0 + n * 0.35).toFixed(2);
    },
    dropBoost: (t) => {
      const n = Math.max(0, Math.min(99, Math.floor(Number(t) || 0)));
      return +(1.0 + Math.min(2.0, n * 0.12)).toFixed(2);
    },
    tierName: (t) => {
      const n = Math.max(0, Math.floor(Number(t) || 0));
      return n < WT_NAMES.length - 1 ? `${WT_NAMES[n]}(${n}차)` : `무한(${n}차)`;
    }
  };

  MURIM.REBIRTH_CONFIG = {
    reqLevel: 30000,
    basePoints: 10,
    perks: [
      { id:"atk",  name:"무극 화력", desc:"최종 피해 +15%/Lv",                        maxLv:50, valPerLv:0.15, cost:(lv)=> 2 + Math.floor(lv / 2) },
      { id:"def",  name:"금강 불멸", desc:"최대 기혈 +10% · 받피 -1%/Lv (최대 -40%)", maxLv:40, valPerLv:0.10, cost:(lv)=> 2 + Math.floor(lv / 2) },
      { id:"exp",  name:"개안(悟性)", desc:"전 구간 EXP 획득 +25%/Lv",                 maxLv:40, valPerLv:0.25, cost:(lv)=> 2 + Math.floor(lv / 2) },
      { id:"luck", name:"기연(福緣)", desc:"드랍·환원 재료 획득 +15%/Lv",              maxLv:40, valPerLv:0.15, cost:(lv)=> 2 + Math.floor(lv / 2) }
    ]
  };

  Object.assign(MURIM.REGIONS, {
    cheonwoe: { name:"천외천", color:"#f43f5e", labelX:165, labelY:-1536 }
  });
  Object.assign(MURIM.REGION_ENV, {
    cheonwoe: { qiType:"혼원 윤회기", taintRate:5 }
  });
  Object.assign(MURIM.REGION_SPAWN_RULES, {
    cheonwoe: { min:8, max:16, pool:["cw_r1","cw_r2","cw_r3","cw_r4"] }
  });

  const CW_TITLES = ["천외 수호병","천외 성해무사","혼원 집법신장","태상 금위사","혼원 성군","태상 대제","천외 도주"];
  const CW_DROPS = [
    { item:"태상혼원약", chance:0.22 }, { item:"초월각성석", chance:0.22 },
    { item:"혼원태상검", chance:0.02 }, { item:"천외태상포", chance:0.02 },
    { item:"성해옥패",   chance:0.02 }, { item:"윤회태상지환", chance:0.02 }
  ];
  MURIM.MOB_RANKS.forEach((rk, idx) => {
    MURIM.MONSTERS[`cw_${rk.key}`] = {
      name: CW_TITLES[idx],
      tier: 8,
      realmTier: 11,
      hp: Math.round(500000000 * rk.hpM),
      atk: Math.round(16000000 * Math.min(2.1, 0.85 + idx * 0.21)),
      exp: Math.round(45000000 * rk.expM),
      silver: Math.round(3500000 * rk.silM),
      isBoss: false,
      aggressive: true,
      _v10Direct: true,
      _v93Scaled: true,
      sound: idx >= 4 ? "qi" : "sword",
      ultName: "혼원 파천격",
      ultChance: 0.25,
      drops: CW_DROPS
    };
  });

  MURIM.MONSTERS.boss_cheonwoe_lord = {
    name:"태상혼원제존", tier:8, realmTier:11, hp:300000000000, atk:49400000,
    exp:5000000000, silver:60000000, isBoss:true, isStoryBoss:true, _v10Direct:true, _v93Scaled:true,
    aggressive:true, sound:"qi", ultName:"윤회 멸세진", ultChance:0.0, taintPerTurn:10,
    shieldTriggers:[0.70, 0.40, 0.15], shieldRatio:0.12,
    drops:[
      { item:"태상혼원약", chance:1.0 }, { item:"태허절대단", chance:0.65 }, { item:"초월각성석", chance:1.0 },
      { item:"혼원태상검", chance:0.22 }, { item:"천외태상포", chance:0.22 },
      { item:"성해옥패",   chance:0.20 }, { item:"윤회태상지환", chance:0.20 }
    ],
    telegraphs:[
      { id:"cw_seal", name:"윤회 개벽검", everyTurns:3, text:"천외의 옥좌 뒤에서 수백 개의 차원 고리가 맞물리며 내려꽂힌다!",
        dmgMult:3.2, taintGain:20, breakReq:520, canBreak:true, stopReflectTurns:2, weakNote:"고리의 교차점을 강공으로 파쇄하라!" },
      { id:"cw_void", name:"혼원 성해 붕괴", hpTriggers:[0.70, 0.35], text:"별의 바다 전체가 소용돌이치며 숨통과 진기를 함께 앗아간다!",
        dmgMult:2.3, gaugeLoss:100, taintGain:30, canBreak:false, weakNote:"파쇄 불가! 신법으로 흘려내라!" },
      { id:"cw_verdict", name:"태상 절대 판결", belowHp:0.35, everyTurns:4, text:"“윤회의 끝을 넘어 설 자격이 있는가.” 모든 빛이 한 점으로 모인다!",
        dmgMult:3.6, sealTurns:1, breakReq:580, canBreak:true, stunOnBreak:true, defDrop:0.12, weakNote:"정중앙의 광점을 부수면 결정적 허점이 열린다!" }
    ]
  };

  MURIM.BOSS_PITY_DROPS.boss_cheonwoe_lord = {
    limit: 3, items: ["혼원태상검", "천외태상포", "성해옥패", "윤회태상지환"]
  };

  if (MURIM.ROOMS.th_apex) {
    MURIM.ROOMS.th_apex.exits["북"] = "cw_gate";
  }

  Object.assign(MURIM.ROOMS, {
    cw_gate:   { region:"cheonwoe", name:"천외천 관문", mx:330, my:-1464, safe:false, reqRebirth:1, exits:{ 남:"th_apex", 북:"cw_sea" },   spawns:["cw_r1","cw_r2"], spawnRule:{ min:6, max:12, pool:["cw_r1","cw_r2"] }, desc:"[윤회 1차+ 해금] 태허신전 너머 차원의 틈을 지나 닿은 천외천 입구다. 현재 차원(World Tier) 배율이 그대로 적용된다." },
    cw_sea:    { region:"cheonwoe", name:"혼원 성해",   mx:330, my:-1536, safe:false, reqRebirth:1, exits:{ 남:"cw_gate", 북:"cw_hall" },  spawns:["cw_r2","cw_r3","cw_r4"], spawnRule:{ min:8, max:16, pool:["cw_r2","cw_r3","cw_r4"] }, desc:"[윤회 1차+] 흩어진 별빛과 혼원의 기류가 교차하는 성해다. 중급~상급 천외 신장들이 몰려든다." },
    cw_hall:   { region:"cheonwoe", name:"태상 신궁",   mx:330, my:-1608, safe:false, reqRebirth:1, exits:{ 남:"cw_sea",  북:"cw_throne" }, spawns:["cw_r5","cw_r6","cw_r7"], spawnRule:{ min:10, max:18, pool:["cw_r5","cw_r6","cw_r7"] }, desc:"[윤회 1차+] 윤회의 기록이 새겨진 태상 신궁 본전. 천외 도주와 태상 대제가 길을 막는다." },
    cw_throne: { region:"cheonwoe", name:"천외 옥좌",   mx:330, my:-1680, safe:false, reqRebirth:1, horde:{ min:10, max:18 }, exits:{ 남:"cw_hall" }, spawns:["boss_cheonwoe_lord","cw_r6","cw_r7"], desc:"[윤회 최종 결전지] 천외태상 세트와 대량의 초월각성석을 품은 [태상혼원제존]이 옥좌에 좌정해 있다." }
  });

  const CW_DESTS = [
    { id:"cw_gate",   region:"cheonwoe", label:"천외천 관문 (윤회 1차+)" },
    { id:"cw_hall",   region:"cheonwoe", label:"태상 신궁 (윤회 정예)" },
    { id:"cw_throne", region:"cheonwoe", label:"천외 옥좌 (태상혼원제존)" }
  ];
  for (const d of CW_DESTS) {
    if (!MURIM.QUICK_DESTS.some((x) => x.id === d.id)) MURIM.QUICK_DESTS.push(d);
  }

  const _origGetTowerV11 = MURIM.getTowerFloorConfig;
  const _origFirstClearV11 = MURIM.TOWER_FIRST_CLEAR;

  MURIM.TOWER_CONFIG = Object.assign({}, MURIM.TOWER_CONFIG, {
    maxFloor: 150,
    infiniteCap: 9999,
    endlessFloor: 150,
    rebirthUnlock151: 1,
    checkpointStep: 10
  });

  const INF_MOBS = ["천외 잔영","혼원 신장","윤회 화신","태상 수호령"];
  MURIM.getTowerFloorConfig = function (floorInput) {
    const floor = Math.max(1, Math.min(9999, Math.floor(Number(floorInput) || 1)));
    if (floor <= 150) return _origGetTowerV11(floor);

    const df = floor - 150;
    const isBossFloor = (floor % 10 === 0);
    const hpBase  = Math.round(18112500000 * (1 + df * 0.14 + (df / 100) * 1.2));
    const atkBase = Math.round(26880000 * (1 + df * 0.045));
    const expBase = Math.round(270000000 * (1 + df * 0.08));
    const silBase = Math.round(2816000 * (1 + df * 0.06));
    const respawnMs = Math.max(900, 2000 - Math.min(1100, df * 10));

    const tierDrops = [
      { item:"태상혼원약", chance:0.20 },
      { item:"초월각성석", chance:0.22 },
      { item:"혼원태상검", chance:0.02 },
      { item:"천외태상포", chance:0.02 },
      { item:"성해옥패",   chance:0.018 },
      { item:"윤회태상지환", chance:0.018 }
    ];
    const bossDrops = isBossFloor ? [
      ...tierDrops.map((d) => ({ item:d.item, chance:Math.min(0.85, d.chance * 2.5) })),
      { item:"태허절대단", chance:0.55 }
    ] : [];

    const bossTelegraphs = isBossFloor ? [
      { id:`tw_inf1_${floor}`, name:"혼원 파계뇌", everyTurns:3, text:`[천외 수문장]의 기운이 ${floor}층을 찢어 놓을 듯 몰아친다!`,
        dmgMult:3.2, taintGain:18, breakReq:500 + Math.min(400, df * 2), canBreak:true, weakNote:"신법 간파 또는 강공 파쇄!" },
      { id:`tw_inf2_${floor}`, name:"무한 심연압", belowHp:0.45, everyTurns:4, text:"층 전체의 혼원 성압이 한꺼번에 터져 나온다!",
        dmgMult:3.5, gaugeLoss:80, canBreak:false, weakNote:"파쇄 불가! 신법으로 흘려내라!" }
    ] : [];

    return {
      floor,
      themeLabel: `천외 심연 ${floor}층`,
      tier: 8,
      realmTier: 11,
      isBossFloor,
      isFast: true,
      isEndless: false,
      isInfiniteFloor: true,
      goal: isBossFloor ? 1 : 10,
      respawnMs,
      poolMin: 20,
      poolMax: 28,
      dropMult: 1.0,
      mobId: `tw_mob_${floor}`,
      bossId: `tw_boss_${floor}`,
      mobDef: {
        name: `${INF_MOBS[floor % INF_MOBS.length]} (${floor}층)`,
        tier: 8, realmTier: 11, hp: hpBase, atk: atkBase, exp: expBase, silver: silBase,
        isBoss: false, isTowerMob: true, towerFloor: floor, _v10Direct: true, _v93Scaled: true,
        aggressive: true, sound: "qi", ultName: "혼원 천벌격", ultChance: 0.25, drops: tierDrops
      },
      bossDef: isBossFloor ? {
        name: `[심연 수문장] 태상 화신 (${floor}층)`,
        tier: 8, realmTier: 11, hp: Math.round(hpBase * 7.2), atk: Math.round(atkBase * 1.45),
        exp: Math.round(expBase * 6.5), silver: Math.round(silBase * 7.0),
        isBoss: true, isTowerMob: true, isTowerBoss: true, towerFloor: floor,
        _v10Direct: true, _v93Scaled: true, aggressive: true, sound: "qi",
        ultName: "천외 멸계뢰", ultChance: 0.0, taintPerTurn: 8, drops: bossDrops, telegraphs: bossTelegraphs
      } : null
    };
  };

  MURIM.TOWER_FIRST_CLEAR = function (floor) {
    const f = Math.max(1, Math.min(9999, Math.floor(Number(floor) || 1)));
    if (f <= 150) return _origFirstClearV11(f);
    const df = f - 150;
    const isBoss = (f % 10 === 0);
    const exp = Math.round(2500000000 * (1 + df * 0.08) * (isBoss ? 2.5 : 1.0));
    const silver = Math.round(5000000 * (1 + df * 0.06) * (isBoss ? 2.5 : 1.0));
    const items = [
      { name:"정련석",     qty: (isBoss ? 40 : 18) + Math.min(120, Math.floor(df / 5) * 2) },
      { name:"무학심득",   qty: (isBoss ? 50 : 18) + Math.min(120, Math.floor(df / 5) * 2) },
      { name:"초월각성석", qty: (isBoss ? 12 : 4)  + Math.min(60, Math.floor(df / 10) * 2) }
    ];
    if (isBoss) items.push({ name:"태상혼원약", qty:3 });
    return { exp, silver, items, rebirthPoints: isBoss ? 1 : 0 };
  };

  if (MURIM.GUIDE) {
    MURIM.GUIDE.commands.unshift(
      { name:"윤회(환생) · 영근 투자 · 차원 전환", usage:"윤회 | 영근 | 차원 <숫자>", desc:"Lv.30,000 도달 후 윤회(1A 계승)를 실행해 영근(10+정진단계)을 얻고, 4대 패시브 강화 및 98방 차원 난이도 전환·천외천 4방·탑 151층+ 무한 등반을 해금합니다." }
    );
    MURIM.GUIDE.events.unshift({
      name:"v11.2 B안 확장 — 윤회(World Tier) · 천외천 4방(98방) · 탑 151층~∞",
      meta:"인스턴스 배율 분리 · 1A 계승 · 2A 윤회1차 해금 · 3A 비급개방 프리셋 2종 추가",
      desc:"현재 98방 전체에 차원(World Tier) 난이도 배율을 원본 데이터 오염 없이 인스턴스 단위로 적용합니다. 윤회 1차 달성 시 태허신전 북쪽 [천외천 4방]과 [무한의 탑 151층~∞(10층마다 영근 +1)]가 열리며, 상단 [윤회] 창에서 영근 패시브 4종(무극화력·금강불멸·개안·기연)을 영구 강화할 수 있습니다."
    });
  }
})();
