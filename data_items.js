window.MURIM = window.MURIM || {};

MURIM.SLOT_NAMES = {
  weapon:"무기", armor:"갑옷", helm:"투구", bracer:"호완",
  boots:"신발", belt:"요대", pendant:"옥패", ring:"지환"
};
MURIM.SLOT_ORDER = ["weapon", "armor", "helm", "bracer", "boots", "belt", "pendant", "ring"];
MURIM.LEGACY_SLOT_MAP = { acc:"pendant" };

MURIM.SKILLS = {
  samjae_sword: {
    id:"samjae_sword", name:"삼재검법", aliases:["삼재","검법"], type:"attack", align:"none", sound:"sword",
    unlockedByDefault:true, mpCost:8, cooldownMs:1100, baseAoe:1,
    forms:[
      { reqStar:1,  name:"1식·천식(天式)", mp:8,  power:20, aoe:1,  text:"검끝을 하늘로 들어 일직선으로 내려꽂으며" },
      { reqStar:4,  name:"2식·지식(地式)", mp:14, power:38, aoe:2,  text:"낮게 깔린 검로로 무릎과 단전 앞을 훑으며" },
      { reqStar:7,  name:"3식·인식(人式)", mp:22, power:64, aoe:4,  text:"상하의 허점을 동시에 노리는 삼재 합일 일격으로" },
      { reqStar:10, name:"4식·삼재귀원",   mp:34, power:112,aoe:10, text:"【극의】 세 초식이 한 호흡에 겹치며 사방을 가르는 검강으로" }
    ]
  },
  ilji_gwansu: {
    id:"ilji_gwansu", name:"일지관수", aliases:["일지","관수"], type:"attack", align:"none", sound:"qi",
    unlockedByDefault:false, mpCost:12, cooldownMs:1000, baseAoe:1,
    forms:[
      { reqStar:1,  name:"1식·점혈지",   mp:10, power:32, aoe:1, text:"검지 끝에 기를 모아 날카롭게 찌르며" },
      { reqStar:4,  name:"2식·연환지",   mp:16, power:56, aoe:2, text:"허공에 연달아 지풍을 쏘아내며" },
      { reqStar:7,  name:"3식·파갑지",   mp:24, power:88, aoe:3, text:"단단한 호신강기를 꿰뚫는 일지로" },
      { reqStar:10, name:"4식·일지파천", mp:36, power:142,aoe:5, text:"【극의】 하늘을 뚫을 듯한 단 한 줄기 지강으로" }
    ]
  },
  geumgang_body: {
    id:"geumgang_body", name:"금강불괴", aliases:["금강","불괴"], type:"buff", align:"none", sound:"guard",
    unlockedByDefault:false, mpCost:18, cooldownMs:6500, baseAoe:0,
    forms:[
      { reqStar:1,  name:"1식·철포삼",   mp:18, hp:45,  guardMs:5000, text:"피부에 금빛 강기를 두르며" },
      { reqStar:4,  name:"2식·금종조",   mp:24, hp:95,  guardMs:6000, text:"거대한 금빛 종 형상의 방어막을 펼치며" },
      { reqStar:7,  name:"3식·나한호신", mp:32, hp:165, guardMs:7000, text:"나한의 불괴신공을 전신에 운행하며" },
      { reqStar:10, name:"4식·금강불괴체",mp:42, hp:280, guardMs:8500, text:"【극의】 도검이 닿지 않는 금강불괴의 경지로" }
    ]
  },
  huashan_plum: {
    id:"huashan_plum", name:"화산매화검", aliases:["매화","화산"], type:"attack", align:"ortho", sound:"sword",
    unlockedByDefault:false, mpCost:18, cooldownMs:1500, baseAoe:1,
    forms:[
      { reqStar:1,  name:"1식·청풍매영", mp:16, power:42, aoe:1,  text:"매화 가지가 스치듯 가벼운 검영 세 줄기로" },
      { reqStar:4,  name:"2식·만개홍매", mp:26, power:74, aoe:3,  text:"붉은 꽃잎이 소용돌이치며 시야를 가르는 연검으로" },
      { reqStar:7,  name:"3식·낙화비검", mp:38, power:118,aoe:6,  text:"흩날리는 검기가 비처럼 쏟아지며" },
      { reqStar:10, name:"4식·설중만매", mp:54, power:178,aoe:12, text:"【극의】 한겨울 설산에 만개한 매화 검림으로" }
    ]
  },
  nakhwa_yusu: {
    id:"nakhwa_yusu", name:"낙화유수", aliases:["낙화","유수"], type:"attack", align:"ortho", sound:"sword",
    unlockedByDefault:false, mpCost:18, cooldownMs:1400, baseAoe:2,
    forms:[
      { reqStar:1,  name:"1식·유수검",   mp:16, power:46, aoe:2, text:"강물이 흐르듯 부드러운 검세로" },
      { reqStar:4,  name:"2식·낙화분비", mp:24, power:82, aoe:4, text:"떨어지는 꽃잎처럼 흩어지는 검영으로" },
      { reqStar:7,  name:"3식·청류회선", mp:36, power:128,aoe:7, text:"소용돌이치는 물결 같은 연검으로" },
      { reqStar:10, name:"4식·만화유수", mp:50, power:190,aoe:12,text:"【극의】 끝없이 이어지는 낙화유수의 검결로" }
    ]
  },
  tanji_shingong: {
    id:"tanji_shingong", name:"탄지신공", aliases:["탄지"], type:"attack", align:"ortho", sound:"qi",
    unlockedByDefault:false, mpCost:24, cooldownMs:1600, baseAoe:2,
    forms:[
      { reqStar:1,  name:"1식·탄지풍",   mp:20, power:64, aoe:2, text:"손가락을 튕겨 날카로운 기탄을 날리며" },
      { reqStar:4,  name:"2식·연탄지",   mp:30, power:108,aoe:4, text:"연달아 터지는 지풍 탄환으로" },
      { reqStar:7,  name:"3식·파공탄",   mp:42, power:162,aoe:6, text:"허공을 찢는 소림 탄지신공으로" },
      { reqStar:10, name:"4식·만탄귀종", mp:58, power:235,aoe:10,text:"【극의】 사방의 혈도를 동시에 꿰뚫는 신공으로" }
    ]
  },
  dalma_sword: {
    id:"dalma_sword", name:"달마삼검", aliases:["달마"], type:"attack", align:"ortho", sound:"sword",
    unlockedByDefault:false, mpCost:32, cooldownMs:2100, baseAoe:3,
    forms:[
      { reqStar:1,  name:"1식·서래법음", mp:28, power:88, aoe:3,  text:"불경 소리처럼 울려 퍼지는 검기로" },
      { reqStar:4,  name:"2식·대라일망", mp:40, power:142,aoe:6,  text:"하늘을 덮는 그물 같은 검망으로" },
      { reqStar:7,  name:"3식·일주마천", mp:56, power:210,aoe:10, text:"마군을 쓸어버리는 금빛 검강으로" },
      { reqStar:10, name:"4식·달마귀원", mp:74, power:295,aoe:15, text:"【극의】 삼검이 합일하여 대지를 정화하는 불검으로" }
    ]
  },
  cheonma_palm: {
    id:"cheonma_palm", name:"천마장풍", aliases:["천마","장풍"], type:"attack", align:"evil", sound:"palm",
    unlockedByDefault:false, mpCost:24, cooldownMs:1900, baseAoe:2,
    forms:[
      { reqStar:1,  name:"1식·파공장",   mp:22, power:58, aoe:2,  text:"묵중한 장풍을 밀어내어" },
      { reqStar:4,  name:"2식·마천연장", mp:34, power:98, aoe:4,  text:"검은 파공을 연달아 터뜨리며" },
      { reqStar:7,  name:"3식·혈뢰진",   mp:48, power:148,aoe:7,  text:"천둥처럼 울리는 마기로" },
      { reqStar:10, name:"4식·마천일장", mp:68, power:225,aoe:12, text:"【극의】 대지를 함몰시키는 마인의 손바닥으로" }
    ]
  },
  blood_cloud: {
    id:"blood_cloud", name:"혈천공", aliases:["혈천","혈공"], type:"attack", align:"evil", sound:"qi",
    unlockedByDefault:false, mpCost:30, cooldownMs:2100, baseAoe:4,
    forms:[
      { reqStar:1,  name:"1식·혈운기",   mp:28, power:82, aoe:4,  text:"핏빛 구름을 흩뿌리며" },
      { reqStar:4,  name:"2식·혈우폭",   mp:40, power:132,aoe:7,  text:"붉은 비처럼 내력을 쏟아부으며" },
      { reqStar:7,  name:"3식·적천파",   mp:56, power:192,aoe:11, text:"사방의 기혈을 뒤흔드는 혈풍으로" },
      { reqStar:10, name:"4식·혈세천하", mp:78, power:285,aoe:15, text:"【극의】 하늘을 붉게 물들이는 살기로" }
    ]
  },
  mancheon_hwau: {
    id:"mancheon_hwau", name:"만천화우", aliases:["만천","화우"], type:"attack", align:"evil", sound:"sword",
    unlockedByDefault:false, mpCost:38, cooldownMs:2400, baseAoe:8,
    forms:[
      { reqStar:1,  name:"1식·비침우",   mp:34, power:86, aoe:8,  text:"수십 발의 암기를 부채꼴로 뿌리며" },
      { reqStar:4,  name:"2식·독화만개", mp:48, power:138,aoe:12, text:"보랏빛 독침을 사방에 흩뿌리며" },
      { reqStar:7,  name:"3식·천우폭풍", mp:64, power:205,aoe:16, text:"온 하늘을 뒤덮는 암기 폭풍으로" },
      { reqStar:10, name:"4식·만천화우극",mp:86,power:295,aoe:20, text:"【극의·20체】 하늘 가득 꽃비처럼 쏟아지는 절명의 암기로" }
    ]
  },
  cheonma_sword: {
    id:"cheonma_sword", name:"천마검", aliases:["마검"], type:"attack", align:"evil", sound:"sword",
    unlockedByDefault:false, mpCost:46, cooldownMs:2600, baseAoe:6,
    forms:[
      { reqStar:1,  name:"1식·마영참",   mp:40, power:118,aoe:6,  text:"검은 검영을 휘둘러" },
      { reqStar:4,  name:"2식·천마군림", mp:56, power:182,aoe:10, text:"압도적인 마기로 전장을 짓누르며" },
      { reqStar:7,  name:"3식·멸세심검", mp:74, power:260,aoe:15, text:"형체 없는 심검의 파동으로" },
      { reqStar:10, name:"4식·천마강림", mp:98, power:365,aoe:20, text:"【극의·20체】 천마의 의지가 실린 무형 마검으로" }
    ]
  },
  heupseong: {
    id:"heupseong", name:"흡성대법", aliases:["흡성"], type:"drain", align:"evil", sound:"qi",
    unlockedByDefault:false, mpCost:22, cooldownMs:2500, baseAoe:3,
    forms:[
      { reqStar:1,  name:"1식·흡기",     mp:20, power:55, aoe:2, drainRate:0.35, text:"상대의 내력을 끌어당기며" },
      { reqStar:4,  name:"2식·혈기흡수", mp:28, power:92, aoe:3, drainRate:0.42, text:"소용돌이치는 흡력으로 기혈을 빨아들이며" },
      { reqStar:7,  name:"3식·성신흡인", mp:38, power:142,aoe:5, drainRate:0.50, text:"주위 적들의 정기를 한꺼번에 흡수하며" },
      { reqStar:10, name:"4식·만물귀흡", mp:52, power:210,aoe:8, drainRate:0.60, text:"【극의】 천지의 기운과 적의 내공을 통째로 삼키며" }
    ]
  },
  taiji_supreme: {
    id:"taiji_supreme", name:"태극무극진기", aliases:["진기","무극","태극"], type:"attack", align:"both", sound:"qi",
    unlockedByDefault:false, mpCost:42, cooldownMs:2800, baseAoe:5,
    forms:[
      { reqStar:1,  name:"1식·음양교차", mp:36, power:95, aoe:5,  text:"음양의 기운을 엮어" },
      { reqStar:4,  name:"2식·태극선풍", mp:52, power:152,aoe:10, text:"회오리치는 진기로" },
      { reqStar:7,  name:"3식·무극폭렬", mp:72, power:220,aoe:15, text:"사방을 뒤덮는 진기 파동으로" },
      { reqStar:10, name:"4식·무극귀원", mp:96, power:325,aoe:20, text:"【극의·20체】 모든 인과를 쓸어버리는 태극 진기로" }
    ]
  },
  dragon_palm: {
    id:"dragon_palm", name:"강룡십팔장", aliases:["강룡","십팔장"], type:"attack", align:"both", sound:"palm",
    unlockedByDefault:false, mpCost:48, cooldownMs:2700, baseAoe:6,
    forms:[
      { reqStar:1,  name:"1식·항룡유회", mp:42, power:125,aoe:6,  text:"용이 포효하듯 강맹한 장력으로" },
      { reqStar:4,  name:"2식·비룡재천", mp:58, power:190,aoe:10, text:"허공에서 내려찍는 용형 장풍으로" },
      { reqStar:7,  name:"3식·견룡재전", mp:76, power:265,aoe:15, text:"대지를 울리는 연환 용장으로" },
      { reqStar:10, name:"4식·신룡파천", mp:100,power:390,aoe:20, text:"【극의·20체】 고금 제일의 용음이 천지를 가르며" }
    ]
  },
  dokgo_sword: {
    id:"dokgo_sword", name:"독고구검", aliases:["독고","구검"], type:"attack", align:"both", sound:"sword",
    unlockedByDefault:false, mpCost:50, cooldownMs:2600, baseAoe:6,
    forms:[
      { reqStar:1,  name:"1식·총결식",   mp:44, power:132,aoe:6,  text:"모든 무공의 빈틈을 꿰뚫어 보며" },
      { reqStar:4,  name:"2식·파검식",   mp:60, power:200,aoe:10, text:"상대의 초식을 무력화하는 검로로" },
      { reqStar:7,  name:"3식·파기식",   mp:78, power:280,aoe:15, text:"내공의 흐름을 단숨에 끊어내는 검기로" },
      { reqStar:10, name:"4식·무초승유초",mp:102,power:410,aoe:20,text:"【극의·20체】 초식 없는 극치의 일검으로 전장을 휩쓸며" }
    ]
  },
  basic_qigong: {
    id:"basic_qigong", name:"운기조식", aliases:["운기","내공"], type:"heal", align:"none", sound:"qi",
    unlockedByDefault:true, mpCost:0, cooldownMs:1900, baseAoe:0,
    forms:[
      { reqStar:1,  name:"1식·단전호흡", mp:0, hp:30, mpGain:36, text:"단전에 기운을 모으며" },
      { reqStar:4,  name:"2식·소주천",   mp:0, hp:65, mpGain:75, text:"경맥을 따라 맑은 기류를 돌리며" },
      { reqStar:7,  name:"3식·대주천",   mp:0, hp:120,mpGain:135,text:"전신의 혈도를 일시에 열며" },
      { reqStar:10, name:"4식·환골탈태", mp:0, hp:220,mpGain:240,text:"【극의】 천지의 정기를 끌어들이며" }
    ]
  },
  chosangbi: {
    id:"chosangbi", name:"초상비", aliases:["초상","초상비","경공"], type:"qinggong", align:"none", sound:"miss",
    unlockedByDefault:true, mpCost:4, cooldownMs:0, baseAoe:0,
    forms:[
      { reqStar:1,  name:"1식·풀잎밟기",   mp:4, dodge:0.08, flee:0.08, recall:0.05, graceMs:1000, text:"풀잎 끝을 스치듯 가볍게 비껴" },
      { reqStar:4,  name:"2식·청풍보",     mp:4, dodge:0.11, flee:0.10, recall:0.07, graceMs:1200, text:"맑은 바람처럼 발을 빼며" },
      { reqStar:7,  name:"3식·비연초상",   mp:5, dodge:0.14, flee:0.12, recall:0.09, graceMs:1400, text:"제비가 스치듯 허공을 밟으며" },
      { reqStar:10, name:"4식·무영초상비", mp:5, dodge:0.17, flee:0.15, recall:0.11, graceMs:1600, text:"【극의】 흔적도 남기지 않고 스치듯" }
    ]
  },
  dapseol: {
    id:"dapseol", name:"답설무흔", aliases:["답설","무흔"], type:"qinggong", align:"ortho", sound:"miss",
    unlockedByDefault:false, mpCost:6, cooldownMs:0, baseAoe:0,
    forms:[
      { reqStar:1,  name:"1식·설상행",     mp:6, dodge:0.12, flee:0.12, recall:0.08, graceMs:1500, text:"눈 위를 걷듯 소리 없이 미끄러져" },
      { reqStar:4,  name:"2식·빙하무흔",   mp:6, dodge:0.15, flee:0.15, recall:0.10, graceMs:1700, text:"얼음결을 타듯 부드럽게 흘리며" },
      { reqStar:7,  name:"3식·청설비영",   mp:6, dodge:0.18, flee:0.17, recall:0.12, graceMs:1900, text:"흩날리는 설영 속에 몸을 감추어" },
      { reqStar:10, name:"4식·만리설무흔", mp:7, dodge:0.22, flee:0.20, recall:0.15, graceMs:2100, text:"【극의】 만리 설원에도 발자국 없이" }
    ]
  },
  gwiyeongbo: {
    id:"gwiyeongbo", name:"귀영보", aliases:["귀영","영보"], type:"qinggong", align:"evil", sound:"miss",
    unlockedByDefault:false, mpCost:6, cooldownMs:0, baseAoe:0,
    forms:[
      { reqStar:1,  name:"1식·암영보",     mp:6, dodge:0.14, flee:0.14, recall:0.08, graceMs:1500, text:"어둠의 그림자 속으로 스며들어" },
      { reqStar:4,  name:"2식·잔상분신",   mp:6, dodge:0.17, flee:0.16, recall:0.10, graceMs:1700, text:"흐릿한 잔상만 남긴 채" },
      { reqStar:7,  name:"3식·혈영순보",   mp:6, dodge:0.20, flee:0.19, recall:0.12, graceMs:1900, text:"귀신같은 찰나의 순보로" },
      { reqStar:10, name:"4식·귀영환형",   mp:7, dodge:0.24, flee:0.22, recall:0.15, graceMs:2100, text:"【극의】 형체를 지우듯 어둠에 녹아" }
    ]
  },
  neungpa: {
    id:"neungpa", name:"능파미보", aliases:["능파","미보"], type:"qinggong", align:"both", sound:"miss",
    unlockedByDefault:false, mpCost:8, cooldownMs:0, baseAoe:0,
    forms:[
      { reqStar:1,  name:"1식·수파보",     mp:8, dodge:0.18, flee:0.18, recall:0.12, graceMs:2500, text:"물결 위를 거닐듯 절묘한 보법으로" },
      { reqStar:4,  name:"2식·팔괘유보",   mp:8, dodge:0.22, flee:0.21, recall:0.15, graceMs:2500, text:"팔괘의 방위를 짚어 흐르듯" },
      { reqStar:7,  name:"3식·약수삼천",   mp:8, dodge:0.27, flee:0.25, recall:0.18, graceMs:2500, text:"약수 삼천 리를 건너듯 표표히" },
      { reqStar:10, name:"4식·능파무극",   mp:9, dodge:0.32, flee:0.28, recall:0.20, graceMs:2500, text:"【극의】 천지 간에 막힘없는 신묘한 보법으로" }
    ]
  }
};

MURIM.ITEMS = {
  금창약: { type:"medicine", price:40,  hp:90,  hpPct:0.18, mp:0,   mpPct:0,    desc:"외상용 기본 환약 (기혈 +90 또는 최대 18%)" },
  청심단: { type:"medicine", price:95,  hp:45,  hpPct:0.10, mp:150, mpPct:0.30, desc:"단전 진정 환약 (기혈 10%, 내공 30%)" },
  백초환: { type:"medicine", price:230, hp:480, hpPct:0.45, mp:340, mpPct:0.40, desc:"고수용 영약 (기혈 45%, 내공 40%)" },
  음양속고구환단: { type:"elixir", price:600, permMp:20, permHp:30, naegi:15, desc:"전설의 내공약 (영구 기혈·내공 + 내기 +15)" },

  목검:     { type:"equip", slot:"weapon", reqRealm:0, price:60,   atk:8,   def:0,  maxHp:0,   maxMp:0,  dodge:0,    desc:"수련용 목검 (공격 +8)" },
  철검:     { type:"equip", slot:"weapon", reqRealm:1, price:220,  atk:22,  def:0,  maxHp:0,   maxMp:0,  dodge:0,    desc:"강호 입문자용 철검 (공격 +22)" },
  청동검:   { type:"equip", slot:"weapon", reqRealm:3, price:540,  atk:46,  def:4,  maxHp:40,  maxMp:0,  dodge:0,    desc:"왕릉 석실의 청동검 (공격 +46, 방어 +4, 기혈 +40)" },
  화산명검: { type:"equip", slot:"weapon", reqRealm:5, price:1350, atk:92,  def:8,  maxHp:80,  maxMp:60, dodge:0.03, desc:"매화 문양이 새겨진 명검 (공격 +92, 방어 +8, 내공 +60)" },
  혈마도:   { type:"equip", slot:"weapon", reqRealm:6, price:1600, atk:118, def:0,  maxHp:120, maxMp:40, dodge:0,    desc:"살기가 서린 사파의 보도 (공격 +118, 기혈 +120)" },
  천겁신검: { type:"equip", slot:"weapon", reqRealm:8, price:3800, atk:185, def:20, maxHp:300, maxMp:180,dodge:0.05, desc:"천겁 마존의 신병 (공격 +185, 방어 +20, 기혈 +300)" },

  무명도복: { type:"equip", slot:"armor", reqRealm:0, price:80,   atk:0, def:6,  maxHp:30,  maxMp:0,  dodge:0.01, desc:"질긴 무명 도복 (방어 +6, 기혈 +30)" },
  철갑포:   { type:"equip", slot:"armor", reqRealm:2, price:420,  atk:0, def:22, maxHp:110, maxMp:0,  dodge:0,    desc:"철편을 덧댄 전포 (방어 +22, 기혈 +110)" },
  청홍갑:   { type:"equip", slot:"armor", reqRealm:4, price:1250, atk:6, def:48, maxHp:260, maxMp:50, dodge:0.02, desc:"기연 방어구 청홍갑 (방어 +48, 기혈 +260, 공격 +6)" },
  현천보갑: { type:"equip", slot:"armor", reqRealm:7, price:2900, atk:15,def:88, maxHp:520, maxMp:150,dodge:0.04, desc:"도검이 뚫지 못하는 보갑 (방어 +88, 기혈 +520)" },

  모시머리띠: { type:"equip", slot:"helm", reqRealm:0,  price:110,  atk:0,  def:5,  maxHp:25,  maxMp:20, dodge:0.01, desc:"정신을 맑게 하는 머리띠 (방어 +5, 내공 +20)" },
  경공신발:   { type:"equip", slot:"boots", reqRealm:1, price:320,  atk:0,  def:10, maxHp:40,  maxMp:20, dodge:0.06, desc:"도망·회피에 유리한 경공화 (회피 +6%, 방어 +10)" },
  금강석아대: { type:"equip", slot:"acc", reqRealm:1,   price:380,  atk:14, def:12, maxHp:60,  maxMp:0,  dodge:0,    desc:"단단한 금강석 손목아대 (공격 +14, 방어 +12)" },
  호박노리개: { type:"equip", slot:"acc", reqRealm:2,   price:520,  atk:10, def:16, maxHp:90,  maxMp:80, dodge:0.02, desc:"호신 기운이 깃든 노리개 (방어 +16, 내공 +80)" },
  태극옥패:   { type:"equip", slot:"acc", reqRealm:6,   price:1800, atk:36, def:32, maxHp:220, maxMp:220,dodge:0.05, desc:"음양 조화의 영옥 (공격 +36, 방어 +32, 기혈/내공 +220)" },

  // 비급 (무공서 16종)
  삼재검법비급:     { type:"scroll", price:180,  skillId:"samjae_sword",   masteryGain:120, desc:"연독 시 삼재검법 숙련도 +120" },
  일지관수비급:     { type:"scroll", price:220,  skillId:"ilji_gwansu",    masteryGain:120, desc:"연독 시 [일지관수] 해금 또는 숙련 +120" },
  금강불괴비급:     { type:"scroll", price:380,  skillId:"geumgang_body",  masteryGain:120, desc:"연독 시 [금강불괴] 해금 또는 숙련 +120" },
  화산매화검비급:   { type:"scroll", price:360,  skillId:"huashan_plum",   masteryGain:140, desc:"연독 시 화산매화검 숙련도 +140" },
  낙화유수비급:     { type:"scroll", price:380,  skillId:"nakhwa_yusu",    masteryGain:130, desc:"연독 시 [낙화유수] 해금 또는 숙련 +130" },
  탄지신공비급:     { type:"scroll", price:550,  skillId:"tanji_shingong", masteryGain:130, desc:"연독 시 [탄지신공] 해금 또는 숙련 +130" },
  달마삼검비급:     { type:"scroll", price:880,  skillId:"dalma_sword",    masteryGain:140, desc:"연독 시 [달마삼검] 해금 또는 숙련 +140" },
  천마장풍비급:     { type:"scroll", price:420,  skillId:"cheonma_palm",   masteryGain:140, desc:"연독 시 천마장풍 숙련도 +140" },
  혈천공비급:       { type:"scroll", price:800,  skillId:"blood_cloud",    masteryGain:130, desc:"연독 시 [혈천공] 해금 또는 숙련 +130" },
  만천화우비급:     { type:"scroll", price:1400, skillId:"mancheon_hwau",  masteryGain:140, desc:"연독 시 [만천화우(20체)] 해금 또는 숙련 +140" },
  천마검비급:       { type:"scroll", price:1800, skillId:"cheonma_sword",  masteryGain:150, desc:"연독 시 [천마검(20체)] 해금 또는 숙련 +150" },
  흡성대법비급:     { type:"scroll", price:1300, skillId:"heupseong",      masteryGain:140, desc:"연독 시 [흡성대법] 해금 또는 숙련 +140" },
  운기조식비급:     { type:"scroll", price:320,  skillId:"basic_qigong",   masteryGain:140, desc:"연독 시 운기조식 숙련도 +140" },
  태극무극진기비급: { type:"scroll", price:950,  skillId:"taiji_supreme",  masteryGain:150, desc:"연독 시 태극무극진기 숙련도 +150" },
  강룡십팔장비급:   { type:"scroll", price:2200, skillId:"dragon_palm",    masteryGain:150, desc:"연독 시 [강룡십팔장(20체)] 해금 또는 숙련 +150" },
  독고구검비급:     { type:"scroll", price:2400, skillId:"dokgo_sword",    masteryGain:150, desc:"연독 시 [독고구검(20체)] 해금 또는 숙련 +150" },
  초상비비급:       { type:"scroll", price:200,  skillId:"chosangbi",      masteryGain:130, desc:"연독 시 신법 [초상비] 해금 또는 숙련 +130" },
  답설무흔비급:     { type:"scroll", price:650,  skillId:"dapseol",        masteryGain:140, desc:"연독 시 정파 신법 [답설무흔] 해금 또는 숙련 +140" },
  귀영보비급:       { type:"scroll", price:720,  skillId:"gwiyeongbo",     masteryGain:140, desc:"연독 시 사파 신법 [귀영보] 해금 또는 숙련 +140" },
  능파미보비급:     { type:"scroll", price:2100, skillId:"neungpa",        masteryGain:150, desc:"연독 시 전설 신법 [능파미보] 해금 또는 숙련 +150" },

  // 기연·시나리오 전용 물품 (판매·사망 드랍 보호)
  백사주:     { type:"quest", price:0, soulbound:true, desc:"백담선생이 빚어 준 맑은 백사주. 취선노인께 전해 드리자." },
  사슴녹용:   { type:"quest", price:0, soulbound:true, desc:"창랑 대나무숲 수풀에서 찾은 귀한 약재. 백담선생이 찾고 있다." },
  적송오지:   { type:"quest", price:0, soulbound:true, desc:"취선노인이 건넨 붉은 소나무 껍질 편지. 정보꾼에게 해독을 부탁할 수 있다." },
  장군명패:   { type:"quest", price:0, soulbound:true, desc:"백년 폐사찰 불상 뒤 장군묘에서 발견한 청동 명패." },
  왕릉옥쇄:   { type:"quest", price:0, soulbound:true, desc:"검총 석실 지하왕릉 석관 뒤에서 나온 고대 옥쇄." },
  산채지령:   { type:"quest", price:0, soulbound:true, desc:"흑풍채 산채 양철심 일당이 지니던 암표 지령서." },
  금화주머니: { type:"quest", price:0, soulbound:true, desc:"봉인된 낙양 표국 은자 주머니. 표두에게 돌려주자." },
  천년독초:   { type:"quest", price:0, soulbound:true, desc:"비취 약초답에서 채취한 자줏빛 천년독초. 당가장로가 찾는다." },
  당가해독부: { type:"quest", price:0, soulbound:true, desc:"당가장로가 내어 준 촉중 해독 부적. 독무림 기연의 증표." },
  오소리담:     { type:"quest", price:0, soulbound:true, desc:"촉중 입구 오소리굴에서 구한 쓸개 약재. 황하 나루 노사공에게 전하자." },
  매화검비탁본: { type:"quest", price:0, soulbound:true, desc:"화산 옥녀봉 비석에서 베껴 낸 옛 매화검결 탁본. 장문인께 드리자." },
  혈마묵지:     { type:"quest", price:0, soulbound:true, desc:"종남 절벽 바위 틈에 숨겨진 혈마의 검은 서찰. 혈마사자에게 전하자." },
  만년빙정:     { type:"quest", price:0, soulbound:true, desc:"만년 빙굴 얼음 기둥에서 떼어 낸 극음의 수정. 빙굴은자가 찾는다." },
  양기화초:     { type:"quest", price:0, soulbound:true, desc:"촉중 독무림에서 채취한 극양의 붉은 풀. 만년빙정과 음양을 이룬다." }
};

MURIM.SHOP_LIST = ["금창약", "청심단", "백초환", "목검", "철검", "무명도복", "모시머리띠", "경공신발"];


// v9.0 무공 등급 및 1성~10성 배율 시스템 (상위 신공은 1성부터 입문 10성 이상 위력)
MURIM.SKILL_TIERS = {
  samjae_sword:   { grade:"입문", baseScale:1.15, starStep:0.08, naegiScale:0.4 },
  ilji_gwansu:    { grade:"입문", baseScale:1.25, starStep:0.09, naegiScale:0.5 },
  huashan_plum:   { grade:"상급", baseScale:1.85, starStep:0.13, naegiScale:0.8 },
  nakhwa_yusu:    { grade:"중급", baseScale:1.65, starStep:0.12, naegiScale:0.7 },
  tanji_shingong: { grade:"상급", baseScale:1.95, starStep:0.14, naegiScale:0.9 },
  dalma_sword:    { grade:"절기", baseScale:2.35, starStep:0.18, naegiScale:1.2 },
  cheonma_palm:   { grade:"상급", baseScale:1.90, starStep:0.14, naegiScale:0.9 },
  blood_cloud:    { grade:"절기", baseScale:2.30, starStep:0.18, naegiScale:1.2 },
  mancheon_hwau:  { grade:"절기", baseScale:2.45, starStep:0.19, naegiScale:1.3 },
  heupseong:      { grade:"절기", baseScale:2.10, starStep:0.15, naegiScale:1.1 },
  cheonma_sword:  { grade:"신공", baseScale:3.10, starStep:0.25, naegiScale:1.8 },
  taiji_supreme:  { grade:"신공", baseScale:2.95, starStep:0.24, naegiScale:1.7 },
  dragon_palm:    { grade:"신공", baseScale:3.25, starStep:0.26, naegiScale:1.9 },
  dokgo_sword:    { grade:"신공", baseScale:3.40, starStep:0.28, naegiScale:2.0 }
};

for (const [id, meta] of Object.entries(MURIM.SKILL_TIERS)) {
  if (MURIM.SKILLS[id]) Object.assign(MURIM.SKILLS[id], meta);
}

// 운기조식 개편: 비율(%) 대량 회복 + 영구 내기(최대 내공 & 무공 위력) 상승
MURIM.SKILLS.basic_qigong.forms = [
  { reqStar:1,  name:"1식·단전호흡", mp:0, hpPct:0.22, mpPct:0.35, naegiGain:2,  text:"단전에 맑은 진기를 모으며" },
  { reqStar:4,  name:"2식·소주천",   mp:0, hpPct:0.30, mpPct:0.48, naegiGain:5,  text:"경맥을 따라 진기를 순환시키며" },
  { reqStar:7,  name:"3식·대주천",   mp:0, hpPct:0.40, mpPct:0.65, naegiGain:12, text:"전신의 혈도를 일시에 열며" },
  { reqStar:10, name:"4식·환골탈태", mp:0, hpPct:0.55, mpPct:0.85, naegiGain:25, text:"【극의】 천지의 정기를 단전에 영구히 새기며" }
];


// v9.1 무공 계열(검법/권장/지암/기공/신법) 분류 및 무기 시너지
MURIM.SKILL_CAT_NAMES = {
  sword: "검법(劍法)",
  fist:  "권법·장법(拳掌)",
  finger:"지법·암기(指暗)",
  qi:    "기공·호신(氣功)",
  step:  "신법·경공(身法)"
};

MURIM.SKILL_CAT_MAP = {
  samjae_sword:"sword", huashan_plum:"sword", nakhwa_yusu:"sword",
  dalma_sword:"sword", cheonma_sword:"sword", dokgo_sword:"sword",
  cheonma_palm:"fist", dragon_palm:"fist",
  ilji_gwansu:"finger", tanji_shingong:"finger", mancheon_hwau:"finger",
  geumgang_body:"qi", blood_cloud:"qi", heupseong:"qi", taiji_supreme:"qi", basic_qigong:"qi",
  chosangbi:"step", dapseol:"step", gwiyeongbo:"step", neungpa:"step"
};

for (const [id, cat] of Object.entries(MURIM.SKILL_CAT_MAP)) {
  if (MURIM.SKILLS[id]) MURIM.SKILLS[id].category = cat;
}


// ============================================================================
// v10.0 확장 패치: 12성 대성 · 24종 무공 · 8슬롯/5등급/접두사/세트 · 2A 자동 분해 · 6플래그 단서
// ============================================================================
(function () {
  MURIM.MAX_SKILL_STAR = 12;

  // 1) 누락된 6종 무공 등급 보강 (입문·중급·상급·절기·신공 5등급 통일)
  const EXTRA_SKILL_TIERS = {
    basic_qigong:  { grade:"입문", baseScale:1.00, starStep:0.08, naegiScale:0.5 },
    geumgang_body: { grade:"중급", baseScale:1.45, starStep:0.11, naegiScale:0.7 },
    chosangbi:     { grade:"입문", baseScale:1.00, starStep:0.06, naegiScale:0.2 },
    dapseol:       { grade:"상급", baseScale:1.20, starStep:0.08, naegiScale:0.3 },
    gwiyeongbo:    { grade:"상급", baseScale:1.25, starStep:0.08, naegiScale:0.3 },
    neungpa:       { grade:"신공", baseScale:1.55, starStep:0.11, naegiScale:0.5 }
  };
  for (const [id, meta] of Object.entries(EXTRA_SKILL_TIERS)) {
    MURIM.SKILL_TIERS[id] = meta;
    if (MURIM.SKILLS[id]) Object.assign(MURIM.SKILLS[id], meta);
  }

  // 2) 신규 무공 4종 추가 (권법 2종 + 시나리오 분기 비전 2종 → 총 24종)
  const NEW_SKILLS = {
    cheolsango: {
      id:"cheolsango", name:"철산고", aliases:["철산","몸통"], type:"attack", align:"none", sound:"palm",
      category:"fist", grade:"중급", baseScale:1.55, starStep:0.11, naegiScale:0.6,
      unlockedByDefault:false, mpCost:16, cooldownMs:1400, baseAoe:2, breakPower:24,
      forms:[
        { reqStar:1,  name:"1식·어깨밀기", mp:14, power:42, aoe:2, text:"어깨를 낮추어 정면으로 들이받으며" },
        { reqStar:4,  name:"2식·철산충격", mp:22, power:76, aoe:4, text:"묵직한 진동이 실린 팔꿈치로 내리치며" },
        { reqStar:7,  name:"3식·붕산격",   mp:32, power:118,aoe:7, text:"바위도 부술 듯한 충격파를 터뜨리며" },
        { reqStar:10, name:"4식·태산압정", mp:46, power:176,aoe:12,text:"【극의】 태산이 무너지는 기세로 무리를 쓸어버리며" }
      ]
    },
    saengsa_fist: {
      id:"saengsa_fist", name:"생사멸갑권", aliases:["생사권","멸갑"], type:"attack", align:"both", sound:"palm",
      category:"fist", grade:"신공", baseScale:3.30, starStep:0.27, naegiScale:1.95,
      unlockedByDefault:false, mpCost:50, cooldownMs:2650, baseAoe:6, breakPower:55,
      forms:[
        { reqStar:1,  name:"1식·생사문",   mp:44, power:128,aoe:6, text:"생사의 경계를 가르는 무거운 주먹으로" },
        { reqStar:4,  name:"2식·멸갑쇄",   mp:60, power:195,aoe:10,text:"두터운 갑주와 부적을 동시에 박살내며" },
        { reqStar:7,  name:"3식·윤회연권", mp:78, power:275,aoe:16,text:"죽음의 문턱에서 되살아나는 연환 권풍으로" },
        { reqStar:10, name:"4식·생사역전", mp:102,power:400,aoe:22,text:"【극의·22체】 하늘의 형벌조차 되받아치는 권강으로" }
      ]
    },
    blood_demon_art: {
      id:"blood_demon_art", name:"혈염천마결", aliases:["혈염","천마결"], type:"buff", align:"evil", sound:"qi",
      category:"qi", grade:"신공", baseScale:2.60, starStep:0.20, naegiScale:1.6,
      unlockedByDefault:false, mpCost:38, cooldownMs:8000, baseAoe:0, secretBranch:"pill_swallowed",
      forms:[
        { reqStar:1,  name:"1식·혈기응축", mp:38, hp:120, guardMs:5000, text:"탁기를 붉은 화염으로 태워 맥에 두르며" },
        { reqStar:4,  name:"2식·혈염호신", mp:48, hp:220, guardMs:6200, text:"살기가 끓어오르는 불꽃을 펼치며" },
        { reqStar:7,  name:"3식·패도개방", mp:60, hp:360, guardMs:7400, text:"역류하는 진기를 억지로 휘어잡으며" },
        { reqStar:10, name:"4식·혈염만장", mp:74, hp:540, guardMs:9000, text:"【극의】 업보의 피로 빚은 패도의 불꽃을 개방하며" }
      ]
    },
    pure_taeheo_art: {
      id:"pure_taeheo_art", name:"청명태허결", aliases:["태허결","청명"], type:"buff", align:"ortho", sound:"guard",
      category:"qi", grade:"신공", baseScale:2.55, starStep:0.20, naegiScale:1.6,
      unlockedByDefault:false, mpCost:36, cooldownMs:7800, baseAoe:0, secretBranch:"pill_reported",
      forms:[
        { reqStar:1,  name:"1식·정심관조", mp:36, hp:110, guardMs:5200, text:"맑은 숨결로 탁한 기운을 가라앉히며" },
        { reqStar:4,  name:"2식·태허진경", mp:46, hp:210, guardMs:6400, text:"허공처럼 고요한 진기를 전신에 펼치며" },
        { reqStar:7,  name:"3식·명경파사", mp:58, hp:350, guardMs:7600, text:"거짓 부적의 틈을 투명하게 비추며" },
        { reqStar:10, name:"4식·태허청정", mp:72, hp:520, guardMs:9200, text:"【극의】 탁기를 한 점도 남기지 않는 청정의 경지로" }
      ]
    }
  };
  Object.assign(MURIM.SKILLS, NEW_SKILLS);
  for (const [id, sk] of Object.entries(NEW_SKILLS)) {
    MURIM.SKILL_CAT_MAP[id] = sk.category;
    MURIM.SKILL_TIERS[id] = {
      grade: sk.grade,
      baseScale: sk.baseScale,
      starStep: sk.starStep,
      naegiScale: sk.naegiScale
    };
  }

  // 3) 전투 역할(쌓기·기폭·간파·엔진·비전) 및 파쇄력 기본 부여
  MURIM.SKILL_ROLE_META = {
    samjae_sword:   { comboRole:"detonate", breakPower:10 },
    huashan_plum:   { comboRole:"detonate", breakPower:12 },
    nakhwa_yusu:    { comboRole:"detonate", breakPower:10 },
    dalma_sword:    { comboRole:"detonate", breakPower:22 },
    cheonma_sword:  { comboRole:"detonate", breakPower:26 },
    dokgo_sword:    { comboRole:"detonate", breakPower:28 },
    ilji_gwansu:    { comboRole:"build",    breakPower:18 },
    tanji_shingong: { comboRole:"build",    breakPower:20 },
    mancheon_hwau:  { comboRole:"build",    breakPower:16 },
    cheolsango:     { comboRole:"build",    breakPower:24 },
    cheonma_palm:   { comboRole:"build",    breakPower:30 },
    dragon_palm:    { comboRole:"build",    breakPower:44 },
    saengsa_fist:   { comboRole:"build",    breakPower:55 },
    geumgang_body:  { comboRole:"guard",    breakPower:0  },
    blood_cloud:    { comboRole:"detonate", breakPower:18 },
    heupseong:      { comboRole:"engine",   breakPower:8  },
    taiji_supreme:  { comboRole:"detonate", breakPower:24 },
    basic_qigong:   { comboRole:"engine",   breakPower:0  },
    blood_demon_art:{ comboRole:"secret",   breakPower:18 },
    pure_taeheo_art:{ comboRole:"secret",   breakPower:18 },
    chosangbi:      { comboRole:"dodge",    breakPower:0  },
    dapseol:        { comboRole:"dodge",    breakPower:0  },
    gwiyeongbo:     { comboRole:"dodge",    breakPower:0  },
    neungpa:        { comboRole:"dodge",    breakPower:0  }
  };
  for (const [id, meta] of Object.entries(MURIM.SKILL_ROLE_META)) {
    if (MURIM.SKILLS[id]) Object.assign(MURIM.SKILLS[id], meta);
  }

  // 4) 11성(등봉조극) · 12성(반박귀진·오의) 초식 자동 생성 + 무공별 고유 변이/오의 문구
  MURIM.SKILL_EVOLVE_DESC = {
    samjae_sword:   { s11:"내공 소모 절반", s12:"【대성】 기폭 시 내상 1중첩 자동 부여" },
    huashan_plum:   { s11:"치명타 시 추가 검영", s12:"【대성】 연환 검영 3체 추가 타격" },
    nakhwa_yusu:    { s11:"기폭 후 내상 1중첩 잔존", s12:"【대성】 수파 관통(방어 20% 무시)" },
    dalma_sword:    { s11:"보호막 대상 +25%", s12:"【대성】 보호막 파열 시 경직 1턴" },
    cheonma_sword:  { s11:"살기당 기폭 +2%", s12:"【대성】 마검 단혼(방어 35% 무시)" },
    dokgo_sword:    { s11:"허점 대상 치명 확정", s12:"【대성】 무초승유초(전조 파쇄 보정 +20)" },
    ilji_gwansu:    { s11:"내상 중첩 +1 확률", s12:"【대성】 호신강기 관통 파갑" },
    tanji_shingong: { s11:"소주천 게이지 +6", s12:"【대성】 탄지 연쇄 3체 폭발" },
    mancheon_hwau:  { s11:"최대 타격 수 +6", s12:"【대성】 독화 중첩(턴당 추가 피해)" },
    cheolsango:     { s11:"선공 피격 -10%", s12:"【대성】 다수전 전체 방어 하락" },
    cheonma_palm:   { s11:"파쇄력 +12", s12:"【대성】 강타 시 소주천 +12" },
    dragon_palm:    { s11:"내상 상한 3→4중첩", s12:"【대성】 4중첩 즉시 용장 파열" },
    saengsa_fist:   { s11:"HP 40% 이하 피해 +25%", s12:"【대성】 치명 피해 1회 버팀" },
    geumgang_body:  { s11:"탁기 누적 -15%", s12:"【대성】 보호 중 전조 반격 피해" },
    blood_cloud:    { s11:"살기 스택 획득량 +1", s12:"【대성】 혈우 광역 확산" },
    heupseong:      { s11:"흡수율 +10%p", s12:"【대성】 적 보호막 일부 흡수" },
    taiji_supreme:  { s11:"탁기 -6 자동 정화", s12:"【대성】 음양 공명(천겁 반사 경감)" },
    basic_qigong:   { s11:"전투 종료 소량 회복", s12:"【대성】 운기 효율 1.35배" },
    blood_demon_art:{ s11:"탁기 50+ 공격 +12%", s12:"【대성】 혈염 개방(방어 30% 무시)" },
    pure_taeheo_art:{ s11:"탁기 30 이하 간파 +6%p", s12:"【대성】 태허 청정(전조 시 탁기 -10)" },
    chosangbi:      { s11:"도주 확률 +10%p", s12:"【대성】 웨이브 가속 +5%" },
    dapseol:        { s11:"간파 시 주천 +12", s12:"【대성】 잔영 자동 반격 1회" },
    gwiyeongbo:     { s11:"회피 시 내상 1중첩", s12:"【대성】 혈영 순보(연속 간파 +18)" },
    neungpa:        { s11:"간파 시 허점 3턴", s12:"【대성】 전조 1회 완전 방벽(쿨 6턴)" }
  };

  for (const [id, sk] of Object.entries(MURIM.SKILLS)) {
    if (!Array.isArray(sk.forms) || sk.forms.length === 0) continue;
    const last = sk.forms[sk.forms.length - 1];
    const ev = MURIM.SKILL_EVOLVE_DESC[id] || { s11:"숙련 변이 개방", s12:"【대성】 오의 개화" };

    if (!sk.forms.some((f) => f.reqStar === 11)) {
      const f11 = { reqStar:11, name:"5식·등봉조극", mp:Math.round((last.mp || 0) * 1.15), text:"【11성】 한계를 비틀어 승화한 초식으로" };
      if (sk.type === "attack" || sk.type === "drain") {
        f11.power = Math.round((last.power || 50) * 1.28);
        f11.aoe = Math.min(30, (last.aoe || 1) + (last.aoe >= 6 ? 4 : 2));
        if (sk.type === "drain") f11.drainRate = Math.min(0.70, +(last.drainRate + 0.05).toFixed(2));
      } else if (sk.type === "buff") {
        f11.hp = Math.round((last.hp || 100) * 1.35);
        f11.guardMs = (last.guardMs || 6000) + 1200;
      } else if (sk.type === "heal") {
        f11.hpPct = Math.min(0.75, +(last.hpPct + 0.10).toFixed(2));
        f11.mpPct = Math.min(0.95, +(last.mpPct + 0.07).toFixed(2));
        f11.naegiGain = Math.round((last.naegiGain || 25) * 1.6);
      } else if (sk.type === "qinggong") {
        f11.dodge = Math.min(0.38, +(last.dodge + 0.04).toFixed(2));
        f11.flee = Math.min(0.34, +(last.flee + 0.03).toFixed(2));
        f11.recall = Math.min(0.28, +(last.recall + 0.03).toFixed(2));
        f11.graceMs = (last.graceMs || 1500) + 350;
      }
      sk.forms.push(f11);
    }

    if (!sk.forms.some((f) => f.reqStar === 12)) {
      const f12 = { reqStar:12, name:"6식·반박귀진", mp:Math.round((last.mp || 0) * 1.28), text:"【12성 대성】 오의가 깨어나 천지의 맥을 울리며" };
      if (sk.type === "attack" || sk.type === "drain") {
        f12.power = Math.round((last.power || 50) * 1.65);
        f12.aoe = Math.min(30, (last.aoe || 1) + (last.aoe >= 6 ? 10 : 5));
        if (sk.type === "drain") f12.drainRate = Math.min(0.75, +(last.drainRate + 0.12).toFixed(2));
      } else if (sk.type === "buff") {
        f12.hp = Math.round((last.hp || 100) * 1.85);
        f12.guardMs = (last.guardMs || 6000) + 2500;
      } else if (sk.type === "heal") {
        f12.hpPct = Math.min(0.85, +(last.hpPct + 0.25).toFixed(2));
        f12.mpPct = 1.00;
        f12.naegiGain = Math.round((last.naegiGain || 25) * 2.6);
      } else if (sk.type === "qinggong") {
        f12.dodge = Math.min(0.45, +(last.dodge + 0.09).toFixed(2));
        f12.flee = Math.min(0.40, +(last.flee + 0.07).toFixed(2));
        f12.recall = Math.min(0.35, +(last.recall + 0.07).toFixed(2));
        f12.graceMs = (last.graceMs || 1500) + 800;
      }
      sk.forms.push(f12);
    }

    sk.evolve = ev;
  }

  // 5) 12성 승급 요구량 · 무학 심득 환원치 · 12성 도감 보너스
  MURIM.GRADE_SHARD_VALUE = { "입문":1, "중급":2, "상급":5, "절기":12, "신공":25 };
  MURIM.STAR_UP_REQ = {
    "입문": { s11:{ reqRealm:3, scrolls:15, shards:8  }, s12:{ reqRealm:5, scrolls:30, shards:20, task:"comboHit", count:8 } },
    "중급": { s11:{ reqRealm:3, scrolls:18, shards:12 }, s12:{ reqRealm:6, scrolls:34, shards:30, task:"comboHit", count:10 } },
    "상급": { s11:{ reqRealm:4, scrolls:22, shards:18 }, s12:{ reqRealm:6, scrolls:40, shards:45, task:"counter",  count:5 } },
    "절기": { s11:{ reqRealm:5, scrolls:26, shards:30 }, s12:{ reqRealm:7, scrolls:46, shards:65, task:"counter",  count:6 } },
    "신공": { s11:{ reqRealm:6, scrolls:30, shards:45 }, s12:{ reqRealm:8, scrolls:52, shards:95, task:"bossHit",  count:5 } }
  };
  MURIM.SHARD_EXCHANGE_COST = { "입문":4, "중급":6, "상급":10, "절기":16, "신공":24, refineStone:3 };
  MURIM.CODEX_BONUS = {
    sword:  { stat:"detonatePct", label:"기폭 피해", tiers:[0.05, 0.12, 0.20] },
    fist:   { stat:"breakPower",  label:"파쇄력",    tiers:[10, 22, 38] },
    finger: { stat:"critDmg",     label:"치명 피해", tiers:[0.08, 0.16, 0.28] },
    qi:     { stat:"jucheonMult", label:"주천 효율", tiers:[0.08, 0.16, 0.26] },
    step:   { stat:"counterBonus",label:"간파 확률", tiers:[0.03, 0.06, 0.10] }
  };

  // 6) 장비 등급(5단계) · 접두사(6종) · 세트(4종) · 2A 자동 분해/정련 규칙
  MURIM.ITEM_GRADES = {
    common:   { label:"일반", mult:1.00, affixes:0, color:"#9ca3af", stone:1,  autoSalvage:true  },
    uncommon: { label:"고급", mult:1.15, affixes:1, color:"#4ade80", stone:2,  autoSalvage:true  },
    rare:     { label:"명품", mult:1.35, affixes:2, color:"#60a5fa", stone:5,  autoSalvage:false },
    hero:     { label:"보구", mult:1.65, affixes:3, color:"#c084fc", stone:12, autoSalvage:false },
    legend:   { label:"신기", mult:2.05, affixes:4, color:"#fbbf24", stone:25, autoSalvage:false }
  };
  MURIM.ITEM_PREFIXES = [
    { id:"sharp", name:"예리한", atkPct:0.12, detonatePct:0.06 },
    { id:"break", name:"파갑의", breakPower:15, atkPct:0.06 },
    { id:"pure",  name:"청명의", taintResist:0.10, jucheonMult:0.10 },
    { id:"gale",  name:"질풍의", dodge:0.03, counterBonus:0.03 },
    { id:"stout", name:"불굴의", hpPct:0.12, defPct:0.10 },
    { id:"greed", name:"탐욕의", expBonus:0.08, dropBonus:0.08 }
  ];
  MURIM.ITEM_SETS = {
    tomb_seal:    { name:"강시 봉인", b2:{ taintResist:0.15 },                b4:{ undeadDmg:0.20, breakPower:15 } },
    chungun_sect: { name:"청운 비경", b2:{ jucheonMult:0.12 },                b4:{ detonatePct:0.18, sealResist:0.25 } },
    life_death:   { name:"생사 윤회", b2:{ lowHpDmg:0.18 },                   b4:{ dropBonus:0.15, cleanseBonus:0.20 } },
    cheongeom:    { name:"천겁 파멸", b2:{ detonatePct:0.15, breakPower:20 }, b4:{ reflectResist:0.30, jucheonMult:0.20 } }
  };
  MURIM.SALVAGE_RULES = {
    autoSalvageEquipDefault: true,   // 2A: 지난 경지 일반·고급 장비 자동 분해 ON
    autoSalvage12StarDefault: true,  // 2A: 12성 완료 무공서 자동 무학 심득 환원 ON
    realmLagThreshold: 1,            // 현재 경지 -1 이하의 일반/고급 장비만 자동 분해
    maxGearBag: 120                  // localStorage 보호용 인벤토리 상한
  };
  MURIM.REFINE_CONFIG = {
    maxLevel: 10,
    statPerLevel: 0.08,
    stoneCost: (lv) => 2 + lv * 2
  };

  // 7) 기존 15종 장비 8슬롯 이관 + 파쇄력/등급/세트/각인/균형 스케일 보정
  //    (엔진 계산: 기본스탯 × REALMS[reqRealm].statMult × 등급배율 × 접두사 × 강화배율)
  const LEGACY_EQUIP_PATCH = {
    목검:       { grade:"common",   atk:8,    def:0,   maxHp:0,    maxMp:0,   breakPower:4,  lore:"낙양 뒷골목에서도 흔히 보이는 수련용 목검." },
    철검:       { grade:"uncommon", atk:22,   def:0,   maxHp:0,    maxMp:0,   breakPower:10, lore:"초보 무사가 처음 손에 쥐는 묵직한 철검." },
    청동검:     { grade:"rare",     atk:62,   def:12,  maxHp:110,  maxMp:0,   breakPower:18, setId:"tomb_seal", lore:"왕릉의 흙냄새가 밴 검. 부적의 결을 따라 벼려졌다." },
    화산명검:   { grade:"hero",     atk:235,  def:45,  maxHp:320,  maxMp:180, breakPower:26, setId:"chungun_sect", lore:"칼등에 매화 다섯 송이와 흐릿한 혈문이 함께 남았다." },
    혈마도:     { grade:"hero",     atk:460,  def:30,  maxHp:580,  maxMp:160, breakPower:34, lore:"베는 순간 살기를 끌어올려 손목을 타고 역류한다." },
    천겁신검:   { grade:"legend",   atk:1450, def:160, maxHp:2400, maxMp:1200,breakPower:58, setId:"cheongeom", lore:"벼락을 머금은 신병. 봉인된 하늘의 금을 긋는다." },
    무명도복:   { grade:"common",   atk:0,    def:6,   maxHp:30,   maxMp:0,   taintResist:0.03, lore:"땀과 먼지가 밴 낡은 무명옷." },
    철갑포:     { grade:"uncommon", atk:0,    def:24,  maxHp:160,  maxMp:0,   taintResist:0.06, lore:"철편을 엮어 만든 튼튼한 전포." },
    청홍갑:     { grade:"rare",     atk:18,   def:85,  maxHp:900,  maxMp:180, taintResist:0.10, setId:"tomb_seal", lore:"붉고 푸른 실로 음기를 막아 내는 호신갑." },
    현천보갑:   { grade:"hero",     atk:120,  def:420, maxHp:6200, maxMp:1600,taintResist:0.18, setId:"life_death", lore:"생사의 경계를 드나들며 벼린 호신 보갑." },
    모시머리띠: { grade:"common",   atk:0,    def:5,   maxHp:25,   maxMp:20,  counterBonus:0.02, lore:"이마의 땀과 잡념을 잡아 주는 머리띠." },
    경공신발:   { grade:"uncommon", atk:0,    def:10,  maxHp:40,   maxMp:20,  dodge:0.06, counterBonus:0.02, lore:"발소리를 줄이려 밑창을 얇게 덧댄 신발." },
    // 기존 acc 3종 -> 호완/옥패로 1:1 자연 이관
    금강석아대: { slot:"bracer",  grade:"uncommon", atk:14,  def:12,  maxHp:60,   maxMp:0,    breakPower:10, lore:"권법을 내지르기 좋게 손목을 단단히 감아 준다." },
    호박노리개: { slot:"pendant", grade:"rare",     atk:14,  def:20,  maxHp:120,  maxMp:90,   expBonus:0.06, lore:"맑은 호박 속에 오래된 향내가 갇혀 있다." },
    태극옥패:   { slot:"pendant", grade:"hero",     atk:140, def:160, maxHp:1800, maxMp:1400, jucheonMult:0.12, setId:"life_death", lore:"음양이 맞물려 도는 영옥. 단전을 고요히 붙든다." }
  };
  for (const [name, patch] of Object.entries(LEGACY_EQUIP_PATCH)) {
    if (MURIM.ITEMS[name]) Object.assign(MURIM.ITEMS[name], patch);
  }

  // 8) 기존 약재 정화 수치 부여 + 신규 약재·재료·8슬롯 장비·신규 비급·단서 물품 추가
  if (MURIM.ITEMS["청심단"]) MURIM.ITEMS["청심단"].cleanseTaint = 20;
  if (MURIM.ITEMS["백초환"]) MURIM.ITEMS["백초환"].cleanseTaint = 15;

  Object.assign(MURIM.ITEMS, {
    // 탁기 정화 약재 & 강화/승급 재료
    "청심환(하)": { type:"medicine", price:160,  hp:0, hpPct:0.25, mp:0, mpPct:0.15, cleanseTaint:35, desc:"탁기 -35, 기혈 25% 회복", lore:"전당포 뒷방에서 맡은 것과 같은 쓴맛이 난다." },
    "청심환(상)": { type:"medicine", price:420,  hp:0, hpPct:0.35, mp:0, mpPct:0.40, cleanseTaint:60, desc:"탁기 -60, 내공 40% 회복", lore:"탁기를 단숨에 가라앉히는 상급 정화단." },
    "청심환(극)": { type:"medicine", price:980,  hp:0, hpPct:0.45, mp:0, mpPct:0.45, cleanseTaint:85, desc:"탁기 -85, 기혈·내공 45% 회복", lore:"장로급만이 천겁 전야에 몰래 삼키던 영약." },
    천강철골단:   { type:"elixir",   price:0,    permHp:350, permMp:80, naegi:10, desc:"영구 기혈 +350, 내공 +80, 내기 +10", lore:"본래 정파의 순수한 진기가 썩어 굳은 흔적이다." },
    태초혼원단:   { type:"elixir",   price:0,    permHp:4500, permMp:1000, atkPerm:180, naegi:40, desc:"영구 기혈 +4,500, 내공 +1,000, 공격 보정 +180", lore:"업보가 씻겨 나간 자리에 남는 첫 진기의 결정." },
    정련석:       { type:"material", price:0,    desc:"8슬롯 장비 강화용 재료 (자동 분해 획득)" },
    무학심득:     { type:"material", price:0,    desc:"12성 대성 승급·부족한 무공서 대체 재료" },

    // 빈 슬롯(호완·요대·옥패·지환·투구·신발) & 경지별 대표 득템 장비 (R0→R8 단조 증가 스케일)
    가죽호완:       { type:"equip", slot:"bracer",  grade:"common",   reqRealm:0, price:70,   atk:4,    def:4,   maxHp:20,    breakPower:6,  desc:"기초 가죽 손목아대", lore:"싸구려 가죽이나 주먹 쥘 때 손목을 버텨 준다." },
    삼짚보법화:     { type:"equip", slot:"boots",   grade:"common",   reqRealm:0, price:60,   atk:0,    def:3,   maxHp:15,    dodge:0.03, desc:"가벼운 수련용 신발" },
    삼베요대:       { type:"equip", slot:"belt",    grade:"common",   reqRealm:0, price:65,   atk:0,    def:3,   maxHp:25,    jucheonMult:0.04, desc:"기초 삼베 허리띠" },
    저잣거리청옥패: { type:"equip", slot:"pendant", grade:"uncommon", reqRealm:1, price:240,  atk:4,    def:6,   maxHp:40,    expBonus:0.06, desc:"EXP +6% 장신구", lore:"낙양 암시장에서 흔히 돌던 빛바랜 옥패." },
    녹슨구리지환:   { type:"equip", slot:"ring",    grade:"rare",     reqRealm:1, price:280,  atk:8,    def:4,   maxHp:30,    dropBonus:0.08, desc:"드랍률 +8% 반지", lore:"안쪽에 전당포 직인이 작게 파여 있다." },
    청동쇠말뚝:     { type:"equip", slot:"weapon",  grade:"rare",     reqRealm:2, price:620,  atk:38,   def:6,   maxHp:60,    breakPower:20, setId:"tomb_seal", desc:"파쇄 특화 무기 (+20)", lore:"관을 봉하는 데 쓰였던 말뚝. 급히 갈아낸 자국이 있다." },
    낡은삼베호부:   { type:"equip", slot:"armor",   grade:"uncommon", reqRealm:2, price:380,  atk:0,    def:28,  maxHp:180,   taintResist:0.15, setId:"tomb_seal", desc:"탁기 누적 -15%", lore:"향내가 아직 빠지지 않았다. 주인은 생전에 이곳을 지키는 자였을 것이다." },
    노끈봉인요대:   { type:"equip", slot:"belt",    grade:"rare",     reqRealm:2, price:460,  atk:0,    def:14,  maxHp:110,   jucheonMult:0.10, setId:"tomb_seal", desc:"주천 충전 +10%", lore:"붉은 주사가 밴 노끈으로 엮은 요대." },
    백골야행관:     { type:"equip", slot:"helm",    grade:"rare",     reqRealm:3, price:780,  atk:16,   def:40,  maxHp:320,   counterBonus:0.04, desc:"신법 간파 +4%p", lore:"어두운 묘도에서 전조를 먼저 읽게 해 준다는 관." },
    유영흑포화:     { type:"equip", slot:"boots",   grade:"hero",     reqRealm:3, price:980,  atk:14,   def:44,  maxHp:290,   dodge:0.09, waveHaste:0.08, desc:"웨이브 가속 +8%", lore:"발밑에 바람이 감기는 듯한 검은 포화." },
    음기응축지환:   { type:"equip", slot:"ring",    grade:"rare",     reqRealm:3, price:880,  atk:30,   def:18,  maxHp:200,   detonatePct:0.10, desc:"기폭 피해 +10%" },
    파부장검:       { type:"equip", slot:"weapon",  grade:"hero",     reqRealm:4, price:2400, atk:115,  def:28,  maxHp:550,   detonatePct:0.12, breakPower:30, setId:"tomb_seal", desc:"기폭 +12%, 파쇄 +30", lore:"부적을 찢는 데 익숙해진 칼날. 정파 검법과 궤적이 닮았다." },
    한철음양호심경: { type:"equip", slot:"armor",   grade:"hero",     reqRealm:4, price:2200, atk:25,   def:135, maxHp:1750,  taintResist:0.15, setId:"chungun_sect", desc:"탁기 완화 · 살기 피격 경감", lore:"‘천겁을 피할 수 없다’는 여덟 글자가 새겨져 있다." },
    혈옥진기패:     { type:"equip", slot:"pendant", grade:"legend",   reqRealm:4, price:0,    atk:65,   def:48,  maxHp:850,   expBonus:0.12, jucheonMult:0.15, desc:"EXP +12%, 대주천 회복 +15%", lore:"절정에서 먼저 주워 초절정을 꿈꾸게 만드는 붉은 진기패." },
    청운파갑호완:   { type:"equip", slot:"bracer",  grade:"hero",     reqRealm:5, price:3400, atk:110,  def:72,  maxHp:980,   breakPower:28, setId:"chungun_sect", desc:"파쇄 +28, 내상 유지 보정" },
    칠성금부요대:   { type:"equip", slot:"belt",    grade:"hero",     reqRealm:5, price:3200, atk:36,   def:88,  maxHp:1350,  jucheonMult:0.16, setId:"chungun_sect", desc:"주천 게이지 손실 저항 40%" },
    파계옥관:       { type:"equip", slot:"helm",    grade:"rare",     reqRealm:5, price:2900, atk:30,   def:75,  maxHp:1100,  sealResist:0.25, desc:"무공 봉인 저항 +25%" },
    무문청운검:     { type:"equip", slot:"weapon",  grade:"hero",     reqRealm:6, price:0,    atk:540,  def:75,  maxHp:1600,  detonatePct:0.18, breakPower:45, setId:"chungun_sect", desc:"기폭 +18%, 파쇄 +45", lore:"문파의 문양을 숫돌로 밀어버린 검. 오직 베어야 할 것만 남았다." },
    칠성옥류도포:   { type:"equip", slot:"armor",   grade:"hero",     reqRealm:6, price:0,    atk:80,   def:320, maxHp:5200,  taintResist:0.20, setId:"chungun_sect", desc:"탁기 -20% · 고밀도 방어 도포", lore:"안감에 붉은 주사가 검게 배어 있다." },
    태허답운화:     { type:"equip", slot:"boots",   grade:"legend",   reqRealm:6, price:0,    atk:95,   def:135, maxHp:2200,  dodge:0.13, counterBonus:0.07, waveHaste:0.12, desc:"간파 +7%p, 가속 +12%" },
    생사반전완갑:   { type:"equip", slot:"bracer",  grade:"legend",   reqRealm:7, price:0,    atk:390,  def:180, maxHp:3600,  breakPower:42, lowHpDmg:0.25, setId:"life_death", desc:"HP 30% 이하 피해 +25%" },
    황천망혼옥:     { type:"equip", slot:"pendant", grade:"hero",     reqRealm:7, price:0,    atk:190,  def:130, maxHp:2900,  expBonus:0.20, cleanseBonus:0.20, setId:"life_death", desc:"EXP +20%, 정화 효율 +20%" },
    음양윤회지환:   { type:"equip", slot:"ring",    grade:"legend",   reqRealm:7, price:0,    atk:280,  def:120, maxHp:2600,  dropBonus:0.18, detonatePct:0.18, setId:"life_death", desc:"드랍률 +18%, 기폭 +18%" },
    천겁을가른검:   { type:"equip", slot:"weapon",  grade:"legend",   reqRealm:8, price:0,    atk:1750, def:240, maxHp:4200,  detonatePct:0.25, breakPower:65, setId:"cheongeom", desc:"기폭 +25%, 파쇄 +65", lore:"벼락을 받아 벼려낸 쇠. 낡은 봉인의 먼지가 흩어진다." },
    무극도의:       { type:"equip", slot:"armor",   grade:"legend",   reqRealm:8, price:0,    atk:260,  def:720, maxHp:11500, taintResist:0.30, setId:"cheongeom", desc:"탁기/천겁 -30% · 극의 도의", lore:"음과 양, 정과 사를 가리지 않고 순환시키는 한 벌." },
    태초혼원지환:   { type:"equip", slot:"ring",    grade:"legend",   reqRealm:8, price:0,    atk:560,  def:260, maxHp:4800,  dropBonus:0.25, jucheonMult:0.25, setId:"cheongeom", desc:"드랍률 +25%, 주천 충전 +25%" },

    // 신규 무공 4종 비급
    철산고비급:     { type:"scroll", price:340,  skillId:"cheolsango",      masteryGain:130, desc:"연독 시 [철산고] 해금 또는 숙련 +130" },
    생사멸갑권비급: { type:"scroll", price:2300, skillId:"saengsa_fist",    masteryGain:150, desc:"연독 시 [생사멸갑권] 해금 또는 숙련 +150" },
    혈염천마결비급: { type:"scroll", price:0,    skillId:"blood_demon_art", masteryGain:150, soulbound:true, desc:"패도 분기 비전 [혈염천마결]" },
    청명태허결비급: { type:"scroll", price:0,    skillId:"pure_taeheo_art", masteryGain:150, soulbound:true, desc:"정도 분기 비전 [청명태허결]" },

    // 6개 복선 체인 핵심 단서 물품 (기존 soulbound 규격 준수)
    전당포약재장부: { type:"quest", price:0, soulbound:true, clueId:"clue_pawnshop_herb", desc:"전당포 뒷방의 약재 납품 기록.", lore:"무덤 쪽으로 흘러간 약재 양이 유독 많다." },
    찢긴정파부적:   { type:"quest", price:0, soulbound:true, clueId:"clue_tomb_talisman", desc:"인강시 우두머리에게서 나온 부적.", lore:"뒤집힌 인장은 중원 도가 문파의 봉인식이다." },
    봉인비탁본:     { type:"quest", price:0, soulbound:true, clueId:"clue_tomb_stele",    desc:"무덤 2층 깨진 봉인비에서 떠낸 탁본.", lore:"‘산 자의 기운으로 억누른다’는 글귀가 선명하다." },
    청동봉인패:     { type:"quest", price:0, soulbound:true, clueId:"clue_sect_seal",     desc:"천강시가 품고 있던 장로급 출입패.", lore:"겉면에 누군가 급히 지운 혈문이 남아 있다." },
    봉인각통행부:   { type:"quest", price:0, soulbound:true, desc:"천겁대 진입을 허가하는 옥패.", lore:"뒷면에 천겁대로 이어지는 뒷길이 새겨져 있다." }
  });

  // 9) 모든 무공서에 등급 기반 무학 심득 환원치(shardValue) & 역매핑 테이블 자동 부여
  MURIM.SKILL_BOOK_MAP = {};
  for (const [itemName, it] of Object.entries(MURIM.ITEMS)) {
    if (it.type === "scroll" && it.skillId) {
      MURIM.SKILL_BOOK_MAP[it.skillId] = itemName;
      const skGrade = (MURIM.SKILLS[it.skillId] && MURIM.SKILLS[it.skillId].grade) || "입문";
      it.grade = skGrade;
      it.shardValue = MURIM.GRADE_SHARD_VALUE[skGrade] || 1;
    }
  }

  for (const shopAdd of ["가죽호완", "삼짚보법화", "삼베요대", "청심환(하)", "청심환(상)", "청심환(극)"]) {
    if (!MURIM.SHOP_LIST.includes(shopAdd)) MURIM.SHOP_LIST.push(shopAdd);
  }
})();
// ============================================================================
// v11.0 확장 패치 (2A·3A): 무공 6종(총 30종) · 초월 각성 데이터 · R9~R11 8슬롯 장비 24종
//  - 기존 24종·5등급·12성 로직 보존 (MAX_SKILL_STAR=12 유지)
// ============================================================================
(function () {
  // 1) 초월 I~III 각성 설정 (engine.js 연동)
  MURIM.TRANSCEND_CONFIG = {
    maxTier: 3,
    reqStar: 12,
    labels: ["", "초월 I", "초월 II", "초월 III"],
    mults:  [1.00, 1.25, 1.60, 2.10],
    costs: [
      { tier: 1, reqRealm: 9,  shards: 40,  stones: 5,  silver: 100000 },
      { tier: 2, reqRealm: 10, shards: 90,  stones: 15, silver: 400000 },
      { tier: 3, reqRealm: 11, shards: 180, stones: 35, silver: 1200000 }
    ]
  };

  // 2) 자동 분해 보호 세트 (engine.js autoSalvage 연계용)
  MURIM.AUTO_SALVAGE_PROTECT_SETS = ["potala_king", "tianshan_demon", "taeheo_supreme"];

  // 3) 사막(포달랍궁) · 천산(마교) 중간~상위 무공 6종 추가 (기존 신공 정점 위상 보존)
  const V11_SKILLS = {
    banya_palm: {
      id:"banya_palm", name:"대륜반야장", aliases:["반야","대륜장","반야장"],
      type:"attack", align:"ortho", sound:"palm", category:"fist",
      grade:"절기", baseScale:2.65, starStep:0.21, naegiScale:1.45,
      comboRole:"build", breakPower:42, unlockedByDefault:false,
      mpCost:42, cooldownMs:2300, baseAoe:5,
      forms:[
        { reqStar:1,  name:"1식·사자후장",   mp:38, power:98,  aoe:5,  text:"금빛 불문 장력으로 열풍을 가르며" },
        { reqStar:4,  name:"2식·대륜회전",   mp:52, power:156, aoe:9,  text:"회전하는 범자 장풍으로 진형을 흩뜨리며" },
        { reqStar:7,  name:"3식·반야파마",   mp:68, power:228, aoe:14, text:"탁기를 씻어 내는 묵직한 불광 장강으로" },
        { reqStar:10, name:"4식·만법귀륜",   mp:88, power:325, aoe:20, text:"【극의·20체】 황사 위를 덮는 거대한 법륜 장압으로" },
        { reqStar:11, name:"5식·등봉조극",   mp:101,power:416, aoe:24, text:"【11성】 한계를 비튼 대륜 장력이 전장을 울리며" },
        { reqStar:12, name:"6식·반박귀진",   mp:113,power:536, aoe:30, text:"【12성 대성】 삼천 사막을 가르는 법왕의 반야장강으로" }
      ],
      evolve:{ s11:"파쇄력 +18, 내상 중첩 보정", s12:"【대성】 전조 파쇄 시 탁기 -12 자동 정화" }
    },
    potala_mantra: {
      id:"potala_mantra", name:"밀교대일진기", aliases:["대일","밀교","진언"],
      type:"buff", align:"ortho", sound:"guard", category:"qi",
      grade:"절기", baseScale:2.25, starStep:0.17, naegiScale:1.40,
      comboRole:"guard", breakPower:0, unlockedByDefault:false,
      mpCost:34, cooldownMs:7600, baseAoe:0,
      forms:[
        { reqStar:1,  name:"1식·옴마니호신", mp:34, hp:150, guardMs:5400, cleanseTaint:12, text:"낮은 진언을 외며 금빛 호신륜을 띄우며" },
        { reqStar:4,  name:"2식·대일광명",   mp:44, hp:280, guardMs:6500, cleanseTaint:20, text:"태양처럼 뜨거운 밀교 진기를 순환시키며" },
        { reqStar:7,  name:"3식·금강연화",   mp:56, hp:450, guardMs:7600, cleanseTaint:28, text:"연꽃 형상의 강기로 사방의 탁기를 태우며" },
        { reqStar:10, name:"4식·대일여래체", mp:70, hp:680, guardMs:9000, cleanseTaint:38, text:"【극의】 부동명왕의 광휘로 전신을 두르며" },
        { reqStar:11, name:"5식·등봉조극",   mp:81, hp:920, guardMs:10200,cleanseTaint:48, text:"【11성】 탁기를 진기로 치환하는 호신진으로" },
        { reqStar:12, name:"6식·반박귀진",   mp:90, hp:1260,guardMs:11500,cleanseTaint:60, text:"【12성 대성】 모든 사기를 불사르는 대일 법신으로" }
      ],
      evolve:{ s11:"시전 시 주천 게이지 +15", s12:"【대성】 호신 중 받는 전조 피해 -18%" }
    },
    vajra_step: {
      id:"vajra_step", name:"금강불괴보", aliases:["불괴보","금강보"],
      type:"qinggong", align:"none", sound:"miss", category:"step",
      grade:"절기", baseScale:1.38, starStep:0.095, naegiScale:0.40,
      comboRole:"dodge", breakPower:0, unlockedByDefault:false,
      mpCost:7, cooldownMs:0, baseAoe:0,
      forms:[
        { reqStar:1,  name:"1식·사막부보",   mp:7, dodge:0.15, flee:0.15, recall:0.10, graceMs:1800, text:"모래 위에도 흔적 없이 발을 디디며" },
        { reqStar:4,  name:"2식·범음순보",   mp:7, dodge:0.19, flee:0.18, recall:0.12, graceMs:2050, text:"법고 소리에 맞춰 찰나에 몸을 비껴" },
        { reqStar:7,  name:"3식·금강유영",   mp:8, dodge:0.23, flee:0.21, recall:0.15, graceMs:2300, text:"바람의 결을 타듯 단단하게 흘려내며" },
        { reqStar:10, name:"4식·대륜무애보", mp:8, dodge:0.28, flee:0.24, recall:0.18, graceMs:2500, text:"【극의】 열풍조차 닿지 않는 금강의 보법으로" },
        { reqStar:11, name:"5식·등봉조극",   mp:9, dodge:0.32, flee:0.27, recall:0.21, graceMs:2850, text:"【11성】 한 치 오차 없는 반격 보법으로" },
        { reqStar:12, name:"6식·반박귀진",   mp:10,dodge:0.37, flee:0.31, recall:0.24, graceMs:3300, text:"【12성 대성】 피격 없이 적의 맥을 짚는 법왕보로" }
      ],
      evolve:{ s11:"간파 시 반격 피해 +15%", s12:"【대성】 회피 시 주천 +10 자동 충전" }
    },
    binghyeol_blade: {
      id:"binghyeol_blade", name:"빙혈천산도", aliases:["빙혈","천산도"],
      type:"attack", align:"evil", sound:"sword", category:"sword",
      grade:"절기", baseScale:2.75, starStep:0.22, naegiScale:1.50,
      comboRole:"detonate", breakPower:32, unlockedByDefault:false,
      mpCost:44, cooldownMs:2350, baseAoe:6,
      forms:[
        { reqStar:1,  name:"1식·한빙발도",   mp:40, power:106, aoe:6,  text:"설원의 한기를 품은 도신을 뽑아내며" },
        { reqStar:4,  name:"2식·빙혈연참",   mp:54, power:168, aoe:10, text:"핏빛 성에가 흩날리는 연환 도강으로" },
        { reqStar:7,  name:"3식·천산동결",   mp:70, power:242, aoe:15, text:"뼈까지 얼어붙게 만드는 극음의 참격으로" },
        { reqStar:10, name:"4식·혈빙멸절",   mp:90, power:342, aoe:20, text:"【극의·20체】 천산 빙벽을 두 동강 내는 절명의 도강으로" },
        { reqStar:11, name:"5식·등봉조극",   mp:104,power:438, aoe:24, text:"【11성】 내상 위에 한독을 겹치는 빙혈 도법으로" },
        { reqStar:12, name:"6식·반박귀진",   mp:115,power:564, aoe:30, text:"【12성 대성】 피와 얼음이 공명해 사방을 파열시키는 오의로" }
      ],
      evolve:{ s11:"내상 대상 기폭 피해 +20%", s12:"【대성】 기폭 후 빙결 경직 확률 부여" }
    },
    manma_step: {
      id:"manma_step", name:"만마귀종신법", aliases:["만마신법","귀종"],
      type:"qinggong", align:"evil", sound:"miss", category:"step",
      grade:"신공", baseScale:1.65, starStep:0.12, naegiScale:0.55,
      comboRole:"dodge", breakPower:0, unlockedByDefault:false,
      mpCost:9, cooldownMs:0, baseAoe:0,
      forms:[
        { reqStar:1,  name:"1식·귀영환형",   mp:9,  dodge:0.20, flee:0.19, recall:0.13, graceMs:2400, text:"어둠의 만리 잔상을 흩뿌리며" },
        { reqStar:4,  name:"2식·혈무순신",   mp:9,  dodge:0.25, flee:0.23, recall:0.16, graceMs:2550, text:"핏빛 안개로 흩어져 사각을 파고들며" },
        { reqStar:7,  name:"3식·만마역보",   mp:10, dodge:0.30, flee:0.27, recall:0.19, graceMs:2700, text:"마기의 역류를 밟고 허공을 가르는 신법으로" },
        { reqStar:10, name:"4식·천산귀종",   mp:10, dodge:0.35, flee:0.31, recall:0.22, graceMs:2850, text:"【극의】 적의 시야 밖에서 일시에 겹치는 마신보로" },
        { reqStar:11, name:"5식·등봉조극",   mp:11, dodge:0.39, flee:0.35, recall:0.26, graceMs:3150, text:"【11성】 간파 시 다음 일격 치명 보정" },
        { reqStar:12, name:"6식·반박귀진",   mp:12, dodge:0.45, flee:0.40, recall:0.32, graceMs:3600, text:"【12성 대성】 형체와 인과를 지우는 극마의 신법으로" }
      ],
      evolve:{ s11:"간파 시 살기 스택 +2, 기폭 +10%", s12:"【대성】 연속 회피 시 방어 무시 반격" }
    },
    hyeolhae_art: {
      id:"hyeolhae_art", name:"혈해무애공", aliases:["혈해","무애공"],
      type:"drain", align:"evil", sound:"qi", category:"qi",
      grade:"신공", baseScale:2.85, starStep:0.22, naegiScale:1.75,
      comboRole:"engine", breakPower:20, unlockedByDefault:false,
      mpCost:42, cooldownMs:2600, baseAoe:6,
      forms:[
        { reqStar:1,  name:"1식·혈해개문",   mp:38, power:96,  aoe:6,  drainRate:0.42, text:"검붉은 혈기의 파도를 펼쳐 적의 정기를 삼키며" },
        { reqStar:4,  name:"2식·만마흡정",   mp:52, power:154, aoe:10, drainRate:0.48, text:"소용돌이치는 혈해로 전장의 생기를 끌어들이며" },
        { reqStar:7,  name:"3식·무애탈혼",   mp:68, power:228, aoe:15, drainRate:0.55, text:"수십의 적을 동시에 휘감아 기혈을 흡수하며" },
        { reqStar:10, name:"4식·혈해귀종",   mp:88, power:328, aoe:22, drainRate:0.62, text:"【극의·22체】 끝없는 피의 바다로 천산을 삼키며" },
        { reqStar:11, name:"5식·등봉조극",   mp:101,power:420, aoe:26, drainRate:0.68, text:"【11성】 초과 흡수량을 보호막으로 전환하며" },
        { reqStar:12, name:"6식·반박귀진",   mp:113,power:541, aoe:30, drainRate:0.75, text:"【12성 대성】 다수전에서 영구히 마르지 않는 혈해 오의로" }
      ],
      evolve:{ s11:"흡수 효율 +8%p, 살기 유지 시간 연장", s12:"【대성】 대군 흡혈 시 주천 게이지 대량 충전" }
    }
  };

  Object.assign(MURIM.SKILLS, V11_SKILLS);
  for (const [id, sk] of Object.entries(V11_SKILLS)) {
    MURIM.SKILL_CAT_MAP[id] = sk.category;
    MURIM.SKILL_TIERS[id] = {
      grade: sk.grade, baseScale: sk.baseScale,
      starStep: sk.starStep, naegiScale: sk.naegiScale
    };
    MURIM.SKILL_ROLE_META[id] = { comboRole: sk.comboRole, breakPower: sk.breakPower || 0 };
    MURIM.SKILL_EVOLVE_DESC[id] = sk.evolve;
  }

  // 4) 상위 경지 전용 접두사 6종 (minRealm: 9~11)
  const V11_PREFIXES = [
    { id:"dharma",    name:"법왕의", minRealm:9,  atkPct:0.16, jucheonMult:0.12 },
    { id:"tianshan",  name:"천산의", minRealm:10, atkPct:0.19, detonatePct:0.10 },
    { id:"bloodlord", name:"혈마의", minRealm:10, atkPct:0.20, breakPower:25 },
    { id:"taeheo",    name:"태허의", minRealm:11, atkPct:0.24, defPct:0.18, taintResist:0.18 },
    { id:"mugeuk",    name:"무극의", minRealm:11, jucheonMult:0.20, detonatePct:0.14 },
    { id:"absolute",  name:"절대의", minRealm:11, atkPct:0.28, hpPct:0.20, counterBonus:0.06 }
  ];
  for (const pf of V11_PREFIXES) {
    if (!MURIM.ITEM_PREFIXES.some((x) => x.id === pf.id)) MURIM.ITEM_PREFIXES.push(pf);
  }

  // 5) 신규 전용 세트 3종 (기존 5등급 유지, reqRealm 9/10/11)
  Object.assign(MURIM.ITEM_SETS, {
    potala_king:    { name:"밀교법왕", b2:{ jucheonMult:0.18, taintResist:0.20 },           b4:{ detonatePct:0.24, counterBonus:0.08, breakPower:35 } },
    tianshan_demon: { name:"천산혈마", b2:{ detonatePct:0.22, breakPower:30 },            b4:{ lowHpDmg:0.26, critDmg:0.24, drainBonus:0.12 } },
    taeheo_supreme: { name:"태허무극", b2:{ atkPct:0.18, defPct:0.18, jucheonMult:0.22 }, b4:{ reflectResist:0.35, transcendDmg:0.25, detonatePct:0.30, taintResist:0.35 } }
  });

  // 6) 신규 재료·회복약·영약 + 신규 비급 6종 + R9/R10/R11 8슬롯 장비 24종
  Object.assign(MURIM.ITEMS, {
    초월각성석: { type:"material", price:0, desc:"12성 대성 무공을 초월 I~III로 각성시키는 태허의 결정" },
    보리청정단: { type:"medicine", price:4500,  hp:0, hpPct:0.55, mp:0, mpPct:0.55, cleanseTaint:100, desc:"초인~무극용 상급 영약 (기혈·내공 55%, 탁기 -100)" },
    구천혼원약: { type:"medicine", price:18000, hp:0, hpPct:0.75, mp:0, mpPct:0.75, cleanseTaint:120, desc:"절대자용 최상급 영약 (기혈·내공 75%, 탁기 -120)" },
    법왕사리단: { type:"elixir",   price:0, permHp:25000,  permMp:8000,   atkPerm:1200,  naegi:120, desc:"영구 기혈 +25,000, 내공 +8,000, 공격 +1,200, 내기 +120" },
    천산혈정단: { type:"elixir",   price:0, permHp:90000,  permMp:30000,  atkPerm:4500,  naegi:320, desc:"영구 기혈 +90,000, 내공 +30,000, 공격 +4,500, 내기 +320" },
    태허절대단: { type:"elixir",   price:0, permHp:320000, permMp:110000, atkPerm:16000, naegi:850, desc:"영구 기혈 +320,000, 내공 +110,000, 공격 +16,000, 내기 +850" },

    // 신규 무공 비급 6종
    대륜반야장비급:   { type:"scroll", price:3200, skillId:"banya_palm",      masteryGain:160, desc:"연독 시 [대륜반야장] 해금 또는 숙련 +160" },
    밀교대일진기비급: { type:"scroll", price:3000, skillId:"potala_mantra",   masteryGain:160, desc:"연독 시 [밀교대일진기] 해금 또는 숙련 +160" },
    금강불괴보비급:   { type:"scroll", price:2800, skillId:"vajra_step",      masteryGain:160, desc:"연독 시 신법 [금강불괴보] 해금 또는 숙련 +160" },
    빙혈천산도비급:   { type:"scroll", price:4200, skillId:"binghyeol_blade", masteryGain:170, desc:"연독 시 [빙혈천산도] 해금 또는 숙련 +170" },
    만마귀종신법비급: { type:"scroll", price:4800, skillId:"manma_step",      masteryGain:170, desc:"연독 시 신공 신법 [만마귀종신법] 해금 또는 숙련 +170" },
    혈해무애공비급:   { type:"scroll", price:5200, skillId:"hyeolhae_art",    masteryGain:180, desc:"연독 시 신공 흡혈 [혈해무애공] 해금 또는 숙련 +180" },

    // R9 초인 — 밀교법왕 세트 8슬롯
    대륜금강장:   { type:"equip", slot:"weapon",  grade:"hero",   reqRealm:9,  price:0, atk:4200,  def:520,  maxHp:11000,  maxMp:5000,  breakPower:85,  detonatePct:0.28, setId:"potala_king", desc:"기폭 +28%, 파쇄 +85" },
    법왕가사포:   { type:"equip", slot:"armor",   grade:"hero",   reqRealm:9,  price:0, atk:680,   def:1850, maxHp:31000,  maxMp:12000, taintResist:0.32, setId:"potala_king", desc:"탁기 -32%, 방어 특화 가사" },
    연화금관:     { type:"equip", slot:"helm",    grade:"rare",   reqRealm:9,  price:0, atk:540,   def:860,  maxHp:14000,  maxMp:9000,  counterBonus:0.08, sealResist:0.30, setId:"potala_king", desc:"간파 +8%p, 봉인 저항 +30%" },
    밀교범자호완: { type:"equip", slot:"bracer",  grade:"hero",   reqRealm:9,  price:0, atk:1450,  def:640,  maxHp:13500,  maxMp:4000,  breakPower:62,  setId:"potala_king", desc:"파쇄 +62" },
    사막행법화:   { type:"equip", slot:"boots",   grade:"rare",   reqRealm:9,  price:0, atk:480,   def:620,  maxHp:11500,  maxMp:4500,  dodge:0.15, waveHaste:0.14, setId:"potala_king", desc:"회피 +15%, 가속 +14%" },
    만다라요대:   { type:"equip", slot:"belt",    grade:"hero",   reqRealm:9,  price:0, atk:520,   def:980,  maxHp:19000,  maxMp:9500,  jucheonMult:0.24, setId:"potala_king", desc:"주천 충전 +24%" },
    보리사리옥패: { type:"equip", slot:"pendant", grade:"legend", reqRealm:9,  price:0, atk:960,   def:740,  maxHp:17500,  maxMp:14000, expBonus:0.24, cleanseBonus:0.30, setId:"potala_king", desc:"EXP +24%, 정화 +30%" },
    팔보지환:     { type:"equip", slot:"ring",    grade:"hero",   reqRealm:9,  price:0, atk:1350,  def:580,  maxHp:12000,  maxMp:7500,  dropBonus:0.28, detonatePct:0.22, setId:"potala_king", desc:"드랍 +28%, 기폭 +22%" },

    // R10 무극 — 천산혈마 세트 8슬롯
    천산혈마도:   { type:"equip", slot:"weapon",  grade:"legend", reqRealm:10, price:0, atk:10500, def:1200, maxHp:28000,  maxMp:14000, breakPower:120, detonatePct:0.35, setId:"tianshan_demon", desc:"기폭 +35%, 파쇄 +120" },
    만마혈린갑:   { type:"equip", slot:"armor",   grade:"legend", reqRealm:10, price:0, atk:1650,  def:4600, maxHp:82000,  maxMp:28000, taintResist:0.38, lowHpDmg:0.22, setId:"tianshan_demon", desc:"탁기 -38%, 저체력 피해 +22%" },
    빙혈마관:     { type:"equip", slot:"helm",    grade:"hero",   reqRealm:10, price:0, atk:1350,  def:2100, maxHp:36000,  maxMp:20000, counterBonus:0.10, critDmg:0.18, setId:"tianshan_demon", desc:"간파 +10%p, 치명 피해 +18%" },
    혈해파쇄호완: { type:"equip", slot:"bracer",  grade:"legend", reqRealm:10, price:0, atk:3600,  def:1550, maxHp:34000,  maxMp:11000, breakPower:95,  drainBonus:0.10, setId:"tianshan_demon", desc:"파쇄 +95, 흡수 +10%" },
    귀종빙영보화: { type:"equip", slot:"boots",   grade:"hero",   reqRealm:10, price:0, atk:1250,  def:1480, maxHp:29000,  maxMp:12000, dodge:0.18, waveHaste:0.18, setId:"tianshan_demon", desc:"회피 +18%, 가속 +18%" },
    천마흑혈요대: { type:"equip", slot:"belt",    grade:"hero",   reqRealm:10, price:0, atk:1300,  def:2350, maxHp:48000,  maxMp:24000, jucheonMult:0.30, setId:"tianshan_demon", desc:"주천 충전 +30%" },
    천산빙정옥패: { type:"equip", slot:"pendant", grade:"legend", reqRealm:10, price:0, atk:2400,  def:1850, maxHp:44000,  maxMp:35000, expBonus:0.30, detonatePct:0.26, setId:"tianshan_demon", desc:"EXP +30%, 기폭 +26%" },
    혈마무애지환: { type:"equip", slot:"ring",    grade:"legend", reqRealm:10, price:0, atk:3300,  def:1450, maxHp:31000,  maxMp:18000, dropBonus:0.32, critDmg:0.22, setId:"tianshan_demon", desc:"드랍 +32%, 치명 피해 +22%" },

    // R11 절대자 — 태허무극 세트 8슬롯
    태허무극검:   { type:"equip", slot:"weapon",  grade:"legend", reqRealm:11, price:0, atk:26000, def:3000, maxHp:72000,  maxMp:38000, breakPower:170, detonatePct:0.45, transcendDmg:0.20, setId:"taeheo_supreme", desc:"기폭 +45%, 파쇄 +170, 초월 +20%" },
    태허천도포:   { type:"equip", slot:"armor",   grade:"legend", reqRealm:11, price:0, atk:4200,  def:11500,maxHp:210000, maxMp:78000, taintResist:0.45, reflectResist:0.35, setId:"taeheo_supreme", desc:"탁기 -45%, 반사 경감 +35%" },
    구천신관:     { type:"equip", slot:"helm",    grade:"legend", reqRealm:11, price:0, atk:3400,  def:5200, maxHp:92000,  maxMp:52000, counterBonus:0.13, sealResist:0.45, setId:"taeheo_supreme", desc:"간파 +13%p, 봉인 저항 +45%" },
    무극파천호완: { type:"equip", slot:"bracer",  grade:"legend", reqRealm:11, price:0, atk:9200,  def:3900, maxHp:86000,  maxMp:28000, breakPower:135, lowHpDmg:0.28, setId:"taeheo_supreme", desc:"파쇄 +135, 저체력 +28%" },
    태허어공화:   { type:"equip", slot:"boots",   grade:"legend", reqRealm:11, price:0, atk:3100,  def:3600, maxHp:72000,  maxMp:32000, dodge:0.22, waveHaste:0.22, counterBonus:0.08, setId:"taeheo_supreme", desc:"회피 +22%, 가속 +22%, 간파 +8%p" },
    건곤성진요대: { type:"equip", slot:"belt",    grade:"legend", reqRealm:11, price:0, atk:3200,  def:5800, maxHp:120000, maxMp:60000, jucheonMult:0.38, cleanseBonus:0.35, setId:"taeheo_supreme", desc:"주천 +38%, 정화 +35%" },
    태허혼원옥패: { type:"equip", slot:"pendant", grade:"legend", reqRealm:11, price:0, atk:6000,  def:4600, maxHp:110000, maxMp:90000, expBonus:0.38, transcendDmg:0.18, setId:"taeheo_supreme", desc:"EXP +38%, 초월 +18%" },
    절대윤회지환: { type:"equip", slot:"ring",    grade:"legend", reqRealm:11, price:0, atk:8200,  def:3600, maxHp:78000,  maxMp:48000, dropBonus:0.40, detonatePct:0.32, jucheonMult:0.25, setId:"taeheo_supreme", desc:"드랍 +40%, 기폭 +32%, 주천 +25%" }
  });

  // 7) 신규 비급 6종의 역매핑·등급·심득 환원치 자동 갱신
  for (const [itemName, it] of Object.entries(MURIM.ITEMS)) {
    if (it.type === "scroll" && it.skillId && !it.shardValue) {
      MURIM.SKILL_BOOK_MAP[it.skillId] = itemName;
      const skGrade = (MURIM.SKILLS[it.skillId] && MURIM.SKILLS[it.skillId].grade) || "절기";
      it.grade = skGrade;
      it.shardValue = MURIM.GRADE_SHARD_VALUE[skGrade] || 12;
    }
  }

  for (const shopAdd of ["보리청정단", "구천혼원약"]) {
    if (!MURIM.SHOP_LIST.includes(shopAdd)) MURIM.SHOP_LIST.push(shopAdd);
  }
})();
// ============================================================================
// v11.2 확장 패치: 천외천(윤회 1차+) 전용 신기 세트 & 최상급 회복약
// ============================================================================
(function () {
  if (!MURIM.AUTO_SALVAGE_PROTECT_SETS.includes("cheonwoe")) {
    MURIM.AUTO_SALVAGE_PROTECT_SETS.push("cheonwoe");
  }
  Object.assign(MURIM.ITEM_SETS, {
    cheonwoe: {
      name: "천외태상",
      b2: { atkPct: 0.25, defPct: 0.25, jucheonMult: 0.25 },
      b4: { transcendDmg: 0.35, detonatePct: 0.40, reflectResist: 0.40, dropBonus: 0.25 }
    }
  });
  Object.assign(MURIM.ITEMS, {
    태상혼원약:   { type:"medicine", price:50000, hp:0, hpPct:0.90, mp:0, mpPct:0.90, cleanseTaint:150, desc:"천외천·윤회용 극상 영약 (기혈·내공 90%, 탁기 -150)" },
    혼원태상검:   { type:"equip", slot:"weapon",  grade:"legend", reqRealm:11, price:0, atk:42000, def:4800,  maxHp:120000, maxMp:60000,  breakPower:220, detonatePct:0.55, transcendDmg:0.30, setId:"cheonwoe", desc:"기폭 +55%, 파쇄 +220, 초월 +30%", lore:"천외천의 혼원 기운을 두른 검. 윤회의 경계를 가른다." },
    천외태상포:   { type:"equip", slot:"armor",   grade:"legend", reqRealm:11, price:0, atk:6800,  def:18500, maxHp:340000, maxMp:120000, taintResist:0.50, reflectResist:0.45, setId:"cheonwoe", desc:"탁기 -50%, 반사 경감 +45%", lore:"별빛과 음양이 직조된 태상 신궁의 법포." },
    성해옥패:     { type:"equip", slot:"pendant", grade:"legend", reqRealm:11, price:0, atk:9600,  def:7200,  maxHp:180000, maxMp:140000, expBonus:0.50, transcendDmg:0.25, jucheonMult:0.30, setId:"cheonwoe", desc:"EXP +50%, 초월 +25%, 주천 +30%", lore:"혼원 성해 중심에서 건져 올린 투명한 영옥." },
    윤회태상지환: { type:"equip", slot:"ring",    grade:"legend", reqRealm:11, price:0, atk:13000, def:5800,  maxHp:125000, maxMp:78000,  dropBonus:0.50, detonatePct:0.42, critDmg:0.30, setId:"cheonwoe", desc:"드랍 +50%, 기폭 +42%, 치명 +30%", lore:"끝없이 도는 윤회의 이치가 새겨진 태상 지환." }
  });
})();
