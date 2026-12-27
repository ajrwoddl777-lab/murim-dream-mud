window.MURIM = window.MURIM || {};

/**
 * =====================================================================
 * 무림의 꿈 v8.4 시나리오·NPC·기연 데이터 레이어 (data_quests.js)
 * ---------------------------------------------------------------------
 * 블로그 공략이나 직접 만든 시나리오를 추가할 때 engine.js를 수정하지 않고
 * 아래 MURIM.NPCS / MURIM.SEARCH_SPOTS / MURIM.ROOM_EVENTS /
 * MURIM.KILL_TRIGGERS / MURIM.QUESTS 객체에 항목만 덧붙이면 됩니다.
 * =====================================================================
 */

// ---------- 1. NPC 정의 (talkBranches: 위에서부터 첫 번째 조건 일치 분기 실행) ----------
MURIM.NPCS = {
  innkeeper: {
    id: "innkeeper",
    name: "점소이",
    aliases: ["점원", "객잔주인", "주인"],
    roomId: "ly_inn",
    role: "객잔 소식통",
    desc: "낙양 객잔을 지키는 눈치 빠른 점소이. 강호 초보에게 알짜 소문을 들려준다.",
    talkBranches: [
      {
        when: { notFlag: "q_drunk_done" },
        lines: [
          "어이, 강호에 막 발을 들이신 협객이시군요! 구석에 앉은 [취선노인] 어르신이 벌써 사흘째 술만 찾고 계십니다.",
          "어르신께 말을 걸어 보시고, 북쪽 [낙양 저잣거리] 서쪽의 [회춘당 전당포] 백담선생님도 한 번 들러 보시죠."
        ],
        setFlags: ["met_innkeeper"]
      },
      {
        lines: [
          "오호, 취선노인 어르신의 부탁을 해결하셨군요! 이제 북쪽 [낙양 저잣거리]의 [정보꾼]이나 남쪽 [낙양 표국]의 [표두]에게 새 일거리를 물어보시죠."
        ]
      }
    ],
    deliver: []
  },

  drunken_oldman: {
    id: "drunken_oldman",
    name: "취선노인",
    aliases: ["취선", "노인", "취객"],
    roomId: "ly_inn",
    role: "기연 은자",
    desc: "허름한 도포 차림으로 빈 술병만 기울이는 백발의 노인. 눈빛만은 형형하다.",
    talkBranches: [
      {
        when: { flag: "q_drunk_done" },
        lines: [
          "껄껄, 그 [백사주] 덕분에 막혔던 속이 다 풀렸네! 내가 준 [적송오지]는 저잣거리 [정보꾼]에게 보여 주면 쓸모가 있을 게야.",
          "자네 기골을 보니 장차 큰 인물이 되겠군. 강호를 두루 살펴보게!"
        ]
      },
      {
        when: { hasItem: "백사주" },
        lines: [
          "허허! 어디서 이리 맑은 술 냄새가 나는가 했더니… 자네 품에 [백사주]가 있구먼!",
          "어여 [전달 취선노인 백사주]로 한 잔 건네 주게나!"
        ]
      },
      {
        when: { flag: "q_drunk_s1" },
        lines: [
          "목이 타는구먼… [회춘당 전당포]의 [백담선생]을 찾아가면 내가 아끼는 [백사주]를 내어 줄 걸세."
        ]
      },
      {
        lines: [
          "크으… 술이 똑 떨어졌구나. 젊은이, 내 부탁 하나만 들어주겠나?",
          "[낙양 저잣거리] 서쪽 [회춘당 전당포]의 [백담선생]에게 가서, 취선노인이 보냈다고 하고 [백사주] 한 병만 받아다 주게.",
          "빈손으로 돌려보내진 않을 걸세… 껄껄."
        ],
        setFlags: ["q_drunk_s1"],
        startQuest: "drunken_oldman"
      }
    ],
    deliver: [
      {
        item: "백사주",
        onceFlag: "q_drunk_done",
        consume: true,
        lines: [
          "꿀꺽… 크하! 역시 백담 녀석의 [백사주]가 천하제일이구먼!",
          "자, 보답으로 내가 오래 간직하던 [적송오지]와 [일지관수비급]을 넘겨주마. [백년 폐사찰] 장군묘와도 인연이 닿을 게야!"
        ],
        setFlags: ["q_drunk_done"],
        completeQuest: "drunken_oldman",
        reward: {
          exp: 180,
          silver: 150,
          items: [
            { name: "적송오지", qty: 1 },
            { name: "일지관수비급", qty: 1 },
            { name: "금창약", qty: 2 }
          ]
        }
      }
    ]
  },

  baekdam: {
    id: "baekdam",
    name: "백담선생",
    aliases: ["백담", "의원", "선생"],
    roomId: "ly_pawn",
    role: "회춘당 노의원",
    desc: "약초 냄새가 진하게 배어 있는 백발의 의원. 영약과 약주 제조의 달인이다.",
    talkBranches: [
      {
        when: { flag: "q_drunk_s1", notFlag: "q_drunk_brewed" },
        lines: [
          "허어, [취선노인] 어르신이 아직도 백사주를 찾으시는군! 자, 여기 묵혀 둔 [백사주] 한 병을 가져가시게.",
          "아, 그리고 여력이 되면 [창랑 대나무숲] 수풀을 [뒤져] [사슴녹용]을 구해다 주면 몸에 이로운 영약([음양속고구환단])을 빚어 드리리다."
        ],
        setFlags: ["q_drunk_brewed", "q_elixir_s1"],
        startQuest: "baekdam_elixir",
        rewardOnceFlag: "rw_baeksaju_given",
        reward: { items: [{ name: "백사주", qty: 1 }] }
      },
      {
        when: { flag: "q_elixir_done" },
        lines: [
          "덕분에 귀한 약재로 영약을 잘 달였소. 내공이 부족해지면 언제든 상점을 이용하시게나."
        ]
      },
      {
        when: { hasItem: "사슴녹용" },
        lines: [
          "오오, 싱싱한 [사슴녹용]을 구해 오셨구려! [전달 백담선생 사슴녹용]으로 건네 주시면 즉시 영약을 지어 드리겠소."
        ]
      },
      {
        when: { notFlag: "q_elixir_s1" },
        lines: [
          "어서 오시오. 요즘 기혈을 보하는 영약을 달이고 있는데, 북쪽 [창랑 대나무숲]에 [사슴녹용]이 자란다는 소식을 들었소.",
          "그곳을 [뒤져] [사슴녹용]을 구해다 주시면 전설의 내공약 [음양속고구환단]과 비급을 사례로 드리리다."
        ],
        setFlags: ["q_elixir_s1"],
        startQuest: "baekdam_elixir"
      },
      {
        lines: [
          "아직 [사슴녹용]이 없으시군. 북쪽 [창랑 대나무숲]을 [뒤져] 보시게."
        ]
      }
    ],
    deliver: [
      {
        item: "사슴녹용",
        onceFlag: "q_elixir_done",
        consume: true,
        lines: [
          "귀한 [사슴녹용]을 구해 오시다니! 잠시만 기다리시게… 음음음, 약기가 제대로 우러났소!",
          "자, 영구히 기혈과 내공을 늘려 주는 [음양속고구환단]과 [낙화유수비급]을 받으시게!"
        ],
        setFlags: ["q_elixir_s1", "q_elixir_done"],
        completeQuest: "baekdam_elixir",
        reward: {
          exp: 260,
          silver: 180,
          items: [
            { name: "음양속고구환단", qty: 1 },
            { name: "낙화유수비급", qty: 1 },
            { name: "청심단", qty: 2 }
          ]
        }
      }
    ]
  },

  info_broker: {
    id: "info_broker",
    name: "정보꾼",
    aliases: ["정보상", "정보수집소", "소식통", "장삼"],
    roomId: "ly_market",
    role: "정보수집소 책임자",
    desc: "저잣거리 한구석에서 은밀히 강호의 소식과 고대 유물 정보를 거래하는 사내.",
    talkBranches: [
      {
        when: { flag: "q_tomb_done" },
        lines: [
          "장군묘의 명패와 지하왕릉의 옥쇄까지 모두 찾아내시다니… 자네 이름은 이미 강호 정보망에 올랐소!",
          "더 큰 시련을 원한다면 [천겁대] 동쪽 [만마혈전터]나 [당가 별채]의 기연도 살펴보시게."
        ]
      },
      {
        when: { hasItem: "적송오지", notFlag: "q_letter_decoded" },
        lines: [
          "잠깐, 그 소매에 비치는 붉은 편지는 [적송오지]가 아니오?! [전달 정보꾼 적송오지]로 보여 주시면 숨은 암호를 풀어 드리리다."
        ]
      },
      {
        when: { notFlag: "q_tomb_s1" },
        lines: [
          "쉬잇… 귀한 정보 하나 드리지. [백년 폐사찰] 불상 뒤 장군묘에 [장군명패]가, 화산파 [검총 석실] 지하왕릉에 [왕릉옥쇄]가 묻혀 있소.",
          "각 지역을 [뒤져] 유물을 찾아 내게 전해 주시면 거금과 비급으로 확실히 보답하겠소!"
        ],
        setFlags: ["q_tomb_s1"],
        startQuest: "royal_tomb"
      },
      {
        lines: [
          "유물 회수 현황: [장군명패]와 [왕릉옥쇄]를 모두 전하면 비전 [달마삼검비급]과 [청홍갑]까지 얹어 드리리다.",
          "(장군명패: 백년 폐사찰 '뒤져' / 왕릉옥쇄: 검총 석실 '뒤져')"
        ]
      }
    ],
    deliver: [
      {
        item: "적송오지",
        onceFlag: "q_letter_decoded",
        consume: true,
        lines: [
          "흐음… 이건 옛 장군이 남긴 밀서구려! [백년 폐사찰] 불상 아래 석함을 [뒤져] 보라는 뜻이 담겨 있소.",
          "귀한 단서를 준 보답으로 [탄지신공비급]과 은량을 챙겨 드리겠소."
        ],
        setFlags: ["q_letter_decoded", "q_tomb_s1"],
        startQuest: "royal_tomb",
        reward: {
          exp: 150,
          silver: 120,
          items: [{ name: "탄지신공비급", qty: 1 }]
        }
      },
      {
        item: "장군명패",
        onceFlag: "q_tomb_plate_done",
        consume: true,
        lines: [
          "오오! 장군묘의 청동 [장군명패]가 틀림없소! 약속한 중간 사례금을 드리리다."
        ],
        setFlags: ["q_tomb_s1", "q_tomb_plate_done"],
        startQuest: "royal_tomb",
        reward: {
          exp: 360,
          silver: 280,
          items: [{ name: "백초환", qty: 1 }]
        },
        comboComplete: {
          needFlags: ["q_tomb_plate_done", "q_tomb_seal_done"],
          onceFlag: "q_tomb_done",
          completeQuest: "royal_tomb",
          lines: [
            "✦ 장군명패와 왕릉옥쇄 두 유물을 모두 모아 주셨소! 약속대로 최상급 보갑 [청홍갑]과 [달마삼검비급]을 건넵니다!"
          ],
          reward: {
            exp: 500,
            silver: 420,
            items: [
              { name: "청홍갑", qty: 1 },
              { name: "달마삼검비급", qty: 1 }
            ]
          }
        }
      },
      {
        item: "왕릉옥쇄",
        onceFlag: "q_tomb_seal_done",
        consume: true,
        lines: [
          "세상에… 화산 [검총 석실] 지하왕릉의 [왕릉옥쇄]를 진짜로 꺼내 오시다니! 대단한 실력이오."
        ],
        setFlags: ["q_tomb_s1", "q_tomb_seal_done"],
        startQuest: "royal_tomb",
        reward: {
          exp: 460,
          silver: 360,
          items: [{ name: "음양속고구환단", qty: 1 }]
        },
        comboComplete: {
          needFlags: ["q_tomb_plate_done", "q_tomb_seal_done"],
          onceFlag: "q_tomb_done",
          completeQuest: "royal_tomb",
          lines: [
            "✦ 장군명패와 왕릉옥쇄 두 유물을 모두 모아 주셨소! 약속대로 최상급 보갑 [청홍갑]과 [달마삼검비급]을 건넵니다!"
          ],
          reward: {
            exp: 500,
            silver: 420,
            items: [
              { name: "청홍갑", qty: 1 },
              { name: "달마삼검비급", qty: 1 }
            ]
          }
        }
      }
    ]
  },

  escort_master: {
    id: "escort_master",
    name: "표두",
    aliases: ["낙양표두", "왕표두", "대장"],
    roomId: "ly_escort",
    role: "낙양 표국 총표두",
    desc: "강호의 은전과 표국보험을 책임지는 우직한 사내. 최근 흑풍채 산적 때문에 골치를 앓고 있다.",
    talkBranches: [
      {
        when: { flag: "q_bandit_done" },
        lines: [
          "협객께서 양철심 일당의 [산채지령]과 [금화주머니]를 되찾아 주신 덕분에 표국 길이 훤히 뚫렸소! 언제든 보험이 필요하면 말씀하시게."
        ]
      },
      {
        when: { notFlag: "q_bandit_s1" },
        lines: [
          "잘 오셨소! [흑풍채 산채]의 양철심 일당이 우리 표국 행낭을 털어 갔소.",
          "산채에서 적을 처치해 [산채지령]을 빼앗고, 숨겨 둔 [금화주머니]를 [뒤져] 되찾아 주시면 표국보험과 비급으로 후히 갚겠소!"
        ],
        setFlags: ["q_bandit_s1"],
        startQuest: "bandit_fort"
      },
      {
        lines: [
          "아직 [흑풍채 산채]의 일이 남았소. 그곳에서 적을 쓰러뜨리면 [산채지령]을, 주변을 [뒤져] [금화주머니]를 얻을 수 있을 거요."
        ]
      }
    ],
    deliver: [
      {
        item: "금화주머니",
        onceFlag: "q_bandit_pouch_done",
        consume: true,
        lines: [
          "봉인도 멀쩡하구려! 덕분에 표국의 체면을 살렸소. 사례금과 함께 표국보험 +2회를 무료로 올려 두겠소."
        ],
        setFlags: ["q_bandit_s1", "q_bandit_pouch_done"],
        startQuest: "bandit_fort",
        reward: {
          exp: 380,
          silver: 350,
          insurance: 2
        },
        comboComplete: {
          needFlags: ["q_bandit_pouch_done", "q_bandit_order_done"],
          onceFlag: "q_bandit_done",
          completeQuest: "bandit_fort",
          lines: [
            "✦ [흑풍채 산채] 토벌이 완벽히 끝났소! 추가 표국보험 +1회와 [천마장풍비급], [백초환] 2개를 드리겠소!"
          ],
          reward: {
            exp: 260,
            silver: 220,
            insurance: 1,
            items: [
              { name: "천마장풍비급", qty: 1 },
              { name: "백초환", qty: 2 }
            ]
          }
        }
      },
      {
        item: "산채지령",
        onceFlag: "q_bandit_order_done",
        consume: true,
        lines: [
          "양철심의 [산채지령]을 손에 넣으시다니! 이 암표만 있으면 산적들의 보급로를 끊을 수 있소."
        ],
        setFlags: ["q_bandit_s1", "q_bandit_order_done"],
        startQuest: "bandit_fort",
        reward: {
          exp: 320,
          silver: 250,
          items: [
            { name: "금강불괴비급", qty: 1 },
            { name: "경공신발", qty: 1 }
          ]
        },
        comboComplete: {
          needFlags: ["q_bandit_pouch_done", "q_bandit_order_done"],
          onceFlag: "q_bandit_done",
          completeQuest: "bandit_fort",
          lines: [
            "✦ [흑풍채 산채] 토벌이 완벽히 끝났소! 추가 표국보험 +1회와 [천마장풍비급], [백초환] 2개를 드리겠소!"
          ],
          reward: {
            exp: 260,
            silver: 220,
            insurance: 1,
            items: [
              { name: "천마장풍비급", qty: 1 },
              { name: "백초환", qty: 2 }
            ]
          }
        }
      }
    ]
  },

  dojo_master: {
    id: "dojo_master",
    name: "관장",
    aliases: ["청풍관장", "사부", "왕대협"],
    roomId: "ly_dojo",
    role: "청풍 무관장",
    desc: "기본기와 생존법을 강조하는 무관장. 초보 협객의 수련 방향을 잡아 준다.",
    talkBranches: [
      {
        when: { notFlag: "met_dojo" },
        lines: [
          "강호에선 공격보다 살아남는 법이 먼저다! 필살기 경고가 뜨면 [차단]으로 끊거나 [호신]으로 막는 습관을 들여라.",
          "입문 선물로 [삼재검법비급] 한 권을 줄 테니, 비전투 중에 '연독 삼재검법비급'으로 익혀 보거라."
        ],
        setFlags: ["met_dojo"],
        rewardOnceFlag: "rw_dojo_welcome",
        reward: { items: [{ name: "삼재검법비급", qty: 1 }] }
      },
      {
        lines: [
          "상단 [자동무공]을 설정해 두면 실시간 교전이 한결 수월해질 것이다. '지도' 명령으로 22곳 전체를 살펴보거라."
        ]
      }
    ],
    deliver: []
  },

  tang_elder: {
    id: "tang_elder",
    name: "당가장로",
    aliases: ["당가", "장로", "당문"],
    roomId: "sc_manor",
    role: "사천당가 해독 장로",
    desc: "독무림과 비취 약초답을 관리하는 당가의 원로. 비전 암기 무공 [만천화우]를 전수할 권한을 지녔다.",
    talkBranches: [
      {
        when: { flag: "q_sichuan_done" },
        lines: [
          "자네는 이제 당문의 귀빈이네! [만천화우]의 20체 광역 암기를 갈고닦아 천겁대와 만마혈전터를 평정해 보게."
        ]
      },
      {
        when: { flag: "q_sichuan_herb_done", minKills: { venom: 2 }, notFlag: "q_sichuan_done" },
        lines: [
          "약초 채취에 더해 촉중 독사수 토벌까지 완벽히 해내셨군!",
          "약속대로 당문의 절기 [만천화우비급(20체 광역)]과 [음양속고구환단]을 자네에게 전수하겠네!"
        ],
        setFlags: ["q_sichuan_done"],
        completeQuest: "sichuan_secret",
        reward: {
          exp: 600,
          silver: 350,
          items: [
            { name: "만천화우비급", qty: 1 },
            { name: "음양속고구환단", qty: 1 }
          ]
        }
      },
      {
        when: { flag: "q_sichuan_herb_done" },
        lines: [
          "[천년독초]는 잘 받았네. 이제 [촉중 독무림]의 '촉중 독사수'를 총 2마리 이상 제압한 뒤 다시 말을 걸어 주게!"
        ]
      },
      {
        when: { notFlag: "q_sichuan_s1" },
        lines: [
          "사천 촉중에 잘 왔네. 최근 독안개가 심해져 해독약이 모자란다네.",
          "서쪽 독무림 너머 [비취 약초답]을 [뒤져] [천년독초]를 구해다 주고, 촉중 독사수 2마리를 정리해 주면 당문의 비전 [만천화우비급]을 내어 주겠네.",
          "이 [당가해독부]를 품고 다니시게나!"
        ],
        setFlags: ["q_sichuan_s1"],
        startQuest: "sichuan_secret",
        rewardOnceFlag: "rw_tang_charm",
        reward: { items: [{ name: "당가해독부", qty: 1 }] }
      },
      {
        lines: [
          "아직 [천년독초]를 가져오지 않으셨군. 북서쪽 [비취 약초답]을 [뒤져] 보시게."
        ]
      }
    ],
    deliver: [
      {
        item: "천년독초",
        onceFlag: "q_sichuan_herb_done",
        consume: true,
        consumeExtraItems: ["당가해독부"],
        lines: [
          "오오, 천년묵은 약초의 자줏빛이 생생하군! 해독약을 넉넉히 빚을 수 있겠네.",
          "감사의 뜻으로 [흡성대법비급]과 [백초환] 2개를 먼저 드리겠네."
        ],
        setFlags: ["q_sichuan_s1", "q_sichuan_herb_done"],
        startQuest: "sichuan_secret",
        reward: {
          exp: 760,
          silver: 480,
          items: [
            { name: "흡성대법비급", qty: 1 },
            { name: "백초환", qty: 2 }
          ]
        },
        afterCheck: {
          minKills: { venom: 2 },
          onceFlag: "q_sichuan_done",
          completeQuest: "sichuan_secret",
          lines: [
            "✦ 이미 촉중 독사수도 2마리 이상 제압해 두셨군! 지금 바로 당문의 절기 [만천화우비급(20체 광역)]과 [음양속고구환단]까지 전수하겠네!"
          ],
          reward: {
            exp: 600,
            silver: 350,
            items: [
              { name: "만천화우비급", qty: 1 },
              { name: "음양속고구환단", qty: 1 }
            ]
          }
        }
      }
    ]
  }
};

// ---------- 2. 방 탐색 지점 ('뒤져' 명령어, 1회성) ----------
MURIM.SEARCH_SPOTS = {
  jh_bamboo: {
    id: "srch_bamboo_antler",
    label: "대나무 수풀",
    lines: [
      "대나무 잎이 무성한 수풀 사이를 헤치자, 야생 사슴이 떨구고 간 귀한 [사슴녹용]을 발견했습니다!",
      "(팁: [회춘당 전당포]의 '백담선생'에게 전달해 보세요.)"
    ],
    setFlags: ["found_antler"],
    reward: { items: [{ name: "사슴녹용", qty: 1 }], exp: 40 }
  },
  jh_temple: {
    id: "srch_temple_plate",
    label: "불상 뒤 장군묘 석함",
    lines: [
      "금간 불상 뒤의 낡은 바닥돌을 밀어내자, 장군묘의 석함이 드러났습니다!",
      "먼지를 털어내자 [장군명패]와 은량 80냥이 나왔습니다. ([낙양 저잣거리] '정보꾼'에게 전달)"
    ],
    setFlags: ["found_plate"],
    reward: { items: [{ name: "장군명패", qty: 1 }], silver: 80, exp: 90 }
  },
  hs_tomb: {
    id: "srch_tomb_seal",
    label: "지하왕릉 석관 뒤",
    lines: [
      "검총 석실 안쪽, 봉인된 지하왕릉의 석관 뒤편을 훑자 차가운 옥기와 함께 비밀 칸이 열렸습니다!",
      "고대 유물 [왕릉옥쇄]와 명병 [청동검]을 손에 넣었습니다! ([낙양 저잣거리] '정보꾼'에게 전달)"
    ],
    setFlags: ["found_seal"],
    reward: {
      items: [
        { name: "왕릉옥쇄", qty: 1 },
        { name: "청동검", qty: 1 }
      ],
      exp: 180
    }
  },
  jh_fort: {
    id: "srch_fort_pouch",
    label: "양철심의 암석함",
    lines: [
      "흑풍채 망루 아래 흙바닥을 파헤치자 양철심이 숨겨 둔 암석함이 나타났습니다!",
      "봉인된 [금화주머니]를 회수했습니다! ([낙양 표국]의 '표두'에게 전달)"
    ],
    setFlags: ["found_pouch"],
    reward: { items: [{ name: "금화주머니", qty: 1 }], exp: 110 }
  },
  sc_garden: {
    id: "srch_garden_herb",
    label: "계단식 약초밭 구석",
    lines: [
      "보랏빛 안개가 짙게 깔린 약초밭 바위 틈에서 천년묵은 [천년독초]를 조심스레 캐냈습니다!",
      "(팁: [당가 별채]의 '당가장로'에게 전달해 보세요.)"
    ],
    setFlags: ["found_herb"],
    reward: { items: [{ name: "천년독초", qty: 1 }], exp: 160 }
  }
};

// ---------- 3. 방 진입 이벤트 (1회성 분위기/단서 출력) ----------
MURIM.ROOM_EVENTS = {
  jh_temple: {
    onceFlag: "ev_enter_temple",
    lines: [
      "📜 [기연 단서] 무너진 불상 뒤에서 서늘한 기운이 흘러나옵니다. 장군묘의 흔적인 듯하니 교전이 끝난 뒤 [뒤져] 보세요."
    ]
  },
  hs_tomb: {
    onceFlag: "ev_enter_tomb",
    lines: [
      "📜 [기연 단서] 검총 석실 안쪽은 옛 제왕의 지하왕릉과 이어져 있습니다. 석관 근처를 [뒤져] 보물을 찾아보세요."
    ]
  },
  jh_fort: {
    onceFlag: "ev_enter_fort",
    lines: [
      "📜 [기연 단서] 양철심이 이끄는 흑풍채 산채입니다. 적을 토벌하면 [산채지령]을 얻을 수 있고, 망루 아래를 [뒤져] 보면 숨겨진 행낭이 나옵니다."
    ]
  },
  sc_garden: {
    onceFlag: "ev_enter_garden",
    lines: [
      "📜 [기연 단서] 짙은 약향이 코끝을 찌릅니다. 바위 틈을 [뒤져] [천년독초]를 채취할 수 있습니다."
    ]
  },
  ab_horde: {
    onceFlag: "ev_enter_horde",
    lines: [
      "📜 [결전지 경고] 천둥 같은 북소리와 함께 마교 대군이 사방에서 몰려옵니다! 20체 광역 무공의 진가를 발휘해 보십시오."
    ]
  }
};

// ---------- 4. 몬스터 처치 트리거 (onKill, 1회성) ----------
MURIM.KILL_TRIGGERS = [
  {
    id: "bandit_order_drop",
    roomId: "jh_fort",
    onceFlag: "q_bandit_order_got",
    lines: [
      "📜 [기연 획득] 쓰러진 산적의 품에서 양철심의 암표 [산채지령]이 떨어졌습니다! ([낙양 표국] '표두'에게 전달)"
    ],
    setFlags: ["q_bandit_cleared", "q_bandit_order_got"],
    reward: { items: [{ name: "산채지령", qty: 1 }] }
  },
  {
    id: "first_boss_kill",
    mobId: "boss",
    onceFlag: "ev_first_boss_kill",
    lines: [
      "🏆 [강호 전설] 천겁 마존을 최초로 제압했습니다! 마존이 품고 있던 무형 심검 비급 [천마검비급(20체)]이 손에 들어옵니다!"
    ],
    reward: {
      exp: 1000,
      silver: 1000,
      items: [{ name: "천마검비급", qty: 1 }]
    }
  }
];

// ---------- 5. 핵심 기연 퀘스트 5편 목록 & 단계 힌트 ----------
MURIM.QUESTS = {
  drunken_oldman: {
    id: "drunken_oldman",
    title: "취선노인과 백사주",
    category: "입문 기연",
    recommendedRealm: "삼류~이류",
    startHint: "[낙양 객잔]의 '취선노인'과 대화하세요.",
    doneFlag: "q_drunk_done",
    rewardSummary: "적송오지, 일지관수비급, 금창약 ×2, 수련 +180, 은량 +150냥",
    stepHint: function (flags, inv) {
      if (flags.q_drunk_done) return "완료 — 적송오지를 저잣거리 정보꾼에게 전해 보세요.";
      if ((inv["백사주"] || 0) > 0) return "[낙양 객잔] '취선노인'에게 [전달 취선노인 백사주]";
      if (flags.q_drunk_s1) return "[회춘당 전당포] '백담선생'과 대화해 백사주를 받으세요.";
      return "[낙양 객잔] '취선노인'과 대화하세요.";
    }
  },
  baekdam_elixir: {
    id: "baekdam_elixir",
    title: "백담선생의 영약",
    category: "성장 기연",
    recommendedRealm: "이류~일류",
    startHint: "[회춘당 전당포]의 '백담선생'과 대화하세요.",
    doneFlag: "q_elixir_done",
    rewardSummary: "음양속고구환단(영구 능력치), 낙화유수비급, 청심단 ×2, 수련 +260",
    stepHint: function (flags, inv) {
      if (flags.q_elixir_done) return "완료";
      if ((inv["사슴녹용"] || 0) > 0) return "[회춘당 전당포] '백담선생'에게 [전달 백담선생 사슴녹용]";
      return "[창랑 대나무숲]에서 [뒤져] 사슴녹용을 찾으세요.";
    }
  },
  royal_tomb: {
    id: "royal_tomb",
    title: "정보수집소와 지하왕릉",
    category: "탐험 기연",
    recommendedRealm: "일류~화경",
    startHint: "[낙양 저잣거리]의 '정보꾼'과 대화하세요.",
    doneFlag: "q_tomb_done",
    rewardSummary: "청홍갑, 달마삼검비급, 음양속고구환단, 백초환, 수련 +1320, 은량 +1060냥",
    stepHint: function (flags, inv) {
      if (flags.q_tomb_done) return "완료";
      const todo = [];
      if (!flags.q_tomb_plate_done) {
        todo.push((inv["장군명패"] || 0) > 0 ? "장군명패 전달 가능(정보꾼)" : "[백년 폐사찰] '뒤져' → 장군명패");
      }
      if (!flags.q_tomb_seal_done) {
        todo.push((inv["왕릉옥쇄"] || 0) > 0 ? "왕릉옥쇄 전달 가능(정보꾼)" : "[검총 석실] '뒤져' → 왕릉옥쇄");
      }
      return todo.join(" / ");
    }
  },
  bandit_fort: {
    id: "bandit_fort",
    title: "산적소굴과 양철심",
    category: "토벌 기연",
    recommendedRealm: "이류~절정",
    startHint: "[낙양 표국]의 '표두'와 대화하세요.",
    doneFlag: "q_bandit_done",
    rewardSummary: "표국보험 +3회, 금강불괴비급, 천마장풍비급, 경공신발, 백초환 ×2, 수련 +960",
    stepHint: function (flags, inv) {
      if (flags.q_bandit_done) return "완료";
      const todo = [];
      if (!flags.q_bandit_order_done) {
        todo.push((inv["산채지령"] || 0) > 0 ? "산채지령 전달 가능(표두)" : "[흑풍채 산채] 적 토벌 → 산채지령");
      }
      if (!flags.q_bandit_pouch_done) {
        todo.push((inv["금화주머니"] || 0) > 0 ? "금화주머니 전달 가능(표두)" : "[흑풍채 산채] '뒤져' → 금화주머니");
      }
      return todo.join(" / ");
    }
  },
  sichuan_secret: {
    id: "sichuan_secret",
    title: "촉중 독무림과 비급 기연",
    category: "종반 기연",
    recommendedRealm: "절정~화경",
    startHint: "[당가 별채]의 '당가장로'와 대화하세요.",
    doneFlag: "q_sichuan_done",
    rewardSummary: "흡성대법비급, 만천화우비급(20체), 음양속고구환단, 백초환 ×2, 수련 +1360",
    stepHint: function (flags, inv, kills) {
      if (flags.q_sichuan_done) return "완료";
      const vKills = kills?.venom || 0;
      const todo = [];
      if (!flags.q_sichuan_herb_done) {
        todo.push((inv["천년독초"] || 0) > 0 ? "천년독초 전달 가능(당가장로)" : "[비취 약초답] '뒤져' → 천년독초");
      }
      if (vKills < 2) {
        todo.push(`촉중 독사수 토벌 (${vKills}/2)`);
      } else if (flags.q_sichuan_herb_done) {
        todo.push("[당가 별채] '당가장로'와 대화해 최종 보상 수령!");
      }
      return todo.join(" / ");
    }
  }
};
