(function () {
  const M = window.MURIM;
  const {
    APP_VERSION, SAVE_KEY, LEGACY_SAVE_KEY, SECTS, REGIONS, REALMS,
    MONSTERS, REGION_SPAWN_RULES, ROOMS, QUICK_DESTS, GUIDE, SKILLS,
    ITEMS, SHOP_LIST, SLOT_NAMES, expToNextLevel
  } = M;
  const NPCS = M.NPCS || {};
  const QUESTS = M.QUESTS || {};
  const SEARCH_SPOTS = M.SEARCH_SPOTS || {};
  const ROOM_EVENTS = M.ROOM_EVENTS || {};
  const KILL_TRIGGERS = M.KILL_TRIGGERS || [];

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
    if (!sfxEnabled) return null;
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
    if (v >= 100000000) return `${(v / 100000000).toFixed(v >= 1e9 ? 1 : 2)}억`;
    if (v >= 10000) return `${(v / 10000).toFixed(v >= 1e6 ? 0 : 1)}만`;
    return v.toLocaleString("ko-KR");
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

  function defaultSkills() {
    const o = {};
    for (const [id, sk] of Object.entries(SKILLS)) {
      o[id] = { unlocked: !!sk.unlockedByDefault, star:1, mastery:0, formCursor:0 };
    }
    return o;
  }

  function defaultState() {
    return {
      version: APP_VERSION,
      roomId: "ly_inn",
      visitedRooms: ["ly_inn"],
      visitedEdges: [],
      sect: "none",
      level: 1,
      realmId: 0,
      exp: 0,
      naegi: 0,
      hp: REALMS[0].maxHp,
      mp: REALMS[0].maxMp,
      permHp: 0,
      permMp: 0,
      silver: 180,
      insuranceSilver: 0,
      insuranceCount: 0,
      autoSkillId: "samjae_sword",
      activeQinggongId: "chosangbi",
      autoHunt: false,
      autoPotionPct: 40,
      fsm: "IDLE",
      equip: { weapon:null, armor:null, helm:null, boots:null, acc:null },
      inventory: { 금창약:3, 청심단:1 },
      kills: {},
      flags: {},
      quests: {},
      searched: {},
      skills: defaultSkills()
    };
  }

  function mergeSave(raw) {
    const d = defaultState();
    const p = raw && typeof raw === "object" ? raw : {};
    const sk = defaultSkills();
    for (const id of Object.keys(SKILLS)) {
      if (p.skills?.[id]) {
        sk[id] = {
          unlocked: p.skills[id].unlocked !== undefined ? !!p.skills[id].unlocked : !!SKILLS[id].unlockedByDefault,
          star: Math.max(1, Math.min(10, Number(p.skills[id].star) || 1)),
          mastery: Math.max(0, Number(p.skills[id].mastery) || 0),
          formCursor: Math.max(0, Number(p.skills[id].formCursor) || 0)
        };
      }
    }
    const inv = {};
    const srcInv = p.inventory || p.bag || d.inventory;
    for (const [k, v] of Object.entries(srcInv)) {
      if (ITEMS[k] && Number(v) > 0) inv[k] = Math.floor(Number(v));
    }
    const equip = { weapon:null, armor:null, helm:null, boots:null, acc:null };
    if (p.equip && typeof p.equip === "object") {
      for (const slot of Object.keys(equip)) {
        const name = p.equip[slot];
        if (name && ITEMS[name] && ITEMS[name].slot === slot) equip[slot] = name;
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

    const merged = {
      ...d,
      version: APP_VERSION,
      roomId,
      level: Math.max(1, Math.floor(Number(p.level) || (REALMS[realmId]?.reqLv || 1))),
      realmId,
      exp: Math.max(0, Number(p.exp) || 0),
      naegi: Math.max(0, Math.floor(Number(p.naegi) || 0)),
      permHp: Math.max(0, Number(p.permHp) || 0),
      permMp: Math.max(0, Number(p.permMp) || 0),
      silver: Math.max(0, Number(p.silver) || 0),
      insuranceSilver: Math.max(0, Number(p.insuranceSilver) || 0),
      insuranceCount: Math.max(0, Number(p.insuranceCount) || 0),
      autoSkillId,
      activeQinggongId,
      autoHunt: false,
      autoPotionPct,
      fsm: "IDLE",
      sect: SECTS[p.sect] ? p.sect : "none",
      visitedRooms: Array.isArray(p.visitedRooms) && p.visitedRooms.length ? p.visitedRooms.filter((id) => ROOMS[id]) : [roomId],
      visitedEdges: Array.isArray(p.visitedEdges) ? p.visitedEdges.filter((k) => typeof k === "string" && k.includes("--")) : [],
      equip,
      inventory: inv,
      kills: p.kills && typeof p.kills === "object" ? p.kills : {},
      flags: p.flags && typeof p.flags === "object" ? { ...p.flags } : {},
      quests: p.quests && typeof p.quests === "object" ? { ...p.quests } : {},
      searched: p.searched && typeof p.searched === "object" ? { ...p.searched } : {},
      skills: sk
    };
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
      dodge: (form.dodge || 0) * alignMult,
      flee: form.flee || 0,
      recall: form.recall || 0,
      graceMs: form.graceMs || 0,
      mpCost: form.mp ?? sk.mpCost ?? 4
    };
  }

  function calcStats(st) {
    const realm = REALMS[st.realmId] || REALMS[0];
    const mult = realm.statMult || 1.0;
    const lvEff = Math.max(0, (st.level || 1) - 1);
    const naegi = st.naegi || 0;

    let maxHp = realm.maxHp + Math.round(lvEff * 12 * mult) + Math.round((st.permHp || 0) * mult);
    let maxMp = realm.maxMp + Math.round(lvEff * 8 * mult) + Math.round(naegi * 15 * mult) + Math.round((st.permMp || 0) * mult);
    let atk = realm.atkBonus + Math.round(lvEff * 1.1 * mult) + Math.round(naegi * 0.4 * mult);
    let def = realm.defBonus + Math.round(lvEff * 0.45 * mult);
    let dodge = 0.08;
    for (const itemName of Object.values(st.equip || {})) {
      const it = ITEMS[itemName];
      if (!it) continue;
      const eqMult = Math.max(1, (REALMS[it.reqRealm || 0]?.statMult || 1));
      atk += Math.round((it.atk || 0) * eqMult);
      def += Math.round((it.def || 0) * eqMult);
      maxHp += Math.round((it.maxHp || 0) * eqMult);
      maxMp += Math.round((it.maxMp || 0) * eqMult);
      dodge += it.dodge || 0;
    }
    const qg = getQinggongInfo(st);
    const maxDodge = qg ? 0.65 : 0.45;
    if (qg) dodge += qg.dodge;
    return { maxHp, maxMp, atk, def, dodge: Math.min(maxDodge, dodge), qgActive: !!qg, mult };
  }

  // v9.3 절정 이상 데미지 상향 & 중후반 몹 체력 밸런싱 (A안)
  function getRealmDmgBoost(realmId) {
    if (realmId >= 3) return 2.8;
    if (realmId === 2) return 2.2;
    if (realmId === 1) return 1.6;
    return 1.25;
  }

  function applyV93MonsterBalance() {
    for (const m of Object.values(MONSTERS)) {
      if (!m || m._v93Scaled) continue;
      m._v93Scaled = true;
      if (m.tier >= 4) m.hp = Math.round(m.hp * 2.0);
      else if (m.tier === 3) m.hp = Math.round(m.hp * 1.8);
      else if (m.tier === 2) m.hp = Math.round(m.hp * 1.35);
    }
  }

  // v9.0 경험치 획득 & 레벨업 처리
  function gainExp(amt, silent = false) {
    const add = Math.max(0, Math.round(amt));
    if (!add) return 0;
    state.exp += add;
    const startLv = state.level;
    let gainedLv = 0;
    while (gainedLv < 500) {
      const need = expToNextLevel(state.level);
      if (state.exp < need) break;
      state.exp -= need;
      state.level += 1;
      gainedLv += 1;
    }
    if (gainedLv > 0) {
      const st = calcStats(state);
      state.hp = st.maxHp;
      state.mp = st.maxMp;
      playSfx("heal");
      triggerEffect("flash-gold");
      log(`★ [레벨 업!] Lv.${fmtNum(startLv)} → Lv.${fmtNum(state.level)} (+${gainedLv})! 기혈 ${fmtShort(st.maxHp)} · 내공 ${fmtShort(st.maxMp)} · 공격 ${fmtShort(st.atk)}`, "line-levelup");
      const next = REALMS[state.realmId + 1];
      if (next && startLv < next.reqLv && state.level >= next.reqLv) {
        log(`✦ [경지 돌파 가능!] Lv.${fmtNum(next.reqLv)} 달성! '돌파' 명령으로 【${next.name}】에 오르세요!`, "line-bt-done");
      }
    }
    return gainedLv;
  }

  let state = null;
  state = (() => {
    try {
      const v8 = localStorage.getItem(SAVE_KEY);
      if (v8) return mergeSave(JSON.parse(v8));
      const legacy = localStorage.getItem(LEGACY_SAVE_KEY);
      if (legacy) return mergeSave(JSON.parse(legacy));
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
  let activeLeftTab = "quests"; // quests | equip | bag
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

  // v9.2 운기조식(소주천·대주천) 채널링 상태 및 경지·레벨별 내기 상한
  let medTimers = [];
  let medSessionId = 0;
  let medStep = 0;
  let medTotalSteps = 3;
  let medStageText = "";
  const REALM_NAEGI_CAP = [20, 60, 150, 350, 750, 1500, 3000, 5500, 9000];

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

  function rollRoomEnemies(roomId) {
    const r = ROOMS[roomId];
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
    if (r.spawns.includes("boss")) {
      list.push({ slot:1, mId:"boss", hp:MONSTERS.boss.hp, phase2:false, turn:0, charging:false, respawnAt:0 });
    }
    const nonBossPool = rule.pool.filter((id) => id !== "boss");
    while (list.length < count) {
      const mId = pick(nonBossPool.length ? nonBossPool : r.spawns);
      list.push({ slot:list.length + 1, mId, hp:MONSTERS[mId].hp, phase2:false, turn:0, charging:false, respawnAt:0 });
    }
    roomEnemies[roomId] = list;
  }

  function resetAllEnemies() {
    for (const id of Object.keys(ROOMS)) rollRoomEnemies(id);
  }

  function tickRespawns() {
    const now = Date.now();
    let curRespawnedNames = [];
    let curFullReset = false;
    for (const [id, list] of Object.entries(roomEnemies)) {
      const r = ROOMS[id];
      if (!r || r.safe || !list.length) continue;
      const allDead = list.every((e) => e.hp <= 0);
      const ready = list.some((e) => e.hp <= 0 && e.respawnAt && now >= e.respawnAt);
      if (allDead && ready) {
        rollRoomEnemies(id);
        if (id === state.roomId) {
          curFullReset = true;
          curRespawnedNames = (roomEnemies[id] || []).map((e) => MONSTERS[e.mId].name);
        }
      } else if (ready) {
        const rule = r.horde ? { pool: r.spawns } : (r.spawnRule || REGION_SPAWN_RULES[r.region]);
        const nonBossPool = (rule?.pool || r.spawns).filter((m) => m !== "boss");
        for (const e of list) {
          if (e.hp <= 0 && e.respawnAt && now >= e.respawnAt) {
            const nextId = e.mId === "boss" ? "boss" : pick(nonBossPool);
            e.mId = nextId;
            e.hp = MONSTERS[nextId].hp;
            e.phase2 = false;
            e.turn = 0;
            e.charging = false;
            e.respawnAt = 0;
            if (id === state.roomId) curRespawnedNames.push(MONSTERS[nextId].name);
          }
        }
      }
    }
    return { respawned: curRespawnedNames.length > 0, fullReset: curFullReset, names: curRespawnedNames };
  }

  function isOverlayBlockingAggro() {
    const guideOn = document.getElementById("view-guide")?.classList.contains("on");
    const mapOn = document.getElementById("map-modal")?.classList.contains("on");
    return !!(guideOn || mapOn);
  }

  function isMobIntimidated(m, room) {
    if (!m.aggressive || m.isBoss || room?.horde) return false;
    return (state.realmId - m.tier) >= 2;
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

  function save() { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
  function log(msg, cls = "") {
    const el = document.getElementById("log");
    const d = document.createElement("div");
    if (cls) d.className = cls;
    d.textContent = msg;
    el.appendChild(d);
    while (el.children.length > 800) el.removeChild(el.firstChild);
    el.scrollTop = el.scrollHeight;
  }

  function printPrompt() {
    const st = calcStats(state);
    const realmShort = REALMS[state.realmId].name.split("(")[0];
    const guardTag = Date.now() < guardUntil ? " [호신]" : "";
    const fsmLabel = state.fsm === "COMBAT" ? "교전" : state.fsm === "BREAKTHROUGH" ? "돌파" : state.fsm === "MEDITATE" ? "운기" : state.fsm === "GRACE" ? "경계" : state.fsm === "REST" ? "휴식" : "평상";
    log(`<${fsmLabel}${guardTag} | Lv.${fmtNum(state.level)} ${realmShort} | 기혈 ${fmtShort(state.hp)}/${fmtShort(st.maxHp)} · 내공 ${fmtShort(state.mp)}/${fmtShort(st.maxMp)} · 내기 ${fmtNum(state.naegi)}/${fmtNum(getMaxNaegi(state))} · 은량 ${fmtShort(state.silver)}냥>`, "line-prompt");
  }

  function stopRest() {
    if (restTimer) { clearInterval(restTimer); restTimer = null; }
    if (state.fsm === "REST") state.fsm = "IDLE";
  }

  function stopCombat() {
    clearCombatQueue();
    clearAggroGrace();
    if (state.fsm === "COMBAT") state.fsm = "IDLE";
  }

  // ---------- v8.9 가부좌·운기조식 경지 돌파 상태 머신 ----------
  function getBreakthroughCheck() {
    const next = REALMS[state.realmId + 1];
    if (!next) return { ready:false, maxed:true, next:null, reason:"이미 최고 경지인 자연경(自然境)입니다." };
    const missLv = Math.max(0, next.reqLv - state.level);
    const needMob = next.quest ? next.quest.killMob : null;
    const mobDone = !needMob || (state.kills[needMob] || 0) >= 1;
    const needSilver = next.quest ? next.quest.silverCost : 0;
    const silverDone = state.silver >= needSilver;
    if (missLv > 0) return { ready:false, maxed:false, next, missExp:missLv, missLv, mobDone, silverDone, needMob, needSilver, reason:`레벨 ${fmtNum(missLv)} 부족 (필요 Lv.${fmtNum(next.reqLv)})` };
    if (!mobDone) return { ready:false, maxed:false, next, missExp:0, missLv:0, mobDone, silverDone, needMob, needSilver, reason:`돌파 퀘스트 미완료: ${MONSTERS[needMob].name} 1회 격파 필요.` };
    if (!silverDone) return { ready:false, maxed:false, next, missExp:0, missLv:0, mobDone, silverDone, needMob, needSilver, reason:`돌파 퀘스트 미완료: 은량 ${fmtNum(needSilver)}냥 필요.` };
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
        const motif = next.id === 8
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
      const afterStats = calcStats(state);
      state.hp = afterStats.maxHp;
      state.mp = afterStats.maxMp;
      clearBreakthrough("");
      tryResumeQinggong();

      playSfx("heal");
      triggerEffect("flash-gold");
      log(`✦ [경지 돌파 완성 ${makeProgressGauge(5)}] ${beforeRealm} → 【${next.name}】 경지에 올랐습니다!`, "line-bt-done");
      const costNote = (next.quest && next.quest.silverCost > 0) ? ` · 소모 은량 ${next.quest.silverCost}냥` : "";
      log(`  └ 기혈 ${beforeStats.maxHp}→${afterStats.maxHp} (+${afterStats.maxHp - beforeStats.maxHp}) · 내공 ${beforeStats.maxMp}→${afterStats.maxMp} (+${afterStats.maxMp - beforeStats.maxMp}) · 공격 ${beforeStats.atk}→${afterStats.atk} (+${afterStats.atk - beforeStats.atk}) · 방어 ${beforeStats.def}→${afterStats.def} (+${afterStats.def - beforeStats.def})${costNote}`, "line-gold");

      const newlyWearable = Object.entries(ITEMS)
        .filter(([, it]) => it.type === "equip" && it.reqRealm === state.realmId)
        .map(([k]) => k);
      if (newlyWearable.length) {
        log(`  ★ 신규 착용 해금 장비: ${newlyWearable.join(", ")}`, "line-loot");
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
        log("✦ 주위의 적을 모두 정리하여 교전이 종료되었습니다.", "line-heal");
        renderInlineRoomActions(roomId);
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

  function addItem(name, qty = 1) {
    if (!ITEMS[name]) return;
    state.inventory[name] = (state.inventory[name] || 0) + qty;
  }
  function removeItem(name, qty = 1) {
    if ((state.inventory[name] || 0) < qty) return false;
    state.inventory[name] -= qty;
    if (state.inventory[name] <= 0) delete state.inventory[name];
    return true;
  }

  // ---------- v8.7 장비 스탯 비교 & 전당포 중복정리 ----------
  function formatEquipDiffHtml(itemName) {
    const it = ITEMS[itemName];
    if (!it || it.type !== "equip") return "";
    const curName = state.equip[it.slot];
    if (curName === itemName) return `<div class="stat-diff"><span class="diff-eq">현재 착용 중인 장비</span></div>`;
    const cur = curName ? ITEMS[curName] : null;
    const fields = [
      { key:"atk",   label:"공",   fmt:(v) => (v > 0 ? `+${v}` : `${v}`) },
      { key:"def",   label:"방",   fmt:(v) => (v > 0 ? `+${v}` : `${v}`) },
      { key:"maxHp", label:"기혈", fmt:(v) => (v > 0 ? `+${v}` : `${v}`) },
      { key:"maxMp", label:"내공", fmt:(v) => (v > 0 ? `+${v}` : `${v}`) },
      { key:"dodge", label:"회피", fmt:(v) => `${v > 0 ? "+" : ""}${Math.round(v * 100)}%` }
    ];
    const chunks = [];
    fields.forEach((f) => {
      const diff = (it[f.key] || 0) - (cur ? (cur[f.key] || 0) : 0);
      if (Math.abs(diff) < 1e-6) return;
      const cls = diff > 0 ? "diff-up" : "diff-down";
      chunks.push(`<span class="${cls}">${f.label}${f.fmt(diff)}</span>`);
    });
    if (!chunks.length) return `<div class="stat-diff"><span class="diff-eq">능력치 변동 없음</span></div>`;
    return `<div class="stat-diff"><span class="line-muted">${cur ? `대비(${escapeXml(curName)}):` : "미착용 대비:"}</span>${chunks.join("")}</div>`;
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
    return (state.inventory["금창약"] || 0) + (state.inventory["청심단"] || 0) + (state.inventory["백초환"] || 0);
  }

  function pickBestMedicine(hpDeficit, mpNeeded = false) {
    const has = (n) => (state.inventory[n] || 0) > 0;
    if (mpNeeded && has("청심단")) return "청심단";
    if (hpDeficit >= 320 && has("백초환")) return "백초환";
    if (hpDeficit >= 140 && state.realmId >= 2 && has("백초환") && !has("금창약")) return "백초환";
    if (has("금창약")) return "금창약";
    if (has("청심단")) return "청심단";
    if (has("백초환")) return "백초환";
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
    const weaponName = state.equip.weapon || "맨손";
    const isCrit = Math.random() < 0.16;
    const baseAuto = Math.max(6, Math.round((10 + pStats.atk * 0.85) * sect.atkMult * getRealmDmgBoost(state.realmId) * (isCrit ? 1.75 : 1.0)));
    target.hp = Math.max(0, target.hp - baseAuto);
    const inten = describeIntensity(baseAuto, tm.hp);
    const sfxType = state.equip.weapon ? "sword" : "palm";
    startCombat(1000);
    if (isCrit) {
      playSfx("crit"); triggerEffect("flash-gold");
      log(`💥 [자동사냥·치명타!] ${weaponName}으로 ${target.slot}.${tm.name}${josa(tm.name, ["을", "를"])} ${inten.label} 후려쳤습니다! ${pick(SOUND_POOL[sfxType])} (-${baseAuto})`, "line-gold");
    } else {
      playSfx(sfxType);
      log(`🤖 [자동사냥·평타] ${weaponName}으로 ${target.slot}.${tm.name}${josa(tm.name, ["을", "를"])} ${inten.label} 때렸습니다. ${pick(SOUND_POOL[sfxType])} (-${baseAuto})`, inten.cls);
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
    return !!(skSt && skSt.unlocked && skSt.star >= 10);
  }

  function bulkSellDuplicates() {
    if (!ROOMS[state.roomId].shop) return log("회춘당 전당포에서만 중복정리가 가능합니다.", "line-muted");
    let soldUnits = 0;
    let totalSilver = 0;
    const soldLines = [];

    for (const [name, qty] of Object.entries({ ...state.inventory })) {
      const it = ITEMS[name];
      if (!it || qty <= 0) continue;
      if (it.type === "quest" || it.soulbound) continue;
      if (it.type === "medicine" || it.type === "elixir") continue;

      let sellQty = 0;
      if (it.type === "scroll") {
        // 10성 만렙 비급만 일괄 판매 (미습득·1~9성 비급 보존)
        if (isScrollMaxed(name)) sellQty = qty;
      } else if (it.type === "equip") {
        if (state.equip[it.slot] === name) {
          sellQty = qty; // 이미 착용 중이면 가방 안 동일 장비 전량 판매
        } else if (qty > 1) {
          sellQty = qty - 1; // 미착용 장비는 1개 남기고 여분 판매
        }
      }
      if (sellQty <= 0) continue;
      const unitPrice = Math.max(5, Math.floor((it.price || 10) * 0.5));
      const gain = unitPrice * sellQty;
      removeItem(name, sellQty);
      state.silver += gain;
      soldUnits += sellQty;
      totalSilver += gain;
      soldLines.push(`${name} ×${sellQty}(+${gain}냥)`);
    }

    if (!soldUnits) {
      log("정리할 중복 장비나 만렙 비급이 없습니다. (기연·약품·미습득/수련중 비급·장비 각 1점은 보호됨)", "line-muted");
      return;
    }
    playSfx("heal");
    triggerEffect("flash-gold");
    log(`★ [중복정리 완료] 총 ${soldUnits}점 판매 → 은량 +${totalSilver}냥`, "line-gold");
    log(`  내역: ${soldLines.join(", ")}`, "line-muted");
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
    while (logEl.children.length > 800) logEl.removeChild(logEl.firstChild);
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

    const startName = ROOMS[state.roomId].name;
    for (const s of steps) {
      const key = [s.from, s.to].sort().join("--");
      if (!state.visitedEdges.includes(key)) state.visitedEdges.push(key);
      if (!state.visitedRooms.includes(s.to)) state.visitedRooms.push(s.to);
    }
    state.roomId = targetId;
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
      const marker = isCur ? "★ " : hasQ ? "🎁 " : hasS ? "🔍 " : r.horde ? "⚔ " : r.spawns?.includes("boss") ? "☠ " : r.escort ? "◈ " : r.shop ? "◆ " : r.joinSect ? "⬡ " : "";
      const txtColor = isCur ? "#fde047" : isVis ? "#f8fafc" : "#cbd5e1";

      parts.push(
        `<g class="map-node" data-id="${id}" style="cursor:pointer">` +
        `<rect x="${p.wx - bw / 2}" y="${p.wy - bh / 2}" width="${bw}" height="${bh}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${isCur ? 3.2 : 1.7}" ${!isVis && !isCur ? 'stroke-dasharray="4 3"' : ""} />` +
        `<text x="${p.wx}" y="${p.wy + 4}" text-anchor="middle" fill="${txtColor}" font-size="${compact ? 11.5 : 11}" font-weight="${isCur ? "700" : "600"}">${escapeXml(marker + r.name)}</text>` +
        `</g>`
      );
    }
    return { viewBox: "-760 -1120 1720 1620", html: parts.join(""), visitedCount: visited.size };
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
  function renderLeftSideContent() {
    const qAll = Object.values(QUESTS);
    const doneCnt = qAll.filter((q) => state.flags[q.doneFlag] || state.quests[q.id] === "done").length;
    const progCnt = qAll.filter((q) => !(state.flags[q.doneFlag] || state.quests[q.id] === "done") && state.quests[q.id] === "active").length;
    const tabQBtn = document.getElementById("ltab-btn-quests");
    if (tabQBtn) tabQBtn.textContent = `임무 ${doneCnt}/${qAll.length}`;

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
          `<div class="s-card-desc">가부좌·운기조식으로 ${escapeXml(btChk.next.name)}에 오를 수 있습니다.</div>` +
          `<div class="s-card-actions"><button type="button" class="btn-mini btn-mini-gold" data-btact="돌파">🧘 가부좌 돌파 시작</button></div>` +
          `</div>`
        );
      } else {
        qCards.push(
          `<div class="s-card is-active">` +
          `<div class="s-card-head"><b>⚔ 경지 돌파</b><span class="q-badge-prog">${escapeXml(REALMS[state.realmId].name)}</span></div>` +
          `<div class="s-card-desc">${escapeXml(getQuestStatus())}</div>` +
          `</div>`
        );
      }
      qCards.push(`<div class="item-group-title">기연 시나리오 (완료 ${doneCnt} · 진행 ${progCnt} · 전체 ${qAll.length})</div>`);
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

    // 2. 장비 패널
    const eqPane = document.getElementById("lpane-equip");
    if (eqPane) {
      const eqCards = Object.entries(SLOT_NAMES).map(([slot, label]) => {
        const name = state.equip[slot];
        if (!name) {
          return `<div class="s-card"><div class="s-card-head"><b>[${escapeXml(label)}]</b><span class="line-muted">미착용</span></div></div>`;
        }
        return (
          `<div class="s-card">` +
          `<div class="s-card-head"><b>[${escapeXml(label)}] ${escapeXml(name)}</b>` +
          `<button type="button" class="btn-mini" data-unequip="${escapeXml(name)}">벗기</button></div>` +
          `<div class="s-card-desc">${escapeXml(ITEMS[name]?.desc || "")}</div>` +
          `</div>`
        );
      });
      eqPane.innerHTML = eqCards.join("");
      eqPane.querySelectorAll("[data-unequip]").forEach((b) =>
        b.addEventListener("click", () => { exec(`벗어 ${b.dataset.unequip}`); })
      );
    }

    // 3. 소지품 패널 (카테고리별 + 원클릭 버튼)
    const bagPane = document.getElementById("lpane-bag");
    if (bagPane) {
      const entries = Object.entries(state.inventory);
      const tabBagBtn = document.getElementById("ltab-btn-bag");
      if (tabBagBtn) tabBagBtn.textContent = `소지품(${entries.length})`;

      if (!entries.length) {
        bagPane.innerHTML = `<div class="s-card"><div class="s-card-desc">소지품이 비어 있습니다.</div></div>`;
      } else {
        const groups = [
          { key:"quest",    title:"기연 물품 (귀속·보호)" },
          { key:"scroll",   title:"무공서 (비급)" },
          { key:"elixir",   title:"영약" },
          { key:"medicine", title:"회복 약품" },
          { key:"equip",    title:"장비" }
        ];
        const parts = [];
        groups.forEach((g) => {
          const list = entries.filter(([k]) => ITEMS[k]?.type === g.key);
          if (!list.length) return;
          parts.push(`<div class="item-group-title">${g.title}</div>`);
          const inShop = !!ROOMS[state.roomId].shop;
          list.forEach(([k, qty]) => {
            const it = ITEMS[k];
            const btns = [];
            let extraHtml = "";
            if (g.key === "medicine" || g.key === "elixir") {
              btns.push(`<button type="button" class="btn-mini btn-mini-cyan" data-act="먹어 ${escapeXml(k)}">복용</button>`);
            } else if (g.key === "scroll") {
              const skSt = state.skills[it.skillId];
              if (skSt && skSt.unlocked && skSt.star >= 10) {
                btns.push(`<span class="badge-disabled badge-maxed">만렙</span>`);
              } else {
                const stTag = skSt && skSt.unlocked ? ` (${skSt.star}성)` : " (신규)";
                btns.push(`<button type="button" class="btn-mini btn-mini-purple" data-act="연독 ${escapeXml(k)}">연독${stTag}</button>`);
              }
            } else if (g.key === "equip") {
              const isEq = state.equip[it.slot] === k;
              const reqRealm = it.reqRealm ?? 0;
              extraHtml = formatEquipDiffHtml(k);
              if (isEq) {
                btns.push(`<span class="badge-disabled badge-equipped">착용중</span>`);
              } else if (state.realmId < reqRealm) {
                const rShort = REALMS[reqRealm].name.split("(")[0];
                btns.push(`<span class="badge-disabled badge-req">${escapeXml(rShort)} 필요</span>`);
              } else {
                btns.push(`<button type="button" class="btn-mini btn-mini-gold" data-act="입어 ${escapeXml(k)}">착용</button>`);
              }
            }
            if (inShop && g.key !== "quest" && !it.soulbound) {
              btns.push(`<button type="button" class="btn-mini btn-mini-sell" data-act="판매 ${escapeXml(k)}">판매</button>`);
            }
            const nameCls = g.key === "quest" ? "line-qitem" : g.key === "scroll" ? "line-loot" : "";
            const reqMeta = g.key === "equip" && (it.reqRealm ?? 0) > 0 ? ` · 요구:${REALMS[it.reqRealm].name.split("(")[0]}` : "";
            parts.push(
              `<div class="s-card">` +
              `<div class="s-card-head"><b class="${nameCls}">${escapeXml(k)} ×${qty}</b><span class="s-card-btns">${btns.join("")}</span></div>` +
              `<div class="s-card-desc">${escapeXml((it.desc || "") + reqMeta)}</div>` +
              extraHtml +
              `</div>`
            );
          });
        });
        bagPane.innerHTML = parts.join("");
        bagPane.querySelectorAll("[data-act]").forEach((b) =>
          b.addEventListener("click", () => { exec(b.dataset.act); })
        );
      }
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
    const safeTag = r.horde ? "⚔ 대군격전지" : r.spawns?.includes("boss") ? "☠ 보스결전" : r.safe ? "안전지역" : "전투지역";

    const parts = [];
    parts.push(
      `<div class="brief-title"><span>${escapeXml(r.name)}</span><span style="color:${reg.color}; font-size:11px;">${escapeXml(reg.name)} · ${safeTag}</span></div>` +
      `<div class="brief-desc">${escapeXml(r.desc)}</div>` +
      `<div class="brief-exits">출구: ${escapeXml(formatExits(state.roomId))}</div>`
    );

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
      alive.forEach((e) => {
        const m = MONSTERS[e.mId];
        const pct = Math.max(0, Math.min(100, (e.hp / m.hp) * 100));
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
          `<span class="enemy-name">${e.slot}.${escapeXml(m.name)}</span>` +
          `<span class="enemy-tags">${tags.join("")}<button type="button" class="btn-mini btn-mini-red" data-rcmd="공격 ${e.slot}" title="집중 공격">⚔</button></span>` +
          `</div>` +
          `<div class="enemy-bot">` +
          `<div class="bar bar-sm"><div class="bar-fill hp-fill" style="width:${pct}%"></div></div>` +
          `<span class="enemy-hp-txt">${fmtShort(e.hp)}/${fmtShort(m.hp)}</span>` +
          `</div>` +
          `</div>`
        );
      });
    }

    wrap.innerHTML = parts.join("");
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
    if (!next) return "최고 경지(자연경) 달성";
    if (!next.quest) return `다음 돌파: ${next.name} (Lv.${fmtNum(next.reqLv)} 필요)`;
    const doneMob = (state.kills[next.quest.killMob] || 0) >= 1;
    const doneSilver = state.silver >= next.quest.silverCost;
    return `${next.name} 퀘스트: ${next.quest.title} [토벌 ${doneMob ? "완료" : "미완료"}, 은량 ${doneSilver ? "충분" : "부족"}]`;
  }

  function renderHUD() {
    const r = ROOMS[state.roomId], realm = REALMS[state.realmId], next = REALMS[state.realmId + 1];
    const sect = SECTS[state.sect] || SECTS.none;
    const st = calcStats(state);
    state.hp = Math.min(state.hp, st.maxHp);
    state.mp = Math.min(state.mp, st.maxMp);

    const hpPct = (state.hp / st.maxHp) * 100;
    const mpPct = (state.mp / st.maxMp) * 100;
    const needExp = expToNextLevel(state.level);
    const expPct = Math.min(100, (state.exp / Math.max(1, needExp)) * 100);

    document.getElementById("hdr-room").textContent = r.name;
    const sectEl = document.getElementById("hdr-sect");
    sectEl.textContent = sect.name;
    sectEl.className = sect.side === "ortho" ? "badge-ortho" : sect.side === "evil" ? "badge-evil" : "line-muted";
    const lvlEl = document.getElementById("hdr-level");
    if (lvlEl) lvlEl.textContent = `Lv.${fmtNum(state.level)}`;
    document.getElementById("hdr-realm").textContent = realm.name;
    document.getElementById("hdr-silver").textContent = `은량 ${fmtShort(state.silver)}냥`;

    const fsmEl = document.getElementById("hdr-fsm");
    fsmEl.textContent = state.fsm === "COMBAT" ? "실시간교전" : state.fsm === "BREAKTHROUGH" ? "돌파중" : state.fsm === "MEDITATE" ? "운기중" : state.fsm === "GRACE" ? "경계중" : state.fsm === "REST" ? "휴식중" : "평상";
    fsmEl.className = `badge-fsm fsm-${state.fsm}`;

    // 좌측 상태 바
    document.getElementById("bar-hp").style.width = `${hpPct}%`;
    document.getElementById("bar-mp").style.width = `${mpPct}%`;
    document.getElementById("bar-exp").style.width = `${expPct}%`;
    document.getElementById("txt-hp").textContent = `${fmtShort(state.hp)}/${fmtShort(st.maxHp)}`;
    document.getElementById("txt-mp").textContent = `${fmtShort(state.mp)}/${fmtShort(st.maxMp)}`;
    document.getElementById("txt-exp").textContent = `${Math.floor(expPct)}% (Lv.${fmtNum(state.level)})`;

    // 모바일/태블릿 축약 바
    const chp = document.getElementById("c-bar-hp");
    const cmp = document.getElementById("c-bar-mp");
    if (chp) chp.style.width = `${hpPct}%`;
    if (cmp) cmp.style.width = `${mpPct}%`;

    document.getElementById("pill-atk").innerHTML = `공격 <b>${fmtShort(st.atk)}</b>`;
    document.getElementById("pill-def").innerHTML = `방어 <b>${fmtShort(st.def)}</b>`;
    document.getElementById("pill-dodge").innerHTML = `회피 <b>${Math.round(st.dodge * 100)}%</b>`;
    const naegiEl = document.getElementById("pill-naegi");
    if (naegiEl) naegiEl.innerHTML = `내기 <b>${fmtShort(state.naegi)}/${fmtShort(getMaxNaegi(state))}</b>`;
    document.getElementById("pill-ins").innerHTML = `보험 <b>${state.insuranceCount}회</b>`;
    const rankEl = document.getElementById("pill-rank");
    if (rankEl) rankEl.innerHTML = `경지 <b>${realm.name.split("(")[0]}</b>`;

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

    renderAutoSkillSelect();
    renderQinggongSelect();
    renderQuickSkillButtons();
    renderQuickDestSelect();
    updateDirButtons();
    renderSideMap();
    renderLeftSideContent();
    renderRightRoomBrief();
  }

  function handlePlayerDeath() {
    clearBreakthrough("");
    clearMeditate("");
    stopAutoHunt("쓰러져서 자동사냥이 중단되었습니다.");
    stopRest();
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
    const alive = (roomEnemies[state.roomId] || []).filter((e) => e.hp > 0);
    log(`【 ${REGIONS[r.region].name} · ${r.name} 】`, "line-room-title");
    log(r.desc);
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
          log(`  ${e.slot}. ${m.name}${pTag}${aggTag} (기혈 ${fmtShort(e.hp)}/${fmtShort(m.hp)})`, m.isBoss ? "line-purple" : "line-combat");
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

  function calcExpWithPenalty(baseExp, mobTier) {
    const diff = state.realmId - mobTier;
    let mult = 1.0, note = "";
    if (diff >= 3) { mult = 0.15; note = " (감쇠 15%)"; }
    else if (diff === 2) { mult = 0.35; note = " (감쇠 35%)"; }
    else if (diff === 1) { mult = 0.70; note = " (하위 70%)"; }
    else if (diff < 0) { mult = 1.0 + Math.min(0.45, Math.abs(diff) * 0.15); note = " (강적 보너스)"; }
    return { exp: Math.max(1, Math.round(baseExp * mult)), note };
  }

  function processMobDeath(e, m, silent = false) {
    const room = ROOMS[state.roomId];
    e.respawnAt = Date.now() + (room?.respawnMs || 14000);
    e.charging = false;
    state.kills[e.mId] = (state.kills[e.mId] || 0) + 1;
    const base = calcExpWithPenalty(m.exp, m.tier);
    const dgMult = room?.expMult || 1.0;
    const exp = Math.max(1, Math.round(base.exp * dgMult));
    const note = base.note + (dgMult > 1 ? ` [비경×${dgMult}]` : "");
    state.silver += m.silver;
    if (!silent) {
      log(`  └ ${e.slot}.${m.name} 쓰러짐! (경험치 +${fmtNum(exp)}${note}, 은량 +${fmtNum(m.silver)}냥)`, "line-gold");
    }
    gainExp(exp, silent);
    const looted = [];
    const isTrainingDungeon = (room?.expMult || 1) > 1;
    const dropBoost = isTrainingDungeon ? 1.0 : 1.5;
    for (const d of (m.drops || [])) {
      const itMeta = ITEMS[d.item];
      const isGearOrScroll = itMeta && (itMeta.type === "equip" || itMeta.type === "scroll");
      const effChance = Math.min(0.95, d.chance * (isGearOrScroll ? dropBoost : 1.0));
      if (Math.random() < effChance) {
        addItem(d.item, 1);
        looted.push(d.item);
      }
    }
    if (!silent && looted.length) {
      log(`  ★ 전리품 획득(${e.slot}.${m.name}): ${looted.join(", ")}`, "line-loot");
    }
    runKillTriggers(state.roomId, e.mId);
    return { exp, silver: m.silver, looted };
  }

  // ---------- 개별 적 1명 행동 ----------
  function executeSingleEnemyAction(e, isAssist, isPreemptive = false) {
    if (e.hp <= 0 || state.fsm !== "COMBAT") return;
    const m = MONSTERS[e.mId];
    const pStats = calcStats(state);
    const isGuarding = Date.now() < guardUntil;
    e.turn += 1;

    if (m.isBoss && !e.phase2 && e.hp <= m.hp * 0.5) {
      e.phase2 = true;
      playSfx("warn");
      log("⚡ [2페이즈 각성] 천겁 마존의 눈동자가 핏빛으로 물들며 하늘에서 검은 겁뢰가 쏟아집니다!", "line-purple");
    }

    if (m.isBoss && e.phase2 && e.turn % 4 === 0 && !e.charging) {
      const heal = Math.round(m.hp * 0.06);
      e.hp = Math.min(m.hp, e.hp + heal);
      log(`천겁 마존 [마기흡수] ${pick(SOUND_POOL.qi)}! 기혈 +${heal} (${e.hp}/${m.hp})`, "line-purple");
      return;
    }

    const prNorm = m.tier <= 1 ? 0.12 : m.tier <= 4 ? 0.18 : 0.25;
    const prUlt  = m.tier <= 1 ? 0.25 : m.tier <= 4 ? 0.35 : 0.45;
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
      const ultRaw = m.atk * (m.isBoss && e.phase2 ? 1.45 : 1.15);
      const ultMit = ultRaw - pStats.def * 0.4;
      const ultFloor = m.atk * prUlt * p2Mult;
      let dmg = Math.max(2, Math.round(Math.max(ultMit, ultFloor)));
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
    const normMit = m.atk * mult - pStats.def * 0.45;
    const normFloor = m.atk * prNorm * p2Mult;
    let dmg = Math.max(1, Math.round(Math.max(normMit, normFloor)));
    if (isGuarding) dmg = Math.max(1, Math.round(dmg * 0.45));
    state.hp = Math.max(0, state.hp - dmg);
    const eInten = describeIntensity(dmg, pStats.maxHp);
    const eSfx = pick(SOUND_POOL[m.sound] || SOUND_POOL.palm);
    const tag = isPreemptive ? "⚡ 선공! " : isAssist ? "▲ 협공! " : "";
    if (dmg >= pStats.maxHp * 0.16) {
      playSfx("hit");
      triggerEffect("flash-red");
    }
    log(`${tag}${e.slot}.${m.name}${josa(m.name, ["이", "가"])} ${eSfx} ${part}${josa(part, ["을", "를"])} ${eInten.label} 때렸습니다! (HP -${dmg})`, m.isBoss && e.phase2 ? "line-purple" : eInten.cls);

    if (state.hp <= 0) handlePlayerDeath();
    else checkAutoPotion(true);
  }

  // ---------- 시차 실시간 공방 사이클 ----------
  function runStaggeredCombatCycle() {
    if (state.fsm !== "COMBAT") return;
    const roomId = state.roomId;
    if (finishCombatIfCleared(roomId)) { renderHUD(); save(); return; }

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
      const weaponName = state.equip.weapon || "맨손";
      const isCrit = Math.random() < 0.16;
      const baseAuto = Math.max(6, Math.round((10 + pStats.atk * 0.85) * sect.atkMult * getRealmDmgBoost(state.realmId) * (isCrit ? 1.75 : 1.0)));
      target.hp = Math.max(0, target.hp - baseAuto);
      const inten = describeIntensity(baseAuto, tm.hp);
      const sfxType = state.equip.weapon ? "sword" : "palm";
      const sfxText = pick(SOUND_POOL[sfxType]);

      if (isCrit) {
        playSfx("crit"); triggerEffect("flash-gold");
        log(`💥 [치명타!] ${weaponName}으로 ${target.slot}.${tm.name}${josa(tm.name, ["을", "를"])} ${inten.label} 후려쳤습니다! ${sfxText} (-${baseAuto})`, "line-gold");
      } else {
        playSfx(sfxType);
        log(`[평타] ${weaponName}으로 ${target.slot}.${tm.name}${josa(tm.name, ["을", "를"])} ${inten.label} 때렸습니다. ${sfxText} (-${baseAuto})`, inten.cls);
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
      guardUntil = Math.max(guardUntil, now + (form.guardMs || 5500));
      state.hp = Math.min(pStats.maxHp, state.hp + (form.hp || 50));
      gainMastery(sk.id, 5);
      playSfx("guard");
      log(`🛡️ ${sk.name} [${form.name}] ${form.text} (호신강기 + 기혈 +${form.hp})`, "line-heal");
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
      const missChance = calcSkillMissChance(state.realmId, m.tier, st.star);
      const duelStyle = isHighLevelDuel(state.realmId, m.tier, m);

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
      const hasSwordWep = !!(state.equip.weapon && /검|도/.test(state.equip.weapon));
      const hasFistSetup = !state.equip.weapon || !!(state.equip.acc && /아대/.test(state.equip.acc));
      const catBonus = (sk.category === "sword" && hasSwordWep) ? 1.20 : (sk.category === "fist" && hasFistSetup) ? 1.20 : 1.0;
      const dmg = Math.max(1, Math.round((form.power * (pStats.mult || 1) + pStats.atk * skillScale + naegiBonus) * sect.atkMult * alignMult * tierMult * catBonus * aoePenalty * getRealmDmgBoost(state.realmId) * variance));
      hitCount += 1;
      totalDmg += dmg;
      e.hp = Math.max(0, e.hp - dmg);
      if (sk.type === "drain") totalDrain += Math.round(dmg * (form.drainRate || 0.35));

      const inten = describeIntensity(dmg, m.hp);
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
          log(`  · ${phraseTarget} ${inten.label} ${sfx} ${verb}! (-${fmtNum(dmg)} · 기혈 ${fmtShort(e.hp)}/${fmtShort(m.hp)})`, `line-aoe-item ${inten.cls}`);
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
      log(`  ✦ [흡성 흡수] 기혈 +${hpAdd}, 내공 +${mpAdd} 흡수!`, "line-heal");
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
      playSfx("heal");
      log(`${name} 복용! 음음음— 기혈 +${fmtShort(hpG)}, 내공 +${fmtShort(mpG)}`, "line-heal");
      tryResumeQinggong();
    } else if (it.type === "elixir") {
      removeItem(name, 1);
      state.permHp += it.permHp || 0; state.permMp += it.permMp || 0;
      state.naegi = (state.naegi || 0) + (it.naegi || 10);
      const ns = calcStats(state);
      state.hp = Math.min(ns.maxHp, state.hp + Math.round((it.permHp || 0) * ns.mult));
      state.mp = Math.min(ns.maxMp, state.mp + Math.round((it.permMp || 0) * ns.mult));
      playSfx("heal");
      log(`★ ${name} 복용! 최대기혈·내공 및 영구 내기 +${it.naegi || 10} 상승!`, "line-gold");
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
    if (st.unlocked && st.star >= 10) {
      return log(`✖ [${sk.name}]은(는) 이미 10성 극의(만렙)에 도달해 더 이상 [${name}]을(를) 연독할 수 없습니다. (전당포 '판매'/'중복정리'로 환전 가능)`, "line-muted");
    }
    removeItem(name, 1);
    playSfx("heal");
    if (!st.unlocked) {
      st.unlocked = true; st.star = 1; st.mastery = 0;
      log(`✦ [${name}]을(를) 연독하여 새 무공 [${sk.name}]을(를) 깨우쳤습니다!`, "line-gold");
    } else {
      log(`✦ [${name}]을(를) 연독하여 [${sk.name}]의 깨달음을 얻었습니다!`, "line-gold");
      gainMastery(it.skillId, it.masteryGain || 120, true);
    }
  }

  function equipItem(name) {
    const it = ITEMS[name];
    if (!it || it.type !== "equip") return log(`${name}은(는) 착용할 수 있는 장비가 아닙니다.`, "line-muted");
    if ((state.inventory[name] || 0) <= 0) return log(`${name}${josa(name, ["이", "가"])} 소지품에 없습니다.`, "line-muted");
    const prev = state.equip[it.slot];
    if (prev === name) {
      return log(`이미 [${SLOT_NAMES[it.slot]}]에 [${name}]을(를) 착용 중입니다.`, "line-muted");
    }
    const reqRealm = it.reqRealm ?? 0;
    if (state.realmId < reqRealm) {
      return log(`✖ [${name}]은(는) ${REALMS[reqRealm].name} 이상 경지부터 착용할 수 있습니다. (현재: ${REALMS[state.realmId].name})`, "line-combat");
    }
    removeItem(name, 1);
    if (prev) addItem(prev, 1);
    state.equip[it.slot] = name;
    log(`★ [${SLOT_NAMES[it.slot]}] ${name} 착용! (${it.desc})`, "line-gold");
  }

  function unequipItem(target) {
    const slotKey = Object.entries(SLOT_NAMES).find(([, label]) => label === target)?.[0]
      || Object.entries(state.equip).find(([, name]) => name === target)?.[0];
    if (!slotKey || !state.equip[slotKey]) return log(`착용 중인 '${target}' 장비를 찾지 못했습니다.`, "line-muted");
    const removed = state.equip[slotKey];
    state.equip[slotKey] = null;
    addItem(removed, 1);
    log(`[${SLOT_NAMES[slotKey]}] ${removed}을(를) 벗어 소지품에 넣었습니다.`, "line-muted");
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

    if (cmd === "/비급 개방") {
      clearBreakthrough(""); clearMeditate(""); stopRest(); stopCombat();
      const top = REALMS[REALMS.length - 1];
      state.realmId = top.id; state.level = top.reqLv; state.exp = 0; state.naegi = Math.max(state.naegi || 0, 5000); state.silver += 500000;
      state.insuranceCount += 5;
      state.kills = { swordman:1, venom:1, boss:1 };
      for (const id of Object.keys(SKILLS)) state.skills[id] = { unlocked:true, star:10, mastery:100, formCursor:0 };
      state.autoSkillId = "dokgo_sword";
      state.activeQinggongId = "neungpa";
      qinggongSuspended = false;
      addItem("천겁신검", 1); addItem("현천보갑", 1); addItem("태극옥패", 1); addItem("백초환", 5);
      const st = calcStats(state);
      state.hp = st.maxHp; state.mp = st.maxMp;
      playSfx("heal");
      log("★ 비급 개방: 자연경 도달, 전 무공 16종(20체 광역 포함) 10성 극의, 신병/보갑 지급!", "line-gold");
      printPrompt();
    } else if (["북", "남", "동", "서"].includes(cmd)) {
      if (!canLeaveRoom()) return;
      const r = ROOMS[state.roomId], nextId = r.exits[cmd];
      if (!nextId) {
        return log(`${cmd}쪽으로는 길이 없습니다. (출구: ${formatExits(state.roomId)})`, "line-muted");
      }
      const key = [state.roomId, nextId].sort().join("--");
      if (!state.visitedEdges.includes(key)) state.visitedEdges.push(key);
      state.roomId = nextId;
      if (!state.visitedRooms.includes(nextId)) state.visitedRooms.push(nextId);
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
      const diff = state.realmId - m.tier;
      const verdict = diff >= 2 ? "손쉽게 제압 가능" : diff >= 0 ? "비등하거나 해볼 만함" : diff === -1 ? "주의가 필요한 강적" : "목숨이 위태로운 초강적";
      log(`[비교] ${target.slot}.${m.name} (권장:${REALMS[m.tier].name}, 기혈 ${target.hp}/${m.hp}, 필살기:${m.ultName}) → ${verdict}`, "line-gold");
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
          const pct = st.star >= 10 ? "극의" : `${Math.min(99, Math.floor((st.mastery / req) * 100))}%`;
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
      const entries = Object.entries(state.inventory);
      if (!entries.length) log("소지품이 비어 있습니다.", "line-muted");
      else {
        log("── 소지품 목록 ──", "line-gold");
        entries.forEach(([k, v]) => {
          const t = ITEMS[k]?.type;
          const badge = t === "quest" ? "[기연·귀속] " : t === "scroll" ? "[비급] " : "";
          const cls = t === "quest" ? "line-qitem" : t === "scroll" ? "line-loot" : "";
          const extraTag = t === "scroll" && isScrollMaxed(k) ? " [만렙]" : t === "equip" && state.equip[ITEMS[k].slot] === k ? " [착용중]" : t === "equip" && state.realmId < (ITEMS[k].reqRealm ?? 0) ? ` [${REALMS[ITEMS[k].reqRealm].name.split("(")[0]} 필요]` : ""; log(`- ${badge}${k} × ${v}${extraTag} (${ITEMS[k]?.desc || ""})`, cls);
        });
      }
    } else if (cmd === "장비") {
      log("── 착용 장비 ──", "line-gold");
      for (const [slot, label] of Object.entries(SLOT_NAMES)) {
        const name = state.equip[slot];
        log(`- [${label}] ${name ? `${name} (${ITEMS[name].desc})` : "없음"}`, name ? "line-loot" : "line-muted");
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
      SHOP_LIST.forEach((name) => log(`- ${name}: ${ITEMS[name].price}냥 | ${ITEMS[name].desc}`, "line-gold"));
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
    } else {
      log("명령어: 북/남/동/서, 이동 <장소>, 귀환, 돌파/중단, 자동사냥 [끔], 자동물약 <비율|끔>, 신법 <이름|끔>, 자동무공 <무공>, 대화/전달/뒤져/임무, 입어/벗어/연독/중복정리", "line-muted");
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
  document.getElementById("btn-skills").onclick = () => exec("무공");
  document.getElementById("btn-equip").onclick = () => { openSidePanel("left", "equip"); exec("장비"); };
  document.getElementById("btn-bag").onclick = () => { openSidePanel("left", "bag"); exec("소지품"); };
  document.getElementById("btn-quest").onclick = () => { openSidePanel("left", "quests"); exec("임무"); };

  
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
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeFullMap();
  });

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
      clearBreakthrough(""); clearMeditate(""); stopAutoHunt(""); stopRest(); stopCombat(); qinggongSuspended = false;
      state = mergeSave(parsed); save(); renderHUD();
      log(`세이브 파일을 불러왔습니다. (${APP_VERSION})`, "line-gold");
      describeRoom(false);
    } catch { log("유효하지 않은 세이브 JSON 파일입니다.", "line-combat"); }
  });
  document.getElementById("btn-reset").onclick = () => {
    clearBreakthrough(""); clearMeditate(""); stopAutoHunt(""); stopRest(); stopCombat(); qinggongSuspended = false;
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
  resetAllEnemies();
  startRespawnWatcher();
  log(`무림의 꿈 ${APP_VERSION} (클래식 머드 · 1만 레벨 자연경 · 7단계 계급몹 · 수련비경 5층 · 운기 내기수련) 입장!`, "line-gold");
  describeRoom(false);
  renderHUD();
})();
