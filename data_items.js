window.MURIM = window.MURIM || {};

MURIM.SLOT_NAMES = {
  weapon:"무기", armor:"갑옷", helm:"투구", boots:"신발", acc:"장신구"
};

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
