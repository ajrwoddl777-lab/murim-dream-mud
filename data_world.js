window.MURIM = window.MURIM || {};

MURIM.APP_VERSION = "v8.8";
MURIM.SAVE_KEY = "murim_dream_v8";
MURIM.LEGACY_SAVE_KEY = "murim_dream_20rooms_v6";
MURIM.OPPOSITE_DIR = { 북:"남", 남:"북", 동:"서", 서:"동" };

MURIM.SECTS = {
  none:  { name:"무문파",   side:"none",  atkMult:1.0,  healMult:1.0 },
  ortho: { name:"화산정파", side:"ortho", atkMult:1.12, healMult:1.15 },
  evil:  { name:"무극사파", side:"evil",  atkMult:1.24, healMult:0.92 }
};

MURIM.REGIONS = {
  luoyang:{ name:"낙양성",   color:"#fbbf24", labelX:145,  labelY:428 },
  sichuan:{ name:"사천촉중", color:"#34d399", labelX:-195, labelY:284 },
  jianghu:{ name:"강호외곽", color:"#c084fc", labelX:145,  labelY:-92 },
  huashan:{ name:"화산파",   color:"#38bdf8", labelX:-435, labelY:-138 },
  abyss:  { name:"명경심연", color:"#f87171", labelX:225,  labelY:-660 }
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
    ]
  }
};

// 권역 기본 폴백 (각 방에 spawnRule이 있으면 spawnRule이 최우선!)
MURIM.REGION_SPAWN_RULES = {
  luoyang: { min:1, max:3,  pool:["alley_rat","wild_dog","bandit"] },
  jianghu: { min:2, max:4,  pool:["forest_boar","wolf","rogue"] },
  huashan: { min:3, max:6,  pool:["rogue","fort_scout","assassin","swordman"] },
  sichuan: { min:3, max:6,  pool:["venom_scout","venom","assassin"] },
  abyss:   { min:5, max:7,  pool:["shade","blood_monk","abyss_general"] }
};

// 31방 — 저잣거리 1~4, 창랑 대나무숲 1~4, 촉중 입구 1~협곡 2, 흑풍채 산채 1~내성 2, 종남 절벽 1~설선 2
// 방위 일치(북=y감소, 남=y증가, 동=x증가, 서=x감소) & 무중복 좌표(mx, my)
MURIM.ROOMS = {
  // ── 낙양성 (삼류 입문 → 삼류 졸업) ──
  ly_escort:   { region:"luoyang", name:"낙양 표국",      mx:-15,  my:500,  safe:true,  escort:true, exits:{ 북:"ly_inn" }, spawns:[], desc:"표두가 은전을 맡아 표국보험을 관리한다. (명령: 입금 <금액>, 조회)" },
  ly_inn:      { region:"luoyang", name:"낙양 객잔",      mx:-15,  my:428,  safe:true,  exits:{ 북:"ly_market", 남:"ly_escort" }, spawns:[], desc:"강호의 첫 기착지. 북쪽으로 낙양 저잣거리 1, 남쪽으로 낙양 표국이 이어진다." },
  ly_market:   { region:"luoyang", name:"낙양 저잣거리 1", mx:-15,  my:356,  safe:false, exits:{ 남:"ly_inn", 동:"ly_dojo", 서:"ly_pawn", 북:"ly_market_2" }, spawns:["alley_rat","wild_dog"], spawnRule:{ min:1, max:2, pool:["alley_rat","alley_rat","wild_dog"] }, desc:"객잔 앞 첫 저잣거리. 시정 부랑아와 들개만 배회하는 입문 사냥터다. (삼류 초반)" },
  ly_dojo:     { region:"luoyang", name:"청풍 무관",      mx:145,  my:356,  safe:true,  exits:{ 서:"ly_market" }, spawns:[], desc:"목검과 수련대가 정돈된 입문 도장이다." },
  ly_pawn:     { region:"luoyang", name:"회춘당 전당포",  mx:-175, my:356,  safe:true,  shop:true, exits:{ 동:"ly_market", 서:"sc_entry" }, spawns:[], desc:"약재와 장비를 거래하는 상점. (명령: 목록, 구매 <품명>, 판매 <품명>)" },
  ly_market_2: { region:"luoyang", name:"낙양 저잣거리 2", mx:-15,  my:284,  safe:false, exits:{ 남:"ly_market", 북:"ly_market_3" }, spawns:["wild_dog","bandit"], spawnRule:{ min:2, max:3, pool:["wild_dog","bandit","bandit"] }, desc:"상단 수레가 드나드는 번화가 안쪽. 떠돌이 왈패들이 서성인다. (삼류 초중반)" },
  ly_market_3: { region:"luoyang", name:"낙양 저잣거리 3", mx:-15,  my:212,  safe:false, exits:{ 남:"ly_market_2", 북:"ly_market_4" }, spawns:["bandit","brawler"], spawnRule:{ min:2, max:3, pool:["bandit","brawler","brawler"] }, desc:"술집과 객사가 늘어선 거리. 거친 주점 싸움꾼들이 시비를 건다. (삼류 중후반)" },
  ly_market_4: { region:"luoyang", name:"낙양 저잣거리 4", mx:-15,  my:140,  safe:false, exits:{ 남:"ly_market_3", 북:"jh_bamboo" }, spawns:["brawler","street_thug"], spawnRule:{ min:2, max:4, pool:["brawler","street_thug","street_thug"] }, desc:"낙양 북문 앞 뒷골목. 선공하는 무뢰배들이 모여 있으니 조심하자. (삼류 졸업 → 북쪽 대나무숲 1)" },

  // ── 강호외곽 (이류 초입 → 일류 후반) ──
  jh_bamboo:   { region:"jianghu", name:"창랑 대나무숲 1", mx:-15,  my:52,   safe:false, exits:{ 남:"ly_market_4", 서:"jh_ferry", 동:"jh_temple", 북:"jh_bamboo_2" }, spawns:["street_thug","forest_boar"], spawnRule:{ min:2, max:3, pool:["street_thug","forest_boar","forest_boar"] }, desc:"성문 밖 대나무숲 초입. 서쪽 황하 나루, 동쪽 백년 폐사찰로 갈라진다. (이류 초입)" },
  jh_ferry:    { region:"jianghu", name:"황하 나루",      mx:-175, my:52,   safe:true,  exits:{ 동:"jh_bamboo", 서:"hs_gate" }, spawns:[], desc:"나룻배가 오가는 강변 거점." },
  jh_temple:   { region:"jianghu", name:"백년 폐사찰",    mx:145,  my:52,   safe:false, exits:{ 서:"jh_bamboo" }, spawns:["wolf","rogue","fort_scout"], spawnRule:{ min:2, max:4, pool:["wolf","rogue","rogue","fort_scout"] }, desc:"금간 불상 뒤에 무림 고수의 흔적이 남았다. (이류~일류)" },
  jh_bamboo_2: { region:"jianghu", name:"창랑 대나무숲 2", mx:-15,  my:-20,  safe:false, exits:{ 남:"jh_bamboo", 북:"jh_bamboo_3" }, spawns:["forest_boar","wolf"], spawnRule:{ min:2, max:4, pool:["forest_boar","wolf","wolf"] }, desc:"안개가 끼기 시작한 대숲 중턱. 야생 짐승들이 모습을 드러낸다. (이류 중반)" },
  jh_bamboo_3: { region:"jianghu", name:"창랑 대나무숲 3", mx:-15,  my:-92,  safe:false, exits:{ 남:"jh_bamboo_2", 북:"jh_bamboo_4" }, spawns:["wolf","rogue"], spawnRule:{ min:3, max:4, pool:["wolf","rogue","rogue"] }, desc:"대잎 스치는 소리가 검기처럼 울리는 깊은 숲. 흑풍채 패거리가 잠복해 있다. (이류 후반)" },
  jh_bamboo_4: { region:"jianghu", name:"창랑 대나무숲 4", mx:-15,  my:-164, safe:false, exits:{ 남:"jh_bamboo_3", 북:"jh_fort" }, spawns:["rogue","fort_scout"], spawnRule:{ min:3, max:5, pool:["rogue","fort_scout","fort_scout"] }, desc:"흑풍채 산채로 이어지는 마지막 숲길. 척후들이 길을 감시한다. (일류 초입)" },
  jh_fort:     { region:"jianghu", name:"흑풍채 산채 1",  mx:-15,  my:-236, safe:false, exits:{ 남:"jh_bamboo_4", 북:"jh_fort_2" }, spawns:["rogue","fort_scout"], spawnRule:{ min:3, max:5, pool:["rogue","fort_scout","fort_scout"] }, desc:"산적 소굴의 바깥 망루. 양철심 일당이 경계를 서고 있다. (일류 초중반)" },
  jh_fort_2:   { region:"jianghu", name:"흑풍채 내성 2",  mx:-15,  my:-308, safe:false, exits:{ 남:"jh_fort", 북:"ab_cliff" }, spawns:["fort_scout","bandit_chief","assassin"], spawnRule:{ min:3, max:5, pool:["fort_scout","bandit_chief","bandit_chief","assassin"] }, desc:"산채의 중심 안뜰. 두목급 산적과 자객이 도사린다. (일류 후반~절정)" },

  // ── 화산파 (북서) ──
  hs_gate:     { region:"huashan", name:"화산 산문",      mx:-355, my:52,   safe:true,  exits:{ 동:"jh_ferry", 북:"hs_peak" }, spawns:[], desc:"운무가 감도는 정파의 문루다." },
  hs_peak:     { region:"huashan", name:"옥녀봉",         mx:-355, my:-20,  safe:false, exits:{ 남:"hs_gate", 서:"hs_tomb", 북:"hs_hall" }, spawns:["wolf","rogue","fort_scout"], spawnRule:{ min:3, max:5, pool:["wolf","rogue","fort_scout","assassin"] }, desc:"바람이 칼날처럼 스치는 수련 봉우리다. (이류~절정)" },
  hs_tomb:     { region:"huashan", name:"검총 석실",      mx:-515, my:-20,  safe:false, exits:{ 동:"hs_peak" }, spawns:["cliff_guard","swordman"], spawnRule:{ min:4, max:6, pool:["cliff_guard","swordman","swordman"] }, desc:"오래된 명검들이 봉인된 지하 석실이다. (초절정~화경)" },
  hs_hall:     { region:"huashan", name:"화산 장문전",    mx:-355, my:-92,  safe:true,  joinSect:"ortho", exits:{ 남:"hs_peak" }, spawns:[], desc:"정파 장문인의 전당. (명령: 문파 정파)" },

  // ── 사천촉중 (남서: 입구 1 → 협곡 2 → 독무림 → 약초답) ──
  sc_entry:    { region:"sichuan", name:"촉중 입구 1",    mx:-355, my:356,  safe:false, exits:{ 동:"ly_pawn", 북:"sc_entry_2" }, spawns:["forest_boar","rogue","venom_scout"], spawnRule:{ min:2, max:4, pool:["forest_boar","rogue","venom_scout"] }, desc:"회춘당 서쪽 협곡 초입. 습한 안개와 약초도둑이 섞여 있다. (이류~일류)" },
  sc_entry_2:  { region:"sichuan", name:"촉중 협곡 2",    mx:-355, my:284,  safe:false, exits:{ 남:"sc_entry", 북:"sc_woods" }, spawns:["venom_scout","assassin"], spawnRule:{ min:3, max:4, pool:["venom_scout","venom_scout","assassin"] }, desc:"독안개가 짙어지기 시작하는 좁은 협곡. 자객의 기습을 조심하자. (일류~절정)" },
  sc_woods:    { region:"sichuan", name:"촉중 독무림",    mx:-355, my:212,  safe:false, exits:{ 남:"sc_entry_2", 동:"sc_manor", 북:"sc_garden" }, spawns:["venom","assassin"], spawnRule:{ min:4, max:6, pool:["venom","venom","assassin"] }, desc:"보랏빛 수액이 맺힌 기목들이 빼곡하다. (절정)" },
  sc_manor:    { region:"sichuan", name:"당가 별채",      mx:-195, my:212,  safe:true,  exits:{ 서:"sc_woods" }, spawns:[], desc:"암기와 해독서가 보관된 세가의 별채다." },
  sc_garden:   { region:"sichuan", name:"비취 약초답",    mx:-355, my:140,  safe:false, exits:{ 남:"sc_woods" }, spawns:["venom","assassin","cliff_guard"], spawnRule:{ min:4, max:7, pool:["venom","venom","assassin","cliff_guard"] }, desc:"천년초 기운이 감도는 계단식 약초밭이다. (절정~초절정)" },

  // ── 명경심연 (최북단: 절벽 1 → 설선 2 → 빙굴 → 제단 → 천겁대 → 만마혈전터) ──
  ab_cliff:    { region:"abyss",   name:"종남 절벽 1",    mx:-15,  my:-396, safe:false, exits:{ 남:"jh_fort_2", 북:"ab_cliff_2" }, spawns:["assassin","cliff_guard"], spawnRule:{ min:4, max:6, pool:["assassin","cliff_guard","cliff_guard"] }, desc:"구름 아래로 강호가 내려다보이는 경계 절벽이다. (절정~초절정)" },
  ab_cliff_2:  { region:"abyss",   name:"종남 설선 2",    mx:-15,  my:-468, safe:false, exits:{ 남:"ab_cliff", 북:"ab_ice" }, spawns:["cliff_guard","swordman"], spawnRule:{ min:4, max:7, pool:["cliff_guard","swordman","swordman"] }, desc:"만년설이 덮이기 시작하는 고지대. 화경급 수호령이 길을 막는다. (화경)" },
  ab_ice:      { region:"abyss",   name:"만년 빙굴",      mx:-15,  my:-540, safe:false, exits:{ 남:"ab_cliff_2", 동:"ab_altar" }, spawns:["swordman","shade","blood_monk"], spawnRule:{ min:4, max:6, pool:["swordman","shade","shade","blood_monk"] }, desc:"푸른 한기가 내공을 단련시키는 동굴이다. (현경)" },
  ab_altar:    { region:"abyss",   name:"무극단 제단",    mx:145,  my:-540, safe:false, joinSect:"evil", exits:{ 서:"ab_ice", 북:"ab_trib" }, spawns:["shade","blood_monk","abyss_general"], spawnRule:{ min:5, max:7, pool:["shade","blood_monk","abyss_general"] }, desc:"사파 제단. (명령: 문파 사파) (현경~생사경)" },
  ab_trib:     { region:"abyss",   name:"천겁대",         mx:145,  my:-612, safe:false, exits:{ 남:"ab_altar", 동:"ab_horde" }, spawns:["boss","blood_monk","abyss_general"], spawnRule:{ min:3, max:5, pool:["blood_monk","abyss_general"] }, desc:"천겁 마존이 도사리는 결전지. 동쪽으로 만마혈전터가 열려 있다. (자연경 보스)" },
  ab_horde:    { region:"abyss",   name:"만마혈전터",     mx:305,  my:-612, safe:false, horde:{ min:15, max:20 }, exits:{ 서:"ab_trib" }, spawns:["shade","blood_monk","abyss_general","swordman"], desc:"사방에서 마교 대군(15~20명)이 몰려드는 초광역 격전지! 20체 광역 무공의 진가를 시험하라." }
};

MURIM.QUICK_DESTS = [
  { id:"ly_inn",      label:"낙양 객잔 (안전)" },
  { id:"ly_escort",   label:"낙양 표국 (보험)" },
  { id:"ly_pawn",     label:"회춘당 전당포 (상점)" },
  { id:"ly_market",   label:"낙양 저잣거리 1 (삼류 초)" },
  { id:"ly_market_2", label:"낙양 저잣거리 2 (삼류 중)" },
  { id:"ly_market_3", label:"낙양 저잣거리 3 (삼류 후)" },
  { id:"ly_market_4", label:"낙양 저잣거리 4 (삼류 말)" },
  { id:"jh_bamboo",   label:"창랑 대나무숲 1 (이류 초)" },
  { id:"jh_bamboo_2", label:"창랑 대나무숲 2 (이류 중)" },
  { id:"jh_bamboo_3", label:"창랑 대나무숲 3 (이류 후)" },
  { id:"jh_bamboo_4", label:"창랑 대나무숲 4 (일류 초)" },
  { id:"jh_fort",     label:"흑풍채 산채 1 (일류)" },
  { id:"jh_fort_2",   label:"흑풍채 내성 2 (일류~절정)" },
  { id:"hs_hall",     label:"화산 장문전 (정파)" },
  { id:"hs_tomb",     label:"검총 석실 (화경)" },
  { id:"sc_entry",    label:"촉중 입구 1 (이류~일류)" },
  { id:"sc_woods",    label:"촉중 독무림 (절정)" },
  { id:"ab_cliff",    label:"종남 절벽 1 (초절정)" },
  { id:"ab_cliff_2",  label:"종남 설선 2 (화경)" },
  { id:"ab_ice",      label:"만년 빙굴 (현경)" },
  { id:"ab_altar",    label:"무극단 제단 (사파)" },
  { id:"ab_trib",     label:"천겁대 (보스)" },
  { id:"ab_horde",    label:"만마혈전터 (15~20명)" }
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
    { name:"길찾기 / 즉시 이동", usage:"이동 <장소> | 가 <장소> | 지도", desc:"예: '이동 저잣거리 3', '이동 대나무숲 2', '이동 만마혈전터'. 최단 경로를 계산해 즉시 이동합니다(평상/경계중 가능)." },
    { name:"자동무공 / 자동사냥 / 자동물약", usage:"자동무공 <무공>, 자동사냥 [끔], 자동물약 <비율|끔>", desc:"자동사냥 시 현재 방에서 교전·운기조식·물약 복용·재출현 재진입을 자동 수행하며, 약품 소진+기혈 25% 이하 시 비상 귀환합니다." },
    { name:"신법(경공) 운용", usage:"신법 <이름> | 신법 끔", desc:"토글형 신법으로 회피(최대 65%)·도망·비상 귀환·경계유예가 상승하며, 회피/도망 시 숙련도가 오릅니다. 내공 30 이하에선 자동 휴지됩니다." },
    { name:"귀환", usage:"귀환", desc:"낙양 객잔으로 즉시 귀환합니다. (실시간교전 중엔 내공 20 소모, 75% 확률 비상 귀환)" },
    { name:"실시간 공방 / 차단 / 호신", usage:"공격, 시전 <무공>, 차단, 호신, 도망", desc:"경계 유예(3.5초) 중에는 싸우지 않고 이동·대화·뒤져가 가능합니다." },
    { name:"대화 / 전달 / 뒤져 / 임무", usage:"대화 [NPC], 전달 <NPC> <물품>, 뒤져, 임무", desc:"NPC와 대화해 기연을 받고, 요구 물품을 전하거나 숨겨진 장소를 뒤져 단서를 찾으세요." },
    { name:"장비 / 비급 / 중복정리 / 보험", usage:"입어/벗어, 연독, 판매 <품명> [수량|전체], 중복정리", desc:"10성 만렙 비급 연독과 동일 장비 재착용이 차단되며, 회춘당 [중복정리]로 여분 장비·만렙 비급을 일괄 판매합니다." }
  ],
  events: [
    { name:"v8.8 초반 무공 밸런스 · 자동사냥 · 신법(경공)", meta:"자동물약 · 동적 무공 바", desc:"새 게임은 삼재검법·운기조식·초상비로 시작하며, 매화/천마/진기는 비급·기연으로 해금합니다. 자동사냥(+자동물약 40%·위험 시 비상 귀환), 토글형 신법 4종, 해금 무공 동적 빠른 버튼을 지원합니다." },
    { name:"v8.7 중복 차단 · 경지 제한 · 밸런스 정밀 조율", meta:"T7 심연 마장 · 최소 관통", desc:"10성 만렙 비급 연독과 동일 장비 재착용을 차단하고, 장비 경지 제한(reqRealm)과 전당포 [중복정리] 일괄판매를 추가했습니다. T0~T8 몬스터 수치를 단조 증가로 재조정하고 최소 관통 비율(12~25%)을 적용해 후반 전투 긴장감을 보강했습니다." },
    { name:"v8.6 단계별 사냥터 (31방) & 경계 유예", meta:"리젠 선공 · 흔들림 제거", desc:"저잣거리 1→2→3→4, 창랑 대나무숲 1~4, 촉중 입구 1→협곡 2, 흑풍채 산채 1→내성 2, 종남 절벽 1→설선 2로 난이도가 완만히 오릅니다. 선공몹은 3.5초 경계 유예를 주며, 2단계 이상 낮은 일반 선공몹은 기세에 눌려 덤비지 않습니다. 적 리젠 시 자동 감시·재선공하며 화면 흔들림을 제거했습니다." },
    { name:"v8.5 와이드 3열 UI & 기연 10편 완성", meta:"생동감 광역 로그", desc:"PC 와이드 화면의 양옆 여백을 캐릭터/장비/소지품/임무(좌)와 상시 지도/현장 브리핑(우)으로 채웠으며, 기연 시나리오가 총 10편으로 확장되었습니다." },
    { name:"경지·초식 명중 판정 (고증형)", meta:"필중 & 받아넘김", desc:"2단계 이상 하위 적이나 자연경의 하위 적 공격은 100% 필중합니다. 동급·보스 강적만 3~5% 확률로 흘려내거나 받아넘깁니다." }
  ],
  maps: {
    강호전체도: `                                     [천겁대] ──동── [만마혈전터(15~20명)]\n                                        │\n                      [만년 빙굴] ──동── [무극단 제단]\n                           │\n                      [종남 설선 2]\n                           │\n                      [종남 절벽 1]\n                           │\n                      [흑풍채 내성 2]\n                           │\n                      [흑풍채 산채 1]\n                           │\n                      [창랑 대나무숲 4]\n                           │\n     [화산 장문전]    [창랑 대나무숲 3]\n          │                │\n[검총]─[옥녀봉]       [창랑 대나무숲 2]\n          │                │\n     [화산 산문]─[황하나루]─[창랑대숲 1]─[백년폐사찰]\n                           │\n  [비취 약초답]       [낙양 저잣거리 4]\n       │                   │\n  [촉중 독무림]─[당가별채] [낙양 저잣거리 3]\n       │                   │\n  [촉중 협곡 2]       [낙양 저잣거리 2]\n       │                   │\n  [촉중 입구 1]─[회춘당]─[낙양 저잣거리 1]─[청풍무관]\n                           │\n                       [낙양 객잔]\n                           │\n                       [낙양 표국]`
  }
};
