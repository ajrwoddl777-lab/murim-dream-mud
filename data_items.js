window.MURIM = window.MURIM || {};

MURIM.SLOT_NAMES = {
  weapon:"무기", armor:"갑옷", helm:"투구", boots:"신발", acc:"장신구"
};

MURIM.SKILLS = {
  samjae_sword: {
    id:"samjae_sword", name:"삼재검법", aliases:["삼재","검법"], type:"attack", align:"none", sound:"sword",
    unlockedByDefault:true, mpCost:8, cooldownMs:1100, baseAoe:1,
    forms:[
      { reqStar:1,  name:"1식·천식(天式)", mp:8,  power:20, aoe:1, text:"검끝을 하늘로 들어 일직선으로 내려꽂으며" },
      { reqStar:4,  name:"2식·지식(地式)", mp:14, power:38, aoe:1, text:"낮게 깔린 검로로 무릎과 단전 앞을 훑으며" },
      { reqStar:7,  name:"3식·인식(人式)", mp:22, power:64, aoe:2, text:"상하의 허점을 동시에 노리는 삼재 합일 일격으로" },
      { reqStar:10, name:"4식·삼재귀원",   mp:34, power:112,aoe:99,text:"【극의】 세 초식이 한 호흡에 겹치며 사방을 가르는 검강으로" }
    ]
  },
  huashan_plum: {
    id:"huashan_plum", name:"화산매화검", aliases:["매화","화산"], type:"attack", align:"ortho", sound:"sword",
    unlockedByDefault:true, mpCost:18, cooldownMs:1600, baseAoe:1,
    forms:[
      { reqStar:1,  name:"1식·청풍매영", mp:16, power:42, aoe:1, text:"매화 가지가 스치듯 가벼운 검영 세 줄기로" },
      { reqStar:4,  name:"2식·만개홍매", mp:26, power:74, aoe:2, text:"붉은 꽃잎이 소용돌이치며 시야를 가르는 연검으로" },
      { reqStar:7,  name:"3식·낙화비검", mp:38, power:118,aoe:3, text:"흩날리는 검기가 비처럼 쏟아지며" },
      { reqStar:10, name:"4식·설중만매", mp:54, power:178,aoe:99,text:"【극의】 한겨울 설산에 만개한 매화 검림으로" }
    ]
  },
  cheonma_palm: {
    id:"cheonma_palm", name:"천마장풍", aliases:["천마","장풍"], type:"attack", align:"evil", sound:"palm",
    unlockedByDefault:true, mpCost:24, cooldownMs:2000, baseAoe:1,
    forms:[
      { reqStar:1,  name:"1식·파공장",   mp:22, power:58, aoe:1, text:"묵중한 장풍을 밀어내어" },
      { reqStar:4,  name:"2식·마천연장", mp:34, power:98, aoe:2, text:"검은 파공을 연달아 터뜨리며" },
      { reqStar:7,  name:"3식·혈뢰진",   mp:48, power:148,aoe:3, text:"천둥처럼 울리는 마기로" },
      { reqStar:10, name:"4식·마천일장", mp:68, power:225,aoe:99,text:"【극의】 대지를 함몰시키는 마인의 손바닥으로" }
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
  taiji_supreme: {
    id:"taiji_supreme", name:"태극무극진기", aliases:["진기","무극","태극"], type:"attack", align:"both", sound:"qi",
    unlockedByDefault:true, mpCost:42, cooldownMs:3100, baseAoe:3,
    forms:[
      { reqStar:1,  name:"1식·음양교차", mp:36, power:95, aoe:2, text:"음양의 기운을 엮어" },
      { reqStar:4,  name:"2식·태극선풍", mp:52, power:152,aoe:3, text:"회오리치는 진기로" },
      { reqStar:7,  name:"3식·무극폭렬", mp:72, power:220,aoe:99,text:"사방을 뒤덮는 진기 파동으로" },
      { reqStar:10, name:"4식·무극귀원", mp:96, power:320,aoe:99,text:"【극의】 모든 인과를 쓸어버리는 태극 진기로" }
    ]
  },
  blood_cloud: {
    id:"blood_cloud", name:"혈천공", aliases:["혈천","혈공"], type:"attack", align:"evil", sound:"qi",
    unlockedByDefault:false, mpCost:30, cooldownMs:2300, baseAoe:3,
    forms:[
      { reqStar:1,  name:"1식·혈운기",   mp:28, power:82, aoe:2, text:"핏빛 구름을 흩뿌리며" },
      { reqStar:4,  name:"2식·혈우폭",   mp:40, power:132,aoe:4, text:"붉은 비처럼 내력을 쏟아부으며" },
      { reqStar:7,  name:"3식·적천파",   mp:56, power:192,aoe:6, text:"사방의 기혈을 뒤흔드는 혈풍으로" },
      { reqStar:10, name:"4식·혈세천하", mp:78, power:285,aoe:99,text:"【극의】 하늘을 붉게 물들이는 살기로" }
    ]
  },
  dragon_palm: {
    id:"dragon_palm", name:"강룡십팔장", aliases:["강룡","십팔장"], type:"attack", align:"both", sound:"palm",
    unlockedByDefault:false, mpCost:48, cooldownMs:2800, baseAoe:4,
    forms:[
      { reqStar:1,  name:"1식·항룡유회", mp:42, power:125,aoe:2, text:"용이 포효하듯 강맹한 장력으로" },
      { reqStar:4,  name:"2식·비룡재천", mp:58, power:190,aoe:4, text:"허공에서 내려찍는 용형 장풍으로" },
      { reqStar:7,  name:"3식·견룡재전", mp:76, power:265,aoe:6, text:"대지를 울리는 연환 용장으로" },
      { reqStar:10, name:"4식·신룡파천", mp:100,power:390,aoe:99,text:"【극의】 고금 제일의 용음이 천지를 가르며" }
    ]
  }
};

MURIM.ITEMS = {
  // 약품·영약
  금창약: { type:"medicine", price:40,  hp:90,  mp:0,   desc:"외상용 기본 환약 (기혈 +90)" },
  청심단: { type:"medicine", price:95,  hp:45,  mp:150, desc:"단전 진정 환약 (기혈 +45, 내공 +150)" },
  백초환: { type:"medicine", price:230, hp:480, mp:340, desc:"고수용 영약 (기혈 +480, 내공 +340)" },
  음양속고구환단: { type:"elixir", price:600, permMp:20, permHp:30, desc:"전설의 내공약 (영구 최대기혈 +30, 최대내공 +20)" },

  // 무기
  목검:     { type:"equip", slot:"weapon", price:60,   atk:8,   def:0,  maxHp:0,   maxMp:0,  dodge:0,    desc:"수련용 목검 (공격 +8)" },
  철검:     { type:"equip", slot:"weapon", price:220,  atk:22,  def:0,  maxHp:0,   maxMp:0,  dodge:0,    desc:"강호 입문자용 철검 (공격 +22)" },
  청동검:   { type:"equip", slot:"weapon", price:540,  atk:46,  def:4,  maxHp:40,  maxMp:0,  dodge:0,    desc:"왕릉 석실의 청동검 (공격 +46, 방어 +4, 기혈 +40)" },
  화산명검: { type:"equip", slot:"weapon", price:1350, atk:92,  def:8,  maxHp:80,  maxMp:60, dodge:0.03, desc:"매화 문양이 새겨진 명검 (공격 +92, 방어 +8, 내공 +60)" },
  혈마도:   { type:"equip", slot:"weapon", price:1600, atk:118, def:0,  maxHp:120, maxMp:40, dodge:0,    desc:"살기가 서린 사파의 보도 (공격 +118, 기혈 +120)" },
  천겁신검: { type:"equip", slot:"weapon", price:3800, atk:185, def:20, maxHp:300, maxMp:180,dodge:0.05, desc:"천겁 마존의 신병 (공격 +185, 방어 +20, 기혈 +300)" },

  // 갑옷
  무명도복: { type:"equip", slot:"armor", price:80,   atk:0, def:6,  maxHp:30,  maxMp:0,  dodge:0.01, desc:"질긴 무명 도복 (방어 +6, 기혈 +30)" },
  철갑포:   { type:"equip", slot:"armor", price:420,  atk:0, def:22, maxHp:110, maxMp:0,  dodge:0,    desc:"철편을 덧댄 전포 (방어 +22, 기혈 +110)" },
  청홍갑:   { type:"equip", slot:"armor", price:1250, atk:6, def:48, maxHp:260, maxMp:50, dodge:0.02, desc:"기연 방어구 청홍갑 (방어 +48, 기혈 +260, 공격 +6)" },
  현천보갑: { type:"equip", slot:"armor", price:2900, atk:15,def:88, maxHp:520, maxMp:150,dodge:0.04, desc:"도검이 뚫지 못하는 보갑 (방어 +88, 기혈 +520)" },

  // 투구·신발·장신구
  모시머리띠: { type:"equip", slot:"helm",  price:110,  atk:0,  def:5,  maxHp:25,  maxMp:20, dodge:0.01, desc:"정신을 맑게 하는 머리띠 (방어 +5, 내공 +20)" },
  경공신발:   { type:"equip", slot:"boots", price:320,  atk:0,  def:10, maxHp:40,  maxMp:20, dodge:0.06, desc:"도망·회피에 유리한 경공화 (회피 +6%, 방어 +10)" },
  금강석아대: { type:"equip", slot:"acc",   price:380,  atk:14, def:12, maxHp:60,  maxMp:0,  dodge:0,    desc:"단단한 금강석 손목아대 (공격 +14, 방어 +12)" },
  호박노리개: { type:"equip", slot:"acc",   price:520,  atk:10, def:16, maxHp:90,  maxMp:80, dodge:0.02, desc:"호신 기운이 깃든 노리개 (방어 +16, 내공 +80)" },
  태극옥패:   { type:"equip", slot:"acc",   price:1800, atk:36, def:32, maxHp:220, maxMp:220,dodge:0.05, desc:"음양 조화의 영옥 (공격 +36, 방어 +32, 기혈/내공 +220)" },

  // 무공서 (비급)
  삼재검법비급:     { type:"scroll", price:180,  skillId:"samjae_sword",  masteryGain:120, desc:"연독 시 삼재검법 숙련도 +120" },
  화산매화검비급:   { type:"scroll", price:360,  skillId:"huashan_plum",  masteryGain:140, desc:"연독 시 화산매화검 숙련도 +140" },
  천마장풍비급:     { type:"scroll", price:420,  skillId:"cheonma_palm",  masteryGain:140, desc:"연독 시 천마장풍 숙련도 +140" },
  운기조식비급:     { type:"scroll", price:320,  skillId:"basic_qigong",  masteryGain:140, desc:"연독 시 운기조식 숙련도 +140" },
  태극무극진기비급: { type:"scroll", price:950,  skillId:"taiji_supreme", masteryGain:150, desc:"연독 시 태극무극진기 숙련도 +150" },
  혈천공비급:       { type:"scroll", price:800,  skillId:"blood_cloud",   masteryGain:120, desc:"연독 시 [혈천공] 해금 또는 숙련도 +120" },
  강룡십팔장비급:   { type:"scroll", price:2200, skillId:"dragon_palm",   masteryGain:150, desc:"연독 시 [강룡십팔장] 해금 또는 숙련도 +150" }
};

MURIM.SHOP_LIST = ["금창약", "청심단", "백초환", "목검", "철검", "무명도복", "모시머리띠", "경공신발"];
