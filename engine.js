(function () {
  const M = window.MURIM;
  const {
    SAVE_KEY, LEGACY_SAVE_KEY, SECTS, REGIONS, REALMS,
    MONSTERS, REGION_SPAWN_RULES, ROOMS, QUICK_DESTS, GUIDE, SKILLS,
    ITEMS, SHOP_LIST, SLOT_NAMES, expToNextLevel
  } = M;
  const APP_VERSION = "v11.4";
  const SCHEMA_VERSION = M.SCHEMA_VERSION || 10;
  const LEGACY_SAVE_KEYS = M.LEGACY_SAVE_KEYS || [LEGACY_SAVE_KEY].filter(Boolean);
  const SLOT_ORDER = M.SLOT_ORDER || ["weapon", "armor", "helm", "bracer", "boots", "belt", "pendant", "ring"];
  const LEGACY_SLOT_MAP = M.LEGACY_SLOT_MAP || { acc:"pendant" };
  const MAX_SKILL_STAR = M.MAX_SKILL_STAR || 12;
  const GRADE_SHARD_VALUE = M.GRADE_SHARD_VALUE || { "입문":1, "중급":2, "상급":5, "절기":12, "신공":25 };
  const STAR_UP_REQ = M.STAR_UP_REQ || {};
  const SHARD_EXCHANGE_COST = M.SHARD_EXCHANGE_COST || { "입문":4, "중급":6, "상급":10, "절기":16, "신공":24, refineStone:3 };
  const CODEX_BONUS = M.CODEX_BONUS || {};
  const ITEM_GRADES = M.ITEM_GRADES || { common:{ label:"일반", mult:1, affixes:0, color:"#9ca3af", stone:1, autoSalvage:true } };
  const ITEM_PREFIXES = M.ITEM_PREFIXES || [];
  const ITEM_SETS = M.ITEM_SETS || {};
  const SALVAGE_RULES = M.SALVAGE_RULES || { autoSalvageEquipDefault:true, autoSalvage12StarDefault:true, realmLagThreshold:1, maxGearBag:120 };
  const REFINE_CONFIG = M.REFINE_CONFIG || { maxLevel:10, statPerLevel:0.08, stoneCost:(lv)=>2+lv*2 };
  const SKILL_BOOK_MAP = M.SKILL_BOOK_MAP || {};
  const BOSS_PITY_DROPS = M.BOSS_PITY_DROPS || {};
  const REGION_ENV = M.REGION_ENV || {};
  const ROOM_COND_DESC = M.ROOM_COND_DESC || {};
  const STORY_CLUES = M.STORY_CLUES || [];
  const ENDINGS = M.ENDINGS || [];
  const getRealmSubStage = M.getRealmSubStage || (() => "초기");
  const NPCS = M.NPCS || {};
  const QUESTS = M.QUESTS || {};
  const SEARCH_SPOTS = M.SEARCH_SPOTS || {};
  const ROOM_EVENTS = M.ROOM_EVENTS || {};
  const KILL_TRIGGERS = M.KILL_TRIGGERS || [];
  const TOWER_CONFIG = M.TOWER_CONFIG || { maxFloor:150, regularGoal:10, maxPool:30, fastFloorStart:135, endlessFloor:150, endlessRespawnMs:600, endlessDropMult:0.45, milestones100:[50,100,200,500,1000], milestones150:[50,100,200,500,1000] };
  const getTowerFloorConfig = M.getTowerFloorConfig || null;
  const TOWER_FIRST_CLEAR = M.TOWER_FIRST_CLEAR || (() => ({ exp:0, silver:0, items:[] }));
  const TRANSCEND_CONFIG = M.TRANSCEND_CONFIG || { maxTier:3, reqStar:12, labels:["", "초월 I", "초월 II", "초월 III"], mults:[1, 1.25, 1.6, 2.1], costs:[] };
  const AUTO_SALVAGE_PROTECT_SETS = M.AUTO_SALVAGE_PROTECT_SETS || ["potala_king", "tianshan_demon", "taeheo_supreme"];
  const MAX_LEVEL = REALMS[REALMS.length - 1]?.maxLv || 30000;
  const MAX_TOWER_FLOOR = TOWER_CONFIG.maxFloor || 150;
  const ENDLESS_FLOOR = TOWER_CONFIG.endlessFloor || 150;
  const WT_CFG = M.WORLD_TIER_CONFIG || {
    maxTierCap:99, hpMult:(t)=>1+t*2, atkMult:(t)=>1+t*0.8, expMult:(t)=>1+t*0.45, silverMult:(t)=>1+t*0.35, dropBoost:(t)=>1+Math.min(2,t*0.12), tierName:(t)=>`현계(${t}차)`
  };
  const RB_CFG = M.REBIRTH_CONFIG || { reqLevel:30000, basePoints:10, perks:[] };
  const INF_TOWER_CAP = TOWER_CONFIG.infiniteCap || 9999;
  const safeInt = (v) => Math.min(8e15, Math.max(1, Math.round(Number(v) || 1)));
  const MAX_LV_CFG = M.MAX_LV_REWARD_CONFIG || {
    reqLevel: 30000, dmgMult: 5.0, dmgTakenMult: 0.85, jucheonAdd: 0.25, title: "만고절대자",
    firstSilver: 5000000, firstItems: [{ name:"초월각성석", qty:100 }, { name:"무학심득", qty:500 }, { name:"정련석", qty:500 }, { name:"태허절대단", qty:5 }],
    apex: { maxRank:20, perRankDmgPct:0.05, baseExp:100000000000, stepExp:25000000000, overflowExp:250000000000, rankRewards:{ stones:20, shards:15, awaken:3 }, overflowRewards:{ stones:30, shards:20, awaken:5 } }
  };
  const mobRealmTier = (m) => (m?.realmTier ?? m?.tier ?? 0);

  // ── v11.3 백그라운드 Web Worker 하트비트 (최소화·탭전환 타이머 스로틀링 우회) ──
  const _nativeSetTimeout = window.setTimeout.bind(window);
  const _nativeClearTimeout = window.clearTimeout.bind(window);
  const _nativeSetInterval = window.setInterval.bind(window);
  const _nativeClearInterval = window.clearInterval.bind(window);
  const bgTasks = new Map();
  let bgNextId = 1;
  let bgLastTickAt = Date.now();
  let lastBgSaveAt = Date.now();
  let lastCatchupAt = 0;
  let bootCatchupDone = false;
  let hudDirty = false;
  let bgWorker = null;
  let bgFallbackTimer = null;
  let migratedNotice = "";
  let pendingSilverNotice = "";

  function processBgTick(now) {
    const prevTickAt = bgLastTickAt;
    bgLastTickAt = now;
    if (bootCatchupDone && prevTickAt > 0 && (now - prevTickAt) >= 15000) {
      try { runOfflineCatchup("gap", prevTickAt, now); } catch (err) { console.error("[bgCatchup]", err); }
    }
    if (bgTasks.size) {
      const due = [];
      bgTasks.forEach((task, id) => {
        if (now >= task.dueAt) due.push(id);
      });
      for (const id of due) {
        const task = bgTasks.get(id);
        if (!task) continue;
        if (task.repeat) task.dueAt = now + task.ms;
        else bgTasks.delete(id);
        try { task.fn(); } catch (err) { console.error("[bgTimer]", err); }
      }
    }
    if (bootCatchupDone && document.hidden && state?.autoHunt && (now - lastBgSaveAt) >= 10000) {
      lastBgSaveAt = now;
      try { flushSaveNow(); } catch {}
    }
  }

  function initBgHeartbeat() {
    if (bgWorker || bgFallbackTimer) return;
    bgLastTickAt = Date.now();
    try {
      if (typeof Worker !== "undefined" && typeof Blob !== "undefined" && typeof URL !== "undefined") {
        const workerSrc = "const t=setInterval(()=>postMessage(Date.now()),100);onmessage=e=>{if(e.data==='stop'){clearInterval(t);close();}};";
        const url = URL.createObjectURL(new Blob([workerSrc], { type: "application/javascript" }));
        bgWorker = new Worker(url);
        bgWorker.onmessage = (e) => processBgTick(typeof e.data === "number" ? e.data : Date.now());
        bgWorker.onerror = () => {
          try { bgWorker.terminate(); } catch {}
          bgWorker = null;
          if (!bgFallbackTimer) bgFallbackTimer = _nativeSetInterval(() => processBgTick(Date.now()), 100);
        };
        _nativeSetTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 5000);
        return;
      }
    } catch {}
    bgFallbackTimer = _nativeSetInterval(() => processBgTick(Date.now()), 100);
  }

  function bgSetTimeout(fn, ms) {
    const delay = Math.max(0, Number(ms) || 0);
    const id = bgNextId++;
    bgTasks.set(id, { fn, ms: delay, dueAt: Date.now() + delay, repeat: false });
    return id;
  }
  function bgClearTimeout(id) { if (id != null) bgTasks.delete(id); }
  function bgSetInterval(fn, ms) {
    const interval = Math.max(50, Number(ms) || 100);
    const id = bgNextId++;
    bgTasks.set(id, { fn, ms: interval, dueAt: Date.now() + interval, repeat: true });
    return id;
  }
  function bgClearInterval(id) { if (id != null) bgTasks.delete(id); }

  const setTimeout = bgSetTimeout;
  const clearTimeout = bgClearTimeout;
  const setInterval = bgSetInterval;
  const clearInterval = bgClearInterval;

  const SOUND_POOL = {
    sword: ["챙그랑", "쉬이이익", "서걱", "차르륵", "쩌어엉", "스캉"],
    palm:  ["쿵쿵쿵", "퍼엉", "우르릉", "콰당", "퍽", "쩌억"],
    qi:    ["음음음", "웅웅웅", "스르르", "화아악", "콰아앙", "우우웅"],
    miss:  ["휙", "헛손질", "사락", "스윽"]
  };
  const VERB_POOL = {
    sword: ["베어 갈랐습니다", "꿰뚫었습니다", "휘둘러 베었습니다", "가르며 베어 넘겼습니다", "때렸습니다"],
    palm:  ["때렸습니다", "후려쳤습니다", "내리쳤습니다", "강타했습니다", "밀어쳤습니다"],
    qi:    ["때렸습니다", "뒤흔들었습니다", "몰아쳤습니다", "내리꽂았습니다", "후려쳤습니다"],
    drain: ["훑으며 빨아들였습니다", "감싸 쥐며 앗아갔습니다", "집어삼키듯 때렸습니다"]
  };
  const PARTS = ["미간", "어깨 관절", "단전 앞", "손목", "정강이", "콧마루", "옆구리", "가슴팍", "명치", "등줄기", "팔꿈치", "관자놀이"];
  const DEFLECT_PHRASES = ["신법으로 흘려냈습니다", "검기로 받아넘겼습니다", "호신강기에 막혔습니다"];
  const DEFLECT_SHORT = ["신법 흘림", "검기 받아넘김", "강기 막힘"];

  // ---------- Web Audio API 합성 효과음 ----------
  let audioCtx = null;
  let sfxEnabled = true;

  function ensureAudio() {
    if (!sfxEnabled || document.hidden) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playSfx(type) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "sword") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.11);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now); osc.stop(now + 0.12);
    } else if (type === "palm") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.start(now); osc.stop(now + 0.17);
    } else if (type === "qi") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.18);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.start(now); osc.stop(now + 0.19);
    } else if (type === "crit") {
      osc.type = "square";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.22);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      osc.start(now); osc.stop(now + 0.23);
    } else if (type === "hit") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.14);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now); osc.stop(now + 0.15);
    } else if (type === "warn") {
      osc.type = "square";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now); osc.stop(now + 0.2);
    } else if (type === "heal" || type === "guard") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(type === "guard" ? 520 : 440, now);
      osc.frequency.exponentialRampToValueAtTime(type === "guard" ? 780 : 660, now + 0.18);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now); osc.stop(now + 0.2);
    }
  }

  function triggerEffect(kind) {
    if (document.hidden) return;
    // v8.6: 화면 흔들림 제거, 로그 배경 플래시만 유지
    const logEl = document.getElementById("log");
    if (kind === "flash-red" || kind === "flash-gold") {
      logEl.classList.remove("flash-red", "flash-gold");
      void logEl.offsetWidth;
      logEl.classList.add(kind);
      setTimeout(() => logEl.classList.remove(kind), 180);
    }
  }

  function josa(word, pair) {
    if (!word) return "";
    const code = word.charCodeAt(word.length - 1);
    if (code < 0xac00 || code > 0xd7a3) return pair[0];
    return (code - 0xac00) % 28 !== 0 ? pair[0] : pair[1];
  }
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function fmtNum(n) {
    return Math.round(Number(n) || 0).toLocaleString("ko-KR");
  }
  function fmtShort(n) {
    const v = Math.round(Number(n) || 0);
    const sign = v < 0 ? "-" : "";
    const a = Math.abs(v);
    if (a >= 1e16) return `${sign}${(a / 1e16).toFixed(2)}경`;
    if (a >= 1e12) return `${sign}${(a / 1e12).toFixed(2)}조`;
    if (a >= 1e8)  return `${sign}${(a / 1e8).toFixed(a >= 1e10 ? 0 : a >= 1e9 ? 1 : 2)}억`;
    if (a >= 1e4)  return `${sign}${(a / 1e4).toFixed(a >= 1e6 ? 0 : 1)}만`;
    return `${sign}${a.toLocaleString("ko-KR")}`;
  }

  function describeIntensity(dmg, maxHp) {
    const ratio = dmg / Math.max(1, maxHp);
    if (ratio >= 0.95) return { label: pick(["죽을 만큼", "목숨을 끊을 듯"]), cls:"line-aoe-crit" };
    if (ratio >= 0.75) return { label: pick(["혼이 나갈 만큼", "치명적으로"]), cls:"line-gold" };
    if (ratio >= 0.55) return { label: pick(["뼈가 부러질 듯", "처절하게"]), cls:"line-heavy" };
    if (ratio >= 0.35) return { label: pick(["매우 아프게", "크게"]), cls:"line-heavy" };
    if (ratio >= 0.18) return { label: pick(["강하게", "아프게"]), cls:"line-heavy" };
    if (ratio >= 0.08) return { label: pick(["제법 아프게", "따끔하게"]), cls:"line-combat" };
    return { label:"살짝", cls:"line-combat" };
  }

  // ---------- v8.3 경지·초식 연동 명중/빗나감 판정 (고증형) ----------
  function calcSkillMissChance(realmId, mobTier, star) {
    const diff = realmId - mobTier;
    if (diff >= 2) return 0; // 2단계 이상 하위 적: 필중
    if (realmId >= 8 && diff >= 1) return 0; // 자연경 + 하위 적: 필중
    if (diff === 1) {
      return star >= 10 ? 0 : Math.max(0.005, 0.02 - star * 0.0015);
    }
    if (diff === 0) {
      return star >= 10 ? 0.03 : Math.max(0.03, 0.06 - star * 0.003);
    }
    return Math.min(0.15, 0.06 + Math.abs(diff) * 0.03 - star * 0.002);
  }

  function isHighLevelDuel(realmId, mobTier, m) {
    return (realmId - mobTier) <= 0 || !!m.isBoss || realmId >= 6;
  }

  function emptyEquipSlots() {
    const o = {};
    for (const sl of SLOT_ORDER) o[sl] = null;
    return o;
  }

  function defaultSkills() {
    const o = {};
    for (const [id, sk] of Object.entries(SKILLS)) {
      o[id] = { unlocked: !!sk.unlockedByDefault, star:1, mastery:0, formCursor:0, scrolls10Plus:0, transcend:0 };
    }
    return o;
  }

  function defaultStoryFlags() {
    return {
      clue_pawnshop_herb: false,
      choice_oldman_pill: null,
      clue_tomb_talisman: false,
      clue_tomb_stele: false,
      clue_sect_seal: false,
      clue_demon_echo: false
    };
  }

  function defaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      version: APP_VERSION,
      roomId: "ly_inn",
      visitedRooms: ["ly_inn"],
      visitedEdges: [],
      sect: "none",
      level: 1,
      realmId: 0,
      exp: 0,
      expBank: 0,
      maxLvRewarded: false,
      apexRank: 0,
      apexExp: 0,
      rebirthCount: 0,
      rebirthPoints: 0,
      worldTier: 0,
      maxWorldTier: 0,
      rebirthPerks: { atk:0, def:0, exp:0, luck:0 },
      bestInfiniteFloor: 0,
      naegi: 0,
      hp: REALMS[0].maxHp,
      mp: REALMS[0].maxMp,
      permHp: 0,
      permMp: 0,
      permAtk: 0,
      silver: 180,
      insuranceSilver: 0,
      insuranceCount: 0,
      autoSkillId: "samjae_sword",
      activeQinggongId: "chosangbi",
      autoHunt: false,
      autoPotionPct: 40,
      autoSalvageEquip: !!SALVAGE_RULES.autoSalvageEquipDefault,
      autoSalvage12Star: !!SALVAGE_RULES.autoSalvage12StarDefault,
      fsm: "IDLE",
      equip: emptyEquipSlots(),
      gearBag: [],
      nextUid: 1,
      pinnedGearUid: null,
      inventory: { 금창약:3, 청심단:1, 정련석:0, 무학심득:0 },
      kills: {},
      flags: {},
      storyFlags: defaultStoryFlags(),
      clueLog: [],
      endings: [],
      activeTitle: "",
      demonPassive: null,
      pityCounts: {},
      evolveTasks: { comboHit:0, counter:0, bossHit:0 },
      taint: 0,
      jucheonGauge: 0,
      bloodlust: 0,
      quests: {},
      searched: {},
      tower: { floor:1, maxUnlocked:1, maxClearedFloor:0, killsOnFloor:0, best100Kills:0, best150Kills:0, autoClimb:false },
      lastActiveAt: Date.now(),
      wasAutoHunting: false,
      silverRebalancedV113: true,
      skills: defaultSkills()
    };
  }

  function makeGearUid(st) {
    const id = `g_${st.nextUid || 1}`;
    st.nextUid = (st.nextUid || 1) + 1;
    return id;
  }

  function normalizeGearInst(raw, st) {
    if (!raw || typeof raw !== "object" || !ITEMS[raw.name] || ITEMS[raw.name].type !== "equip") return null;
    const it = ITEMS[raw.name];
    const grade = ITEM_GRADES[raw.grade] ? raw.grade : (it.grade || "common");
    const prefixId = raw.prefixId && ITEM_PREFIXES.some((p) => p.id === raw.prefixId) ? raw.prefixId : null;
    const refine = Math.max(0, Math.min(REFINE_CONFIG.maxLevel, Math.floor(Number(raw.refine) || 0)));
    const uid = typeof raw.uid === "string" && raw.uid ? raw.uid : makeGearUid(st);
    return { uid, name: raw.name, grade, prefixId, refine };
  }

  function getItemSlot(name) {
    const it = ITEMS[name];
    if (!it || it.type !== "equip") return null;
    const rawSlot = it.slot || "pendant";
    return SLOT_ORDER.includes(rawSlot) ? rawSlot : (LEGACY_SLOT_MAP[rawSlot] || "pendant");
  }

  function mergeSave(raw) {
    const d = defaultState();
    const p = raw && typeof raw === "object" ? raw : {};
    const isLegacy = !p.schemaVersion || Number(p.schemaVersion) < SCHEMA_VERSION;

    const sk = defaultSkills();
    for (const id of Object.keys(SKILLS)) {
      if (p.skills?.[id]) {
        sk[id] = {
          unlocked: p.skills[id].unlocked !== undefined ? !!p.skills[id].unlocked : !!SKILLS[id].unlockedByDefault,
          star: Math.max(1, Math.min(MAX_SKILL_STAR, Number(p.skills[id].star) || 1)),
          mastery: Math.max(0, Number(p.skills[id].mastery) || 0),
          formCursor: Math.max(0, Number(p.skills[id].formCursor) || 0),
          scrolls10Plus: Math.max(0, Math.floor(Number(p.skills[id].scrolls10Plus) || 0)),
          transcend: Math.max(0, Math.min(TRANSCEND_CONFIG.maxTier || 3, Math.floor(Number(p.skills[id].transcend) || 0)))
        };
      }
    }

    const inv = {};
    const srcInv = p.inventory || p.bag || d.inventory;
    const legacyEquipQueue = [];
    for (const [k, v] of Object.entries(srcInv || {})) {
      const qty = Math.floor(Number(v) || 0);
      if (!ITEMS[k] || qty <= 0) continue;
      if (ITEMS[k].type === "equip") {
        // 구버전 세이브의 인벤토리 장비는 gearBag 인스턴스로 자동 이관
        for (let i = 0; i < Math.min(qty, 10); i++) legacyEquipQueue.push(k);
      } else {
        inv[k] = qty;
      }
    }
    if (inv["정련석"] === undefined) inv["정련석"] = 0;
    if (inv["무학심득"] === undefined) inv["무학심득"] = 0;

    let nextUid = Math.max(1, Math.floor(Number(p.nextUid) || 1));
    const tempMeta = { nextUid };
    const gearBag = [];
    const seenUids = new Set();

    if (Array.isArray(p.gearBag)) {
      for (const g of p.gearBag) {
        const inst = normalizeGearInst(g, tempMeta);
        if (inst && !seenUids.has(inst.uid)) {
          seenUids.add(inst.uid);
          gearBag.push(inst);
        }
      }
    }

    const equip = emptyEquipSlots();
    if (p.equip && typeof p.equip === "object") {
      for (const [rawSlot, val] of Object.entries(p.equip)) {
        if (!val) continue;
        if (typeof val === "string" && gearBag.some((g) => g.uid === val)) {
          const g = gearBag.find((x) => x.uid === val);
          const targetSlot = getItemSlot(g.name);
          if (targetSlot) equip[targetSlot] = g.uid;
        } else if (typeof val === "string" && ITEMS[val]?.type === "equip") {
          // 3A 구버전 세이브(문자열 장비명) → gearBag 인스턴스 자동 생성 + acc→bracer/pendant 이관
          const targetSlot = getItemSlot(val);
          if (!targetSlot) continue;
          const inst = normalizeGearInst({ name: val, grade: ITEMS[val].grade || "common", prefixId:null, refine:0 }, tempMeta);
          if (inst) {
            seenUids.add(inst.uid);
            gearBag.push(inst);
            equip[targetSlot] = inst.uid;
          }
        }
      }
    }

    // 구버전 인벤토리 장비 자동 이관 (인벤토리 상한 초과분은 정련석으로 환원)
    for (const eqName of legacyEquipQueue) {
      if (gearBag.length < (SALVAGE_RULES.maxGearBag || 120)) {
        const inst = normalizeGearInst({ name: eqName, grade: ITEMS[eqName].grade || "common", prefixId:null, refine:0 }, tempMeta);
        if (inst) { seenUids.add(inst.uid); gearBag.push(inst); }
      } else {
        const stAdd = ITEM_GRADES[ITEMS[eqName].grade || "common"]?.stone || 1;
        inv["정련석"] = (inv["정련석"] || 0) + stAdd;
      }
    }

    const roomId = ROOMS[p.roomId] ? p.roomId : d.roomId;
    const realmId = Math.max(0, Math.min(REALMS.length - 1, Number(p.realmId) || 0));
    const autoSkillId = p.autoSkillId === "none" || (SKILLS[p.autoSkillId] && sk[p.autoSkillId]?.unlocked && SKILLS[p.autoSkillId].type !== "heal" && SKILLS[p.autoSkillId].type !== "qinggong") ? p.autoSkillId : "samjae_sword";
    let activeQinggongId = "none";
    if (p.activeQinggongId === undefined) {
      activeQinggongId = sk.chosangbi?.unlocked ? "chosangbi" : "none";
    } else if (p.activeQinggongId !== "none" && SKILLS[p.activeQinggongId]?.type === "qinggong" && sk[p.activeQinggongId]?.unlocked) {
      activeQinggongId = p.activeQinggongId;
    }
    const autoPotionPct = p.autoPotionPct === undefined ? 40 : Math.max(0, Math.min(80, Math.round(Number(p.autoPotionPct) || 0)));

    const sf = { ...defaultStoryFlags(), ...(p.storyFlags && typeof p.storyFlags === "object" ? p.storyFlags : {}) };
    const pinnedGearUid = p.pinnedGearUid && gearBag.some((g) => g.uid === p.pinnedGearUid) ? p.pinnedGearUid : null;

    const merged = {
      ...d,
      schemaVersion: SCHEMA_VERSION,
      version: APP_VERSION,
      roomId,
      level: Math.max(1, Math.min(MAX_LEVEL, Math.floor(Number(p.level) || (REALMS[realmId]?.reqLv || 1)))),
      realmId,
      exp: Math.max(0, Math.min(expToNextLevel(Math.max(1, Math.min(MAX_LEVEL, Math.floor(Number(p.level) || (REALMS[realmId]?.reqLv || 1))))), Number(p.exp) || 0)),
      expBank: Math.max(0, Number(p.expBank) || 0),
      maxLvRewarded: !!p.maxLvRewarded,
      apexRank: Math.max(0, Math.min(MAX_LV_CFG.apex.maxRank || 20, Math.floor(Number(p.apexRank) || 0))),
      apexExp: Math.max(0, Number(p.apexExp) || 0),
      rebirthCount: Math.max(0, Math.min(WT_CFG.maxTierCap || 99, Math.floor(Number(p.rebirthCount) || 0))),
      rebirthPoints: Math.max(0, Math.floor(Number(p.rebirthPoints) || 0)),
      maxWorldTier: Math.max(Math.max(0, Math.floor(Number(p.rebirthCount) || 0)), Math.min(WT_CFG.maxTierCap || 99, Math.floor(Number(p.maxWorldTier) || 0))),
      worldTier: Math.max(0, Math.min(Math.max(Math.floor(Number(p.rebirthCount) || 0), Math.floor(Number(p.maxWorldTier) || 0), 0), Math.floor(Number(p.worldTier) || 0))),
      rebirthPerks: {
        atk:  Math.max(0, Math.min(50, Math.floor(Number(p.rebirthPerks?.atk) || 0))),
        def:  Math.max(0, Math.min(40, Math.floor(Number(p.rebirthPerks?.def) || 0))),
        exp:  Math.max(0, Math.min(40, Math.floor(Number(p.rebirthPerks?.exp) || 0))),
        luck: Math.max(0, Math.min(40, Math.floor(Number(p.rebirthPerks?.luck) || 0)))
      },
      bestInfiniteFloor: Math.max(0, Math.min(INF_TOWER_CAP, Math.floor(Number(p.bestInfiniteFloor) || 0))),
      naegi: Math.max(0, Math.floor(Number(p.naegi) || 0)),
      permHp: Math.max(0, Number(p.permHp) || 0),
      permMp: Math.max(0, Number(p.permMp) || 0),
      permAtk: Math.max(0, Number(p.permAtk) || 0),
      silver: Math.max(0, Number(p.silver) || 0),
      insuranceSilver: Math.max(0, Number(p.insuranceSilver) || 0),
      insuranceCount: Math.max(0, Number(p.insuranceCount) || 0),
      autoSkillId,
      activeQinggongId,
      autoHunt: false,
      autoPotionPct,
      autoSalvageEquip: p.autoSalvageEquip !== undefined ? !!p.autoSalvageEquip : !!SALVAGE_RULES.autoSalvageEquipDefault,
      autoSalvage12Star: p.autoSalvage12Star !== undefined ? !!p.autoSalvage12Star : !!SALVAGE_RULES.autoSalvage12StarDefault,
      fsm: "IDLE",
      sect: SECTS[p.sect] ? p.sect : "none",
      visitedRooms: Array.isArray(p.visitedRooms) && p.visitedRooms.length ? p.visitedRooms.filter((id) => ROOMS[id]) : [roomId],
      visitedEdges: Array.isArray(p.visitedEdges) ? p.visitedEdges.filter((k) => typeof k === "string" && k.includes("--")) : [],
      equip,
      gearBag,
      nextUid: tempMeta.nextUid,
      pinnedGearUid,
      inventory: inv,
      kills: p.kills && typeof p.kills === "object" ? { ...p.kills } : {},
      flags: p.flags && typeof p.flags === "object" ? { ...p.flags } : {},
      storyFlags: sf,
      clueLog: Array.isArray(p.clueLog) ? p.clueLog.slice(-40) : [],
      endings: Array.isArray(p.endings) ? [...new Set(p.endings)] : [],
      activeTitle: typeof p.activeTitle === "string" ? p.activeTitle : "",
      demonPassive: p.demonPassive === "evil" || p.demonPassive === "ortho" ? p.demonPassive : null,
      pityCounts: p.pityCounts && typeof p.pityCounts === "object" ? { ...p.pityCounts } : {},
      evolveTasks: {
        comboHit: Math.max(0, Math.floor(Number(p.evolveTasks?.comboHit) || 0)),
        counter: Math.max(0, Math.floor(Number(p.evolveTasks?.counter) || 0)),
        bossHit: Math.max(0, Math.floor(Number(p.evolveTasks?.bossHit) || 0))
      },
      taint: Math.max(0, Math.min(100, Math.round(Number(p.taint) || 0))),
      jucheonGauge: Math.max(0, Math.min(100, Math.round(Number(p.jucheonGauge) || 0))),
      bloodlust: Math.max(0, Math.min(15, Math.round(Number(p.bloodlust) || 0))),
      quests: p.quests && typeof p.quests === "object" ? { ...p.quests } : {},
      searched: p.searched && typeof p.searched === "object" ? { ...p.searched } : {},
      tower: (() => {
        const rbCnt = Math.max(0, Math.floor(Number(p.rebirthCount) || 0));
        const twCap = rbCnt >= 1 ? INF_TOWER_CAP : MAX_TOWER_FLOOR;
        const mc = Math.max(0, Math.min(twCap, Math.floor(Number(p.tower?.maxClearedFloor) || 0)));
        let mu = Math.max(1, Math.min(twCap, Math.floor(Number(p.tower?.maxUnlocked) || 1)));
        if (mc >= 100 && mu < 101) mu = 101;
        if (rbCnt >= 1 && mc >= 150 && mu < 151) mu = 151;
        return {
          floor: Math.max(1, Math.min(twCap, Math.floor(Number(p.tower?.floor) || 1))),
          maxUnlocked: mu,
          maxClearedFloor: mc,
          killsOnFloor: Math.max(0, Math.floor(Number(p.tower?.killsOnFloor) || 0)),
          best100Kills: Math.max(0, Math.floor(Number(p.tower?.best100Kills) || 0)),
          best150Kills: Math.max(0, Math.floor(Number(p.tower?.best150Kills) || 0)),
          autoClimb: !!p.tower?.autoClimb
        };
      })(),
      skills: sk
    };
    if (isLegacy) merged._migratedFrom = p.version || "v9";
    merged.lastActiveAt = Number(p.lastActiveAt) || Date.now();
    merged.wasAutoHunting = !!p.wasAutoHunting;
    merged.silverRebalancedV113 = !!p.silverRebalancedV113;
    if (!merged.silverRebalancedV113) {
      if (merged.silver > 1000000) {
        const oldSil = merged.silver;
        merged.silver = Math.min(3000000, Math.round(1000000 + Math.sqrt(oldSil - 1000000) * 12));
        pendingSilverNotice = `✦ [은자 경제 보정] 과다 누적 은량 ${fmtShort(oldSil)}냥 → ${fmtShort(merged.silver)}냥 (1회 자동 보정)`;
      }
      merged.silverRebalancedV113 = true;
    }
    const stats = calcStats(merged);
    merged.hp = Math.max(1, Math.min(stats.maxHp, Number(p.hp) ?? stats.maxHp));
    merged.mp = Math.max(0, Math.min(stats.maxMp, Number(p.mp) ?? stats.maxMp));
    return merged;
  }

  let qinggongSuspended = false;
  function getQinggongInfo(st, ignoreSuspend = false) {
    const id = st?.activeQinggongId;
    if (!id || id === "none") return null;
    const sk = SKILLS[id];
    const skSt = st.skills?.[id];
    if (!sk || sk.type !== "qinggong" || !skSt?.unlocked) return null;
    if (!ignoreSuspend && state && st === state && qinggongSuspended) return null;
    const forms = unlockedForms(sk, skSt.star);
    const form = forms[forms.length - 1] || sk.forms[0];
    const sect = SECTS[st.sect] || SECTS.none;
    const alignMult = (sk.align === sect.side || sk.align === "both") ? 1.15 : 1.0;
    return {
      sk, skSt, form,
      dodge: (form.dodge || 0) * alignMult * (1 + (skSt.transcend || 0) * 0.04),
      flee: form.flee || 0,
      recall: form.recall || 0,
      graceMs: form.graceMs || 0,
      mpCost: form.mp ?? sk.mpCost ?? 4
    };
  }

  function getGearByUid(st, uid) {
    if (!uid || !st?.gearBag) return null;
    return st.gearBag.find((g) => g.uid === uid) || null;
  }

  function getPrefixObj(prefixId) {
    if (!prefixId) return null;
    return ITEM_PREFIXES.find((p) => p.id === prefixId) || null;
  }

  function getGearDisplayName(inst) {
    if (!inst) return "";
    const px = getPrefixObj(inst.prefixId);
    const refTxt = inst.refine > 0 ? ` +${inst.refine}` : "";
    return `${px ? `${px.name} ` : ""}${inst.name}${refTxt}`;
  }

  function calcGearStats(inst) {
    const empty = { atk:0, def:0, maxHp:0, maxMp:0, dodge:0, breakPower:0, detonatePct:0, taintResist:0, jucheonMult:0, counterBonus:0, expBonus:0, dropBonus:0, waveHaste:0, sealResist:0, lowHpDmg:0, cleanseBonus:0, reflectResist:0, undeadDmg:0, critDmg:0, drainBonus:0, transcendDmg:0 };
    if (!inst) return empty;
    const it = ITEMS[inst.name];
    if (!it || it.type !== "equip") return empty;
    const eqMult = Math.max(1, REALMS[it.reqRealm || 0]?.statMult || 1);
    const gMeta = ITEM_GRADES[inst.grade] || ITEM_GRADES.common;
    const refMult = 1 + (inst.refine || 0) * (REFINE_CONFIG.statPerLevel || 0.08);
    const px = getPrefixObj(inst.prefixId);
    const atkMult = gMeta.mult * refMult * (1 + (px?.atkPct || 0));
    const defMult = gMeta.mult * refMult * (1 + (px?.defPct || 0));
    const hpMult = gMeta.mult * refMult * (1 + (px?.hpPct || 0));
    return {
      atk: Math.round((it.atk || 0) * eqMult * atkMult),
      def: Math.round((it.def || 0) * eqMult * defMult),
      maxHp: Math.round((it.maxHp || 0) * eqMult * hpMult),
      maxMp: Math.round((it.maxMp || 0) * eqMult * hpMult),
      dodge: (it.dodge || 0) + (px?.dodge || 0),
      breakPower: (it.breakPower || 0) + (px?.breakPower || 0),
      detonatePct: (it.detonatePct || 0) + (px?.detonatePct || 0),
      taintResist: (it.taintResist || 0) + (px?.taintResist || 0),
      jucheonMult: (it.jucheonMult || 0) + (px?.jucheonMult || 0),
      counterBonus: (it.counterBonus || 0) + (px?.counterBonus || 0),
      expBonus: (it.expBonus || 0) + (px?.expBonus || 0),
      dropBonus: (it.dropBonus || 0) + (px?.dropBonus || 0),
      waveHaste: it.waveHaste || 0,
      sealResist: it.sealResist || 0,
      lowHpDmg: it.lowHpDmg || 0,
      cleanseBonus: it.cleanseBonus || 0,
      reflectResist: it.reflectResist || 0,
      undeadDmg: it.undeadDmg || 0,
      critDmg: (it.critDmg || 0) + (px?.critDmg || 0),
      drainBonus: (it.drainBonus || 0) + (px?.drainBonus || 0),
      transcendDmg: (it.transcendDmg || 0) + (px?.transcendDmg || 0)
    };
  }

  function calcSetCounts(st) {
    const counts = {};
    for (const slot of SLOT_ORDER) {
      const inst = getGearByUid(st, st.equip?.[slot]);
      const setId = inst ? ITEMS[inst.name]?.setId : null;
      if (setId && ITEM_SETS[setId]) counts[setId] = (counts[setId] || 0) + 1;
    }
    return counts;
  }

  function calcSetBonuses(st) {
    const counts = calcSetCounts(st);
    const out = { taintResist:0, undeadDmg:0, breakPower:0, jucheonMult:0, detonatePct:0, sealResist:0, lowHpDmg:0, dropBonus:0, cleanseBonus:0, reflectResist:0, atkPct:0, defPct:0, critDmg:0, drainBonus:0, transcendDmg:0 };
    for (const [setId, cnt] of Object.entries(counts)) {
      const def = ITEM_SETS[setId];
      if (!def) continue;
      if (cnt >= 2 && def.b2) {
        for (const [k, v] of Object.entries(def.b2)) out[k] = (out[k] || 0) + v;
      }
      if (cnt >= 4 && def.b4) {
        for (const [k, v] of Object.entries(def.b4)) out[k] = (out[k] || 0) + v;
      }
    }
    return { counts, bonuses: out };
  }

  function calcCodexBonuses(st) {
    const counts = { sword:0, fist:0, finger:0, qi:0, step:0 };
    const bonuses = { detonatePct:0, breakPower:0, critDmg:0, jucheonMult:0, counterBonus:0 };
    for (const [id, sk] of Object.entries(SKILLS)) {
      const s = st.skills?.[id];
      if (s?.unlocked && s.star >= MAX_SKILL_STAR) {
        const cat = sk.category || "qi";
        counts[cat] = (counts[cat] || 0) + 1;
      }
    }
    for (const [cat, meta] of Object.entries(CODEX_BONUS)) {
      const c = counts[cat] || 0;
      let val = 0;
      if (c >= 5) val = meta.tiers[2] || 0;
      else if (c >= 3) val = meta.tiers[1] || 0;
      else if (c >= 1) val = meta.tiers[0] || 0;
      bonuses[meta.stat] = (bonuses[meta.stat] || 0) + val;
    }
    return { counts, bonuses };
  }

  function canEquipGear(inst, st) {
    if (!inst || !ITEMS[inst.name] || ITEMS[inst.name].type !== "equip") return { ok:false, reason:"유효하지 않은 장비" };
    const req = ITEMS[inst.name].reqRealm ?? 0;
    if ((st.rebirthCount || 0) < 1 && (st.realmId || 0) < req) {
      return { ok:false, reqRealm:req, reason:`${REALMS[req].name.split("(")[0]} 이상 필요` };
    }
    return { ok:true, reqRealm:req, reason:"" };
  }

  function calcStats(st) {
    const realm = REALMS[st.realmId] || REALMS[0];
    const mult = realm.statMult || 1.0;
    const lvEff = Math.max(0, (st.level || 1) - 1);
    const naegi = st.naegi || 0;

    let maxHp = realm.maxHp + Math.round(lvEff * 12 * mult) + Math.round((st.permHp || 0) * mult);
    let maxMp = realm.maxMp + Math.round(lvEff * 8 * mult) + Math.round(naegi * 15 * mult) + Math.round((st.permMp || 0) * mult);
    let atk = realm.atkBonus + Math.round(lvEff * 1.1 * mult) + Math.round(naegi * 0.4 * mult) + Math.round((st.permAtk || 0) * mult);
    let def = realm.defBonus + Math.round(lvEff * 0.45 * mult);
    let dodge = 0.08;
    let breakPower = 10 + (st.realmId || 0) * 12;
    let detonatePct = 0, taintResist = 0, jucheonMult = 0, counterBonus = 0;
    let expBonus = 0, dropBonus = 0, waveHaste = 0, sealResist = 0, lowHpDmg = 0;
    let cleanseBonus = 0, reflectResist = 0, undeadDmg = 0;
    let critDmg = 0, drainBonus = 0, transcendDmg = 0;

    for (const slot of SLOT_ORDER) {
      const inst = getGearByUid(st, st.equip?.[slot]);
      if (!inst) continue;
      const gs = calcGearStats(inst);
      atk += gs.atk; def += gs.def; maxHp += gs.maxHp; maxMp += gs.maxMp;
      dodge += gs.dodge; breakPower += gs.breakPower; detonatePct += gs.detonatePct;
      taintResist += gs.taintResist; jucheonMult += gs.jucheonMult; counterBonus += gs.counterBonus;
      expBonus += gs.expBonus; dropBonus += gs.dropBonus; waveHaste += gs.waveHaste;
      sealResist += gs.sealResist; lowHpDmg += gs.lowHpDmg; cleanseBonus += gs.cleanseBonus;
      reflectResist += gs.reflectResist; undeadDmg += gs.undeadDmg;
      critDmg += gs.critDmg || 0; drainBonus += gs.drainBonus || 0; transcendDmg += gs.transcendDmg || 0;
    }

    const sets = calcSetBonuses(st).bonuses;
    taintResist += sets.taintResist; undeadDmg += sets.undeadDmg; breakPower += sets.breakPower;
    jucheonMult += sets.jucheonMult; detonatePct += sets.detonatePct; sealResist += sets.sealResist;
    lowHpDmg += sets.lowHpDmg; dropBonus += sets.dropBonus; cleanseBonus += sets.cleanseBonus;
    reflectResist += sets.reflectResist;
    critDmg += sets.critDmg || 0; drainBonus += sets.drainBonus || 0; transcendDmg += sets.transcendDmg || 0;
    if (sets.atkPct) atk = Math.round(atk * (1 + sets.atkPct));
    if (sets.defPct) def = Math.round(def * (1 + sets.defPct));

    const codex = calcCodexBonuses(st).bonuses;
    detonatePct += codex.detonatePct; breakPower += codex.breakPower;
    jucheonMult += codex.jucheonMult; counterBonus += codex.counterBonus;
    critDmg += codex.critDmg || 0;

    if (st.demonPassive === "evil") atk = Math.round(atk * 1.10);
    if (st.demonPassive === "ortho") counterBonus += 0.05;

    const maxLv = getMaxLvBonus(st);
    const rb = getRebirthBonuses(st);
    if (maxLv.active) jucheonMult += maxLv.jucheonAdd;
    maxHp = Math.round(maxHp * rb.hpMult);

    const qg = getQinggongInfo(st);
    const maxDodge = qg ? ((qg.skSt?.transcend || 0) > 0 ? 0.72 : 0.68) : 0.45;
    if (qg) dodge += qg.dodge;

    const safe = (v, fb = 0) => (Number.isFinite(v) ? v : fb);
    return {
      maxHp: Math.max(50, Math.round(safe(maxHp, 110))),
      maxMp: Math.max(20, Math.round(safe(maxMp, 70))),
      atk: Math.max(1, Math.round(safe(atk, 8))),
      def: Math.max(0, Math.round(safe(def, 3))),
      dodge: Math.min(maxDodge, Math.max(0, safe(dodge, 0.08))),
      breakPower: Math.round(safe(breakPower, 10)),
      detonatePct: safe(detonatePct, 0),
      taintResist: Math.min(0.75, safe(taintResist, 0)),
      jucheonMult: safe(jucheonMult, 0),
      counterBonus: safe(counterBonus, 0),
      critDmg: safe(critDmg, 0),
      drainBonus: safe(drainBonus, 0),
      transcendDmg: safe(transcendDmg, 0),
      expBonus: safe(expBonus, 0),
      dropBonus: safe(dropBonus, 0),
      waveHaste: Math.min(0.35, safe(waveHaste, 0)),
      sealResist: Math.min(0.80, safe(sealResist, 0)),
      lowHpDmg: safe(lowHpDmg, 0),
      cleanseBonus: safe(cleanseBonus, 0),
      reflectResist: Math.min(0.80, safe(reflectResist, 0)),
      undeadDmg: safe(undeadDmg, 0),
      maxLvActive: maxLv.active,
      maxLvDmgMult: maxLv.dmgMult,
      rbAtkMult: rb.atkMult,
      rbExpMult: rb.expMult,
      rbLuckMult: rb.luckMult,
      outDmgMult: +(maxLv.dmgMult * rb.atkMult).toFixed(2),
      dmgTakenMult: +(maxLv.dmgTakenMult * rb.dmgTakenMult).toFixed(3),
      apexRank: maxLv.apexRank,
      apexPct: maxLv.apexPct,
      qgActive: !!qg, mult
    };
  }

  // v9.3 절정 이상 데미지 상향 & 중후반 몹 체력 밸런싱 (_v10Direct 신규 보스 제외)
  function getRealmDmgBoost(realmId) {
    if (realmId >= 3) return 2.8;
    if (realmId === 2) return 2.2;
    if (realmId === 1) return 1.6;
    return 1.25;
  }

  function applyV93MonsterBalance() {
    for (const m of Object.values(MONSTERS)) {
      if (!m || m._v93Scaled || m._v10Direct) continue;
      m._v93Scaled = true;
      if (m.tier >= 4) m.hp = Math.round(m.hp * 2.0);
      else if (m.tier === 3) m.hp = Math.round(m.hp * 1.8);
      else if (m.tier === 2) m.hp = Math.round(m.hp * 1.35);
    }
  }

  // v10.0 경험치 획득 (톱니바퀴형 + 살기 보너스 + 장비 EXP% + 원만 소프트 캡 주천 저장고)
  function getMaxExpBank(realmId) {
    const next = REALMS[realmId + 1];
    if (!next) return 0;
    const span = Math.max(1, (REALMS[realmId + 2]?.reqLv || next.maxLv || MAX_LEVEL) - next.reqLv);
    return Math.round(next.tierBaseExp * 1.185 * span * 0.15);
  }

  function getRebirthBonuses(st = state) {
    const pk = st?.rebirthPerks || {};
    const a = Math.max(0, Math.floor(Number(pk.atk) || 0));
    const d = Math.max(0, Math.floor(Number(pk.def) || 0));
    const e = Math.max(0, Math.floor(Number(pk.exp) || 0));
    const l = Math.max(0, Math.floor(Number(pk.luck) || 0));
    return {
      atkMult: +(1 + a * 0.15).toFixed(2),
      hpMult: +(1 + d * 0.10).toFixed(2),
      dmgTakenMult: +Math.max(0.60, 1 - d * 0.01).toFixed(2),
      expMult: +(1 + e * 0.25).toFixed(2),
      luckMult: +(1 + l * 0.15).toFixed(2)
    };
  }

  function getTowerMaxAllowedFloor() {
    return (state?.rebirthCount || 0) >= (TOWER_CONFIG.rebirthUnlock151 || 1) ? INF_TOWER_CAP : MAX_TOWER_FLOOR;
  }

  function makeEnemyInst(slot, mId, tier = null) {
    const m = MONSTERS[mId];
    const wt = Math.max(0, Math.min(WT_CFG.maxTierCap || 99, tier !== null ? tier : (state?.worldTier || 0)));
    if (!m) return { slot, mId, maxHp:1, hp:1, atk:1, exp:1, silver:0, worldTier:wt, phase2:false, turn:0, charging:false, shield:0, shieldFlags:{}, respawnAt:0, reflectStopTurns:0 };
    const maxHp = safeInt(m.hp * WT_CFG.hpMult(wt));
    return {
      slot, mId, maxHp, hp: maxHp,
      atk: safeInt(m.atk * WT_CFG.atkMult(wt)),
      exp: safeInt(m.exp * WT_CFG.expMult(wt)),
      silver: Math.min(8e15, Math.max(0, Math.round(m.silver * WT_CFG.silverMult(wt)))),
      worldTier: wt,
      phase2:false, turn:0, charging:false, shield:0, shieldFlags:{}, respawnAt:0, reflectStopTurns:0
    };
  }

  const eMaxHp  = (e, m) => e?.maxHp || m?.hp || 1;
  const eAtk    = (e, m) => e?.atk || m?.atk || 1;
  const eExp    = (e, m) => e?.exp || m?.exp || 1;
  const eSilver = (e, m) => (e?.silver !== undefined ? e.silver : (m?.silver || 0));

  const SILVER_BASE_BY_TIER = [3, 8, 18, 36, 68, 120, 210, 350, 560, 950, 1600, 2600];
  const SILVER_RANK_MULT = { r1:0.65, r2:0.80, r3:0.95, r4:1.10, r5:1.30, r6:1.55, r7:1.85 };

  function calcRealisticSilver(e, m, room, twCfg, deterministic = false) {
    if (!m) return 0;
    const isBoss = !!m.isBoss;
    const isStoryBoss = !!m.isStoryBoss || e?.mId === "boss" || e?.mId === "jiangshi_king";
    let base = 0;

    if (m.isTowerMob) {
      const fl = Math.max(1, m.towerFloor || state?.tower?.floor || 1);
      base = fl <= 100
        ? Math.round(3 * Math.pow(1.055, fl - 1))
        : Math.round(600 * Math.pow(1.032, Math.min(fl - 100, 80)));
      base *= isBoss ? 4.0 : 1.0;
    } else {
      const rt = Math.max(0, Math.min(SILVER_BASE_BY_TIER.length - 1, mobRealmTier(m)));
      const rankMatch = /_(r[1-7])$/.exec(e?.mId || "");
      const rkMult = isStoryBoss ? 4.5 : isBoss ? 4.0 : (rankMatch ? (SILVER_RANK_MULT[rankMatch[1]] || 1.0) : 1.0);
      base = SILVER_BASE_BY_TIER[rt] * rkMult;
    }

    if (twCfg?.isEndless && !isBoss) base *= 0.15;
    else if ((room?.expMult || 1) > 1) base *= 0.25;
    else if (room?.horde && !isBoss) base *= 0.40;

    const wt = e?.worldTier || state?.worldTier || 0;
    base *= (1 + Math.min(2.0, wt * 0.15));

    const diff = (state?.realmId || 0) - mobRealmTier(m);
    if (!isBoss && diff >= 3) base *= 0.25;
    else if (!isBoss && diff === 2) base *= 0.50;

    const rand = deterministic ? 1.0 : (0.85 + Math.random() * 0.30);
    const cap = isBoss ? 50000 : 10000;
    return Math.min(cap, Math.max(1, Math.round(base * rand)));
  }

  function getBalancedTowerFirstClear(floor) {
    const raw = TOWER_FIRST_CLEAR(floor);
    if (!raw) return { exp:0, silver:0, items:[] };
    const f = Math.max(1, Math.min(INF_TOWER_CAP, Math.floor(Number(floor) || 1)));
    const isBoss = (f % 10 === 0 || f === 115 || f === 135);
    const silBase = f <= 100
      ? Math.round(80 * Math.pow(1.06, f - 1))
      : Math.round(25000 * Math.pow(1.028, Math.min(f - 100, 80)));
    return { ...raw, silver: Math.min(200000, Math.round(silBase * (isBoss ? 2.5 : 1.0))) };
  }
  const eName   = (e, m) => ((e?.worldTier || 0) > 0 ? `[${e.worldTier}차]` : "") + (m?.name || e?.mId || "적");

  function getMaxLvBonus(st = state) {
    const lv = st?.level || 1;
    const active = lv >= (MAX_LV_CFG.reqLevel || MAX_LEVEL);
    const maxRank = MAX_LV_CFG.apex?.maxRank || 20;
    const apexRank = active ? Math.max(0, Math.min(maxRank, Math.floor(Number(st?.apexRank) || 0))) : 0;
    const apexPct = apexRank * (MAX_LV_CFG.apex?.perRankDmgPct || 0.05);
    const baseMult = active ? (MAX_LV_CFG.dmgMult || 5.0) : 1.0;
    return {
      active,
      baseMult,
      dmgMult: active ? +(baseMult * (1 + apexPct)).toFixed(2) : 1.0,
      dmgTakenMult: active ? (MAX_LV_CFG.dmgTakenMult || 0.85) : 1.0,
      jucheonAdd: active ? (MAX_LV_CFG.jucheonAdd || 0.25) : 0,
      apexRank,
      apexPct
    };
  }

  function getApexNeedExp(rank) {
    const ap = MAX_LV_CFG.apex;
    if ((rank || 0) >= (ap.maxRank || 20)) return ap.overflowExp || 250000000000;
    return (ap.baseExp || 100000000000) + Math.max(0, rank || 0) * (ap.stepExp || 25000000000);
  }

  function checkAndGrantMaxLvReward(silent = false) {
    if ((state.level || 1) < (MAX_LV_CFG.reqLevel || MAX_LEVEL)) return false;
    if (state.maxLvRewarded) return false;
    state.maxLvRewarded = true;
    state.activeTitle = MAX_LV_CFG.title || "만고절대자";
    const rewardSil = Math.min(300000, MAX_LV_CFG.firstSilver || 300000);
    state.silver += rewardSil;
    const got = [`은량 +${fmtShort(rewardSil)}냥`];
    for (const it of (MAX_LV_CFG.firstItems || [])) {
      if (ITEMS[it.name]) {
        addItem(it.name, it.qty || 1, { fromDrop:false, silent:true });
        got.push(`${it.name} ×${it.qty || 1}`);
      }
    }
    if (!silent) {
      playSfx("heal");
      triggerEffect("flash-gold");
      log(`════════════════════════════════`, "line-gold");
      log(`👑 [만렙 각성!! Lv.${fmtNum(MAX_LEVEL)} ${state.activeTitle}] 최종 피해 ×${(MAX_LV_CFG.dmgMult || 5.0).toFixed(1)}배 · 받는 피해 -15% · 주천 충전 +25% 영구 개방!`, "line-bt-done");
      log(`  ★ 최초 만렙 기념 보상: ${got.join(", ")}`, "line-gold");
      log(`  ↳ 이후 획득 경험치는 [극의 정진](최대 20단 · 피해 추가 +100%) 및 재료 환원으로 누적됩니다.`, "line-bt");
      log(`════════════════════════════════`, "line-gold");
    }
    return true;
  }

  function applyApexExp(add, silent = false) {
    if (add <= 0) return 0;
    const ap = MAX_LV_CFG.apex;
    const maxR = ap.maxRank || 20;
    state.apexExp = (state.apexExp || 0) + add;
    let steps = 0;
    while (steps < 10) {
      const curR = state.apexRank || 0;
      const need = getApexNeedExp(curR);
      if (state.apexExp < need) break;
      state.apexExp -= need;
      steps += 1;
      const lm = getRebirthBonuses(state).luckMult;
      if (curR < maxR) {
        state.apexRank = curR + 1;
        const rw = ap.rankRewards || { stones:20, shards:15, awaken:3 };
        const rs = Math.round(rw.stones * lm), rh = Math.round(rw.shards * lm), ra = Math.round(rw.awaken * lm);
        state.inventory["정련석"] = (state.inventory["정련석"] || 0) + rs;
        state.inventory["무학심득"] = (state.inventory["무학심득"] || 0) + rh;
        state.inventory["초월각성석"] = (state.inventory["초월각성석"] || 0) + ra;
        if (!silent) {
          playSfx("heal");
          triggerEffect("flash-gold");
          const b = getMaxLvBonus(state);
          log(`🌟 [극의 정진 ${state.apexRank}/${maxR}단!] 피해 +5% 누적(만렙배율 ×${b.dmgMult.toFixed(2)}) · 각성석 +${ra}, 심득 +${rh}, 정련석 +${rs}`, "line-bt-done");
        }
      } else {
        const rw = ap.overflowRewards || { stones:30, shards:20, awaken:5 };
        const rs = Math.round(rw.stones * lm), rh = Math.round(rw.shards * lm), ra = Math.round(rw.awaken * lm);
        state.inventory["정련석"] = (state.inventory["정련석"] || 0) + rs;
        state.inventory["무학심득"] = (state.inventory["무학심득"] || 0) + rh;
        state.inventory["초월각성석"] = (state.inventory["초월각성석"] || 0) + ra;
        if (!silent) {
          playSfx("heal");
          log(`♻ [정진 환원] 초과 경험치 결실! 각성석 +${ra}, 심득 +${rh}, 정련석 +${rs}`, "line-gold");
        }
      }
    }
    return steps;
  }

  function gainExp(amt, silent = false, skipMult = false) {
    const st = calcStats(state);
    const blMult = skipMult ? 1.0 : (1 + (state.bloodlust || 0) * 0.03);
    const eqMult = skipMult ? 1.0 : (1 + (st.expBonus || 0));
    const rbExp = skipMult ? 1.0 : (st.rbExpMult || 1.0);
    const add = Math.max(0, Math.round(amt * blMult * eqMult * rbExp));
    if (!add) return 0;

    // 만렙 도달 상태면 극의 정진 게이지로 자동 전환
    if (state.level >= MAX_LEVEL) {
      checkAndGrantMaxLvReward(silent);
      applyApexExp(add, silent);
      return 0;
    }

    const nextRealm = REALMS[state.realmId + 1];
    const softCapLv = nextRealm ? (nextRealm.reqLv - 1) : MAX_LEVEL;

    if (state.level >= softCapLv && nextRealm) {
      const capBank = getMaxExpBank(state.realmId);
      const prevBank = state.expBank || 0;
      if (prevBank < capBank) {
        state.expBank = Math.min(capBank, prevBank + add);
        if (!silent && prevBank === 0) {
          log(`✦ [주천 저장고 적립] 현재 경지 원만(Lv.${fmtNum(softCapLv)}) 도달! 초과 경험치는 돌파 후 일괄 해방됩니다.`, "line-bt");
        }
      }
      return 0;
    }

    state.exp += add;
    const startLv = state.level;
    const lvCapPerTick = skipMult ? 600 : 20;
    let gainedLv = 0;
    while (gainedLv < lvCapPerTick && state.level < softCapLv) {
      const need = expToNextLevel(state.level);
      if (state.exp < need) break;
      state.exp -= need;
      state.level += 1;
      gainedLv += 1;
    }
    if (state.level >= MAX_LEVEL) {
      const overApex = state.exp;
      state.exp = 0;
      checkAndGrantMaxLvReward(silent);
      if (overApex > 0) applyApexExp(overApex, silent);
    } else if (state.level >= softCapLv && nextRealm && state.exp > expToNextLevel(state.level)) {
      const overflow = state.exp - expToNextLevel(state.level);
      state.exp = expToNextLevel(state.level);
      state.expBank = Math.min(getMaxExpBank(state.realmId), (state.expBank || 0) + overflow);
    } else if (!skipMult && gainedLv >= lvCapPerTick) {
      const capExp = expToNextLevel(state.level) * 2;
      if (state.exp > capExp) state.exp = capExp;
    }

    if (gainedLv > 0) {
      const ns = calcStats(state);
      state.hp = ns.maxHp;
      state.mp = ns.maxMp;
      if (!silent) {
        playSfx("heal");
        triggerEffect("flash-gold");
        const stage = getRealmSubStage(state.level, state.realmId);
        log(`★ [레벨 업!] Lv.${fmtNum(startLv)} → Lv.${fmtNum(state.level)} (+${gainedLv} · ${stage}) 기혈 ${fmtShort(ns.maxHp)} · 내공 ${fmtShort(ns.maxMp)} · 공격 ${fmtShort(ns.atk)}`, "line-levelup");
      }
      if (nextRealm && state.level >= nextRealm.reqLv - 1) {
        log(`✦ [경지 돌파 문턱!] Lv.${fmtNum(state.level)} 도달! '돌파'로 【${nextRealm.name}】 조건을 확인하세요!`, "line-bt-done");
      }
    }
    return gainedLv;
  }

  let state = null;
  state = (() => {
    try {
      const cur = localStorage.getItem(SAVE_KEY);
      if (cur) return mergeSave(JSON.parse(cur));
      for (const lk of LEGACY_SAVE_KEYS) {
        const legacy = localStorage.getItem(lk);
        if (legacy) {
          try { localStorage.setItem(`${lk}_backup`, legacy); } catch {}
          const ms = mergeSave(JSON.parse(legacy));
          migratedNotice = `✦ [세이브 자동 이관] ${lk} 데이터를 v10.0(8슬롯·12성·9경지) 구조로 이관했습니다. (원본 백업: ${lk}_backup)`;
          try { localStorage.setItem(SAVE_KEY, JSON.stringify(ms)); } catch {}
          return ms;
        }
      }
    } catch {}
    return defaultState();
  })();

  let roomEnemies = {};
  let cooldowns = {};
  let restTimer = null;
  let guardUntil = 0;
  let graceTimer = null;
  let graceSessionId = 0;
  let respawnWatchTimer = null;
  const AGGRO_GRACE_MS = 3500;
  let fullMapZoomPct = 100;
  let sideMapMode = "local"; // local | full
  let activeLeftTab = "quests"; // quests | equip | bag | skills | notes
  let lastAutoSelSig = "";
  let lastDestSelSig = "";
  let lastQgSelSig = "";
  let lastQuickSkillSig = "";
  let autoHuntTimer = null;
  let btTimers = [];
  let btSessionId = 0;
  let btStep = 0;
  let btTargetRealmId = -1;
  let btStageText = "";
  // v10.0 전조·연계·심마전·주천·탁기 상태 머신
  let telegraphState = null; // { enemy, m, pattern, timerId, deadline, fromAuto }
  let telegraphCooldown = 0; // 전조 최소 2턴 간격
  let isResolvingAction = false;
  let innerDemonSession = null; // 절정→초절정 돌파 심마전 전용 플래그
  let combatDebuff = { internalDmg:0, vulnerableTurns:0, stunTurns:0, defDrop:0 };
  let playerBuff = { daejucheonTurns:0, sojucheonReady:false, sealTurns:0, healBlockTurns:0, cheatDeathUsed:false, neungpaShieldCd:0 };
  let activeEquipFilter = "all";
  let activeSkillCatFilter = "all";
  // v10.2 무한의 탑 전용 타이머 & save 쓰로틀링
  let towerSpawnTimer = null;
  let towerClimbTimer = null;
  let towerClimbSessionId = 0;
  let pendingTowerRefillCount = 0;
  let lastTowerRefillLogAt = 0;
  let lastTowerHudRefreshAt = 0;
  let saveThrottleTimer = null;
  let saveDirty = false;

  function resetCombatRuntime() {
    if (telegraphState?.timerId) { clearTimeout(telegraphState.timerId); }
    telegraphState = null;
    telegraphCooldown = 0;
    isResolvingAction = false;
    innerDemonSession = null;
    combatDebuff = { internalDmg:0, vulnerableTurns:0, stunTurns:0, defDrop:0 };
    playerBuff = { daejucheonTurns:0, sojucheonReady:false, sealTurns:0, healBlockTurns:0, cheatDeathUsed:false, neungpaShieldCd:0 };
    renderTelegraphBar();
  }

  // v9.2 운기조식(소주천·대주천) 채널링 상태 및 경지·레벨별 내기 상한
  let medTimers = [];
  let medSessionId = 0;
  let medStep = 0;
  let medTotalSteps = 3;
  let medStageText = "";
  const REALM_NAEGI_CAP = [20, 60, 150, 350, 750, 1500, 3000, 5500, 9000, 16000, 28000, 48000];

  function getMaxNaegi(st) {
    const rId = Math.max(0, Math.min(REALM_NAEGI_CAP.length - 1, st.realmId || 0));
    const base = REALM_NAEGI_CAP[rId];
    const lvBonus = Math.floor((st.level || 1) * (1 + rId * 0.6));
    return base + lvBonus;
  }

  function clearMeditate(abortMsg = "") {
    medSessionId += 1;
    medTimers.forEach((t) => clearTimeout(t));
    medTimers = [];
    const wasActive = state.fsm === "MEDITATE";
    medStep = 0;
    medStageText = "";
    if (wasActive) {
      state.fsm = "IDLE";
      if (abortMsg) log(abortMsg, "line-warn");
    }
    return wasActive;
  }

  function startMeditate(sk, form, isAuto = false) {
    if (state.fsm === "MEDITATE") {
      if (!isAuto) log(`이미 운기조식 중입니다. (${medStageText} · '일어나'로 중단)`, "line-muted");
      return;
    }
    if (state.fsm === "COMBAT") return log("✖ 교전 중에는 운기조식을 펼칠 수 없습니다!", "line-combat");
    if (state.fsm === "GRACE") return log("✖ 선공 적들이 주시 중이라 가부좌를 틀 수 없습니다!", "line-combat");
    if (state.fsm === "BREAKTHROUGH") return log("운기 돌파 중입니다.", "line-muted");
    if (state.fsm === "REST") stopRest();

    const skSt = state.skills[sk.id];
    const sect = SECTS[state.sect] || SECTS.none;
    const mult = sect.healMult * (skSt.star >= 10 ? 1.15 : skSt.star >= 6 ? 1.05 : 1.0);
    // 자동사냥 중에는 소주천(3단계)만 수행, 수동 시 5성 이상 또는 이류 이상이면 대주천(6단계) 자동 연계
    const canDaejucheon = !isAuto && (skSt.star >= 5 || state.realmId >= 1);
    medTotalSteps = canDaejucheon ? 6 : 3;

    state.fsm = "MEDITATE";
    medStep = 1;
    medStageText = "소주천 · 단전호흡";
    const sid = ++medSessionId;
    const roomSnap = state.roomId;

    const scheduleMed = (delayMs, fn) => {
      const t = setTimeout(() => {
        if (sid !== medSessionId || state.roomId !== roomSnap || state.fsm !== "MEDITATE") return;
        fn();
      }, delayMs);
      medTimers.push(t);
    };

    const applyHealStep = (hpRatio, mpRatio) => {
      const ps = calcStats(state);
      const hpG = Math.max(12, Math.round(ps.maxHp * hpRatio * mult));
      const mpG = Math.max(16, Math.round(ps.maxMp * mpRatio * mult));
      state.hp = Math.min(ps.maxHp, state.hp + hpG);
      state.mp = Math.min(ps.maxMp, state.mp + mpG);
      return { hpG, mpG };
    };

    const applyNaegiGain = (baseAmt, phaseLabel) => {
      const cap = getMaxNaegi(state);
      const cur = state.naegi || 0;
      if (cur >= cap) {
        log(`  · [${phaseLabel}] 현재 경지의 단전이 가득 차(내기 ${fmtNum(cur)}/${fmtNum(cap)}) 기혈·내공 회복만 이루어졌습니다.`, "line-muted");
        return;
      }
      const add = Math.min(cap - cur, Math.max(1, Math.round(baseAmt * (1 + state.realmId * 0.4))));
      state.naegi = cur + add;
      log(`  ✦ [${phaseLabel} 내기 수련] 영구 내기 +${fmtNum(add)} (누적 ${fmtNum(state.naegi)}/${fmtNum(cap)})`, "line-naegi");
    };

    // 1단계 (0ms): 소주천 개시
    const h1 = applyHealStep(0.08, 0.12);
    playSfx("guard");
    log(`🌀 [소주천 개시 ${makeProgressGauge(1, medTotalSteps)}] 가부좌를 틀고 단전에 맑은 진기를 모읍니다… (기혈 +${fmtShort(h1.hpG)}, 내공 +${fmtShort(h1.mpG)})`, "line-heal");
    renderHUD(); save();

    // 2단계 (1500ms): 임독맥 순환
    scheduleMed(1500, () => {
      medStep = 2;
      medStageText = "소주천 · 임독맥 순환";
      const h2 = applyHealStep(0.10, 0.15);
      playSfx("qi");
      log(`🌀 [임독맥 순환 ${makeProgressGauge(2, medTotalSteps)}] 진기가 임맥과 독맥을 타고 부드럽게 흐릅니다… 음음음— (기혈 +${fmtShort(h2.hpG)}, 내공 +${fmtShort(h2.mpG)})`, "line-heal");
      renderHUD(); save();
    });

    // 3단계 (3000ms): 소주천 완성
    scheduleMed(3000, () => {
      medStep = 3;
      medStageText = "소주천 완성";
      const h3 = applyHealStep(0.12, 0.18);
      playSfx("heal");
      log(`✦ [소주천 완성 ${makeProgressGauge(3, medTotalSteps)}] 단전으로 진기가 회귀하며 기맥이 맑아졌습니다! (기혈 +${fmtShort(h3.hpG)}, 내공 +${fmtShort(h3.mpG)})`, "line-heal");
      applyNaegiGain(form.naegiGain || 2, "소주천");
      gainMastery(sk.id, 4);
      tryResumeQinggong();

      if (!canDaejucheon) {
        clearMeditate("");
        printPrompt();
      } else {
        log(`  ↳ (기운을 유지하면 대주천으로 이어집니다. 멈추려면 '일어나')`, "line-muted");
      }
      renderHUD(); save();
    });

    if (!canDaejucheon) return;

    // 4단계 (4500ms): 대주천 진입
    scheduleMed(4500, () => {
      medStep = 4;
      medStageText = "대주천 · 기경팔맥 개통";
      const h4 = applyHealStep(0.12, 0.18);
      playSfx("qi");
      log(`✨ [대주천 진입 ${makeProgressGauge(4, medTotalSteps)}] 진기가 기경팔맥과 십이정경으로 힘차게 퍼져나갑니다! (기혈 +${fmtShort(h4.hpG)}, 내공 +${fmtShort(h4.mpG)})`, "line-bt");
      renderHUD(); save();
    });

    // 5단계 (6000ms): 천지영기 합일
    scheduleMed(6000, () => {
      medStep = 5;
      medStageText = "대주천 · 천지영기 흡수";
      const h5 = applyHealStep(0.15, 0.22);
      playSfx("qi");
      log(`✨ [천지영기 합일 ${makeProgressGauge(5, medTotalSteps)}] 주위의 맑은 천지영기가 백회혈로 쏟아져 들어옵니다! (기혈 +${fmtShort(h5.hpG)}, 내공 +${fmtShort(h5.mpG)})`, "line-bt");
      renderHUD(); save();
    });

    // 6단계 (7500ms): 대주천 완성
    scheduleMed(7500, () => {
      medStep = 6;
      medStageText = "대주천 완성";
      const h6 = applyHealStep(0.20, 0.28);
      playSfx("heal");
      triggerEffect("flash-gold");
      log(`🌟 [대주천 완성 ${makeProgressGauge(6, medTotalSteps)}] 온몸의 기혈이 충만해지고 단전의 기해가 한층 깊어졌습니다! (기혈 +${fmtShort(h6.hpG)}, 내공 +${fmtShort(h6.mpG)})`, "line-gold");
      applyNaegiGain((form.naegiGain || 2) * 2, "대주천");
      gainMastery(sk.id, 6);
      tryResumeQinggong();
      clearMeditate("");
      printPrompt();
      renderHUD(); save();
    });
  }

  // ---------- 시차 공방 큐 & 세션 관리 ----------
  let combatSessionId = 0;
  let pendingTimeouts = [];

  function clearCombatQueue() {
    combatSessionId += 1;
    pendingTimeouts.forEach((t) => clearTimeout(t));
    pendingTimeouts = [];
  }

  function scheduleCombatStep(delayMs, fn) {
    const sid = combatSessionId;
    const roomSnap = state.roomId;
    const t = setTimeout(() => {
      if (sid !== combatSessionId || state.roomId !== roomSnap) return;
      fn();
    }, delayMs);
    pendingTimeouts.push(t);
  }

  function ensureTowerMonsters(floor) {
    if (!getTowerFloorConfig) return null;
    const cfg = getTowerFloorConfig(floor);
    MONSTERS[cfg.mobId] = cfg.mobDef;
    if (cfg.isBossFloor && cfg.bossDef) MONSTERS[cfg.bossId] = cfg.bossDef;
    return cfg;
  }

  const BOSS_RESPAWN_MS = 60000; // 3A: 필드/스토리 보스 사망 후 60초 대기

  function isUniqueBossId(mId) {
    const m = MONSTERS[mId];
    return !!(m && (m.isStoryBoss || mId === "boss" || mId === "jiangshi_king"));
  }

  function isRank7LeaderId(mId) {
    return typeof mId === "string" && /_r7$/.test(mId);
  }

  function isLimitedBossId(mId) {
    return isUniqueBossId(mId) || isRank7LeaderId(mId) || !!MONSTERS[mId]?.isBoss;
  }

  function hasValidTowerPoolForFloor(floor) {
    const list = roomEnemies.tw_arena;
    if (!Array.isArray(list) || !list.length) return false;
    return list.every((e) => MONSTERS[e.mId]?.isTowerMob && MONSTERS[e.mId]?.towerFloor === floor);
  }

  function pickRespawnCandidate(room, list, rule, selfEnemy, now) {
    const basePool = (rule?.pool || room.spawns || []).filter((id) => MONSTERS[id] && !isUniqueBossId(id));
    if (!basePool.length) return null;
    // 1A: 생존 중이거나 리젠 대기 중인 보스/r7 수장은 다른 슬롯에서 중복 생성 금지
    const reservedLimited = new Set(
      list
        .filter((x) => x !== selfEnemy && isLimitedBossId(x.mId) && (x.hp > 0 || (x.respawnAt && now < x.respawnAt)))
        .map((x) => x.mId)
    );
    const filtered = basePool.filter((id) => !(isLimitedBossId(id) && reservedLimited.has(id)));
    if (filtered.length) return pick(filtered);
    const nonLimited = basePool.filter((id) => !isLimitedBossId(id));
    return nonLimited.length ? pick(nonLimited) : null;
  }

  function rollRoomEnemies(roomId) {
    const r = ROOMS[roomId];
    if (r?.isTower) {
      const cfg = ensureTowerMonsters(state.tower?.floor || 1);
      if (!cfg) { roomEnemies[roomId] = []; return; }
      const targetCnt = Math.min(30, cfg.poolMin + Math.floor(Math.random() * (cfg.poolMax - cfg.poolMin + 1)));
      const list = [];
      if (cfg.isBossFloor && MONSTERS[cfg.bossId]) {
        list.push(makeEnemyInst(1, cfg.bossId, state.worldTier || 0));
      }
      while (list.length < targetCnt) {
        list.push(makeEnemyInst(list.length + 1, cfg.mobId, state.worldTier || 0));
      }
      roomEnemies[roomId] = list;
      return;
    }
    if (!r || r.safe || !(r.spawns || []).length) {
      roomEnemies[roomId] = [];
      return;
    }
    const rule = r.horde
      ? { min: r.horde.min, max: r.horde.max, pool: r.spawns }
      : (r.spawnRule || REGION_SPAWN_RULES[r.region] || { min:1, max:3, pool:r.spawns });
    const cap = Math.min(30, rule.max);
    const count = rule.min + Math.floor(Math.random() * (cap - rule.min + 1));
    const list = [];
    // 1A: 고유/스토리 보스(고대 강시왕 포함)는 방당 정확히 1체만 고정 배치
    const storyBossIds = [...new Set(r.spawns.filter((id) => isUniqueBossId(id) && MONSTERS[id]))];
    const usedLimited = new Set(storyBossIds);
    for (const bid of storyBossIds) {
      list.push(makeEnemyInst(list.length + 1, bid, state.worldTier || 0));
    }
    const rawPool = (rule.pool || r.spawns).filter((id) => MONSTERS[id] && !isUniqueBossId(id));
    while (list.length < count) {
      const avail = rawPool.filter((id) => !(isLimitedBossId(id) && usedLimited.has(id)));
      if (!avail.length) break;
      const mId = pick(avail);
      if (isLimitedBossId(mId)) usedLimited.add(mId);
      list.push(makeEnemyInst(list.length + 1, mId, state.worldTier || 0));
    }
    roomEnemies[roomId] = list;
  }

  function resetAllEnemies() {
    for (const id of Object.keys(ROOMS)) rollRoomEnemies(id);
  }

  function tickRespawns() {
    const now = Date.now();
    let curRespawnedNames = [];
    let curBossNames = [];
    let curFullReset = false;
    for (const [id, list] of Object.entries(roomEnemies)) {
      const r = ROOMS[id];
      if (!r || r.safe || r.isTower || !list.length) continue;
      const allDeadAndReady = list.every((e) => e.hp <= 0 && (!e.respawnAt || now >= e.respawnAt));
      const anyReady = list.some((e) => e.hp <= 0 && e.respawnAt && now >= e.respawnAt);
      if (allDeadAndReady && anyReady) {
        rollRoomEnemies(id);
        if (id === state.roomId) {
          curFullReset = true;
          curRespawnedNames = (roomEnemies[id] || []).map((e) => MONSTERS[e.mId].name);
          curBossNames = (roomEnemies[id] || []).filter((e) => isUniqueBossId(e.mId)).map((e) => MONSTERS[e.mId].name);
        }
      } else if (anyReady) {
        const rule = r.horde ? { pool: r.spawns } : (r.spawnRule || REGION_SPAWN_RULES[r.region]);
        for (const e of list) {
          if (e.hp <= 0 && e.respawnAt && now >= e.respawnAt) {
            let nextId = null;
            if (isUniqueBossId(e.mId)) {
              // 1A: 같은 고유 보스가 생존 중이면 중복 리젠 차단
              if (list.some((x) => x !== e && x.hp > 0 && x.mId === e.mId)) {
                e.respawnAt = 0;
                continue;
              }
              nextId = e.mId;
            } else if (isLimitedBossId(e.mId) && !list.some((x) => x !== e && x.hp > 0 && x.mId === e.mId)) {
              nextId = e.mId;
            } else {
              nextId = pickRespawnCandidate(r, list, rule, e, now);
            }
            if (!nextId || !MONSTERS[nextId]) { e.respawnAt = 0; continue; }
            Object.assign(e, makeEnemyInst(e.slot, nextId, state.worldTier || 0));
            if (id === state.roomId) {
              curRespawnedNames.push(MONSTERS[nextId].name);
              if (isUniqueBossId(nextId)) curBossNames.push(MONSTERS[nextId].name);
            }
          }
        }
      }
    }
    return { respawned: curRespawnedNames.length > 0, fullReset: curFullReset, names: curRespawnedNames, bossNames: curBossNames };
  }

  function isOverlayBlockingAggro() {
    const guideOn = document.getElementById("view-guide")?.classList.contains("on");
    const mapOn = document.getElementById("map-modal")?.classList.contains("on");
    const unlockOn = document.getElementById("unlock-modal")?.classList.contains("on");
    const rbOn = document.getElementById("rebirth-modal")?.classList.contains("on");
    return !!(guideOn || mapOn || unlockOn || rbOn);
  }

  function isMobIntimidated(m, room) {
    if (!m.aggressive || m.isBoss || room?.horde) return false;
    return (state.realmId - mobRealmTier(m)) >= 2;
  }

  function clearAggroGrace() {
    graceSessionId += 1;
    if (graceTimer) { clearTimeout(graceTimer); graceTimer = null; }
    if (state.fsm === "GRACE") state.fsm = "IDLE";
  }

  function refreshAggroGraceForInteraction() {
    if (state.fsm !== "GRACE") return;
    const roomId = state.roomId;
    const roomSnap = roomId;
    const sid = ++graceSessionId;
    if (graceTimer) clearTimeout(graceTimer);
    graceTimer = setTimeout(() => {
      if (sid !== graceSessionId || state.roomId !== roomSnap || state.fsm !== "GRACE" || isOverlayBlockingAggro()) return;
      engageAggroFromGrace(roomSnap);
    }, Math.max(5500, getEffectiveGraceMs() + 1500));
  }

  function engageAggroFromGrace(roomId) {
    graceTimer = null;
    if (state.roomId !== roomId || state.fsm !== "GRACE" || isOverlayBlockingAggro()) return;
    const r = ROOMS[roomId];
    const alive = (roomEnemies[roomId] || []).filter((e) => e.hp > 0);
    const eligible = alive.filter((e) => MONSTERS[e.mId].aggressive && !isMobIntimidated(MONSTERS[e.mId], r)).slice(0, 2);
    if (!eligible.length) {
      state.fsm = "IDLE";
      renderHUD(); save();
      return;
    }
    state.fsm = "COMBAT";
    log(`⚔️ [선공 돌입] ${eligible.map((e) => `${e.slot}.${MONSTERS[e.mId].name}`).join(", ")}이(가) 기습을 걸며 달려듭니다!`, "line-warn");
    renderHUD(); save();
    eligible.forEach((e, i) => {
      scheduleCombatStep(i * 420, () => {
        if (state.fsm !== "COMBAT" || e.hp <= 0) return;
        executeSingleEnemyAction(e, i > 0, true);
        renderHUD(); save();
      });
    });
    scheduleCombatStep(eligible.length * 420 + 500, runStaggeredCombatCycle);
  }

  function evaluateRoomAggro(roomId, reason = "enter") {
    const r = ROOMS[roomId];
    if (!r || r.safe || state.fsm === "COMBAT" || isOverlayBlockingAggro()) return;
    const alive = (roomEnemies[roomId] || []).filter((e) => e.hp > 0);
    const rawAgg = alive.filter((e) => MONSTERS[e.mId].aggressive);
    if (!rawAgg.length) {
      clearAggroGrace();
      return;
    }
    const eligible = rawAgg.filter((e) => !isMobIntimidated(MONSTERS[e.mId], r));
    const intimidatedCount = rawAgg.length - eligible.length;

    if (!eligible.length) {
      clearAggroGrace();
      if (intimidatedCount > 0 && (reason === "enter" || reason === "respawn")) {
        log(`  (기세 압도: 내 경지가 높아 하위 선공 적 ${intimidatedCount}명이 선뜻 덤비지 못합니다.)`, "line-muted");
      }
      return;
    }

    if (state.fsm === "GRACE") return; // 이미 경계 유예 카운트다운 중이면 유지
    if (state.fsm === "REST") {
      stopRest();
      log("⚠️ 주변의 살기가 느껴져 휴식을 멈추고 몸을 일으켰습니다!", "line-warn");
    }

    const targets = eligible.slice(0, 2);
    state.fsm = "GRACE";
    const gMs = getEffectiveGraceMs();
    const gSec = (gMs / 1000).toFixed(1);
    const qg = getQinggongInfo(state);
    const qgNote = qg ? ` (${qg.sk.name} 보정)` : "";
    const reasonTag = reason === "respawn" ? "리젠 경계" : "경계 유예";
    log(`⚠️ [${reasonTag} ${gSec}초${qgNote}] 선공 적(${targets.map((e) => `${e.slot}.${MONSTERS[e.mId].name}`).join(", ")})이 당신을 주시합니다! 지금 이동·대화·뒤져를 하면 싸우지 않고 지나갈 수 있습니다.`, "line-warn");
    if (graceTimer) clearTimeout(graceTimer);
    const sid = ++graceSessionId;
    const roomSnap = roomId;
    graceTimer = setTimeout(() => {
      if (sid !== graceSessionId || state.roomId !== roomSnap || state.fsm !== "GRACE" || isOverlayBlockingAggro()) return;
      engageAggroFromGrace(roomSnap);
    }, gMs);
  }

  function startRespawnWatcher() {
    if (respawnWatchTimer) clearInterval(respawnWatchTimer);
    respawnWatchTimer = setInterval(() => {
      const r = ROOMS[state.roomId];
      if (!r || r.safe) return;
      const res = tickRespawns();
      if (!res.respawned) return;
      if (res.fullReset) {
        log(`↺ [재출현] 사라졌던 적들이 다시 모습을 드러냈습니다! (총 ${res.names.length}명)`, "line-combat");
      } else if (res.bossNames && res.bossNames.length) {
        const regNames = res.names.filter((nm) => !res.bossNames.includes(nm));
        log(`👑 [보스 재출현] ${res.bossNames.join(", ")}이(가) 다시 모습을 드러냈습니다!`, "line-purple");
        if (regNames.length) log(`↺ [재출현] ${regNames.join(", ")}이(가) 다시 나타났습니다!`, "line-combat");
      } else {
        log(`↺ [재출현] ${res.names.join(", ")}이(가) 다시 나타났습니다!`, "line-combat");
      }
      if (state.fsm === "BREAKTHROUGH") {
        const aliveNow = (roomEnemies[state.roomId] || []).filter((e) => e.hp > 0);
        const threat = aliveNow.some((e) => MONSTERS[e.mId].aggressive && !isMobIntimidated(MONSTERS[e.mId], r));
        if (threat) {
          clearBreakthrough("⚠️ 주변에 살기가 치솟아 주화입마 직전 운기를 멈추었습니다! (수련치·은량 손실 없음)");
          if (!isOverlayBlockingAggro()) evaluateRoomAggro(state.roomId, "respawn");
        }
      } else if (state.fsm === "MEDITATE") {
        const aliveNow = (roomEnemies[state.roomId] || []).filter((e) => e.hp > 0);
        const threat = aliveNow.some((e) => MONSTERS[e.mId].aggressive && !isMobIntimidated(MONSTERS[e.mId], r));
        if (threat) {
          clearMeditate("⚠️ 주변에 살기가 치솟아 운기조식을 급히 멈추었습니다!");
          if (!isOverlayBlockingAggro()) evaluateRoomAggro(state.roomId, "respawn");
        }
      } else if (state.fsm !== "COMBAT" && !isOverlayBlockingAggro()) {
        if (state.autoHunt) {
          setTimeout(() => { if (state.autoHunt) { runAutoHuntTick(); renderHUD(); save(); } }, 350);
        } else {
          evaluateRoomAggro(state.roomId, "respawn");
        }
      }
      renderHUD();
    }, 1500);
  }

  function flushSaveNow() {
    if (saveThrottleTimer) { clearTimeout(saveThrottleTimer); saveThrottleTimer = null; }
    saveDirty = false;
    if (state) {
      state.lastActiveAt = Date.now();
      state.wasAutoHunting = !!state.autoHunt;
    }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {}
  }

  function save(immediate = false) {
    const inFastTower = state?.roomId === "tw_arena" && (state?.tower?.floor || 1) >= Math.min(90, TOWER_CONFIG.fastFloorStart || 90);
    if (immediate || !inFastTower) {
      flushSaveNow();
      return;
    }
    saveDirty = true;
    if (saveThrottleTimer) return;
    saveThrottleTimer = setTimeout(() => {
      saveThrottleTimer = null;
      if (saveDirty) flushSaveNow();
    }, 2500);
  }

  function clearTowerAutoClimbTimer() {
    towerClimbSessionId += 1;
    if (towerClimbTimer) { clearTimeout(towerClimbTimer); towerClimbTimer = null; }
  }

  function stopTowerSpawner() {
    if (towerSpawnTimer) { clearInterval(towerSpawnTimer); towerSpawnTimer = null; }
    pendingTowerRefillCount = 0;
  }

  function tickTowerRespawns() {
    if (state.roomId !== "tw_arena") { stopTowerSpawner(); return; }
    if (isOverlayBlockingAggro() || state.fsm === "BREAKTHROUGH" || state.fsm === "MEDITATE") return;
    const cfg = ensureTowerMonsters(state.tower.floor);
    if (!cfg) return;
    const list = roomEnemies.tw_arena || [];
    if (!list.length) {
      rollRoomEnemies("tw_arena");
      return;
    }
    const now = Date.now();
    let refilled = 0;
    const fixedMax = Math.min(30, cfg.poolMax);
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (e.hp <= 0 && e.respawnAt && now >= e.respawnAt) {
        if (MONSTERS[e.mId]?.isTowerBoss && list.some((x) => x !== e && x.hp > 0 && MONSTERS[x.mId]?.isTowerBoss)) {
          e.respawnAt = 0;
          continue;
        }
        const nextId = (cfg.isBossFloor && MONSTERS[e.mId]?.isTowerBoss) ? cfg.bossId : cfg.mobId;
        Object.assign(e, makeEnemyInst(e.slot, nextId, state.worldTier || 0));
        refilled += 1;
      }
    }
    while (list.length < fixedMax && cfg.isEndless) {
      list.push(makeEnemyInst(list.length + 1, cfg.mobId, state.worldTier || 0));
      refilled += 1;
    }
    if (!refilled) return;

    const aliveCnt = list.filter((e) => e.hp > 0).length;
    if (cfg.isFast) {
      pendingTowerRefillCount += refilled;
      if (now - lastTowerRefillLogAt >= 3000) {
        log(`↺ [무한의 탑 ${cfg.floor}층] +${pendingTowerRefillCount}체 즉시 증원! (생존 ${aliveCnt}/${list.length}체)`, "line-combat");
        pendingTowerRefillCount = 0;
        lastTowerRefillLogAt = now;
      }
    } else {
      log(`↺ [무한의 탑 ${cfg.floor}층] ${refilled}체가 다시 나타났습니다. (생존 ${aliveCnt}/${list.length}체)`, "line-combat");
    }

    if (state.fsm !== "COMBAT" && state.fsm !== "TELEGRAPH") {
      if (state.autoHunt) {
        runAutoHuntTick();
      } else if (state.fsm === "IDLE" && cfg.floor >= 15) {
        evaluateRoomAggro("tw_arena", "respawn");
      }
    }
    if (now - lastTowerHudRefreshAt >= 600) {
      lastTowerHudRefreshAt = now;
      if (document.activeElement?.id !== "tower-floor-select") {
        renderRightRoomBrief();
      }
    }
  }

  function startTowerSpawner() {
    stopTowerSpawner();
    if (state.roomId !== "tw_arena") return;
    pendingTowerRefillCount = 0;
    lastTowerRefillLogAt = Date.now();
    towerSpawnTimer = setInterval(tickTowerRespawns, 300);
  }

  function enterTowerFloor(floorInput, opts = {}) {
    const maxAllowed = getTowerMaxAllowedFloor();
    const floor = Math.max(1, Math.min(INF_TOWER_CAP, Math.floor(Number(floorInput) || 1)));
    if (floor > maxAllowed) {
      log(`🔒 무한의 탑 ${floor}층 심연 등반은 [윤회 1차] 이상 달성 시 열립니다! (현재 최고: 150층)`, "line-combat");
      return false;
    }
    const maxU = state.tower?.maxUnlocked || 1;
    if (floor > maxU) {
      log(`✖ 무한의 탑 ${floor}층은 아직 잠겨 있습니다! (현재 최고 해금: ${maxU}층 — 목표 처치 시 순차 해금)`, "line-combat");
      return false;
    }
    if (!opts.fromAutoClimb) {
      if (state.fsm === "COMBAT" && state.roomId !== "tw_arena") {
        log("✖ 다른 지역에서 교전 중에는 탑으로 이동할 수 없습니다. '도망' 또는 '귀환'을 사용하세요.", "line-combat");
        return false;
      }
      if (state.fsm === "REST") stopRest();
      clearBreakthrough("⚠️ 탑 층 이동으로 운기를 멈추었습니다.");
      clearMeditate("⚠️ 탑 층 이동으로 운기조식을 멈추었습니다.");
    }
    const keepAutoHunt = !!(opts.fromAutoClimb || (state.roomId === "tw_arena" && state.autoHunt));
    clearTowerAutoClimbTimer();
    stopCombat();
    stopTowerSpawner();

    if (state.roomId !== "tw_arena") {
      if (!state.visitedRooms.includes("tw_entry")) state.visitedRooms.push("tw_entry");
      if (!state.visitedRooms.includes("tw_arena")) state.visitedRooms.push("tw_arena");
      const eKey = ["tw_entry", "tw_arena"].sort().join("--");
      if (!state.visitedEdges.includes(eKey)) state.visitedEdges.push(eKey);
      state.roomId = "tw_arena";
    }
    state.tower.floor = floor;
    state.tower.killsOnFloor = 0;
    ensureTowerMonsters(floor);
    rollRoomEnemies("tw_arena");
    const cfg = getTowerFloorConfig(floor);
    const spdTxt = cfg.isEndless ? "0.6초 무한증원" : cfg.isFast ? `고속 ${(cfg.respawnMs / 1000).toFixed(1)}초` : `리젠 ${(cfg.respawnMs / 1000).toFixed(1)}초`;
    const goalTxt = cfg.isEndless ? `최대 ${cfg.poolMax}체 무한 슬라이딩 풀` : cfg.isBossFloor ? `수문장 보스 1체 처치 시 ${floor + 1}층 해금` : `목표 ${cfg.goal}체 처치 시 ${floor + 1}층 해금`;
    playSfx(cfg.isEndless ? "warn" : "guard");
    log(`🏯 [무한의 탑 ${floor}층 · ${cfg.themeLabel}] ${goalTxt} · ${spdTxt}`, cfg.isEndless ? "line-purple" : "line-gold");
    startTowerSpawner();
    if (keepAutoHunt) {
      state.autoHunt = true;
      if (!autoHuntTimer) autoHuntTimer = setInterval(runAutoHuntTick, 1200);
      setTimeout(() => { if (state.autoHunt && state.roomId === "tw_arena") { runAutoHuntTick(); renderHUD(); } }, 350);
    } else {
      describeRoom(true);
    }
    save(true);
    renderHUD();
    return true;
  }

  function handleTowerKill(e, m, silent = false) {
    if (state.roomId !== "tw_arena" || !m?.isTowerMob) return;
    const floor = state.tower.floor;
    const cfg = getTowerFloorConfig(floor);
    state.tower.killsOnFloor = (state.tower.killsOnFloor || 0) + 1;

    if (cfg.isEndless) {
      const k = state.tower.killsOnFloor;
      const is150 = floor >= ENDLESS_FLOOR;
      const bestKey = is150 ? "best150Kills" : "best100Kills";
      if (k > (state.tower[bestKey] || 0)) state.tower[bestKey] = k;
      const msList = is150 ? (TOWER_CONFIG.milestones150 || [50,100,200,500,1000]) : (TOWER_CONFIG.milestones100 || [50,100,200,500,1000]);
      if (msList.includes(k)) {
        const stAdd = Math.min(250, Math.round(k * 0.30) + 15);
        const shAdd = Math.min(150, Math.round(k * 0.15) + 8);
        state.inventory["정련석"] = (state.inventory["정련석"] || 0) + stAdd;
        state.inventory["무학심득"] = (state.inventory["무학심득"] || 0) + shAdd;
        if (is150) state.inventory["초월각성석"] = (state.inventory["초월각성석"] || 0) + Math.max(1, Math.floor(k / 50));
        playSfx("heal");
        triggerEffect("flash-gold");
        log(`🏆 [무한의 탑 ${floor}층 ${k}체 돌파!!] 정련석 +${stAdd}, 무학심득 +${shAdd}${is150 ? `, 초월각성석 +${Math.max(1, Math.floor(k / 50))}` : ""} (최고 ${state.tower[bestKey]}체)`, "line-bt-done");
      }
      if (m.isTowerBoss) {
        if (floor > (state.tower.maxClearedFloor || 0)) {
          state.tower.maxClearedFloor = floor;
          const fc = getBalancedTowerFirstClear(floor);
          log(`🌟 [무한의 탑 ${floor}층 수문장 최초 정복!!]`, "line-bt-done");
          applyReward(fc);
        }
        if (floor === ENDLESS_FLOOR) {
          if ((state.rebirthCount || 0) >= 1 && state.tower.maxUnlocked < 151) {
            state.tower.maxUnlocked = 151;
            log(`🔓 [심연 해금!] 무한의 탑 151층~∞ 등반이 열렸습니다! ('다음층' 또는 '탑 151')`, "line-bt-done");
          } else if ((state.rebirthCount || 0) < 1) {
            log(`🔒 (참고: [윤회 1차] 이상 달성 후 150층 수문장 격파 시 151층~∞ 심연이 열립니다.)`, "line-muted");
          }
        }
        save(true);
      }
      return;
    }

    const cleared = cfg.isBossFloor ? !!m.isTowerBoss : (state.tower.killsOnFloor >= cfg.goal);
    if (!cleared) return;

    const alreadyCleared = floor <= (state.tower.maxClearedFloor || 0);
    if (!alreadyCleared) {
      state.tower.maxClearedFloor = floor;
      const fc = getBalancedTowerFirstClear(floor);
      playSfx("heal");
      triggerEffect("flash-gold");
      log(`🏆 [무한의 탑 ${floor}층 최초 정복!]`, "line-bt-done");
      applyReward(fc);
    } else if (!silent) {
      log(`✦ [무한의 탑 ${floor}층 목표 달성!]`, "line-heal");
    }

    if (floor >= 151 && floor > (state.bestInfiniteFloor || 0)) state.bestInfiniteFloor = floor;
    const maxAllowed = getTowerMaxAllowedFloor();
    if (floor < maxAllowed && state.tower.maxUnlocked < floor + 1) {
      state.tower.maxUnlocked = floor + 1;
      log(`🔓 [층 해금] 무한의 탑 ${floor + 1}층이 열렸습니다!`, "line-gold");
    }
    save(true);

    if (state.tower.autoClimb && floor < maxAllowed && !towerClimbTimer) {
      const sid = ++towerClimbSessionId;
      log(`  ↳ (자동 등반 ON: 잠시 후 ${floor + 1}층으로 오릅니다...)`, "line-bt");
      towerClimbTimer = setTimeout(() => {
        towerClimbTimer = null;
        if (sid !== towerClimbSessionId || state.roomId !== "tw_arena" || state.hp <= 0) return;
        enterTowerFloor(floor + 1, { fromAutoClimb: true });
      }, 650);
    }
  }
  function log(msg, cls = "") {
    if (document.hidden && cls && cls.includes("line-aoe-item")) return;
    const el = document.getElementById("log");
    if (!el) return;
    const d = document.createElement("div");
    if (cls) d.className = cls;
    d.textContent = msg;
    el.appendChild(d);
    while (el.children.length > 150) el.removeChild(el.firstChild);
    if (!document.hidden) el.scrollTop = el.scrollHeight;
  }

  function printPrompt() {
    const st = calcStats(state);
    const realmShort = REALMS[state.realmId].name.split("(")[0];
    const sub = getRealmSubStage(state.level, state.realmId);
    const guardTag = Date.now() < guardUntil ? " [호신]" : "";
    const djcTag = playerBuff.daejucheonTurns > 0 ? ` [대주천 ${playerBuff.daejucheonTurns}턴]` : (playerBuff.sojucheonReady ? " [소주천 준비]" : "");
    const fsmLabel = telegraphState ? "전조" : state.fsm === "COMBAT" ? "교전" : state.fsm === "BREAKTHROUGH" ? "돌파" : state.fsm === "MEDITATE" ? "운기" : state.fsm === "GRACE" ? "경계" : state.fsm === "REST" ? "휴식" : "평상";
    log(`<${fsmLabel}${guardTag}${djcTag} | Lv.${fmtNum(state.level)} ${realmShort} ${sub} | 기혈 ${fmtShort(state.hp)}/${fmtShort(st.maxHp)} · 내공 ${fmtShort(state.mp)}/${fmtShort(st.maxMp)} · 주천 ${state.jucheonGauge}% · 탁기 ${state.taint} · 살기 ${state.bloodlust}>`, "line-prompt");
  }

  function stopRest() {
    if (restTimer) { clearInterval(restTimer); restTimer = null; }
    if (state.fsm === "REST") state.fsm = "IDLE";
  }

  function stopCombat() {
    clearCombatQueue();
    clearAggroGrace();
    resetCombatRuntime();
    if (state.fsm === "COMBAT" || state.fsm === "TELEGRAPH") state.fsm = "IDLE";
  }

  // ---------- v8.9 가부좌·운기조식 경지 돌파 상태 머신 ----------
  function getBreakthroughCheck() {
    const next = REALMS[state.realmId + 1];
    if (!next) return { ready:false, maxed:true, next:null, reason:`이미 최고 경지인 ${REALMS[state.realmId]?.name || "절대자(絕對者)"}입니다.` };
    const reqCeilLv = Math.max(1, next.reqLv - 1);
    const missLv = Math.max(0, reqCeilLv - state.level);
    const needMob = next.quest ? next.quest.killMob : null;
    const mobDone = !needMob || (state.kills[needMob] || 0) >= 1 || (needMob === "boss_ingangsi_chief" && (state.kills.jiangshi_king || 0) >= 1);
    const needSilver = next.quest ? next.quest.silverCost : 0;
    const silverDone = state.silver >= needSilver;
    const locTxt = next.quest?.locHint ? ` (${next.quest.locHint})` : "";
    if (missLv > 0) return { ready:false, maxed:false, next, missExp:missLv, missLv, mobDone, silverDone, needMob, needSilver, reason:`레벨 ${fmtNum(missLv)} 부족 (필요 원만 Lv.${fmtNum(reqCeilLv)})` };
    if (!mobDone) return { ready:false, maxed:false, next, missExp:0, missLv:0, mobDone, silverDone, needMob, needSilver, reason:`돌파 조건 미완료: ${MONSTERS[needMob]?.name || needMob} 1회 격파 필요${locTxt}` };
    if (!silverDone) return { ready:false, maxed:false, next, missExp:0, missLv:0, mobDone, silverDone, needMob, needSilver, reason:`돌파 조건 미완료: 은량 ${fmtNum(needSilver)}냥 필요.` };
    return { ready:true, maxed:false, next, missExp:0, missLv:0, mobDone:true, silverDone:true, needMob, needSilver, reason:`${next.name} 돌파 가능!` };
  }

  function clearBreakthrough(abortMsg = "") {
    btSessionId += 1;
    btTimers.forEach((t) => clearTimeout(t));
    btTimers = [];
    const wasActive = state.fsm === "BREAKTHROUGH";
    btStep = 0;
    btTargetRealmId = -1;
    btStageText = "";
    if (wasActive) {
      state.fsm = "IDLE";
      if (abortMsg) log(abortMsg, "line-warn");
    }
    return wasActive;
  }

  function makeProgressGauge(step, total = 5) {
    return `[${"■".repeat(step)}${"□".repeat(Math.max(0, total - step))}] ${Math.round((step / total) * 100)}%`;
  }

  function startBreakthrough() {
    if (state.fsm === "BREAKTHROUGH") {
      return log(`이미 ${REALMS[btTargetRealmId]?.name || "다음 경지"} 돌파 운기 중입니다. ('중단' 또는 '일어나'로 취소)`, "line-muted");
    }
    if (state.fsm === "COMBAT") return log("✖ 교전 중에는 경지 돌파를 시도할 수 없습니다!", "line-combat");
    if (state.fsm === "GRACE") return log("✖ 선공 적들이 주시 중이라 가부좌를 틀 수 없습니다! 안전지역으로 이동하거나 적을 정리하세요.", "line-combat");

    const chk = getBreakthroughCheck();
    if (!chk.ready) {
      return log(chk.reason, chk.maxed ? "line-gold" : (chk.missExp > 0 ? "line-muted" : "line-combat"));
    }

    if (state.autoHunt) stopAutoHunt("경지 돌파 운기를 위해 자동사냥을 멈췄습니다.");
    if (state.fsm === "REST") stopRest();
    if (state.fsm === "MEDITATE") clearMeditate("");

    const next = chk.next;
    // v10.0: 절정 -> 초절정 돌파 시 선택지(choice_oldman_pill) 2분기 심마전 자동 개시!
    if (next.quest?.triggerInnerDemon && !state.storyFlags?.clue_demon_echo) {
      startInnerDemonDuel(next);
      return;
    }
    if ((state.taint || 0) >= 75) {
      const pSt = calcStats(state);
      state.hp = Math.max(1, Math.round(state.hp * 0.6));
      state.jucheonGauge = Math.max(0, (state.jucheonGauge || 0) - 25);
      playSfx("warn");
      log("⚠️ [주화입마 경고!] 탁기가 75 이상으로 과도하게 쌓여 기혈이 요동칩니다! (청심환 복용 권장)", "line-combat");
    }
    const isHighRealm = next.id >= 6; // 현경 / 생사경 / 자연경
    const room = ROOMS[state.roomId];
    if (!room?.safe) {
      log("(참고: 안전지역에서 운기하면 선공 적의 방해 없이 돌파할 수 있습니다.)", "line-muted");
    }

    state.fsm = "BREAKTHROUGH";
    btTargetRealmId = next.id;
    btStep = 1;
    btStageText = "가부좌 착좌 · 결인";
    const sid = ++btSessionId;
    const roomSnap = state.roomId;

    const scheduleBt = (delayMs, fn) => {
      const t = setTimeout(() => {
        if (sid !== btSessionId || state.roomId !== roomSnap || state.fsm !== "BREAKTHROUGH") return;
        fn();
      }, delayMs);
      btTimers.push(t);
    };

    // 1단계 (0ms): 착좌 · 결인
    playSfx("guard");
    log(`🧘 [${next.name} 돌파 개시 ${makeProgressGauge(1)}] 두 다리를 가부좌로 틀고 단전 앞에 양손을 포개어 깊은 호흡에 잠깁니다…`, "line-bt");
    renderHUD(); save();

    // 2단계 (1300ms): 소주천 개시
    scheduleBt(1300, () => {
      btStep = 2;
      btStageText = "소주천 · 진기 순환";
      playSfx("qi");
      log(`🌀 [운기 순환 ${makeProgressGauge(2)}] 단전 깊이 응축된 진기가 임맥과 독맥을 따라 부드럽게 회오리치며 흐릅니다… 음음음—`, "line-bt");
      renderHUD();
    });

    // 3단계 (2700ms): 경맥·병목 관통 (고경지 심마·천뢰 분기)
    scheduleBt(2700, () => {
      btStep = 3;
      if (isHighRealm) {
        btStageText = next.id === 8 ? "천겁·심마 극복" : "심마 돌파 · 천기 감응";
        playSfx("warn");
        const motif = next.id >= 11
          ? "태허의 성압과 천도의 심판이 동시에 내려꽂히지만, 무극의 경지를 넘어 절대자의 의지로 법칙을 새로 씁니다!"
          : next.id === 10
            ? "천산의 빙혈 마기와 음양의 경계가 소용돌이치지만, 한 점 흔들림 없는 무극의 진기로 뚫어냅니다!"
            : next.id === 9
              ? "인간의 한계를 묶어 두던 마지막 사슬이 불타오르며 초인의 신체가 새벽빛처럼 깨어납니다!"
              : next.id === 8
                ? "하늘에서 내려꽂히는 천겁의 기운과 마음속 마지막 심마를 마주한 채 단전의 의지를 벼려 뚫어냅니다!"
                : "아득한 심마의 속삭임과 거센 탁기가 경맥을 흔들지만, 맑은 영대의 뜻으로 단숨에 베어 넘깁니다!";
        log(`⚡ [경지 병목 ${makeProgressGauge(3)}] ${motif}`, "line-bt-high");
      } else {
        btStageText = "경맥 · 병목 관통";
        playSfx("qi");
        log(`✨ [경맥 관통 ${makeProgressGauge(3)}] 꽉 막혀 있던 혈도가 쩌어엉 울리며 열리고, 몸속의 탁기가 맑은 안개처럼 흩어집니다!`, "line-bt");
      }
      renderHUD();
    });

    // 4단계 (4100ms): 환골탈태
    scheduleBt(4100, () => {
      btStep = 4;
      btStageText = "환골탈태 · 기해 확장";
      playSfx("qi");
      log(`🌟 [환골탈태 ${makeProgressGauge(4)}] 전신의 뼈마디가 가볍게 울리고 천지영기가 밀려들어 단전의 기해가 한층 넓어집니다!`, "line-bt");
      renderHUD();
    });

    // 5단계 (5600ms): 돌파 완성 (은량 차감은 여기서만 수행!)
    scheduleBt(5600, () => {
      const finalChk = getBreakthroughCheck();
      if (!finalChk.ready || finalChk.next.id !== next.id) {
        clearBreakthrough("⚠️ 조건이 달라져 운기를 멈추었습니다. (은량·수련치 손실 없음)");
        renderHUD(); save();
        return;
      }

      const beforeStats = calcStats(state);
      const beforeRealm = REALMS[state.realmId].name;
      if (next.quest && next.quest.silverCost > 0) {
        state.silver -= next.quest.silverCost;
      }
      state.realmId = next.id;
      if (state.level < next.reqLv) state.level = next.reqLv;
      // 주천 저장고(expBank) 일괄 해방!
      if ((state.expBank || 0) > 0) {
        const banked = state.expBank;
        state.expBank = 0;
        log(`🌟 [주천 저장고 해방!] 저장된 경험치 +${fmtNum(banked)} 일괄 흡수!`, "line-bt-done");
        gainExp(banked, false, true);
      }
      state.taint = Math.max(0, (state.taint || 0) - 25);
      const afterStats = calcStats(state);
      state.hp = afterStats.maxHp;
      state.mp = afterStats.maxMp;
      clearBreakthrough("");
      tryResumeQinggong();

      playSfx("heal");
      triggerEffect("flash-gold");
      log(`✦ [경지 돌파 완성 ${makeProgressGauge(5)}] ${beforeRealm} → 【${next.name}】 경지에 올랐습니다!`, "line-bt-done");
      const costNote = (next.quest && next.quest.silverCost > 0) ? ` · 소모 은량 ${fmtShort(next.quest.silverCost)}냥` : "";
      log(`  └ 기혈 ${fmtShort(beforeStats.maxHp)}→${fmtShort(afterStats.maxHp)} · 내공 ${fmtShort(beforeStats.maxMp)}→${fmtShort(afterStats.maxMp)} · 공격 ${fmtShort(beforeStats.atk)}→${fmtShort(afterStats.atk)} · 방어 ${fmtShort(beforeStats.def)}→${fmtShort(afterStats.def)}${costNote}`, "line-gold");

      const bagUnlocked = (state.gearBag || []).filter((g) => (ITEMS[g.name]?.reqRealm ?? 0) === state.realmId);
      if (bagUnlocked.length) {
        log(`  ★★ [선 득템 착용 해금!] 가방 속 장비 ${bagUnlocked.map((g) => getGearDisplayName(g)).join(", ")} 이제 착용 가능!`, "line-gold");
      }
      printPrompt();
      renderHUD(); save();
    });
  }

  // 종료 문구 중복 방지용 통합 헬퍼
  function finishCombatIfCleared(roomId) {
    const remain = (roomEnemies[roomId] || []).filter((e) => e.hp > 0);
    if (!remain.length) {
      if (state.fsm === "COMBAT") {
        stopCombat();
        if (roomId === "tw_arena" && (state.tower?.floor || 1) >= 90) {
          log(`✦ [무한의 탑 ${state.tower.floor}층] 적을 쓸어냈습니다! 곧 다음 물결이 쏟아집니다...`, "line-heal");
        } else {
          log("✦ 주위의 적을 모두 정리하여 교전이 종료되었습니다.", "line-heal");
          renderInlineRoomActions(roomId);
        }
      }
      return true;
    }
    return false;
  }

  function startCombat(delayFirstMs = 950) {
    stopRest();
    clearAggroGrace();
    if (state.fsm === "COMBAT" && pendingTimeouts.length > 0) return;
    state.fsm = "COMBAT";
    renderHUD();
    scheduleCombatStep(delayFirstMs, runStaggeredCombatCycle);
  }

  function rollGearInstance(name, opts = {}) {
    const it = ITEMS[name];
    if (!it || it.type !== "equip") return null;
    let grade = it.grade || "common";
    const gradeOrder = ["common", "uncommon", "rare", "hero", "legend"];
    let gi = Math.max(0, gradeOrder.indexOf(grade));
    if (opts.fromDrop && Math.random() < (opts.isBoss ? 0.22 : 0.08) && gi < gradeOrder.length - 1) {
      gi += 1;
      grade = gradeOrder[gi];
    }
    let prefixId = null;
    const eqRealm = it.reqRealm || 0;
    const availPrefixes = ITEM_PREFIXES.filter((p) => !p.minRealm || eqRealm >= p.minRealm);
    if (availPrefixes.length && gi >= 1 && (opts.fromDrop ? Math.random() < (0.45 + gi * 0.14) : gi >= 2)) {
      const highPrefixes = eqRealm >= 9 ? availPrefixes.filter((p) => (p.minRealm || 0) >= 9) : [];
      prefixId = (highPrefixes.length && Math.random() < 0.65 ? pick(highPrefixes) : pick(availPrefixes)).id;
    }
    return { uid: makeGearUid(state), name, grade, prefixId, refine:0 };
  }

  function salvageGearByUid(uid, silent = false) {
    const idx = (state.gearBag || []).findIndex((g) => g.uid === uid);
    if (idx < 0) return false;
    const inst = state.gearBag[idx];
    const slot = getItemSlot(inst.name);
    if (slot && state.equip[slot] === uid) {
      if (!silent) log("착용 중인 장비는 분해할 수 없습니다. 먼저 해제하세요.", "line-muted");
      return false;
    }
    state.gearBag.splice(idx, 1);
    if (state.pinnedGearUid === uid) state.pinnedGearUid = null;
    const gMeta = ITEM_GRADES[inst.grade] || ITEM_GRADES.common;
    const stones = gMeta.stone + (inst.refine || 0);
    const silverGain = Math.max(10, Math.round((ITEMS[inst.name]?.price || 20) * 0.35) + (inst.refine || 0) * 30);
    state.inventory["정련석"] = (state.inventory["정련석"] || 0) + stones;
    state.silver += silverGain;
    if (!silent) {
      log(`🔨 [분해] ${getGearDisplayName(inst)} → 정련석 +${stones}, 은량 +${silverGain}냥`, "line-muted");
    }
    return { stones, silverGain };
  }

  function addGearToBag(name, qty = 1, opts = {}) {
    const it = ITEMS[name];
    if (!it || it.type !== "equip") return [];
    const results = [];
    for (let i = 0; i < qty; i++) {
      const inst = rollGearInstance(name, opts);
      if (!inst) continue;
      const gMeta = ITEM_GRADES[inst.grade] || ITEM_GRADES.common;
      const reqRealm = it.reqRealm ?? 0;
      const slot = getItemSlot(name);
      const hasEquipped = !!(slot && state.equip[slot]);

      // 2A: 지난 경지 일반·고급 장비 자동 분해 (드랍 한정 + 기본 ON)
      const protectedSet = !!(it.setId && AUTO_SALVAGE_PROTECT_SETS.includes(it.setId));
      if (!protectedSet && opts.fromDrop && state.autoSalvageEquip && gMeta.autoSalvage && reqRealm <= (state.realmId - (SALVAGE_RULES.realmLagThreshold || 1)) && hasEquipped) {
        const stones = gMeta.stone;
        const silverGain = Math.max(8, Math.round((it.price || 20) * 0.35));
        state.inventory["정련석"] = (state.inventory["정련석"] || 0) + stones;
        state.silver += silverGain;
        if (!opts.silent) log(`♻ [자동분해] ${getGearDisplayName(inst)} → 정련석 +${stones}, 은량 +${silverGain}냥`, "line-muted");
        results.push(`(분해)${name}`);
        continue;
      }

      // 가방 상한(120칸) 초과 시 하급 자동 분해
      if (state.gearBag.length >= (SALVAGE_RULES.maxGearBag || 120)) {
        const stones = gMeta.stone;
        state.inventory["정련석"] = (state.inventory["정련석"] || 0) + stones;
        if (!opts.silent) log(`♻ [가방가득 자동분해] ${getGearDisplayName(inst)} → 정련석 +${stones}`, "line-muted");
        continue;
      }

      state.gearBag.push(inst);
      const dName = getGearDisplayName(inst);
      const lockTag = reqRealm > state.realmId ? ` [착용불가·${REALMS[reqRealm].name.split("(")[0]}]` : "";
      if (!opts.silent) {
        if (inst.grade === "legend") log(`★★★ [신기 출현!!] ${dName}${lockTag}`, "line-grade-legend");
        else if (inst.grade === "hero") log(`★★ [보구 강림!] ${dName}${lockTag}`, "line-grade-hero");
        else if (inst.grade === "rare") log(`★ [명품 득템!] ${dName}${lockTag}`, "line-grade-rare");
        else if (opts.fromDrop && reqRealm > state.realmId) log(`✦ [선 득템!] ${dName}${lockTag}`, "line-loot");
      }
      results.push(dName + lockTag);
    }
    return results;
  }

  function addItem(name, qty = 1, opts = {}) {
    const it = ITEMS[name];
    if (!it || qty <= 0) return null;
    if (it.type === "equip") {
      return addGearToBag(name, qty, opts);
    }
    // 2A: 12성 대성 완료 무공서 자동 무학심득 환원
    if (it.type === "scroll" && state.autoSalvage12Star && opts.fromDrop) {
      const skSt = state.skills[it.skillId];
      if (skSt && skSt.unlocked && skSt.star >= MAX_SKILL_STAR) {
        const sh = (it.shardValue || GRADE_SHARD_VALUE[it.grade] || 1) * qty;
        state.inventory["무학심득"] = (state.inventory["무학심득"] || 0) + sh;
        if (!opts.silent) log(`♻ [12성 초과 환원] ${name} ×${qty} → 무학심득 +${sh}`, "line-muted");
        return [`무학심득+${sh}`];
      }
    }
    state.inventory[name] = (state.inventory[name] || 0) + qty;
    return [qty > 1 ? `${name} ×${qty}` : name];
  }

  function removeItem(name, qty = 1) {
    if ((state.inventory[name] || 0) < qty) return false;
    state.inventory[name] -= qty;
    if (state.inventory[name] <= 0 && name !== "정련석" && name !== "무학심득") delete state.inventory[name];
    return true;
  }

  function formatEquipDiffHtml(inst) {
    if (!inst || !ITEMS[inst.name]) return "";
    const slot = getItemSlot(inst.name);
    const curUid = state.equip[slot];
    if (curUid === inst.uid) return `<div class="stat-diff"><span class="diff-eq">현재 착용 중인 장비</span></div>`;
    const curInst = getGearByUid(state, curUid);
    const nStat = calcGearStats(inst);
    const cStat = curInst ? calcGearStats(curInst) : calcGearStats(null);
    const fields = [
      { key:"atk", label:"공", fmt:(v)=> (v > 0 ? `+${fmtShort(v)}` : `${fmtShort(v)}`) },
      { key:"def", label:"방", fmt:(v)=> (v > 0 ? `+${fmtShort(v)}` : `${fmtShort(v)}`) },
      { key:"maxHp", label:"기혈", fmt:(v)=> (v > 0 ? `+${fmtShort(v)}` : `${fmtShort(v)}`) },
      { key:"breakPower", label:"파쇄", fmt:(v)=> (v > 0 ? `+${v}` : `${v}`) },
      { key:"detonatePct", label:"기폭", fmt:(v)=> `${v > 0 ? "+" : ""}${Math.round(v*100)}%` },
      { key:"dodge", label:"회피", fmt:(v)=> `${v > 0 ? "+" : ""}${Math.round(v*100)}%` }
    ];
    const chunks = [];
    fields.forEach((f) => {
      const diff = (nStat[f.key] || 0) - (cStat[f.key] || 0);
      if (Math.abs(diff) < 0.005) return;
      const cls = diff > 0 ? "diff-up" : "diff-down";
      chunks.push(`<span class="${cls}">${f.label}${f.fmt(diff)}</span>`);
    });
    if (!chunks.length) return `<div class="stat-diff"><span class="diff-eq">능력치 변동 없음</span></div>`;
    return `<div class="stat-diff"><span class="line-muted">${curInst ? "착용대비:" : "빈슬롯:"}</span>${chunks.join("")}</div>`;
  }

  // ---------- v8.8 신법(경공) · 자동물약 · 자동사냥 엔진 ----------
  function tryResumeQinggong() {
    if (!qinggongSuspended) return;
    const qg = getQinggongInfo(state, true);
    if (!qg) { qinggongSuspended = false; return; }
    if (state.mp >= qg.mpCost + 30) {
      qinggongSuspended = false;
      log(`🌬️ 내공이 회복되어 신법 [${qg.sk.name}] 운행이 다시 이어집니다!`, "line-heal");
    }
  }

  function consumeQinggongMpForCycle() {
    const qg = getQinggongInfo(state, true);
    if (!qg) { qinggongSuspended = false; return; }
    if (state.mp >= qg.mpCost + 30) {
      state.mp -= qg.mpCost;
      if (qinggongSuspended) {
        qinggongSuspended = false;
        log(`🌬️ 신법 [${qg.sk.name}] 운행을 재개했습니다.`, "line-heal");
      }
    } else if (!qinggongSuspended) {
      qinggongSuspended = true;
      log(`⚠️ 내공이 30 이하로 내려가 [${qg.sk.name}] 운행이 잠시 중단됩니다. (회복 시 자동 재개)`, "line-warn");
    }
  }

  function toggleQinggongSkill(id) {
    if (!id || id === "none" || id === "끔" || id === "해제") {
      if (state.activeQinggongId === "none") return log("이미 신법을 끄고 있습니다.", "line-muted");
      state.activeQinggongId = "none";
      qinggongSuspended = false;
      log("신법 운행을 해제했습니다. (회피·이탈 보정 종료)", "line-muted");
      return;
    }
    const sk = SKILLS[id];
    const skSt = state.skills[id];
    if (!sk || sk.type !== "qinggong") return log("신법(경공) 무공이 아닙니다.", "line-muted");
    if (!skSt?.unlocked) return log(`[${sk.name}]은(는) 아직 익히지 못했습니다. 비급을 얻어 '연독'하세요.`, "line-muted");
    if (state.activeQinggongId === id) {
      state.activeQinggongId = "none";
      qinggongSuspended = false;
      log(`신법 [${sk.name}] 운행을 껐습니다.`, "line-muted");
      return;
    }
    state.activeQinggongId = id;
    qinggongSuspended = false;
    const qg = getQinggongInfo(state, true);
    if (state.mp < qg.mpCost + 30) {
      qinggongSuspended = true;
      log(`🌬️ 신법을 [${sk.name}](으)로 설정했습니다. (현재 내공이 부족해 회복 시 자동 발동)`, "line-warn");
    } else {
      playSfx("guard");
      log(`🌬️ 신법 [${sk.name} · ${qg.form.name}] 활성화! (회피 +${Math.round(qg.dodge * 100)}%, 도망 +${Math.round(qg.flee * 100)}%, 경계유예 +${(qg.graceMs / 1000).toFixed(1)}초, 교전당 내공 ${qg.mpCost})`, "line-heal");
    }
  }

  function getEffectiveGraceMs() {
    const qg = getQinggongInfo(state);
    return AGGRO_GRACE_MS + (qg ? qg.graceMs : 0);
  }

  function getMedicineCount() {
    return (state.inventory["금창약"] || 0) + (state.inventory["청심단"] || 0) + (state.inventory["백초환"] || 0)
      + (state.inventory["보리청정단"] || 0) + (state.inventory["구천혼원약"] || 0) + (state.inventory["태상혼원약"] || 0);
  }

  function pickBestMedicine(hpDeficit, mpNeeded = false) {
    const has = (n) => (state.inventory[n] || 0) > 0;
    if (((state.rebirthCount || 0) >= 1 || state.roomId?.startsWith("cw_")) && has("태상혼원약")) return "태상혼원약";
    if (state.realmId >= 10 && has("구천혼원약")) return "구천혼원약";
    if (state.realmId >= 9 && has("보리청정단")) return "보리청정단";
    if (mpNeeded && has("청심단")) return "청심단";
    if (hpDeficit >= 320 && has("백초환")) return "백초환";
    if (hpDeficit >= 140 && state.realmId >= 2 && has("백초환") && !has("금창약")) return "백초환";
    if (has("금창약")) return "금창약";
    if (has("청심단")) return "청심단";
    if (has("백초환")) return "백초환";
    if (has("보리청정단")) return "보리청정단";
    if (has("구천혼원약")) return "구천혼원약";
    if (has("태상혼원약")) return "태상혼원약";
    return null;
  }

  function canUseHealSkillNow() {
    if (state.fsm === "COMBAT" || state.fsm === "REST" || state.fsm === "MEDITATE" || state.fsm === "GRACE" || state.fsm === "BREAKTHROUGH") return false;
    const h = state.skills.basic_qigong;
    if (!h?.unlocked) return false;
    return ((cooldowns.basic_qigong || 0) - Date.now()) <= 0;
  }

  function triggerEmergencyAutoRecall(reason) {
    log(`🚨 [자동사냥 위험 감지] ${reason} 비상 귀환을 시도합니다!`, "line-warn");
    stopAutoHunt("");
    useRecall(true);
  }

  function checkAutoPotion(inCombat = true) {
    if (!state.autoPotionPct || state.autoPotionPct <= 0) return false;
    const st = calcStats(state);
    const hpPct = (state.hp / Math.max(1, st.maxHp)) * 100;
    if (hpPct > state.autoPotionPct) return false;

    const deficit = st.maxHp - state.hp;
    const med = pickBestMedicine(deficit, false);
    if (med) {
      log(`💊 [자동물약] 기혈 ${Math.round(hpPct)}% → ${med} 자동 복용!`, "line-heal");
      useItem(med);
      return true;
    }
    if (inCombat && state.autoHunt && hpPct <= 25) {
      triggerEmergencyAutoRecall("기혈이 25% 이하이고 회복 약품이 없습니다!");
      return true;
    }
    return false;
  }

  function stopAutoHunt(reason = "") {
    const wasOn = state.autoHunt || !!autoHuntTimer;
    state.autoHunt = false;
    if (autoHuntTimer) { clearInterval(autoHuntTimer); autoHuntTimer = null; }
    if (wasOn && reason) {
      log(`🤖 [자동사냥 종료] ${reason}`, "line-muted");
    }
  }

  function executeAutoHuntEngage() {
    const alive = (roomEnemies[state.roomId] || []).filter((e) => e.hp > 0);
    if (!alive.length) return;
    const autoId = state.autoSkillId;
    const autoSk = autoId && autoId !== "none" ? SKILLS[autoId] : null;
    const autoSt = autoSk ? state.skills[autoId] : null;

    if (autoSk && autoSt?.unlocked && autoSk.type !== "heal" && autoSk.type !== "qinggong") {
      const forms = unlockedForms(autoSk, autoSt.star);
      const nextForm = forms[autoSt.formCursor % forms.length] || forms[0];
      const mpNeed = nextForm.mp ?? autoSk.mpCost;
      const cdRem = (cooldowns[autoSk.id] || 0) - Date.now();
      if (cdRem <= 0 && state.mp >= mpNeed + 25) {
        castSkill(autoSk.name, true);
        return;
      }
    }
    // 내공 부족/쿨타임/평타 설정 시 평타로 바로 교전 시작
    const pStats = calcStats(state);
    const sect = SECTS[state.sect] || SECTS.none;
    const target = alive[0];
    const tm = MONSTERS[target.mId];
    const wInst = getGearByUid(state, state.equip.weapon);
    const weaponName = wInst ? getGearDisplayName(wInst) : "맨손";
    const isCrit = Math.random() < 0.16;
    const baseAuto = Math.max(6, Math.round((10 + pStats.atk * 0.85) * sect.atkMult * getRealmDmgBoost(state.realmId) * (pStats.outDmgMult || 1.0) * (isCrit ? (1.75 + (pStats.critDmg || 0)) : 1.0)));
    target.hp = Math.max(0, target.hp - baseAuto);
    const inten = describeIntensity(baseAuto, eMaxHp(target, tm));
    const sfxType = wInst ? "sword" : "palm";
    startCombat(1000);
    if (isCrit) {
      playSfx("crit"); triggerEffect("flash-gold");
      log(`💥 [자동사냥·치명타!] ${weaponName}으로 ${target.slot}.${tm.name}${josa(tm.name, ["을", "를"])} ${inten.label} 후려쳤습니다! ${pick(SOUND_POOL[sfxType])} (-${fmtNum(baseAuto)})`, "line-gold");
    } else {
      playSfx(sfxType);
      log(`🤖 [자동사냥·평타] ${weaponName}으로 ${target.slot}.${tm.name}${josa(tm.name, ["을", "를"])} ${inten.label} 때렸습니다. ${pick(SOUND_POOL[sfxType])} (-${fmtNum(baseAuto)})`, inten.cls);
    }
    if (target.hp === 0) processMobDeath(target, tm, false);
    finishCombatIfCleared(state.roomId);
  }

  function runAutoHuntTick() {
    if (!state.autoHunt) return;
    if (isOverlayBlockingAggro()) return;
    const r = ROOMS[state.roomId];
    if (!r || r.safe) {
      stopAutoHunt("안전지역에서는 자동사냥이 중단됩니다.");
      renderHUD(); save();
      return;
    }

    if (state.fsm === "COMBAT") {
      checkAutoPotion(true);
      return;
    }
    if (state.fsm === "MEDITATE") return;
    if (state.fsm === "REST") {
      stopRest();
    }

    const st = calcStats(state);
    const hpPct = (state.hp / Math.max(1, st.maxHp)) * 100;
    const mpPct = (state.mp / Math.max(1, st.maxMp)) * 100;

    // 1. 위험 체력 방어
    if (hpPct <= 25) {
      const med = pickBestMedicine(st.maxHp - state.hp, false);
      if (med) {
        log(`💊 [자동물약] 위험 기혈 ${Math.round(hpPct)}% → ${med} 자동 복용!`, "line-heal");
        useItem(med);
        renderHUD(); save();
        return;
      }
      if (canUseHealSkillNow()) {
        castSkill("운기조식", true);
        renderHUD(); save();
        return;
      }
      triggerEmergencyAutoRecall("기혈이 25% 이하이고 회복 수단이 없습니다!");
      renderHUD(); save();
      return;
    }

    // 2. 전투 전 정비 (기혈 75% 미만 또는 내공 45% 미만)
    if (hpPct < 75 || mpPct < 45) {
      if (canUseHealSkillNow()) {
        castSkill("운기조식", true);
        renderHUD(); save();
        return;
      }
      if (hpPct < 55) {
        const med = pickBestMedicine(st.maxHp - state.hp, false);
        if (med) {
          log(`💊 [자동사냥·정비] 기혈 ${Math.round(hpPct)}% → ${med} 복용!`, "line-heal");
          useItem(med);
          renderHUD(); save();
          return;
        }
      } else if (mpPct < 30 && (state.inventory["청심단"] || 0) > 0) {
        log(`💊 [자동사냥·정비] 내공 ${Math.round(mpPct)}% → 청심단 복용!`, "line-heal");
        useItem("청심단");
        renderHUD(); save();
        return;
      }
      // 운기조식 쿨타임 대기 중이면 다음 틱 재시도
      if (state.skills.basic_qigong?.unlocked && hpPct < 70) return;
    }

    // 3. 살아있는 적 교전 돌입
    const alive = (roomEnemies[state.roomId] || []).filter((e) => e.hp > 0);
    if (alive.length) {
      executeAutoHuntEngage();
      renderHUD(); save();
    }
  }

  function startAutoHunt() {
    const r = ROOMS[state.roomId];
    if (!r || r.safe) {
      return log("안전지역에서는 자동사냥을 켤 수 없습니다. 사냥터로 이동한 뒤 다시 시도하세요.", "line-muted");
    }
    if (state.fsm === "BREAKTHROUGH") {
      return log("운기 돌파 중에는 자동사냥을 켤 수 없습니다. ('중단'으로 취소)", "line-muted");
    }
    if (state.autoHunt && autoHuntTimer) {
      return log("이미 자동사냥 중입니다. ('자동사냥 끔'으로 중지)", "line-muted");
    }
    state.autoHunt = true;
    log(`🤖 [자동사냥 시작] ${r.name}에서 교전·회복·재출현 공략을 자동 수행합니다! (자동물약 ${state.autoPotionPct ? `${state.autoPotionPct}% 이하` : "끔"}, 위험 시 비상 귀환)`, "line-heal");
    if (autoHuntTimer) clearInterval(autoHuntTimer);
    autoHuntTimer = setInterval(runAutoHuntTick, 1200);
    runAutoHuntTick();
  }

  function toggleAutoHunt() {
    if (state.autoHunt) stopAutoHunt("수동으로 중지했습니다.");
    else startAutoHunt();
  }

  function isScrollMaxed(itemName) {
    const it = ITEMS[itemName];
    if (!it || it.type !== "scroll") return false;
    const skSt = state.skills[it.skillId];
    return !!(skSt && skSt.unlocked && skSt.star >= MAX_SKILL_STAR);
  }

  function bulkSellDuplicates() {
    let salvagedGear = 0, stonesGot = 0, shardsGot = 0, silverGot = 0;

    // 1) 미착용 하급(일반/고급) 또는 지난 경지 중복 장비 일괄 분해 → 정련석 + 은량
    const copyBag = [...(state.gearBag || [])];
    for (const inst of copyBag) {
      const slot = getItemSlot(inst.name);
      if (slot && state.equip[slot] === inst.uid) continue;
      if (state.pinnedGearUid === inst.uid) continue;
      const it = ITEMS[inst.name];
      const gMeta = ITEM_GRADES[inst.grade] || ITEM_GRADES.common;
      const reqR = it?.reqRealm ?? 0;
      const isOldLow = gMeta.autoSalvage && reqR <= state.realmId;
      const isDupLower = reqR < state.realmId && inst.grade !== "legend" && inst.grade !== "hero";
      if (it?.setId && AUTO_SALVAGE_PROTECT_SETS.includes(it.setId)) continue;
      if (isOldLow || isDupLower) {
        const res = salvageGearByUid(inst.uid, true);
        if (res) { salvagedGear += 1; stonesGot += res.stones; silverGot += res.silverGain; }
      }
    }

    // 2) 12성 완료 무공서 일괄 환원 → 무학심득
    for (const [name, qty] of Object.entries({ ...state.inventory })) {
      const it = ITEMS[name];
      if (!it || it.type !== "scroll" || qty <= 0) continue;
      if (isScrollMaxed(name)) {
        const sh = (it.shardValue || GRADE_SHARD_VALUE[it.grade] || 1) * qty;
        removeItem(name, qty);
        state.inventory["무학심득"] = (state.inventory["무학심득"] || 0) + sh;
        shardsGot += sh;
      }
    }

    if (!salvagedGear && !shardsGot) {
      return log("정리할 지난 경지 하급 장비나 12성 초과 무공서가 없습니다. (보구/신기·핀 고정·착용중·수련중 비급은 보호됨)", "line-muted");
    }
    playSfx("heal");
    triggerEffect("flash-gold");
    log(`♻ [일괄 정리 완료] 장비 분해 ${salvagedGear}점(정련석 +${stonesGot}, 은량 +${silverGot}냥) · 12성 비급 환원(무학심득 +${shardsGot})`, "line-gold");
  }

  // ---------- v8.4 시나리오 · NPC · 기연 퀘스트 엔진 ----------
  function getRoomNpcs(roomId) {
    return Object.values(NPCS).filter((n) => n.roomId === roomId);
  }

  function hasRoomUnsearchedSpot(roomId) {
    const sp = SEARCH_SPOTS[roomId];
    return !!(sp && !state.searched[sp.id]);
  }

  function roomHasDeliverableQuest(roomId) {
    return getRoomNpcs(roomId).some((npc) =>
      (npc.deliver || []).some((d) => !state.flags[d.onceFlag] && (state.inventory[d.item] || 0) > 0)
    );
  }

  function checkCondition(cond) {
    if (!cond) return true;
    if (cond.flag && !state.flags[cond.flag]) return false;
    if (cond.notFlag && state.flags[cond.notFlag]) return false;
    if (cond.hasItem && (state.inventory[cond.hasItem] || 0) <= 0) return false;
    if (cond.minRealm !== undefined && state.realmId < cond.minRealm) return false;
    if (cond.minKills) {
      for (const [mobId, need] of Object.entries(cond.minKills)) {
        if ((state.kills[mobId] || 0) < need) return false;
      }
    }
    return true;
  }

  function applyReward(rw) {
    if (!rw) return;
    const got = [];
    if (rw.exp) { gainExp(rw.exp, true); got.push(`경험치 +${fmtNum(rw.exp)}`); }
    if (rw.silver) { state.silver += rw.silver; got.push(`은량 +${rw.silver}냥`); }
    if (rw.insurance) { state.insuranceCount += rw.insurance; got.push(`표국보험 +${rw.insurance}회`); }
    if (rw.rebirthPoints) { state.rebirthPoints = (state.rebirthPoints || 0) + rw.rebirthPoints; got.push(`윤회 영근 +${rw.rebirthPoints}`); }
    if (Array.isArray(rw.items)) {
      rw.items.forEach((it) => {
        if (ITEMS[it.name]) {
          addItem(it.name, it.qty || 1);
          got.push(it.qty > 1 ? `${it.name} ×${it.qty}` : it.name);
        }
      });
    }
    if (got.length) {
      playSfx("heal");
      triggerEffect("flash-gold");
      log(`★ 보상 획득: ${got.join(", ")}`, "line-gold");
    }
  }

  function applyFlagsAndQuest(obj) {
    if (!obj) return;
    if (Array.isArray(obj.setFlags)) {
      obj.setFlags.forEach((fl) => { state.flags[fl] = true; });
    }
    if (obj.setStoryFlags && typeof obj.setStoryFlags === "object") {
      state.storyFlags = state.storyFlags || defaultStoryFlags();
      for (const [k, v] of Object.entries(obj.setStoryFlags)) {
        state.storyFlags[k] = v;
        const clue = STORY_CLUES.find((c) => c.id === k);
        if (clue && !state.clueLog.some((x) => x.id === k)) {
          state.clueLog.push({ id:k, title:clue.title, text:clue.effect });
        }
      }
    }
    if (obj.startQuest && QUESTS[obj.startQuest] && !state.quests[obj.startQuest]) {
      state.quests[obj.startQuest] = "active";
      log(`📜 [새 기연 시작] 《${QUESTS[obj.startQuest].title}》 — '임무'에서 진행 현황을 확인하세요.`, "line-quest");
    }
    if (obj.completeQuest && QUESTS[obj.completeQuest] && state.quests[obj.completeQuest] !== "done") {
      state.quests[obj.completeQuest] = "done";
      log(`🏆 [기연 완료] 《${QUESTS[obj.completeQuest].title}》 완수!`, "line-gold");
    }
  }

  function findNpcInRoom(roomId, query) {
    const list = getRoomNpcs(roomId);
    if (!list.length) return { npc: null, list };
    const q = (query || "").trim();
    if (!q) {
      return list.length === 1 ? { npc: list[0], list } : { npc: null, list };
    }
    const npc = list.find((n) => n.name === q || (n.aliases || []).includes(q) || n.name.includes(q));
    return { npc: npc || null, list };
  }

  function renderInlineRoomActions(roomId) {
    const npcs = getRoomNpcs(roomId);
    const sp = hasRoomUnsearchedSpot(roomId) ? SEARCH_SPOTS[roomId] : null;
    if (!npcs.length && !sp) return;

    const logEl = document.getElementById("log");
    const row = document.createElement("div");
    row.className = "inline-actions";

    npcs.forEach((npc) => {
      const bTalk = document.createElement("button");
      bTalk.type = "button";
      bTalk.textContent = `💬 대화: ${npc.name}`;
      bTalk.addEventListener("click", () => exec(`대화 ${npc.name}`));
      row.appendChild(bTalk);

      (npc.deliver || []).forEach((d) => {
        if (!state.flags[d.onceFlag] && (state.inventory[d.item] || 0) > 0) {
          const bGive = document.createElement("button");
          bGive.type = "button";
          bGive.className = "act-give";
          bGive.textContent = `🎁 전달: ${d.item} → ${npc.name}`;
          bGive.addEventListener("click", () => exec(`전달 ${npc.name} ${d.item}`));
          row.appendChild(bGive);
        }
      });
    });

    if (sp) {
      const bSearch = document.createElement("button");
      bSearch.type = "button";
      bSearch.className = "act-search";
      bSearch.textContent = `🔍 뒤져 (${sp.label})`;
      bSearch.addEventListener("click", () => exec("뒤져"));
      row.appendChild(bSearch);
    }

    logEl.appendChild(row);
    while (logEl.children.length > 150) logEl.removeChild(logEl.firstChild);
    logEl.scrollTop = logEl.scrollHeight;
  }

  function handleTalk(npcQuery) {
    if (state.fsm === "BREAKTHROUGH") return log("운기 돌파 중에는 대화할 수 없습니다. ('중단'으로 취소)", "line-muted");
    if (state.fsm === "MEDITATE") return log("운기조식 중에는 대화할 수 없습니다. ('일어나'로 중단)", "line-muted");
    if (state.fsm === "COMBAT") return log("✖ 교전 중에는 대화할 수 없습니다! 먼저 교전을 마치거나 '도망'하세요.", "line-combat");
    if (state.fsm === "REST") return log("쉬는 중에는 대화할 수 없습니다. 먼저 '일어나'를 입력하세요.", "line-muted");
    refreshAggroGraceForInteraction();

    const { npc, list } = findNpcInRoom(state.roomId, npcQuery);
    if (!list.length) return log("이곳에는 대화할 인물이 없습니다.", "line-muted");
    if (!npc) {
      return log(`대화할 상대를 지정하세요: ${list.map((n) => `대화 ${n.name}`).join(" / ")}`, "line-muted");
    }

    log(`[${npc.name} · ${npc.role}]`, "line-npc");
    const branch = (npc.talkBranches || []).find((b) => checkCondition(b.when));
    if (!branch) {
      log(`"${npc.name}은(는) 조용히 고개만 끄덕입니다."`, "line-npc-say");
      return;
    }
    (branch.lines || []).forEach((ln) => log(`  "${ln}"`, "line-npc-say"));
    applyFlagsAndQuest(branch);
    if (branch.reward) {
      if (!branch.rewardOnceFlag || !state.flags[branch.rewardOnceFlag]) {
        if (branch.rewardOnceFlag) state.flags[branch.rewardOnceFlag] = true;
        applyReward(branch.reward);
      }
    }
    if (Array.isArray(branch.choices) && branch.choices.length) {
      const logEl = document.getElementById("log");
      const crow = document.createElement("div");
      crow.className = "inline-actions";
      branch.choices.forEach((ch) => {
        const cb = document.createElement("button");
        cb.type = "button";
        cb.className = "act-give";
        cb.textContent = `▶ ${ch.label}`;
        cb.addEventListener("click", () => exec(ch.cmd));
        crow.appendChild(cb);
      });
      logEl.appendChild(crow);
      logEl.scrollTop = logEl.scrollHeight;
    }
    renderInlineRoomActions(state.roomId);
  }

  function handleDeliver(argText) {
    if (state.fsm === "BREAKTHROUGH") return log("운기 돌파 중에는 물품을 전달할 수 없습니다. ('중단'으로 취소)", "line-muted");
    if (state.fsm === "MEDITATE") return log("운기조식 중에는 물품을 전달할 수 없습니다. ('일어나'로 중단)", "line-muted");
    if (state.fsm === "COMBAT") return log("✖ 교전 중에는 물품을 전달할 수 없습니다!", "line-combat");
    if (state.fsm === "REST") return log("쉬는 중에는 물품을 전달할 수 없습니다. 먼저 '일어나'를 입력하세요.", "line-muted");
    refreshAggroGraceForInteraction();

    const roomNpcs = getRoomNpcs(state.roomId);
    if (!roomNpcs.length) return log("이곳에는 물품을 전달할 인물이 없습니다.", "line-muted");

    const tokens = argText.trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return log("사용법: 전달 <NPC> <물품명> (예: 전달 취선노인 백사주)", "line-muted");

    let npc = null, itemName = "";
    if (tokens.length === 1) {
      itemName = tokens[0];
      npc = roomNpcs.find((n) => (n.deliver || []).some((d) => d.item === itemName));
      if (!npc) return log(`이곳에서 [${itemName}]을(를) 받는 인물이 없습니다.`, "line-muted");
    } else {
      const npcRes = findNpcInRoom(state.roomId, tokens[0]);
      npc = npcRes.npc;
      itemName = tokens.slice(1).join(" ");
    }

    if (!npc) return log(`'${tokens[0]}' 인물을 이곳에서 찾지 못했습니다. (대상: ${roomNpcs.map((n) => n.name).join(", ")})`, "line-muted");
    if (!ITEMS[itemName]) return log(`'${itemName}'은(는) 알 수 없는 물품입니다.`, "line-muted");

    const rule = (npc.deliver || []).find((d) => d.item === itemName);
    if (!rule) return log(`[${npc.name}]은(는) [${itemName}]을(를) 필요로 하지 않습니다.`, "line-muted");
    if (rule.onceFlag && state.flags[rule.onceFlag]) {
      return log(`이미 [${npc.name}]에게 [${itemName}] 전달을 마쳤습니다.`, "line-muted");
    }
    if ((state.inventory[itemName] || 0) <= 0) {
      return log(`소지품에 [${itemName}]이(가) 없습니다.`, "line-muted");
    }

    if (rule.consume !== false) removeItem(itemName, 1);
    if (Array.isArray(rule.consumeExtraItems)) {
      rule.consumeExtraItems.forEach((ex) => { if ((state.inventory[ex] || 0) > 0) removeItem(ex, 1); });
    }

    log(`[${npc.name}에게 '${itemName}' 전달]`, "line-npc");
    (rule.lines || []).forEach((ln) => log(`  "${ln}"`, "line-npc-say"));
    applyFlagsAndQuest(rule);
    if (rule.reward) applyReward(rule.reward);

    // 2개 유물 모두 전달 등 조합 완료 보상
    if (rule.comboComplete && !state.flags[rule.comboComplete.onceFlag]) {
      const allMet = (rule.comboComplete.needFlags || []).every((fl) => state.flags[fl]);
      if (allMet) {
        state.flags[rule.comboComplete.onceFlag] = true;
        (rule.comboComplete.lines || []).forEach((ln) => log(ln, "line-quest"));
        if (rule.comboComplete.completeQuest) {
          state.quests[rule.comboComplete.completeQuest] = "done";
          log(`🏆 [기연 완료] 《${QUESTS[rule.comboComplete.completeQuest].title}》 완수!`, "line-gold");
        }
        if (rule.comboComplete.reward) applyReward(rule.comboComplete.reward);
      }
    }

    // 추가 조건 충족 시 후속 보상 (예: 독사수 2회 토벌 선완료)
    if (rule.afterCheck && !state.flags[rule.afterCheck.onceFlag] && checkCondition(rule.afterCheck)) {
      state.flags[rule.afterCheck.onceFlag] = true;
      (rule.afterCheck.lines || []).forEach((ln) => log(ln, "line-quest"));
      if (rule.afterCheck.completeQuest) {
        state.quests[rule.afterCheck.completeQuest] = "done";
        log(`🏆 [기연 완료] 《${QUESTS[rule.afterCheck.completeQuest].title}》 완수!`, "line-gold");
      }
      if (rule.afterCheck.reward) applyReward(rule.afterCheck.reward);
    }

    renderInlineRoomActions(state.roomId);
  }

  function handleSearch() {
    if (state.fsm === "BREAKTHROUGH") return log("운기 돌파 중에는 탐색할 수 없습니다. ('중단'으로 취소)", "line-muted");
    if (state.fsm === "MEDITATE") return log("운기조식 중에는 탐색할 수 없습니다. ('일어나'로 중단)", "line-muted");
    if (state.fsm === "COMBAT") return log("✖ 교전 중에는 주변을 뒤질 수 없습니다! 먼저 적을 정리하세요.", "line-combat");
    if (state.fsm === "REST") return log("쉬는 중에는 탐색할 수 없습니다. 먼저 '일어나'를 입력하세요.", "line-muted");
    refreshAggroGraceForInteraction();

    const sp = SEARCH_SPOTS[state.roomId];
    if (!sp) return log("이곳에서는 특별히 숨겨진 흔적이 보이지 않습니다.", "line-muted");
    if (state.searched[sp.id]) return log(`이미 [${sp.label}] 탐색을 마쳤습니다.`, "line-muted");

    state.searched[sp.id] = true;
    playSfx("qi");
    log(`🔍 [${sp.label} 탐색]`, "line-clue");
    (sp.lines || []).forEach((ln) => log(`  ${ln}`, "line-clue"));
    applyFlagsAndQuest(sp);
    if (sp.reward) applyReward(sp.reward);
    renderInlineRoomActions(state.roomId);
  }

  function runRoomEnterEvent(roomId) {
    const ev = ROOM_EVENTS[roomId];
    if (!ev) return;
    if (ev.onceFlag && state.flags[ev.onceFlag]) return;
    if (ev.onceFlag) state.flags[ev.onceFlag] = true;
    (ev.lines || []).forEach((ln) => log(ln, "line-clue"));
  }

  function runKillTriggers(roomId, mobId) {
    KILL_TRIGGERS.forEach((tr) => {
      if (tr.roomId && tr.roomId !== roomId) return;
      if (tr.mobId && tr.mobId !== mobId) return;
      if (tr.onceFlag && state.flags[tr.onceFlag]) return;
      if (tr.onceFlag) state.flags[tr.onceFlag] = true;
      (tr.lines || []).forEach((ln) => log(ln, "line-quest"));
      applyFlagsAndQuest(tr);
      if (tr.reward) applyReward(tr.reward);
    });
  }

  function printAllQuests() {
    log("═══ 돌파 퀘스트 ═══", "line-gold");
    log(`  · ${getQuestStatus()}`, "line-gold");
    log(`═══ 기연 시나리오 (${Object.keys(QUESTS).length}편) ═══`, "line-gold");
    Object.values(QUESTS).forEach((q) => {
      const done = state.flags[q.doneFlag] || state.quests[q.id] === "done";
      const started = state.quests[q.id] === "active";
      const tag = done ? "[완료]" : started ? "[진행중]" : "[미시작]";
      const cls = done ? "line-heal" : started ? "line-quest" : "line-muted";
      const hint = typeof q.stepHint === "function" ? q.stepHint(state.flags, state.inventory, state.kills) : q.startHint;
      log(`  ${tag} 《${q.title}》 (${q.category} · ${q.recommendedRealm})`, cls);
      log(`      → ${hint}`, "line-muted");
      if (!done) log(`      보상: ${q.rewardSummary}`, "line-muted");
    });
  }


  // ---------- v8.3 길찾기(BFS) & 이동 검문 ----------
  function canLeaveRoom() {
    if (state.fsm === "COMBAT") {
      log("✖ 교전 중에는 바로 이동할 수 없습니다. '도망' 또는 '귀환'을 시도하세요.", "line-combat");
      return false;
    }
    if (state.fsm === "REST") {
      log("쉬는 중에는 이동할 수 없습니다. 먼저 '일어나'를 입력하세요.", "line-muted");
      return false;
    }
    clearBreakthrough("⚠️ 자리에서 일어나 주화입마 직전 운기를 멈추었습니다! (수련치·은량 손실 없음)");
    clearMeditate("⚠️ 자리에서 일어나 운기조식을 멈추었습니다.");
    stopAutoHunt("지역 이동으로 자동사냥을 종료했습니다.");
    clearTowerAutoClimbTimer();
    stopTowerSpawner();
    clearAggroGrace();
    return true;
  }

  function formatExits(roomId) {
    const r = ROOMS[roomId];
    return Object.entries(r.exits).map(([dir, destId]) => `${dir}(${ROOMS[destId].name})`).join(" · ");
  }

  function findShortestPath(startId, targetId) {
    if (startId === targetId) return [];
    const queue = [[startId, []]];
    const seen = new Set([startId]);
    while (queue.length) {
      const [cur, path] = queue.shift();
      for (const [dir, nxt] of Object.entries(ROOMS[cur].exits)) {
        if (seen.has(nxt)) continue;
        const nextPath = [...path, { dir, from: cur, to: nxt }];
        if (nxt === targetId) return nextPath;
        seen.add(nxt);
        queue.push([nxt, nextPath]);
      }
    }
    return null;
  }

  function resolveRoomQuery(query) {
    const raw = query.trim();
    const norm = raw.replace(/\s+/g, "").toLowerCase();
    if (!norm) return { candidates: [] };
    if (ROOMS[raw]) return { roomId: raw };
    const all = Object.entries(ROOMS);
    const exact = all.find(([, r]) => r.name.replace(/\s+/g, "").toLowerCase() === norm);
    if (exact) return { roomId: exact[0] };
    const prefix = all.filter(([, r]) => r.name.replace(/\s+/g, "").toLowerCase().startsWith(norm));
    if (prefix.length === 1) return { roomId: prefix[0][0] };
    if (prefix.length > 1) return { candidates: prefix.map(([id, r]) => ({ id, name: r.name })) };
    const sub = all.filter(([, r]) => r.name.replace(/\s+/g, "").toLowerCase().includes(norm));
    if (sub.length === 1) return { roomId: sub[0][0] };
    return { candidates: sub.map(([id, r]) => ({ id, name: r.name })) };
  }

  function travelToRoom(targetId) {
    if (!ROOMS[targetId]) return log("존재하지 않는 지역입니다.", "line-muted");
    const reqRb = ROOMS[targetId].reqRebirth || 0;
    if ((state.rebirthCount || 0) < reqRb) {
      return log(`🔒 [${ROOMS[targetId].name}]은(는) [윤회 ${reqRb}차] 이상 달성 시 열립니다! (상단 [윤회] 버튼 확인)`, "line-combat");
    }
    if (targetId === state.roomId) {
      log(`이미 [${ROOMS[targetId].name}]에 있습니다.`, "line-muted");
      describeRoom(false);
      return;
    }
    if (!canLeaveRoom()) return;

    const steps = findShortestPath(state.roomId, targetId);
    if (!steps || !steps.length) {
      return log(`[${ROOMS[targetId].name}]로 이어지는 길을 찾지 못했습니다.`, "line-combat");
    }
    const lockedStep = steps.find((s) => (ROOMS[s.to]?.reqRebirth || 0) > (state.rebirthCount || 0));
    if (lockedStep) {
      return log(`🔒 경로 중 [${ROOMS[lockedStep.to].name}]이(가) [윤회 ${ROOMS[lockedStep.to].reqRebirth}차] 이상 필요해 진입할 수 없습니다.`, "line-combat");
    }

    const startName = ROOMS[state.roomId].name;
    for (const s of steps) {
      const key = [s.from, s.to].sort().join("--");
      if (!state.visitedEdges.includes(key)) state.visitedEdges.push(key);
      if (!state.visitedRooms.includes(s.to)) state.visitedRooms.push(s.to);
    }
    state.roomId = targetId;
    if (targetId === "tw_arena") {
      const curFl = state.tower?.floor || 1;
      ensureTowerMonsters(curFl);
      if (!hasValidTowerPoolForFloor(curFl)) rollRoomEnemies("tw_arena");
      startTowerSpawner();
    }
    const routeTxt = `${startName} → ` + steps.map((s) => `(${s.dir}) ${ROOMS[s.to].name}`).join(" → ");
    log(`🧭 [길찾기 이동 · ${steps.length}칸] ${routeTxt}`, "line-route");
    describeRoom(true);
  }

  // ---------- v8.3 확대 로컬 미니맵 & 전체 지도 모달 ----------
  function getWorldPos(id) {
    const r = ROOMS[id];
    return { wx: r.mx, wy: r.my };
  }

  function escapeXml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function buildLocalMapSvgContent() {
    const cur = ROOMS[state.roomId];
    const curPos = getWorldPos(state.roomId);
    const visited = new Set(state.visitedRooms);
    const edges = new Set(state.visitedEdges);
    const vw = 460, vh = 270;
    const parts = [];
    const seenEdges = new Set();

    for (const [id, r] of Object.entries(ROOMS)) {
      const p1 = getWorldPos(id);
      for (const [dir, destId] of Object.entries(r.exits)) {
        const key = [id, destId].sort().join("--");
        if (seenEdges.has(key)) continue;
        seenEdges.add(key);

        const p2 = getWorldPos(destId);
        const x1 = p1.wx - curPos.wx, y1 = p1.wy - curPos.wy;
        const x2 = p2.wx - curPos.wx, y2 = p2.wy - curPos.wy;
        const pad = 160;
        if (Math.max(x1, x2) < -vw / 2 - pad || Math.min(x1, x2) > vw / 2 + pad ||
            Math.max(y1, y2) < -vh / 2 - pad || Math.min(y1, y2) > vh / 2 + pad) continue;

        const isAdj = id === state.roomId || destId === state.roomId;
        const isTraveled = edges.has(key);
        const cross = ROOMS[destId].region !== r.region;
        const stroke = isAdj ? "#fbbf24" : isTraveled ? (cross ? "#f59e0b" : "#38bdf8") : "#475569";
        const sw = isAdj ? 2.6 : 1.8;
        parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" ${isTraveled || isAdj ? "" : 'stroke-dasharray="4 4"'} opacity="${isAdj ? 1 : 0.72}" />`);

        if (id === state.roomId || destId === state.roomId) {
          const outDir = id === state.roomId ? dir : M.OPPOSITE_DIR[dir];
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          parts.push(`<g pointer-events="none"><circle cx="${mx}" cy="${my}" r="10" fill="#0d1117" stroke="#fbbf24" stroke-width="1.3" /><text x="${mx}" y="${my + 3.5}" text-anchor="middle" fill="#fde047" font-size="10" font-weight="700">${outDir}</text></g>`);
        }
      }
    }

    const adjIds = new Set(Object.values(cur.exits));
    for (const [id, r] of Object.entries(ROOMS)) {
      const p = getWorldPos(id);
      const x = p.wx - curPos.wx, y = p.wy - curPos.wy;
      if (Math.abs(x) > vw / 2 + 68 || Math.abs(y) > vh / 2 + 26) continue;

      const isCur = id === state.roomId;
      const isAdj = adjIds.has(id);
      const isVis = visited.has(id);
      const regColor = REGIONS[r.region].color;
      const bw = 132, bh = 36;
      const fill = isCur ? "#2a2311" : isAdj ? "#162638" : "#121821";
      const stroke = isCur ? "#fbbf24" : isAdj ? regColor : isVis ? regColor : "#475569";
      const dash = (!isCur && !isVis && !isAdj) ? 'stroke-dasharray="3 3"' : (!isCur && !isVis && isAdj ? 'stroke-dasharray="5 3"' : "");
      const opacity = (isCur || isAdj) ? 1 : isVis ? 0.85 : 0.65;
      const qMark = roomHasDeliverableQuest(id) ? "🎁 " : hasRoomUnsearchedSpot(id) ? "🔍 " : "";
      const tag = r.horde ? " ⚔" : r.spawns?.includes("boss") ? " ☠" : r.safe ? " ·안" : "";

      parts.push(
        `<g class="map-node" data-id="${id}" opacity="${opacity}" style="cursor:pointer">` +
        `<rect x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${isCur ? 2.6 : isAdj ? 1.8 : 1.3}" ${dash} />` +
        `<text x="${x}" y="${y + 4}" text-anchor="middle" fill="${isCur ? "#fde047" : isAdj ? "#f1f5f9" : isVis ? "#cbd5e1" : "#94a3b8"}" font-size="11" font-weight="${isCur || isAdj ? "700" : "500"}">${escapeXml(qMark + r.name + tag)}</text>` +
        `</g>`
      );
    }
    return { viewBox: `${-vw / 2} ${-vh / 2} ${vw} ${vh}`, html: parts.join("") };
  }

  function buildFullMapSvgContent(compact = false) {
    const visited = new Set(state.visitedRooms);
    const edges = new Set(state.visitedEdges);
    const parts = [];
    for (const [, reg] of Object.entries(REGIONS)) {
      parts.push(
        `<g pointer-events="none">` +
        `<rect x="${reg.labelX - 44}" y="${reg.labelY - 12}" width="88" height="20" rx="10" fill="#0d1117" stroke="${reg.color}" stroke-width="1.2" opacity="0.92" />` +
        `<text x="${reg.labelX}" y="${reg.labelY + 2}" text-anchor="middle" fill="${reg.color}" font-size="${compact ? 12 : 11}" font-weight="700">[${escapeXml(reg.name)}]</text>` +
        `</g>`
      );
    }

    const seen = new Set();
    for (const [id, r] of Object.entries(ROOMS)) {
      for (const [, destId] of Object.entries(r.exits)) {
        const key = [id, destId].sort().join("--");
        if (seen.has(key)) continue;
        seen.add(key);
        const p1 = getWorldPos(id), p2 = getWorldPos(destId);
        const isTraveled = edges.has(key);
        const cross = ROOMS[destId].region !== r.region;
        const stroke = isTraveled ? (cross ? "#fbbf24" : "#38bdf8") : "#475569";
        parts.push(`<line x1="${p1.wx}" y1="${p1.wy}" x2="${p2.wx}" y2="${p2.wy}" stroke="${stroke}" stroke-width="${isTraveled ? (compact ? 3 : 2.4) : (compact ? 2 : 1.6)}" ${isTraveled ? "" : 'stroke-dasharray="5 4"'} />`);
      }
    }

    const bw = 132, bh = 34;
    for (const [id, r] of Object.entries(ROOMS)) {
      const p = getWorldPos(id);
      const isCur = id === state.roomId;
      const isVis = visited.has(id);
      const regColor = REGIONS[r.region].color;
      const fill = isCur ? "#3b2f0b" : isVis ? "#16202e" : "#11161e";
      const stroke = isCur ? "#fde047" : isVis ? regColor : "#4b5563";
      const hasQ = roomHasDeliverableQuest(id);
      const hasS = hasRoomUnsearchedSpot(id);
      const isLockedRb = (r.reqRebirth || 0) > (state.rebirthCount || 0);
      const marker = isCur ? "★ " : isLockedRb ? "🔒 " : hasQ ? "🎁 " : hasS ? "🔍 " : r.horde ? "⚔ " : r.spawns?.includes("boss") ? "☠ " : r.escort ? "◈ " : r.shop ? "◆ " : r.joinSect ? "⬡ " : "";
      const txtColor = isCur ? "#fde047" : isVis ? "#f8fafc" : "#cbd5e1";

      parts.push(
        `<g class="map-node" data-id="${id}" style="cursor:pointer">` +
        `<rect x="${p.wx - bw / 2}" y="${p.wy - bh / 2}" width="${bw}" height="${bh}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${isCur ? 3.2 : 1.7}" ${!isVis && !isCur ? 'stroke-dasharray="4 3"' : ""} />` +
        `<text x="${p.wx}" y="${p.wy + 4}" text-anchor="middle" fill="${txtColor}" font-size="${compact ? 11.5 : 11}" font-weight="${isCur ? "700" : "600"}">${escapeXml(marker + r.name)}</text>` +
        `</g>`
      );
    }
    return { viewBox: "-960 -1770 2080 2310", html: parts.join(""), visitedCount: visited.size };
  }

  function renderSideMap() {
    const svg = document.getElementById("side-map");
    if (!svg) return;
    const data = sideMapMode === "full" ? buildFullMapSvgContent(true) : buildLocalMapSvgContent();
    svg.setAttribute("viewBox", data.viewBox);
    svg.innerHTML = data.html;
    svg.querySelectorAll(".map-node").forEach((n) => n.addEventListener("click", () => {
      const destId = n.dataset.id;
      if (destId === state.roomId) { exec("봐"); return; }
      closeSideDrawersOnMobile();
      travelToRoom(destId);
      save(); renderHUD();
    }));
    const btnL = document.getElementById("btn-smap-local");
    const btnF = document.getElementById("btn-smap-full");
    if (btnL) btnL.classList.toggle("on", sideMapMode === "local");
    if (btnF) btnF.classList.toggle("on", sideMapMode === "full");
    const lbl = document.getElementById("map-legend-text");
    if (lbl) {
      lbl.textContent = sideMapMode === "full"
        ? `전체 ${Object.keys(ROOMS).length}방 · 방문 ${state.visitedRooms.length}/${Object.keys(ROOMS).length} · 방 클릭 이동`
        : "주변 확대 · 노란 뱃지는 출구 방향";
    }
  }

  function renderFullMap() {
    const svg = document.getElementById("fullmap");
    if (!svg) return;
    const data = buildFullMapSvgContent(false);
    svg.setAttribute("viewBox", data.viewBox);
    svg.style.width = `${fullMapZoomPct}%`;
    svg.style.minWidth = `${Math.round(900 * (fullMapZoomPct / 100))}px`;
    svg.innerHTML = data.html;
    svg.querySelectorAll(".map-node").forEach((n) => n.addEventListener("click", () => {
      const destId = n.dataset.id;
      closeFullMap();
      closeSideDrawersOnMobile();
      travelToRoom(destId);
      save(); renderHUD();
    }));
    const footEl = document.getElementById("fullmap-status");
    if (footEl) footEl.textContent = `현 위치: ${ROOMS[state.roomId].name} · 방문 ${data.visitedCount}/${Object.keys(ROOMS).length}곳 · 배율 ${fullMapZoomPct}%`;
  }

// ---------- v11.1 비급개방 구간 선택 창 (자연경~절대자 만렙 6단계) ----------
  const UNLOCK_PRESETS = [
    {
      id: "r8_start",
      label: "자연경 입문",
      sub: "Lv.8,501 · 30무공 10★ · 탑 90층",
      desc: "천겁 마존·북해빙궁 도전 및 초인 진입 전 구간을 직접 플레이할 때 적합",
      realmId: 8, level: 8501, naegi: 3500, silver: 50000, insurance: 5,
      star: 10, transcend: 0, refine: 3, towerFloor: 90,
      gear: ["천겁을가른검","무극도의","파계옥관","생사반전완갑","태허답운화","칠성금부요대","황천망혼옥","태초혼원지환"],
      items: [["청심환(극)", 10], ["정련석", 200], ["무학심득", 200], ["초월각성석", 30]]
    },
    {
      id: "r8_full",
      label: "자연경 원만",
      sub: "Lv.10,000 · 30무공 12★ · 탑 100층",
      desc: "자연경 졸업 스펙으로 [초인] 돌파와 포달랍궁 개척부터 테스트",
      realmId: 8, level: 10000, naegi: 5000, silver: 100000, insurance: 5,
      star: 12, transcend: 0, refine: 5, towerFloor: 100,
      gear: ["천겁을가른검","무극도의","파계옥관","생사반전완갑","태허답운화","칠성금부요대","황천망혼옥","태초혼원지환"],
      items: [["청심환(극)", 15], ["보리청정단", 5], ["정련석", 300], ["무학심득", 350], ["초월각성석", 80]]
    },
    {
      id: "r9_super",
      label: "초인(超人)",
      sub: "Lv.10,001 · 초월 I · 탑 115층",
      desc: "R9 밀교법왕 세트 · 서역 포달랍궁 & 탑 심층 101~115층 구간",
      realmId: 9, level: 10001, naegi: 8000, silver: 200000, insurance: 8,
      star: 12, transcend: 1, refine: 4, towerFloor: 115,
      gear: ["대륜금강장","법왕가사포","연화금관","밀교범자호완","사막행법화","만다라요대","보리사리옥패","팔보지환"],
      items: [["보리청정단", 15], ["법왕사리단", 2], ["정련석", 400], ["무학심득", 450], ["초월각성석", 180]]
    },
    {
      id: "r10_mugeuk",
      label: "무극(無極)",
      sub: "Lv.15,001 · 초월 II · 탑 135층",
      desc: "R10 천산혈마 세트 · 천산 마교 총단 & 탑 116~135층 구간",
      realmId: 10, level: 15001, naegi: 15000, silver: 500000, insurance: 10,
      star: 12, transcend: 2, refine: 6, towerFloor: 135,
      gear: ["천산혈마도","만마혈린갑","빙혈마관","혈해파쇄호완","귀종빙영보화","천마흑혈요대","천산빙정옥패","혈마무애지환"],
      items: [["구천혼원약", 15], ["천산혈정단", 2], ["정련석", 500], ["무학심득", 600], ["초월각성석", 350]]
    },
    {
      id: "r11_abs",
      label: "절대자(絕對者)",
      sub: "Lv.22,001 · 초월 III · 탑 150층",
      desc: "R11 태허무극 세트 · 태허신전 & 150층 무한 제단 도전 구간",
      realmId: 11, level: 22001, naegi: 25000, silver: 1000000, insurance: 10,
      star: 12, transcend: 3, refine: 8, towerFloor: 150,
      gear: ["태허무극검","태허천도포","구천신관","무극파천호완","태허어공화","건곤성진요대","태허혼원옥패","절대윤회지환"],
      items: [["구천혼원약", 20], ["태허절대단", 3], ["정련석", 700], ["무학심득", 800], ["초월각성석", 600]]
    },
    {
      id: "r11_max",
      label: "절대자 만렙 ★",
      sub: "Lv.30,000 · 피해 ×5.0 · 초월 III",
      desc: "만렙 각성(피해 ×5.0·받피 -15%·주천 +25%) + 풀강 신기 + 극의 정진 즉시 체험",
      realmId: 11, level: 30000, naegi: 35000, silver: 1500000, insurance: 15,
      star: 12, transcend: 3, refine: 10, towerFloor: 150, isMax: true,
      gear: ["태허무극검","태허천도포","구천신관","무극파천호완","태허어공화","건곤성진요대","태허혼원옥패","절대윤회지환"],
      items: [["구천혼원약", 30], ["태허절대단", 5], ["정련석", 1000], ["무학심득", 1000], ["초월각성석", 1000]]
    },
    {
      id: "rb1_sun",
      label: "윤회 1차 (선계) ♻",
      sub: "Lv.30,000 · 천외천 해금 · 탑 160층",
      desc: "윤회 1차 선계 차원 · 천외태상 장비 체험 · 영근 15개 즉시 지급",
      realmId: 11, level: 30000, naegi: 40000, silver: 2000000, insurance: 20,
      star: 12, transcend: 3, refine: 10, towerFloor: 160, isMax: true,
      rebirthCount: 1, worldTier: 1, rebirthPoints: 15, rbPerks: { atk:2, def:1, exp:1, luck:1 },
      gear: ["혼원태상검","천외태상포","구천신관","무극파천호완","태허어공화","건곤성진요대","성해옥패","윤회태상지환"],
      items: [["태상혼원약", 30], ["태허절대단", 5], ["정련석", 1500], ["무학심득", 1500], ["초월각성석", 1500]]
    },
    {
      id: "rb3_hon",
      label: "윤회 3차 (혼원) ♻",
      sub: "Lv.30,000 · HP×11 · 탑 200층",
      desc: "윤회 3차 혼원 차원 · 천외 옥좌 & 심연 200층 · 영근 40개 지급",
      realmId: 11, level: 30000, naegi: 48000, silver: 3000000, insurance: 30,
      star: 12, transcend: 3, refine: 10, towerFloor: 200, isMax: true,
      rebirthCount: 3, worldTier: 3, rebirthPoints: 40, rbPerks: { atk:6, def:4, exp:4, luck:4 },
      gear: ["혼원태상검","천외태상포","구천신관","무극파천호완","태허어공화","건곤성진요대","성해옥패","윤회태상지환"],
      items: [["태상혼원약", 50], ["태허절대단", 10], ["정련석", 3000], ["무학심득", 3000], ["초월각성석", 3000]]
    }
  ];

  function renderUnlockModal() {
    const grid = document.getElementById("unlock-preset-grid");
    if (!grid) return;
    grid.innerHTML = UNLOCK_PRESETS.map((p) => {
      const badgeCls = p.isMax ? "unlock-badge is-max" : (p.realmId >= 10 ? "unlock-badge is-hi" : "unlock-badge");
      return (
        `<button type="button" class="unlock-card${p.isMax ? " is-max" : ""}" data-upreset="${p.id}">` +
        `<div class="unlock-card-head"><b>${escapeXml(p.label)}</b><span class="${badgeCls}">${escapeXml(REALMS[p.realmId]?.name.split("(")[0] || "")}</span></div>` +
        `<div class="unlock-card-sub">${escapeXml(p.sub)}</div>` +
        `<div class="unlock-card-desc">${escapeXml(p.desc)}</div>` +
        `</button>`
      );
    }).join("");
    grid.querySelectorAll("[data-upreset]").forEach((btn) => {
      btn.addEventListener("click", () => applyUnlockPreset(btn.dataset.upreset));
    });
  }

  function openUnlockModal() {
    clearBreakthrough("⚠️ 비급개방 선택 창을 열어 운기를 멈추었습니다.");
    clearMeditate("⚠️ 비급개방 선택 창을 열어 운기조식을 멈추었습니다.");
    stopAutoHunt("비급개방 선택 창 열람으로 자동사냥을 잠시 중단했습니다.");
    clearAggroGrace();
    renderUnlockModal();
    const modal = document.getElementById("unlock-modal");
    if (modal) modal.classList.add("on");
    else applyUnlockPreset("r11_abs");
  }

  function closeUnlockModal() {
    const modal = document.getElementById("unlock-modal");
    if (modal) modal.classList.remove("on");
    if (state.fsm === "IDLE" && !isOverlayBlockingAggro()) {
      evaluateRoomAggro(state.roomId, "enter");
      renderHUD();
    }
  }

  function applyUnlockPreset(presetId) {
    const p = UNLOCK_PRESETS.find((x) => x.id === presetId || x.label.includes(presetId));
    if (!p) return log("존재하지 않는 비급개방 구간입니다.", "line-muted");

    const autoEquip = document.getElementById("opt-unlock-equip")?.checked !== false;
    const resetApex = !!document.getElementById("opt-unlock-reset-apex")?.checked;

    clearBreakthrough(""); clearMeditate(""); stopAutoHunt(""); stopRest(); clearTowerAutoClimbTimer(); stopTowerSpawner(); stopCombat(); resetCombatRuntime();

    state.realmId = p.realmId;
    state.level = p.level;
    state.exp = 0;
    state.expBank = 0;
    state.naegi = Math.max(state.naegi || 0, p.naegi);
    state.silver = Math.max(state.silver || 0, p.silver);
    state.insuranceCount = Math.max(state.insuranceCount || 0, p.insurance);

    const kAdd = { swordman:1, venom:1, boss:1, boss_ingangsi_chief:1, boss_cheongangsi:1, boss_hwagyeong_gatekeeper:1 };
    if (p.realmId >= 10) kAdd.boss_potala_king = 1;
    if (p.realmId >= 11) kAdd.boss_tianshan_lord = 1;
    state.kills = { ...state.kills, ...kAdd };

    state.storyFlags = {
      clue_pawnshop_herb: true, choice_oldman_pill: state.storyFlags?.choice_oldman_pill || "pill_reported",
      clue_tomb_talisman: true, clue_tomb_stele: true, clue_sect_seal: true, clue_demon_echo: true
    };

    for (const id of Object.keys(SKILLS)) {
      state.skills[id] = {
        unlocked: true,
        star: p.star,
        mastery: p.star >= 12 ? 100 : 0,
        formCursor: 0,
        scrolls10Plus: 0,
        transcend: p.transcend || 0
      };
    }
    state.autoSkillId = "dokgo_sword";
    state.activeQinggongId = p.realmId >= 10 ? "manma_step" : "neungpa";
    qinggongSuspended = false;

    if (p.rebirthCount !== undefined) {
      state.rebirthCount = Math.max(state.rebirthCount || 0, p.rebirthCount);
      state.maxWorldTier = Math.max(state.maxWorldTier || 0, state.rebirthCount);
      state.worldTier = p.worldTier ?? p.rebirthCount;
      state.rebirthPoints = Math.max(state.rebirthPoints || 0, p.rebirthPoints || 0);
      if (p.rbPerks) state.rebirthPerks = { ...p.rbPerks };
    }
    state.tower = {
      ...(state.tower || {}),
      maxUnlocked: Math.max(state.tower?.maxUnlocked || 1, p.towerFloor),
      maxClearedFloor: Math.max(state.tower?.maxClearedFloor || 0, p.towerFloor - 1)
    };
    resetAllEnemies();

    for (const gName of p.gear) {
      if (!ITEMS[gName]) continue;
      const inst = rollGearInstance(gName, { fromDrop: false });
      if (!inst) continue;
      inst.refine = Math.min(REFINE_CONFIG.maxLevel, p.refine || 0);
      state.gearBag.push(inst);
      if (autoEquip) {
        const slot = getItemSlot(gName);
        if (slot) state.equip[slot] = inst.uid;
      }
    }

    for (const [nm, qty] of p.items) {
      if (ITEMS[nm]) state.inventory[nm] = (state.inventory[nm] || 0) + qty;
    }

    if (p.isMax) {
      state.maxLvRewarded = true;
      state.activeTitle = MAX_LV_CFG.title || "만고절대자";
      if (resetApex) { state.apexRank = 0; state.apexExp = 0; }
    } else {
      state.maxLvRewarded = false;
      state.apexRank = 0;
      state.apexExp = 0;
      if (state.activeTitle === (MAX_LV_CFG.title || "만고절대자")) state.activeTitle = "";
    }

    const st = calcStats(state);
    state.hp = st.maxHp;
    state.mp = st.maxMp;
    const modal = document.getElementById("unlock-modal");
    if (modal) modal.classList.remove("on");
    playSfx("heal");
    triggerEffect("flash-gold");
    log(`★ [비급 개방 · ${p.label}] Lv.${fmtNum(state.level)} ${REALMS[state.realmId].name} · 30무공 ${p.star}★${p.transcend ? ` 초월${p.transcend}` : ""} · 장비 +${p.refine}${autoEquip ? " 자동착용" : ""} · 탑 ${p.towerFloor}층 해금!`, "line-bt-done");
    if (p.isMax) {
      log(`👑 [만렙 각성 적용] 최종 피해 ×${st.maxLvDmgMult.toFixed(1)}배 · 받피 -15% · 주천 +25% · 정진 ${state.apexRank}/${MAX_LV_CFG.apex.maxRank}`, "line-gold");
    }
    printPrompt();
    save(true);
    renderHUD();
  }

// ---------- v11.2 윤회(환생) · 영근 패시브 · 차원(World Tier) 전환 엔진 ----------
  let lastWtSelSig = "";
  function renderWorldTierSelect() {
    const sel = document.getElementById("world-tier-select");
    if (!sel) return;
    const maxT = Math.max(state.rebirthCount || 0, state.maxWorldTier || 0);
    const curT = Math.min(maxT, state.worldTier || 0);
    const sig = `${maxT}:${curT}`;
    if (sig !== lastWtSelSig || sel.options.length === 0) {
      lastWtSelSig = sig;
      const opts = [];
      for (let t = 0; t <= maxT; t++) {
        opts.push(`<option value="${t}"${t === curT ? " selected" : ""}>${WT_CFG.tierName(t)} · HP×${WT_CFG.hpMult(t)} · EXP×${WT_CFG.expMult(t)}</option>`);
      }
      sel.innerHTML = opts.join("");
      sel.value = String(curT);
    } else if (document.activeElement !== sel) {
      sel.value = String(curT);
    }
  }

  function setWorldTier(tierInput) {
    const maxT = Math.max(state.rebirthCount || 0, state.maxWorldTier || 0);
    const t = Math.max(0, Math.min(maxT, Math.floor(Number(tierInput) || 0)));
    if (tierInput > maxT) {
      log(`🔒 [${WT_CFG.tierName(tierInput)}] 차원은 윤회 ${tierInput}차 달성 시 열립니다! (현재 해금: ${maxT}차)`, "line-combat");
      return false;
    }
    if (state.fsm === "COMBAT" || state.fsm === "TELEGRAPH") {
      log("✖ 교전 중에는 차원 난이도를 변경할 수 없습니다. '도망' 또는 '귀환' 후 전환하세요.", "line-combat");
      return false;
    }
    if (state.fsm === "BREAKTHROUGH" || state.fsm === "MEDITATE") {
      log("✖ 운기 중에는 차원 난이도를 변경할 수 없습니다.", "line-combat");
      return false;
    }
    clearAggroGrace();
    stopRest();
    stopAutoHunt("차원 전환으로 자동사냥을 멈추었습니다.");
    state.worldTier = t;
    resetAllEnemies();
    playSfx("guard");
    log(`🌀 [차원 전환] ${WT_CFG.tierName(t)} — 적 기혈 ×${WT_CFG.hpMult(t)} · 공격 ×${WT_CFG.atkMult(t)} · EXP ×${WT_CFG.expMult(t)} · 드랍 ×${WT_CFG.dropBoost(t)}`, "line-purple");
    describeRoom(false);
    save(true);
    renderHUD();
    return true;
  }

  function buyRebirthPerk(perkId) {
    const def = (RB_CFG.perks || []).find((p) => p.id === perkId);
    if (!def) return;
    state.rebirthPerks = state.rebirthPerks || { atk:0, def:0, exp:0, luck:0 };
    const curLv = state.rebirthPerks[perkId] || 0;
    if (curLv >= def.maxLv) return log(`[${def.name}]은(는) 이미 최고 레벨(${def.maxLv})입니다.`, "line-gold");
    const cost = typeof def.cost === "function" ? def.cost(curLv) : 2;
    if ((state.rebirthPoints || 0) < cost) return log(`영근이 부족합니다. (필요 ${cost}, 보유 ${state.rebirthPoints || 0})`, "line-muted");
    state.rebirthPoints -= cost;
    state.rebirthPerks[perkId] = curLv + 1;
    const st = calcStats(state);
    state.hp = Math.min(st.maxHp, state.hp);
    playSfx("heal");
    triggerEffect("flash-gold");
    log(`✦ [영근 각성] ${def.name} Lv.${curLv} → Lv.${curLv + 1} (${def.desc})`, "line-gold");
    renderRebirthModal();
    renderHUD();
    save(true);
  }

  function executeRebirth() {
    if ((state.level || 1) < (RB_CFG.reqLevel || MAX_LEVEL)) {
      return log(`✖ 윤회는 만렙(Lv.${fmtNum(RB_CFG.reqLevel || MAX_LEVEL)}) 도달 시 가능합니다. (현재 Lv.${fmtNum(state.level)})`, "line-combat");
    }
    const confirmBox = document.getElementById("opt-rb-confirm");
    if (confirmBox && !confirmBox.checked) {
      return log("✖ [초기화 확인] 체크박스에 체크한 뒤 윤회를 실행해 주세요.", "line-warn");
    }

    clearBreakthrough(""); clearMeditate(""); stopAutoHunt(""); stopRest(); clearTowerAutoClimbTimer(); stopTowerSpawner(); stopCombat(); resetCombatRuntime();

    const gainedPts = (RB_CFG.basePoints || 10) + (state.apexRank || 0);
    state.rebirthCount = Math.min(WT_CFG.maxTierCap || 99, (state.rebirthCount || 0) + 1);
    state.rebirthPoints = (state.rebirthPoints || 0) + gainedPts;
    state.maxWorldTier = Math.max(state.maxWorldTier || 0, state.rebirthCount);
    state.worldTier = state.rebirthCount;

    state.realmId = 0;
    state.level = 1;
    state.exp = 0;
    state.expBank = 0;
    state.silver = 180;
    state.maxLvRewarded = false;
    state.apexRank = 0;
    state.apexExp = 0;
    state.taint = 0;
    state.jucheonGauge = 0;
    state.bloodlust = 0;
    state.kills = {};
    state.roomId = "ly_inn";
    if (!state.endings?.length) state.activeTitle = `윤회 ${state.rebirthCount}차`;

    state.tower.floor = 1;
    state.tower.killsOnFloor = 0;
    if ((state.tower.maxClearedFloor || 0) >= 150 && (state.tower.maxUnlocked || 1) < 151) {
      state.tower.maxUnlocked = 151;
    }

    if (confirmBox) confirmBox.checked = false;
    qinggongSuspended = false;
    resetAllEnemies();
    const st = calcStats(state);
    state.hp = st.maxHp;
    state.mp = st.maxMp;

    playSfx("heal");
    triggerEffect("flash-gold");
    log(`════════════════════════════════`, "line-purple");
    log(`♻ [윤회 ${state.rebirthCount}차 개방!!] 영근 +${gainedPts} (보유 ${state.rebirthPoints}) · 차원 [${WT_CFG.tierName(state.worldTier)}] 진입!`, "line-bt-done");
    log(`  ★ 계승 완료: 30무공(12성·초월) · 8슬롯 장비(경지 제한 해제!) · 6단서/4엔딩 · 영구 내기 · 재료`, "line-gold");
    log(`  🔓 [신규 해금] 태허신전 북쪽 [천외천 4방] & [무한의 탑 151층~∞]!`, "line-loot");
    log(`════════════════════════════════`, "line-purple");
    closeRebirthModal();
    describeRoom(false);
    renderHUD();
    save(true);
  }

  function renderRebirthModal() {
    const info = document.getElementById("rb-status-box");
    const grid = document.getElementById("rb-perk-grid");
    const btnGo = document.getElementById("btn-rb-exec");
    if (!info || !grid || !btnGo) return;

    const canRb = (state.level || 1) >= (RB_CFG.reqLevel || MAX_LEVEL);
    const gainPts = (RB_CFG.basePoints || 10) + (state.apexRank || 0);
    const rb = getRebirthBonuses(state);
    info.innerHTML =
      `<div><b>현재 윤회:</b> ${state.rebirthCount || 0}차 · <b>보유 영근:</b> <span class="badge-gold">${state.rebirthPoints || 0}</span> · <b>차원:</b> ${escapeXml(WT_CFG.tierName(state.worldTier || 0))}</div>` +
      `<div class="s-card-desc">적용 효과: 피해 ×${rb.atkMult.toFixed(2)} · 기혈 ×${rb.hpMult.toFixed(2)} · 받피 ${Math.round((1 - rb.dmgTakenMult) * 100)}% 경감 · EXP ×${rb.expMult.toFixed(2)} · 드랍/재료 ×${rb.luckMult.toFixed(2)}</div>` +
      `<div class="s-card-desc">${canRb ? `✦ 지금 윤회 시 <b>영근 +${gainPts}</b> 획득 (기본 ${RB_CFG.basePoints} + 정진 ${state.apexRank || 0})` : `조건: Lv.${fmtNum(RB_CFG.reqLevel || MAX_LEVEL)} 만렙 필요 (현재 Lv.${fmtNum(state.level)})`}</div>`;

    const pks = state.rebirthPerks || {};
    grid.innerHTML = (RB_CFG.perks || []).map((p) => {
      const lv = pks[p.id] || 0;
      const maxed = lv >= p.maxLv;
      const cost = typeof p.cost === "function" ? p.cost(lv) : 2;
      const ok = !maxed && (state.rebirthPoints || 0) >= cost;
      return (
        `<div class="s-card rb-perk-card">` +
        `<div class="s-card-head"><b>${escapeXml(p.name)} Lv.${lv}/${p.maxLv}</b>` +
        `<button type="button" class="btn-mini ${ok ? "btn-mini-gold" : ""}" data-rbperk="${p.id}" ${ok ? "" : "disabled"}>${maxed ? "MAX" : `+1 (영근${cost})`}</button></div>` +
        `<div class="s-card-desc">${escapeXml(p.desc)}</div>` +
        `</div>`
      );
    }).join("");
    grid.querySelectorAll("[data-rbperk]").forEach((b) =>
      b.addEventListener("click", () => buyRebirthPerk(b.dataset.rbperk))
    );
    btnGo.disabled = !canRb;
    btnGo.textContent = canRb ? `♻ 윤회 ${(state.rebirthCount || 0) + 1}차 실행 (영근 +${gainPts})` : `만렙(Lv.30,000) 필요`;
  }

  function openRebirthModal() {
    clearBreakthrough("⚠️ 윤회 창을 열어 운기를 멈추었습니다.");
    clearMeditate("⚠️ 윤회 창을 열어 운기조식을 멈추었습니다.");
    stopAutoHunt("윤회 창 열람으로 자동사냥을 잠시 중단했습니다.");
    clearAggroGrace();
    renderRebirthModal();
    const modal = document.getElementById("rebirth-modal");
    if (modal) modal.classList.add("on");
  }
  function closeRebirthModal() {
    const modal = document.getElementById("rebirth-modal");
    if (modal) modal.classList.remove("on");
    if (state.fsm === "IDLE" && !isOverlayBlockingAggro()) {
      evaluateRoomAggro(state.roomId, "enter");
      renderHUD();
    }
  }

  function openFullMap() {
    clearBreakthrough("⚠️ 전체 지도를 열어 주화입마 직전 운기를 멈추었습니다! (수련치·은량 손실 없음)");
    clearMeditate("⚠️ 전체 지도를 열어 운기조식을 멈추었습니다.");
    stopAutoHunt("전체 지도 열람으로 자동사냥을 잠시 중단했습니다.");
    clearAggroGrace();
    document.getElementById("map-modal").classList.add("on");
    renderFullMap();
  }
  function closeFullMap() {
    document.getElementById("map-modal").classList.remove("on");
    if (state.fsm === "IDLE" && !isOverlayBlockingAggro()) {
      evaluateRoomAggro(state.roomId, "enter");
      renderHUD();
    }
  }

  function closeSideDrawersOnMobile() {
    if (window.innerWidth < 900) {
      document.getElementById("left-panel").classList.remove("drawer-open");
      document.getElementById("right-panel").classList.remove("drawer-open");
    }
  }

  function setLeftTab(tabName) {
    activeLeftTab = tabName;
    document.querySelectorAll("[data-ltab]").forEach((b) => b.classList.toggle("on", b.dataset.ltab === tabName));
    document.querySelectorAll(".side-pane").forEach((p) => p.classList.toggle("on", p.id === `lpane-${tabName}`));
    renderLeftSideContent();
  }

  function openSidePanel(which, tabName) {
    const lp = document.getElementById("left-panel");
    const rp = document.getElementById("right-panel");
    if (window.innerWidth < 900) {
      lp.classList.toggle("drawer-open", which === "left");
      rp.classList.toggle("drawer-open", which === "right");
    } else if (window.innerWidth < 1280) {
      if (which === "left") {
        lp.classList.add("drawer-open");
        rp.classList.add("drawer-closed");
      } else {
        lp.classList.remove("drawer-open");
        rp.classList.remove("drawer-closed");
      }
    }
    if (which === "left" && tabName) setLeftTab(tabName);
    if (which === "right") renderSideMap();
  }

  // ---------- v8.5 좌측 패널 (임무 / 장비 / 소지품) & 우측 현장 브리핑 ----------
  // ---------- v10.0 심마전 · 전조 3택 · 6플래그 · 4엔딩 · 12성 승급 엔진 ----------
  function countCollectedClues() {
    const sf = state.storyFlags || {};
    let cnt = 0;
    for (const c of STORY_CLUES) {
      if (sf[c.id]) cnt += 1;
    }
    return cnt;
  }

  function hasAllSixClues() {
    return countCollectedClues() >= 6;
  }

  function handleStoryChoice(choiceArg) {
    if (state.storyFlags?.choice_oldman_pill) {
      return log(`이미 노인의 환약 선택을 마쳤습니다. (현재 루트: ${state.storyFlags.choice_oldman_pill === "pill_swallowed" ? "패도·환약 복용" : "정도·정파 신고"})`, "line-muted");
    }
    if (choiceArg.includes("복용") || choiceArg.includes("삼킨")) {
      state.storyFlags.choice_oldman_pill = "pill_swallowed";
      state.flags.choice_oldman_pill_done = true;
      state.taint = Math.min(100, (state.taint || 0) + 18);
      if (!state.clueLog.some((x) => x.id === "choice_oldman_pill")) {
        state.clueLog.push({ id:"choice_oldman_pill", title:"수상한 노인의 환약 (패도)", text:"붉은 환약을 삼켰다. 초절정 심마전에 혈영 심마가 나타난다." });
      }
      addItem("청심환(하)", 1);
      playSfx("warn");
      log("★ [선택 확정 · 패도] 쓴 약기가 혈관을 타고 번지며 단전에 붉은 실금이 그어졌다! (탁기 +18, 청심환(하) 획득)", "line-purple");
      log("  → 초절정 돌파 시 [혈영 심마]와 마주하며, 승리 시 비전 [혈염천마결]을 해금합니다!", "line-clue");
    } else if (choiceArg.includes("신고") || choiceArg.includes("거절")) {
      state.storyFlags.choice_oldman_pill = "pill_reported";
      state.flags.choice_oldman_pill_done = true;
      state.silver += 200;
      addItem("청심단", 1);
      if (!state.clueLog.some((x) => x.id === "choice_oldman_pill")) {
        state.clueLog.push({ id:"choice_oldman_pill", title:"수상한 노인의 환약 (정도)", text:"환약을 전당포와 정파에 알렸다. 초절정 심마전에 백의 집행자가 나타난다." });
      }
      playSfx("guard");
      log("★ [선택 확정 · 정도] 환약을 거절하고 장삼에게 넘겼다. 노인은 씁쓸히 웃으며 골목 너머로 사라졌다. (은량 +200냥, 청심단 획득)", "line-heal");
      log("  → 초절정 돌파 시 [백의 집행자]와 마주하며, 승리 시 비전 [청명태허결]을 해금합니다!", "line-clue");
    } else {
      log("사용법: 선택 환약복용 | 선택 환약신고", "line-muted");
    }
  }

  function startInnerDemonDuel(nextRealm) {
    if (state.autoHunt) stopAutoHunt("심마전 돌파를 위해 자동사냥을 멈췄습니다.");
    if (state.fsm === "REST") stopRest();
    if (state.fsm === "MEDITATE") clearMeditate("");
    const isEvil = state.storyFlags?.choice_oldman_pill === "pill_swallowed";
    const bossId = isEvil ? "boss_inner_demon_evil" : "boss_inner_demon_ortho";
    const bm = MONSTERS[bossId];
    if (!bm) return;
    resetCombatRuntime();
    innerDemonSession = { nextRealmId: nextRealm.id, silverCost: nextRealm.quest?.silverCost || 0, isEvil, bossId };
    roomEnemies[state.roomId] = [{ ...makeEnemyInst(1, bossId, state.worldTier || 0), isTempDemon:true }];
    state.fsm = "COMBAT";
    playSfx("warn");
    triggerEffect("flash-red");
    log(`⚡ [초절정 돌파 심마전 개시!] ${isEvil ? "단전 깊은 곳에서 붉은 안개가 피어오르며" : "대나무 숲 안개가 갈라지며"} 【${bm.name}】이(가) 모습을 드러냈다!`, "line-purple");
    if (state.storyFlags?.clue_sect_seal) {
      log(`  * [단서 반응: 청동 봉인패] ${isEvil ? "환약의 정체를 깨달아 심마의 탁기 증가량이 35% 감소합니다!" : "집행자의 위선을 간파해 방어력이 크게 떨어집니다!"}`, "line-clue");
    }
    renderHUD(); save();
    scheduleCombatStep(900, runStaggeredCombatCycle);
  }

  function resolveInnerDemonVictory(session) {
    innerDemonSession = null;
    const next = REALMS[session.nextRealmId];
    if (session.silverCost > 0 && state.silver >= session.silverCost) state.silver -= session.silverCost;
    state.realmId = next.id;
    if (state.level < next.reqLv) state.level = next.reqLv;
    state.storyFlags.clue_demon_echo = true;
    state.demonPassive = session.isEvil ? "evil" : "ortho";
    if (!state.clueLog.some((x) => x.id === "clue_demon_echo")) {
      state.clueLog.push({
        id:"clue_demon_echo",
        title: session.isEvil ? "심마의 잔향 (패도)" : "심마의 잔향 (정도)",
        text: session.isEvil ? "환약의 기원은 천겁 마존이 버린 단약이었다." : "정파가 숨기는 것은 마존이 아니라, 첫 봉인 날의 배신이다."
      });
    }
    const secretBook = session.isEvil ? "혈염천마결비급" : "청명태허결비급";
    addItem(secretBook, 1, { fromDrop:false });
    if ((state.expBank || 0) > 0) {
      const banked = state.expBank;
      state.expBank = 0;
      log(`🌟 [주천 저장고 해방!] 저장된 경험치 +${fmtNum(banked)} 일괄 흡수!`, "line-bt-done");
      gainExp(banked, false, true);
    }
    const st = calcStats(state);
    state.hp = st.maxHp;
    state.mp = st.maxMp;
    rollRoomEnemies(state.roomId);
    playSfx("heal");
    triggerEffect("flash-gold");
    log(`✦ [초절정 돌파 완성!!] ${session.isEvil ? "혈영 심마를 집어삼키고 [탁기를 삼킨 자](공격+10%)" : "백의 집행자를 꺾고 [청명의 간파자](간파+5%p)"} 경지를 얻었습니다!`, "line-bt-done");
    log(`★ [분기 비전 획득] ${secretBook} 지급! (비전투 중 연독하여 습득)`, "line-gold");
  }

  function evaluateEndingOnBossKill() {
    const sf = state.storyFlags || {};
    const clues = countCollectedClues();
    const taint = state.taint || 0;
    const bl = state.bloodlust || 0;
    let endId = "destroy";
    if (clues >= 6 && taint <= 30) endId = "enlighten";
    else if (sf.choice_oldman_pill === "pill_swallowed" && (taint >= 60 || bl >= 10)) endId = "inherit";
    else if (sf.choice_oldman_pill === "pill_reported" && clues >= 4) endId = "seal";

    const ed = ENDINGS.find((x) => x.id === endId) || ENDINGS[ENDINGS.length - 1];
    if (!ed) return;
    if (!state.endings.includes(ed.id)) state.endings.push(ed.id);
    state.activeTitle = ed.title;
    playSfx("heal");
    triggerEffect("flash-gold");
    log(`════════════════════════════════`, "line-gold");
    log(`🏆 [엔딩 도달: ${ed.name}] 칭호 【${ed.title}】 획득!`, "line-bt-done");
    log(`  ${ed.desc}`, "line-gold");
    log(`  (단서 ${clues}/6 · 격파 시 탁기 ${taint} · 살기 ${bl}중첩 · 누적 엔딩 ${state.endings.length}/4)`, "line-muted");
    log(`════════════════════════════════`, "line-gold");
  }

  function renderTelegraphBar() {
    const bar = document.getElementById("telegraph-bar");
    if (!bar) return;
    if (!telegraphState) {
      bar.style.display = "none";
      bar.innerHTML = "";
      return;
    }
    const { m, pattern } = telegraphState;
    const st = calcStats(state);
    const hasWeak = !!(m.weakClue && state.storyFlags?.[m.weakClue]);
    const footId = state.activeQinggongId && state.activeQinggongId !== "none" ? state.activeQinggongId : "chosangbi";
    const footStar = state.skills[footId]?.star || 1;
    const manualDodgePct = Math.min(95, Math.max(45, Math.round(20 + footStar * 4.5 + (state.realmId - mobRealmTier(m)) * 4 + 25 + (hasWeak ? 10 : 0) + (st.counterBonus || 0) * 100)));
    const breakLbl = pattern.canBreak ? `✊ 강공 (${st.breakPower}/${pattern.breakReq})` : `✊ 파쇄 불가`;
    bar.style.display = "flex";
    bar.innerHTML = `
      <div class="tg-msg">⚠️ <b>[${escapeXml(m.name)}] ${escapeXml(pattern.name)}</b> — ${escapeXml(pattern.text)}${hasWeak && pattern.weakNote ? ` <span class="tg-weak">${escapeXml(pattern.weakNote)}</span>` : ""}</div>
      <div class="tg-btns">
        <button type="button" class="tg-btn tg-dodge" data-tg="dodge">🌬️ 신법 간파 (${manualDodgePct}%)</button>
        <button type="button" class="tg-btn tg-break" data-tg="break" ${pattern.canBreak ? "" : "disabled"}>${breakLbl}</button>
        <button type="button" class="tg-btn tg-qi" data-tg="qi">🌀 운기 갈무리 (+30주천)</button>
      </div>
    `;
    bar.querySelectorAll("[data-tg]").forEach((b) =>
      b.addEventListener("click", () => resolveTelegraph(b.dataset.tg, true))
    );
  }

  function triggerBossTelegraph(e, m) {
    if (!Array.isArray(m.telegraphs) || !m.telegraphs.length) return false;
    if (telegraphCooldown > 0 || telegraphState) return false;
    const phase = m.isBoss && e.phase2 ? 2 : 1;
    const hpRatio = e.hp / Math.max(1, eMaxHp(e, m));
    const pool = m.telegraphs.filter((t) => !t.phase || t.phase === phase);
    let chosen = null;
    for (const t of pool) {
      if (Array.isArray(t.hpTriggers)) {
        for (const thr of t.hpTriggers) {
          const key = `tg_${t.id}_${thr}`;
          if (hpRatio <= thr && !e.shieldFlags?.[key]) {
            e.shieldFlags = e.shieldFlags || {};
            e.shieldFlags[key] = true;
            chosen = t;
            break;
          }
        }
      }
      if (chosen) break;
    }
    if (!chosen) {
      const eligible = pool.filter((t) => (!t.belowHp || hpRatio <= t.belowHp) && t.everyTurns && e.turn > 0 && e.turn % t.everyTurns === 0);
      if (eligible.length) chosen = pick(eligible);
    }
    if (!chosen) return false;

    clearCombatQueue();
    state.fsm = "TELEGRAPH";
    telegraphState = { enemy:e, m, pattern:chosen, timerId:null, deadline:Date.now() + 4500 };
    playSfx("warn");
    log(`⚠️ [전조!] ${e.slot}.${m.name} — [${chosen.name}] ${chosen.text}`, "line-warn");
    if (m.weakClue && state.storyFlags?.[m.weakClue] && chosen.weakNote) {
      log(`  * ${chosen.weakNote}`, "line-clue");
    }
    renderTelegraphBar();
    renderHUD();

    // 4.5초 내 수동 미입력 시 자동 판정(자동 성공률)으로 매끄럽게 진행
    telegraphState.timerId = setTimeout(() => {
      if (telegraphState) resolveTelegraph("dodge", false);
    }, 4500);
    return true;
  }

  function resolveTelegraph(action, isManual) {
    if (!telegraphState || isResolvingAction) return;
    isResolvingAction = true;
    const { enemy:e, m, pattern, timerId } = telegraphState;
    if (timerId) clearTimeout(timerId);
    telegraphState = null;
    telegraphCooldown = 2; // 전조 최소 2턴 쿨타임 강제
    if (state.fsm === "TELEGRAPH") state.fsm = "COMBAT";
    renderTelegraphBar();

    const pStats = calcStats(state);
    const hasWeak = !!(m.weakClue && state.storyFlags?.[m.weakClue]);
    const footId = state.activeQinggongId && state.activeQinggongId !== "none" ? state.activeQinggongId : "chosangbi";
    const footStar = state.skills[footId]?.star || 1;
    const footSk = SKILLS[footId];
    const foot12 = footSk && state.skills[footId]?.unlocked && state.skills[footId]?.star >= 12;
    const pure12 = state.skills.pure_taeheo_art?.unlocked && state.skills.pure_taeheo_art.star >= 12 && (state.taint || 0) <= 30;
    const autoBase = Math.min(70, Math.max(20, 20 + footStar * 4.5 + (state.realmId - mobRealmTier(m)) * 4));
    const chancePct = Math.min(95, autoBase + (isManual ? 25 : 0) + (hasWeak ? 10 : 0) + (pStats.counterBonus || 0) * 100 + (pure12 ? 6 : 0));

    // 능파미보 12성 완전 방벽 체크
    const usedNeungpaShield = footId === "neungpa" && foot12 && playerBuff.neungpaShieldCd <= 0;

    if (pure12) {
      state.taint = Math.max(0, (state.taint || 0) - 10);
      log("  ✦ [청명태허결 12성 오의] 전조의 기운을 씻어 탁기 -10 자동 정화!", "line-heal");
    }

    if (action === "dodge") {
      if (usedNeungpaShield || Math.random() * 100 < chancePct) {
        if (usedNeungpaShield) playerBuff.neungpaShieldCd = 6;
        const vulnTurns = (footId === "neungpa" && footStar >= 11) ? 3 : 2;
        combatDebuff.vulnerableTurns = Math.max(combatDebuff.vulnerableTurns, vulnTurns);
        const jAdd = Math.round((25 + (footId === "dapseol" && footStar >= 11 ? 12 : 0)) * (1 + pStats.jucheonMult));
        addJucheonGauge(jAdd);
        state.evolveTasks.counter = (state.evolveTasks.counter || 0) + 1;
        if (footSk && state.skills[footId]?.unlocked) gainMastery(footId, isManual ? 8 : 4);
        if (pattern.cleanseOnDodge) {
          const cl = Math.round(pattern.cleanseOnDodge * (1 + pStats.cleanseBonus));
          state.taint = Math.max(0, (state.taint || 0) - cl);
        }
        if (pattern.stopReflectTurns) e.reflectStopTurns = pattern.stopReflectTurns;
        playSfx("guard");
        triggerEffect("flash-gold");
        if (footId === "manma_step" && footStar >= 11) state.bloodlust = Math.min(15, (state.bloodlust || 0) + 2);
        if (footId === "vajra_step" && foot12) addJucheonGauge(10);
        log(`🌬️ [${isManual ? "수동 간파!" : "자동 간파"}] ${pattern.name}을(를) 유려하게 흘려보냈다! [허점 ${vulnTurns}턴 · 주천 +${jAdd}]`, "line-heal");
        // 답설무흔 12성 잔영 자동 반격
        if (footId === "dapseol" && foot12 && e.hp > 0) {
          const cDmg = Math.round(pStats.atk * 1.4 * (pStats.outDmgMult || 1.0));
          e.hp = Math.max(0, e.hp - cDmg);
          log(`  ✦ [답설무흔 12성 잔영] 흘림과 동시에 반격! (-${fmtNum(cDmg)})`, "line-gold");
        }
      } else {
        applyTelegraphHit(e, m, pattern, 1.0);
      }
    } else if (action === "break" && pattern.canBreak) {
      const dokgo12 = state.skills.dokgo_sword?.unlocked && state.skills.dokgo_sword.star >= 12 ? 20 : 0;
      const myBreak = pStats.breakPower + dokgo12;
      if (myBreak >= (pattern.breakReq || 999)) {
        combatDebuff.stunTurns = Math.max(combatDebuff.stunTurns, 1);
        if (pattern.shieldCutRatio && e.shield > 0) {
          e.shield = Math.max(0, e.shield - Math.round(e.shield * pattern.shieldCutRatio));
        }
        if (pattern.defDrop) combatDebuff.defDrop = Math.min(0.45, (combatDebuff.defDrop || 0) + pattern.defDrop);
        if (state.skills.banya_palm?.unlocked && state.skills.banya_palm.star >= 12) {
          state.taint = Math.max(0, (state.taint || 0) - 12);
          log("  ✦ [대륜반야장 12성] 전조 파쇄 → 탁기 -12 정화!", "line-heal");
        }
        if (pattern.selfDmgOnBreak) e.hp = Math.max(1, e.hp - pattern.selfDmgOnBreak);
        addJucheonGauge(Math.round(20 * (1 + pStats.jucheonMult)));
        playSfx("crit");
        triggerEffect("flash-gold");
        log(`✊ [강공 파쇄 성공!!] 파쇄 ${myBreak}/${pattern.breakReq} — [${pattern.name}] 분쇄! 적 [경직 1턴]${pattern.defDrop ? " · 방어 하락" : ""}`, "line-gold");
      } else {
        log(`✖ [파쇄 실패!] 파쇄 ${myBreak}/${pattern.breakReq} 부족으로 정면 피격!`, "line-combat");
        applyTelegraphHit(e, m, pattern, 1.0);
      }
    } else if (action === "qi") {
      const jAdd = Math.round(30 * (1 + pStats.jucheonMult));
      addJucheonGauge(jAdd);
      log(`🌀 [운기 갈무리] 피해를 30% 흘리며 주천 +${jAdd} 충전!`, "line-bt");
      applyTelegraphHit(e, m, pattern, 0.70);
    }

    isResolvingAction = false;
    if (e.hp <= 0) processMobDeath(e, m, false);
    if (!finishCombatIfCleared(state.roomId) && state.fsm === "COMBAT" && state.hp > 0) {
      scheduleCombatStep(650, runStaggeredCombatCycle);
    }
    renderHUD(); save();
  }

  function applyTelegraphHit(e, m, pattern, scale) {
    const pStats = calcStats(state);
    let baseDmg = eAtk(e, m) * (pattern.dmgMult || 2.5);
    if (pattern.taintScaleDmg) {
      const mult = (e.mId === "boss" && state.storyFlags?.clue_pawnshop_herb) ? 2200 : pattern.taintScaleDmg;
      baseDmg += (state.taint || 0) * mult;
    }
    const raw = Math.max(10, baseDmg * scale - pStats.def * 0.35);
    const pm12 = (Date.now() < guardUntil && state.skills.potala_mantra?.unlocked && state.skills.potala_mantra.star >= 12) ? 0.82 : 1.0;
    let dmg = Math.max(1, Math.round(raw * (Date.now() < guardUntil ? 0.55 : 1.0) * pm12 * (pStats.dmgTakenMult || 1.0)));
    // 생사멸갑권 12성 치명 1회 생존
    if (state.hp - dmg <= 0 && !playerBuff.cheatDeathUsed && state.skills.saengsa_fist?.unlocked && state.skills.saengsa_fist.star >= 12) {
      playerBuff.cheatDeathUsed = true;
      state.hp = Math.max(1, Math.round(pStats.maxHp * 0.15));
      log("✦ [생사멸갑권 12성 오의] 죽음의 문턱에서 기혈을 되돌려 생존했습니다!", "line-gold");
    } else {
      state.hp = Math.max(0, state.hp - dmg);
    }

    let tGain = (m.weakClue && state.storyFlags?.[m.weakClue] && pattern.weakTaintGain !== undefined) ? pattern.weakTaintGain : (pattern.taintGain || 0);
    if (tGain > 0) {
      tGain = Math.round(tGain * (1 - pStats.taintResist));
      state.taint = Math.min(100, (state.taint || 0) + tGain);
    }
    if (pattern.healBlockTurns) playerBuff.healBlockTurns = Math.max(playerBuff.healBlockTurns, pattern.healBlockTurns);
    if (pattern.sealTurns && Math.random() >= pStats.sealResist) playerBuff.sealTurns = Math.max(playerBuff.sealTurns, pattern.sealTurns);
    if (pattern.gaugeLoss) {
      const loss = state.equip.belt && getGearByUid(state, state.equip.belt)?.name === "칠성금부요대" ? Math.round(pattern.gaugeLoss * 0.6) : pattern.gaugeLoss;
      state.jucheonGauge = Math.max(0, (state.jucheonGauge || 0) - loss);
    }
    if (pattern.grantShieldRatio) {
      e.shield = (e.shield || 0) + Math.round(eMaxHp(e, m) * pattern.grantShieldRatio);
    }
    playSfx("crit");
    triggerEffect("flash-red");
    log(`🔥 [${pattern.name} 피격!] 기혈 -${fmtNum(dmg)}${tGain ? ` · 탁기 +${tGain}` : ""}${pattern.gaugeLoss ? ` · 주천 -${pattern.gaugeLoss}` : ""}`, "line-combat");
    if (state.hp <= 0) handlePlayerDeath();
    else checkAutoPotion(true);
  }

  function addJucheonGauge(amt) {
    if (amt <= 0) return;
    state.jucheonGauge = Math.min(100, (state.jucheonGauge || 0) + amt);
    if (state.jucheonGauge >= 100) {
      state.jucheonGauge = 0;
      const st = calcStats(state);
      const mpGain = Math.round(st.maxMp * (state.demonPassive === "ortho" ? 0.36 : 0.30));
      state.mp = Math.min(st.maxMp, state.mp + mpGain);
      if (state.realmId >= 4) {
        const extraTurn = (state.skills.taiji_supreme?.unlocked && state.skills.taiji_supreme.star >= 11) ? 1 : 0;
        playerBuff.daejucheonTurns = 3 + extraTurn;
        state.taint = Math.max(0, (state.taint || 0) - 12);
        log(`🌟 [대주천 폭발 발동!!] ${playerBuff.daejucheonTurns}턴간 전 무공 ×1.40 · 내공 +${fmtShort(mpGain)} · 탁기 -12`, "line-bt-done");
      } else {
        playerBuff.sojucheonReady = true;
        state.taint = Math.max(0, (state.taint || 0) - 8);
        log(`✦ [소주천 완성!] 다음 1회 관통 강타 ×1.50 · 내공 +${fmtShort(mpGain)} · 탁기 -8`, "line-bt");
      }
      playSfx("heal");
      triggerEffect("flash-gold");
    }
  }

  function ascendSkill(id, useShardsForMissing = false) {
    const sk = SKILLS[id], st = state.skills[id];
    if (!sk || !st?.unlocked) return log("미습득 무공입니다.", "line-muted");
    if (st.star < 10) return log("10성 달성 후 11·12성 대성 승급이 가능합니다.", "line-muted");
    if (st.star >= MAX_SKILL_STAR) return log("이미 12성 대성(만렙)입니다.", "line-gold");
    const target = st.star + 1;
    const grade = sk.grade || "입문";
    const req = STAR_UP_REQ[grade]?.[target === 11 ? "s11" : "s12"];
    if (!req) return;
    if (state.realmId < req.reqRealm) {
      return log(`✖ ${target}성 승급은 ${REALMS[req.reqRealm].name.split("(")[0]} 이상 경지부터 가능합니다.`, "line-combat");
    }
    if (req.task && (state.evolveTasks?.[req.task] || 0) < req.count) {
      const taskLabel = req.task === "comboHit" ? "기폭 연계" : req.task === "counter" ? "전조 간파" : "보스 타격";
      return log(`✖ ${target}성 실전 조건 미달: ${taskLabel} ${state.evolveTasks?.[req.task] || 0}/${req.count}`, "line-combat");
    }
    const haveScrolls = st.scrolls10Plus || 0;
    const missing = Math.max(0, req.scrolls - haveScrolls);
    const subCost = missing * (SHARD_EXCHANGE_COST[grade] || 10);
    const totalShards = req.shards + (useShardsForMissing ? subCost : 0);
    const haveShards = state.inventory["무학심득"] || 0;
    if (missing > 0 && !useShardsForMissing) {
      return log(`✖ 비급이 ${missing}권 부족합니다. ([심득 대체 승급] 시 무학심득 총 ${totalShards}개 필요, 보유 ${haveShards})`, "line-muted");
    }
    if (haveShards < totalShards) {
      return log(`✖ 무학심득이 부족합니다. (필요 ${totalShards}, 보유 ${haveShards})`, "line-muted");
    }
    st.scrolls10Plus = Math.max(0, haveScrolls - req.scrolls);
    state.inventory["무학심득"] = haveShards - totalShards;
    st.star = target;
    playSfx("heal");
    triggerEffect("flash-gold");
    const ev = sk.evolve?.[target === 11 ? "s11" : "s12"] || "";
    log(`🌟 [${target === 12 ? "12성 대성!! 반박귀진" : "11성 승화! 등봉조극"}] ${sk.name} → ${target}성! (${ev})`, "line-bt-done");
    renderHUD(); save();
  }

  function transcendSkill(id) {
    const sk = SKILLS[id], st = state.skills[id];
    if (!sk || !st?.unlocked) return log("미습득 무공입니다.", "line-muted");
    if (st.star < (TRANSCEND_CONFIG.reqStar || 12)) return log("12성 대성 달성 후 초월 각성이 가능합니다.", "line-muted");
    const cur = st.transcend || 0;
    if (cur >= (TRANSCEND_CONFIG.maxTier || 3)) return log("이미 최고 초월 단계입니다.", "line-gold");
    const cost = (TRANSCEND_CONFIG.costs || []).find((c) => c.tier === cur + 1);
    if (!cost) return log("초월 비용 데이터를 찾을 수 없습니다.", "line-muted");
    if (state.realmId < cost.reqRealm) return log(`✖ 초월 ${cur + 1}단계는 ${REALMS[cost.reqRealm].name.split("(")[0]} 이상 경지가 필요합니다.`, "line-combat");
    const hSh = state.inventory["무학심득"] || 0;
    const hSt = state.inventory["초월각성석"] || 0;
    if (hSh < cost.shards) return log(`✖ 무학심득 부족 (필요 ${cost.shards}, 보유 ${hSh})`, "line-muted");
    if (hSt < cost.stones) return log(`✖ 초월각성석 부족 (필요 ${cost.stones}, 보유 ${hSt})`, "line-muted");
    if (state.silver < cost.silver) return log(`✖ 은량 부족 (필요 ${fmtShort(cost.silver)}냥, 보유 ${fmtShort(state.silver)}냥)`, "line-muted");
    state.inventory["무학심득"] = hSh - cost.shards;
    state.inventory["초월각성석"] = hSt - cost.stones;
    state.silver -= cost.silver;
    st.transcend = cur + 1;
    const lbl = TRANSCEND_CONFIG.labels[st.transcend] || `초월 ${st.transcend}`;
    const mult = TRANSCEND_CONFIG.mults[st.transcend] || 1;
    playSfx("heal");
    triggerEffect("flash-gold");
    log(`🌌 [${lbl} 각성!!] ${sk.name} 위력 배율 ×${mult.toFixed(2)} 도달!`, "line-bt-done");
    renderHUD(); save(true);
  }

  function refineGearByUid(uid) {
    const inst = getGearByUid(state, uid);
    if (!inst) return log("강화할 장비를 찾지 못했습니다.", "line-muted");
    if (inst.refine >= REFINE_CONFIG.maxLevel) return log("이미 최대 강화(+10)입니다.", "line-gold");
    const cost = REFINE_CONFIG.stoneCost(inst.refine || 0);
    const have = state.inventory["정련석"] || 0;
    if (have < cost) return log(`정련석이 부족합니다. (필요 ${cost}, 보유 ${have})`, "line-muted");
    state.inventory["정련석"] = have - cost;
    inst.refine = (inst.refine || 0) + 1;
    playSfx("guard");
    log(`🔨 [강화 성공!] ${getGearDisplayName(inst)} (전 능력치 +${inst.refine * 8}%)`, "line-gold");
    renderHUD(); save();
  }

  function pinGearByUid(uid) {
    if (state.pinnedGearUid === uid) {
      state.pinnedGearUid = null;
      log("목표 장비 고정을 해제했습니다.", "line-muted");
    } else {
      const inst = getGearByUid(state, uid);
      if (!inst) return;
      state.pinnedGearUid = uid;
      const req = ITEMS[inst.name]?.reqRealm ?? 0;
      log(`📌 [목표 고정] ${getGearDisplayName(inst)} — ${REALMS[req].name.split("(")[0]} 도달 시 착용 가능!`, "line-loot");
    }
    renderHUD(); save();
  }

  function renderLeftSideContent() {
    const qAll = Object.values(QUESTS);
    const doneCnt = qAll.filter((q) => state.flags[q.doneFlag] || state.quests[q.id] === "done").length;
    const progCnt = qAll.filter((q) => !(state.flags[q.doneFlag] || state.quests[q.id] === "done") && state.quests[q.id] === "active").length;
    const tabQBtn = document.getElementById("ltab-btn-quests");
    if (tabQBtn) tabQBtn.textContent = `임무 ${doneCnt}/${qAll.length}`;
    const clueCnt = countCollectedClues();
    const tabNBtn = document.getElementById("ltab-btn-notes");
    if (tabNBtn) tabNBtn.textContent = `수첩 ${clueCnt}/6`;

    // 1. 임무 패널
    const qPane = document.getElementById("lpane-quests");
    if (qPane) {
      const qCards = [];
      const btChk = getBreakthroughCheck();
      if (state.fsm === "BREAKTHROUGH") {
        const pct = Math.round((btStep / 5) * 100);
        qCards.push(
          `<div class="s-card is-bt-active">` +
          `<div class="s-card-head"><b>🧘 돌파 운기중</b><span class="q-badge-prog">${pct}%</span></div>` +
          `<div class="s-card-desc">${escapeXml(REALMS[btTargetRealmId]?.name || "")} · ${escapeXml(btStageText)}</div>` +
          `<div class="bar bar-sm"><div class="bar-fill bt-fill" style="width:${pct}%"></div></div>` +
          `<div class="s-card-actions"><button type="button" class="btn-mini" data-btact="중단">운기 중단</button></div>` +
          `</div>`
        );
      } else if (btChk.ready) {
        qCards.push(
          `<div class="s-card is-bt-ready">` +
          `<div class="s-card-head"><b>✦ 돌파 가능!</b><span class="q-badge-prog">${escapeXml(btChk.next.name)}</span></div>` +
          `<div class="s-card-desc">${btChk.next.quest?.triggerInnerDemon ? "심마전 승리 후 초절정 돌파!" : `가부좌 운기로 ${escapeXml(btChk.next.name)} 진입!`}</div>` +
          `<div class="s-card-actions"><button type="button" class="btn-mini btn-mini-gold" data-btact="돌파">🧘 돌파 시작</button></div>` +
          `</div>`
        );
      } else {
        qCards.push(
          `<div class="s-card is-active">` +
          `<div class="s-card-head"><b>⚔ 경지 돌파</b><span class="q-badge-prog">${escapeXml(REALMS[state.realmId].name)} ${getRealmSubStage(state.level, state.realmId)}</span></div>` +
          `<div class="s-card-desc">${escapeXml(getQuestStatus())}</div>` +
          `</div>`
        );
      }
      qCards.push(`<div class="item-group-title">기연 시나리오 (${doneCnt}/${qAll.length} · 진행 ${progCnt})</div>`);
      qAll.forEach((q) => {
        const done = state.flags[q.doneFlag] || state.quests[q.id] === "done";
        const active = !done && state.quests[q.id] === "active";
        const cls = done ? "s-card is-done" : active ? "s-card is-active" : "s-card";
        const badge = done ? '<span class="q-badge-done">완료</span>' : active ? '<span class="q-badge-prog">진행</span>' : '<span class="q-badge-idle">미시작</span>';
        const hint = typeof q.stepHint === "function" ? q.stepHint(state.flags, state.inventory, state.kills) : q.startHint;
        qCards.push(
          `<div class="${cls}">` +
          `<div class="s-card-head"><b>《${escapeXml(q.title)}》</b>${badge}</div>` +
          `<div class="s-card-desc">${escapeXml(q.category)} · ${escapeXml(q.recommendedRealm)}</div>` +
          `<div>${escapeXml(hint)}</div>` +
          `</div>`
        );
      });
      qPane.innerHTML = qCards.join("");
      qPane.querySelectorAll("[data-btact]").forEach((b) => b.addEventListener("click", () => exec(b.dataset.btact)));
    }

    // 2. 장비 패널 (8슬롯 2x4 + 세트 + 2A 자동분해 토글)
    const eqPane = document.getElementById("lpane-equip");
    if (eqPane) {
      const { counts: setCnts } = calcSetBonuses(state);
      const setLines = Object.entries(setCnts).map(([sid, cnt]) => {
        const nm = ITEM_SETS[sid]?.name || sid;
        const cls = cnt >= 4 ? "diff-up" : cnt >= 2 ? "line-loot" : "line-muted";
        return `<span class="${cls}">${escapeXml(nm)} ${cnt}/4</span>`;
      });
      const stones = state.inventory["정련석"] || 0;
      const headHtml =
        `<div class="s-card">` +
        `<div class="s-card-head"><b>8슬롯 장비 · 정련석 ${fmtNum(stones)}</b>` +
        `<span class="s-card-btns"><button type="button" class="btn-mini btn-mini-gold btn-equip-best" id="btn-equip-best">⚡최적 일괄착용</button>` +
        `<button type="button" class="btn-mini btn-mini-cyan" id="btn-toggle-salv-eq">자동분해:${state.autoSalvageEquip ? "ON" : "OFF"}</button></span></div>` +
        `<div class="s-card-desc">세트: ${setLines.length ? setLines.join(" · ") : "활성 세트 없음"}</div>` +
        `</div>`;
      const gridCards = SLOT_ORDER.map((slot) => {
        const label = SLOT_NAMES[slot] || slot;
        const inst = getGearByUid(state, state.equip[slot]);
        if (!inst) {
          return `<div class="eq-slot-card is-empty"><div class="eq-slot-lbl">[${escapeXml(label)}]</div><div class="line-muted">미착용</div></div>`;
        }
        const gMeta = ITEM_GRADES[inst.grade] || ITEM_GRADES.common;
        const cost = REFINE_CONFIG.stoneCost(inst.refine || 0);
        const canRef = inst.refine < REFINE_CONFIG.maxLevel && stones >= cost;
        return (
          `<div class="eq-slot-card" style="border-color:${gMeta.color}66">` +
          `<div class="eq-slot-lbl">[${escapeXml(label)}] <span style="color:${gMeta.color}">${gMeta.label}</span></div>` +
          `<div class="eq-slot-name" style="color:${gMeta.color}">${escapeXml(getGearDisplayName(inst))}</div>` +
          `<div class="s-card-btns" style="margin-top:3px">` +
          (inst.refine < REFINE_CONFIG.maxLevel ? `<button type="button" class="btn-mini ${canRef ? "btn-mini-gold" : ""}" data-refuid="${escapeXml(inst.uid)}">강화(${cost})</button>` : `<span class="badge-maxed">+10</span>`) +
          `<button type="button" class="btn-mini" data-unslot="${escapeXml(slot)}">해제</button>` +
          `</div></div>`
        );
      }).join("");
      eqPane.innerHTML = headHtml + `<div class="eq-grid-8">${gridCards}</div>`;
      const eqBestBtn = document.getElementById("btn-equip-best");
      if (eqBestBtn) eqBestBtn.onclick = () => equipBestAll();
      const tgl = document.getElementById("btn-toggle-salv-eq");
      if (tgl) tgl.onclick = () => {
        state.autoSalvageEquip = !state.autoSalvageEquip;
        log(`♻ 하급 장비 자동 분해: ${state.autoSalvageEquip ? "ON" : "OFF"}`, "line-muted");
        save(); renderHUD();
      };
      eqPane.querySelectorAll("[data-unslot]").forEach((b) => b.addEventListener("click", () => { unequipItem(SLOT_NAMES[b.dataset.unslot] || b.dataset.unslot); save(); renderHUD(); }));
      eqPane.querySelectorAll("[data-refuid]").forEach((b) => b.addEventListener("click", () => refineGearByUid(b.dataset.refuid)));
    }

    // 3. 소지품 패널 (gearBag + 스택 물품 + 재료 + 필터)
    const bagPane = document.getElementById("lpane-bag");
    if (bagPane) {
      const invEntries = Object.entries(state.inventory).filter(([, qty]) => qty > 0);
      const gearList = (state.gearBag || []).filter((g) => !SLOT_ORDER.some((sl) => state.equip[sl] === g.uid));
      const tabBagBtn = document.getElementById("ltab-btn-bag");
      if (tabBagBtn) tabBagBtn.textContent = `가방(${gearList.length + invEntries.length})`;

      const parts = [];
      parts.push(
        `<div class="s-card"><div class="s-card-head"><b>재료 · 정리</b>` +
        `<span class="s-card-btns"><button type="button" class="btn-mini btn-mini-gold btn-equip-best" data-act="일괄착용">⚡일괄착용</button>` +
        `<button type="button" class="btn-mini btn-mini-sell" data-act="중복정리">일괄분해/환원</button></span></div>` +
        `<div class="s-card-desc">정련석 ${fmtNum(state.inventory["정련석"] || 0)} · 심득 ${fmtNum(state.inventory["무학심득"] || 0)} · 각성석 ${fmtNum(state.inventory["초월각성석"] || 0)} · 가방 ${state.gearBag.length}/${SALVAGE_RULES.maxGearBag || 120}</div></div>`
      );

      if (gearList.length) {
        parts.push(`<div class="item-group-title">장비 가방 (${gearList.length}점 · 선 득템 포함)</div>`);
        gearList.sort((a, b) => ((ITEMS[b.name]?.reqRealm || 0) - (ITEMS[a.name]?.reqRealm || 0)));
        gearList.forEach((inst) => {
          const it = ITEMS[inst.name];
          const gMeta = ITEM_GRADES[inst.grade] || ITEM_GRADES.common;
          const chk = canEquipGear(inst, state);
          const isPinned = state.pinnedGearUid === inst.uid;
          const gs = calcGearStats(inst);
          const statSummary = [`공+${fmtShort(gs.atk)}`, `방+${fmtShort(gs.def)}`, `기혈+${fmtShort(gs.maxHp)}`].filter((s) => !s.endsWith("+0")).join(" ");
          const btns = [];
          if (chk.ok) btns.push(`<button type="button" class="btn-mini btn-mini-gold" data-eq-uid="${escapeXml(inst.uid)}">착용</button>`);
          else btns.push(`<span class="badge-disabled badge-req">${escapeXml(chk.reason)}</span>`);
          btns.push(`<button type="button" class="btn-mini ${isPinned ? "btn-mini-cyan" : ""}" data-pin-uid="${escapeXml(inst.uid)}">${isPinned ? "📌고정중" : "핀"}</button>`);
          btns.push(`<button type="button" class="btn-mini btn-mini-sell" data-salv-uid="${escapeXml(inst.uid)}">분해</button>`);
          parts.push(
            `<div class="s-card" style="border-left:3px solid ${gMeta.color}">` +
            `<div class="s-card-head"><b style="color:${gMeta.color}">${escapeXml(getGearDisplayName(inst))}</b><span class="s-card-btns">${btns.join("")}</span></div>` +
            `<div class="s-card-desc">[${SLOT_NAMES[getItemSlot(inst.name)]}] ${gMeta.label} · ${escapeXml(statSummary)}${it?.setId ? ` · 세트:${ITEM_SETS[it.setId]?.name || ""}` : ""}</div>` +
            (it?.lore ? `<div class="line-muted" style="font-size:10.5px;font-style:italic">${escapeXml(it.lore)}</div>` : "") +
            formatEquipDiffHtml(inst) +
            `</div>`
          );
        });
      }

      const groups = [
        { key:"quest",    title:"기연·단서 물품 (귀속)" },
        { key:"scroll",   title:"무공서 (비급)" },
        { key:"elixir",   title:"영약" },
        { key:"medicine", title:"회복 · 탁기정화 약품" }
      ];
      const inShop = !!ROOMS[state.roomId].shop;
      groups.forEach((g) => {
        const list = invEntries.filter(([k]) => ITEMS[k]?.type === g.key);
        if (!list.length) return;
        parts.push(`<div class="item-group-title">${g.title}</div>`);
        list.forEach(([k, qty]) => {
          const it = ITEMS[k];
          const btns = [];
          if (g.key === "medicine" || g.key === "elixir") btns.push(`<button type="button" class="btn-mini btn-mini-cyan" data-act="먹어 ${escapeXml(k)}">복용</button>`);
          else if (g.key === "scroll") {
            const skSt = state.skills[it.skillId];
            if (skSt?.unlocked && skSt.star >= MAX_SKILL_STAR) btns.push(`<span class="badge-disabled badge-maxed">12성대성</span>`);
            else btns.push(`<button type="button" class="btn-mini btn-mini-purple" data-act="연독 ${escapeXml(k)}">연독${skSt?.unlocked ? `(${skSt.star}성)` : "(신규)"}</button>`);
          }
          if (inShop && g.key !== "quest" && !it.soulbound) btns.push(`<button type="button" class="btn-mini btn-mini-sell" data-act="판매 ${escapeXml(k)}">판매</button>`);
          parts.push(
            `<div class="s-card"><div class="s-card-head"><b class="${g.key === "quest" ? "line-qitem" : g.key === "scroll" ? "line-loot" : ""}">${escapeXml(k)} ×${qty}</b><span class="s-card-btns">${btns.join("")}</span></div>` +
            `<div class="s-card-desc">${escapeXml(it.desc || "")}</div></div>`
          );
        });
      });

      bagPane.innerHTML = parts.join("");
      bagPane.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => exec(b.dataset.act)));
      bagPane.querySelectorAll("[data-eq-uid]").forEach((b) => b.addEventListener("click", () => { equipGearByUid(b.dataset.eqUid); save(); renderHUD(); }));
      bagPane.querySelectorAll("[data-pin-uid]").forEach((b) => b.addEventListener("click", () => pinGearByUid(b.dataset.pinUid)));
      bagPane.querySelectorAll("[data-salv-uid]").forEach((b) => b.addEventListener("click", () => { salvageGearByUid(b.dataset.salvUid, false); save(); renderHUD(); }));
    }

    // 4. 무공 패널 (24종 · 12성 대성 · 무학심득 · 도감 보너스)
    const skPane = document.getElementById("lpane-skills");
    if (skPane) {
      const { counts: cCnt, bonuses: cBon } = calcCodexBonuses(state);
      const total12 = Object.values(cCnt).reduce((a, b) => a + b, 0);
      const filterRow = ["all", "sword", "fist", "finger", "qi", "step"].map((k) => {
        const lbl = k === "all" ? "전체" : (M.SKILL_CAT_NAMES[k] || k).split("(")[0];
        return `<button type="button" class="btn-mini ${activeSkillCatFilter === k ? "on" : ""}" data-skcat="${k}">${lbl}</button>`;
      }).join("");
      const head =
        `<div class="s-card"><div class="s-card-head"><b>12성 도감 (${total12}/${Object.keys(SKILLS).length} 대성)</b>` +
        `<button type="button" class="btn-mini btn-mini-cyan" id="btn-toggle-salv-12">초과환원:${state.autoSalvage12Star ? "ON" : "OFF"}</button></div>` +
        `<div class="s-card-desc">무학심득: ${fmtNum(state.inventory["무학심득"] || 0)} · 기폭+${Math.round(cBon.detonatePct*100)}% · 파쇄+${cBon.breakPower} · 주천+${Math.round(cBon.jucheonMult*100)}%</div>` +
        `<div class="s-card-actions">${filterRow}</div></div>`;
      const cards = Object.values(SKILLS)
        .filter((sk) => activeSkillCatFilter === "all" || (sk.category || "qi") === activeSkillCatFilter)
        .map((sk) => {
          const st = state.skills[sk.id];
          if (!st?.unlocked) {
            return `<div class="s-card" style="opacity:0.65"><div class="s-card-head"><b>${escapeXml(sk.name)}</b><span class="line-muted">${escapeXml(sk.grade || "입문")} · 미습득</span></div><div class="s-card-desc">${escapeXml(SKILL_BOOK_MAP[sk.id] || "비급")} 연독 필요</div></div>`;
          }
          const is12 = st.star >= 12;
          let actionHtml = `<button type="button" class="btn-mini" data-scast="${escapeXml(sk.name)}">${sk.type === "qinggong" ? "전환" : "시전"}</button>`;
          let progDesc = "";
          if (st.star < 10) {
            const req = getMasteryReq(st.star);
            progDesc = `숙련 ${Math.min(99, Math.floor((st.mastery / req) * 100))}% (${fmtNum(st.mastery)}/${fmtNum(req)})`;
          } else if (st.star === 10 || st.star === 11) {
            const tgt = st.star + 1;
            const req = STAR_UP_REQ[sk.grade || "입문"]?.[tgt === 11 ? "s11" : "s12"];
            if (req) {
              const tNote = req.task ? ` · 실전 ${state.evolveTasks?.[req.task] || 0}/${req.count}` : "";
              progDesc = `${tgt}성: 비급 ${st.scrolls10Plus || 0}/${req.scrolls} · 심득 ${req.shards}${tNote}`;
              actionHtml += ` <button type="button" class="btn-mini btn-mini-gold" data-asc="${sk.id}">승급</button> <button type="button" class="btn-mini btn-mini-purple" data-ascsh="${sk.id}">심득대체</button>`;
            }
          } else {
            const tr = st.transcend || 0;
            const trLbl = tr > 0 ? ` [${TRANSCEND_CONFIG.labels[tr] || `초월 ${tr}`}]` : "";
            const nextC = (TRANSCEND_CONFIG.costs || []).find((c) => c.tier === tr + 1);
            if (nextC) {
              progDesc = `${sk.evolve?.s12 || "【12성 대성】"}${trLbl} · 다음: 심득${nextC.shards}/각성석${nextC.stones}/${fmtShort(nextC.silver)}냥`;
              actionHtml += ` <button type="button" class="btn-mini btn-mini-gold" data-tr="${sk.id}">초월${tr + 1}</button>`;
            } else {
              progDesc = `${sk.evolve?.s12 || "【12성 대성】"}${trLbl} · 최고 초월 완성`;
            }
          }
          const trBadge = (st.transcend || 0) > 0 ? ` · ${TRANSCEND_CONFIG.labels[st.transcend] || ""}` : "";
          return `<div class="s-card ${is12 ? "is-star12" : ""}"><div class="s-card-head"><b class="${is12 ? "line-star12" : ""}">${escapeXml(sk.name)} (${st.star}★${escapeXml(trBadge)})</b><span class="s-card-btns">${actionHtml}</span></div><div class="s-card-desc">[${escapeXml(sk.grade || "")}] ${escapeXml(progDesc)}</div></div>`;
        }).join("");
      skPane.innerHTML = head + cards;
      const tgl12 = document.getElementById("btn-toggle-salv-12");
      if (tgl12) tgl12.onclick = () => {
        state.autoSalvage12Star = !state.autoSalvage12Star;
        log(`♻ 12성 완료 무공서 자동 심득 환원: ${state.autoSalvage12Star ? "ON" : "OFF"}`, "line-muted");
        save(); renderHUD();
      };
      skPane.querySelectorAll("[data-skcat]").forEach((b) => b.addEventListener("click", () => { activeSkillCatFilter = b.dataset.skcat; renderLeftSideContent(); }));
      skPane.querySelectorAll("[data-scast]").forEach((b) => b.addEventListener("click", () => exec(`시전 ${b.dataset.scast}`)));
      skPane.querySelectorAll("[data-asc]").forEach((b) => b.addEventListener("click", () => ascendSkill(b.dataset.asc, false)));
      skPane.querySelectorAll("[data-ascsh]").forEach((b) => b.addEventListener("click", () => ascendSkill(b.dataset.ascsh, true)));
      skPane.querySelectorAll("[data-tr]").forEach((b) => b.addEventListener("click", () => transcendSkill(b.dataset.tr)));
    }

    // 5. 강호 수첩 패널 (6개 복선 + 엔딩 4분기)
    const notePane = document.getElementById("lpane-notes");
    if (notePane) {
      const sf = state.storyFlags || {};
      const cluesHtml = STORY_CLUES.map((c) => {
        const val = sf[c.id];
        const done = !!val;
        const extra = c.id === "choice_oldman_pill" && val ? ` [${val === "pill_swallowed" ? "패도·복용" : "정도·신고"}]` : "";
        return `<div class="s-card ${done ? "is-done" : ""}"><div class="s-card-head"><b>${done ? "✓" : "○"} ${escapeXml(c.title)}${extra}</b><span class="${done ? "q-badge-done" : "q-badge-idle"}">${done ? "확보" : "미확보"}</span></div><div class="s-card-desc">출처: ${escapeXml(c.where)}<br/>효과: ${escapeXml(c.effect)}</div></div>`;
      }).join("");
      const endHtml = ENDINGS.map((ed) => {
        const unlocked = state.endings.includes(ed.id);
        return `<div class="s-card ${unlocked ? "is-bt-ready" : ""}"><div class="s-card-head"><b>${unlocked ? "🏆" : "🔒"} ${escapeXml(ed.name)}</b><span class="line-muted">${escapeXml(ed.title)}</span></div><div class="s-card-desc">${unlocked ? escapeXml(ed.desc) : "천겁 마존 2페이즈 격파 시 조건에 따라 해금"}</div></div>`;
      }).join("");
      notePane.innerHTML = `<div class="item-group-title">거꾸로 흐르는 내공 (${clueCnt}/6 단서)</div>` + cluesHtml + `<div class="item-group-title">엔딩 4분기 (${state.endings.length}/4 해금)</div>` + endHtml;
    }
  }

  function renderRightRoomBrief() {
    const wrap = document.getElementById("room-brief");
    if (!wrap) return;
    const r = ROOMS[state.roomId];
    const reg = REGIONS[r.region];
    const alive = (roomEnemies[state.roomId] || []).filter((e) => e.hp > 0);
    const npcs = getRoomNpcs(state.roomId);
    const sp = hasRoomUnsearchedSpot(state.roomId) ? SEARCH_SPOTS[state.roomId] : null;
    const twFloor = state.tower?.floor || 1;
    const twCfg = r.isTower && getTowerFloorConfig ? getTowerFloorConfig(twFloor) : null;
    const safeTag = r.isTower ? (twCfg?.isEndless ? `∞ ${ENDLESS_FLOOR}층 무한` : twCfg?.isFast ? "⚡ 고속리젠" : `${twFloor}층 도전`) : r.horde ? "⚔ 대군격전지" : r.spawns?.includes("boss") ? "☠ 보스결전" : r.safe ? "안전지역" : "전투지역";

    const parts = [];
    const displayRoomTitle = r.isTower ? `무한의 탑 ${twFloor}층` : r.name;
    const displayRoomDesc = r.isTower && twCfg ? `[${twCfg.themeLabel}] ${twCfg.isEndless ? "최대 30체 슬라이딩 풀 · 0.6초 무한 증원!" : twCfg.isBossFloor ? `수문장 보스 1체 처치 시 ${twFloor + 1}층 해금 (리젠 ${(twCfg.respawnMs/1000).toFixed(1)}초)` : `목표 ${twCfg.goal}체 처치 시 ${twFloor + 1}층 해금 (리젠 ${(twCfg.respawnMs/1000).toFixed(1)}초)`}` : r.desc;
    parts.push(
      `<div class="brief-title"><span>${escapeXml(displayRoomTitle)}</span><span style="color:${reg.color}; font-size:11px;">${escapeXml(reg.name)} · ${safeTag}</span></div>` +
      `<div class="brief-desc">${escapeXml(displayRoomDesc)}</div>` +
      `<div class="brief-exits">출구: ${escapeXml(formatExits(state.roomId))}</div>`
    );

    // 무한의 탑 입구 패널
    if (r.isTowerEntry) {
      const maxU = state.tower?.maxUnlocked || 1;
      const best150 = state.tower?.best150Kills || 0;
      const best100 = state.tower?.best100Kills || 0;
      const twCapDisp = getTowerMaxAllowedFloor() > MAX_TOWER_FLOOR ? "∞" : `${MAX_TOWER_FLOOR}`;
      const opts = [];
      const maxOpt = Math.min(maxU, 260);
      for (let fl = 1; fl <= maxOpt; fl++) {
        if (maxU > 180 && fl > 100 && fl < maxU - 20 && fl % 10 !== 0) continue;
        const tag = fl === ENDLESS_FLOOR ? " (무한제단)" : (fl % 10 === 0 || fl === 115 || fl === 135) ? " (보스)" : (fl >= 135 || (fl >= 90 && fl <= 100)) ? " (고속)" : "";
        opts.push(`<option value="${fl}"${fl === maxU ? " selected" : ""}>${fl}층${tag}</option>`);
      }
      if (maxU > maxOpt) opts.push(`<option value="${maxU}" selected>${maxU}층 (최고)</option>`);
      const cps = [];
      for (let cp = 100; cp <= maxU; cp += (TOWER_CONFIG.checkpointStep || 10)) cps.push(cp);
      const cpHtml = cps.length ? `<div class="s-card-actions">${cps.slice(-5).map((cp) => `<button type="button" class="btn-mini" data-twcp="${cp}">${cp}층</button>`).join("")}</div>` : "";
      parts.push(
        `<div class="tower-panel">` +
        `<div class="tower-head"><b>🏯 무한의 탑 현황</b><span class="badge-tower-fast">해금 ${maxU}/${twCapDisp}층</span></div>` +
        `<div class="tower-meta">${ENDLESS_FLOOR}층 최고: <b>${fmtNum(best150)}체</b>${best100 ? ` · 구100층 ${fmtNum(best100)}체` : ""} · 정복 ${state.tower?.maxClearedFloor || 0}층</div>` +
        `<div class="tower-select-row"><select id="tower-entry-select" class="tower-floor-select">${opts.join("")}</select>` +
        `<button type="button" class="btn-mini btn-mini-gold" id="btn-tw-go-sel">선택층 입장</button></div>` +
        cpHtml +
        `<div class="s-card-actions">` +
        `<button type="button" class="btn-mini btn-mini-cyan" id="btn-tw-go-1">1층 시작</button>` +
        `<button type="button" class="btn-mini btn-mini-gold" id="btn-tw-go-max">${maxU}층 입장</button>` +
        (maxU >= ENDLESS_FLOOR ? `<button type="button" class="btn-mini btn-mini-purple" id="btn-tw-go-100">∞ ${ENDLESS_FLOOR}층</button>` : "") +
        `<button type="button" class="btn-mini ${state.tower?.autoClimb ? "on" : ""}" id="btn-tw-autoclimb">자동등반:${state.tower?.autoClimb ? "ON" : "OFF"}</button>` +
        `</div></div>`
      );
    }

    // 무한의 탑 내부 층 컨트롤 패널
    if (r.isTower && twCfg) {
      const maxU = state.tower?.maxUnlocked || 1;
      const curK = state.tower?.killsOnFloor || 0;
      const pct = twCfg.isEndless ? 100 : Math.min(100, Math.round((curK / Math.max(1, twCfg.goal)) * 100));
      const spdBadge = twCfg.isEndless
        ? `<span class="badge-tower-inf">0.6초 무한증원</span>`
        : twCfg.isFast
          ? `<span class="badge-tower-fast">고속 ${(twCfg.respawnMs/1000).toFixed(1)}초</span>`
          : `<span class="line-muted">리젠 ${(twCfg.respawnMs/1000).toFixed(1)}초</span>`;
      const bestCur = twFloor >= ENDLESS_FLOOR ? (state.tower?.best150Kills || 0) : (state.tower?.best100Kills || 0);
      const twCapDisp2 = getTowerMaxAllowedFloor() > MAX_TOWER_FLOOR ? "∞" : `${MAX_TOWER_FLOOR}`;
      const progTxt = twCfg.isEndless
        ? `이번 처치 <b>${fmtNum(curK)}체</b> · 최고 <b>${fmtNum(bestCur)}체</b>`
        : `진행 <b>${curK}/${twCfg.goal}</b> (${pct}%) · 해금 ${maxU}/${twCapDisp2}`;
      const opts = [];
      const maxOpt2 = Math.min(maxU, 260);
      for (let fl = 1; fl <= maxOpt2; fl++) {
        if (maxU > 180 && fl > 100 && fl < maxU - 20 && fl % 10 !== 0 && fl !== twFloor) continue;
        const tag = fl === ENDLESS_FLOOR ? " (무한)" : (fl % 10 === 0 || fl === 115 || fl === 135) ? " (보스)" : (fl >= 135 || (fl >= 90 && fl <= 100)) ? " (고속)" : "";
        opts.push(`<option value="${fl}"${fl === twFloor ? " selected" : ""}>${fl}층${tag}</option>`);
      }
      if (maxU > maxOpt2) opts.push(`<option value="${maxU}"${twFloor === maxU ? " selected" : ""}>${maxU}층 (최고)</option>`);
      parts.push(
        `<div class="tower-panel">` +
        `<div class="tower-head"><b>🏯 ${twFloor}층 · ${escapeXml(twCfg.themeLabel)}</b>${spdBadge}</div>` +
        `<div class="tower-meta">${progTxt}</div>` +
        `<div class="bar bar-sm" style="margin:3px 0 5px"><div class="bar-fill ${twCfg.isEndless ? "bt-fill" : "exp-fill"}" style="width:${pct}%"></div></div>` +
        `<div class="tower-select-row"><select id="tower-floor-select" class="tower-floor-select">${opts.join("")}</select>` +
        `<button type="button" class="btn-mini btn-mini-gold" id="btn-tw-jump">이동</button></div>` +
        `<div class="s-card-actions">` +
        `<button type="button" class="btn-mini" id="btn-tw-prev" ${twFloor <= 1 ? "disabled" : ""}>◀이전</button>` +
        `<button type="button" class="btn-mini" id="btn-tw-next" ${twFloor >= maxU || twFloor >= getTowerMaxAllowedFloor() ? "disabled" : ""}>다음▶</button>` +
        `<button type="button" class="btn-mini ${state.tower?.autoClimb ? "on" : ""}" id="btn-tw-autoclimb">자동등반:${state.tower?.autoClimb ? "ON" : "OFF"}</button>` +
        `<button type="button" class="btn-mini btn-mini-sell" id="btn-tw-exit">입구</button>` +
        `</div></div>`
      );
    }

    // NPC & 탐색 섹션
    if (npcs.length || sp) {
      parts.push(`<div class="brief-sec-title"><span>인물 · 단서</span></div>`);
      const actBtns = [];
      npcs.forEach((npc) => {
        actBtns.push(`<button type="button" class="btn-mini btn-mini-cyan" data-rcmd="대화 ${escapeXml(npc.name)}">💬 ${escapeXml(npc.name)}</button>`);
        (npc.deliver || []).forEach((d) => {
          if (!state.flags[d.onceFlag] && (state.inventory[d.item] || 0) > 0) {
            actBtns.push(`<button type="button" class="btn-mini btn-mini-gold" data-rcmd="전달 ${escapeXml(npc.name)} ${escapeXml(d.item)}">🎁 ${escapeXml(d.item)}</button>`);
          }
        });
      });
      if (sp) {
        actBtns.push(`<button type="button" class="btn-mini btn-mini-purple" data-rcmd="뒤져">🔍 뒤져 (${escapeXml(sp.label)})</button>`);
      }
      parts.push(`<div class="s-card-actions">${actBtns.join("")}</div>`);
    }

    // 상점·표국 바로가기 힌트
    if (r.shop) {
      parts.push(`<div class="s-card-actions"><button type="button" class="btn-mini btn-mini-gold" data-rcmd="목록">상점 목록</button><button type="button" class="btn-mini btn-mini-cyan" data-rcmd="중복정리">중복정리(일괄판매)</button></div>`);
    }
    if (r.escort) {
      const unitCost = 100 + state.realmId * 50;
      parts.push(`<div class="s-card-actions"><button type="button" class="btn-mini btn-mini-gold" data-rcmd="입금 ${unitCost}">보험 1회 입금(${unitCost}냥)</button><button type="button" class="btn-mini" data-rcmd="조회">조회</button></div>`);
    }
    if (r.joinSect === "ortho") {
      parts.push(`<div class="s-card-actions"><button type="button" class="btn-mini btn-mini-cyan" data-rcmd="문파 정파">화산정파 입문</button></div>`);
    }
    if (r.joinSect === "evil") {
      parts.push(`<div class="s-card-actions"><button type="button" class="btn-mini btn-mini-purple" data-rcmd="문파 사파">무극사파 입문</button></div>`);
    }

    // 현재 방 출현 적 실시간 카드
    parts.push(
      `<div class="brief-sec-title"><span>출현 중인 적 (${alive.length}명)</span></div>`
    );

    if (!alive.length) {
      parts.push(`<div class="s-card"><div class="s-card-desc">${r.safe ? "안전한 거점입니다." : "현재 적이 모두 정리되었습니다. 잠시 후 다시 출현합니다."}</div></div>`);
    } else {
      const compactMode = alive.length > 12;
      const showList = compactMode ? alive.slice(0, 3) : alive;
      showList.forEach((e) => {
        const m = MONSTERS[e.mId];
        const pct = Math.max(0, Math.min(100, (e.hp / eMaxHp(e, m)) * 100));
        const cardCls = e.charging ? "enemy-card is-charging" : (state.fsm === "GRACE" && m.aggressive && !isMobIntimidated(m, r)) ? "enemy-card is-grace" : m.isBoss ? "enemy-card is-boss" : "enemy-card";
        const tags = [];
        if (m.isBoss) tags.push(`<span class="tag-mini tag-boss">${e.phase2 ? "2페이즈" : "보스"}</span>`);
        if (e.charging) tags.push(`<span class="tag-mini tag-ult">⚠️필살기</span>`);
        if (m.aggressive) {
          if (isMobIntimidated(m, r)) {
            tags.push(`<span class="tag-mini tag-intimidated">위압</span>`);
          } else if (state.fsm === "GRACE") {
            tags.push(`<span class="tag-mini tag-grace">경계</span>`);
          } else {
            tags.push(`<span class="tag-mini tag-agg">선공</span>`);
          }
        }

        parts.push(
          `<div class="${cardCls}">` +
          `<div class="enemy-top">` +
          `<span class="enemy-name">${e.slot}.${escapeXml(eName(e, m))}</span>` +
          `<span class="enemy-tags">${tags.join("")}<button type="button" class="btn-mini btn-mini-red" data-rcmd="공격 ${e.slot}" title="집중 공격">⚔</button></span>` +
          `</div>` +
          `<div class="enemy-bot">` +
          `<div class="bar bar-sm"><div class="bar-fill hp-fill" style="width:${pct}%"></div></div>` +
          `<span class="enemy-hp-txt">${fmtShort(e.hp)}/${fmtShort(eMaxHp(e, m))}</span>` +
          `</div>` +
          `</div>`
        );
      });
      if (alive.length > 12) {
        const rest = alive.slice(3);
        const grp = {};
        rest.forEach((e) => { const n = MONSTERS[e.mId]?.name || e.mId; grp[n] = (grp[n] || 0) + 1; });
        const summary = Object.entries(grp).map(([k, v]) => `${escapeXml(k)} ×${v}`).join(" · ");
        parts.push(`<div class="enemy-group-summary">외 <b>${rest.length}체</b> 대기 중: ${summary}</div>`);
      }
    }

    wrap.innerHTML = parts.join("");
    const twGoSel = document.getElementById("btn-tw-go-sel");
    if (twGoSel) twGoSel.onclick = () => { const v = Number(document.getElementById("tower-entry-select")?.value) || 1; closeSideDrawersOnMobile(); enterTowerFloor(v); };
    const twGo1 = document.getElementById("btn-tw-go-1");
    if (twGo1) twGo1.onclick = () => { closeSideDrawersOnMobile(); enterTowerFloor(1); };
    const twGoMax = document.getElementById("btn-tw-go-max");
    if (twGoMax) twGoMax.onclick = () => { closeSideDrawersOnMobile(); enterTowerFloor(state.tower?.maxUnlocked || 1); };
    const twGo100 = document.getElementById("btn-tw-go-100");
    if (twGo100) twGo100.onclick = () => { closeSideDrawersOnMobile(); enterTowerFloor(ENDLESS_FLOOR); };
    wrap.querySelectorAll("[data-twcp]").forEach((b) =>
      b.addEventListener("click", () => { closeSideDrawersOnMobile(); enterTowerFloor(Number(b.dataset.twcp) || 100); })
    );
    const twJump = document.getElementById("btn-tw-jump");
    if (twJump) twJump.onclick = () => { const v = Number(document.getElementById("tower-floor-select")?.value) || 1; enterTowerFloor(v); };
    const twPrev = document.getElementById("btn-tw-prev");
    if (twPrev) twPrev.onclick = () => enterTowerFloor((state.tower?.floor || 1) - 1);
    const twNext = document.getElementById("btn-tw-next");
    if (twNext) twNext.onclick = () => enterTowerFloor((state.tower?.floor || 1) + 1);
    const twAuto = document.getElementById("btn-tw-autoclimb");
    if (twAuto) twAuto.onclick = () => {
      state.tower.autoClimb = !state.tower.autoClimb;
      log(`🏯 무한의 탑 자동 등반: ${state.tower.autoClimb ? "ON" : "OFF"}`, "line-gold");
      save(true); renderHUD();
    };
    const twExit = document.getElementById("btn-tw-exit");
    if (twExit) twExit.onclick = () => { clearTowerAutoClimbTimer(); stopTowerSpawner(); stopCombat(); travelToRoom("tw_entry"); save(true); renderHUD(); };
    wrap.querySelectorAll("[data-rcmd]").forEach((b) =>
      b.addEventListener("click", () => {
        closeSideDrawersOnMobile();
        exec(b.dataset.rcmd);
      })
    );
  }

  function updateDirButtons() {
    const exits = ROOMS[state.roomId].exits;
    for (const dir of ["북", "남", "동", "서"]) {
      const btn = document.getElementById(`dir-${dir}`);
      if (!btn) continue;
      const destId = exits[dir];
      if (destId) {
        btn.disabled = false;
        btn.classList.remove("no-exit");
        btn.classList.add("has-exit");
        btn.title = `${dir}: ${ROOMS[destId].name}`;
      } else {
        btn.disabled = true;
        btn.classList.add("no-exit");
        btn.classList.remove("has-exit");
        btn.title = `${dir}: 길 없음`;
      }
    }
  }

  function renderQuickDestSelect() {
    const sel = document.getElementById("quick-dest-select");
    if (!sel) return;
    const sig = state.roomId;
    if (sig === lastDestSelSig && sel.options.length > 0) return;
    lastDestSelSig = sig;
    const groups = new Map();
    for (const d of QUICK_DESTS) {
      const regKey = d.region || ROOMS[d.id]?.region || "luoyang";
      if (!groups.has(regKey)) groups.set(regKey, []);
      groups.get(regKey).push(d);
    }
    const opts = [`<option value="">목적지 바로가기 (${Object.keys(ROOMS).length}방)...</option>`];
    for (const [regKey, list] of groups.entries()) {
      const regName = REGIONS[regKey]?.name || regKey;
      const itemsHtml = list.map((d) => {
        const here = d.id === state.roomId ? " [현위치]" : "";
        return `<option value="${d.id}">${escapeXml(d.label + here)}</option>`;
      }).join("");
      opts.push(`<optgroup label="[${escapeXml(regName)}]">${itemsHtml}</optgroup>`);
    }
    sel.innerHTML = opts.join("");
    sel.value = "";
  }

  function renderAutoSkillSelect() {
    const sel = document.getElementById("auto-skill-select");
    if (!sel) return;
    const unlockedList = Object.values(SKILLS).filter((sk) => sk.type !== "heal" && sk.type !== "qinggong" && state.skills[sk.id]?.unlocked);
    const sig = unlockedList.map((sk) => `${sk.id}:${state.skills[sk.id].star}`).join("|");
    const curVal = state.autoSkillId || "none";
    if (sig !== lastAutoSelSig || sel.options.length === 0) {
      lastAutoSelSig = sig;
      const catNames = M.SKILL_CAT_NAMES || {};
      const opts = [`<option value="none"${curVal === "none" ? " selected" : ""}>평타만 (자동무공 끔)</option>`];
      for (const catKey of ["sword", "fist", "finger", "qi"]) {
        const list = unlockedList.filter((sk) => (sk.category || "qi") === catKey);
        if (!list.length) continue;
        const inner = list.map((sk) => {
          const st = state.skills[sk.id];
          const curAoe = getCurrentSkillAoe(sk, st.star);
          const aoeInfo = curAoe > 0 ? ` · ${curAoe}체` : "";
          const selAttr = sk.id === curVal ? " selected" : "";
          return `<option value="${sk.id}"${selAttr}>${sk.name} (${st.star}성${aoeInfo})</option>`;
        }).join("");
        opts.push(`<optgroup label="[${catNames[catKey] || catKey}]">${inner}</optgroup>`);
      }
      sel.innerHTML = opts.join("");
      sel.value = curVal;
    } else if (document.activeElement !== sel) {
      sel.value = curVal;
    }
  }


  function renderQinggongSelect() {
    const sel = document.getElementById("qinggong-select");
    if (!sel) return;
    const list = Object.values(SKILLS).filter((sk) => sk.type === "qinggong" && state.skills[sk.id]?.unlocked);
    const sig = list.map((sk) => `${sk.id}:${state.skills[sk.id].star}`).join("|");
    const curVal = state.activeQinggongId || "none";
    if (sig !== lastQgSelSig || sel.options.length === 0) {
      lastQgSelSig = sig;
      const opts = [`<option value="none"${curVal === "none" ? " selected" : ""}>사용 안 함</option>`];
      for (const sk of list) {
        const st = state.skills[sk.id];
        const f = unlockedForms(sk, st.star).slice(-1)[0] || sk.forms[0];
        const selAttr = sk.id === curVal ? " selected" : "";
        opts.push(`<option value="${sk.id}"${selAttr}>${sk.name} (${st.star}성 · 회피+${Math.round((f.dodge || 0) * 100)}%)</option>`);
      }
      sel.innerHTML = opts.join("");
      sel.value = curVal;
    } else if (document.activeElement !== sel) {
      sel.value = curVal;
    }
  }

  function renderQuickSkillButtons() {
    const box = document.getElementById("quick-skills");
    if (!box) return;
    const attackBuffList = Object.values(SKILLS).filter((sk) =>
      (sk.type === "attack" || sk.type === "buff" || sk.type === "drain") && state.skills[sk.id]?.unlocked
    );
    // Prioritize autoSkillId first, then highest star / later skills
    attackBuffList.sort((a, b) => {
      if (a.id === state.autoSkillId) return -1;
      if (b.id === state.autoSkillId) return 1;
      return (state.skills[b.id].star - state.skills[a.id].star);
    });
    const pickedAtk = attackBuffList.slice(0, 4);
    const hasHeal = !!state.skills.basic_qigong?.unlocked;
    const activeQgId = state.activeQinggongId;
    const qgBtnSkill = (activeQgId && activeQgId !== "none" && state.skills[activeQgId]?.unlocked)
      ? SKILLS[activeQgId]
      : (state.skills.chosangbi?.unlocked ? SKILLS.chosangbi : null);

    const sig = pickedAtk.map((s) => `${s.id}:${state.skills[s.id].star}`).join(",")
      + `|h:${hasHeal ? 1 : 0}|q:${qgBtnSkill ? qgBtnSkill.id : "none"}|qa:${activeQgId}|qs:${qinggongSuspended ? 1 : 0}`;
    if (sig === lastQuickSkillSig) return;
    lastQuickSkillSig = sig;

    const btns = [];
    pickedAtk.forEach((sk) => {
      const shortName = sk.aliases?.[0] || sk.name.slice(0, 2);
      const aoeGuide = formatSkillAoeGuide(sk);
      const tip = aoeGuide ? `${sk.name} (${aoeGuide})` : sk.name;
      btns.push(`<button type="button" class="btn-qskill" data-qcmd="시전 ${escapeXml(sk.name)}" title="${escapeXml(tip)}">${escapeXml(shortName)}</button>`);
    });
    if (hasHeal) {
      btns.push(`<button type="button" class="btn-qskill-heal" data-qcmd="시전 운기조식" title="운기조식">운기</button>`);
    }
    if (qgBtnSkill) {
      const isOn = state.activeQinggongId === qgBtnSkill.id && !qinggongSuspended;
      const lbl = qgBtnSkill.aliases?.[0] || qgBtnSkill.name.slice(0, 3);
      btns.push(`<button type="button" class="btn-qskill-qg${isOn ? " on" : ""}" data-qcmd="신법 ${escapeXml(qgBtnSkill.name)}" title="신법 ${escapeXml(qgBtnSkill.name)} 토글">${escapeXml(lbl)}</button>`);
    }
    box.innerHTML = btns.join("");
    box.querySelectorAll("[data-qcmd]").forEach((b) =>
      b.addEventListener("click", () => exec(b.dataset.qcmd))
    );
  }

  function getQuestStatus() {
    const next = REALMS[state.realmId + 1];
    if (!next) {
      const ml = getMaxLvBonus(state);
      if (ml.active) return `👑 만렙 각성! 피해 ×${ml.dmgMult.toFixed(1)} · 받피 -15% · 정진 ${ml.apexRank}/${MAX_LV_CFG.apex.maxRank}`;
      return `최고 경지(${REALMS[state.realmId]?.name.split("(")[0] || "절대자"}) 달성 · 만렙 Lv.${fmtNum(MAX_LEVEL)}`;
    }
    if (!next.quest) return `다음 돌파: ${next.name} (Lv.${fmtNum(next.reqLv)} 필요)`;
    const doneMob = (state.kills[next.quest.killMob] || 0) >= 1;
    const doneSilver = state.silver >= next.quest.silverCost;
    return `${next.name} 퀘스트: ${next.quest.title} [토벌 ${doneMob ? "완료" : "미완료"}, 은량 ${doneSilver ? "충분" : "부족"}]`;
  }

  function renderHUD() {
    if (document.hidden) { hudDirty = true; return; }
    hudDirty = false;
    const r = ROOMS[state.roomId], realm = REALMS[state.realmId], next = REALMS[state.realmId + 1];
    const sect = SECTS[state.sect] || SECTS.none;
    const st = calcStats(state);
    state.hp = Math.min(state.hp, st.maxHp);
    state.mp = Math.min(state.mp, st.maxMp);

    const hpPct = (state.hp / st.maxHp) * 100;
    const mpPct = (state.mp / st.maxMp) * 100;
    const isMaxLv = state.level >= MAX_LEVEL;
    const apexMax = MAX_LV_CFG.apex.maxRank || 20;
    const needExp = isMaxLv ? getApexNeedExp(state.apexRank || 0) : expToNextLevel(state.level);
    const expPct = Math.min(100, ((isMaxLv ? (state.apexExp || 0) : state.exp) / Math.max(1, needExp)) * 100);

    document.getElementById("hdr-room").textContent = r.name;
    const sectEl = document.getElementById("hdr-sect");
    sectEl.textContent = sect.name;
    sectEl.className = sect.side === "ortho" ? "badge-ortho" : sect.side === "evil" ? "badge-evil" : "line-muted";
    const lvlEl = document.getElementById("hdr-level");
    if (lvlEl) {
      lvlEl.textContent = isMaxLv ? `★Lv.${fmtNum(state.level)}` : `Lv.${fmtNum(state.level)}`;
      lvlEl.classList.toggle("is-maxlv", isMaxLv);
    }
    document.getElementById("hdr-realm").textContent = realm.name;
    document.getElementById("hdr-silver").textContent = `은량 ${fmtShort(state.silver)}냥`;

    const fsmEl = document.getElementById("hdr-fsm");
    fsmEl.textContent = state.fsm === "COMBAT" ? "실시간교전" : state.fsm === "BREAKTHROUGH" ? "돌파중" : state.fsm === "MEDITATE" ? "운기중" : state.fsm === "GRACE" ? "경계중" : state.fsm === "REST" ? "휴식중" : "평상";
    fsmEl.className = `badge-fsm fsm-${state.fsm}`;

    // 좌측 상태 바
    document.getElementById("bar-hp").style.width = `${hpPct}%`;
    document.getElementById("bar-mp").style.width = `${mpPct}%`;
    const expBarEl = document.getElementById("bar-exp");
    expBarEl.style.width = `${isMaxLv ? Math.max(expPct, 1) : expPct}%`;
    expBarEl.classList.toggle("apex-fill", isMaxLv);
    document.getElementById("txt-hp").textContent = `${fmtShort(state.hp)}/${fmtShort(st.maxHp)}`;
    document.getElementById("txt-mp").textContent = `${fmtShort(state.mp)}/${fmtShort(st.maxMp)}`;
    document.getElementById("txt-exp").textContent = isMaxLv
      ? `MAX·정진${state.apexRank || 0}/${apexMax}`
      : `${Math.floor(expPct)}% (Lv.${fmtNum(state.level)})`;

    // 모바일/태블릿 축약 바
    const chp = document.getElementById("c-bar-hp");
    const cmp = document.getElementById("c-bar-mp");
    if (chp) chp.style.width = `${hpPct}%`;
    if (cmp) cmp.style.width = `${mpPct}%`;

    document.getElementById("pill-atk").innerHTML = (st.outDmgMult || 1) > 1.01
      ? `공격 <b>${fmtShort(st.atk)}</b><span class="maxlv-mult">×${st.outDmgMult.toFixed(1)}</span>`
      : `공격 <b>${fmtShort(st.atk)}</b>`;
    document.getElementById("pill-def").innerHTML = `방어 <b>${fmtShort(st.def)}</b>`;
    document.getElementById("pill-dodge").innerHTML = `회피 <b>${Math.round(st.dodge * 100)}%</b>`;
    const naegiEl = document.getElementById("pill-naegi");
    if (naegiEl) naegiEl.innerHTML = `내기 <b>${fmtShort(state.naegi)}/${fmtShort(getMaxNaegi(state))}</b>`;
    document.getElementById("pill-ins").innerHTML = `보험 <b>${state.insuranceCount}회</b>`;
    const rankEl = document.getElementById("pill-rank");
    const subStage = getRealmSubStage(state.level, state.realmId);
    if (rankEl) rankEl.innerHTML = st.maxLvActive
      ? `경지 <b>만렙·정진${st.apexRank}</b>`
      : `경지 <b>${realm.name.split("(")[0]} ${subStage}</b>`;
    const tEl = document.getElementById("pill-taint");
    if (tEl) tEl.innerHTML = `탁기 <b class="${state.taint >= 60 ? "diff-down" : ""}">${state.taint}</b>`;
    const jEl = document.getElementById("pill-jucheon");
    if (jEl) jEl.innerHTML = `주천 <b>${state.jucheonGauge}%</b>`;
    const blEl = document.getElementById("pill-blood");
    if (blEl) blEl.innerHTML = `살기 <b>${state.bloodlust}/${state.realmId >= 4 ? 15 : 10}</b>`;
    const pinEl = document.getElementById("pinned-gear-bar");
    if (pinEl) {
      const pg = getGearByUid(state, state.pinnedGearUid);
      if (pg) {
        const reqR = ITEMS[pg.name]?.reqRealm ?? 0;
        const ok = state.realmId >= reqR;
        pinEl.style.display = "block";
        pinEl.textContent = ok
          ? `📌 [착용 가능!] ${getGearDisplayName(pg)} — 가방 탭에서 착용하세요!`
          : `📌 [목표] ${getGearDisplayName(pg)} — ${REALMS[reqR].name.split("(")[0]} 필요 (현재: ${realm.name.split("(")[0]} ${subStage})`;
      } else {
        pinEl.style.display = "none";
      }
    }

    const btInfo = getBreakthroughCheck();
    const qMiniEl = document.getElementById("txt-quest");
    if (qMiniEl) {
      if (state.fsm === "BREAKTHROUGH") {
        qMiniEl.textContent = `🧘 운기중 ${makeProgressGauge(btStep)} · ${btStageText}`;
        qMiniEl.className = "quest-line-mini is-bt-active";
      } else if (btInfo.ready) {
        qMiniEl.textContent = `✦ ${btInfo.next.name} 돌파 가능! ('돌파' 버튼 클릭)`;
        qMiniEl.className = "quest-line-mini is-bt-ready";
      } else {
        qMiniEl.textContent = getQuestStatus();
        qMiniEl.className = "quest-line-mini";
      }
    }
    const qBtBtn = document.getElementById("qbtn-breakthrough");
    if (qBtBtn) {
      qBtBtn.classList.toggle("btn-bt-ready", state.fsm !== "BREAKTHROUGH" && btInfo.ready);
      qBtBtn.classList.toggle("btn-bt-active", state.fsm === "BREAKTHROUGH");
      qBtBtn.textContent = state.fsm === "BREAKTHROUGH" ? "🧘돌파중" : btInfo.ready ? "✦돌파!" : "돌파";
    }
    document.getElementById("txt-coord").textContent = `${REGIONS[r.region].name} · ${r.name}`;

    const huntHdr = document.getElementById("hdr-hunt");
    if (huntHdr) huntHdr.style.display = state.autoHunt ? "" : "none";
    const qgHdr = document.getElementById("hdr-qg");
    if (qgHdr) {
      const qgRaw = getQinggongInfo(state, true);
      if (qgRaw) {
        qgHdr.style.display = "";
        qgHdr.textContent = qinggongSuspended ? `${qgRaw.sk.name}(대기)` : qgRaw.sk.name;
        qgHdr.className = qinggongSuspended ? "badge-qg paused" : "badge-qg";
      } else {
        qgHdr.style.display = "none";
      }
    }
    const huntBtn = document.getElementById("btn-autohunt");
    if (huntBtn) {
      huntBtn.classList.toggle("on", !!state.autoHunt);
      huntBtn.textContent = state.autoHunt ? "🤖 자동사냥: ON (중지)" : "🤖 자동사냥: OFF";
    }
    const qHuntBtn = document.getElementById("qbtn-autohunt");
    if (qHuntBtn) {
      qHuntBtn.classList.toggle("on", !!state.autoHunt);
      qHuntBtn.textContent = state.autoHunt ? "🤖사냥중" : "🤖자동사냥";
    }
    const potSel = document.getElementById("auto-pot-select");
    if (potSel && document.activeElement !== potSel) {
      potSel.value = String(state.autoPotionPct ?? 40);
    }

    const rbHdr = document.getElementById("hdr-rebirth");
    if (rbHdr) {
      if ((state.rebirthCount || 0) > 0 || (state.worldTier || 0) > 0) {
        rbHdr.style.display = "";
        rbHdr.textContent = `♻${WT_CFG.tierName(state.worldTier || 0)}`;
      } else {
        rbHdr.style.display = "none";
      }
    }
    renderWorldTierSelect();
    renderAutoSkillSelect();
    renderQinggongSelect();
    renderQuickSkillButtons();
    renderQuickDestSelect();
    updateDirButtons();
    renderSideMap();
    renderLeftSideContent();
    if (document.activeElement?.id !== "tower-floor-select" && document.activeElement?.id !== "tower-entry-select") renderRightRoomBrief();
  }

  function handlePlayerDeath() {
    clearBreakthrough("");
    clearMeditate("");
    stopAutoHunt("쓰러져서 자동사냥이 중단되었습니다.");
    stopRest();
    clearTowerAutoClimbTimer();
    stopTowerSpawner();
    stopCombat();
    guardUntil = 0;
    const st = calcStats(state);
    playSfx("hit");
    triggerEffect("flash-red");
    log("✖ 기혈이 바닥나 정신을 잃고 쓰러졌습니다!", "line-combat");

    if (state.insuranceCount > 0) {
      state.insuranceCount -= 1;
      state.roomId = "ly_inn";
      state.hp = Math.max(1, Math.round(st.maxHp * 0.45));
      state.mp = Math.round(st.maxMp * 0.45);
      log(`★ [표국보험 발동] 표국이 당신을 낙양 객잔으로 호송하고 장비와 소지품을 지켜냈습니다! (남은 보험 ${state.insuranceCount}회)`, "line-gold");
    } else {
      const lostSilver = Math.floor(state.silver * 0.25);
      state.silver -= lostSilver;
      const dropped = [];
      const keys = Object.keys(state.inventory).filter((k) => ITEMS[k]?.type !== "quest" && !ITEMS[k]?.soulbound);
      for (let i = 0; i < Math.min(2, keys.length); i++) {
        const k = pick(keys);
        if (removeItem(k, 1)) dropped.push(k);
      }
      state.roomId = "ly_inn";
      state.hp = Math.max(1, Math.round(st.maxHp * 0.3));
      state.mp = Math.round(st.maxMp * 0.3);
      log(`✖ 표국보험이 없어 은량 ${lostSilver}냥${dropped.length ? `과 소지품(${dropped.join(", ")})` : ""}을(를) 잃고 낙양 객잔에서 깨어났습니다.`, "line-combat");
    }
    describeRoom(false);
    renderHUD(); save();
  }

  function describeRoom(triggerAggro = true) {
    tickRespawns();
    const r = ROOMS[state.roomId];
    if (r.safe && state.bloodlust > 0) state.bloodlust = Math.max(0, state.bloodlust - 3);
    const alive = (roomEnemies[state.roomId] || []).filter((e) => e.hp > 0);
    const twF = state.tower?.floor || 1;
    const twC = r.isTower && getTowerFloorConfig ? getTowerFloorConfig(twF) : null;
    log(r.isTower && twC ? `【 무한의 탑 · ${twF}층 (${twC.themeLabel}) 】` : `【 ${REGIONS[r.region].name} · ${r.name} 】`, "line-room-title");
    const cond = ROOM_COND_DESC[state.roomId];
    const descTxt = r.isTower && twC
      ? `${twC.isEndless ? `∞ ${ENDLESS_FLOOR}층 무한 제단 · 최대 30체 슬라이딩 풀 · 0.6초 무한 증원` : twC.isFast ? `⚡ 고속 리젠 ${(twC.respawnMs/1000).toFixed(1)}초 · ` : ""}${twC.isBossFloor ? `수문장 보스 1체 처치 시 ${twF < getTowerMaxAllowedFloor() ? `${twF+1}층 해금` : "최초 정복 보상"}` : `목표 ${twC.goal}체 처치 시 ${twF+1}층 해금`}`
      : ((cond && state.storyFlags?.[cond.flag]) ? cond.text : r.desc);
    log(descTxt);
    log(`[ 출 구 : ${formatExits(state.roomId)} ]`, "line-exits");
    const roomNpcs = getRoomNpcs(state.roomId);
    if (roomNpcs.length) {
      log(`인물: ${roomNpcs.map((n) => `${n.name}(${n.role})`).join(" · ")}`, "line-npc");
    }
    if (hasRoomUnsearchedSpot(state.roomId)) {
      log(`단서: 주변 [${SEARCH_SPOTS[state.roomId].label}]에 수상한 흔적이 보입니다. ('뒤져' 가능)`, "line-clue");
    }
    runRoomEnterEvent(state.roomId);
    if (alive.length) {
      const first = MONSTERS[alive[0].mId];
      log(`${first.name}${josa(first.name, ["이", "가"])} 살기를 드러내며 앞길을 막아섭니다. (총 ${alive.length}명)`, "line-combat");
      if (alive.length <= 8) {
        alive.forEach((e) => {
          const m = MONSTERS[e.mId];
          const pTag = m.isBoss ? (e.phase2 ? " [2페이즈]" : " [1페이즈]") : "";
          const aggTag = m.aggressive ? " [선공]" : "";
          log(`  ${e.slot}. ${eName(e, m)}${pTag}${aggTag} (기혈 ${fmtShort(e.hp)}/${fmtShort(eMaxHp(e, m))})`, m.isBoss ? "line-purple" : "line-combat");
        });
      } else {
        const grouped = {};
        alive.forEach((e) => {
          const n = MONSTERS[e.mId].name;
          grouped[n] = (grouped[n] || 0) + 1;
        });
        const summary = Object.entries(grouped).map(([k, v]) => `${k} ×${v}`).join(", ");
        log(`  ▶ 대군 포진(${alive.length}명): ${summary}`, "line-heavy");
      }

      if (triggerAggro) {
        evaluateRoomAggro(state.roomId, "enter");
      }
    } else if (state.fsm === "COMBAT") {
      stopCombat();
    }
    if (state.fsm !== "COMBAT") {
      renderInlineRoomActions(state.roomId);
    }
    printPrompt();
  }

  function findSkill(q) {
    const t = q.trim();
    return Object.values(SKILLS).find((sk) => sk.name === t || sk.aliases.includes(t));
  }
  function unlockedForms(sk, star) {
    return sk.forms.filter((f) => star >= f.reqStar);
  }
  function getSkillAoeSteps(sk) {
    if (!sk || !Array.isArray(sk.forms) || !sk.forms.length) return [];
    if (sk.type === "heal" || sk.type === "buff" || sk.type === "qinggong") return [];
    const steps = [];
    let lastAoe = -1;
    for (const f of sk.forms) {
      const aoe = f.aoe ?? sk.baseAoe ?? 1;
      if (aoe !== lastAoe) {
        steps.push({ star: f.reqStar || 1, aoe });
        lastAoe = aoe;
      }
    }
    return steps;
  }
  function formatSkillAoeGuide(sk) {
    const steps = getSkillAoeSteps(sk);
    if (!steps.length) return "";
    if (steps.length === 1 && steps[0].aoe <= 1) return "단일 1체";
    return steps.map((s) => `${s.star}성:${s.aoe}체`).join(" → ");
  }
  function getCurrentSkillAoe(sk, star) {
    if (!sk || sk.type === "heal" || sk.type === "buff" || sk.type === "qinggong") return 0;
    const forms = unlockedForms(sk, star);
    if (!forms.length) return sk.baseAoe ?? 1;
    return Math.max(...forms.map((f) => f.aoe ?? sk.baseAoe ?? 1));
  }
  const MASTERY_REQ = [0, 120, 300, 650, 1200, 2100, 3500, 5600, 8500, 12000];
  function getMasteryReq(star) {
    return MASTERY_REQ[Math.max(1, Math.min(9, star))] || 12000;
  }

  function gainMastery(id, amt, isScroll = false) {
    const st = state.skills[id], sk = SKILLS[id];
    if (!st || !st.unlocked || st.star >= 10) return;
    const prevForms = unlockedForms(sk, st.star).length;
    const add = isScroll ? Math.max(amt, Math.round(getMasteryReq(st.star) * 0.35)) : amt;
    st.mastery += add;
    while (st.star < 10) {
      const req = getMasteryReq(st.star);
      if (st.mastery < req) break;
      st.mastery -= req;
      st.star += 1;
      log(`★ ${sk.name} 숙련도가 ${st.star}성에 도달했습니다! (다음 성급 필요 숙련 ${st.star < 10 ? fmtNum(getMasteryReq(st.star)) : "극의"})`, "line-gold");
    }
    const nowForms = unlockedForms(sk, st.star).length;
    if (nowForms > prevForms) {
      const nf = unlockedForms(sk, st.star)[nowForms - 1];
      log(`✦ 새 초식 해금! ${sk.name} [${nf.name}]을(를) 익혔습니다!`, "line-gold");
    }
  }

  function calcExpWithPenalty(baseExp, mobTier, mobId = "") {
    const diff = state.realmId - mobTier;
    let mult = 1.0, note = "";
    if (diff >= 3) { mult = 0.15; note = " (감쇠 15%)"; }
    else if (diff === 2) { mult = 0.35; note = " (감쇠 35%)"; }
    else if (diff === 1) { mult = 0.70; note = " (하위 70%)"; }
    else if (diff < 0) { mult = 1.0 + Math.min(0.45, Math.abs(diff) * 0.15); note = " (강적 보너스)"; }
    if (state.realmId >= 1 && diff <= 0 && /_r[123]$/.test(mobId || "")) {
      const rCur = REALMS[state.realmId];
      const rNxt = REALMS[state.realmId + 1];
      const topLv = rNxt ? rNxt.reqLv : (rCur?.maxLv || MAX_LEVEL);
      const prog = Math.max(0, Math.min(1, ((state.level || 1) - (rCur?.reqLv || 1)) / Math.max(1, topLv - (rCur?.reqLv || 1))));
      if (prog >= 0.60) { mult *= 0.35; note += " (저계급 35%)"; }
    }
    return { exp: Math.max(1, Math.round(baseExp * mult)), note };
  }

  function processMobDeath(e, m, silent = false) {
    const room = ROOMS[state.roomId];
    const isTrainingDungeon = (room?.expMult || 1) > 1;
    const twCfg = room?.isTower && getTowerFloorConfig ? getTowerFloorConfig(state.tower?.floor || 1) : null;
    const isFieldBoss = !twCfg && (isUniqueBossId(e.mId) || (!isTrainingDungeon && (isRank7LeaderId(e.mId) || !!m.isBoss)));
    const baseRespawnMs = twCfg
      ? (m.isTowerBoss ? (twCfg.isEndless ? 5000 : 12000) : twCfg.respawnMs)
      : (isFieldBoss ? BOSS_RESPAWN_MS : (room?.respawnMs || 14000));
    e.respawnAt = Date.now() + baseRespawnMs;
    e.charging = false;
    state.kills[e.mId] = (state.kills[e.mId] || 0) + 1;
    const base = calcExpWithPenalty(eExp(e, m), mobRealmTier(m), e.mId);
    const dgMult = room?.expMult || 1.0;
    const exp = Math.max(1, Math.round(base.exp * dgMult));
    const note = base.note + (dgMult > 1 ? ` [비경×${dgMult}]` : "");
    const sGain = calcRealisticSilver(e, m, room, twCfg, false);
    state.silver += sGain;
    if (!silent) {
      const rbNote = isFieldBoss ? ` · ${Math.round(baseRespawnMs / 1000)}초 후 재출현` : "";
      log(`  └ ${e.slot}.${eName(e, m)} 쓰러짐! (경험치 +${fmtNum(exp)}${note}, 은량 +${fmtNum(sGain)}냥${rbNote})`, "line-gold");
    }
    gainExp(exp, silent);
    const looted = [];
    const ps = calcStats(state);
    const blCap = state.realmId >= 4 ? 15 : 10;
    if (!m.isInnerDemon) state.bloodlust = Math.min(blCap, (state.bloodlust || 0) + 1);
    const env = REGION_ENV[room?.region] || { taintRate:0 };
    if (env.taintRate > 0) {
      const tAdd = Math.max(0, Math.round(env.taintRate * (1 - ps.taintResist)));
      state.taint = Math.min(100, (state.taint || 0) + tAdd);
    }

    const twDropMult = twCfg ? twCfg.dropMult : 1.0;
    const dropBoost = (isTrainingDungeon ? 1.0 : 1.5) * twDropMult * WT_CFG.dropBoost(state.worldTier || 0) * (ps.rbLuckMult || 1.0) * (1 + (state.bloodlust || 0) * 0.06 + (ps.dropBonus || 0));
    for (const d of (m.drops || [])) {
      const itMeta = ITEMS[d.item];
      const isGearOrScroll = itMeta && (itMeta.type === "equip" || itMeta.type === "scroll");
      const effChance = Math.min(0.95, d.chance * (isGearOrScroll ? dropBoost : 1.0));
      if (Math.random() < effChance) {
        const res = addItem(d.item, 1, { fromDrop:true, isBoss:!!m.isBoss, silent:silent });
        if (Array.isArray(res)) looted.push(...res);
      }
    }

    // 보스 핵심 장비 천장(Pity) 확정 드랍
    const pityDef = BOSS_PITY_DROPS[e.mId];
    if (pityDef) {
      state.pityCounts[e.mId] = (state.pityCounts[e.mId] || 0) + 1;
      if (state.pityCounts[e.mId] >= pityDef.limit) {
        state.pityCounts[e.mId] = 0;
        const pItem = pick(pityDef.items);
        const res = addItem(pItem, 1, { fromDrop:true, isBoss:true, silent:false });
        log(`🎯 [천장 확정 보구!] ${pItem} 획득!`, "line-grade-hero");
        if (Array.isArray(res)) looted.push(...res);
      }
    }

    // 선 득템(reqRealm + 1) 확률 드랍 (정예/보스)
    const isElite = m.isBoss || /_r[567]$/.test(e.mId);
    if (isElite && state.realmId < REALMS.length - 1 && Math.random() < (m.isBoss ? 0.14 : 0.04)) {
      const nextEqs = Object.keys(ITEMS).filter((nm) => ITEMS[nm].type === "equip" && (ITEMS[nm].reqRealm || 0) === state.realmId + 1 && ["rare","hero","legend"].includes(ITEMS[nm].grade));
      if (nextEqs.length) {
        const pickNm = pick(nextEqs);
        const res = addItem(pickNm, 1, { fromDrop:true, isBoss:true, silent:false });
        if (Array.isArray(res)) looted.push(...res);
      }
    }

    // 심마전 승리 처리 / 천겁 마존 4엔딩 판정
    if (m.isInnerDemon && innerDemonSession) {
      resolveInnerDemonVictory(innerDemonSession);
    } else if (e.mId === "boss") {
      evaluateEndingOnBossKill();
    }
    if (!silent && looted.length) {
      log(`  ★ 전리품 획득(${e.slot}.${m.name}): ${looted.join(", ")}`, "line-loot");
    }
    handleTowerKill(e, m, silent);
    runKillTriggers(state.roomId, e.mId);
    return { exp, silver: sGain, looted };
  }

  // ---------- 개별 적 1명 행동 ----------
  function executeSingleEnemyAction(e, isAssist, isPreemptive = false) {
    if (e.hp <= 0 || state.fsm !== "COMBAT") return;
    const m = MONSTERS[e.mId];
    const pStats = calcStats(state);
    const isGuarding = Date.now() < guardUntil;
    e.turn += 1;

    if (combatDebuff.stunTurns > 0) {
      combatDebuff.stunTurns -= 1;
      log(`💫 ${e.slot}.${m.name}은(는) [경직] 상태로 행동하지 못했습니다!`, "line-heal");
      return;
    }
    if (e.reflectStopTurns > 0) e.reflectStopTurns -= 1;
    if (m.isBoss && !e.phase2 && e.hp <= eMaxHp(e, m) * 0.5) {
      e.phase2 = true;
      playSfx("warn");
      log(e.mId === "boss"
        ? "⚡ [2페이즈 각성] 천겁 마존의 갑주 속에서 정파 명패 수백 개가 쏟아지며 업보의 진신이 깨어납니다!"
        : `⚡ [2페이즈 각성] ${m.name}의 기세가 폭주합니다!`, "line-purple");
    }
    // 보스 보호막 트리거 (복선 보유 시 절반!)
    if (Array.isArray(m.shieldTriggers) && m.shieldRatio) {
      const ratio = e.hp / Math.max(1, eMaxHp(e, m));
      for (const thr of m.shieldTriggers) {
        const key = `sh_${thr}`;
        if (ratio <= thr && !e.shieldFlags?.[key]) {
          e.shieldFlags = e.shieldFlags || {};
          e.shieldFlags[key] = true;
          const clueHalf = (m.auxClue && state.storyFlags?.[m.auxClue]) || (m.weakClue && state.storyFlags?.[m.weakClue]);
          const amt = Math.round(eMaxHp(e, m) * m.shieldRatio * (clueHalf ? 0.5 : 1.0));
          e.shield = (e.shield || 0) + amt;
          log(`🛡️ [${m.name} 보호막 전개] +${fmtShort(amt)}${clueHalf ? " (단서 약화 -50%!)" : ""}`, "line-warn");
        }
      }
    }
    // v10.0 전조(Telegraph) 발동 (최소 2턴 쿨타임 보장)
    if (!isPreemptive && !isAssist && triggerBossTelegraph(e, m)) return;

    if (m.isBoss && e.phase2 && e.turn % 4 === 0 && !e.charging) {
      const maxH = eMaxHp(e, m);
      const heal = Math.round(maxH * 0.06);
      e.hp = Math.min(maxH, e.hp + heal);
      log(`${eName(e, m)} [마기흡수] ${pick(SOUND_POOL.qi)}! 기혈 +${fmtShort(heal)} (${fmtShort(e.hp)}/${fmtShort(maxH)})`, "line-purple");
      return;
    }

    const mTier = mobRealmTier(m);
    const prNorm = mTier <= 1 ? 0.12 : mTier <= 4 ? 0.18 : 0.25;
    const prUlt  = mTier <= 1 ? 0.25 : mTier <= 4 ? 0.35 : 0.45;
    const p2Mult = (m.isBoss && e.phase2) ? 1.25 : 1.0;

    if (e.charging) {
      e.charging = false;
      const qg = getQinggongInfo(state);
      if (qg) {
        const ultDodgeChance = Math.min(0.68, Math.max(0.28, pStats.dodge * 1.15));
        if (Math.random() < ultDodgeChance) {
          playSfx("guard");
          gainMastery(qg.sk.id, 10);
          log(`🌬️ [신법 필살기 회피!] ${qg.sk.name}(${qg.form.name})으로 ${e.slot}.${m.name}의 [${m.ultName}]을(를) 유려하게 흘려냈습니다!`, "line-heal");
          return;
        }
      }
      const mAtkVal = eAtk(e, m);
      const ultRaw = mAtkVal * (m.isBoss && e.phase2 ? 1.45 : 1.15);
      const ultMit = ultRaw - pStats.def * 0.4;
      const ultFloor = mAtkVal * prUlt * p2Mult;
      let dmg = Math.max(2, Math.round(Math.max(ultMit, ultFloor) * (pStats.dmgTakenMult || 1.0)));
      if (qg) {
        dmg = Math.max(1, Math.round(dmg * (isGuarding ? 0.35 : 0.5)));
        playSfx("guard");
        gainMastery(qg.sk.id, 6);
        log(`🌬️ [신법 흘림!] ${qg.sk.name}(${qg.form.name})으로 ${e.slot}.${m.name}의 [${m.ultName}] 충격을 반감시켰습니다! (HP -${fmtNum(dmg)})`, "line-heal");
      } else if (isGuarding) {
        dmg = Math.max(1, Math.round(dmg * 0.4));
        playSfx("guard");
        log(`🛡️ [호신 방어!] ${e.slot}.${m.name}의 [${m.ultName}]을(를) 강기로 받아냈습니다! (HP -${fmtNum(dmg)})`, "line-heal");
      } else {
        playSfx("crit");
        triggerEffect("flash-red");
        log(`🔥 [필살기 피격!] ${e.slot}.${m.name}의 [${m.ultName}]이(가) 정면으로 작렬! 콰당— (HP -${fmtNum(dmg)})`, "line-combat");
      }
      state.hp = Math.max(0, state.hp - dmg);
      if (state.hp <= 0) handlePlayerDeath();
      else checkAutoPotion(true);
      return;
    }

    if (!isPreemptive && Math.random() < (m.ultChance || 0.15)) {
      e.charging = true;
      playSfx("warn");
      log(`⚠️ [필살기 예고] ${e.slot}.${m.name}${josa(m.name, ["이", "가"])} [${m.ultName}] 기운을 응축합니다! (신법 활성 시 자동 회피·피해 반감)`, "line-warn");
      return;
    }

    const part = pick(PARTS);
    if (Math.random() < pStats.dodge) {
      const qg = getQinggongInfo(state);
      if (qg) {
        log(`🌬️ ${e.slot}.${m.name}${josa(m.name, ["이", "가"])} ${part}${josa(part, ["을", "를"])} 노렸으나 ${qg.sk.name}(${qg.form.name})로 ${qg.form.text} 피했습니다!`, "line-miss");
        gainMastery(qg.sk.id, 4);
      } else {
        log(`${e.slot}.${m.name}${josa(m.name, ["이", "가"])} ${part}${josa(part, ["을", "를"])} 노렸으나 ${pick(SOUND_POOL.miss)} 피했습니다!`, "line-miss");
      }
      return;
    }
    const mult = m.isBoss && e.phase2 ? 0.58 : 0.36;
    const mAtkNorm = eAtk(e, m);
    const normMit = mAtkNorm * mult - pStats.def * 0.45;
    const normFloor = mAtkNorm * prNorm * p2Mult;
    let dmg = Math.max(1, Math.round(Math.max(normMit, normFloor) * (1 + (state.bloodlust || 0) * 0.05) * (pStats.dmgTakenMult || 1.0)));
    if (isGuarding) dmg = Math.max(1, Math.round(dmg * 0.45));
    state.hp = Math.max(0, state.hp - dmg);
    const eInten = describeIntensity(dmg, pStats.maxHp);
    const eSfx = pick(SOUND_POOL[m.sound] || SOUND_POOL.palm);
    const tag = isPreemptive ? "⚡ 선공! " : isAssist ? "▲ 협공! " : "";
    if (dmg >= pStats.maxHp * 0.16) {
      playSfx("hit");
      triggerEffect("flash-red");
    }
    log(`${tag}${e.slot}.${m.name}${josa(m.name, ["이", "가"])} ${eSfx} ${part}${josa(part, ["을", "를"])} ${eInten.label} 때렸습니다! (HP -${fmtNum(dmg)})`, m.isBoss && e.phase2 ? "line-purple" : eInten.cls);

    if (state.hp <= 0) handlePlayerDeath();
    else checkAutoPotion(true);
  }

  // ---------- 시차 실시간 공방 사이클 ----------
  function runStaggeredCombatCycle() {
    if (state.fsm !== "COMBAT" || telegraphState) return;
    const roomId = state.roomId;
    if (finishCombatIfCleared(roomId)) { renderHUD(); save(); return; }
    if (telegraphCooldown > 0) telegraphCooldown -= 1;
    if (combatDebuff.vulnerableTurns > 0) combatDebuff.vulnerableTurns -= 1;
    if (playerBuff.daejucheonTurns > 0) playerBuff.daejucheonTurns -= 1;
    if (playerBuff.sealTurns > 0) playerBuff.sealTurns -= 1;
    if (playerBuff.healBlockTurns > 0) playerBuff.healBlockTurns -= 1;
    if (playerBuff.neungpaShieldCd > 0) playerBuff.neungpaShieldCd -= 1;

    consumeQinggongMpForCycle();
    checkAutoPotion(true);
    if (state.fsm !== "COMBAT") { renderHUD(); save(); return; }

    const alive = (roomEnemies[roomId] || []).filter((e) => e.hp > 0);
    const autoId = state.autoSkillId;
    const autoSk = autoId && autoId !== "none" ? SKILLS[autoId] : null;
    const autoSt = autoSk ? state.skills[autoId] : null;
    let usedAutoSkill = false;

    if (autoSk && autoSt?.unlocked) {
      const forms = unlockedForms(autoSk, autoSt.star);
      const nextForm = forms[autoSt.formCursor % forms.length] || forms[0];
      const mpNeed = nextForm.mp ?? autoSk.mpCost;
      const cdRem = (cooldowns[autoSk.id] || 0) - Date.now();
      if (cdRem <= 0 && state.mp >= mpNeed + 25) {
        castSkill(autoSk.name, true);
        usedAutoSkill = true;
      }
    }

    if (!usedAutoSkill) {
      const pStats = calcStats(state);
      const sect = SECTS[state.sect] || SECTS.none;
      const target = alive[0];
      const tm = MONSTERS[target.mId];
      const wInst = getGearByUid(state, state.equip.weapon);
      const weaponName = wInst ? getGearDisplayName(wInst) : "맨손";
      const isCrit = Math.random() < 0.16;
      const baseAuto = Math.max(6, Math.round((10 + pStats.atk * 0.85) * sect.atkMult * getRealmDmgBoost(state.realmId) * (pStats.outDmgMult || 1.0) * (isCrit ? (1.75 + (pStats.critDmg || 0)) : 1.0)));
      target.hp = Math.max(0, target.hp - baseAuto);
      const inten = describeIntensity(baseAuto, eMaxHp(target, tm));
      const sfxType = wInst ? "sword" : "palm";
      const sfxText = pick(SOUND_POOL[sfxType]);

      if (isCrit) {
        playSfx("crit"); triggerEffect("flash-gold");
        log(`💥 [치명타!] ${weaponName}으로 ${target.slot}.${tm.name}${josa(tm.name, ["을", "를"])} ${inten.label} 후려쳤습니다! ${sfxText} (-${fmtNum(baseAuto)})`, "line-gold");
      } else {
        playSfx(sfxType);
        log(`[평타] ${weaponName}으로 ${target.slot}.${tm.name}${josa(tm.name, ["을", "를"])} ${inten.label} 때렸습니다. ${sfxText} (-${fmtNum(baseAuto)})`, inten.cls);
      }
      if (target.hp === 0) processMobDeath(target, tm, false);
    }

    renderHUD(); save();

    // castSkill() 안에서 이미 종료 메시지를 찍었으면 중복 출력 방지
    if (finishCombatIfCleared(roomId)) { renderHUD(); save(); return; }

    const remain = (roomEnemies[roomId] || []).filter((e) => e.hp > 0);
    const attackers = remain.slice(0, 3);
    attackers.forEach((e, idx) => {
      scheduleCombatStep(480 + idx * 450, () => {
        executeSingleEnemyAction(e, idx > 0, false);
        renderHUD(); save();
      });
    });

    const nextDelay = 480 + attackers.length * 450 + 750;
    scheduleCombatStep(nextDelay, () => {
      if (state.fsm === "COMBAT") {
        printPrompt();
        runStaggeredCombatCycle();
      }
    });
  }

  function useRecall(fromEmergency = false) {
    if (state.roomId === "ly_inn") return log("이미 낙양 객잔에 있습니다.", "line-muted");
    if (!fromEmergency) stopAutoHunt("귀환으로 자동사냥을 종료했습니다.");
    if (state.fsm === "COMBAT") {
      if (state.mp < 20) return log("교전 중 비상 귀환에는 내공 20이 필요합니다. (직접 '도망' 또는 약 복용 필요)", "line-combat");
      state.mp -= 20;
      const qg = getQinggongInfo(state);
      const chance = Math.min(0.95, 0.75 + (qg ? qg.recall : 0));
      if (Math.random() < chance) {
        clearTowerAutoClimbTimer();
        stopTowerSpawner();
        stopCombat();
        state.roomId = "ly_inn";
        if (qg) gainMastery(qg.sk.id, 5);
        playSfx("heal");
        log(`🌀 [비상 귀환 성공!${qg ? ` · ${qg.sk.name}` : ""}] 허공을 가르는 귀환진과 함께 낙양 객잔으로 복귀했습니다!`, "line-gold");
        describeRoom(false);
      } else {
        log("✖ 적의 살기에 방해받아 비상 귀환이 실패했습니다! 직접 대응하세요.", "line-combat");
      }
      return;
    }
    clearBreakthrough("⚠️ 귀환을 위해 주화입마 직전 운기를 멈추었습니다! (수련치·은량 손실 없음)");
    clearMeditate("⚠️ 귀환을 위해 운기조식을 멈추었습니다.");
    stopRest();
    clearTowerAutoClimbTimer();
    stopTowerSpawner();
    clearAggroGrace();
    state.roomId = "ly_inn";
    playSfx("heal");
    log("🌀 [귀환] 푸른 빛과 함께 낙양 객잔으로 돌아왔습니다.", "line-gold");
    describeRoom(false);
  }

  // ---------- 무공 시전 (v8.3: 고증형 명중/막힘 + 광역 전원 1줄 개별 로그) ----------
  function castSkill(argText, isAuto = false) {
    tickRespawns();
    const parts = argText.trim().split(/\s+/).filter(Boolean);
    const sk = findSkill(parts[0] || "");
    if (!sk) return log("무공을 찾지 못했습니다. '무공' 명령으로 보유 무공을 확인하세요.", "line-muted");

    const st = state.skills[sk.id];
    if (!st || !st.unlocked) return log(`[${sk.name}]은(는) 아직 익히지 못했습니다. 비급을 얻어 '연독'하세요.`, "line-muted");
    if (sk.type === "qinggong") { toggleQinggongSkill(sk.id); return; }

    if (sk.type === "heal" && state.fsm === "COMBAT") {
      return log("✖ 교전 중에는 기맥이 흐트러져 운기조식을 펼칠 수 없습니다! 약을 먹거나 '도망'/'귀환'하세요.", "line-combat");
    }
    if (sk.type === "heal" && state.fsm === "GRACE") {
      return log("✖ 선공 적들이 주시 중이라 가부좌를 틀 수 없습니다! 안전지역으로 이동하거나 적을 정리하세요.", "line-combat");
    }
    if (state.fsm === "MEDITATE") {
      return log("운기조식 중에는 다른 무공을 펼칠 수 없습니다. ('일어나' 또는 '중단'으로 취소)", "line-muted");
    }
    if (state.fsm === "BREAKTHROUGH") {
      return log("운기 돌파 중에는 무공을 펼칠 수 없습니다! (취소: '중단' 또는 '일어나')", "line-muted");
    }
    if (state.fsm === "REST") {
      return log("앉아 쉬는 중에는 무공을 펼칠 수 없습니다. 먼저 '일어나'를 입력하세요.", "line-muted");
    }

    const forceAll = parts.includes("전체") || parts.includes("광역");
    const slotArg = Number(parts.find((p) => /^\d+$/.test(p)));
    const forms = unlockedForms(sk, st.star);
    const form = forms[st.formCursor % forms.length] || forms[0];

    const now = Date.now(), rem = (cooldowns[sk.id] || 0) - now;
    if (rem > 0) { if (!isAuto) log(`${sk.name} 조식 중입니다. (${(rem / 1000).toFixed(1)}초)`, "line-muted"); return; }
    const realmMult = REALMS[state.realmId]?.statMult || 1;
    const rawMp = form.mp ?? sk.mpCost;
    const mpCost = rawMp > 0 ? Math.min(Math.round(calcStats(state).maxMp * 0.10), Math.round(rawMp * Math.max(1, realmMult * 0.55))) : 0;
    if (state.mp < mpCost) { if (!isAuto) log(`내공이 부족합니다. (소모 ${fmtNum(mpCost)})`, "line-muted"); return; }
    st.formCursor = (st.formCursor + 1) % forms.length;

    const sect = SECTS[state.sect] || SECTS.none;
    const pStats = calcStats(state);
    state.mp -= mpCost;
    cooldowns[sk.id] = now + sk.cooldownMs;

    if (sk.type === "qinggong") {
      toggleQinggongSkill(sk.id);
      return;
    }

    if (sk.type === "heal") {
      cooldowns[sk.id] = now + Math.max(sk.cooldownMs, 4000);
      startMeditate(sk, form, isAuto);
      return;
    }

    if (sk.type === "buff") {
      const trMult = TRANSCEND_CONFIG.mults[st.transcend || 0] || 1.0;
      const healHp = Math.round((form.hp || 50) * Math.max(1, (pStats.mult || 1) * 0.4) * trMult);
      guardUntil = Math.max(guardUntil, now + (form.guardMs || 5500));
      state.hp = Math.min(pStats.maxHp, state.hp + healHp);
      let taintTxt = "";
      if (form.cleanseTaint) {
        const cl = Math.round(form.cleanseTaint * (1 + (pStats.cleanseBonus || 0)));
        const beforeT = state.taint || 0;
        state.taint = Math.max(0, beforeT - cl);
        if (beforeT > 0) taintTxt = ` · 탁기 -${beforeT - state.taint}`;
      }
      if (sk.id === "potala_mantra" && st.star >= 11) addJucheonGauge(15);
      gainMastery(sk.id, 5);
      playSfx("guard");
      log(`🛡️ ${sk.name} [${form.name}] ${form.text} (호신강기 + 기혈 +${fmtShort(healHp)}${taintTxt})`, "line-heal");
      return;
    }

    const roomId = state.roomId;
    const alive = (roomEnemies[roomId] || []).filter((e) => e.hp > 0);
    if (!alive.length) {
      gainMastery(sk.id, 2);
      playSfx(sk.sound);
      return log(`허공에 ${sk.name} [${form.name}]을(를) 펼쳤습니다. ${pick(SOUND_POOL[sk.sound])}`, "line-muted");
    }

    if (!isAuto) startCombat(1000);

    const rawAoe = form.aoe ?? sk.baseAoe ?? 1;
    const scaledAoe = rawAoe >= 20 ? 30 : rawAoe;
    const aoeLimit = forceAll ? Math.max(scaledAoe, 5) : scaledAoe;
    let targets = [];
    if (aoeLimit >= alive.length) {
      targets = alive;
    } else {
      const main = alive.find((e) => e.slot === slotArg) || alive[0];
      const extras = alive.filter((e) => e.slot !== main.slot).slice(0, Math.max(0, aoeLimit - 1));
      targets = [main, ...extras];
    }

    const alignMult = (sk.align === sect.side || sk.align === "both") ? 1.2 : 1.0;
    const tierMult = st.star >= 10 ? 1.15 : st.star >= 6 ? 1.05 : 1.0;
    const aoePenalty = targets.length > 1 ? 0.85 : 1.0;
    const autoTag = isAuto ? "[자동무공] " : "";

    gainMastery(sk.id, 5);
    if (st.star >= 10 || targets.length >= 4) {
      playSfx("crit"); triggerEffect("flash-gold");
    } else {
      playSfx(sk.sound);     }

    // v8.5: 1~20체 전원 생동감 있는 무협 진행 문장 출력 + 하단 합계/전리품 요약
    const isMulti = targets.length > 1;
    const isSummaryMode = targets.length >= 11;
    if (isMulti) {
      log(`✦ ${autoTag}[광역 ${targets.length}체] ${sk.name} [${form.name}] ${form.text} ${pick(SOUND_POOL[sk.sound])}!!`, "line-gold");
    }

    let hitCount = 0, deflectCount = 0, killCount = 0;
    let totalDmg = 0, sumExp = 0, sumSilver = 0, totalDrain = 0;
    const allLoot = [];
    const verbKey = sk.type === "drain" ? "drain" : (VERB_POOL[sk.sound] ? sk.sound : "palm");

    targets.forEach((e) => {
      const m = MONSTERS[e.mId];
      const part = pick(PARTS);
      const missChance = calcSkillMissChance(state.realmId, mobRealmTier(m), st.star);
      const duelStyle = isHighLevelDuel(state.realmId, mobRealmTier(m), m);

      if (Math.random() < missChance) {
        deflectCount += 1;
        if (duelStyle) {
          log(`${isSummaryMode ? "  · " : ""}${e.slot}.${m.name}${josa(m.name, ["이", "가"])} 날아온 ${sk.name} 일격을 ${pick(DEFLECT_PHRASES)}! [막힘]`, isSummaryMode ? "line-aoe-item line-aoe-deflect" : "line-miss");
        } else {
          log(`${isSummaryMode ? "  · " : ""}${e.slot}.${m.name}의 ${part}${josa(part, ["을", "를"])} 겨눴으나 ${pick(SOUND_POOL.miss)} 반 발짝 물러서며 피했습니다!`, isSummaryMode ? "line-aoe-item line-aoe-deflect" : "line-miss");
        }
        return;
      }

      // 미세 변동(±7%)을 주어 전원 똑같은 데미지가 반복되는 단조로움 해소
      const variance = 0.93 + Math.random() * 0.14;
      const skillScale = (sk.baseScale || 1.2) + (st.star - 1) * (sk.starStep || 0.1);
      const naegiBonus = (state.naegi || 0) * (sk.naegiScale || 0.5) * (pStats.mult || 1);
      const wInst = getGearByUid(state, state.equip.weapon);
      const bInst = getGearByUid(state, state.equip.bracer);
      const hasSwordWep = !!(wInst && /검|도/.test(wInst.name));
      const hasFistSetup = !wInst || !!(bInst && /아대|호완|완갑/.test(bInst.name));
      const catBonus = (sk.category === "sword" && hasSwordWep) ? 1.20 : (sk.category === "fist" && hasFistSetup) ? 1.20 : 1.0;
      const hasWeakClue = !!(m.weakClue && state.storyFlags?.[m.weakClue]);
      let comboMult = 1.0;
      const isBuild = sk.comboRole === "build";
      const isDetonate = sk.comboRole === "detonate";
      if (isBuild) {
        const capStack = (state.skills.dragon_palm?.unlocked && state.skills.dragon_palm.star >= 11) ? 4 : 3;
        combatDebuff.internalDmg = Math.min(capStack, (combatDebuff.internalDmg || 0) + 1);
        addJucheonGauge(Math.round(10 * (1 + pStats.jucheonMult)));
        if (combatDebuff.internalDmg >= 4 && state.skills.dragon_palm?.unlocked && state.skills.dragon_palm.star >= 12) {
          comboMult *= 1.45;
          combatDebuff.internalDmg = 0;
          log("  ✦ [강룡십팔장 12성] 4중첩 용장 파열!", "line-gold");
        }
      } else if (isDetonate) {
        const stacks = combatDebuff.internalDmg || 0;
        const vuln = combatDebuff.vulnerableTurns > 0;
        if (stacks > 0 || vuln) {
          comboMult *= (1 + stacks * 0.25) * (vuln ? 1.50 : 1.0) * (1 + (pStats.detonatePct || 0));
          state.evolveTasks.comboHit = (state.evolveTasks.comboHit || 0) + 1;
          const keepOne = (sk.id === "nakhwa_yusu" && st.star >= 11) || (sk.id === "samjae_sword" && st.star >= 12);
          combatDebuff.internalDmg = keepOne ? 1 : 0;
        }
        addJucheonGauge(Math.round(15 * (1 + pStats.jucheonMult)));
      }
      if (hasWeakClue) comboMult *= 1.25;
      if (playerBuff.daejucheonTurns > 0) comboMult *= 1.40;
      else if (playerBuff.sojucheonReady) { comboMult *= 1.50; playerBuff.sojucheonReady = false; }
      if (state.hp <= pStats.maxHp * 0.30 && pStats.lowHpDmg > 0) comboMult *= (1 + pStats.lowHpDmg);
      if (m.isBoss) state.evolveTasks.bossHit = (state.evolveTasks.bossHit || 0) + 1;
      const defDropMult = 1 + (combatDebuff.defDrop || 0);
      const isDefIgnore12 = (sk.id === "cheonma_sword" && st.star >= 12) || (sk.id === "nakhwa_yusu" && st.star >= 12) || (state.skills.blood_demon_art?.unlocked && state.skills.blood_demon_art.star >= 12 && (state.taint || 0) >= 50);
      const trTier = st.transcend || 0;
      const trMult = (TRANSCEND_CONFIG.mults[trTier] || 1.0) * (1 + (trTier > 0 ? (pStats.transcendDmg || 0) : 0));
      const bh11 = (sk.id === "binghyeol_blade" && st.star >= 11 && (combatDebuff.internalDmg || 0) > 0) ? 1.20 : 1.0;
      const skillCritMult = (pStats.critDmg > 0 && Math.random() < 0.18) ? (1 + pStats.critDmg) : 1.0;
      const dmg = Math.max(1, Math.round((form.power * (pStats.mult || 1) + pStats.atk * skillScale + naegiBonus) * sect.atkMult * alignMult * tierMult * catBonus * aoePenalty * getRealmDmgBoost(state.realmId) * comboMult * defDropMult * trMult * bh11 * skillCritMult * (pStats.outDmgMult || 1.0) * (isDefIgnore12 ? 1.28 : 1.0) * variance));
      hitCount += 1;
      totalDmg += dmg;
      // 보스 보호막 우선 차감
      let remDmg = dmg;
      if ((e.shield || 0) > 0) {
        const absorb = Math.min(e.shield, remDmg);
        e.shield -= absorb;
        remDmg -= absorb;
        if (e.shield === 0 && sk.id === "dalma_sword" && st.star >= 12) {
          combatDebuff.stunTurns = Math.max(combatDebuff.stunTurns, 1);
          log("  ✦ [달마삼검 12성] 보호막 파열 → 경직 1턴!", "line-gold");
        }
      }
      e.hp = Math.max(0, e.hp - remDmg);
      // 천겁 마존 2페이즈 천겁 반사 (탁기 60+ · 정지 상태 아닐 때)
      if (e.mId === "boss" && e.phase2 && !e.reflectStopTurns && (state.taint || 0) >= 60) {
        const all6 = hasAllSixClues();
        const refDmg = Math.max(1, Math.round(dmg * 0.04 * (all6 ? 0.30 : 1.0) * (1 - pStats.reflectResist)));
        state.hp = Math.max(1, state.hp - refDmg);
      }
      if (sk.type === "drain") {
        totalDrain += Math.round(dmg * Math.min(0.85, (form.drainRate || 0.35) + (pStats.drainBonus || 0)));
      }

      const inten = describeIntensity(dmg, eMaxHp(e, m));
      const sfx = pick(SOUND_POOL[sk.sound] || SOUND_POOL.palm);
      const verb = pick(VERB_POOL[verbKey]);
      // "1.심연 잔영을 매우 아프게 음음음 때렸습니다!" / "2.검총 수호령의 옆구리를 죽을 만큼 쉬이이익 베어 갈랐습니다!"
      const phraseTarget = Math.random() < 0.55
        ? `${e.slot}.${m.name}${josa(m.name, ["을", "를"])}`
        : `${e.slot}.${m.name}의 ${part}${josa(part, ["을", "를"])}`;

      if (isSummaryMode) {
        if (e.hp === 0) {
          const res = processMobDeath(e, m, true);
          killCount += 1; sumExp += res.exp; sumSilver += res.silver;
          if (res.looted.length) allLoot.push(...res.looted);
          const lootTag = res.looted.length ? ` · ${res.looted.join(", ")}` : "";
          log(`  · ${phraseTarget} ${inten.label} ${sfx} ${verb}! (-${fmtNum(dmg)} · [격파${lootTag}])`, "line-aoe-item line-aoe-kill");
        } else {
          log(`  · ${phraseTarget} ${inten.label} ${sfx} ${verb}! (-${fmtNum(dmg)} · 기혈 ${fmtShort(e.hp)}/${fmtShort(eMaxHp(e, m))})`, `line-aoe-item ${inten.cls}`);
        }
      } else {
        log(`${autoTag}${phraseTarget} ${inten.label} ${sfx} ${verb}! (-${fmtNum(dmg)})`, inten.cls);
        if (e.hp === 0) {
          const res = processMobDeath(e, m, false);
          killCount += 1; sumExp += res.exp; sumSilver += res.silver;
        }
      }
    });

    if (isSummaryMode) {
      const avgDmg = hitCount ? Math.round(totalDmg / hitCount) : 0;
      const detailParts = [];
      if (hitCount) detailParts.push(`평균 -${fmtNum(avgDmg)}`);
      if (killCount) detailParts.push(`총 경험치 +${fmtNum(sumExp)}`, `은량 +${fmtNum(sumSilver)}냥`);
      const detailTxt = detailParts.length ? ` (${detailParts.join(", ")})` : "";
      log(`  ▶ ${targets.length}체 결과: 명중 ${hitCount} · 막힘/흘림 ${deflectCount} · 격파 ${killCount}${detailTxt}`, "line-heavy");

      if (allLoot.length) {
        const counts = {};
        allLoot.forEach((it) => { counts[it] = (counts[it] || 0) + 1; });
        const summary = Object.entries(counts).map(([k, v]) => (v > 1 ? `${k} ×${v}` : k)).join(", ");
        log(`  ★ 총 전리품(${allLoot.length}건): ${summary}`, "line-loot");
      }
    }

    if (totalDrain > 0) {
      const hpAdd = Math.min(pStats.maxHp - state.hp, Math.round(totalDrain * 0.6));
      const mpAdd = Math.min(pStats.maxMp - state.mp, Math.round(totalDrain * 0.4));
      state.hp += hpAdd; state.mp += mpAdd;
      if (sk.id === "hyeolhae_art" && st.star >= 12 && targets.length >= 4) addJucheonGauge(8);
      log(`  ✦ [${sk.name} 흡수] 기혈 +${fmtShort(hpAdd)}, 내공 +${fmtShort(mpAdd)} 흡수!`, "line-heal");
      tryResumeQinggong();
    }

    finishCombatIfCleared(roomId);
  }

  function useItem(name) {
    const it = ITEMS[name];
    if (!it) return log(`'${name}'은(는) 알 수 없는 물품입니다.`, "line-muted");
    if ((state.inventory[name] || 0) <= 0) return log(`${name}${josa(name, ["이", "가"])} 소지품에 없습니다.`, "line-muted");
    const pStats = calcStats(state);
    if (it.type === "medicine") {
      const mult = (SECTS[state.sect] || SECTS.none).healMult;
      removeItem(name, 1);
      const hpBase = Math.max(it.hp || 0, Math.round(pStats.maxHp * (it.hpPct || 0)));
      const mpBase = Math.max(it.mp || 0, Math.round(pStats.maxMp * (it.mpPct || 0)));
      const hpG = Math.round(hpBase * mult), mpG = Math.round(mpBase * mult);
      state.hp = Math.min(pStats.maxHp, state.hp + hpG);
      state.mp = Math.min(pStats.maxMp, state.mp + mpG);
      let taintNote = "";
      if (it.cleanseTaint) {
        const cl = Math.round(it.cleanseTaint * (1 + (pStats.cleanseBonus || 0)));
        const beforeT = state.taint || 0;
        state.taint = Math.max(0, beforeT - cl);
        if (beforeT > 0) taintNote = `, 탁기 -${beforeT - state.taint}`;
      }
      playSfx("heal");
      log(`${name} 복용! 음음음— 기혈 +${fmtShort(hpG)}, 내공 +${fmtShort(mpG)}${taintNote}`, "line-heal");
      tryResumeQinggong();
    } else if (it.type === "elixir") {
      removeItem(name, 1);
      state.permHp += it.permHp || 0; state.permMp += it.permMp || 0;
      if (it.atkPerm) state.permAtk = (state.permAtk || 0) + it.atkPerm;
      state.naegi = (state.naegi || 0) + (it.naegi || 10);
      const ns = calcStats(state);
      state.hp = Math.min(ns.maxHp, state.hp + Math.round((it.permHp || 0) * ns.mult));
      state.mp = Math.min(ns.maxMp, state.mp + Math.round((it.permMp || 0) * ns.mult));
      playSfx("heal");
      log(`★ ${name} 복용! 최대기혈·내공${it.atkPerm ? `·영구공격(+${fmtNum(it.atkPerm)})` : ""} 및 영구 내기 +${it.naegi || 10} 상승!`, "line-gold");
    } else if (it.type === "scroll") {
      readScroll(name);
    } else {
      log(`${name}은(는) 먹을 수 없습니다. 장비라면 '입어 ${name}'을 입력하세요.`, "line-muted");
    }
  }

  function readScroll(name) {
    const it = ITEMS[name];
    if (!it || it.type !== "scroll") return log(`${name}은(는) 무공서(비급)가 아닙니다.`, "line-muted");
    if ((state.inventory[name] || 0) <= 0) return log(`${name}${josa(name, ["이", "가"])} 소지품에 없습니다.`, "line-muted");
    if (state.fsm === "BREAKTHROUGH") return log("✖ 운기 돌파 중에는 비급을 연독할 수 없습니다.", "line-combat");
    if (state.fsm === "MEDITATE") return log("✖ 운기조식 중에는 비급을 연독할 수 없습니다. ('일어나'로 중단)", "line-combat");
    if (state.fsm === "COMBAT") return log("✖ 교전 중에는 비급을 연독할 수 없습니다.", "line-combat");

    const sk = SKILLS[it.skillId], st = state.skills[it.skillId];
    if (st.unlocked && st.star >= MAX_SKILL_STAR) {
      const sh = it.shardValue || GRADE_SHARD_VALUE[it.grade] || 1;
      removeItem(name, 1);
      state.inventory["무학심득"] = (state.inventory["무학심득"] || 0) + sh;
      return log(`♻ [${sk.name}]은(는) 이미 12성 대성! [${name}] → 무학심득 +${sh} 환원`, "line-gold");
    }
    removeItem(name, 1);
    playSfx("heal");
    if (!st.unlocked) {
      st.unlocked = true; st.star = 1; st.mastery = 0; st.scrolls10Plus = 0;
      log(`✦ [${name}]을(를) 연독하여 새 무공 [${sk.name}]을(를) 깨우쳤습니다!`, "line-gold");
    } else if (st.star >= 10) {
      st.scrolls10Plus = (st.scrolls10Plus || 0) + 1;
      log(`✦ [${name}] 축적! [${sk.name} ${st.star}→${st.star + 1}성 승급 비급 ${st.scrolls10Plus}권]`, "line-gold");
    } else {
      log(`✦ [${name}]을(를) 연독하여 [${sk.name}]의 깨달음을 얻었습니다!`, "line-gold");
      gainMastery(it.skillId, it.masteryGain || 120, true);
    }
  }

  function scoreGear(inst, st = state) {
    if (!inst || !ITEMS[inst.name] || ITEMS[inst.name].type !== "equip") return -1;
    const it = ITEMS[inst.name];
    const gs = calcGearStats(inst);
    const reqR = Math.max(0, Math.min(REALMS.length - 1, it.reqRealm || 0));
    const myR = Math.max(0, Math.min(REALMS.length - 1, st?.realmId || 0));
    const rItem = REALMS[reqR] || REALMS[0];
    const rSelf = REALMS[myR] || REALMS[0];
    const ra = (rItem.atkBonus || 8) * 0.85 + (rSelf.atkBonus || 8) * 0.03;
    const rh = (rItem.maxHp || 110) * 0.85 + (rSelf.maxHp || 110) * 0.03;
    const rd = (rItem.defBonus || 3) * 0.85 + (rSelf.defBonus || 3) * 0.03;
    const rawCombat = gs.atk * 12 + gs.def * 8 + gs.maxHp * 0.9 + gs.maxMp * 0.35;
    const normUtility = (
      gs.breakPower * (ra * 0.02 + 2) +
      gs.detonatePct * (ra * 1.4 + 40) +
      gs.dodge * (rh * 0.35 + 60) +
      gs.taintResist * (rh * 0.18 + 30) +
      gs.jucheonMult * (ra * 0.9 + 30) +
      gs.counterBonus * (rh * 0.25 + 45) +
      gs.expBonus * (ra * 0.6 + 25) +
      gs.dropBonus * (ra * 0.55 + 22) +
      gs.waveHaste * (ra * 0.65 + 25) +
      gs.sealResist * (rd * 0.9 + 20) +
      gs.lowHpDmg * (ra * 0.65 + 25) +
      gs.cleanseBonus * (rh * 0.12 + 18) +
      gs.reflectResist * (rh * 0.16 + 24) +
      gs.undeadDmg * (ra * 0.6 + 22) +
      (gs.critDmg || 0) * (ra * 1.1 + 35) +
      (gs.drainBonus || 0) * (rh * 0.22 + 30) +
      (gs.transcendDmg || 0) * (ra * 1.6 + 50)
    );
    return rawCombat + normUtility + (gs.atk + gs.def) * 0.001;
  }

  function equipBestAll() {
    const bag = state.gearBag || [];
    if (!bag.length) return log("가방에 장착할 수 있는 장비가 없습니다.", "line-muted");
    const before = calcStats(state);
    const changes = [];
    for (const slot of SLOT_ORDER) {
      const curUid = state.equip[slot] || null;
      const curInst = getGearByUid(state, curUid);
      let bestInst = (curInst && canEquipGear(curInst, state).ok) ? curInst : null;
      let bestScore = bestInst ? scoreGear(bestInst, state) : -1;

      for (const inst of bag) {
        if (getItemSlot(inst.name) !== slot) continue;
        if (!canEquipGear(inst, state).ok) continue;
        const sc = scoreGear(inst, state);
        if (sc > bestScore) {
          bestScore = sc;
          bestInst = inst;
        }
      }

      if (bestInst && bestInst.uid !== curUid) {
        state.equip[slot] = bestInst.uid;
        if (state.pinnedGearUid === bestInst.uid) state.pinnedGearUid = null;
        changes.push(`[${SLOT_NAMES[slot]}] ${getGearDisplayName(bestInst)}`);
      }
    }
    if (!changes.length) {
      return log("현재 착용 중인 8슬롯 장비가 이미 보유 장비 중 종합 전투력 최상입니다.", "line-muted");
    }
    const after = calcStats(state);
    state.hp = Math.min(after.maxHp, state.hp);
    state.mp = Math.min(after.maxMp, state.mp);
    playSfx("guard");
    triggerEffect("flash-gold");
    log(`★ [최적 일괄착용] ${changes.length}개 슬롯 교체: ${changes.join(" · ")}`, "line-gold");
    log(`  └ 공격 ${fmtShort(before.atk)}→${fmtShort(after.atk)} · 방어 ${fmtShort(before.def)}→${fmtShort(after.def)} · 기혈 ${fmtShort(before.maxHp)}→${fmtShort(after.maxHp)} · 회피 ${Math.round(before.dodge*100)}%→${Math.round(after.dodge*100)}%`, "line-loot");
    save(true);
    renderHUD();
  }

  function equipGearByUid(uid) {
    const inst = getGearByUid(state, uid);
    if (!inst) return log("가방에서 해당 장비를 찾지 못했습니다.", "line-muted");
    const chk = canEquipGear(inst, state);
    if (!chk.ok) return log(`✖ [${getGearDisplayName(inst)}]은(는) ${chk.reason}`, "line-combat");
    const slot = getItemSlot(inst.name);
    if (state.equip[slot] === uid) return log(`이미 [${SLOT_NAMES[slot]}]에 착용 중입니다.`, "line-muted");
    state.equip[slot] = uid;
    if (state.pinnedGearUid === uid) state.pinnedGearUid = null;
    playSfx("guard");
    log(`★ [${SLOT_NAMES[slot]}] ${getGearDisplayName(inst)} 착용!`, "line-gold");
  }

  function equipItem(name) {
    const it = ITEMS[name];
    if (!it || it.type !== "equip") return log(`${name}은(는) 착용할 수 있는 장비가 아닙니다.`, "line-muted");
    const inst = (state.gearBag || []).find((g) => g.name === name && !SLOT_ORDER.some((sl) => state.equip[sl] === g.uid));
    if (!inst) return log(`${name}${josa(name, ["이", "가"])} 가방에 없습니다.`, "line-muted");
    equipGearByUid(inst.uid);
  }

  function unequipItem(target) {
    const slotKey = Object.entries(SLOT_NAMES).find(([, label]) => label === target)?.[0]
      || SLOT_ORDER.find((sl) => {
        const g = getGearByUid(state, state.equip[sl]);
        return g && (g.name === target || getGearDisplayName(g) === target);
      });
    if (!slotKey || !state.equip[slotKey]) return log(`착용 중인 '${target}' 장비를 찾지 못했습니다.`, "line-muted");
    const g = getGearByUid(state, state.equip[slotKey]);
    state.equip[slotKey] = null;
    log(`[${SLOT_NAMES[slotKey]}] ${g ? getGearDisplayName(g) : ""}을(를) 해제했습니다.`, "line-muted");
  }

  function attemptFlee(dirArg) {
    if (state.fsm !== "COMBAT") return log("지금은 교전 중이 아닙니다.", "line-muted");
    const r = ROOMS[state.roomId], dirs = Object.keys(r.exits);
    const chosenDir = dirArg && r.exits[dirArg] ? dirArg : pick(dirs);
    if (!chosenDir) return log("도망칠 출구가 없습니다!", "line-combat");

    const pStats = calcStats(state);
    const qg = getQinggongInfo(state);
    const fleeChance = Math.min(0.95, 0.58 + pStats.dodge + (qg ? qg.flee : 0));
    if (Math.random() < fleeChance) {
      const nextId = r.exits[chosenDir];
      stopAutoHunt("도망 이탈로 자동사냥을 종료했습니다.");
      stopCombat();
      state.roomId = nextId;
      if (qg) gainMastery(qg.sk.id, 5);
      if (!state.visitedRooms.includes(nextId)) state.visitedRooms.push(nextId);
      log(`💨 ${qg ? `${qg.sk.name}(${qg.form.name})으로 ` : ""}[${chosenDir}]쪽으로 몸을 날려 가까스로 도망쳤습니다!`, "line-heal");
      describeRoom(false);
    } else {
      log(`✖ [${chosenDir}]쪽으로 도망치려 했으나 발이 묶였습니다!`, "line-combat");
    }
  }

  function exec(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    ensureAudio();
    log(`> ${cmd}`, "line-cmd");

    if (cmd === "/비급 개방" || cmd === "비급개방" || cmd.startsWith("/비급 개방 ")) {
      const arg = cmd.replace(/^\/?비급\s*개방\s*/, "").trim();
      if (!arg) {
        openUnlockModal();
      } else if (arg.includes("혼원") || arg.includes("3차")) {
        applyUnlockPreset("rb3_hon");
      } else if (arg.includes("선계") || arg.includes("1차") || arg.includes("윤회")) {
        applyUnlockPreset("rb1_sun");
      } else if (arg.includes("만렙")) {
        applyUnlockPreset("r11_max");
      } else if (arg.includes("절대")) {
        applyUnlockPreset("r11_abs");
      } else if (arg.includes("무극")) {
        applyUnlockPreset("r10_mugeuk");
      } else if (arg.includes("초인")) {
        applyUnlockPreset("r9_super");
      } else if (arg.includes("원만")) {
        applyUnlockPreset("r8_full");
      } else if (arg.includes("자연")) {
        applyUnlockPreset("r8_start");
      } else {
        openUnlockModal();
      }

    } else if (["북", "남", "동", "서"].includes(cmd)) {
      if (!canLeaveRoom()) return;
      const r = ROOMS[state.roomId], nextId = r.exits[cmd];
      if (!nextId) {
        return log(`${cmd}쪽으로는 길이 없습니다. (출구: ${formatExits(state.roomId)})`, "line-muted");
      }
      if ((ROOMS[nextId]?.reqRebirth || 0) > (state.rebirthCount || 0)) {
        return log(`🔒 [${ROOMS[nextId].name}]은(는) [윤회 ${ROOMS[nextId].reqRebirth}차] 이상 달성 시 열립니다!`, "line-combat");
      }
      const key = [state.roomId, nextId].sort().join("--");
      if (!state.visitedEdges.includes(key)) state.visitedEdges.push(key);
      state.roomId = nextId;
      if (!state.visitedRooms.includes(nextId)) state.visitedRooms.push(nextId);
      if (nextId === "tw_arena") {
        const curFl = state.tower?.floor || 1;
        ensureTowerMonsters(curFl);
        if (!hasValidTowerPoolForFloor(curFl)) rollRoomEnemies("tw_arena");
        startTowerSpawner();
      }
      describeRoom(true);
    } else if (cmd === "지도" || cmd === "전체지도" || cmd === "맵") {
      openFullMap();
      log("🗺️ 전체 지도를 열었습니다. 가고 싶은 방을 누르면 최단 경로로 이동합니다.", "line-muted");
    } else if (cmd.startsWith("이동 ") || cmd.startsWith("가 ")) {
      const q = cmd.replace(/^(이동|가)\s+/, "").trim();
      const res = resolveRoomQuery(q);
      if (res.roomId) {
        travelToRoom(res.roomId);
      } else if (res.candidates && res.candidates.length) {
        log(`'${q}'와 일치하는 지역이 여러 곳입니다: ${res.candidates.map((c) => c.name).join(", ")}`, "line-muted");
      } else {
        log(`'${q}' 지역을 찾지 못했습니다. '지도' 명령으로 전체 지역명을 확인하세요.`, "line-muted");
      }
    } else if (cmd === "귀환") {
      useRecall();
    } else if (cmd.startsWith("자동무공")) {
      const arg = cmd.replace(/^자동무공\s*/, "").trim();
      if (!arg || arg === "끔" || arg === "해제") {
        state.autoSkillId = "none";
        log("자동무공을 해제했습니다. (평타로 자동 공방)", "line-muted");
      } else {
        const sk = findSkill(arg);
        if (!sk || !state.skills[sk.id]?.unlocked || sk.type === "heal" || sk.type === "qinggong") {
          return log("보유 중인 공격/보조 무공 이름을 입력하세요. 예: 자동무공 매화", "line-muted");
        }
        state.autoSkillId = sk.id;
        log(`★ 자동무공을 [${sk.name}](으)로 설정했습니다! (내공 25 이상 시 자동 연계)`, "line-gold");
      }
    } else if (cmd === "신법" || cmd.startsWith("신법 ") || cmd === "경공" || cmd.startsWith("경공 ")) {
      const arg = cmd.replace(/^(신법|경공)\s*/, "").trim();
      if (!arg) {
        const qgList = Object.values(SKILLS).filter((sk) => sk.type === "qinggong");
        log("── 신법(경공) 목록 ──", "line-gold");
        qgList.forEach((sk) => {
          const st = state.skills[sk.id];
          if (!st?.unlocked) return log(`- ${sk.name} [미습득 — 비급 연독 필요]`, "line-muted");
          const f = unlockedForms(sk, st.star).slice(-1)[0] || sk.forms[0];
          const act = state.activeQinggongId === sk.id ? (qinggongSuspended ? " [내공대기]" : " [활성]") : "";
          log(`- ${sk.name} (${st.star}성)${act} → 회피 +${Math.round(f.dodge * 100)}%, 도망 +${Math.round(f.flee * 100)}%, 경계유예 +${(f.graceMs / 1000).toFixed(1)}초, 교전 내공 ${f.mp}`, "line-loot");
        });
        log("사용법: 신법 <이름> | 신법 끔", "line-muted");
      } else if (arg === "끔" || arg === "해제" || arg === "끄기") {
        toggleQinggongSkill("none");
      } else {
        const sk = findSkill(arg);
        if (!sk || sk.type !== "qinggong") return log(`'${arg}' 신법을 찾지 못했습니다. ('신법'으로 목록 확인)`, "line-muted");
        toggleQinggongSkill(sk.id);
      }
      printPrompt();
    } else if (cmd === "자동사냥" || cmd === "자동사냥 켜" || cmd === "자사") {
      startAutoHunt();
    } else if (cmd === "자동사냥 끔" || cmd === "자동사냥 해제" || cmd === "자동사냥 중지" || cmd === "자사 끔") {
      stopAutoHunt("수동으로 중지했습니다.");
    } else if (cmd.startsWith("자동물약")) {
      const arg = cmd.replace(/^자동물약\s*/, "").trim();
      if (!arg) {
        log(`[자동물약 설정] ${state.autoPotionPct ? `기혈 ${state.autoPotionPct}% 이하 시 자동 복용` : "끔"} (변경: 자동물약 40 | 자동물약 끔)`, "line-gold");
      } else if (arg === "끔" || arg === "0" || arg === "해제") {
        state.autoPotionPct = 0;
        log("자동물약을 껐습니다.", "line-muted");
      } else {
        const pct = Math.max(10, Math.min(80, Math.round(Number(arg.replace("%", "")) || 0)));
        if (!pct) return log("사용법: 자동물약 30 | 40 | 50 | 60 | 끔", "line-muted");
        state.autoPotionPct = pct;
        log(`★ 자동물약을 [기혈 ${pct}% 이하]로 설정했습니다.`, "line-gold");
      }
    } else if (cmd === "도망" || cmd.startsWith("도망 ")) {
      attemptFlee(cmd.replace(/^도망\s*/, "").trim());
    } else if (cmd === "차단" || cmd === "혈도" || cmd === "호신" || cmd === "호신강기" || cmd === "방어") {
      log("🌬️ 차단·호신은 신법(경공)으로 통합되었습니다. '신법'을 켜두면 적 필살기를 자동으로 회피하거나 피해를 반감합니다.", "line-muted");
      printPrompt();
    } else if (cmd === "쉬어" || cmd === "쉬") {
      if (state.fsm === "BREAKTHROUGH") return log("이미 경지 돌파 운기 중입니다. ('중단'으로 취소)", "line-muted");
      if (state.fsm === "MEDITATE") return log("이미 운기조식 중입니다. ('일어나'로 중단)", "line-muted");
      if (state.fsm === "COMBAT") return log("✖ 교전 중에는 앉아 쉴 수 없습니다!", "line-combat");
      if (state.fsm === "GRACE") return log("✖ 선공 적들이 주시 중이라 쉴 수 없습니다! 이동하거나 적을 정리하세요.", "line-combat");
      if (state.fsm === "REST") return log("이미 앉아 쉬고 있습니다.", "line-muted");
      state.fsm = "REST";
      log("자세를 낮추고 앉아 빠르게 휴식을 취합니다... (2.5초마다 대량 회복 / 영구 내기 상승은 '운기조식')", "line-heal");
      restTimer = setInterval(() => {
        if (state.fsm !== "REST") { stopRest(); return; }
        const st = calcStats(state);
        if (state.hp >= st.maxHp && state.mp >= st.maxMp) {
          stopRest(); log("기혈과 내공이 가득 차 일어섰습니다.", "line-heal"); renderHUD(); save(); return;
        }
        state.hp = Math.min(st.maxHp, state.hp + Math.max(20, Math.round(st.maxHp * 0.18)));
        state.mp = Math.min(st.maxMp, state.mp + Math.max(20, Math.round(st.maxMp * 0.20)));
        log(`음음음— 휴식 회복 (기혈 ${fmtShort(state.hp)}/${fmtShort(st.maxHp)}, 내공 ${fmtShort(state.mp)}/${fmtShort(st.maxMp)})`, "line-heal");
        tryResumeQinggong();
        renderHUD(); save();
      }, 2500);
    } else if (cmd === "중단" || cmd === "운기 중단" || cmd === "돌파 중단") {
      if (state.fsm === "BREAKTHROUGH") {
        clearBreakthrough("⚠️ 주화입마 직전 운기를 멈추었습니다! (수련치·은량 손실 없음)");
        if (!isOverlayBlockingAggro()) evaluateRoomAggro(state.roomId, "enter");
      } else if (state.fsm === "MEDITATE") {
        clearMeditate("운기조식을 멈추고 자리에서 일어섰습니다.");
        if (!isOverlayBlockingAggro()) evaluateRoomAggro(state.roomId, "enter");
      } else if (state.fsm === "REST") {
        stopRest(); log("휴식을 멈추고 일어섰습니다.", "line-muted");
      } else if (state.autoHunt) {
        stopAutoHunt("수동으로 중지했습니다.");
      } else {
        log("중단할 운기나 자동사냥이 없습니다.", "line-muted");
      }
      printPrompt();
    } else if (cmd === "일어나" || cmd === "일") {
      if (state.fsm === "BREAKTHROUGH") {
        clearBreakthrough("⚠️ 자리에서 일어나 주화입마 직전 운기를 멈추었습니다! (수련치·은량 손실 없음)");
        if (!isOverlayBlockingAggro()) evaluateRoomAggro(state.roomId, "enter");
        printPrompt();
      } else if (state.fsm === "MEDITATE") {
        clearMeditate("운기조식을 멈추고 자리에서 일어섰습니다.");
        if (!isOverlayBlockingAggro()) evaluateRoomAggro(state.roomId, "enter");
        printPrompt();
      } else {
        if (state.fsm !== "REST") return log("이미 서 있습니다.", "line-muted");
        stopRest(); log("자리에서 털고 일어섰습니다.", "line-muted"); printPrompt();
      }
    } else if (cmd === "봐") {
      describeRoom(state.fsm !== "COMBAT");
    } else if (cmd === "비교" || cmd.startsWith("비교 ")) {
      const slot = Number(cmd.replace(/^비교\s*/, "").trim()) || 1;
      const alive = (roomEnemies[state.roomId] || []).filter((e) => e.hp > 0);
      const target = alive.find((e) => e.slot === slot) || alive[0];
      if (!target) return log("비교할 적이 없습니다.", "line-muted");
      const m = MONSTERS[target.mId];
      const mTier = mobRealmTier(m);
      const diff = state.realmId - mTier;
      const verdict = diff >= 2 ? "손쉽게 제압 가능" : diff >= 0 ? "비등하거나 해볼 만함" : diff === -1 ? "주의가 필요한 강적" : "목숨이 위태로운 초강적";
      log(`[비교] ${target.slot}.${eName(target, m)} (권장:${REALMS[mTier]?.name || REALMS[8].name}, 기혈 ${fmtShort(target.hp)}/${fmtShort(eMaxHp(target, m))}, 필살기:${m.ultName}) → ${verdict}`, "line-gold");
    } else if (cmd === "무공") {
      const catNames = M.SKILL_CAT_NAMES || {};
      for (const catKey of ["sword", "fist", "finger", "qi", "step"]) {
        const list = Object.values(SKILLS).filter((sk) => (sk.category || "qi") === catKey);
        if (!list.length) continue;
        log(`── ${catNames[catKey] || catKey} ──`, catKey === "step" ? "line-loot" : "line-gold");
        list.forEach((sk) => {
          const st = state.skills[sk.id];
          const aoeGuide = formatSkillAoeGuide(sk);
          if (!st.unlocked) {
            const aoeHint = aoeGuide ? ` · 타격[${aoeGuide}]` : "";
            log(`- ${sk.name} [미습득 — 비급 연독 필요]${aoeHint}`, "line-muted");
            return;
          }
          const req = st.star < 10 ? getMasteryReq(st.star) : 0;
          const pct = st.star >= MAX_SKILL_STAR ? "12성대성" : st.star >= 10 ? "승급가능" : `${Math.min(99, Math.floor((st.mastery / req) * 100))}%`;
          if (sk.type === "qinggong") {
            const f = unlockedForms(sk, st.star).slice(-1)[0] || sk.forms[0];
            const act = state.activeQinggongId === sk.id ? (qinggongSuspended ? " [내공대기]" : " [활성]") : "";
            log(`- ${sk.name} (${st.star}성·${pct})${act} → 회피+${Math.round(f.dodge * 100)}%, 필살기 자동회피/반감, 도망+${Math.round(f.flee * 100)}%, 유예+${(f.graceMs / 1000).toFixed(1)}초`, "line-loot");
          } else {
            const curAoe = getCurrentSkillAoe(sk, st.star);
            const aoeTxt = aoeGuide ? ` [현재 ${curAoe}체 | ${aoeGuide}]` : "";
            const fNames = unlockedForms(sk, st.star).map((f) => f.name).join(" / ");
            const gr = sk.grade ? `[${sk.grade}] ` : "";
            log(`- ${gr}${sk.name} (${st.star}성·${pct})${aoeTxt} → ${fNames}`, "line-gold");
          }
        });
      }
      log("(무기 보너스: 검/도 착용 시 검법 +20%, 맨손·아대 시 권법·장법 +20%)", "line-muted");
      printPrompt();
    } else if (cmd.startsWith("시전 ")) {
      castSkill(cmd.replace(/^시전\s*/, ""), false); printPrompt();
    } else if (cmd === "공격" || cmd.startsWith("공격 ")) {
      const arg = cmd.replace(/^공격\s*/, "").trim();
      const skOk = state.autoSkillId && state.autoSkillId !== "none" && state.skills[state.autoSkillId]?.unlocked && SKILLS[state.autoSkillId].type !== "heal" && SKILLS[state.autoSkillId].type !== "qinggong";
      const skName = skOk ? SKILLS[state.autoSkillId].name : "삼재검법";
      castSkill(arg ? `${skName} ${arg}` : skName, false); printPrompt();
    } else if (cmd === "소지품" || cmd === "가방") {
      const entries = Object.entries(state.inventory).filter(([, v]) => v > 0);
      const gearBagFree = (state.gearBag || []).filter((g) => !SLOT_ORDER.some((sl) => state.equip[sl] === g.uid));
      if (!entries.length && !gearBagFree.length) log("소지품이 비어 있습니다.", "line-muted");
      else {
        log("── 소지품 목록 ──", "line-gold");
        gearBagFree.forEach((g) => {
          const it = ITEMS[g.name];
          const gMeta = ITEM_GRADES[g.grade] || ITEM_GRADES.common;
          const reqR = it?.reqRealm ?? 0;
          const reqTag = state.realmId < reqR ? ` [${REALMS[reqR].name.split("(")[0]} 필요]` : "";
          log(`- [${SLOT_NAMES[getItemSlot(g.name)] || "장비"}·${gMeta.label}] ${getGearDisplayName(g)}${reqTag} (${it?.desc || ""})`, g.grade === "legend" ? "line-grade-legend" : g.grade === "hero" ? "line-grade-hero" : "line-loot");
        });
        entries.forEach(([k, v]) => {
          const t = ITEMS[k]?.type;
          const badge = t === "quest" ? "[기연·귀속] " : t === "scroll" ? "[비급] " : t === "material" ? "[재료] " : "";
          const cls = t === "quest" ? "line-qitem" : t === "scroll" ? "line-loot" : "";
          const extraTag = t === "scroll" && isScrollMaxed(k) ? " [12성대성]" : "";
          log(`- ${badge}${k} × ${v}${extraTag} (${ITEMS[k]?.desc || ""})`, cls);
        });
      }
    } else if (cmd === "장비") {
      log("── 착용 장비 (8슬롯 · 명령: 일괄착용) ──", "line-gold");
      for (const slot of SLOT_ORDER) {
        const label = SLOT_NAMES[slot];
        const inst = getGearByUid(state, state.equip[slot]);
        const gMeta = inst ? (ITEM_GRADES[inst.grade] || ITEM_GRADES.common) : null;
        const desc = inst ? (ITEMS[inst.name]?.desc || "") : "";
        log(`- [${label}] ${inst ? `[${gMeta.label}] ${getGearDisplayName(inst)} (${desc})` : "없음"}`, inst ? "line-loot" : "line-muted");
      }
      printPrompt();
    } else if (cmd.startsWith("입어 ")) { equipItem(cmd.replace(/^입어\s*/, "").trim()); printPrompt(); }
    else if (cmd.startsWith("벗어 ")) { unequipItem(cmd.replace(/^벗어\s*/, "").trim()); printPrompt(); }
    else if (cmd.startsWith("연독 ")) { readScroll(cmd.replace(/^연독\s*/, "").trim()); printPrompt(); }
    else if (cmd.startsWith("먹어 ")) { useItem(cmd.replace(/^먹어\s*/, "").trim()); printPrompt(); }
    else if (cmd === "약" || cmd === "금창약") { useItem("금창약"); printPrompt(); }
    else if (cmd === "청심" || cmd === "청심단") { useItem("청심단"); printPrompt(); }
    else if (cmd === "백초" || cmd === "백초환") { useItem("백초환"); printPrompt(); }
    else if (cmd.startsWith("입금 ")) {
      if (!ROOMS[state.roomId].escort) return log("낙양 표국(객잔 남쪽)에서만 보험 입금이 가능합니다.", "line-muted");
      const amt = Math.floor(Number(cmd.replace(/^입금\s*/, "").trim()));
      const unitCost = 100 + state.realmId * 50;
      if (!amt || amt < unitCost) return log(`현재 경지 1회 기준액은 ${unitCost}냥입니다.`, "line-muted");
      if (state.silver < amt) return log("은량이 부족합니다.", "line-muted");
      const added = Math.floor(amt / unitCost), spent = added * unitCost;
      state.silver -= spent; state.insuranceSilver += spent; state.insuranceCount += added;
      log(`★ 표국보험 ${spent}냥 입금 완료! 보호 +${added}회 (총 ${state.insuranceCount}회)`, "line-gold");
      printPrompt();
    } else if (cmd === "조회") {
      const unitCost = 100 + state.realmId * 50;
      log(`[표국보험] 누적 ${state.insuranceSilver}냥 | 남은 보호 ${state.insuranceCount}회 | 1회 기준액 ${unitCost}냥`, "line-gold");
    } else if (cmd.startsWith("문파 ")) {
      const pickSide = cmd.replace(/^문파\s*/, "").trim(), r = ROOMS[state.roomId];
      if (pickSide === "정파") {
        if (r.joinSect !== "ortho") return log("화산 장문전에서만 정파 가입이 가능합니다.", "line-muted");
        state.sect = "ortho"; log("화산정파에 입문했습니다!", "line-gold");
      } else if (pickSide === "사파") {
        if (r.joinSect !== "evil") return log("무극단 제단에서만 사파 가입이 가능합니다.", "line-muted");
        state.sect = "evil"; log("무극사파에 입문했습니다!", "line-gold");
      } else log("사용법: 문파 정파 | 문파 사파", "line-muted");
      printPrompt();
    } else if (cmd === "목록") {
      if (!ROOMS[state.roomId].shop) return log("회춘당 전당포에서만 목록을 볼 수 있습니다.", "line-muted");
      SHOP_LIST.forEach((name) => { if (ITEMS[name]) log(`- ${name}: ${ITEMS[name].price}냥 | ${ITEMS[name].desc}`, "line-gold"); });
    } else if (cmd.startsWith("구매 ")) {
      if (!ROOMS[state.roomId].shop) return log("회춘당 전당포에서만 구매할 수 있습니다.", "line-muted");
      const name = cmd.replace(/^구매\s*/, "").trim();
      if (!SHOP_LIST.includes(name)) return log("판매 목록에 없는 물품입니다.", "line-muted");
      const it = ITEMS[name];
      if (state.silver < it.price) return log("은량이 부족합니다.", "line-muted");
      state.silver -= it.price; addItem(name, 1);
      log(`${name} 1개를 구매했습니다.`, "line-heal"); printPrompt();
    } else if (cmd === "중복정리" || cmd === "일괄정리" || cmd === "중복판매") {
      bulkSellDuplicates(); printPrompt();
    } else if (cmd.startsWith("판매 ")) {
      if (!ROOMS[state.roomId].shop) return log("회춘당 전당포에서만 판매할 수 있습니다.", "line-muted");
      const tokens = cmd.replace(/^판매\s*/, "").trim().split(/\s+/).filter(Boolean);
      const last = tokens[tokens.length - 1];
      let sellAll = false, reqQty = 1, name = "";
      if (tokens.length >= 2 && last === "전체") {
        sellAll = true;
        name = tokens.slice(0, -1).join(" ");
      } else if (tokens.length >= 2 && /^\d+$/.test(last)) {
        reqQty = Math.max(1, Math.floor(Number(last)));
        name = tokens.slice(0, -1).join(" ");
      } else {
        name = tokens.join(" ");
      }
      const it = ITEMS[name];
      const owned = state.inventory[name] || 0;
      if (!it || owned <= 0) return log("소지품에 해당 물품이 없습니다.", "line-muted");
      if (it.type === "quest" || it.soulbound) return log(`✖ [${name}]은(는) 기연 임무 물품이라 판매할 수 없습니다.`, "line-combat");
      const sellQty = sellAll ? owned : Math.min(owned, reqQty);
      const unitPrice = Math.max(5, Math.floor(it.price * 0.5));
      const totalGain = unitPrice * sellQty;
      removeItem(name, sellQty); state.silver += totalGain;
      log(`${name} ${sellQty}개를 판매해 은량 +${totalGain}냥을 받았습니다.`, "line-gold"); printPrompt();
    } else if (cmd === "대화" || cmd.startsWith("대화 ") || cmd === "말" || cmd.startsWith("말 ") || cmd === "인사" || cmd.startsWith("인사 ")) {
      handleTalk(cmd.replace(/^(대화|말|인사)\s*/, ""));
    } else if (cmd === "전달" || cmd.startsWith("전달 ") || cmd === "줘" || cmd.startsWith("줘 ")) {
      handleDeliver(cmd.replace(/^(전달|줘)\s*/, ""));
    } else if (cmd === "뒤져" || cmd === "탐색" || cmd === "조사") {
      handleSearch();
    } else if (cmd === "임무" || cmd === "퀘스트" || cmd === "돌파퀘") {
      printAllQuests();
    } else if (cmd === "수련") {
      if (state.fsm === "BREAKTHROUGH") return log("운기 돌파 중입니다. 잠시만 집중하세요.", "line-muted");
      if (state.fsm === "MEDITATE") return log("운기조식 중에는 수련할 수 없습니다. ('일어나'로 중단)", "line-muted");
      if (state.fsm === "COMBAT") return log("✖ 교전 중에는 수련할 수 없습니다!", "line-combat");
      if (state.fsm === "REST") return log("쉬는 중에는 수련할 수 없습니다.", "line-muted");
      const st = calcStats(state), gain = Math.max(25, Math.round(expToNextLevel(state.level) * 0.12));
      state.mp = Math.min(st.maxMp, state.mp + Math.round(st.maxMp * 0.15));
      log(`수련 경험치 +${fmtNum(gain)} 획득. 음음음—`, "line-heal");
      gainExp(gain, false); printPrompt();
    } else if (cmd === "돌파") {
      startBreakthrough();
    } else if (cmd.startsWith("선택 ")) {
      handleStoryChoice(cmd.replace(/^선택\s*/, "").trim());
    } else if (cmd === "수첩" || cmd === "단서") {
      openSidePanel("left", "notes");
      log(`📓 [강호 수첩] 단서 ${countCollectedClues()}/6 · 해금 엔딩 ${state.endings.length}/4`, "line-clue");
    } else if (cmd.startsWith("자동분해")) {
      const a = cmd.replace(/^자동분해\s*/, "").trim();
      if (a === "끔" || a === "끄기") { state.autoSalvageEquip = false; state.autoSalvage12Star = false; }
      else { state.autoSalvageEquip = true; state.autoSalvage12Star = true; }
      log(`♻ 자동분해(하급장비·12성무공서): ${state.autoSalvageEquip ? "ON" : "OFF"}`, "line-gold");
    } else if (cmd.startsWith("강화 ")) {
      const q = cmd.replace(/^강화\s*/, "").trim();
      const target = (state.gearBag || []).find((g) => g.name === q || getGearDisplayName(g).includes(q));
      if (!target) log(`가방/착용 중인 '${q}' 장비를 찾지 못했습니다.`, "line-muted");
      else refineGearByUid(target.uid);
    } else if (["일괄착용", "최적장착", "최적착용", "자동장착", "일괄장착"].includes(cmd)) {
      equipBestAll(); printPrompt();
    } else if (cmd === "탑" || cmd === "무한의탑" || cmd.startsWith("탑 ") || cmd.startsWith("무한의탑 ")) {
      const arg = cmd.replace(/^(무한의탑|탑)\s*/, "").trim();
      if (!arg) {
        if (state.roomId === "tw_arena") {
          const fl = state.tower?.floor || 1;
          const tc = getTowerFloorConfig(fl);
          log(`🏯 [무한의 탑 ${fl}층] 해금 ${state.tower.maxUnlocked}/${MAX_TOWER_FLOOR} · 진행 ${state.tower.killsOnFloor}/${tc.isEndless ? "∞" : tc.goal} · ${ENDLESS_FLOOR}층 최고 ${state.tower.best150Kills || 0}체 · 자동등반 ${state.tower.autoClimb ? "ON" : "OFF"}`, "line-gold");
        } else {
          travelToRoom("tw_entry");
        }
      } else {
        const fl = parseInt(arg.replace(/층/g, ""), 10);
        const maxA = getTowerMaxAllowedFloor();
        if (!fl || fl < 1 || fl > INF_TOWER_CAP) log(`사용법: 탑 <1~${maxA >= INF_TOWER_CAP ? "∞" : MAX_TOWER_FLOOR}> | 다음층 | 이전층 | 자동등반 [끔]`, "line-muted");
        else enterTowerFloor(fl);
      }
    } else if (cmd === "윤회" || cmd === "환생" || cmd === "영근") {
      openRebirthModal();
      const rb = getRebirthBonuses(state);
      log(`♻ [윤회 ${state.rebirthCount || 0}차] 보유 영근 ${state.rebirthPoints || 0} · 차원 ${WT_CFG.tierName(state.worldTier || 0)} (피해×${rb.atkMult.toFixed(2)} · 기혈×${rb.hpMult.toFixed(2)} · EXP×${rb.expMult.toFixed(2)})`, "line-purple");
    } else if (cmd.startsWith("차원")) {
      const arg = cmd.replace(/^차원\s*/, "").trim();
      if (!arg) log(`[현재 차원] ${WT_CFG.tierName(state.worldTier || 0)} (해금 0~${state.maxWorldTier || 0}차) — 사용법: 차원 <숫자>`, "line-purple");
      else setWorldTier(parseInt(arg, 10));
    } else if (cmd === "정진" || cmd === "만렙" || cmd === "만렙보상") {
      const ml = getMaxLvBonus(state);
      if (!ml.active) {
        log(`👑 만렙 각성 조건: Lv.${fmtNum(MAX_LEVEL)} (현재 Lv.${fmtNum(state.level)}) — 달성 시 최종 피해 ×${(MAX_LV_CFG.dmgMult || 5.0).toFixed(1)}배 · 받피 -15% · 주천 +25% · 기념 보상!`, "line-gold");
      } else {
        const needA = getApexNeedExp(ml.apexRank);
        log(`👑 [만렙 각성 · ${state.activeTitle || MAX_LV_CFG.title}] 최종 피해 ×${ml.dmgMult.toFixed(2)}배 (기본 ×5.0 × 정진 +${Math.round(ml.apexPct * 100)}%) · 받피 -15% · 주천 +25%`, "line-bt-done");
        log(`  └ 극의 정진: ${ml.apexRank}/${MAX_LV_CFG.apex.maxRank}단 · 경험치 ${fmtShort(state.apexExp || 0)}/${fmtShort(needA)} (${Math.floor(Math.min(100, ((state.apexExp || 0) / needA) * 100))}%)`, "line-gold");
      }
    } else if (cmd.startsWith("초월 ")) {
      const sk = findSkill(cmd.replace(/^초월\s*/, "").trim());
      if (!sk) log("초월할 무공 이름을 정확히 입력하세요. 예: 초월 독고구검", "line-muted");
      else transcendSkill(sk.id);
    } else if (cmd === "다음층") {
      enterTowerFloor((state.tower?.floor || 1) + 1);
    } else if (cmd === "이전층") {
      enterTowerFloor((state.tower?.floor || 1) - 1);
    } else if (cmd === "자동등반" || cmd === "자동등반 켜") {
      state.tower.autoClimb = true;
      log("🏯 무한의 탑 자동 등반: ON (목표 달성 시 다음 층 자동 이동)", "line-gold");
    } else if (cmd === "자동등반 끔" || cmd === "자동등반 끄기" || cmd === "자동등반 해제") {
      state.tower.autoClimb = false;
      clearTowerAutoClimbTimer();
      log("🏯 무한의 탑 자동 등반: OFF", "line-muted");
    } else if (cmd.startsWith("분해 ")) {
      const q = cmd.replace(/^분해\s*/, "").trim();
      const target = (state.gearBag || []).find((g) => !SLOT_ORDER.some((sl) => state.equip[sl] === g.uid) && (g.name === q || getGearDisplayName(g).includes(q)));
      if (!target) log(`미착용 '${q}' 장비를 찾지 못했습니다.`, "line-muted");
      else salvageGearByUid(target.uid, false);
    } else {
      log(`명령어: 북/남/동/서, 이동 <장소>, 귀환, 일괄착용, 탑 [1~${MAX_TOWER_FLOOR}], 다음층/이전층, 자동등반 [끔], 초월 <무공>, 정진/만렙, 윤회/차원, 비급개방, 돌파/중단, 자동사냥 [끔], 신법 <이름|끔>, 강화/분해/자동분해, 수첩, 대화/전달/뒤져/임무`, "line-muted");
    }
    save();
    renderHUD();
  }

  let guideCat = "skills", guideQ = "";
  function renderGuide() {
    const body = document.getElementById("guide-body");
    const q = guideQ.trim().toLowerCase();
    if (guideCat === "maps") {
      body.innerHTML = Object.entries(GUIDE.maps).map(([k, txt]) =>
        `<div class="g-card" style="margin-bottom:10px"><b>${k} 지도</b><div class="ansi-box">${txt}</div></div>`
      ).join("");
      return;
    }
    if (guideCat === "npcs") {
      const qList = Object.values(QUESTS).filter((x) => !q || (x.title + x.category + x.startHint + x.rewardSummary).toLowerCase().includes(q));
      const nList = Object.values(NPCS).filter((n) => !q || (n.name + n.role + n.desc + (ROOMS[n.roomId]?.name || "")).toLowerCase().includes(q));
      const qHtml = `<div class="g-card" style="margin-bottom:10px"><b>기연 시나리오 ${Object.keys(QUESTS).length}편</b></div><div class="guide-grid" style="margin-bottom:14px">` +
        qList.map((x) => {
          const done = state.flags[x.doneFlag] || state.quests[x.id] === "done";
          const stTxt = done ? '<span class="q-badge-done">[완료]</span>' : state.quests[x.id] === "active" ? '<span class="q-badge-prog">[진행중]</span>' : '<span class="q-badge-idle">[미시작]</span>';
          const hint = typeof x.stepHint === "function" ? x.stepHint(state.flags, state.inventory, state.kills) : x.startHint;
          return `<div class="g-card"><b>${stTxt} ${escapeXml(x.title)}</b><span class="line-muted">${escapeXml(x.category)} · ${escapeXml(x.recommendedRealm)}</span><div>${escapeXml(hint)}</div><div class="line-muted">보상: ${escapeXml(x.rewardSummary)}</div></div>`;
        }).join("") + `</div>`;
      const nHtml = `<div class="g-card" style="margin-bottom:10px"><b>강호 주요 인물 (NPC)</b></div><div class="guide-grid">` +
        nList.map((n) => `<div class="g-card"><b>${escapeXml(n.name)}</b><span class="line-muted">${escapeXml(n.role)} · 위치: ${escapeXml(ROOMS[n.roomId]?.name || n.roomId)}</span><div>${escapeXml(n.desc)}</div><button onclick="window._murimGo('${n.roomId}')">바로 이동</button></div>`).join("") + `</div>`;
      body.innerHTML = qHtml + nHtml;
      return;
    }
    const list = GUIDE[guideCat].filter((x) => !q || (x.name + x.desc + (x.meta || "") + (x.usage || "")).toLowerCase().includes(q));
    body.innerHTML = `<div class="guide-grid">` + list.map((x) => {
      const skObj = guideCat === "skills" ? Object.values(SKILLS).find((s) => s.name === x.name) : null;
      const aoeGuide = skObj ? formatSkillAoeGuide(skObj) : "";
      const extraMeta = skObj
        ? (skObj.type === "qinggong"
            ? `<div class="line-loot" style="font-size:11.5px;">🌬️ 활성 시 적 필살기 자동 회피 / 충격 50% 감소</div>`
            : aoeGuide
              ? `<div class="line-loot" style="font-size:11.5px;">🎯 성급별 공격 대상: ${escapeXml(aoeGuide)}</div>`
              : "")
        : "";
      return `
      <div class="g-card">
        <b>${x.name}</b>
        <span class="line-muted">${x.side ? `${x.side} · ${x.grade}` : (x.usage || x.meta || "")}</span>
        <div>${x.desc}</div>
        ${extraMeta}
        ${guideCat === "skills" ? `<button onclick="window._murimCast('${x.name}')">${skObj?.type === "qinggong" ? "신법 전환" : "시전 시도"}</button>` : ""}
      </div>`;
    }).join("") + `</div>`;
  }
  window._murimCast = (name) => { setTab("game"); exec(`시전 ${name}`); };
  window._murimGo = (roomId) => { setTab("game"); travelToRoom(roomId); save(); renderHUD(); };

  function setTab(tab) {
    if (tab === "guide") {
      clearBreakthrough("⚠️ 안내서를 열어 주화입마 직전 운기를 멈추었습니다! (수련치·은량 손실 없음)");
      clearMeditate("⚠️ 안내서를 열어 운기조식을 멈추었습니다.");
      stopAutoHunt("안내서 열람으로 자동사냥을 잠시 중단했습니다.");
      clearAggroGrace();
      if (state.fsm === "COMBAT") {
        clearCombatQueue();
        log("(안내서 열람 중 실시간 공방이 일시 정지되었습니다. 강호 탭에서 '공격'으로 재개하세요.)", "line-muted");
      }
    }
    document.getElementById("tab-game").classList.toggle("on", tab === "game");
    document.getElementById("tab-guide").classList.toggle("on", tab === "guide");
    document.getElementById("view-game").classList.toggle("on", tab === "game");
    document.getElementById("view-guide").classList.toggle("on", tab === "guide");
    if (tab === "guide") renderGuide();
    else if (state.fsm === "IDLE" && !isOverlayBlockingAggro()) {
      evaluateRoomAggro(state.roomId, "enter");
      renderHUD();
    }
  }

  // ---------- 이벤트 바인딩 ----------
  document.getElementById("tab-game").onclick = () => setTab("game");
  document.getElementById("tab-guide").onclick = () => setTab("guide");
  document.querySelectorAll("[data-gcat]").forEach((b) => b.addEventListener("click", () => {
    guideCat = b.dataset.gcat;
    document.querySelectorAll("[data-gcat]").forEach((x) => x.classList.toggle("on", x === b));
    renderGuide();
  }));
  document.getElementById("guide-q").addEventListener("input", (e) => { guideQ = e.target.value; renderGuide(); });
  document.getElementById("cmd-form").addEventListener("submit", (e) => { e.preventDefault(); const inp = document.getElementById("cmd-input"); exec(inp.value); inp.value = ""; });
  document.querySelectorAll(".quick-bar button[data-cmd]").forEach((b) => b.addEventListener("click", () => exec(b.dataset.cmd)));
  document.getElementById("btn-skills").onclick = () => { openSidePanel("left", "skills"); exec("무공"); };
  document.getElementById("btn-equip").onclick = () => { openSidePanel("left", "equip"); exec("장비"); };
  document.getElementById("btn-bag").onclick = () => { openSidePanel("left", "bag"); exec("소지품"); };
  document.getElementById("btn-quest").onclick = () => { openSidePanel("left", "quests"); exec("임무"); };
  const btnNotes = document.getElementById("btn-notes"); if (btnNotes) btnNotes.onclick = () => { openSidePanel("left", "notes"); };
  const btnRb = document.getElementById("btn-rebirth"); if (btnRb) btnRb.onclick = openRebirthModal;
  const btnRbClose = document.getElementById("btn-rb-close"); if (btnRbClose) btnRbClose.onclick = closeRebirthModal;
  const btnRbExec = document.getElementById("btn-rb-exec"); if (btnRbExec) btnRbExec.onclick = executeRebirth;
  const rbModalEl = document.getElementById("rebirth-modal"); if (rbModalEl) rbModalEl.addEventListener("click", (e) => { if (e.target.id === "rebirth-modal") closeRebirthModal(); });
  const wtSel = document.getElementById("world-tier-select"); if (wtSel) wtSel.addEventListener("change", (e) => { ensureAudio(); setWorldTier(Number(e.target.value) || 0); e.target.blur(); });

  
  // ---------- v8.5 와이드 3열 패널 컨트롤 ----------
  document.querySelectorAll("[data-ltab]").forEach((b) =>
    b.addEventListener("click", () => setLeftTab(b.dataset.ltab))
  );
  const btnSLocal = document.getElementById("btn-smap-local");
  const btnSFull = document.getElementById("btn-smap-full");
  if (btnSLocal) btnSLocal.onclick = () => { sideMapMode = "local"; renderSideMap(); };
  if (btnSFull) btnSFull.onclick = () => { sideMapMode = "full"; renderSideMap(); };

  const cBtnLeft = document.getElementById("btn-open-left");
  const cBtnRight = document.getElementById("btn-open-right");
  const closeL = document.getElementById("btn-close-left");
  const closeR = document.getElementById("btn-close-right");
  if (cBtnLeft) cBtnLeft.onclick = () => openSidePanel("left");
  if (cBtnRight) cBtnRight.onclick = () => openSidePanel("right");
  if (closeL) closeL.onclick = () => document.getElementById("left-panel").classList.remove("drawer-open");
  if (closeR) closeR.onclick = () => document.getElementById("right-panel").classList.remove("drawer-open");

  document.getElementById("btn-fullmap").onclick = openFullMap;
  document.getElementById("btn-map-close").onclick = closeFullMap;
  document.getElementById("map-modal").addEventListener("click", (e) => {
    if (e.target.id === "map-modal") closeFullMap();
  });
  document.getElementById("btn-map-out").onclick = () => {
    fullMapZoomPct = Math.max(70, fullMapZoomPct - 25);
    renderFullMap();
  };
  document.getElementById("btn-map-reset").onclick = () => {
    fullMapZoomPct = 100;
    renderFullMap();
  };
  document.getElementById("btn-map-in").onclick = () => {
    fullMapZoomPct = Math.min(220, fullMapZoomPct + 25);
    renderFullMap();
  };
  const btnUnlockClose = document.getElementById("btn-unlock-close");
  if (btnUnlockClose) btnUnlockClose.onclick = closeUnlockModal;
  const unlockModalEl = document.getElementById("unlock-modal");
  if (unlockModalEl) unlockModalEl.addEventListener("click", (e) => { if (e.target.id === "unlock-modal") closeUnlockModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeFullMap(); closeUnlockModal(); closeRebirthModal(); }
  });
  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    if (h > 0) return `${h}시간 ${m}분`;
    if (m > 0) return `${m}분 ${r}초`;
    return `${r}초`;
  }

  function runOfflineCatchup(source = "boot", forcedRefAt = null, forcedNow = null) {
    if (!state) return;
    const now = forcedNow || Date.now();
    if (now - lastCatchupAt < 2000) return;
    const refAt = forcedRefAt !== null
      ? forcedRefAt
      : (source === "boot"
          ? (Number(state.lastActiveAt) || now)
          : Math.max(Number(state.lastActiveAt) || 0, bgLastTickAt));
    const elapsedMs = now - refAt;
    const wasHunting = source === "boot" ? !!state.wasAutoHunting : !!state.autoHunt;

    state.lastActiveAt = now;
    bgLastTickAt = now;

    const r = ROOMS[state.roomId];
    if (!r) return;

    if (elapsedMs < 15000) {
      if (source === "boot" && wasHunting && !r.safe && state.hp > 0) {
        state.autoHunt = true;
        if (!autoHuntTimer) autoHuntTimer = setInterval(runAutoHuntTick, 1200);
        log(`🤖 [자동사냥 이어하기] ${r.name}에서 사냥을 계속합니다.`, "line-heal");
      }
      return;
    }

    lastCatchupAt = now;
    const MAX_SEC = 12 * 3600;
    const rawSec = Math.floor(elapsedMs / 1000);
    const effSec = Math.min(MAX_SEC, rawSec);

    const st = calcStats(state);
    if (r.safe) {
      if (wasHunting || state.fsm === "REST" || state.fsm === "MEDITATE") {
        state.hp = st.maxHp; state.mp = st.maxMp;
      }
      flushSaveNow();
      return;
    }
    if (!wasHunting && state.fsm !== "COMBAT") {
      flushSaveNow();
      return;
    }

    const pool = (roomEnemies[state.roomId] || []).filter((e) => MONSTERS[e.mId]);
    if (!pool.length) return;
    const twCfg = r.isTower && getTowerFloorConfig ? getTowerFloorConfig(state.tower?.floor || 1) : null;

    let sumHp = 0, sumAtk = 0, sumExp = 0, sumSil = 0, sumTier = 0;
    for (const e of pool) {
      const m = MONSTERS[e.mId];
      sumHp += eMaxHp(e, m);
      sumAtk += eAtk(e, m);
      sumExp += eExp(e, m);
      sumSil += calcRealisticSilver(e, m, r, twCfg, true);
      sumTier += mobRealmTier(m);
    }
    const n = pool.length;
    const avgHp = sumHp / n, avgAtk = sumAtk / n, avgExp = sumExp / n, avgSil = sumSil / n, avgTier = Math.round(sumTier / n);

    const hitDmg = Math.max(1, avgAtk * 0.36 - st.def * 0.45) * (st.dmgTakenMult || 1.0);
    if (hitDmg > st.maxHp * 0.45 && !getMedicineCount()) {
      clearCombatQueue();
      resetCombatRuntime();
      stopTowerSpawner();
      clearTowerAutoClimbTimer();
      state.fsm = "IDLE";
      state.wasAutoHunting = false;
      state.autoHunt = false;
      if (autoHuntTimer) { clearInterval(autoHuntTimer); autoHuntTimer = null; }
      state.roomId = "ly_inn";
      state.hp = Math.max(1, Math.round(st.maxHp * 0.35));
      log(`🚨 [백그라운드 안전 귀환] ${formatDuration(effSec)} 부재 중 적 화력이 높아 낙양 객잔으로 후퇴했습니다.`, "line-warn");
      flushSaveNow();
      return;
    }

    const autoSk = (state.autoSkillId && state.autoSkillId !== "none" && state.skills[state.autoSkillId]?.unlocked)
      ? SKILLS[state.autoSkillId] : null;
    const skSt = autoSk ? state.skills[autoSk.id] : null;
    let estSingleDmg = (10 + st.atk * 0.85) * (SECTS[state.sect]?.atkMult || 1) * getRealmDmgBoost(state.realmId) * (st.outDmgMult || 1);
    let aoeCap = 1;
    if (autoSk && skSt && autoSk.type !== "heal" && autoSk.type !== "qinggong") {
      const forms = unlockedForms(autoSk, skSt.star);
      const fm = forms[forms.length - 1] || autoSk.forms[0];
      const sc = (autoSk.baseScale || 1.2) + (skSt.star - 1) * (autoSk.starStep || 0.1);
      const tr = TRANSCEND_CONFIG.mults[skSt.transcend || 0] || 1.0;
      estSingleDmg = ((fm.power || 20) * (st.mult || 1) + st.atk * sc) * (SECTS[state.sect]?.atkMult || 1) * getRealmDmgBoost(state.realmId) * tr * (st.outDmgMult || 1);
      aoeCap = Math.max(1, Math.min(n, getCurrentSkillAoe(autoSk, skSt.star) || 1));
    }

    const cycleSec = 2.2;
    const clearSec = Math.max(cycleSec, ((avgHp * n) / Math.max(10, estSingleDmg * aoeCap * 0.75)) * cycleSec);
    const respawnSec = Math.max(0.6, (twCfg ? twCfg.respawnMs : (r.respawnMs || 14000)) / 1000);
    const killsPerSec = n / Math.max(respawnSec, clearSec);
    const eff = rawSec <= 600 ? 0.90 : 0.75;
    const estKillsRaw = Math.floor(effSec * killsPerSec * eff);
    const estKills = Number.isFinite(estKillsRaw) ? Math.min(50000, Math.max(0, estKillsRaw)) : 0;
    if (estKills <= 0) return;

    const expInfo = calcExpWithPenalty(avgExp, avgTier, pool[0].mId);
    const dgMult = r.expMult || 1.0;
    const totalExpRaw = Math.round(expInfo.exp * dgMult * estKills * (1 + (st.expBonus || 0)) * (st.rbExpMult || 1.0));
    const totalExp = Number.isFinite(totalExpRaw) ? Math.max(0, totalExpRaw) : 0;
    const totalSilverRaw = Math.round(avgSil * estKills);
    const totalSilver = Number.isFinite(totalSilverRaw) ? Math.min(5e8, Math.max(0, totalSilverRaw)) : 0;
    const estStones = Math.min(120, Math.floor(estKills * 0.12));
    const prevLv = state.level;

    gainExp(totalExp, true, true);
    state.silver += totalSilver;
    if (estStones > 0) state.inventory["정련석"] = (state.inventory["정련석"] || 0) + estStones;
    if (autoSk && skSt && skSt.star < 10) gainMastery(autoSk.id, Math.min(2500, estKills * 2));

    if (r.isTower && twCfg) {
      if (twCfg.isEndless) {
        state.tower.killsOnFloor = (state.tower.killsOnFloor || 0) + estKills;
        const bk = twCfg.floor >= ENDLESS_FLOOR ? "best150Kills" : "best100Kills";
        if (state.tower.killsOnFloor > (state.tower[bk] || 0)) state.tower[bk] = state.tower.killsOnFloor;
      } else {
        state.tower.killsOnFloor = Math.min(twCfg.goal, (state.tower.killsOnFloor || 0) + estKills);
        if (state.tower.killsOnFloor >= twCfg.goal) {
          if (twCfg.floor > (state.tower.maxClearedFloor || 0)) {
            state.tower.maxClearedFloor = twCfg.floor;
            applyReward(getBalancedTowerFirstClear(twCfg.floor));
          }
          if (twCfg.floor < getTowerMaxAllowedFloor() && state.tower.maxUnlocked < twCfg.floor + 1) {
            state.tower.maxUnlocked = twCfg.floor + 1;
          }
        }
      }
    }

    log(`🌙 [백그라운드/오프라인 정산 · ${formatDuration(effSec)}${rawSec > MAX_SEC ? " (12시간 상한)" : ""} · 효율 ${Math.round(eff * 100)}%]`, "line-bt-done");
    log(`  └ 처치 약 ${fmtNum(estKills)}체 · 경험치 +${fmtShort(totalExp)}${state.level > prevLv ? ` (Lv.${fmtNum(prevLv)}→${fmtNum(state.level)})` : ""} · 은량 +${fmtNum(totalSilver)}냥${estStones ? ` · 정련석 +${estStones}` : ""}`, "line-gold");

    if (wasHunting && !r.safe && state.hp > 0) {
      state.autoHunt = true;
      if (!autoHuntTimer) autoHuntTimer = setInterval(runAutoHuntTick, 1200);
    }
    flushSaveNow();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      flushSaveNow();
    } else {
      runOfflineCatchup("resume");
      if (hudDirty) renderHUD();
      const logEl = document.getElementById("log");
      if (logEl) logEl.scrollTop = logEl.scrollHeight;
    }
  });
  window.addEventListener("pagehide", () => flushSaveNow());
  window.addEventListener("beforeunload", () => flushSaveNow());

  document.getElementById("quick-dest-select").addEventListener("change", (e) => {
    const destId = e.target.value;
    if (!destId) return;
    e.target.value = "";
    ensureAudio();
    travelToRoom(destId);
    save(); renderHUD();
  });

  
  // ---------- v8.8 신법·자동사냥·자동물약 바인딩 ----------
  document.getElementById("qinggong-select").addEventListener("change", (e) => {
    ensureAudio();
    toggleQinggongSkill(e.target.value);
    e.target.blur();
    save(); renderHUD();
  });
  document.getElementById("auto-pot-select").addEventListener("change", (e) => {
    const val = Math.max(0, Math.min(80, Math.round(Number(e.target.value) || 0)));
    state.autoPotionPct = val;
    log(`★ 자동물약 설정: ${val ? `기혈 ${val}% 이하 시 자동 복용` : "끔"}`, "line-gold");
    save(); renderHUD();
  });
  document.getElementById("btn-autohunt").onclick = () => {
    ensureAudio();
    toggleAutoHunt();
    save(); renderHUD();
  };
  document.getElementById("qbtn-autohunt").onclick = () => {
    ensureAudio();
    toggleAutoHunt();
    save(); renderHUD();
  };

  document.getElementById("auto-skill-select").addEventListener("change", (e) => {
    state.autoSkillId = e.target.value;
    const label = state.autoSkillId === "none" ? "평타만" : SKILLS[state.autoSkillId].name;
    log(`★ 자동무공 설정 변경: [${label}]`, "line-gold");
    e.target.blur();
    save(); renderHUD();
  });

  const sfxBtn = document.getElementById("btn-sfx");
  sfxBtn.onclick = () => {
    sfxEnabled = !sfxEnabled;
    sfxBtn.textContent = sfxEnabled ? "🔊음향" : "🔇음소거";
    if (sfxEnabled) playSfx("guard");
  };

  document.getElementById("btn-export").onclick = () => {
    flushSaveNow();
    const payload = { ...state, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type:"application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `murim-dream-${APP_VERSION}-save.json`; a.click();
    URL.revokeObjectURL(url);
    log("세이브 JSON을 내보냈습니다.", "line-gold");
  };
  document.getElementById("btn-import").onclick = () => document.getElementById("file-input").click();
  document.getElementById("file-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== "object" || typeof parsed.realmId !== "number") throw new Error("invalid");
      clearBreakthrough(""); clearMeditate(""); stopAutoHunt(""); stopRest(); clearTowerAutoClimbTimer(); stopTowerSpawner(); stopCombat(); qinggongSuspended = false;
      pendingSilverNotice = "";
      state = mergeSave(parsed);
      state.lastActiveAt = Date.now();
      state.wasAutoHunting = false;
      if (state.roomId === "tw_arena") { ensureTowerMonsters(state.tower.floor); rollRoomEnemies("tw_arena"); startTowerSpawner(); }
      save(true); renderHUD();
      log(`세이브 파일을 불러왔습니다. (${APP_VERSION})`, "line-gold");
      if (pendingSilverNotice) { log(pendingSilverNotice, "line-bt"); pendingSilverNotice = ""; }
      describeRoom(false);
    } catch { log("유효하지 않은 세이브 JSON 파일입니다.", "line-combat"); }
  });
  const shareBtn = document.getElementById("btn-share");
  if (shareBtn) {
    shareBtn.onclick = async () => {
      const rShort = REALMS[state.realmId].name.split("(")[0];
      const sub = getRealmSubStage(state.level, state.realmId);
      const st = calcStats(state);
      const maxTag = (st.outDmgMult || 1) > 1.01 ? ` · 배율×${st.outDmgMult.toFixed(1)}` : "";
      const rbTag = (state.rebirthCount || 0) > 0 ? ` · 윤회${state.rebirthCount}차` : "";
      const txt = `[무림의 꿈 ${APP_VERSION}] ${state.activeTitle ? `<${state.activeTitle}> ` : ""}Lv.${fmtNum(state.level)} ${rShort} ${sub}${rbTag}${maxTag} | 공격 ${fmtShort(st.atk)} · 방어 ${fmtShort(st.def)} · 단서 ${countCollectedClues()}/6 · 엔딩 ${state.endings.length}/4`;
      try {
        await navigator.clipboard.writeText(txt);
        log("📋 캐릭터 요약을 클립보드에 복사했습니다! (카카오톡 등에 붙여 넣기)", "line-gold");
      } catch {
        log(`📋 요약: ${txt}`, "line-gold");
      }
    };
  }
  document.getElementById("btn-reset").onclick = () => {
    clearBreakthrough(""); clearMeditate(""); stopAutoHunt(""); stopRest(); clearTowerAutoClimbTimer(); stopTowerSpawner(); stopCombat(); resetCombatRuntime(); qinggongSuspended = false;
    localStorage.removeItem(SAVE_KEY);
    state = defaultState(); resetAllEnemies(); cooldowns = {}; guardUntil = 0;
    document.getElementById("log").innerHTML = "";
    describeRoom(false); renderHUD();
  };

  // v9.3: 레거시 차단/호신 버튼 자동 숨김 + 중후반 몹 체력 밸런싱
  document.querySelectorAll('.quick-bar button[data-cmd="차단"], .quick-bar button[data-cmd="호신"]').forEach((b) => {
    b.style.display = "none";
  });
  applyV93MonsterBalance();
  ensureTowerMonsters(state.tower?.floor || 1);
  resetAllEnemies();
  startRespawnWatcher();
  if (state.roomId === "tw_arena") startTowerSpawner();
  log(`무림의 꿈 ${APP_VERSION} (보스 중복 차단 · 보스 강화 · 60초 리젠 · 백그라운드 유지 · 은자 리밸런싱) 입장!`, "line-gold");
  if (migratedNotice) { log(migratedNotice, "line-bt"); migratedNotice = ""; }
  if (pendingSilverNotice) { log(pendingSilverNotice, "line-bt"); pendingSilverNotice = ""; }
  if (state.level >= MAX_LEVEL && !state.maxLvRewarded) checkAndGrantMaxLvReward(false);
  runOfflineCatchup("boot");
  bootCatchupDone = true;
  initBgHeartbeat();
  describeRoom(false);
  renderHUD();
})();
