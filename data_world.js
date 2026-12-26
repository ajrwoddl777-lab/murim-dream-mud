window.MURIM = window.MURIM || {};

MURIM.APP_VERSION = "v8.2";
MURIM.SAVE_KEY = "murim_dream_v8";
MURIM.LEGACY_SAVE_KEY = "murim_dream_20rooms_v6";
MURIM.OPPOSITE_DIR = { 북:"남", 남:"북", 동:"서", 서:"동" };

MURIM.SECTS = {
  none:  { name:"무문파",   side:"none",  atkMult:1.0,  healMult:1.0 },
  ortho: { name:"화산정파", side:"ortho", atkMult:1.12, healMult:1.15 },
  evil:  { name:"무극사파", side:"evil",  atkMult:1.24, healMult:0.92 }
};

MURIM.REGIONS = {
  luoyang:{ name:"낙양성",   ox:0,    oy:0,    color:"#fbbf24" },
  huashan:{ name:"화산파",   ox:-360, oy:-80,  color:"#38bdf8" },
  sichuan:{ name:"사천촉중", ox:360,  oy:-40,  color:"#34d399" },
  jianghu:{ name:"강호외곽", ox:0,    oy:-240, color:"#c084fc" },
  abyss:  { name:"명경심연", ox:0,    oy:220,  color:"#f87171" }
};

MURIM.REALMS = [
  { id:0, name:"삼류(三流)",     reqExp:0,     maxHp:110,  maxMp:70,   atkBonus:4,   defBonus:2,  quest:null },
  { id:1, name:"이류(二流)",     reqExp:260,   maxHp:200,  maxMp:140,  atkBonus:12,  defBonus:6,  quest:null },
  { id:2, name:"일류(一流)",     reqExp:780,   maxHp:340,  maxMp:240,  atkBonus:26,  defBonus:12, quest:null },
  { id:3, name:"절정(絕頂)",     reqExp:1850,  maxHp:560,  maxMp:420,  atkBonus:48,  defBonus:22, quest:null },
  { id:4, name:"초절정",         reqExp:3900,  maxHp:920,  maxMp:720,  atkBonus:82,  defBonus:36, quest:null },
  { id:5, name:"화경(化境)",     reqExp:7600,  maxHp:1500, maxMp:1220, atkBonus:130, defBonus:55, quest:null },
  { id:6, name:"현경(玄境)",     reqExp:14200, maxHp:2350, maxMp:1950, atkBonus:205, defBonus:80, quest:{ title:"검총의 기운 체득", killMob:"swordman", silverCost:300 } },
  { id:7, name:"생사경(生死境)", reqExp:25500, maxHp:3600, maxMp:3100, atkBonus:310, defBonus:115,quest:{ title:"독무림 심마 극복", killMob:"venom",    silverCost:700 } },
  { id:8, name:"자연경(自然境)", reqExp:43000, maxHp:5400, maxMp:4700, atkBonus:460, defBonus:160,quest:{ title:"천겁의 경지 증명", killMob:"boss",     silverCost:1500 } }
];

MURIM.MONSTERS = {
  bandit: {
    name:"떠돌이 왈패", tier:0, hp:75, atk:11, exp:32, silver:22, isBoss:false, aggressive:false, sound:"palm",
    ultName:"난타 몽둥이질", ultChance:0.12,
    drops:[
      { item:"금창약", chance:0.35 }, { item:"목검", chance:0.18 },
      { item:"무명도복", chance:0.14 }, { item:"삼재검법비급", chance:0.08 }, { item:"일지관수비급", chance:0.08 }
    ]
  },
  wild_dog: {
    name:"들개", tier:0, hp:60, atk:9, exp:26, silver:14, isBoss:false, aggressive:false, sound:"palm",
    ultName:"목덜미 물어뜯기", ultChance:0.10,
    drops:[ { item:"금창약", chance:0.25 }, { item:"모시머리띠", chance:0.14 } ]
  },
  rogue: {
    name:"흑풍채 객잔자", tier:1, hp:220, atk:28, exp:115, silver:70, isBoss:false, aggressive:true, sound:"sword",
    ultName:"흑풍 발도참", ultChance:0.18,
    drops:[
      { item:"금창약", chance:0.32 }, { item:"청심단", chance:0.18 }, { item:"철검", chance:0.16 },
      { item:"경공신발", chance:0.10 }, { item:"화산매화검비급", chance:0.06 }, { item:"낙화유수비급", chance:0.07 }
    ]
  },
  wolf: {
    name:"산늑대", tier:1, hp:185, atk:24, exp:95, silver:48, isBoss:false, aggressive:true, sound:"palm",
    ultName:"광포한 도약", ultChance:0.15,
    drops:[ { item:"청심단", chance:0.20 }, { item:"금강석아대", chance:0.10 }, { item:"금강불괴비급", chance:0.06 } ]
  },
  venom: {
    name:"촉중 독사수", tier:3, hp:560, atk:68, exp:340, silver:165, isBoss:false, aggressive:true, sound:"qi",
    ultName:"만독 분사", ultChance:0.22,
    drops:[
      { item:"청심단", chance:0.30 }, { item:"백초환", chance:0.12 }, { item:"청동검", chance:0.14 },
      { item:"철갑포", chance:0.12 }, { item:"혈천공비급", chance:0.07 }, { item:"만천화우비급", chance:0.06 },
      { item:"음양속고구환단", chance:0.06 }
    ]
  },
  assassin: {
    name:"독침 자객", tier:3, hp:470, atk:76, exp:310, silver:150, isBoss:false, aggressive:true, sound:"sword",
    ultName:"암영 급소찌르기", ultChance:0.24,
    drops:[ { item:"호박노리개", chance:0.14 }, { item:"천마장풍비급", chance:0.08 }, { item:"탄지신공비급", chance:0.07 } ]
  },
  swordman: {
    name:"검총 수호령", tier:5, hp:1220, atk:128, exp:880, silver:360, isBoss:false, aggressive:false, sound:"sword",
    ultName:"검강 일섬", ultChance:0.24,
    drops:[
      { item:"백초환", chance:0.28 }, { item:"화산명검", chance:0.12 }, { item:"청홍갑", chance:0.12 },
      { item:"달마삼검비급", chance:0.08 }, { item:"운기조식비급", chance:0.10 }
    ]
  },
  shade: {
    name:"심연 잔영", tier:6, hp:880, atk:105, exp:540, silver:220, isBoss:false, aggressive:true, sound:"qi",
    ultName:"영혼 잠식파", ultChance:0.22,
    drops:[
      { item:"백초환", chance:0.22 }, { item:"혈마도", chance:0.10 }, { item:"태극옥패", chance:0.09 },
      { item:"흡성대법비급", chance:0.07 }, { item:"태극무극진기비급", chance:0.07 }
    ]
  },
  blood_monk: {
    name:"혈마승", tier:6, hp:1380, atk:145, exp:960, silver:410, isBoss:false, aggressive:true, sound:"palm",
    ultName:"혈마 대수인", ultChance:0.25,
    drops:[
      { item:"음양속고구환단", chance:0.15 }, { item:"현천보갑", chance:0.09 },
      { item:"천마검비급", chance:0.07 }, { item:"강룡십팔장비급", chance:0.06 }
    ]
  },
  boss: {
    name:"천겁 마존", tier:8, hp:3000, atk:250, exp:2800, silver:1100, isBoss:true, aggressive:true, sound:"palm",
    ultName:"천겁 멸세뢰", ultChance:0.32,
    drops:[
      { item:"천겁신검", chance:0.35 }, { item:"현천보갑", chance:0.30 },
      { item:"강룡십팔장비급", chance:0.40 }, { item:"독고구검비급", chance:0.35 },
      { item:"음양속고구환단", chance:0.60 }
    ]
  }
};

MURIM.REGION_SPAWN_RULES = {
  luoyang: { min:1, max:3,  pool:["bandit","bandit","wild_dog","rogue"] },
  jianghu: { min:3, max:5,  pool:["bandit","rogue","rogue","wolf","swordman"] },
  huashan: { min:4, max:7,  pool:["rogue","wolf","swordman","swordman","assassin"] },
  sichuan: { min:4, max:7,  pool:["rogue","venom","venom","assassin","swordman"] },
  abyss:   { min:6, max:10, pool:["shade","shade","venom","swordman","blood_monk"] }
};

// 22방 (천겁대 동쪽에 15~20마리 대군 맵 [만마혈전터] 추가)
MURIM.ROOMS = {
  ly_inn:    { region:"luoyang", name:"낙양 객잔",     x:0,  y:0,  safe:true,  exits:{ 북:"ly_market", 남:"ly_escort" }, spawns:[], desc:"강호의 첫 기착지. 북쪽으로 저잣거리, 남쪽으로 낙양 표국이 이어진다." },
  ly_escort: { region:"luoyang", name:"낙양 표국",     x:0,  y:1,  safe:true,  escort:true, exits:{ 북:"ly_inn" }, spawns:[], desc:"표두가 은전을 맡아 표국보험을 관리한다. (명령: 입금 <금액>, 조회)" },
  ly_market: { region:"luoyang", name:"낙양 저잣거리", x:0,  y:-1, safe:false, exits:{ 남:"ly_inn", 동:"ly_dojo", 서:"ly_pawn", 북:"jh_bamboo" }, spawns:["bandit"], desc:"객상과 행인이 뒤섞인 번화가다." },
  ly_dojo:   { region:"luoyang", name:"청풍 무관",     x:1,  y:-1, safe:true,  exits:{ 서:"ly_market" }, spawns:[], desc:"목검과 수련대가 정돈된 입문 도장이다." },
  ly_pawn:   { region:"luoyang", name:"회춘당 전당포", x:-1, y:-1, safe:true,  shop:true, exits:{ 동:"ly_market", 서:"sc_entry" }, spawns:[], desc:"약재와 장비를 거래하는 상점. (명령: 목록, 구매 <품명>, 판매 <품명>)" },
  hs_gate:   { region:"huashan", name:"화산 산문",     x:0,  y:0,  safe:true,  exits:{ 동:"jh_ferry", 북:"hs_peak" }, spawns:[], desc:"운무가 감도는 정파의 문루다." },
  hs_peak:   { region:"huashan", name:"옥녀봉",        x:0,  y:-1, safe:false, exits:{ 남:"hs_gate", 서:"hs_tomb", 북:"hs_hall" }, spawns:["rogue"], desc:"바람이 칼날처럼 스치는 수련 봉우리다." },
  hs_tomb:   { region:"huashan", name:"검총 석실",     x:-1, y:-1, safe:false, exits:{ 동:"hs_peak" }, spawns:["swordman"], desc:"오래된 명검들이 봉인된 지하 석실이다." },
  hs_hall:   { region:"huashan", name:"화산 장문전",   x:0,  y:-2, safe:true,  joinSect:"ortho", exits:{ 남:"hs_peak" }, spawns:[], desc:"정파 장문인의 전당. (명령: 문파 정파)" },
  sc_entry:  { region:"sichuan", name:"촉중 입구",     x:0,  y:0,  safe:false, exits:{ 동:"ly_pawn", 북:"sc_woods" }, spawns:["rogue"], desc:"습기 찬 안개가 자욱한 촉중 협곡이다." },
  sc_woods:  { region:"sichuan", name:"촉중 독무림",   x:0,  y:-1, safe:false, exits:{ 남:"sc_entry", 동:"sc_manor", 북:"sc_garden" }, spawns:["venom"], desc:"보랏빛 수액이 맺힌 기목들이 빼곡하다." },
  sc_manor:  { region:"sichuan", name:"당가 별채",     x:1,  y:-1, safe:true,  exits:{ 서:"sc_woods" }, spawns:[], desc:"암기와 해독서가 보관된 세가의 별채다." },
  sc_garden: { region:"sichuan", name:"비취 약초답",   x:0,  y:-2, safe:false, exits:{ 남:"sc_woods" }, spawns:["venom"], desc:"천년초 기운이 감도는 계단식 약초밭이다." },
  jh_bamboo: { region:"jianghu", name:"창랑 대나무숲", x:0,  y:0,  safe:false, exits:{ 남:"ly_market", 서:"jh_ferry", 동:"jh_temple", 북:"jh_fort" }, spawns:["bandit"], desc:"대잎 스치는 소리가 검기처럼 울린다." },
  jh_ferry:  { region:"jianghu", name:"황하 나루",     x:-1, y:0,  safe:true,  exits:{ 동:"jh_bamboo", 서:"hs_gate" }, spawns:[], desc:"나룻배가 오가는 강변 거점." },
  jh_temple: { region:"jianghu", name:"백년 폐사찰",   x:1,  y:0,  safe:false, exits:{ 서:"jh_bamboo" }, spawns:["rogue"], desc:"금간 불상 뒤에 무림 고수의 흔적이 남았다." },
  jh_fort:   { region:"jianghu", name:"흑풍채 산채",   x:0,  y:-1, safe:false, exits:{ 남:"jh_bamboo", 북:"ab_cliff" }, spawns:["rogue"], desc:"산적 두목의 요새. 북쪽 끝이 심연 절벽이다." },
  ab_cliff:  { region:"abyss",   name:"종남 절벽",     x:0,  y:0,  safe:false, exits:{ 남:"jh_fort", 북:"ab_ice" }, spawns:["swordman"], desc:"구름 아래로 강호가 내려다보이는 경계다." },
  ab_ice:    { region:"abyss",   name:"만년 빙굴",     x:0,  y:-1, safe:false, exits:{ 남:"ab_cliff", 동:"ab_altar" }, spawns:["venom"], desc:"푸른 한기가 내공을 단련시키는 동굴이다." },
  ab_altar:  { region:"abyss",   name:"무극단 제단",   x:1,  y:-1, safe:false, joinSect:"evil", exits:{ 서:"ab_ice", 북:"ab_trib" }, spawns:["shade"], desc:"사파 제단. (명령: 문파 사파)" },
  ab_trib:   { region:"abyss",   name:"천겁대",        x:1,  y:-2, safe:false, exits:{ 남:"ab_altar", 동:"ab_horde" }, spawns:["boss"], desc:"천겁 마존이 도사리는 결전지. 동쪽으로 만마혈전터가 열려 있다." },
  ab_horde:  { region:"abyss",   name:"만마혈전터",    x:2,  y:-2, safe:false, horde:{ min:15, max:20 }, exits:{ 서:"ab_trib" }, spawns:["shade","blood_monk","venom","swordman"], desc:"사방에서 마교 대군(15~20명)이 몰려드는 초광역 격전지! 20체 광역 무공의 진가를 시험하라." }
};

MURIM.GUIDE = {
  skills: [
    { name:"삼재검법", side:"공용", grade:"기본 1~4식", desc:"입문 검법. 4식 삼재귀원은 최대 10체 광역." },
    { name:"일지관수", side:"공용", grade:"비급 1~4식", desc:"검지에 기를 모아 급소를 꿰뚫는 빠른 지공." },
    { name:"금강불괴", side:"공용", grade:"호신 1~4식", desc:"단전과 피부를 금강처럼 굳혀 6초간 호신강기+회복." },
    { name:"화산매화검", side:"정파", grade:"상급 1~4식", desc:"매화 검영 연계. 10성 시 최대 12체 타격." },
    { name:"낙화유수", side:"정파", grade:"비급 1~4식", desc:"유연한 연환 검법. 높은 명중률과 부드러운 연계." },
    { name:"탄지신공", side:"정파", grade:"비급 1~4식", desc:"손가락 튕김으로 다수 적의 혈도를 타격(최대 8체)." },
    { name:"달마삼검", side:"정파", grade:"고급 1~4식", desc:"소림 절기. 10성 시 최대 15체 광역 검강." },
    { name:"천마장풍", side:"사파", grade:"상급 1~4식", desc:"묵중한 마기 장풍. 10성 시 최대 12체 타격." },
    { name:"혈천공", side:"사파", grade:"비급 1~4식", desc:"핏빛 구름으로 사방을 뒤덮는 광역(최대 15체)." },
    { name:"만천화우", side:"사파", grade:"비급·20체광역", desc:"사천당가 절기. 온 하늘의 암기로 최대 20명 동시 타격!" },
    { name:"천마검", side:"사파", grade:"특급·20체광역", desc:"무형 심검의 극치. 최대 20명 동시 타격!" },
    { name:"흡성대법", side:"사파", grade:"비급·흡수", desc:"적을 타격함과 동시에 기혈과 내공을 흡수합니다." },
    { name:"태극무극진기", side:"극의", grade:"특급·20체광역", desc:"음양 합일 진기. 10성 시 최대 20명 동시 타격!" },
    { name:"강룡십팔장", side:"전설", grade:"전설·20체광역", desc:"고금 제일의 장법. 최대 20명 동시 타격!" },
    { name:"독고구검", side:"전설", grade:"전설·20체광역", desc:"무초승유초의 극의. 최대 20명 동시 타격!" },
    { name:"운기조식", side:"공용", grade:"회복 1~4식", desc:"비전투 전용 회복. 교전 중 시전 불가." }
  ],
  commands: [
    { name:"자동무공 설정", usage:"자동무공 <무공명> | 자동무공 끔", desc:"실시간 교전 시 지정한 무공이 자동으로 연계 시전됩니다. (내공 25 이하일 땐 자동 평타 전환)" },
    { name:"귀환", usage:"귀환", desc:"낙양 객잔으로 즉시 귀환합니다. (교전 중엔 내공 20 소모, 75% 확률 비상 귀환)" },
    { name:"실시간 공방 / 차단 / 호신", usage:"공격, 시전 <무공>, 차단, 호신, 도망", desc:"시차 공방 중 적 필살기 예고 시 [차단]으로 끊거나 [호신]으로 막으세요." },
    { name:"장비 / 비급 / 보험", usage:"소지품, 장비, 입어/벗어, 연독 <비급>, 입금/조회", desc:"16종 무공 비급을 연독하고 장비를 맞춰 만마혈전터(20명)에 도전하세요." }
  ],
  events: [
    { name:"만마혈전터 (15~20명 대군)", meta:"명경심연 동쪽", desc:"천겁대 동쪽에 추가된 초광역 격전지. 만천화우·천마검·강룡십팔장·독고구검·태극무극진기로 20명을 한 번에 쓸어버릴 수 있습니다." },
    { name:"적 선공과 시차 공방", meta:"v8.2 실시간 엔진", desc:"선공형 적이 있는 방에 들어가면 0.4초 뒤 적이 먼저 기습합니다. 모든 공방이 0.45초 시차로 자연스럽게 흐릅니다." }
  ],
  maps: {
    낙양: `               북망산\n                 ↑\n     ◆─◆─◆─◆─◆─◆─◆     ★ 로비광장  ㉬ 표국  ㉠ 객잔\n     │          │          │     ㉤ 무기점    ㉨ 장비점\n서쪽 │          │          │ 동쪽\n 숲←◆─◆─◆─★─◆─◆─◆→숲`,
    만마혈전터: `    [무극단 제단] ──북── [천겁대] ──동── [만마혈전터 (적 15~20명!)]`
  }
};
