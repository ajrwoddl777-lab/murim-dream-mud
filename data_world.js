window.MURIM = window.MURIM || {};

MURIM.APP_VERSION = "v8.5";
MURIM.SAVE_KEY = "murim_dream_v8";
MURIM.LEGACY_SAVE_KEY = "murim_dream_20rooms_v6";
MURIM.OPPOSITE_DIR = { 북:"남", 남:"북", 동:"서", 서:"동" };

MURIM.SECTS = {
  none:  { name:"무문파",   side:"none",  atkMult:1.0,  healMult:1.0 },
  ortho: { name:"화산정파", side:"ortho", atkMult:1.12, healMult:1.15 },
  evil:  { name:"무극사파", side:"evil",  atkMult:1.24, healMult:0.92 }
};

MURIM.REGIONS = {
  luoyang:{ name:"낙양성",   color:"#fbbf24", labelX:135,  labelY:255 },
  huashan:{ name:"화산파",   color:"#38bdf8", labelX:-415, labelY:-292 },
  sichuan:{ name:"사천촉중", color:"#34d399", labelX:-225, labelY:10 },
  jianghu:{ name:"강호외곽", color:"#c084fc", labelX:135,  labelY:-175 },
  abyss:  { name:"명경심연", color:"#f87171", labelX:210,  labelY:-462 }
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

// 22방 — 방위 일치(북=y감소, 남=y증가, 동=x증가, 서=x감소) & 무중복 좌표(mx, my)
MURIM.ROOMS = {
  // 명경심연 (최북단)
  ab_trib:   { region:"abyss",   name:"천겁대",        mx:135,  my:-420, safe:false, exits:{ 남:"ab_altar", 동:"ab_horde" }, spawns:["boss"], desc:"천겁 마존이 도사리는 결전지. 동쪽으로 만마혈전터가 열려 있다." },
  ab_horde:  { region:"abyss",   name:"만마혈전터",    mx:285,  my:-420, safe:false, horde:{ min:15, max:20 }, exits:{ 서:"ab_trib" }, spawns:["shade","blood_monk","venom","swordman"], desc:"사방에서 마교 대군(15~20명)이 몰려드는 초광역 격전지! 20체 광역 무공의 진가를 시험하라." },
  ab_altar:  { region:"abyss",   name:"무극단 제단",   mx:135,  my:-340, safe:false, joinSect:"evil", exits:{ 서:"ab_ice", 북:"ab_trib" }, spawns:["shade"], desc:"사파 제단. (명령: 문파 사파)" },
  ab_ice:    { region:"abyss",   name:"만년 빙굴",     mx:-15,  my:-340, safe:false, exits:{ 남:"ab_cliff", 동:"ab_altar" }, spawns:["venom"], desc:"푸른 한기가 내공을 단련시키는 동굴이다." },
  ab_cliff:  { region:"abyss",   name:"종남 절벽",     mx:-15,  my:-260, safe:false, exits:{ 남:"jh_fort", 북:"ab_ice" }, spawns:["swordman"], desc:"구름 아래로 강호가 내려다보이는 경계다." },

  // 강호외곽 (중북부)
  jh_fort:   { region:"jianghu", name:"흑풍채 산채",   mx:-15,  my:-175, safe:false, exits:{ 남:"jh_bamboo", 북:"ab_cliff" }, spawns:["rogue"], desc:"산적 두목의 요새. 북쪽 끝이 심연 절벽이다." },
  jh_bamboo: { region:"jianghu", name:"창랑 대나무숲", mx:-15,  my:-95,  safe:false, exits:{ 남:"ly_market", 서:"jh_ferry", 동:"jh_temple", 북:"jh_fort" }, spawns:["bandit"], desc:"대잎 스치는 소리가 검기처럼 울린다." },
  jh_temple: { region:"jianghu", name:"백년 폐사찰",   mx:135,  my:-95,  safe:false, exits:{ 서:"jh_bamboo" }, spawns:["rogue"], desc:"금간 불상 뒤에 무림 고수의 흔적이 남았다." },
  jh_ferry:  { region:"jianghu", name:"황하 나루",     mx:-165, my:-95,  safe:true,  exits:{ 동:"jh_bamboo", 서:"hs_gate" }, spawns:[], desc:"나룻배가 오가는 강변 거점." },

  // 화산파 (북서)
  hs_hall:   { region:"huashan", name:"화산 장문전",   mx:-345, my:-255, safe:true,  joinSect:"ortho", exits:{ 남:"hs_peak" }, spawns:[], desc:"정파 장문인의 전당. (명령: 문파 정파)" },
  hs_peak:   { region:"huashan", name:"옥녀봉",        mx:-345, my:-175, safe:false, exits:{ 남:"hs_gate", 서:"hs_tomb", 북:"hs_hall" }, spawns:["rogue"], desc:"바람이 칼날처럼 스치는 수련 봉우리다." },
  hs_tomb:   { region:"huashan", name:"검총 석실",     mx:-495, my:-175, safe:false, exits:{ 동:"hs_peak" }, spawns:["swordman"], desc:"오래된 명검들이 봉인된 지하 석실이다." },
  hs_gate:   { region:"huashan", name:"화산 산문",     mx:-345, my:-95,  safe:true,  exits:{ 동:"jh_ferry", 북:"hs_peak" }, spawns:[], desc:"운무가 감도는 정파의 문루다." },

  // 사천촉중 (남서)
  sc_garden: { region:"sichuan", name:"비취 약초답",   mx:-345, my:10,   safe:false, exits:{ 남:"sc_woods" }, spawns:["venom"], desc:"천년초 기운이 감도는 계단식 약초밭이다." },
  sc_woods:  { region:"sichuan", name:"촉중 독무림",   mx:-345, my:90,   safe:false, exits:{ 남:"sc_entry", 동:"sc_manor", 북:"sc_garden" }, spawns:["venom"], desc:"보랏빛 수액이 맺힌 기목들이 빼곡하다." },
  sc_manor:  { region:"sichuan", name:"당가 별채",     mx:-195, my:90,   safe:true,  exits:{ 서:"sc_woods" }, spawns:[], desc:"암기와 해독서가 보관된 세가의 별채다." },
  sc_entry:  { region:"sichuan", name:"촉중 입구",     mx:-345, my:170,  safe:false, exits:{ 동:"ly_pawn", 북:"sc_woods" }, spawns:["rogue"], desc:"습기 찬 안개가 자욱한 촉중 협곡이다." },

  // 낙양성 (중남부)
  ly_pawn:   { region:"luoyang", name:"회춘당 전당포", mx:-165, my:170,  safe:true,  shop:true, exits:{ 동:"ly_market", 서:"sc_entry" }, spawns:[], desc:"약재와 장비를 거래하는 상점. (명령: 목록, 구매 <품명>, 판매 <품명>)" },
  ly_market: { region:"luoyang", name:"낙양 저잣거리", mx:-15,  my:170,  safe:false, exits:{ 남:"ly_inn", 동:"ly_dojo", 서:"ly_pawn", 북:"jh_bamboo" }, spawns:["bandit"], desc:"객상과 행인이 뒤섞인 번화가다." },
  ly_dojo:   { region:"luoyang", name:"청풍 무관",     mx:135,  my:170,  safe:true,  exits:{ 서:"ly_market" }, spawns:[], desc:"목검과 수련대가 정돈된 입문 도장이다." },
  ly_inn:    { region:"luoyang", name:"낙양 객잔",     mx:-15,  my:250,  safe:true,  exits:{ 북:"ly_market", 남:"ly_escort" }, spawns:[], desc:"강호의 첫 기착지. 북쪽으로 저잣거리, 남쪽으로 낙양 표국이 이어진다." },
  ly_escort: { region:"luoyang", name:"낙양 표국",     mx:-15,  my:330,  safe:true,  escort:true, exits:{ 북:"ly_inn" }, spawns:[], desc:"표두가 은전을 맡아 표국보험을 관리한다. (명령: 입금 <금액>, 조회)" }
};

MURIM.QUICK_DESTS = [
  { id:"ly_inn",    label:"낙양 객잔 (안전)" },
  { id:"ly_escort", label:"낙양 표국 (보험)" },
  { id:"ly_pawn",   label:"회춘당 전당포 (상점)" },
  { id:"ly_market", label:"낙양 저잣거리 (삼류)" },
  { id:"jh_bamboo", label:"창랑 대나무숲 (삼류)" },
  { id:"jh_fort",   label:"흑풍채 산채 (이류)" },
  { id:"hs_hall",   label:"화산 장문전 (정파)" },
  { id:"hs_tomb",   label:"검총 석실 (화경)" },
  { id:"sc_woods",  label:"촉중 독무림 (절정)" },
  { id:"ab_cliff",  label:"종남 절벽 (화경)" },
  { id:"ab_ice",    label:"만년 빙굴 (현경)" },
  { id:"ab_altar",  label:"무극단 제단 (사파)" },
  { id:"ab_trib",   label:"천겁대 (보스)" },
  { id:"ab_horde",  label:"만마혈전터 (15~20명)" }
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
    { name:"운기조식", side:"공용", grade:"회복 1~4식", desc:"비전투 전용 회복. 교전 중 시전 불가." }
  ],
  commands: [
    { name:"길찾기 / 즉시 이동", usage:"이동 <장소> | 가 <장소> | 지도", desc:"예: '이동 만마혈전터', '이동 혈전', '이동 표국'. 최단 경로를 계산해 즉시 이동합니다(평상 시 가능)." },
    { name:"자동무공 설정", usage:"자동무공 <무공명> | 자동무공 끔", desc:"실시간 교전 시 지정한 무공이 자동으로 연계 시전됩니다. (내공 25 이하일 땐 자동 평타 전환)" },
    { name:"귀환", usage:"귀환", desc:"낙양 객잔으로 즉시 귀환합니다. (교전 중엔 내공 20 소모, 75% 확률 비상 귀환)" },
    { name:"실시간 공방 / 차단 / 호신", usage:"공격, 시전 <무공>, 차단, 호신, 도망", desc:"시차 공방 중 적 필살기 예고 시 [차단]으로 끊거나 [호신]으로 막으세요." },
    { name:"대화 / 전달 / 뒤져 / 임무", usage:"대화 [NPC], 전달 <NPC> <물품>, 뒤져, 임무", desc:"NPC와 대화해 기연을 받고, 요구 물품을 전하거나 숨겨진 장소를 뒤져 단서를 찾으세요." },
    { name:"장비 / 비급 / 보험", usage:"소지품, 장비, 입어/벗어, 연독 <비급>, 입금/조회", desc:"기연 물품([기연·귀속])은 상점 판매·사망 드랍에서 자동 보호됩니다." }
  ],
  events: [
    { name:"v8.5 와이드 3열 UI & 기연 10편 완성", meta:"생동감 광역 로그", desc:"PC 와이드 화면의 양옆 여백을 캐릭터/장비/소지품/임무(좌)와 상시 지도/현장 브리핑(우)으로 채웠으며, 기연 시나리오가 총 10편으로 확장되었습니다. 1~20체 광역 공격도 전원 무협 진행 문장으로 출력됩니다." },
    { name:"v8.4 기연 시나리오 5편 & NPC", meta:"data_quests.js 분리", desc:"취선노인·백사주, 백담선생·영약, 정보수집소·지하왕릉, 흑풍채·양철심, 촉중·비급 기연이 추가되었습니다. 블로그 시나리오는 data_quests.js에 그대로 덧붙이면 됩니다." },
    { name:"v8.3 길찾기·확대 미니맵", meta:"22방 정방향 좌표", desc:"확대된 주변 미니맵과 [🗺️전체지도] 모달로 모든 방을 한눈에 보고 클릭·명령('이동 <장소>')으로 바로 이동할 수 있습니다." },
    { name:"경지·초식 명중 판정 (고증형)", meta:"필중 & 받아넘김", desc:"2단계 이상 하위 적이나 자연경의 하위 적 공격은 100% 필중합니다. 동급·보스 강적만 3~5% 확률로 흘려내거나 받아넘깁니다." },
    { name:"20체 광역 전원 개별 로그", meta:"만마혈전터", desc:"광역 4~20명 공격 시 숨기지 않고 대상별 피해·잔여 기혈·격파·전리품과 합계 요약을 모두 표시합니다." }
  ],
  maps: {
    강호전체도: `                                     [천겁대] ──동── [만마혈전터(15~20명)]\n                                        │\n                      [만년 빙굴] ──동── [무극단 제단]\n                           │\n                      [종남 절벽]\n                           │\n     [화산 장문전]    [흑풍채 산채]\n          │                │\n[검총]─[옥녀봉]            │\n          │                │\n     [화산 산문]─[황하나루]─[창랑대숲]─[백년폐사찰]\n                           │\n  [비취 약초답]            │\n       │                   │\n  [촉중 독무림]─[당가별채] │\n       │                   │\n  [촉중 입구]─[회춘당]─[낙양저잣거리]─[청풍무관]\n                           │\n                       [낙양 객잔]\n                           │\n                       [낙양 표국]`
  }
};
