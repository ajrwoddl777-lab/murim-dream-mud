(function () {
  const M = window.MURIM;
  const { APP_VERSION, SAVE_KEY, LEGACY_SAVE_KEY, SECTS, REGIONS, REALMS, MONSTERS, REGION_SPAWN_RULES, ROOMS, GUIDE, SKILLS, ITEMS, SHOP_LIST, SLOT_NAMES } = M;

  const SOUND_POOL = {
    sword: ["챙그랑", "쉬이이익", "서걱", "차르륵"],
    palm:  ["쿵쿵쿵", "퍼엉", "우르릉", "콰당"],
    qi:    ["음음음", "웅웅웅", "스르르", "화아악"],
    miss:  ["휙", "헛손질", "사락"]
  };
  const PARTS = ["미간", "어깨 관절", "단전 앞", "손목", "정강이", "콧마루", "옆구리"];

  function josa(word, pair) {
    if (!word) return "";
    const code = word.charCodeAt(word.length - 1);
    if (code < 0xac00 || code > 0xd7a3) return pair[0];
    return (code - 0xac00) % 28 !== 0 ? pair[0] : pair[1];
  }
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function describeIntensity(dmg, maxHp) {
    const ratio = dmg / Math.max(1, maxHp);
    if (ratio >= 0.75 || dmg >= 380) return { label:"죽을 만큼", cls:"line-gold" };
    if (ratio >= 0.45 || dmg >= 200) return { label:"뼈가 부러질 듯", cls:"line-heavy" };
    if (ratio >= 0.25 || dmg >= 95)  return { label:"강하게", cls:"line-heavy" };
    if (ratio >= 0.12 || dmg >= 40)  return { label:"아프게", cls:"line-combat" };
    return { label:"살짝", cls:"line-combat" };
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
      realmId: 0,
      exp: 0,
      hp: REALMS[0].maxHp,
      mp: REALMS[0].maxMp,
      permHp: 0,
      permMp: 0,
      silver: 180,
      insuranceSilver: 0,
      insuranceCount: 0,
      fsm: "IDLE", // IDLE | COMBAT | REST
      equip: { weapon:null, armor:null, helm:null, boots:null, acc:null },
      inventory: { 금창약:3, 청심단:1 },
      kills: {},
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
          mastery: Math.max(0, Math.min(100, Number(p.skills[id].mastery) || 0)),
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
    const merged = {
      ...d,
      version: APP_VERSION,
      roomId,
      realmId,
      exp: Math.max(0, Number(p.exp) || 0),
      permHp: Math.max(0, Number(p.permHp) || 0),
      permMp: Math.max(0, Number(p.permMp) || 0),
      silver: Math.max(0, Number(p.silver) || 0),
      insuranceSilver: Math.max(0, Number(p.insuranceSilver) || 0),
      insuranceCount: Math.max(0, Number(p.insuranceCount) || 0),
      fsm: "IDLE",
      sect: SECTS[p.sect] ? p.sect : "none",
      visitedRooms: Array.isArray(p.visitedRooms) && p.visitedRooms.length ? p.visitedRooms.filter((id) => ROOMS[id]) : [roomId],
      visitedEdges: Array.isArray(p.visitedEdges) ? p.visitedEdges.filter((k) => typeof k === "string" && k.includes("--")) : [],
      equip,
      inventory: inv,
      kills: p.kills && typeof p.kills === "object" ? p.kills : {},
      skills: sk
    };
    const stats = calcStats(merged);
    merged.hp = Math.max(1, Math.min(stats.maxHp, Number(p.hp) ?? stats.maxHp));
    merged.mp = Math.max(0, Math.min(stats.maxMp, Number(p.mp) ?? stats.maxMp));
    return merged;
  }

  function calcStats(st) {
    const realm = REALMS[st.realmId] || REALMS[0];
    let maxHp = realm.maxHp + (st.permHp || 0);
    let maxMp = realm.maxMp + (st.permMp || 0);
    let atk = realm.atkBonus;
    let def = realm.defBonus;
    let dodge = 0.08;
    for (const itemName of Object.values(st.equip || {})) {
      const it = ITEMS[itemName];
      if (!it) continue;
      atk += it.atk || 0;
      def += it.def || 0;
      maxHp += it.maxHp || 0;
      maxMp += it.maxMp || 0;
      dodge += it.dodge || 0;
    }
    return { maxHp, maxMp, atk, def, dodge: Math.min(0.45, dodge) };
  }

  let state = (() => {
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

  function rollRoomEnemies(roomId) {
    const r = ROOMS[roomId];
    if (!r || r.safe || !(r.spawns || []).length) {
      roomEnemies[roomId] = [];
      return;
    }
    const rule = REGION_SPAWN_RULES[r.region] || { min:1, max:3, pool:r.spawns };
    const cap = Math.min(10, rule.max);
    const count = rule.min + Math.floor(Math.random() * (cap - rule.min + 1));
    const list = [];
    if (r.spawns.includes("boss")) {
      list.push({ slot:1, mId:"boss", hp:MONSTERS.boss.hp, phase2:false, turn:0, respawnAt:0 });
    }
    const nonBossPool = rule.pool.filter((id) => id !== "boss");
    while (list.length < count) {
      const mId = pick(nonBossPool.length ? nonBossPool : r.spawns);
      list.push({ slot:list.length + 1, mId, hp:MONSTERS[mId].hp, phase2:false, turn:0, respawnAt:0 });
    }
    roomEnemies[roomId] = list;
  }

  function resetAllEnemies() {
    for (const id of Object.keys(ROOMS)) rollRoomEnemies(id);
  }

  function tickRespawns() {
    const now = Date.now();
    for (const [id, list] of Object.entries(roomEnemies)) {
      const r = ROOMS[id];
      if (!r || r.safe || !list.length) continue;
      const allDead = list.every((e) => e.hp <= 0);
      const ready = list.some((e) => e.hp <= 0 && e.respawnAt && now >= e.respawnAt);
      if (allDead && ready) {
        rollRoomEnemies(id);
      } else if (ready) {
        const rule = REGION_SPAWN_RULES[r.region];
        const nonBossPool = (rule?.pool || r.spawns).filter((m) => m !== "boss");
        for (const e of list) {
          if (e.hp <= 0 && e.respawnAt && now >= e.respawnAt) {
            const nextId = e.mId === "boss" ? "boss" : pick(nonBossPool);
            e.mId = nextId;
            e.hp = MONSTERS[nextId].hp;
            e.phase2 = false;
            e.turn = 0;
            e.respawnAt = 0;
          }
        }
      }
    }
  }

  function save() { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
  function log(msg, cls = "") {
    const el = document.getElementById("log");
    const d = document.createElement("div");
    if (cls) d.className = cls;
    d.textContent = msg;
    el.appendChild(d);
    while (el.children.length > 260) el.removeChild(el.firstChild);
    el.scrollTop = el.scrollHeight;
  }

  function printPrompt() {
    const st = calcStats(state);
    const fsmLabel = state.fsm === "COMBAT" ? "교전중" : state.fsm === "REST" ? "휴식중" : "평상";
    log(`<${fsmLabel} | 기혈 ${state.hp}/${st.maxHp} · 내공 ${state.mp}/${st.maxMp} · 공 ${st.atk} 방 ${st.def} · 은량 ${state.silver}냥>`, "line-prompt");
  }

  function stopRest() {
    if (restTimer) { clearInterval(restTimer); restTimer = null; }
    if (state.fsm === "REST") state.fsm = "IDLE";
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

  function getWorldPos(id) {
    const r = ROOMS[id], reg = REGIONS[r.region];
    return { wx:reg.ox + r.x * 84, wy:reg.oy + r.y * 56 };
  }

  function renderMinimap() {
    const svg = document.getElementById("minimap");
    const cur = ROOMS[state.roomId], curPos = getWorldPos(state.roomId);
    const visited = new Set(state.visitedRooms), edges = new Set(state.visitedEdges);
    const adjUnknown = new Set(Object.values(cur.exits).filter((id) => !visited.has(id)));
    const parts = [];
    for (const [, reg] of Object.entries(REGIONS)) {
      parts.push(`<text x="${reg.ox - curPos.wx}" y="${reg.oy - curPos.wy - 128}" text-anchor="middle" fill="${reg.color}" font-size="11" opacity="0.75">[${reg.name}]</text>`);
    }
    for (const [id, r] of Object.entries(ROOMS)) {
      const p1 = getWorldPos(id);
      for (const destId of Object.values(r.exits)) {
        const key = [id, destId].sort().join("--");
        const isTraveled = edges.has(key), isAdj = id === state.roomId || destId === state.roomId;
        if (!isTraveled && !isAdj) continue;
        const p2 = getWorldPos(destId), cross = ROOMS[destId].region !== r.region;
        parts.push(`<line x1="${p1.wx - curPos.wx}" y1="${p1.wy - curPos.wy}" x2="${p2.wx - curPos.wx}" y2="${p2.wy - curPos.wy}" stroke="${isTraveled ? (cross ? "#fbbf24" : "#38bdf8") : "#30363d"}" stroke-width="${cross ? 2.4 : 1.6}" ${isTraveled ? "" : 'stroke-dasharray="4 4"'} />`);
      }
    }
    for (const [id, r] of Object.entries(ROOMS)) {
      const isCur = id === state.roomId, isVis = visited.has(id), isUnk = adjUnknown.has(id);
      if (!isVis && !isUnk) continue;
      const p = getWorldPos(id), x = p.wx - curPos.wx, y = p.wy - curPos.wy;
      parts.push(`<g class="node" data-id="${id}" style="cursor:pointer"><rect x="${x - 36}" y="${y - 14}" width="72" height="28" rx="5" fill="${isCur ? "#1f3a5f" : "#161b22"}" stroke="${isCur ? "#fbbf24" : isVis ? REGIONS[r.region].color : "#484f58"}" stroke-width="${isCur ? 2.4 : 1.4}" ${isUnk ? 'stroke-dasharray="3 3"' : ""} /><text x="${x}" y="${y + 4}" text-anchor="middle" fill="${isCur ? "#fbbf24" : isVis ? "#e6edf3" : "#8b949e"}" font-size="10">${isUnk ? "?" : r.name}</text></g>`);
    }
    svg.innerHTML = parts.join("");
    svg.querySelectorAll(".node").forEach((n) => n.addEventListener("click", () => {
      const destId = n.dataset.id;
      const entry = Object.entries(cur.exits).find(([, d]) => d === destId);
      if (entry) exec(entry[0]); else if (destId === state.roomId) exec("봐");
    }));
  }

  function getQuestStatus() {
    const next = REALMS[state.realmId + 1];
    if (!next) return "최고 경지(자연경) 달성";
    if (!next.quest) return `다음 돌파: ${next.name} (수련치 ${next.reqExp} 필요)`;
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

    document.getElementById("hdr-room").textContent = r.name;
    const sectEl = document.getElementById("hdr-sect");
    sectEl.textContent = sect.name;
    sectEl.className = sect.side === "ortho" ? "badge-ortho" : sect.side === "evil" ? "badge-evil" : "line-muted";
    document.getElementById("hdr-realm").textContent = realm.name;
    document.getElementById("hdr-silver").textContent = `은량 ${state.silver}냥`;

    const fsmEl = document.getElementById("hdr-fsm");
    fsmEl.textContent = state.fsm === "COMBAT" ? "교전중" : state.fsm === "REST" ? "휴식중" : "평상";
    fsmEl.className = `badge-fsm fsm-${state.fsm}`;

    document.getElementById("bar-hp").style.width = `${(state.hp / st.maxHp) * 100}%`;
    document.getElementById("bar-mp").style.width = `${(state.mp / st.maxMp) * 100}%`;
    document.getElementById("bar-exp").style.width = `${next ? Math.min(100, (state.exp / next.reqExp) * 100) : 100}%`;
    document.getElementById("txt-hp").textContent = `${state.hp}/${st.maxHp}`;
    document.getElementById("txt-mp").textContent = `${state.mp}/${st.maxMp}`;
    document.getElementById("txt-exp").textContent = next ? `${state.exp}/${next.reqExp}` : "최고경지";

    const eqSummary = `공 ${st.atk} · 방 ${st.def} · 회피 ${Math.round(st.dodge * 100)}% · 보험 ${state.insuranceCount}회`;
    document.getElementById("txt-equip").textContent = `전투력: ${eqSummary}`;
    document.getElementById("txt-quest").textContent = getQuestStatus();
    document.getElementById("txt-coord").textContent = `${REGIONS[r.region].name} (${r.x}, ${r.y})`;
    renderMinimap();
  }

  function handlePlayerDeath() {
    stopRest();
    state.fsm = "IDLE";
    const st = calcStats(state);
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
      const keys = Object.keys(state.inventory);
      for (let i = 0; i < Math.min(2, keys.length); i++) {
        const k = pick(keys);
        if (removeItem(k, 1)) dropped.push(k);
      }
      state.roomId = "ly_inn";
      state.hp = Math.max(1, Math.round(st.maxHp * 0.3));
      state.mp = Math.round(st.maxMp * 0.3);
      log(`✖ 표국보험이 없어 은량 ${lostSilver}냥${dropped.length ? `과 소지품(${dropped.join(", ")})` : ""}을(를) 잃고 낙양 객잔에서 깨어났습니다.`, "line-combat");
      log("  (팁: 남쪽 [낙양 표국]에서 '입금 200'으로 보험에 들어 두세요.)", "line-muted");
    }
    describeRoom(false);
  }

  function describeRoom(triggerAggro = true) {
    tickRespawns();
    const r = ROOMS[state.roomId];
    const alive = (roomEnemies[state.roomId] || []).filter((e) => e.hp > 0);
    log(`[${REGIONS[r.region].name} · ${r.name}] ${r.desc}`);
    log(`출구: ${Object.keys(r.exits).join(" ")}`, "line-muted");
    if (alive.length) {
      const first = MONSTERS[alive[0].mId];
      log(`${first.name}${josa(first.name, ["이", "가"])} 땅에 침을 탁 뱉으며 살기를 드러냅니다. (총 ${alive.length}명)`, "line-combat");
      alive.forEach((e) => {
        const m = MONSTERS[e.mId];
        const pTag = m.isBoss ? (e.phase2 ? " [2페이즈 각성!]" : " [1페이즈]") : "";
        log(`  ${e.slot}. ${m.name}${pTag} [권장:${REALMS[m.tier].name}] (기혈 ${e.hp}/${m.hp})`, m.isBoss ? "line-purple" : "line-combat");
      });
      const agg = triggerAggro ? alive.filter((e) => MONSTERS[e.mId].aggressive).slice(0, 2) : [];
      if (agg.length) {
        stopRest();
        state.fsm = "COMBAT";
        const st = calcStats(state);
        const pre = agg.reduce((acc, e) => acc + Math.max(1, Math.round(MONSTERS[e.mId].atk * 0.22 - st.def * 0.15)), 0);
        state.hp = Math.max(0, state.hp - pre);
        const names = agg.map((e) => `${e.slot}.${MONSTERS[e.mId].name}`).join(", ");
        log(`▲ ${names}이(가) 당신을 발견하고 먼저 덤벼듭니다! (HP -${pre})`, "line-combat");
        if (state.hp <= 0) { handlePlayerDeath(); return; }
      }
    } else if (state.fsm === "COMBAT") {
      state.fsm = "IDLE";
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
  function gainMastery(id, amt) {
    const st = state.skills[id], sk = SKILLS[id];
    if (!st || !st.unlocked || st.star >= 10) return;
    const prevForms = unlockedForms(sk, st.star).length;
    st.mastery += amt;
    while (st.mastery >= 100 && st.star < 10) {
      st.mastery -= 100;
      st.star += 1;
      log(`★ ${sk.name} 숙련도가 ${st.star}성에 도달했습니다!`, "line-gold");
    }
    const nowForms = unlockedForms(sk, st.star).length;
    if (nowForms > prevForms) {
      const nf = unlockedForms(sk, st.star)[nowForms - 1];
      log(`✦ 새 초식 해금! ${sk.name} [${nf.name}]을(를) 익혔습니다!`, "line-gold");
    }
  }

  function calcExpWithPenalty(baseExp, mobTier) {
    const diff = state.realmId - mobTier;
    let mult = 1.0;
    let note = "";
    if (diff >= 3) { mult = 0.15; note = " (경지 차이 감쇠 15%)"; }
    else if (diff === 2) { mult = 0.35; note = " (경지 차이 감쇠 35%)"; }
    else if (diff === 1) { mult = 0.70; note = " (하위 적 70%)"; }
    else if (diff < 0) { mult = 1.0 + Math.min(0.45, Math.abs(diff) * 0.15); note = " (강적 보너스)"; }
    return { exp: Math.max(1, Math.round(baseExp * mult)), note };
  }

  function runEnemyCounter(roomId) {
    const alive = (roomEnemies[roomId] || []).filter((e) => e.hp > 0);
    if (!alive.length) {
      state.fsm = "IDLE";
      return;
    }
    const pStats = calcStats(state);
    // 동시 반격 상한 3명 (최대 10마리 방에서도 즉사 방지)
    const attackers = alive.slice(0, 3);
    for (let idx = 0; idx < attackers.length; idx++) {
      const e = attackers[idx];
      const m = MONSTERS[e.mId];
      e.turn += 1;
      if (m.isBoss && !e.phase2 && e.hp <= m.hp * 0.5) {
        e.phase2 = true;
        log("⚡ [2페이즈 각성] 천겁 마존의 눈동자가 핏빛으로 물들며 하늘에서 검은 겁뢰가 쏟아집니다!", "line-purple");
      }
      if (m.isBoss && e.phase2 && e.turn % 3 === 0) {
        const heal = Math.round(m.hp * 0.08);
        e.hp = Math.min(m.hp, e.hp + heal);
        log(`천겁 마존 [마기흡수] ${pick(SOUND_POOL.qi)}! 기혈 +${heal} (${e.hp}/${m.hp})`, "line-purple");
        continue;
      }
      const part = pick(PARTS);
      if (Math.random() < pStats.dodge) {
        log(`${e.slot}.${m.name}${josa(m.name, ["이", "가"])} ${part}${josa(part, ["을", "를"])} 노렸으나 ${pick(SOUND_POOL.miss)} 몸을 틀어 피했습니다!`, "line-miss");
        continue;
      }
      const mult = m.isBoss && e.phase2 ? 0.68 : 0.42;
      const rawDmg = m.atk * mult;
      const dmg = Math.max(1, Math.round(rawDmg - pStats.def * 0.45));
      state.hp = Math.max(0, state.hp - dmg);
      const inten = describeIntensity(dmg, pStats.maxHp);
      const sfx = pick(SOUND_POOL[m.sound] || SOUND_POOL.palm);
      const tag = idx > 0 ? "▲ 협공! " : "";
      log(`${tag}${e.slot}.${m.name}${josa(m.name, ["이", "가"])} ${sfx} ${part}${josa(part, ["을", "를"])} ${inten.label} 때렸습니다! (HP -${dmg})`, m.isBoss && e.phase2 ? "line-purple" : inten.cls);

      if (state.hp <= 0) {
        handlePlayerDeath();
        return;
      }
    }
    if (alive.length > 1) {
      log(`(잔여 적 ${alive.length}명 — 번호 지정: 공격 2 / 광역: 시전 진기 전체 / 이탈: 도망)`, "line-muted");
    }
  }

  function castSkill(argText) {
    tickRespawns();
    const parts = argText.trim().split(/\s+/).filter(Boolean);
    const sk = findSkill(parts[0] || "");
    if (!sk) return log("무공을 찾지 못했습니다. '무공' 명령으로 보유 무공을 확인하세요.", "line-muted");

    const st = state.skills[sk.id];
    if (!st || !st.unlocked) {
      return log(`[${sk.name}]은(는) 아직 익히지 못했습니다. 비급을 얻어 '연독'하세요.`, "line-muted");
    }

    // FSM 제한: 교전 중 운기조식 차단!
    if (sk.type === "heal" && state.fsm === "COMBAT") {
      return log("✖ 교전 중에는 기맥이 흐트러져 운기조식을 펼칠 수 없습니다! 약을 복용하거나 '도망'하세요.", "line-combat");
    }
    if (state.fsm === "REST") {
      return log("앉아 쉬는 중에는 무공을 펼칠 수 없습니다. 먼저 '일어나'를 입력하세요.", "line-muted");
    }

    const forceAll = parts.includes("전체") || parts.includes("광역");
    const slotArg = Number(parts.find((p) => /^\d+$/.test(p)));

    const forms = unlockedForms(sk, st.star);
    const form = forms[st.formCursor % forms.length] || forms[0];
    st.formCursor = (st.formCursor + 1) % forms.length;

    const now = Date.now(), rem = (cooldowns[sk.id] || 0) - now;
    if (rem > 0) return log(`${sk.name} 조식 중입니다. (${(rem / 1000).toFixed(1)}초)`, "line-muted");
    const mpCost = form.mp ?? sk.mpCost;
    if (state.mp < mpCost) return log(`내공이 부족합니다. (소모 ${mpCost})`, "line-muted");

    const sect = SECTS[state.sect] || SECTS.none;
    const pStats = calcStats(state);
    state.mp -= mpCost;
    cooldowns[sk.id] = now + sk.cooldownMs;

    if (sk.type === "heal") {
      const mult = sect.healMult * (st.star >= 10 ? 1.15 : st.star >= 6 ? 1.05 : 1.0);
      const hpG = Math.round((form.hp + st.star * 10) * mult);
      const mpG = Math.round((form.mpGain + st.star * 12) * mult);
      state.hp = Math.min(pStats.maxHp, state.hp + hpG);
      state.mp = Math.min(pStats.maxMp, state.mp + mpG);
      gainMastery(sk.id, 24);
      log(`${sk.name} [${form.name}] ${form.text} ${pick(SOUND_POOL.qi)}! (기혈 +${hpG}, 내공 +${mpG})`, "line-heal");
      return;
    }

    const roomId = state.roomId;
    const alive = (roomEnemies[roomId] || []).filter((e) => e.hp > 0);
    if (!alive.length) {
      gainMastery(sk.id, 10);
      return log(`허공에 ${sk.name} [${form.name}]을(를) 펼쳤습니다. ${pick(SOUND_POOL[sk.sound])}`, "line-muted");
    }

    state.fsm = "COMBAT";
    const aoeLimit = forceAll ? Math.max(form.aoe, 3) : (form.aoe ?? sk.baseAoe ?? 1);
    let targets = [];
    if (aoeLimit >= 99) {
      targets = alive;
    } else {
      const main = alive.find((e) => e.slot === slotArg) || alive[0];
      const extras = alive.filter((e) => e.slot !== main.slot).slice(0, Math.max(0, aoeLimit - 1));
      targets = [main, ...extras];
    }

    const alignMult = (sk.align === sect.side || sk.align === "both") ? 1.2 : 1.0;
    const tierMult = st.star >= 10 ? 1.15 : st.star >= 6 ? 1.05 : 1.0;
    const aoePenalty = targets.length > 1 ? 0.82 : 1.0;

    gainMastery(sk.id, 28);
    if (targets.length > 1) {
      log(`✦ [범위 ${targets.length}체] ${sk.name} [${form.name}] ${form.text} ${pick(SOUND_POOL[sk.sound])}!!`, "line-gold");
    }

    let totalExp = 0, totalSilver = 0;
    targets.forEach((e) => {
      const m = MONSTERS[e.mId];
      const part = pick(PARTS);
      if (Math.random() < 0.08) {
        log(`당신이 ${e.slot}.${m.name}의 ${part}${josa(part, ["을", "를"])} 겨눴으나 ${pick(SOUND_POOL.miss)} 빗나갔습니다.`, "line-miss");
        return;
      }
      const dmg = Math.round((form.power + st.star * 9 + pStats.atk) * sect.atkMult * alignMult * tierMult * aoePenalty);
      e.hp = Math.max(0, e.hp - dmg);
      const inten = describeIntensity(dmg, m.hp);
      const sfx = pick(SOUND_POOL[sk.sound]);
      log(`당신이 ${sk.name}(${form.name})으로 ${e.slot}.${m.name}${josa(m.name, ["을", "를"])} ${inten.label} 때렸습니다! ${sfx} (-${dmg})`, inten.cls);

      if (e.hp === 0) {
        e.respawnAt = Date.now() + 12000;
        state.kills[e.mId] = (state.kills[e.mId] || 0) + 1;
        const { exp, note } = calcExpWithPenalty(m.exp, m.tier);
        totalExp += exp;
        totalSilver += m.silver;
        log(`  └ ${e.slot}.${m.name} 쓰러짐! (수련 +${exp}${note}, 은량 +${m.silver}냥)`, "line-gold");

        // 드랍 굴림
        const looted = [];
        for (const d of (m.drops || [])) {
          if (Math.random() < d.chance) {
            addItem(d.item, 1);
            looted.push(d.item);
          }
        }
        if (looted.length) {
          log(`  ★ 전리품 획득: ${looted.join(", ")}`, "line-loot");
        }
      }
    });

    if (totalExp || totalSilver) {
      state.exp += totalExp;
      state.silver += totalSilver;
    }

    const remain = (roomEnemies[roomId] || []).filter((e) => e.hp > 0);
    if (remain.length) {
      runEnemyCounter(roomId);
    } else {
      state.fsm = "IDLE";
      log("✦ 주위의 적을 모두 정리하여 교전이 종료되었습니다.", "line-heal");
    }
  }

  function useItem(name) {
    const it = ITEMS[name];
    if (!it) return log(`'${name}'은(는) 알 수 없는 물품입니다.`, "line-muted");
    if ((state.inventory[name] || 0) <= 0) return log(`${name}${josa(name, ["이", "가"])} 소지품에 없습니다.`, "line-muted");

    const pStats = calcStats(state);
    if (it.type === "medicine") {
      const mult = (SECTS[state.sect] || SECTS.none).healMult;
      removeItem(name, 1);
      const hpG = Math.round(it.hp * mult), mpG = Math.round(it.mp * mult);
      state.hp = Math.min(pStats.maxHp, state.hp + hpG);
      state.mp = Math.min(pStats.maxMp, state.mp + mpG);
      log(`${name} 복용! 음음음— 기혈 +${hpG}, 내공 +${mpG}`, "line-heal");
    } else if (it.type === "elixir") {
      removeItem(name, 1);
      state.permHp += it.permHp || 0;
      state.permMp += it.permMp || 0;
      const ns = calcStats(state);
      state.hp = Math.min(ns.maxHp, state.hp + (it.permHp || 0));
      state.mp = Math.min(ns.maxMp, state.mp + (it.permMp || 0));
      log(`★ ${name} 복용! 단전에 영기가 스며들어 최대기혈 +${it.permHp}, 최대내공 +${it.permMp} 영구 상승!`, "line-gold");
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
    if (state.fsm === "COMBAT") return log("✖ 교전 중에는 비급을 연독할 수 없습니다.", "line-combat");

    const sk = SKILLS[it.skillId];
    const st = state.skills[it.skillId];
    removeItem(name, 1);
    if (!st.unlocked) {
      st.unlocked = true;
      st.star = 1;
      st.mastery = 0;
      log(`✦ [${name}]을(를) 연독하여 새 무공 [${sk.name}]을(를) 깨우쳤습니다!`, "line-gold");
    } else {
      log(`✦ [${name}]을(를) 연독하여 [${sk.name}]의 깨달음을 얻었습니다!`, "line-gold");
      gainMastery(it.skillId, it.masteryGain || 100);
    }
  }

  function equipItem(name) {
    const it = ITEMS[name];
    if (!it || it.type !== "equip") return log(`${name}은(는) 착용할 수 있는 장비가 아닙니다.`, "line-muted");
    if ((state.inventory[name] || 0) <= 0) return log(`${name}${josa(name, ["이", "가"])} 소지품에 없습니다.`, "line-muted");

    const prev = state.equip[it.slot];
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
    const r = ROOMS[state.roomId];
    const dirs = Object.keys(r.exits);
    const chosenDir = dirArg && r.exits[dirArg] ? dirArg : pick(dirs);
    if (!chosenDir) return log("도망칠 출구가 없습니다!", "line-combat");

    const pStats = calcStats(state);
    const fleeChance = Math.min(0.88, 0.58 + pStats.dodge);
    if (Math.random() < fleeChance) {
      const nextId = r.exits[chosenDir];
      state.fsm = "IDLE";
      state.roomId = nextId;
      if (!state.visitedRooms.includes(nextId)) state.visitedRooms.push(nextId);
      log(`💨 [${chosenDir}]쪽으로 몸을 날려 가까스로 도망쳤습니다!`, "line-heal");
      describeRoom(false);
    } else {
      log(`✖ [${chosenDir}]쪽으로 도망치려 했으나 발이 묶였습니다!`, "line-combat");
      runEnemyCounter(state.roomId);
    }
  }

  function exec(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    log(`> ${cmd}`, "line-cmd");

    if (cmd === "/비급 개방") {
      stopRest();
      const top = REALMS[REALMS.length - 1];
      state.realmId = top.id; state.exp = top.reqExp; state.silver += 5000;
      state.insuranceCount += 5;
      state.kills = { swordman:1, venom:1, boss:1 };
      for (const id of Object.keys(SKILLS)) state.skills[id] = { unlocked:true, star:10, mastery:100, formCursor:0 };
      addItem("천겁신검", 1); addItem("현천보갑", 1); addItem("태극옥패", 1); addItem("백초환", 5);
      const st = calcStats(state);
      state.hp = st.maxHp; state.mp = st.maxMp;
      log("★ 비급 개방: 자연경 도달, 전 무공(혈천공·강룡십팔장 포함) 10성 극의, 신병/보갑/보험 5회 지급!", "line-gold");
      printPrompt();
    } else if (["북", "남", "동", "서"].includes(cmd)) {
      if (state.fsm === "COMBAT") return log("✖ 교전 중에는 바로 이동할 수 없습니다. '도망'을 시도하세요.", "line-combat");
      if (state.fsm === "REST") return log("쉬는 중에는 이동할 수 없습니다. 먼저 '일어나'를 입력하세요.", "line-muted");
      const r = ROOMS[state.roomId], nextId = r.exits[cmd];
      if (!nextId) return log(`${cmd}쪽으로는 길이 없습니다.`, "line-muted");
      const key = [state.roomId, nextId].sort().join("--");
      if (!state.visitedEdges.includes(key)) state.visitedEdges.push(key);
      state.roomId = nextId;
      if (!state.visitedRooms.includes(nextId)) state.visitedRooms.push(nextId);
      describeRoom(true);
    } else if (cmd === "도망" || cmd.startsWith("도망 ")) {
      attemptFlee(cmd.replace(/^도망\s*/, "").trim());
    } else if (cmd === "쉬어" || cmd === "쉬") {
      if (state.fsm === "COMBAT") return log("✖ 교전 중에는 앉아 쉴 수 없습니다!", "line-combat");
      if (state.fsm === "REST") return log("이미 앉아 쉬고 있습니다. ('일어나'로 기상)", "line-muted");
      state.fsm = "REST";
      log("자세를 낮추고 앉아 호흡을 가다듬습니다... (3초마다 기혈·내공 회복 / '일어나'로 기상)", "line-heal");
      restTimer = setInterval(() => {
        if (state.fsm !== "REST") { stopRest(); return; }
        const st = calcStats(state);
        if (state.hp >= st.maxHp && state.mp >= st.maxMp) {
          stopRest();
          log("기혈과 내공이 가득 차 자연스럽게 일어섰습니다.", "line-heal");
          renderHUD(); save();
          return;
        }
        state.hp = Math.min(st.maxHp, state.hp + Math.max(12, Math.round(st.maxHp * 0.12)));
        state.mp = Math.min(st.maxMp, state.mp + Math.max(12, Math.round(st.maxMp * 0.14)));
        log(`음음음— 휴식 회복 (기혈 ${state.hp}/${st.maxHp}, 내공 ${state.mp}/${st.maxMp})`, "line-heal");
        renderHUD(); save();
      }, 3000);
    } else if (cmd === "일어나" || cmd === "일") {
      if (state.fsm !== "REST") return log("이미 서 있습니다.", "line-muted");
      stopRest();
      log("자리에서 털고 일어섰습니다.", "line-muted");
      printPrompt();
    } else if (cmd === "봐") {
      describeRoom(false);
    } else if (cmd === "비교" || cmd.startsWith("비교 ")) {
      const slot = Number(cmd.replace(/^비교\s*/, "").trim()) || 1;
      const alive = (roomEnemies[state.roomId] || []).filter((e) => e.hp > 0);
      const target = alive.find((e) => e.slot === slot) || alive[0];
      if (!target) return log("비교할 적이 없습니다.", "line-muted");
      const m = MONSTERS[target.mId];
      const diff = state.realmId - m.tier;
      const verdict = diff >= 2 ? "손쉽게 제압할 수 있는 상대" : diff >= 0 ? "비등하거나 해볼 만한 상대" : diff === -1 ? "주의가 필요한 강적" : "무모하게 덤비면 목숨이 위태로운 초강적";
      log(`[실력 비교] ${target.slot}.${m.name} (권장:${REALMS[m.tier].name}, 기혈 ${target.hp}/${m.hp}, 공격 ${m.atk}) → ${verdict}`, "line-gold");
    } else if (cmd === "무공") {
      Object.values(SKILLS).forEach((sk) => {
        const st = state.skills[sk.id];
        if (!st.unlocked) {
          log(`- ${sk.name} [미습득 — 비급 연독 필요]`, "line-muted");
          return;
        }
        const fNames = unlockedForms(sk, st.star).map((f) => f.name).join(" / ");
        log(`- ${sk.name} (${st.star}성, 숙련 ${st.mastery}/100) → 해금: ${fNames}`, "line-gold");
      });
      printPrompt();
    } else if (cmd.startsWith("시전 ")) {
      castSkill(cmd.replace(/^시전\s*/, ""));
      printPrompt();
    } else if (cmd === "공격" || cmd.startsWith("공격 ")) {
      const arg = cmd.replace(/^공격\s*/, "").trim();
      castSkill(arg ? `삼재검법 ${arg}` : "삼재검법");
      printPrompt();
    } else if (cmd === "소지품" || cmd === "가방") {
      const entries = Object.entries(state.inventory);
      if (!entries.length) log("소지품이 비어 있습니다.", "line-muted");
      else {
        log("── 소지품 목록 ──", "line-gold");
        entries.forEach(([k, v]) => log(`- ${k} × ${v} (${ITEMS[k]?.desc || ""})`, ITEMS[k]?.type === "scroll" ? "line-loot" : ""));
      }
    } else if (cmd === "장비") {
      log("── 착용 장비 ──", "line-gold");
      for (const [slot, label] of Object.entries(SLOT_NAMES)) {
        const name = state.equip[slot];
        log(`- [${label}] ${name ? `${name} (${ITEMS[name].desc})` : "없음"}`, name ? "line-loot" : "line-muted");
      }
      printPrompt();
    } else if (cmd.startsWith("입어 ")) {
      equipItem(cmd.replace(/^입어\s*/, "").trim());
      printPrompt();
    } else if (cmd.startsWith("벗어 ")) {
      unequipItem(cmd.replace(/^벗어\s*/, "").trim());
      printPrompt();
    } else if (cmd.startsWith("연독 ")) {
      readScroll(cmd.replace(/^연독\s*/, "").trim());
      printPrompt();
    } else if (cmd.startsWith("먹어 ")) {
      useItem(cmd.replace(/^먹어\s*/, "").trim());
      printPrompt();
    } else if (cmd === "약" || cmd === "금창약") { useItem("금창약"); printPrompt(); }
    else if (cmd === "청심" || cmd === "청심단") { useItem("청심단"); printPrompt(); }
    else if (cmd === "백초" || cmd === "백초환") { useItem("백초환"); printPrompt(); }
    else if (cmd.startsWith("입금 ")) {
      if (!ROOMS[state.roomId].escort) return log("낙양 표국(객잔 남쪽)에서만 보험 입금이 가능합니다.", "line-muted");
      const amt = Math.floor(Number(cmd.replace(/^입금\s*/, "").trim()));
      const unitCost = 100 + state.realmId * 50;
      if (!amt || amt < unitCost) return log(`현재 경지(${REALMS[state.realmId].name}) 표국보험 1회 기준액은 ${unitCost}냥입니다. 예: 입금 ${unitCost}`, "line-muted");
      if (state.silver < amt) return log("은량이 부족합니다.", "line-muted");
      const added = Math.floor(amt / unitCost);
      const spent = added * unitCost;
      state.silver -= spent;
      state.insuranceSilver += spent;
      state.insuranceCount += added;
      log(`★ 표국보험에 ${spent}냥을 입금해 보호 횟수 +${added}회 등록했습니다. (총 ${state.insuranceCount}회)`, "line-gold");
      printPrompt();
    } else if (cmd === "조회") {
      const unitCost = 100 + state.realmId * 50;
      log(`[표국보험 조회] 누적 입금액 ${state.insuranceSilver}냥 | 남은 보호 ${state.insuranceCount}회 | 현재 1회 기준액 ${unitCost}냥`, "line-gold");
    } else if (cmd.startsWith("문파 ")) {
      const pickSide = cmd.replace(/^문파\s*/, "").trim(), r = ROOMS[state.roomId];
      if (pickSide === "정파") {
        if (r.joinSect !== "ortho") return log("화산 장문전에서만 정파 가입이 가능합니다.", "line-muted");
        state.sect = "ortho"; log("화산정파에 입문했습니다! (공격 1.12배, 회복 1.15배)", "line-gold");
      } else if (pickSide === "사파") {
        if (r.joinSect !== "evil") return log("무극단 제단에서만 사파 가입이 가능합니다.", "line-muted");
        state.sect = "evil"; log("무극사파에 입문했습니다! (공격 1.24배, 회복 0.92배)", "line-gold");
      } else log("사용법: 문파 정파 | 문파 사파", "line-muted");
      printPrompt();
    } else if (cmd === "목록") {
      if (!ROOMS[state.roomId].shop) return log("회춘당 전당포에서만 목록을 볼 수 있습니다.", "line-muted");
      SHOP_LIST.forEach((name) => {
        const it = ITEMS[name];
        log(`- ${name}: ${it.price}냥 | ${it.desc}`, "line-gold");
      });
    } else if (cmd.startsWith("구매 ")) {
      if (!ROOMS[state.roomId].shop) return log("회춘당 전당포에서만 구매할 수 있습니다.", "line-muted");
      const name = cmd.replace(/^구매\s*/, "").trim();
      if (!SHOP_LIST.includes(name)) return log("판매 목록에 없는 물품입니다. ('목록' 확인)", "line-muted");
      const it = ITEMS[name];
      if (state.silver < it.price) return log("은량이 부족합니다.", "line-muted");
      state.silver -= it.price;
      addItem(name, 1);
      log(`${name} 1개를 구매했습니다.`, "line-heal");
      printPrompt();
    } else if (cmd.startsWith("판매 ")) {
      if (!ROOMS[state.roomId].shop) return log("회춘당 전당포에서만 판매할 수 있습니다.", "line-muted");
      const name = cmd.replace(/^판매\s*/, "").trim();
      const it = ITEMS[name];
      if (!it || (state.inventory[name] || 0) <= 0) return log("소지품에 해당 물품이 없습니다.", "line-muted");
      const sellPrice = Math.max(5, Math.floor(it.price * 0.5));
      removeItem(name, 1);
      state.silver += sellPrice;
      log(`${name} 1개를 판매해 은량 +${sellPrice}냥을 받았습니다.`, "line-gold");
      printPrompt();
    } else if (cmd === "돌파퀘") {
      log(getQuestStatus(), "line-gold");
    } else if (cmd === "수련") {
      if (state.fsm === "COMBAT") return log("✖ 교전 중에는 수련할 수 없습니다!", "line-combat");
      if (state.fsm === "REST") return log("쉬는 중에는 수련할 수 없습니다. '일어나' 후 시도하세요.", "line-muted");
      const st = calcStats(state);
      const gain = 20 + state.realmId * 18;
      state.exp += gain;
      state.mp = Math.min(st.maxMp, state.mp + 20);
      log(`수련치 +${gain} 획득. 음음음—`, "line-heal");
      printPrompt();
    } else if (cmd === "돌파") {
      if (state.fsm === "COMBAT") return log("✖ 교전 중에는 경지 돌파를 시도할 수 없습니다!", "line-combat");
      const next = REALMS[state.realmId + 1];
      if (!next) return log("이미 최고 경지인 자연경(自然境)입니다.", "line-gold");
      if (state.exp < next.reqExp) return log(`수련치 ${next.reqExp - state.exp} 부족.`, "line-muted");
      if (next.quest) {
        const q = next.quest;
        if ((state.kills[q.killMob] || 0) < 1) return log(`돌파 퀘스트 미완료: ${MONSTERS[q.killMob].name} 1회 격파 필요.`, "line-combat");
        if (state.silver < q.silverCost) return log(`돌파 퀘스트 미완료: 은량 ${q.silverCost}냥 필요.`, "line-combat");
        state.silver -= q.silverCost;
      }
      state.realmId = next.id;
      const st = calcStats(state);
      state.hp = st.maxHp; state.mp = st.maxMp;
      log(`✦ ${next.name} 경지 돌파 성공! (기혈 ${st.maxHp}, 내공 ${st.maxMp})`, "line-gold");
      printPrompt();
    } else {
      log("명령어: 북/남/동/서, 봐, 비교 [번호], 시전 <무공> [번호|전체], 공격 [번호], 도망 [방향], 쉬어/일어나, 소지품, 장비, 입어/벗어/연독/먹어, 목록/구매/판매, 입금/조회, 돌파", "line-muted");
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
    const list = GUIDE[guideCat].filter((x) => !q || (x.name + x.desc + (x.meta || "") + (x.usage || "")).toLowerCase().includes(q));
    body.innerHTML = `<div class="guide-grid">` + list.map((x) => `
      <div class="g-card">
        <b>${x.name}</b>
        <span class="line-muted">${x.side ? `${x.side} · ${x.grade}` : (x.usage || x.meta || "")}</span>
        <div>${x.desc}</div>
        ${guideCat === "skills" ? `<button onclick="window._murimCast('${x.name}')">시전 시도</button>` : ""}
      </div>
    `).join("") + `</div>`;
  }
  window._murimCast = (name) => { setTab("game"); exec(`시전 ${name}`); };

  function setTab(tab) {
    document.getElementById("tab-game").classList.toggle("on", tab === "game");
    document.getElementById("tab-guide").classList.toggle("on", tab === "guide");
    document.getElementById("view-game").classList.toggle("on", tab === "game");
    document.getElementById("view-guide").classList.toggle("on", tab === "guide");
    if (tab === "guide") renderGuide();
  }

  document.getElementById("tab-game").onclick = () => setTab("game");
  document.getElementById("tab-guide").onclick = () => setTab("guide");
  document.querySelectorAll("[data-gcat]").forEach((b) => b.addEventListener("click", () => {
    guideCat = b.dataset.gcat;
    document.querySelectorAll("[data-gcat]").forEach((x) => x.classList.toggle("on", x === b));
    renderGuide();
  }));
  document.getElementById("guide-q").addEventListener("input", (e) => { guideQ = e.target.value; renderGuide(); });
  document.getElementById("cmd-form").addEventListener("submit", (e) => { e.preventDefault(); const inp = document.getElementById("cmd-input"); exec(inp.value); inp.value = ""; });
  document.querySelectorAll(".quick-bar button").forEach((b) => b.addEventListener("click", () => exec(b.dataset.cmd)));
  document.getElementById("btn-skills").onclick = () => exec("무공");
  document.getElementById("btn-equip").onclick = () => exec("장비");
  document.getElementById("btn-bag").onclick = () => exec("소지품");
  document.getElementById("btn-quest").onclick = () => exec("돌파퀘");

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
      stopRest();
      state = mergeSave(parsed); save(); renderHUD();
      log(`세이브 파일을 불러왔습니다. (${APP_VERSION})`, "line-gold");
      describeRoom(false);
    } catch { log("유효하지 않은 세이브 JSON 파일입니다.", "line-combat"); }
  });
  document.getElementById("btn-reset").onclick = () => {
    stopRest();
    localStorage.removeItem(SAVE_KEY);
    state = defaultState(); resetAllEnemies(); cooldowns = {};
    document.getElementById("log").innerHTML = "";
    describeRoom(false); renderHUD();
  };

  resetAllEnemies();
  log(`무림의 꿈 ${APP_VERSION} (파일 분리형 코어: 전투 FSM · 10마리 스폰 · 장비/비급 드랍 · 표국보험) 입장!`, "line-gold");
  describeRoom(false);
  renderHUD();
})();
