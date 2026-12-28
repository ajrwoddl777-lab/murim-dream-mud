window.MURIM = window.MURIM || {};

/**
 * =====================================================================
 * 무림의 꿈 v8.9 시나리오·NPC·기연 데이터 레이어 (총 10편) (data_quests.js)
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
          "어르신께 말을 걸어 보시고, 북쪽 [낙양 저잣거리 1] 서쪽의 [회춘당 전당포] 백담선생님도 한 번 들러 보시죠."
        ],
        setFlags: ["met_innkeeper"]
      },
      {
        lines: [
          "오호, 취선노인 어르신의 부탁을 해결하셨군요! 이제 북쪽 [낙양 저잣거리 1]의 [정보꾼]이나 남쪽 [낙양 표국]의 [표두]에게 새 일거리를 물어보시죠."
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
          "[낙양 저잣거리 1] 서쪽 [회춘당 전당포]의 [백담선생]에게 가서, 취선노인이 보냈다고 하고 [백사주] 한 병만 받아다 주게.",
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
          "자, 보답으로 내가 오래 간직하던 [적송오지]와 [일지관수비급]을 넘겨주마. [백년 폐사찰 3] 장군묘와도 인연이 닿을 게야!"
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
          "아, 그리고 여력이 되면 [창랑 대나무숲 1] 수풀을 [뒤져] [사슴녹용]을 구해다 주면 몸에 이로운 영약([음양속고구환단])을 빚어 드리리다."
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
          "어서 오시오. 요즘 기혈을 보하는 영약을 달이고 있는데, 북쪽 [창랑 대나무숲 1]에 [사슴녹용]이 자란다는 소식을 들었소.",
          "그곳을 [뒤져] [사슴녹용]을 구해다 주시면 전설의 내공약 [음양속고구환단]과 비급을 사례로 드리리다."
        ],
        setFlags: ["q_elixir_s1"],
        startQuest: "baekdam_elixir"
      },
      {
        lines: [
          "아직 [사슴녹용]이 없으시군. 북쪽 [창랑 대나무숲 1]을 [뒤져] 보시게."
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
          "더 큰 시련을 원한다면 [천겁대 2] 동쪽 [만마혈전터]나 [당가 별채]의 기연도 살펴보시게."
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
          "쉬잇… 귀한 정보 하나 드리지. [백년 폐사찰 3] 불상 뒤 장군묘에 [장군명패]가, 화산파 [검총 석실 3] 지하왕릉에 [왕릉옥쇄]가 묻혀 있소.",
          "각 지역을 [뒤져] 유물을 찾아 내게 전해 주시면 거금과 비급으로 확실히 보답하겠소!"
        ],
        setFlags: ["q_tomb_s1"],
        startQuest: "royal_tomb"
      },
      {
        lines: [
          "유물 회수 현황: [장군명패]와 [왕릉옥쇄]를 모두 전하면 비전 [달마삼검비급]과 [청홍갑]까지 얹어 드리리다.",
          "(장군명패: 백년 폐사찰 3 '뒤져' / 왕릉옥쇄: 검총 석실 3 '뒤져')"
        ]
      }
    ],
    deliver: [
      {
        item: "적송오지",
        onceFlag: "q_letter_decoded",
        consume: true,
        lines: [
          "흐음… 이건 옛 장군이 남긴 밀서구려! [백년 폐사찰 3] 불상 아래 석함을 [뒤져] 보라는 뜻이 담겨 있소.",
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
          "세상에… 화산 [검총 석실 3] 지하왕릉의 [왕릉옥쇄]를 진짜로 꺼내 오시다니! 대단한 실력이오."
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
          "잘 오셨소! [흑풍채 산채 1]의 양철심 일당이 우리 표국 행낭을 털어 갔소.",
          "산채에서 적을 처치해 [산채지령]을 빼앗고, 숨겨 둔 [금화주머니]를 [뒤져] 되찾아 주시면 표국보험과 비급으로 후히 갚겠소!"
        ],
        setFlags: ["q_bandit_s1"],
        startQuest: "bandit_fort"
      },
      {
        lines: [
          "아직 [흑풍채 산채 1]의 일이 남았소. 그곳에서 적을 쓰러뜨리면 [산채지령]을, 주변을 [뒤져] [금화주머니]를 얻을 수 있을 거요."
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
            "✦ [흑풍채 산채 1] 토벌이 완벽히 끝났소! 추가 표국보험 +1회와 [천마장풍비급], [백초환] 2개를 드리겠소!"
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
            "✦ [흑풍채 산채 1] 토벌이 완벽히 끝났소! 추가 표국보험 +1회와 [천마장풍비급], [백초환] 2개를 드리겠소!"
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
          "상단 [자동무공]을 설정해 두면 실시간 교전이 한결 수월해질 것이다. '지도' 명령으로 45곳 전체를 살펴보거라."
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
          "[천년독초]는 잘 받았네. 이제 [촉중 독무림 3]의 '촉중 독사수'를 총 2마리 이상 제압한 뒤 다시 말을 걸어 주게!"
        ]
      },
      {
        when: { notFlag: "q_sichuan_s1" },
        lines: [
          "사천 촉중에 잘 왔네. 최근 독안개가 심해져 해독약이 모자란다네.",
          "동쪽 독무림 3 너머 북쪽 [비취 약초답 2]을 [뒤져] [천년독초]를 구해다 주고, 촉중 독사수 2마리를 정리해 주면 당문의 비전 [만천화우비급]을 내어 주겠네.",
          "이 [당가해독부]를 품고 다니시게나!"
        ],
        setFlags: ["q_sichuan_s1"],
        startQuest: "sichuan_secret",
        rewardOnceFlag: "rw_tang_charm",
        reward: { items: [{ name: "당가해독부", qty: 1 }] }
      },
      {
        lines: [
          "아직 [천년독초]를 가져오지 않으셨군. 동쪽 독무림 3을 거쳐 북쪽 [비취 약초답 2]을 [뒤져] 보시게."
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
  },

  // ---------- v8.5 신규 NPC 5명 ----------
  old_ferryman: {
    id: "old_ferryman",
    name: "노사공",
    aliases: ["사공", "뱃사공", "나루사공"],
    roomId: "jh_ferry",
    role: "황하 나루 뱃사공",
    desc: "황하 강변에서 수십 년째 나룻배를 저어 온 노인. 오래전 기연으로 약재를 찾는 중이다.",
    talkBranches: [
      {
        when: { flag: "q_ferry_done" },
        lines: [
          "자네가 구해 온 [오소리담] 덕분에 지병이 씻은 듯 나았네! 황하를 건널 일이 있으면 언제든 들르게."
        ]
      },
      {
        when: { hasItem: "오소리담" },
        lines: [
          "오오, 그 귀한 [오소리담]을 진짜로 구해 오셨구먼! [전달 노사공 오소리담]으로 건네 주시게!"
        ]
      },
      {
        when: { flag: "q_ferry_s1" },
        lines: [
          "화산으로 가기 전 [촉중 입구 1] 바위 틈의 오소리굴을 [뒤져] 보면 [오소리담]을 찾을 수 있을 걸세."
        ]
      },
      {
        lines: [
          "어이쿠, 젊은 협객! 요즘 뱃머리에 앉아 노를 저을 때마다 무릎이 시려 죽겠네.",
          "서남쪽 [촉중 입구 1] 근처 오소리굴을 [뒤져] [오소리담] 하나만 구해다 주게. 묵혀 둔 내공 비급과 노리개로 꼭 보답하겠네!"
        ],
        setFlags: ["q_ferry_s1"],
        startQuest: "ferry_badger"
      }
    ],
    deliver: [
      {
        item: "오소리담",
        onceFlag: "q_ferry_done",
        consume: true,
        lines: [
          "크으, 약내가 코끝을 찌르는구먼! 덕분에 올겨울도 거뜬히 나겠네.",
          "자, 이건 옛 도사가 뱃삯 대신 주고 간 [운기조식비급]과 [호박노리개]라네. 부디 요긴히 쓰시게!"
        ],
        setFlags: ["q_ferry_s1", "q_ferry_done"],
        completeQuest: "ferry_badger",
        reward: {
          exp: 320,
          silver: 260,
          items: [
            { name: "운기조식비급", qty: 1 },
            { name: "호박노리개", qty: 1 },
            { name: "청심단", qty: 2 }
          ]
        }
      }
    ]
  },

  hs_leader: {
    id: "hs_leader",
    name: "장문인",
    aliases: ["화산장문인", "악불군", "사조", "장문"],
    roomId: "hs_hall",
    role: "화산파 장문인",
    desc: "매화검의 정통을 잇는 화산파의 수장. 정파의 기개를 시험할 후진을 기다리고 있다.",
    talkBranches: [
      {
        when: { flag: "q_hs_done" },
        lines: [
          "훌륭하오! 자네의 검에 이미 화산의 매화 향이 깃들었구려. 부디 천하를 어지럽히는 마교의 무리를 경계하시게."
        ]
      },
      {
        when: { flag: "q_hs_rubbing_done", minKills: { swordman: 2 }, notFlag: "q_hs_done" },
        lines: [
          "매화검비의 뜻을 깨치고 검총 수호령까지 제압하다니, 가히 화산의 기둥이라 부를 만하오!",
          "정파의 상징 [화산명검]과 영약 [음양속고구환단]을 자네에게 수여하겠소!"
        ],
        setFlags: ["q_hs_done"],
        completeQuest: "huashan_plum_trial",
        reward: {
          exp: 680,
          silver: 450,
          items: [
            { name: "화산명검", qty: 1 },
            { name: "음양속고구환단", qty: 1 }
          ]
        }
      },
      {
        when: { flag: "q_hs_rubbing_done" },
        lines: [
          "[매화검비탁본]은 잘 살펴보았소. 이제 [검총 석실 3]에서 '검총 수호령'을 총 2마리 이상 이겨 내고 돌아오면 [화산명검]을 내리겠소."
        ]
      },
      {
        when: { hasItem: "매화검비탁본" },
        lines: [
          "오오, 옥녀봉 2의 [매화검비탁본]을 찾아오셨구려! [전달 장문인 매화검비탁본]으로 건네 주시게."
        ]
      },
      {
        when: { notFlag: "q_hs_s1" },
        lines: [
          "화산 장문전에 오른 것을 환영하오. 정파의 비전 매화검결을 익히고 싶다면 두 가지 시험을 통과해 보시게.",
          "먼저 아래쪽 [옥녀봉 2]을 [뒤져] [매화검비탁본]을 찾아오고, [검총 석실 3]의 '검총 수호령' 2마리를 제압해 오면 [화산매화검비급]과 [화산명검]을 내리겠소."
        ],
        setFlags: ["q_hs_s1"],
        startQuest: "huashan_plum_trial"
      },
      {
        lines: [
          "시험이 아직 남았소. [옥녀봉 2]을 [뒤져] [매화검비탁본]을 구하고, '검총 수호령'을 2마리 이상 쓰러뜨려 보시게."
        ]
      }
    ],
    deliver: [
      {
        item: "매화검비탁본",
        onceFlag: "q_hs_rubbing_done",
        consume: true,
        lines: [
          "흐음… 잃어버린 옛 초식의 구결이 여기 고스란히 담겨 있었군!",
          "우선 보답으로 [화산매화검비급]과 [청심단] 3개를 내어 주겠소."
        ],
        setFlags: ["q_hs_s1", "q_hs_rubbing_done"],
        startQuest: "huashan_plum_trial",
        reward: {
          exp: 520,
          silver: 360,
          items: [
            { name: "화산매화검비급", qty: 1 },
            { name: "청심단", qty: 3 }
          ]
        },
        afterCheck: {
          minKills: { swordman: 2 },
          onceFlag: "q_hs_done",
          completeQuest: "huashan_plum_trial",
          lines: [
            "✦ 이미 검총 수호령도 2마리 이상 꺾어 두셨구려! 정파의 명병 [화산명검]과 [음양속고구환단]까지 즉시 하사하겠소!"
          ],
          reward: {
            exp: 680,
            silver: 450,
            items: [
              { name: "화산명검", qty: 1 },
              { name: "음양속고구환단", qty: 1 }
            ]
          }
        }
      }
    ]
  },

  evil_envoy: {
    id: "evil_envoy",
    name: "혈마사자",
    aliases: ["사자", "혈마", "무극사자"],
    roomId: "ab_altar",
    role: "무극단 제단 집행자",
    desc: "핏빛 도포를 휘날리며 제단을 지키는 사파 고수. 오직 압도적 실력만을 인정한다.",
    talkBranches: [
      {
        when: { flag: "q_evil_done" },
        lines: [
          "크하하! 자네의 살기가 제단을 집어삼키는구나! [혈마도]를 들고 북쪽 [천겁대 2]와 [만마혈전터]를 휩쓸어 보게!"
        ]
      },
      {
        when: { flag: "q_evil_note_done", minKills: { shade: 3, blood_monk: 2 }, notFlag: "q_evil_done" },
        lines: [
          "심연 잔영과 혈마승까지 모조리 베어 넘겼군! 자네라면 이 보도를 다룰 자격이 충분하다.",
          "사파의 명병 [혈마도]와 [음양속고구환단]을 받아라!"
        ],
        setFlags: ["q_evil_done"],
        completeQuest: "evil_blood_trial",
        reward: {
          exp: 900,
          silver: 600,
          items: [
            { name: "혈마도", qty: 1 },
            { name: "음양속고구환단", qty: 1 }
          ]
        }
      },
      {
        when: { flag: "q_evil_note_done" },
        lines: [
          "[혈마묵지]는 잘 확인했다. 이제 '심연 잔영' 3마리와 '혈마승' 2마리를 쓰러뜨려 힘으로 증명하라!"
        ]
      },
      {
        when: { hasItem: "혈마묵지" },
        lines: [
          "그 검은 서찰은 [혈마묵지]가 아닌가! 당장 [전달 혈마사자 혈마묵지]로 넘겨라."
        ]
      },
      {
        when: { notFlag: "q_evil_s1" },
        lines: [
          "무극단의 혈마 시험에 응할 텐가? [종남 절벽 1] 바위 틈을 [뒤져] [혈마묵지]를 가져오고, '심연 잔영' 3마리와 '혈마승' 2마리를 처치하라.",
          "완수하면 [혈천공비급]과 살기의 보도 [혈마도]를 내어 주지."
        ],
        setFlags: ["q_evil_s1"],
        startQuest: "evil_blood_trial"
      },
      {
        lines: [
          "아직 시험이 끝나지 않았다. [종남 절벽 1]에서 [혈마묵지]를 찾아 내게 전하고, 심연의 강적을 쓸어버려라!"
        ]
      }
    ],
    deliver: [
      {
        item: "혈마묵지",
        onceFlag: "q_evil_note_done",
        consume: true,
        lines: [
          "오오… 옛 교주의 혈마 비기가 이 묵지에 적혀 있었군!",
          "먼저 [혈천공비급]과 [백초환] 2개를 던져 주마."
        ],
        setFlags: ["q_evil_s1", "q_evil_note_done"],
        startQuest: "evil_blood_trial",
        reward: {
          exp: 720,
          silver: 480,
          items: [
            { name: "혈천공비급", qty: 1 },
            { name: "백초환", qty: 2 }
          ]
        },
        afterCheck: {
          minKills: { shade: 3, blood_monk: 2 },
          onceFlag: "q_evil_done",
          completeQuest: "evil_blood_trial",
          lines: [
            "✦ 이미 심연 잔영 3마리와 혈마승 2마리까지 베어 넘겼군! 지금 바로 [혈마도]와 [음양속고구환단]을 넘겨주지!"
          ],
          reward: {
            exp: 900,
            silver: 600,
            items: [
              { name: "혈마도", qty: 1 },
              { name: "음양속고구환단", qty: 1 }
            ]
          }
        }
      }
    ]
  },

  ice_hermit: {
    id: "ice_hermit",
    name: "빙굴은자",
    aliases: ["은자", "백발은자", "고수"],
    roomId: "ab_ice",
    role: "만년 빙굴 은둔 고수",
    desc: "얼음 기둥 옆에서 수십 년째 태극 음양 진기를 수련해 온 신비로운 노인.",
    talkBranches: [
      {
        when: { flag: "q_ice_done" },
        lines: [
          "음양의 조화가 곧 무극이니라. [태극무극진기]로 천겁의 혼란을 잠재우거라."
        ]
      },
      {
        when: { notFlag: "q_ice_s1" },
        lines: [
          "이 빙굴의 냉기 속까지 찾아온 인연이 예사롭지 않군.",
          "이곳 [만년 빙굴 3]의 [만년빙정]과, 사천 [촉중 독무림 3]의 [양기화초]를 각각 [뒤져] 내게 전하면 음양 합일의 비전 [태극무극진기비급(20체)]과 [태극옥패]를 주마."
        ],
        setFlags: ["q_ice_s1"],
        startQuest: "ice_hermit"
      },
      {
        lines: [
          "음양 두 기운을 모아야 하느니라. [만년 빙굴 3]에서 [만년빙정], [촉중 독무림 3]에서 [양기화초]를 [뒤져] 전하거라."
        ]
      }
    ],
    deliver: [
      {
        item: "만년빙정",
        onceFlag: "q_ice_gem_done",
        consume: true,
        lines: [
          "차갑고 맑은 극음의 기운이 그대로 살아 있구나! 우선 [백초환] 2개를 받아 두거라."
        ],
        setFlags: ["q_ice_s1", "q_ice_gem_done"],
        startQuest: "ice_hermit",
        reward: {
          exp: 520,
          silver: 360,
          items: [{ name: "백초환", qty: 2 }]
        },
        comboComplete: {
          needFlags: ["q_ice_gem_done", "q_ice_herb_done"],
          onceFlag: "q_ice_done",
          completeQuest: "ice_hermit",
          lines: [
            "✦ 극음의 만년빙정과 극양의 양기화초가 드디어 한자리에 모였구나! 태극의 비전 [태극무극진기비급(20체)]과 [태극옥패]를 전수하노라!"
          ],
          reward: {
            exp: 1200,
            silver: 800,
            items: [
              { name: "태극무극진기비급", qty: 1 },
              { name: "태극옥패", qty: 1 },
              { name: "음양속고구환단", qty: 1 }
            ]
          }
        }
      },
      {
        item: "양기화초",
        onceFlag: "q_ice_herb_done",
        consume: true,
        lines: [
          "화염처럼 타오르는 극양의 약초구먼! 중간 사례로 [청심단] 3개와 수련치를 주마."
        ],
        setFlags: ["q_ice_s1", "q_ice_herb_done"],
        startQuest: "ice_hermit",
        reward: {
          exp: 520,
          silver: 360,
          items: [{ name: "청심단", qty: 3 }]
        },
        comboComplete: {
          needFlags: ["q_ice_gem_done", "q_ice_herb_done"],
          onceFlag: "q_ice_done",
          completeQuest: "ice_hermit",
          lines: [
            "✦ 극음의 만년빙정과 극양의 양기화초가 드디어 한자리에 모였구나! 태극의 비전 [태극무극진기비급(20체)]과 [태극옥패]를 전수하노라!"
          ],
          reward: {
            exp: 1200,
            silver: 800,
            items: [
              { name: "태극무극진기비급", qty: 1 },
              { name: "태극옥패", qty: 1 },
              { name: "음양속고구환단", qty: 1 }
            ]
          }
        }
      }
    ]
  },

  alliance_envoy: {
    id: "alliance_envoy",
    name: "무림맹특사",
    aliases: ["특사", "무림맹", "맹주", "백무흔"],
    roomId: "ly_dojo",
    role: "무림맹 대토벌 특사",
    desc: "천겁대와 만마혈전터의 마교 대군 토벌령을 들고 청풍 무관에 파견된 특사.",
    talkBranches: [
      {
        when: { flag: "q_horde_done" },
        lines: [
          "천하의 대협이 바로 자네구려! 무림맹은 자네의 공적을 영원히 기릴 것이오!"
        ]
      },
      {
        when: { minKills: { boss: 1, shade: 5, blood_monk: 5 }, notFlag: "q_horde_done" },
        lines: [
          "놀랍소! [천겁 마존]을 꺾고 심연의 대군까지 쓸어버리시다니… 전설이 따로 없소!",
          "무림맹 최고 보물인 [독고구검비급(20체)], [강룡십팔장비급(20체)], [현천보갑]을 모두 바치겠소!"
        ],
        setFlags: ["q_horde_s1", "q_horde_done"],
        completeQuest: "horde_conquest",
        reward: {
          exp: 2500,
          silver: 2000,
          items: [
            { name: "독고구검비급", qty: 1 },
            { name: "강룡십팔장비급", qty: 1 },
            { name: "현천보갑", qty: 1 },
            { name: "음양속고구환단", qty: 2 }
          ]
        }
      },
      {
        when: { notFlag: "q_horde_s1" },
        lines: [
          "대협, 무림맹의 긴급 대토벌령이오! 명경심연 [천겁대 2]의 '천겁 마존'(1회)과 [만마혈전터]의 '심연 잔영'(5회)·'혈마승'(5회)을 토벌해 주시오.",
          "완수하면 강호 최강의 비급 [독고구검비급]·[강룡십팔장비급]과 [현천보갑]을 모두 하사하겠소!"
        ],
        setFlags: ["q_horde_s1"],
        startQuest: "horde_conquest"
      },
      {
        lines: [
          "토벌 목표: 천겁 마존 1회, 심연 잔영 5회, 혈마승 5회 처치 후 다시 말을 걸어 주시오. ('임무'에서 현황 확인)"
        ]
      }
    ],
    deliver: []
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
      "먼지를 털어내자 [장군명패]와 은량 80냥이 나왔습니다. ([낙양 저잣거리 1] '정보꾼'에게 전달)"
    ],
    setFlags: ["found_plate"],
    reward: { items: [{ name: "장군명패", qty: 1 }], silver: 80, exp: 90 }
  },
  hs_tomb: {
    id: "srch_tomb_seal",
    label: "지하왕릉 석관 뒤",
    lines: [
      "검총 석실 3 안쪽, 봉인된 지하왕릉의 석관 뒤편을 훑자 차가운 옥기와 함께 비밀 칸이 열렸습니다!",
      "고대 유물 [왕릉옥쇄]와 명병 [청동검]을 손에 넣었습니다! ([낙양 저잣거리 1] '정보꾼'에게 전달)"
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
  },
  sc_entry: {
    id: "srch_sc_badger",
    label: "바위 아래 오소리굴",
    lines: [
      "습한 안개 속 바위 틈 오소리굴을 살피자 귀한 약재 [오소리담]을 얻었습니다!",
      "(팁: [황하 나루]의 '노사공'에게 전달해 보세요.)"
    ],
    setFlags: ["found_badger"],
    reward: { items: [{ name: "오소리담", qty: 1 }], exp: 90 }
  },
  hs_peak: {
    id: "srch_hs_rubbing",
    label: "옥녀봉 2 낡은 검비",
    lines: [
      "바람 깎인 옥녀봉 2 검비 아래 이끼를 걷어내자 옛 매화검결이 새겨진 [매화검비탁본]을 떠올렸습니다!",
      "(팁: [화산 장문전]의 '장문인'에게 전달해 보세요.)"
    ],
    setFlags: ["found_rubbing"],
    reward: { items: [{ name: "매화검비탁본", qty: 1 }], exp: 160 }
  },
  ab_cliff: {
    id: "srch_ab_note",
    label: "절벽 끝 바위 균열",
    lines: [
      "구름 아래 천길 절벽 바위 틈에서 붉은 인장이 찍힌 [혈마묵지]를 발견했습니다!",
      "(팁: [무극단 제단 2]의 '혈마사자'에게 전달해 보세요.)"
    ],
    setFlags: ["found_bloodnote"],
    reward: { items: [{ name: "혈마묵지", qty: 1 }], exp: 200 }
  },
  ab_ice: {
    id: "srch_ab_icegem",
    label: "빙굴 중앙 얼음 기둥",
    lines: [
      "시린 한기를 내뿜는 얼음 기둥 밑동에서 맑은 [만년빙정]을 떼어 냈습니다!",
      "(팁: [만년 빙굴 3]의 '빙굴은자'에게 전달해 보세요.)"
    ],
    setFlags: ["found_icegem"],
    reward: { items: [{ name: "만년빙정", qty: 1 }], exp: 240 }
  },
  sc_woods: {
    id: "srch_sc_yangherb",
    label: "보랏빛 기목 뿌리",
    lines: [
      "독안개 사이로 유독 붉게 빛나는 [양기화초]를 찾아 조심스레 뽑았습니다!",
      "(팁: [만년 빙굴 3]의 '빙굴은자'에게 전달하면 만년빙정과 함께 태극 비전을 얻을 수 있습니다.)"
    ],
    setFlags: ["found_yangherb"],
    reward: { items: [{ name: "양기화초", qty: 1 }], exp: 200 }
  },
  ab_horde: {
    id: "srch_ab_banner",
    label: "무너진 마교 군기 아래",
    lines: [
      "치열한 혈전이 벌어진 군기 밑을 헤치자 마교 장수들이 비축해 둔 보물 궤짝이 열렸습니다!",
      "영약 [음양속고구환단]과 [백초환] 2개, 은량 500냥을 챙겼습니다!"
    ],
    setFlags: ["found_horde_chest"],
    reward: {
      exp: 500,
      silver: 500,
      items: [
        { name: "음양속고구환단", qty: 1 },
        { name: "백초환", qty: 2 }
      ]
    }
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
      "📜 [기연 단서] 검총 석실 3 안쪽은 옛 제왕의 지하왕릉과 이어져 있습니다. 석관 근처를 [뒤져] 보물을 찾아보세요."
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
  },
  jh_ferry: {
    onceFlag: "ev_enter_ferry",
    lines: [
      "📜 [기연 단서] 황하 나루의 [노사공]이 뱃머리에 기대어 무릎을 주무르고 있습니다. 말을 걸어 보세요."
    ]
  },
  hs_peak: {
    onceFlag: "ev_enter_hs_peak",
    lines: [
      "📜 [기연 단서] 이끼 낀 옛 검비에 매화 문양이 흐릿하게 남아 있습니다. 교전 후 [뒤져] 보세요."
    ]
  },
  ab_cliff: {
    onceFlag: "ev_enter_ab_cliff",
    lines: [
      "📜 [기연 단서] 바람이 거센 절벽 틈새에 무극단과 관련 있어 보이는 흔적이 보입니다. [뒤져] 보세요."
    ]
  },
  ab_ice: {
    onceFlag: "ev_enter_ab_ice",
    lines: [
      "📜 [기연 단서] 서늘한 빙굴 안쪽에 백발의 [빙굴은자]가 좌선 중이고, 얼음 기둥에 푸른 빛이 감돕니다."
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

// ---------- 5. 핵심 기연 퀘스트 10편 목록 & 단계 힌트 ----------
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
      return "[창랑 대나무숲 1]에서 [뒤져] 사슴녹용을 찾으세요.";
    }
  },
  royal_tomb: {
    id: "royal_tomb",
    title: "정보수집소와 지하왕릉",
    category: "탐험 기연",
    recommendedRealm: "일류~화경",
    startHint: "[낙양 저잣거리 1]의 '정보꾼'과 대화하세요.",
    doneFlag: "q_tomb_done",
    rewardSummary: "청홍갑, 달마삼검비급, 음양속고구환단, 백초환, 수련 +1320, 은량 +1060냥",
    stepHint: function (flags, inv) {
      if (flags.q_tomb_done) return "완료";
      const todo = [];
      if (!flags.q_tomb_plate_done) {
        todo.push((inv["장군명패"] || 0) > 0 ? "장군명패 전달 가능(정보꾼)" : "[백년 폐사찰 3] '뒤져' → 장군명패");
      }
      if (!flags.q_tomb_seal_done) {
        todo.push((inv["왕릉옥쇄"] || 0) > 0 ? "왕릉옥쇄 전달 가능(정보꾼)" : "[검총 석실 3] '뒤져' → 왕릉옥쇄");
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
        todo.push((inv["산채지령"] || 0) > 0 ? "산채지령 전달 가능(표두)" : "[흑풍채 산채 1] 적 토벌 → 산채지령");
      }
      if (!flags.q_bandit_pouch_done) {
        todo.push((inv["금화주머니"] || 0) > 0 ? "금화주머니 전달 가능(표두)" : "[흑풍채 산채 1] '뒤져' → 금화주머니");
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
        todo.push((inv["천년독초"] || 0) > 0 ? "천년독초 전달 가능(당가장로)" : "[비취 약초답 2] '뒤져' → 천년독초");
      }
      if (vKills < 2) {
        todo.push(`촉중 독사수 토벌 (${vKills}/2)`);
      } else if (flags.q_sichuan_herb_done) {
        todo.push("[당가 별채] '당가장로'와 대화해 최종 보상 수령!");
      }
      return todo.join(" / ");
    }
  },

  ferry_badger: {
    id: "ferry_badger",
    title: "황하 나루의 오소리 기연",
    category: "인연 기연",
    recommendedRealm: "이류~일류",
    startHint: "[황하 나루]의 '노사공'과 대화하세요.",
    doneFlag: "q_ferry_done",
    rewardSummary: "운기조식비급, 호박노리개, 청심단 ×2, 수련 +320, 은량 +260냥",
    stepHint: function (flags, inv) {
      if (flags.q_ferry_done) return "완료";
      if ((inv["오소리담"] || 0) > 0) return "[황하 나루] '노사공'에게 [전달 노사공 오소리담]";
      return "[촉중 입구 1]에서 [뒤져] 오소리담을 찾으세요.";
    }
  },
  huashan_plum_trial: {
    id: "huashan_plum_trial",
    title: "화산 매화검결",
    category: "정파 기연",
    recommendedRealm: "화경",
    startHint: "[화산 장문전]의 '장문인'과 대화하세요.",
    doneFlag: "q_hs_done",
    rewardSummary: "화산매화검비급, 화산명검, 음양속고구환단, 청심단 ×3, 수련 +1200",
    stepHint: function (flags, inv, kills) {
      if (flags.q_hs_done) return "완료";
      const sKills = kills?.swordman || 0;
      const todo = [];
      if (!flags.q_hs_rubbing_done) {
        todo.push((inv["매화검비탁본"] || 0) > 0 ? "매화검비탁본 전달 가능(장문인)" : "[옥녀봉 2] '뒤져' → 매화검비탁본");
      }
      if (sKills < 2) {
        todo.push(`검총 수호령 토벌 (${sKills}/2)`);
      } else if (flags.q_hs_rubbing_done) {
        todo.push("[화산 장문전] '장문인'과 대화해 [화산명검] 수령!");
      }
      return todo.join(" / ");
    }
  },
  evil_blood_trial: {
    id: "evil_blood_trial",
    title: "무극단 혈마의 시험",
    category: "사파 기연",
    recommendedRealm: "현경~생사경",
    startHint: "[무극단 제단 2]의 '혈마사자'와 대화하세요.",
    doneFlag: "q_evil_done",
    rewardSummary: "혈천공비급, 혈마도, 음양속고구환단, 백초환 ×2, 수련 +1620",
    stepHint: function (flags, inv, kills) {
      if (flags.q_evil_done) return "완료";
      const sh = kills?.shade || 0;
      const bm = kills?.blood_monk || 0;
      const todo = [];
      if (!flags.q_evil_note_done) {
        todo.push((inv["혈마묵지"] || 0) > 0 ? "혈마묵지 전달 가능(혈마사자)" : "[종남 절벽 1] '뒤져' → 혈마묵지");
      }
      if (sh < 3 || bm < 2) {
        todo.push(`심연 잔영(${sh}/3) · 혈마승(${bm}/2)`);
      } else if (flags.q_evil_note_done) {
        todo.push("[무극단 제단 2] '혈마사자'와 대화해 [혈마도] 수령!");
      }
      return todo.join(" / ");
    }
  },
  ice_hermit: {
    id: "ice_hermit",
    title: "만년 빙굴의 숨은 고수",
    category: "극의 기연",
    recommendedRealm: "현경~생사경",
    startHint: "[만년 빙굴 3]의 '빙굴은자'와 대화하세요.",
    doneFlag: "q_ice_done",
    rewardSummary: "태극무극진기비급(20체), 태극옥패, 음양속고구환단, 백초환 ×2, 수련 +2240",
    stepHint: function (flags, inv) {
      if (flags.q_ice_done) return "완료";
      const todo = [];
      if (!flags.q_ice_gem_done) {
        todo.push((inv["만년빙정"] || 0) > 0 ? "만년빙정 전달 가능(빙굴은자)" : "[만년 빙굴 3] '뒤져' → 만년빙정");
      }
      if (!flags.q_ice_herb_done) {
        todo.push((inv["양기화초"] || 0) > 0 ? "양기화초 전달 가능(빙굴은자)" : "[촉중 독무림 3] '뒤져' → 양기화초");
      }
      return todo.join(" / ");
    }
  },
  horde_conquest: {
    id: "horde_conquest",
    title: "만마혈전터 대토벌",
    category: "최종 기연",
    recommendedRealm: "자연경",
    startHint: "[청풍 무관]의 '무림맹특사'와 대화하세요.",
    doneFlag: "q_horde_done",
    rewardSummary: "독고구검비급(20체), 강룡십팔장비급(20체), 현천보갑, 음양속고구환단 ×2, 수련 +2500",
    stepHint: function (flags, inv, kills) {
      if (flags.q_horde_done) return "완료";
      const b = kills?.boss || 0;
      const sh = kills?.shade || 0;
      const bm = kills?.blood_monk || 0;
      if (b >= 1 && sh >= 5 && bm >= 5) {
        return "[청풍 무관] '무림맹특사'와 대화해 최종 보상 수령!";
      }
      return `천겁 마존(${b}/1) · 심연 잔영(${sh}/5) · 혈마승(${bm}/5)`;
    }
  }
};
// =====================================================================
// v9.4 대규모 기연·임무 확장 (+20편, 총 30편)
// 기존 10편 및 세이브 데이터와 100% 호환되며, 지하 무덤·소림사·북해빙궁·수련비경 전역 연동
// =====================================================================

// 1. 신규 NPC 3명 (안전 거점 배치)
Object.assign(MURIM.NPCS, {
  taoist_cheongun: {
    id: "taoist_cheongun",
    name: "청운도사",
    aliases: ["청운", "도사", "퇴마사"],
    roomId: "sl_gate",
    role: "퇴마·정화 도사",
    desc: "부적과 목검을 지닌 도사. 소림사 타락승 정화와 지하 무덤 강시 토벌을 의뢰한다.",
    talkBranches: [
      // 지하 무덤 5층 완료
      {
        when: { flag: "q_tomb_f5_s1", notFlag: "q_tomb_f5_done", minKills: { jiangshi_heaven: 5, jiangshi_king: 1 } },
        lines: [
          "천강시와 고대 강시왕까지 모두 성불시키다니… 실로 천하제일의 퇴마 대협이오!",
          "황릉에서 거둔 신병 [천겁신검]과 영약 [음양속고구환단] 2알을 바치겠소!"
        ],
        setFlags: ["q_tomb_f5_done"],
        completeQuest: "tomb_f5_king",
        reward: { exp: 5000000, silver: 150000, items: [{ name: "천겁신검", qty: 1 }, { name: "음양속고구환단", qty: 2 }] }
      },
      // 지하 무덤 4층 완료
      {
        when: { flag: "q_tomb_f4_s1", notFlag: "q_tomb_f4_done", minKills: { jiangshi_blood: 6, jiangshi_gold: 4 } },
        lines: [
          "혈강시와 금강시 무리를 제압하셨군! 이제 최심부 5층의 [천강시] 5체와 [고대 강시왕] 1체만 남았소."
        ],
        setFlags: ["q_tomb_f4_done", "q_tomb_f5_s1"],
        completeQuest: "tomb_f4_seal",
        startQuest: "tomb_f5_king",
        reward: { exp: 1200000, silver: 45000, items: [{ name: "능파미보비급", qty: 1 }, { name: "음양속고구환단", qty: 1 }] }
      },
      // 지하 무덤 3층 완료
      {
        when: { flag: "q_tomb_f3_s1", notFlag: "q_tomb_f3_done", minKills: { jiangshi_iron: 6, jiangshi_silver: 4 } },
        lines: [
          "철강시와 은강시를 뚫어내셨구려! 다음은 지하 무덤 4층의 [혈강시] 6체와 [금강시] 4체를 정화해 주시오."
        ],
        setFlags: ["q_tomb_f3_done", "q_tomb_f4_s1"],
        completeQuest: "tomb_f3_iron",
        startQuest: "tomb_f4_seal",
        reward: { exp: 350000, silver: 18000, items: [{ name: "태극무극진기비급", qty: 1 }, { name: "백초환", qty: 3 }] }
      },
      // 지하 무덤 2층 완료
      {
        when: { flag: "q_tomb_f2_s1", notFlag: "q_tomb_f2_done", minKills: { jiangshi_human: 5, jiangshi_bronze: 5 } },
        lines: [
          "시독의 회랑을 깨끗이 정리하셨소! 이제 지하 무덤 3층의 [철강시] 6체, [은강시] 4체를 부탁하오."
        ],
        setFlags: ["q_tomb_f2_done", "q_tomb_f3_s1"],
        completeQuest: "tomb_f2_corridor",
        startQuest: "tomb_f3_iron",
        reward: { exp: 80000, silver: 6500, items: [{ name: "달마삼검비급", qty: 1 }, { name: "백초환", qty: 2 }] }
      },
      // 지하 무덤 1층 완료
      {
        when: { flag: "q_tomb_f1_s1", notFlag: "q_tomb_f1_done", minKills: { jiangshi_white: 5 } },
        lines: [
          "백강시 무리를 잘 막아 주셨소! 이 기세로 지하 무덤 2층의 [인강시] 5체와 [동강시] 5체도 정화해 주시게."
        ],
        setFlags: ["q_tomb_f1_done", "q_tomb_f2_s1"],
        completeQuest: "tomb_f1_awake",
        startQuest: "tomb_f2_corridor",
        reward: { exp: 18000, silver: 2500, items: [{ name: "답설무흔비급", qty: 1 }, { name: "백초환", qty: 2 }] }
      },
      // 소림 천불봉 완료
      {
        when: { flag: "q_sl_peak_s1", notFlag: "q_sl_peak_done", minKills: { shaolin_r7: 2 } },
        lines: [
          "소림 타락 수좌들까지 모두 제도하셨구려! 소림사의 명예가 회복되었소."
        ],
        setFlags: ["q_sl_peak_done"],
        completeQuest: "shaolin_peak_clean",
        reward: { exp: 420000, silver: 22000, items: [{ name: "청홍갑", qty: 1 }, { name: "음양속고구환단", qty: 2 }] }
      },
      // 소림 장경각 완료
      {
        when: { flag: "q_sl_lib_s1", notFlag: "q_sl_lib_done", minKills: { shaolin_r5: 4, shaolin_r6: 3 } },
        lines: [
          "장경각의 타락 계율승과 장로승을 물리쳐 주셨소! 이제 달마동·천불봉의 [소림 타락 수좌] 2명을 정화해 주시오."
        ],
        setFlags: ["q_sl_lib_done", "q_sl_peak_s1"],
        completeQuest: "shaolin_lib_guard",
        startQuest: "shaolin_peak_clean",
        reward: { exp: 160000, silver: 9500, items: [{ name: "달마삼검비급", qty: 1 }, { name: "백초환", qty: 3 }] }
      },
      // 소림 석계단 완료
      {
        when: { flag: "q_sl_step_s1", notFlag: "q_sl_step_done", minKills: { shaolin_r1: 4, shaolin_r3: 4 } },
        lines: [
          "석계단과 나한당의 기운이 한결 맑아졌소! 다음은 장경각의 [소림 타락 계율승] 4명과 [소림 타락 장로승] 3명을 정리해 주시게."
        ],
        setFlags: ["q_sl_step_done", "q_sl_lib_s1"],
        completeQuest: "shaolin_step_trial",
        startQuest: "shaolin_lib_guard",
        reward: { exp: 55000, silver: 4200, items: [{ name: "금강불괴비급", qty: 1 }, { name: "청심단", qty: 3 }] }
      },
      // 최초 의뢰 수주 (지하 무덤 1층 + 소림 석계단 동시 개방)
      {
        when: { notFlag: "q_tomb_f1_s1" },
        lines: [
          "큰일이오! 서쪽 [백년 폐사찰 3] 북쪽에서 [지하 무덤]이 열려 강시들이 쏟아지고, 이곳 소림사에도 타락승들이 들끓고 있소.",
          "먼저 [지하 무덤 1층]의 [백강시] 5체와 [숭산 석계단]의 [소림 타락 행자승] 4명·[소림 타락 무승] 4명을 정화해 주시오!"
        ],
        setFlags: ["q_tomb_f1_s1", "q_sl_step_s1"],
        startQuest: "tomb_f1_awake"
      },
      {
        lines: [
          "지하 무덤과 소림사 정화 임무가 진행 중이오. '임무' 창에서 남은 토벌 수를 확인한 뒤 다시 말을 걸어 주시게!"
        ]
      }
    ],
    deliver: []
  },

  north_scout: {
    id: "north_scout",
    name: "빙원척후",
    aliases: ["척후", "북해척후", "설원척후"],
    roomId: "ns_entry",
    role: "북해 빙원 척후대장",
    desc: "털가죽 망토를 두른 북해 빙원의 척후. 북해빙궁 최심부 공략 의뢰를 맡고 있다.",
    talkBranches: [
      {
        when: { flag: "q_ns_summit_s1", notFlag: "q_ns_summit_done", minKills: { ice_r7: 2, demon_r7: 2 } },
        lines: [
          "북해 극빙절정의 북해빙궁 대장로와 마교 혈마장로까지 모두 쓸어버리시다니! 천하무적이십니다!",
          "북해 최고의 보갑 [현천보갑]과 [음양속고구환단] 2알을 드리겠습니다!"
        ],
        setFlags: ["q_ns_summit_done"],
        completeQuest: "north_summit_clear",
        reward: { exp: 6500000, silver: 200000, items: [{ name: "현천보갑", qty: 1 }, { name: "음양속고구환단", qty: 2 }] }
      },
      {
        when: { flag: "q_ns_hall_s1", notFlag: "q_ns_hall_done", minKills: { ice_r5: 5, ice_r6: 3 } },
        lines: [
          "수정대전의 정예들을 돌파하셨군요! 이제 최북단 [북해 극빙절정]의 [북해빙궁 대장로] 2명과 [마교 혈마장로] 2명을 토벌해 주십시오."
        ],
        setFlags: ["q_ns_hall_done", "q_ns_summit_s1"],
        completeQuest: "north_hall_break",
        startQuest: "north_summit_clear",
        reward: { exp: 2200000, silver: 80000, items: [{ name: "능파미보비급", qty: 1 }, { name: "음양속고구환단", qty: 1 }] }
      },
      {
        when: { flag: "q_ns_plain_s1", notFlag: "q_ns_plain_done", minKills: { ice_r1: 5, ice_r3: 4 } },
        lines: [
          "만년 설원과 빙하 협곡을 뚫어내셨군요! 다음은 [빙궁 수정대전]의 [북해빙궁 호법] 5명과 [북해빙궁 장로] 3명을 격파해 주십시오."
        ],
        setFlags: ["q_ns_plain_done", "q_ns_hall_s1"],
        completeQuest: "north_plain_patrol",
        startQuest: "north_hall_break",
        reward: { exp: 950000, silver: 35000, items: [{ name: "음양속고구환단", qty: 1 }, { name: "백초환", qty: 3 }] }
      },
      {
        when: { notFlag: "q_ns_plain_s1" },
        lines: [
          "이곳 북해 빙원은 현경 이상 고수만 버틸 수 있는 극한의 땅입니다.",
          "먼저 [만년 설원]과 [빙하 협곡]의 [북해빙궁 외문무사] 5명·[북해빙궁 정예무사] 4명을 제압해 실력을 보여 주십시오!"
        ],
        setFlags: ["q_ns_plain_s1"],
        startQuest: "north_plain_patrol"
      },
      {
        lines: [
          "북해빙궁 공략 임무가 진행 중입니다. 목표를 채운 뒤 다시 보고해 주십시오!"
        ]
      }
    ],
    deliver: []
  },

  dungeon_instructor: {
    id: "dungeon_instructor",
    name: "수련교관",
    aliases: ["교관", "비경교관", "무관교관"],
    roomId: "ly_dojo",
    role: "수련비경 총교관",
    desc: "동쪽 수련비경 1~5층의 시험을 주관하는 엄격한 무관 교관.",
    talkBranches: [
      {
        when: { flag: "q_dg_top_s1", notFlag: "q_dg_top_done", minKills: { demon_r6: 5, demon_r7: 3 } },
        lines: [
          "수련비경 5층의 마교 혈마호법과 혈마장로까지 정복했구나! 이제 강호에 너를 막을 자는 없다!"
        ],
        setFlags: ["q_dg_top_done"],
        completeQuest: "dungeon_top_master",
        reward: { exp: 5000000, silver: 120000, items: [{ name: "음양속고구환단", qty: 3 }] }
      },
      {
        when: { flag: "q_dg_mid_s1", notFlag: "q_dg_mid_done", minKills: { bandit_r5: 3, sichuan_r6: 3 } },
        lines: [
          "수련비경 2~3층 시험을 훌륭히 통과했다! 최종 시험으로 [수련비경 5층]의 [마교 혈마호법] 5명, [마교 혈마장로] 3명을 격파해 오너라!"
        ],
        setFlags: ["q_dg_mid_done", "q_dg_top_s1"],
        completeQuest: "dungeon_mid_trial",
        startQuest: "dungeon_top_master",
        reward: { exp: 65000, silver: 12000, items: [{ name: "백초환", qty: 3 }, { name: "강룡십팔장비급", qty: 1 }] }
      },
      {
        when: { notFlag: "q_dg_mid_s1" },
        lines: [
          "동쪽 [수련비경]은 레벨업의 성지다! 2~3층에서 [흑풍채 총관] 3명과 [독사단 장로] 3명을 쓰러뜨리고 보고하거라."
        ],
        setFlags: ["q_dg_mid_s1"],
        startQuest: "dungeon_mid_trial"
      },
      {
        lines: [
          "수련비경 시험을 마친 뒤 다시 말을 걸거라. 경험치와 은량으로 넉넉히 보답하마!"
        ]
      }
    ],
    deliver: []
  }
});

// 2. 기존 NPC들에 신규 토벌 기연 분기 보강 (가장 앞단에 체크되지 않도록 조건부 추가)
MURIM.NPCS.innkeeper.talkBranches.unshift(
  {
    when: { flag: "q_ly_alley_s1", notFlag: "q_ly_alley_done", minKills: { thug_r1: 3, thug_r2: 2 } },
    lines: [
      "오오, 저잣거리 건달들을 깔끔하게 혼내 주셨군요! 덕분에 객잔 장사가 한결 편해졌습니다!",
      "사례로 [초상비비급]과 은량 250냥을 드리겠습니다."
    ],
    setFlags: ["q_ly_alley_done"],
    completeQuest: "luoyang_alley_peace",
    reward: { exp: 320, silver: 250, items: [{ name: "초상비비급", qty: 1 }, { name: "금창약", qty: 2 }] }
  },
  {
    when: { flag: "q_drunk_done", notFlag: "q_ly_alley_s1" },
    lines: [
      "협객님, 부탁 하나만 더 드리겠습니다. [낙양 저잣거리 2]의 [저잣거리 풋내기] 3명과 [저잣거리 행동대원] 2명이 행패를 부리고 있습니다. 혼쭐을 내주시면 사례하겠습니다!"
    ],
    setFlags: ["q_ly_alley_s1"],
    startQuest: "luoyang_alley_peace"
  }
);

MURIM.NPCS.dojo_master.talkBranches.unshift(
  {
    when: { flag: "q_ly_boss_s1", notFlag: "q_ly_boss_done", minKills: { thug_r7: 1 } },
    lines: [
      "낙양 북문 뒷골목의 저잣거리 두목을 쓰러뜨렸구나! 훌륭하다! 이 [금강석아대]를 받아 가거라."
    ],
    setFlags: ["q_ly_boss_done"],
    completeQuest: "luoyang_back_boss",
    reward: { exp: 650, silver: 500, items: [{ name: "금강석아대", qty: 1 }, { name: "청심단", qty: 2 }] }
  },
  {
    when: { flag: "met_dojo", notFlag: "q_ly_boss_s1" },
    lines: [
      "실전 감각을 익히려면 [낙양 저잣거리 4]의 [저잣거리 두목]을 1회 제압하고 돌아오너라. 좋은 장비를 내어 주마!"
    ],
    setFlags: ["q_ly_boss_s1"],
    startQuest: "luoyang_back_boss"
  }
);

MURIM.NPCS.old_ferryman.talkBranches.unshift(
  {
    when: { flag: "q_bamboo_boar_s1", notFlag: "q_bamboo_boar_done", minKills: { forest_boar: 3, wolf: 3 } },
    lines: [
      "대나무숲의 야생 멧돼지와 산늑대를 쫓아내 주셨구먼! 이제 나루터 길이 안전해졌네."
    ],
    setFlags: ["q_bamboo_boar_done"],
    completeQuest: "bamboo_beast_hunt",
    reward: { exp: 1400, silver: 850, items: [{ name: "청심단", qty: 3 }] }
  },
  {
    when: { flag: "q_ferry_done", notFlag: "q_bamboo_boar_s1" },
    lines: [
      "협객, [창랑 대나무숲]에 [야생 멧돼지] 3마리와 [산늑대] 3마리가 날뛰어 길손들이 무서워하네. 좀 정리해 주겠나?"
    ],
    setFlags: ["q_bamboo_boar_s1"],
    startQuest: "bamboo_beast_hunt"
  }
);

MURIM.NPCS.escort_master.talkBranches.unshift(
  {
    when: { flag: "q_fort_clear_s1", notFlag: "q_fort_clear_done", minKills: { bandit_r5: 2, bandit_r7: 1 } },
    lines: [
      "흑풍채 총관과 채주까지 베어 넘기셨구려! 표국의 큰 근심이 사라졌소!"
    ],
    setFlags: ["q_fort_clear_done"],
    completeQuest: "fort_inner_purge",
    reward: { exp: 12000, silver: 4500, items: [{ name: "철갑포", qty: 1 }, { name: "백초환", qty: 2 }] }
  },
  {
    when: { flag: "q_temple_ghost_s1", notFlag: "q_temple_ghost_done", minKills: { rogue: 4, fort_scout: 3 } },
    lines: [
      "백년 폐사찰의 흑풍채 잔당을 소탕하셨소! 여력이 되면 [흑풍채 내성 3]의 [흑풍채 총관] 2명과 [흑풍채 채주] 1명도 정리해 주시오."
    ],
    setFlags: ["q_temple_ghost_done", "q_fort_clear_s1"],
    completeQuest: "temple_rogue_clean",
    startQuest: "fort_inner_purge",
    reward: { exp: 3200, silver: 1800, items: [{ name: "답설무흔비급", qty: 1 }, { name: "청심단", qty: 2 }] }
  },
  {
    when: { flag: "q_bandit_done", notFlag: "q_temple_ghost_s1" },
    lines: [
      "산채 토벌에 이어 [백년 폐사찰]에 숨어든 [흑풍채 객잔자] 4명과 [흑풍채 척후] 3명도 소탕해 주시면 후히 사례하겠소!"
    ],
    setFlags: ["q_temple_ghost_s1"],
    startQuest: "temple_rogue_clean"
  }
);

MURIM.NPCS.tang_elder.talkBranches.unshift(
  {
    when: { flag: "q_sichuan_clan_s1", notFlag: "q_sichuan_clan_done", minKills: { sichuan_r5: 3, sichuan_r7: 1 } },
    lines: [
      "독사단 당주와 단주까지 정리해 주셨군! 사천의 독안개가 한결 잦아들겠네."
    ],
    setFlags: ["q_sichuan_clan_done"],
    completeQuest: "sichuan_clan_purge",
    reward: { exp: 45000, silver: 8000, items: [{ name: "귀영보비급", qty: 1 }, { name: "백초환", qty: 3 }] }
  },
  {
    when: { flag: "q_sichuan_done", notFlag: "q_sichuan_clan_s1" },
    lines: [
      "당문의 외곽을 어지럽히는 [독사단 당주] 3명과 [독사단 단주] 1명을 색출해 처치해 주겠나?"
    ],
    setFlags: ["q_sichuan_clan_s1"],
    startQuest: "sichuan_clan_purge"
  }
);

MURIM.NPCS.hs_leader.talkBranches.unshift(
  {
    when: { flag: "q_cliff_sword_s1", notFlag: "q_cliff_sword_done", minKills: { cliff_r4: 4, cliff_r7: 1 } },
    lines: [
      "종남파 고수들과의 비무에서 승리하셨구려! 정파의 위상을 드높였소!"
    ],
    setFlags: ["q_cliff_sword_done"],
    completeQuest: "cliff_sword_duel",
    reward: { exp: 280000, silver: 18000, items: [{ name: "음양속고구환단", qty: 1 }, { name: "화산매화검비급", qty: 1 }] }
  },
  {
    when: { flag: "q_hs_done", notFlag: "q_cliff_sword_s1" },
    lines: [
      "검술을 더 벼리고 싶다면 [종남파 검각고수] 4명과 [종남파 장문인] 1명과 겨뤄 이기고 돌아오시게."
    ],
    setFlags: ["q_cliff_sword_s1"],
    startQuest: "cliff_sword_duel"
  }
);

// 3. 신규 탐색 지점 4곳 (지하 무덤·소림사·북해빙궁)
Object.assign(MURIM.SEARCH_SPOTS, {
  tm_f1: {
    id: "srch_tm_f1",
    label: "부서진 고대 목관",
    lines: ["지하 무덤 1층의 낡은 목관 틈에서 퇴마 부적과 함께 숨겨진 은량 1,200냥과 백초환을 발견했습니다!"],
    setFlags: ["found_tm_f1"],
    reward: { silver: 1200, exp: 3500, items: [{ name: "백초환", qty: 2 }] }
  },
  tm_f3: {
    id: "srch_tm_f3",
    label: "무장 석관의 병기함",
    lines: ["지하 무덤 3층 고대 무장의 석관 옆 병기함을 열자 빛바랜 [화산명검]과 은량 4,500냥이 나왔습니다!"],
    setFlags: ["found_tm_f3"],
    reward: { silver: 4500, exp: 25000, items: [{ name: "화산명검", qty: 1 }] }
  },
  sl_lib: {
    id: "srch_sl_lib",
    label: "장경각 최상단 서가",
    lines: ["먼지 쌓인 장경각 서가 뒤편에서 [달마삼검비급]과 [음양속고구환단]을 발견했습니다!"],
    setFlags: ["found_sl_lib"],
    reward: { exp: 35000, items: [{ name: "달마삼검비급", qty: 1 }, { name: "음양속고구환단", qty: 1 }] }
  },
  ns_vault: {
    id: "srch_ns_vault",
    label: "만년 빙정고 보물함",
    lines: ["얼음 결계를 깨고 보물함을 열자 [태극옥패]와 [음양속고구환단] 2알, 은량 30,000냥이 쏟아졌습니다!"],
    setFlags: ["found_ns_vault"],
    reward: { silver: 30000, exp: 450000, items: [{ name: "태극옥패", qty: 1 }, { name: "음양속고구환단", qty: 2 }] }
  }
});

// 4. 신규 기연 20편 등록 (기존 10편 + 신규 20편 = 총 30편)
Object.assign(MURIM.QUESTS, {
  luoyang_alley_peace: {
    id: "luoyang_alley_peace", title: "저잣거리 치안 유지", category: "입문 토벌", recommendedRealm: "삼류",
    startHint: "[낙양 객잔] '점소이'와 대화(취선노인 기연 완료 후).", doneFlag: "q_ly_alley_done",
    rewardSummary: "초상비비급, 금창약 ×2, 경험치 +320, 은량 +250냥",
    stepHint: (f, i, k) => f.q_ly_alley_done ? "완료" : `저잣거리 풋내기(${k?.thug_r1||0}/3) · 행동대원(${k?.thug_r2||0}/2) → 점소이 보고`
  },
  luoyang_back_boss: {
    id: "luoyang_back_boss", title: "북문 뒷골목 소탕", category: "입문 토벌", recommendedRealm: "삼류 말",
    startHint: "[청풍 무관] '관장'과 대화.", doneFlag: "q_ly_boss_done",
    rewardSummary: "금강석아대, 청심단 ×2, 경험치 +650, 은량 +500냥",
    stepHint: (f, i, k) => f.q_ly_boss_done ? "완료" : `저잣거리 두목(${k?.thug_r7||0}/1) → 관장 보고`
  },
  bamboo_beast_hunt: {
    id: "bamboo_beast_hunt", title: "창랑 대숲의 야수", category: "외곽 토벌", recommendedRealm: "이류",
    startHint: "[황하 나루] '노사공'과 대화(오소리 기연 후).", doneFlag: "q_bamboo_boar_done",
    rewardSummary: "청심단 ×3, 경험치 +1,400, 은량 +850냥",
    stepHint: (f, i, k) => f.q_bamboo_boar_done ? "완료" : `야생 멧돼지(${k?.forest_boar||0}/3) · 산늑대(${k?.wolf||0}/3) → 노사공 보고`
  },
  temple_rogue_clean: {
    id: "temple_rogue_clean", title: "폐사찰의 불청객", category: "외곽 토벌", recommendedRealm: "이류~일류",
    startHint: "[낙양 표국] '표두'와 대화(산적소굴 기연 후).", doneFlag: "q_temple_ghost_done",
    rewardSummary: "답설무흔비급, 청심단 ×2, 경험치 +3,200, 은량 +1,800냥",
    stepHint: (f, i, k) => f.q_temple_ghost_done ? "완료" : `흑풍채 객잔자(${k?.rogue||0}/4) · 척후(${k?.fort_scout||0}/3) → 표두 보고`
  },
  fort_inner_purge: {
    id: "fort_inner_purge", title: "흑풍채 내성 소탕", category: "외곽 토벌", recommendedRealm: "일류~절정",
    startHint: "[낙양 표국] '표두'와 대화(폐사찰 토벌 후).", doneFlag: "q_fort_clear_done",
    rewardSummary: "철갑포, 백초환 ×2, 경험치 +12,000, 은량 +4,500냥",
    stepHint: (f, i, k) => f.q_fort_clear_done ? "완료" : `흑풍채 총관(${k?.bandit_r5||0}/2) · 채주(${k?.bandit_r7||0}/1) → 표두 보고`
  },
  tomb_f1_awake: {
    id: "tomb_f1_awake", title: "지하 무덤의 각성", category: "무덤 기연", recommendedRealm: "일류~절정",
    startHint: "[숭산 소림산문] '청운도사'와 대화.", doneFlag: "q_tomb_f1_done",
    rewardSummary: "답설무흔비급, 백초환 ×2, 경험치 +18,000, 은량 +2,500냥",
    stepHint: (f, i, k) => f.q_tomb_f1_done ? "완료" : `[지하 무덤 1층] 백강시(${k?.jiangshi_white||0}/5) → 청운도사 보고`
  },
  tomb_f2_corridor: {
    id: "tomb_f2_corridor", title: "시독의 회랑 정화", category: "무덤 기연", recommendedRealm: "절정~초절정",
    startHint: "지하 무덤 1층 기연 완료 시 자동 연계.", doneFlag: "q_tomb_f2_done",
    rewardSummary: "달마삼검비급, 백초환 ×2, 경험치 +80,000, 은량 +6,500냥",
    stepHint: (f, i, k) => f.q_tomb_f2_done ? "완료" : `[지하 무덤 2층] 인강시(${k?.jiangshi_human||0}/5) · 동강시(${k?.jiangshi_bronze||0}/5) → 청운도사 보고`
  },
  tomb_f3_iron: {
    id: "tomb_f3_iron", title: "철갑과 은조의 무덤", category: "무덤 기연", recommendedRealm: "화경",
    startHint: "지하 무덤 2층 기연 완료 시 자동 연계.", doneFlag: "q_tomb_f3_done",
    rewardSummary: "태극무극진기비급, 백초환 ×3, 경험치 +350,000, 은량 +18,000냥",
    stepHint: (f, i, k) => f.q_tomb_f3_done ? "완료" : `[지하 무덤 3층] 철강시(${k?.jiangshi_iron||0}/6) · 은강시(${k?.jiangshi_silver||0}/4) → 청운도사 보고`
  },
  tomb_f4_seal: {
    id: "tomb_f4_seal", title: "찢어진 붉은 부적", category: "무덤 기연", recommendedRealm: "현경~생사경",
    startHint: "지하 무덤 3층 기연 완료 시 자동 연계.", doneFlag: "q_tomb_f4_done",
    rewardSummary: "능파미보비급, 음양속고구환단, 경험치 +120만, 은량 +45,000냥",
    stepHint: (f, i, k) => f.q_tomb_f4_done ? "완료" : `[지하 무덤 4층] 혈강시(${k?.jiangshi_blood||0}/6) · 금강시(${k?.jiangshi_gold||0}/4) → 청운도사 보고`
  },
  tomb_f5_king: {
    id: "tomb_f5_king", title: "고대 강시왕 토벌", category: "무덤 최종", recommendedRealm: "자연경",
    startHint: "지하 무덤 4층 기연 완료 시 자동 연계.", doneFlag: "q_tomb_f5_done",
    rewardSummary: "천겁신검, 음양속고구환단 ×2, 경험치 +500만, 은량 +15만냥",
    stepHint: (f, i, k) => f.q_tomb_f5_done ? "완료" : `[지하 무덤 5층] 천강시(${k?.jiangshi_heaven||0}/5) · 고대 강시왕(${k?.jiangshi_king||0}/1) → 청운도사 보고`
  },
  shaolin_step_trial: {
    id: "shaolin_step_trial", title: "숭산 석계단의 시련", category: "소림 기연", recommendedRealm: "절정~초절정",
    startHint: "[숭산 소림산문] '청운도사'와 대화.", doneFlag: "q_sl_step_done",
    rewardSummary: "금강불괴비급, 청심단 ×3, 경험치 +55,000, 은량 +4,200냥",
    stepHint: (f, i, k) => f.q_sl_step_done ? "완료" : `소림 타락 행자승(${k?.shaolin_r1||0}/4) · 무승(${k?.shaolin_r3||0}/4) → 청운도사 보고`
  },
  shaolin_lib_guard: {
    id: "shaolin_lib_guard", title: "장경각의 타락승", category: "소림 기연", recommendedRealm: "화경",
    startHint: "숭산 석계단 기연 완료 시 자동 연계.", doneFlag: "q_sl_lib_done",
    rewardSummary: "달마삼검비급, 백초환 ×3, 경험치 +160,000, 은량 +9,500냥",
    stepHint: (f, i, k) => f.q_sl_lib_done ? "완료" : `소림 타락 계율승(${k?.shaolin_r5||0}/4) · 장로승(${k?.shaolin_r6||0}/3) → 청운도사 보고`
  },
  shaolin_peak_clean: {
    id: "shaolin_peak_clean", title: "천불봉의 정화", category: "소림 최종", recommendedRealm: "화경 말~현경",
    startHint: "장경각 기연 완료 시 자동 연계.", doneFlag: "q_sl_peak_done",
    rewardSummary: "청홍갑, 음양속고구환단 ×2, 경험치 +420,000, 은량 +22,000냥",
    stepHint: (f, i, k) => f.q_sl_peak_done ? "완료" : `[달마동·천불봉] 소림 타락 수좌(${k?.shaolin_r7||0}/2) → 청운도사 보고`
  },
  sichuan_clan_purge: {
    id: "sichuan_clan_purge", title: "독사단 당주·단주 색출", category: "사천 토벌", recommendedRealm: "절정~초절정",
    startHint: "[당가 별채] '당가장로'와 대화(촉중 기연 후).", doneFlag: "q_sichuan_clan_done",
    rewardSummary: "귀영보비급, 백초환 ×3, 경험치 +45,000, 은량 +8,000냥",
    stepHint: (f, i, k) => f.q_sichuan_clan_done ? "완료" : `독사단 당주(${k?.sichuan_r5||0}/3) · 단주(${k?.sichuan_r7||0}/1) → 당가장로 보고`
  },
  cliff_sword_duel: {
    id: "cliff_sword_duel", title: "종남파 고수와의 비무", category: "정파 심화", recommendedRealm: "화경",
    startHint: "[화산 장문전] '장문인'과 대화(매화검결 기연 후).", doneFlag: "q_cliff_sword_done",
    rewardSummary: "음양속고구환단, 화산매화검비급, 경험치 +280,000, 은량 +18,000냥",
    stepHint: (f, i, k) => f.q_cliff_sword_done ? "완료" : `종남파 검각고수(${k?.cliff_r4||0}/4) · 장문인(${k?.cliff_r7||0}/1) → 장문인 보고`
  },
  north_plain_patrol: {
    id: "north_plain_patrol", title: "만년 설원의 순찰", category: "북해 기연", recommendedRealm: "현경~생사경",
    startHint: "[북해 빙원 초입] '빙원척후'와 대화.", doneFlag: "q_ns_plain_done",
    rewardSummary: "음양속고구환단, 백초환 ×3, 경험치 +95만, 은량 +35,000냥",
    stepHint: (f, i, k) => f.q_ns_plain_done ? "완료" : `북해빙궁 외문무사(${k?.ice_r1||0}/5) · 정예무사(${k?.ice_r3||0}/4) → 빙원척후 보고`
  },
  north_hall_break: {
    id: "north_hall_break", title: "빙궁 수정대전 돌파", category: "북해 기연", recommendedRealm: "생사경",
    startHint: "만년 설원 기연 완료 시 자동 연계.", doneFlag: "q_ns_hall_done",
    rewardSummary: "능파미보비급, 음양속고구환단, 경험치 +220만, 은량 +80,000냥",
    stepHint: (f, i, k) => f.q_ns_hall_done ? "완료" : `북해빙궁 호법(${k?.ice_r5||0}/5) · 장로(${k?.ice_r6||0}/3) → 빙원척후 보고`
  },
  north_summit_clear: {
    id: "north_summit_clear", title: "북해 극빙절정 제패", category: "북해 최종", recommendedRealm: "자연경",
    startHint: "수정대전 기연 완료 시 자동 연계.", doneFlag: "q_ns_summit_done",
    rewardSummary: "현천보갑, 음양속고구환단 ×2, 경험치 +650만, 은량 +20만냥",
    stepHint: (f, i, k) => f.q_ns_summit_done ? "완료" : `북해빙궁 대장로(${k?.ice_r7||0}/2) · 마교 혈마장로(${k?.demon_r7||0}/2) → 빙원척후 보고`
  },
  dungeon_mid_trial: {
    id: "dungeon_mid_trial", title: "수련비경 중급 제패", category: "비경 시험", recommendedRealm: "일류~절정",
    startHint: "[청풍 무관] '수련교관'과 대화.", doneFlag: "q_dg_mid_done",
    rewardSummary: "강룡십팔장비급, 백초환 ×3, 경험치 +65,000, 은량 +12,000냥",
    stepHint: (f, i, k) => f.q_dg_mid_done ? "완료" : `흑풍채 총관(${k?.bandit_r5||0}/3) · 독사단 장로(${k?.sichuan_r6||0}/3) → 수련교관 보고`
  },
  dungeon_top_master: {
    id: "dungeon_top_master", title: "수련비경 천겁의 증명", category: "비경 최종", recommendedRealm: "자연경",
    startHint: "수련비경 중급 제패 완료 시 자동 연계.", doneFlag: "q_dg_top_done",
    rewardSummary: "음양속고구환단 ×3, 경험치 +500만, 은량 +12만냥",
    stepHint: (f, i, k) => f.q_dg_top_done ? "완료" : `[수련비경 5층] 마교 혈마호법(${k?.demon_r6||0}/5) · 혈마장로(${k?.demon_r7||0}/3) → 수련교관 보고`
  }
});


// =====================================================================
// v10.0 시나리오 6플래그 체인 (거꾸로 흐르는 내공) 확장 패치
// 기존 30편 기연 및 NPC·탐색과 100% 호환
// =====================================================================
(function () {
  // 1) 낙양 저잣거리 1: 수상한 노인 NPC (choice_oldman_pill 2분기 선택지)
  MURIM.NPCS.suspicious_oldman = {
    id: "suspicious_oldman",
    name: "수상한노인",
    aliases: ["노인", "수상한", "환약노인", "검은삿갓"],
    roomId: "ly_market",
    role: "검은 삿갓의 행인",
    desc: "저잣거리 그늘 아래 쪼그려 앉아 쓴 약내 풍기는 붉은 환약을 굴리는 노인. 눈빛이 낯익다.",
    talkBranches: [
      {
        when: { flag: "choice_oldman_pill_done" },
        lines: [
          "네가 고른 길은 이미 단전에 새겨졌다. 초절정의 문턱을 두드릴 때… 그 선택의 주인이 찾아올 게다."
        ]
      },
      {
        lines: [
          "자네 단전이 맑군… 지하 무덤에서 곧 피바람이 불 텐데, 이 붉은 환약을 삼키면 남들보다 먼저 탁기를 다룰 수 있지.",
          "어쩔 텐가? [선택 환약복용]으로 삼켜 패도의 길을 열지, 아니면 [선택 환약신고]로 전당포와 정파에 알릴지."
        ],
        setFlags: ["met_suspicious_oldman"],
        choices: [
          { label:"환약을 삼킨다 (패도)", cmd:"선택 환약복용" },
          { label:"정파·전당포에 신고한다 (정도)", cmd:"선택 환약신고" }
        ]
      }
    ],
    deliver: []
  };

  // 2) 회춘당 전당포 뒷방 탐색 지점 (clue_pawnshop_herb)
  if (!MURIM.SEARCH_SPOTS.ly_pawn) {
    MURIM.SEARCH_SPOTS.ly_pawn = {
      id: "srch_ly_pawn_ledger",
      label: "전당포 뒷방 약재 장부",
      lines: [
        "약장 뒤에서 붉은 흙이 묻은 옛 장부를 꺼냈다! 누군가 다량의 청심 약재를 [지하 무덤] 쪽으로 꾸준히 빼돌린 기록이 남았다.",
        "★ [단서 1/6 획득: 전당포 약재 장부] 인강시 우두머리의 [부패의 독무]와 청운 대장로의 [은폐의 향로] 약점을 간파합니다!"
      ],
      setFlags: ["found_pawnshop_herb"],
      setStoryFlags: { clue_pawnshop_herb: true },
      reward: { exp: 240, items: [{ name:"전당포약재장부", qty:1 }, { name:"청심환(하)", qty:1 }] }
    };
  }

  // 3) 지하 무덤 2층 깨진 봉인비 탐색 지점 (clue_tomb_stele)
  if (!MURIM.SEARCH_SPOTS.tm_f2) {
    MURIM.SEARCH_SPOTS.tm_f2 = {
      id: "srch_tm_f2_stele",
      label: "깨진 봉인비",
      lines: [
        "부서진 봉인비의 이끼를 걷어내자 정파 도가의 글귀가 드러났다 — ‘천겁을 피하려 산 자의 기운으로 억누르니, 이들이 곧 첫 봉인자였다.’",
        "★ [단서 4/6 획득: 지하 봉인비 탁본] 혈부 천강시의 부적 보호막이 절반으로 약화되고 옆구리 이음새가 드러납니다!"
      ],
      setFlags: ["found_tomb_stele"],
      setStoryFlags: { clue_tomb_stele: true },
      reward: { exp: 1800, items: [{ name:"봉인비탁본", qty:1 }] }
    };
  }

  // 4) 봉인각 최심부 숨은 서고 탐색 지점 (6단서 교차 확인)
  if (!MURIM.SEARCH_SPOTS.ab_seal) {
    MURIM.SEARCH_SPOTS.ab_seal = {
      id: "srch_ab_seal_archive",
      label: "봉인각 숨은 서고",
      lines: [
        "벽감 뒤 숨은 서고의 첫 줄을 펼치자 붉은 먹글씨가 번져 있다 — ‘업보는 사라지지 않는다. 다만 다음 시대로 미룰 뿐이다.’",
        "천겁대 정상의 천겁 마존이 곧 수백 년 전 문파가 덮어 둔 죄의 결정체임이 분명해졌다."
      ],
      setFlags: ["found_seal_archive"],
      reward: { exp: 45000, items: [{ name:"청심환(극)", qty:1 }, { name:"무학심득", qty:15 }] }
    };
  }

  // 5) 방 진입 분위기 단서
  if (!MURIM.ROOM_EVENTS.ly_pawn) {
    MURIM.ROOM_EVENTS.ly_pawn = {
      onceFlag: "ev_enter_ly_pawn_clue",
      lines: ["📜 [복선 단서] 약장 뒤쪽에서 낯선 쓴 약내와 흙냄새가 스며 나옵니다. 한 번 [뒤져] 살펴보세요."]
    };
  }
  if (!MURIM.ROOM_EVENTS.tm_f2) {
    MURIM.ROOM_EVENTS.tm_f2 = {
      onceFlag: "ev_enter_tm_f2_stele",
      lines: ["📜 [복선 단서] 회랑 구석에 쪼개진 정파 봉인비가 기대어 있습니다. 교전 후 [뒤져] 확인해 보세요."]
    };
  }
  if (!MURIM.ROOM_EVENTS.ab_seal) {
    MURIM.ROOM_EVENTS.ab_seal = {
      onceFlag: "ev_enter_ab_seal",
      lines: ["📜 [봉인각 최심부] 청운 대장로의 뒷편 벽감에 숨은 서고가 보입니다. 격파 후 [뒤져] 진실의 마지막 줄을 읽으세요."]
    };
  }

  // 6) 스토리 보스 3종 최초 처치 트리거 (핵심 단서 100% 확정)
  MURIM.KILL_TRIGGERS.push(
    {
      id: "boss_ingangsi_talisman",
      mobId: "boss_ingangsi_chief",
      onceFlag: "ev_ingangsi_talisman",
      lines: [
        "★ [단서 3/6 획득: 찢긴 정파 부적] 인강시 우두머리의 이마에서 떨어진 부적 인장은 중원 정파의 봉인식이었다!"
      ],
      setStoryFlags: { clue_tomb_talisman: true },
      reward: { items: [{ name:"찢긴정파부적", qty:1 }] }
    },
    {
      id: "boss_cheongangsi_seal",
      mobId: "boss_cheongangsi",
      onceFlag: "ev_cheongangsi_seal",
      lines: [
        "★ [단서 5/6 획득: 청동 봉인패] 혈부 천강시의 품에서 명문 정파 장로급 출입패가 굴러떨어졌다!"
      ],
      setStoryFlags: { clue_sect_seal: true },
      reward: { items: [{ name:"청동봉인패", qty:1 }] }
    },
    {
      id: "boss_hwagyeong_pass",
      mobId: "boss_hwagyeong_gatekeeper",
      onceFlag: "ev_hwagyeong_pass",
      lines: [
        "📜 [통행부 획득] 청운 대장로가 피 묻은 손으로 옥패 [봉인각통행부]를 내려놓았다. “천겁대에서… 이 업보를 끝내다오.”"
      ],
      reward: { items: [{ name:"봉인각통행부", qty:1 }, { name:"청심환(극)", qty:1 }] }
    }
  );
})();
