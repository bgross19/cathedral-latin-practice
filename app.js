(function () {
  "use strict";

  const D = window.LATIN_DATA;
  const STORAGE_KEY = "cathedral_latin1_practice_v2";
  const LEGACY_STORAGE_KEY = "cathedral_latin1_practice_v1";

  const FILTERS_BY_MODE = {
    declension: [
      { id: "1", label: "1st Declension (F)" },
      { id: "2m", label: "2nd Declension (M)" },
      { id: "2n", label: "2nd Declension (N)" },
      { id: "3c", label: "3rd Cons. Stem" },
      { id: "3i", label: "3rd I-Stem" },
    ],
    conjugation: [
      { id: "1", label: "1st Conj. (-āre)" },
      { id: "2", label: "2nd Conj. (-ēre)" },
      { id: "3", label: "3rd Conj. (-ere)" },
      { id: "4", label: "4th Conj. (-īre)" },
      { id: "irreg", label: "sum, esse" },
    ],
    quickfire: [
      { id: "noun", label: "Nouns (Decl. 1–3)" },
      { id: "active", label: "Present Active" },
      { id: "passive", label: "3rd-Pers. Passive" },
      { id: "imperative", label: "Imperatives" },
    ],
    cases: [
      { id: "all", label: "All Seven Cases + Locative" },
    ],
    context: [
      { id: "ctx-noun", label: "Nouns in Context" },
      { id: "ctx-verb", label: "Verbs in Context" },
      { id: "ctx-trap", label: "Neuter -a & Preposition Traps" },
    ],
    vocab: [
      { id: "v-verbs", label: "Core Verbs & Cap. IX Vocab" },
      { id: "v-passive", label: "Passive Voice & Agent (ā/ab)" },
      { id: "v-syntax", label: "Dative, Prepositions & Negation" },
      { id: "v-inf", label: "Finite Verbs vs. Infinitives" },
    ],
  };

  function defaultProgress() {
    return {
      studentName: "",
      strictMacrons: false,
      activeMissionId: "",
      missionProgress: {},
      totalAttempts: 0,
      totalCorrect: 0,
      chartsCompleted: 0,
      streak: 0,
      bestStreak: 0,
      byCategory: {
        "Declensions 1–3": { attempts: 0, correct: 0 },
        "Conjugations (Pres. Act.)": { attempts: 0, correct: 0 },
        "Quick-Fire Forms": { attempts: 0, correct: 0 },
        "The Seven Cases": { attempts: 0, correct: 0 },
        "Grammar in Context": { attempts: 0, correct: 0 },
        "Core Vocab & Clauses": { attempts: 0, correct: 0 },
      },
      missedLog: [],
    };
  }

  function loadProgress() {
    const def = defaultProgress();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const merged = Object.assign({}, def, parsed);
        merged.byCategory = Object.assign({}, def.byCategory, parsed.byCategory || {});
        merged.missionProgress = Object.assign({}, parsed.missionProgress || {});
        return merged;
      }
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        def.studentName = legacy.studentName || "";
        def.strictMacrons = Boolean(legacy.strictMacrons);
      }
    } catch (_e) {
      // ignore storage errors in restricted iframes
    }
    return def;
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    } catch (_e) {
      // ignore storage errors in restricted iframes
    }
  }

  const state = {
    mode: "declension",
    filters: {
      declension: new Set(["1", "2m", "2n", "3c", "3i"]),
      conjugation: new Set(["1", "2", "3", "4", "irreg"]),
      quickfire: new Set(["noun", "active", "passive", "imperative"]),
      cases: new Set(["all"]),
      context: new Set(["ctx-noun", "ctx-verb", "ctx-trap"]),
      vocab: new Set(["v-verbs", "v-passive", "v-syntax", "v-inf"]),
    },
    currentPrompt: null,
    checkedCurrent: false,
    revealedCurrent: false,
    lastFocusedInput: null,
    progress: loadProgress(),
  };

  function pickRandom(arr, excludeId) {
    if (!arr.length) return null;
    if (arr.length === 1) return arr[0];
    const pool = excludeId ? arr.filter((x) => x.id !== excludeId) : arr;
    const src = pool.length ? pool : arr;
    return src[Math.floor(Math.random() * src.length)];
  }

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function updateStatsBar() {
    const p = state.progress;
    document.getElementById("statChecked").textContent = String(p.totalAttempts);
    const acc = p.totalAttempts > 0 ? Math.round((p.totalCorrect / p.totalAttempts) * 100) + "%" : "—";
    document.getElementById("statAccuracy").textContent = acc;
    document.getElementById("statStreak").textContent = String(p.streak);
  }

  function getActiveMission() {
    return D.getMissionById(state.progress.activeMissionId);
  }

  function getMissionGoalCount(missionId, goalId) {
    const mp = state.progress.missionProgress[missionId];
    return mp && typeof mp[goalId] === "number" ? mp[goalId] : 0;
  }

  function isMissionComplete(mission) {
    if (!mission) return false;
    return mission.goals.every((g) => getMissionGoalCount(mission.id, g.id) >= g.target);
  }

  function recordMissionCredit(mode, itemFilterTokens) {
    const mission = getActiveMission();
    if (!mission) return;
    if (!state.progress.missionProgress[mission.id]) {
      state.progress.missionProgress[mission.id] = {};
    }
    const mp = state.progress.missionProgress[mission.id];
    const tokens = Array.isArray(itemFilterTokens) ? itemFilterTokens : [itemFilterTokens];

    mission.goals.forEach((g) => {
      if (g.mode !== mode) return;
      const matchesFilter = g.filters.includes("all") || tokens.some((t) => g.filters.includes(t));
      if (!matchesFilter) return;
      const cur = mp[g.id] || 0;
      if (cur < g.target) {
        mp[g.id] = cur + 1;
      }
    });
    saveProgress();
    renderMissionBar();
  }

  function applyModeAndFilters(mode, filterList) {
    state.mode = mode;
    if (Array.isArray(filterList) && filterList.length) {
      state.filters[mode] = new Set(filterList);
    }
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-mode") === mode);
    });
    renderFilters();
    renderMissionBar();
    nextPrompt();
  }

  function activateMission(idOrCode, jumpToGoal) {
    const mission = D.getMissionById(idOrCode);
    if (!mission) {
      state.progress.activeMissionId = "";
      saveProgress();
      renderMissionBar();
      return false;
    }
    state.progress.activeMissionId = mission.id;
    saveProgress();
    renderMissionBar();
    if (jumpToGoal) {
      const nextGoal = mission.goals.find((g) => getMissionGoalCount(mission.id, g.id) < g.target) || mission.goals[0];
      if (nextGoal) applyModeAndFilters(nextGoal.mode, nextGoal.filters);
    }
    return true;
  }

  function renderMissionBar() {
    const bar = document.getElementById("missionBar");
    const badge = document.getElementById("missionBadge");
    const heading = document.getElementById("missionHeading");
    const sub = document.getElementById("missionSub");
    const checklist = document.getElementById("missionChecklist");
    const select = document.getElementById("missionSelect");
    const codeInput = document.getElementById("missionCodeInput");

    const mission = getActiveMission();
    select.value = mission ? mission.id : "";
    if (mission) codeInput.value = mission.code;

    if (!mission) {
      bar.classList.remove("is-complete");
      badge.textContent = "Free Practice";
      heading.textContent = "Select your email Mission Code (e.g., T3-D1) or practice freely";
      sub.textContent = "";
      checklist.innerHTML = "";
      return;
    }

    const doneAll = isMissionComplete(mission);
    bar.classList.toggle("is-complete", doneAll);
    badge.textContent = doneAll ? `${mission.code} • COMPLETE ✓` : `Mission ${mission.code}`;
    heading.textContent = mission.title;
    sub.textContent = doneAll
      ? "All mission targets completed! Click Progress Report → Copy Report for Canvas to submit."
      : mission.subtitle + " (Click any goal pill below to jump straight to that drill.)";

    checklist.innerHTML = mission.goals
      .map((g) => {
        const cur = Math.min(getMissionGoalCount(mission.id, g.id), g.target);
        const done = cur >= g.target;
        const isCurrentMode = state.mode === g.mode;
        return `<button type="button" class="goal-pill ${done ? "done" : ""} ${isCurrentMode ? "active-goal" : ""}" data-goal-id="${escHtml(g.id)}">
          <span>${done ? "✓" : "•"} ${escHtml(g.label)}</span>
          <span class="goal-count">${cur}/${g.target}</span>
        </button>`;
      })
      .join("");

    checklist.querySelectorAll(".goal-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const gid = btn.getAttribute("data-goal-id");
        const goal = mission.goals.find((x) => x.id === gid);
        if (goal) applyModeAndFilters(goal.mode, goal.filters);
      });
    });
  }

  function recordOutcome(category, isCorrect, missLabel) {
    const p = state.progress;
    p.totalAttempts += 1;
    if (isCorrect) {
      p.totalCorrect += 1;
      p.streak += 1;
      if (p.streak > p.bestStreak) p.bestStreak = p.streak;
    } else {
      p.streak = 0;
      if (missLabel) {
        p.missedLog.unshift(missLabel);
        if (p.missedLog.length > 15) p.missedLog.length = 15;
      }
    }
    if (!p.byCategory[category]) p.byCategory[category] = { attempts: 0, correct: 0 };
    p.byCategory[category].attempts += 1;
    if (isCorrect) p.byCategory[category].correct += 1;
    saveProgress();
    updateStatsBar();
  }

  function showFeedback(kind, htmlMsg) {
    const el = document.getElementById("feedbackBanner");
    el.className = "feedback-banner show " + kind;
    el.innerHTML = htmlMsg;
  }

  function clearFeedback() {
    const el = document.getElementById("feedbackBanner");
    el.className = "feedback-banner";
    el.innerHTML = "";
  }

  function renderFilters() {
    const row = document.getElementById("filterRow");
    const defs = FILTERS_BY_MODE[state.mode];
    const activeSet = state.filters[state.mode];
    row.innerHTML =
      '<span class="filter-label">Topic Filter:</span>' +
      defs
        .map((f) => {
          const isOn = activeSet.has(f.id);
          return `<button type="button" class="chip ${isOn ? "active" : ""}" data-filter="${f.id}">${escHtml(f.label)}</button>`;
        })
        .join("");

    row.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fid = btn.getAttribute("data-filter");
        if (state.mode === "cases") return;
        const set = state.filters[state.mode];
        if (set.has(fid)) {
          if (set.size > 1) set.delete(fid);
        } else {
          set.add(fid);
        }
        renderFilters();
        nextPrompt();
      });
    });
  }

  function buildDeclensionPrompt() {
    const allowed = state.filters.declension;
    const pool = D.NOUNS.filter((n) => allowed.has(n.decl));
    const prevId = state.currentPrompt && state.currentPrompt.kind === "declension" ? state.currentPrompt.noun.id : null;
    const noun = pickRandom(pool, prevId);
    const forms = D.declineNoun(noun);
    return { kind: "declension", noun, forms };
  }

  function buildConjugationPrompt() {
    const allowed = state.filters.conjugation;
    const pool = D.VERBS.filter((v) => allowed.has(v.conj));
    const prevId = state.currentPrompt && state.currentPrompt.kind === "conjugation" ? state.currentPrompt.verb.id : null;
    const verb = pickRandom(pool, prevId);
    const forms = D.conjugatePresentActive(verb);
    return { kind: "conjugation", verb, forms };
  }

  function buildQuickFirePrompt() {
    const activeTypes = Array.from(state.filters.quickfire);
    const chosenType = activeTypes[Math.floor(Math.random() * activeTypes.length)];

    if (chosenType === "noun") {
      const noun = pickRandom(D.NOUNS);
      const decl = D.declineNoun(noun);
      const caseIdx = Math.floor(Math.random() * 5);
      const num = Math.random() < 0.5 ? "sg" : "pl";
      const expected = decl[num][caseIdx];
      return {
        kind: "quickfire",
        subKind: "noun",
        badge: `${noun.label}`,
        heading: `${noun.nomSg}, ${noun.genSg} (${noun.gender})`,
        gloss: noun.gloss,
        ask: `Give the <strong>${D.CASES[caseIdx]} ${num === "sg" ? "Singular" : "Plural"}</strong> form:`,
        expected,
        explain: `${noun.nomSg} (${noun.label}) → ${D.CASES[caseIdx]} ${num === "sg" ? "sg." : "pl."} = <strong>${expected}</strong>.`,
      };
    }

    if (chosenType === "active") {
      const verb = pickRandom(D.VERBS);
      const forms = D.conjugatePresentActive(verb);
      const pIdx = Math.floor(Math.random() * 6);
      const expected = forms[pIdx];
      return {
        kind: "quickfire",
        subKind: "active",
        badge: `${verb.label} • Present Active`,
        heading: `${verb.firstPP}, ${verb.inf}`,
        gloss: verb.gloss,
        ask: `Give the <strong>${D.PERSONS[pIdx].label}</strong> Present Active Indicative form:`,
        expected,
        explain: `${verb.firstPP}, ${verb.inf} (${D.PERSONS[pIdx].label}) = <strong>${expected}</strong>.`,
      };
    }

    if (chosenType === "passive") {
      const pool = D.VERBS.filter((v) => v.passiveOk);
      const verb = pickRandom(pool);
      const pass = D.getPresentPassive3rd(verb);
      const isSg = Math.random() < 0.5;
      const expected = isSg ? pass.sg3 : pass.pl3;
      return {
        kind: "quickfire",
        subKind: "passive",
        badge: `${verb.label} • Present Passive`,
        heading: `${verb.firstPP}, ${verb.inf}`,
        gloss: verb.gloss,
        ask: `Give the <strong>${isSg ? "3rd Singular" : "3rd Plural"} Present Passive</strong> form:`,
        expected,
        explain: `Passive 3rd ${isSg ? "sg. (-tur)" : "pl. (-ntur)"} of ${verb.inf} = <strong>${expected}</strong>.`,
      };
    }

    const pool = D.VERBS.filter((v) => v.conj !== "irreg");
    const verb = pickRandom(pool);
    const imp = D.getImperative(verb);
    const isSg = Math.random() < 0.5;
    const expected = isSg ? imp.sg : imp.pl;
    return {
      kind: "quickfire",
      subKind: "imperative",
      badge: `${verb.label} • Imperative Command`,
      heading: `${verb.firstPP}, ${verb.inf}`,
      gloss: verb.gloss,
      ask: `Give the <strong>Present Imperative ${isSg ? "Singular (1 person)" : "Plural (2+ people)"}</strong>:`,
      expected,
      explain: `Imperative ${isSg ? "singular" : "plural"} of ${verb.inf} = <strong>${expected}!</strong>`,
    };
  }

  function buildCasePrompt() {
    const prevId = state.currentPrompt && state.currentPrompt.kind === "cases" ? state.currentPrompt.q.id : null;
    const q = pickRandom(D.CASE_QUESTIONS, prevId);
    return { kind: "cases", q, answered: false };
  }

  function buildContextPrompt() {
    const allowed = state.filters.context;
    let pool = D.CONTEXT_ITEMS.filter((item) => item.tags.some((t) => allowed.has(t)));
    if (!pool.length) pool = D.CONTEXT_ITEMS;
    const prevId = state.currentPrompt && state.currentPrompt.kind === "context" ? state.currentPrompt.item.id : null;
    const item = pickRandom(pool, prevId);
    return { kind: "context", item };
  }

  function buildVocabPrompt() {
    const allowed = state.filters.vocab;
    let pool = D.VOCAB_CLAUSE_ITEMS.filter((q) => allowed.has(q.category));
    if (!pool.length) pool = D.VOCAB_CLAUSE_ITEMS;
    const prevId = state.currentPrompt && state.currentPrompt.kind === "vocab" ? state.currentPrompt.q.id : null;
    const q = pickRandom(pool, prevId);
    return { kind: "vocab", q, answered: false };
  }

  function bindInputTracking() {
    document.querySelectorAll(".cell-input").forEach((inp) => {
      inp.addEventListener("focus", () => {
        state.lastFocusedInput = inp;
      });
      inp.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          const checkBtn = document.getElementById("checkBtn");
          if (checkBtn) checkBtn.click();
        }
      });
    });
  }

  function renderSelectOptions(options) {
    return ['<option value="">— Choose —</option>']
      .concat(options.map((opt) => `<option value="${escHtml(opt)}">${escHtml(opt)}</option>`))
      .join("");
  }

  function renderStage() {
    clearFeedback();
    state.checkedCurrent = false;
    state.revealedCurrent = false;
    state.lastFocusedInput = null;
    const stage = document.getElementById("drillStage");
    const actionBar = document.getElementById("actionBar");
    const p = state.currentPrompt;

    if (p.kind === "declension") {
      const n = p.noun;
      const rows = D.CASES.map((cName, idx) => `
        <tr>
          <td class="row-label">${escHtml(cName)}</td>
          <td><input class="cell-input" data-key="sg-${idx}" autocomplete="off" autocapitalize="none" spellcheck="false" /></td>
          <td><input class="cell-input" data-key="pl-${idx}" autocomplete="off" autocapitalize="none" spellcheck="false" /></td>
        </tr>`).join("");

      stage.innerHTML = `
        <div class="prompt-banner">
          <div>
            <p class="prompt-meta">${escHtml(n.label)}</p>
            <p class="prompt-word">${escHtml(n.nomSg)}, ${escHtml(n.genSg)} (${escHtml(n.gender)}) <span class="prompt-gloss">— ${escHtml(n.gloss)}</span></p>
          </div>
          <span style="font-size:0.82rem; color:var(--muted);">Decline all 10 forms (≥8/10 for Mission credit)</span>
        </div>
        <table class="grid-table">
          <thead><tr><th>Case</th><th>Singular</th><th>Plural</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>`;

      actionBar.innerHTML = `
        <div class="btn-group">
          <button type="button" class="btn btn-primary" id="checkBtn">Check Answers</button>
          <button type="button" class="btn" id="hintBtn">Hint (1 Cell)</button>
          <button type="button" class="btn" id="keyBtn">Show Key</button>
        </div>
        <button type="button" class="btn" id="nextBtn">Next Noun →</button>`;

      bindInputTracking();
      const firstInp = stage.querySelector("input");
      if (firstInp) {
        state.lastFocusedInput = firstInp;
        firstInp.focus();
      }

      document.getElementById("checkBtn").addEventListener("click", checkDeclension);
      document.getElementById("hintBtn").addEventListener("click", hintOneCell);
      document.getElementById("keyBtn").addEventListener("click", showDeclensionKey);
      document.getElementById("nextBtn").addEventListener("click", nextPrompt);
      return;
    }

    if (p.kind === "conjugation") {
      const v = p.verb;
      const rows = [0, 1, 2].map((i) => `
        <tr>
          <td class="row-label">${["1st Person", "2nd Person", "3rd Person"][i]}</td>
          <td><input class="cell-input" data-key="${i}" autocomplete="off" autocapitalize="none" spellcheck="false" /></td>
          <td><input class="cell-input" data-key="${i + 3}" autocomplete="off" autocapitalize="none" spellcheck="false" /></td>
        </tr>`).join("");

      stage.innerHTML = `
        <div class="prompt-banner">
          <div>
            <p class="prompt-meta">${escHtml(v.label)} • Present Active Indicative</p>
            <p class="prompt-word">${escHtml(v.firstPP)}, ${escHtml(v.inf)} <span class="prompt-gloss">— ${escHtml(v.gloss)}</span></p>
          </div>
          <span style="font-size:0.82rem; color:var(--muted);">Conjugate all 6 forms (≥5/6 for Mission credit)</span>
        </div>
        <table class="grid-table">
          <thead><tr><th>Person</th><th>Singular</th><th>Plural</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>`;

      actionBar.innerHTML = `
        <div class="btn-group">
          <button type="button" class="btn btn-primary" id="checkBtn">Check Answers</button>
          <button type="button" class="btn" id="hintBtn">Hint (1 Cell)</button>
          <button type="button" class="btn" id="keyBtn">Show Key</button>
        </div>
        <button type="button" class="btn" id="nextBtn">Next Verb →</button>`;

      bindInputTracking();
      const firstInp = stage.querySelector("input");
      if (firstInp) {
        state.lastFocusedInput = firstInp;
        firstInp.focus();
      }

      document.getElementById("checkBtn").addEventListener("click", checkConjugation);
      document.getElementById("hintBtn").addEventListener("click", hintOneCell);
      document.getElementById("keyBtn").addEventListener("click", showConjugationKey);
      document.getElementById("nextBtn").addEventListener("click", nextPrompt);
      return;
    }

    if (p.kind === "quickfire") {
      stage.innerHTML = `
        <div class="prompt-banner">
          <div>
            <p class="prompt-meta">${escHtml(p.badge)}</p>
            <p class="prompt-word">${escHtml(p.heading)} <span class="prompt-gloss">— ${escHtml(p.gloss)}</span></p>
          </div>
        </div>
        <div class="qf-box">
          <div style="font-size:1rem;">${p.ask}</div>
          <div class="qf-input-row">
            <input class="cell-input" id="qfInput" placeholder="Type the Latin form…" autocomplete="off" autocapitalize="none" spellcheck="false" />
            <button type="button" class="btn btn-primary" id="checkBtn">Check Form</button>
          </div>
        </div>`;

      actionBar.innerHTML = `
        <div class="btn-group">
          <button type="button" class="btn" id="keyBtn">Show Answer</button>
        </div>
        <button type="button" class="btn" id="nextBtn">Next Prompt →</button>`;

      bindInputTracking();
      const qf = document.getElementById("qfInput");
      state.lastFocusedInput = qf;
      qf.focus();

      document.getElementById("checkBtn").addEventListener("click", checkQuickFire);
      document.getElementById("keyBtn").addEventListener("click", () => {
        state.revealedCurrent = true;
        qf.value = p.expected;
        showFeedback("info", p.explain);
      });
      document.getElementById("nextBtn").addEventListener("click", nextPrompt);
      return;
    }

    if (p.kind === "context") {
      const item = p.item;
      const isNoun = item.kind === "noun";
      const col1Label = isNoun ? "1. Declension (1st–3rd)" : "1. Conjugation (1st–4th / Irreg.)";
      const col2Label = isNoun ? "2. Case & Number" : "2. Person, Number & Voice";
      const col3Label = isNoun ? "3. Grammatical Function" : "3. Exact English Translation";
      const col1Opts = isNoun ? D.CONTEXT_DECL_OPTIONS : D.CONTEXT_CONJ_OPTIONS;
      const col2Opts = isNoun ? D.CONTEXT_CASE_NUM_OPTIONS : D.CONTEXT_PNV_OPTIONS;
      const col3Opts = isNoun ? D.CONTEXT_FUNC_OPTIONS : item.meaningOptions;

      stage.innerHTML = `
        <div class="prompt-banner">
          <div>
            <p class="prompt-meta">Grammar in Context • ${isNoun ? "Highlighted Noun" : "Highlighted Verb"} (Cap. ${item.chapter})</p>
            <p class="ctx-sentence">${item.sentenceHtml}</p>
            <p style="margin:6px 0 0 0; font-size:0.84rem; color:var(--muted);">Dictionary entry: <strong>${escHtml(item.lemma)}</strong></p>
          </div>
        </div>
        <div class="ctx-select-grid">
          <div class="ctx-field">
            <label for="ctxCol1">${escHtml(col1Label)}</label>
            <select id="ctxCol1" class="ctx-select">${renderSelectOptions(col1Opts)}</select>
          </div>
          <div class="ctx-field">
            <label for="ctxCol2">${escHtml(col2Label)}</label>
            <select id="ctxCol2" class="ctx-select">${renderSelectOptions(col2Opts)}</select>
          </div>
          <div class="ctx-field">
            <label for="ctxCol3">${escHtml(col3Label)}</label>
            <select id="ctxCol3" class="ctx-select">${renderSelectOptions(col3Opts)}</select>
          </div>
        </div>`;

      actionBar.innerHTML = `
        <div class="btn-group">
          <button type="button" class="btn btn-primary" id="checkBtn">Check Parsing (All 3)</button>
          <button type="button" class="btn" id="keyBtn">Show Answer</button>
        </div>
        <button type="button" class="btn" id="nextBtn">Next Context Item →</button>`;

      document.getElementById("checkBtn").addEventListener("click", checkContextItem);
      document.getElementById("keyBtn").addEventListener("click", showContextKey);
      document.getElementById("nextBtn").addEventListener("click", nextPrompt);
      return;
    }

    if (p.kind === "vocab") {
      const q = p.q;
      stage.innerHTML = `
        <div class="prompt-banner">
          <div>
            <p class="prompt-meta">Core Vocab &amp; Clauses • ${escHtml(q.badge)}</p>
            <p class="prompt-word" style="font-size:1.12rem;">${escHtml(q.prompt)}</p>
          </div>
        </div>
        <div class="mc-options">
          ${q.options.map((opt, idx) => `<button type="button" class="mc-btn" data-idx="${idx}">${escHtml(opt)}</button>`).join("")}
        </div>`;

      actionBar.innerHTML = `
        <span style="font-size:0.84rem; color:var(--muted);">Select the best answer for immediate feedback.</span>
        <button type="button" class="btn btn-primary" id="nextBtn">Next Question →</button>`;

      stage.querySelectorAll(".mc-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (p.answered) return;
          p.answered = true;
          const chosen = Number(btn.getAttribute("data-idx"));
          const ok = chosen === q.correctIndex;
          stage.querySelectorAll(".mc-btn").forEach((b, i) => {
            b.disabled = true;
            if (i === q.correctIndex) b.classList.add("is-correct");
            else if (i === chosen && !ok) b.classList.add("is-wrong");
          });
          recordOutcome("Core Vocab & Clauses", ok, ok ? null : `${q.badge}: ${q.prompt.slice(0, 48)}…`);
          if (ok) recordMissionCredit("vocab", q.category);
          showFeedback(ok ? "ok" : "bad", `<strong>${ok ? "Optime!" : "Not quite."}</strong> ${escHtml(q.explanation)}`);
        });
      });

      document.getElementById("nextBtn").addEventListener("click", nextPrompt);
      return;
    }

    // Seven Cases
    const q = p.q;
    stage.innerHTML = `
      <div class="prompt-banner">
        <div>
          <p class="prompt-meta">The Seven Latin Cases • ${escHtml(q.caseName)}</p>
          <p class="prompt-word" style="font-size:1.12rem;">${escHtml(q.prompt)}</p>
        </div>
      </div>
      <div class="mc-options">
        ${q.options.map((opt, idx) => `<button type="button" class="mc-btn" data-idx="${idx}">${escHtml(opt)}</button>`).join("")}
      </div>`;

    actionBar.innerHTML = `
      <span style="font-size:0.84rem; color:var(--muted);">Select the best answer for immediate feedback.</span>
      <button type="button" class="btn btn-primary" id="nextBtn">Next Case Question →</button>`;

    stage.querySelectorAll(".mc-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (p.answered) return;
        p.answered = true;
        const chosen = Number(btn.getAttribute("data-idx"));
        const ok = chosen === q.correctIndex;
        stage.querySelectorAll(".mc-btn").forEach((b, i) => {
          b.disabled = true;
          if (i === q.correctIndex) b.classList.add("is-correct");
          else if (i === chosen && !ok) b.classList.add("is-wrong");
        });
        recordOutcome("The Seven Cases", ok, ok ? null : `${q.caseName}: ${q.prompt.slice(0, 48)}…`);
        if (ok) recordMissionCredit("cases", "all");
        showFeedback(ok ? "ok" : "bad", `<strong>${ok ? "Optime!" : "Not quite."}</strong> ${escHtml(q.explanation)}`);
      });
    });

    document.getElementById("nextBtn").addEventListener("click", nextPrompt);
  }

  function clearCellCorrections() {
    document.querySelectorAll(".cell-correction").forEach((el) => el.remove());
  }

  function markCell(inputEl, expected, strict) {
    const ok = D.normalizeAnswer(inputEl.value, strict) === D.normalizeAnswer(expected, strict);
    inputEl.classList.remove("is-correct", "is-wrong");
    inputEl.classList.add(ok ? "is-correct" : "is-wrong");
    const cor = document.createElement("span");
    cor.className = "cell-correction";
    if (!ok) {
      cor.textContent = `→ ${expected}`;
      inputEl.parentNode.appendChild(cor);
    } else if (!strict && inputEl.value.trim() !== expected) {
      cor.textContent = `✓ (${expected})`;
      inputEl.parentNode.appendChild(cor);
    }
    return ok;
  }

  function checkDeclension() {
    clearCellCorrections();
    const p = state.currentPrompt;
    const strict = state.progress.strictMacrons;
    let right = 0;
    const total = 10;

    for (let i = 0; i < 5; i += 1) {
      const sgInp = document.querySelector(`[data-key="sg-${i}"]`);
      const plInp = document.querySelector(`[data-key="pl-${i}"]`);
      const sgOk = markCell(sgInp, p.forms.sg[i], strict);
      const plOk = markCell(plInp, p.forms.pl[i], strict);
      if (sgOk) right += 1;
      else if (!state.checkedCurrent) recordOutcome("Declensions 1–3", false, `${p.noun.nomSg} (${D.CASES[i]} Sg.) → ${p.forms.sg[i]}`);
      if (plOk) right += 1;
      else if (!state.checkedCurrent) recordOutcome("Declensions 1–3", false, `${p.noun.nomSg} (${D.CASES[i]} Pl.) → ${p.forms.pl[i]}`);
    }

    if (!state.checkedCurrent) {
      for (let k = 0; k < right; k += 1) recordOutcome("Declensions 1–3", true, null);
      state.progress.chartsCompleted += 1;
      saveProgress();
      if (!state.revealedCurrent && right / total >= 0.8) {
        recordMissionCredit("declension", p.noun.decl);
      }
      state.checkedCurrent = true;
    }

    if (right === total) {
      showFeedback("ok", `<strong>Optime!</strong> 10 / 10 forms correct for <em>${escHtml(p.noun.nomSg)}</em>!`);
    } else if (right >= 8) {
      showFeedback("ok", `<strong>Bene! ${right} / 10 correct</strong> (counts toward Mission goal!). Check the blue corrections above, then click Next Noun.`);
    } else {
      showFeedback("bad", `<strong>${right} / 10 correct.</strong> Check the blue corrections above, then try another noun (need ≥8/10 for Mission credit)!`);
    }
  }

  function showDeclensionKey() {
    clearCellCorrections();
    state.revealedCurrent = true;
    const p = state.currentPrompt;
    for (let i = 0; i < 5; i += 1) {
      const sgInp = document.querySelector(`[data-key="sg-${i}"]`);
      const plInp = document.querySelector(`[data-key="pl-${i}"]`);
      sgInp.value = p.forms.sg[i];
      plInp.value = p.forms.pl[i];
      sgInp.classList.remove("is-wrong");
      plInp.classList.remove("is-wrong");
    }
    showFeedback("info", `Showing full declension key for <strong>${escHtml(p.noun.nomSg)}, ${escHtml(p.noun.genSg)}</strong>.`);
  }

  function checkConjugation() {
    clearCellCorrections();
    const p = state.currentPrompt;
    const strict = state.progress.strictMacrons;
    let right = 0;
    const total = 6;

    for (let i = 0; i < 6; i += 1) {
      const inp = document.querySelector(`[data-key="${i}"]`);
      const ok = markCell(inp, p.forms[i], strict);
      if (ok) right += 1;
      else if (!state.checkedCurrent) recordOutcome("Conjugations (Pres. Act.)", false, `${p.verb.inf} (${D.PERSONS[i].label}) → ${p.forms[i]}`);
    }

    if (!state.checkedCurrent) {
      for (let k = 0; k < right; k += 1) recordOutcome("Conjugations (Pres. Act.)", true, null);
      state.progress.chartsCompleted += 1;
      saveProgress();
      if (!state.revealedCurrent && right / total >= 0.8) {
        recordMissionCredit("conjugation", p.verb.conj);
      }
      state.checkedCurrent = true;
    }

    if (right === total) {
      showFeedback("ok", `<strong>Bene factum!</strong> 6 / 6 forms correct for <em>${escHtml(p.verb.firstPP)}, ${escHtml(p.verb.inf)}</em>!`);
    } else if (right >= 5) {
      showFeedback("ok", `<strong>Bene! ${right} / 6 correct</strong> (counts toward Mission goal!). Review the correction above and click Next Verb.`);
    } else {
      showFeedback("bad", `<strong>${right} / 6 correct.</strong> Review the corrections above and click Next Verb (need ≥5/6 for Mission credit).`);
    }
  }

  function showConjugationKey() {
    clearCellCorrections();
    state.revealedCurrent = true;
    const p = state.currentPrompt;
    for (let i = 0; i < 6; i += 1) {
      const inp = document.querySelector(`[data-key="${i}"]`);
      inp.value = p.forms[i];
      inp.classList.remove("is-wrong");
    }
    showFeedback("info", `Showing present active indicative key for <strong>${escHtml(p.verb.firstPP)}, ${escHtml(p.verb.inf)}</strong>.`);
  }

  function hintOneCell() {
    const p = state.currentPrompt;
    const inputs = Array.from(document.querySelectorAll(".cell-input"));
    const target = inputs.find((inp) => !inp.value.trim());
    if (!target) return;
    const key = target.getAttribute("data-key");
    if (p.kind === "declension") {
      const [num, idxStr] = key.split("-");
      target.value = p.forms[num][Number(idxStr)];
    } else if (p.kind === "conjugation") {
      target.value = p.forms[Number(key)];
    }
    target.focus();
  }

  function checkQuickFire() {
    clearCellCorrections();
    const p = state.currentPrompt;
    const qf = document.getElementById("qfInput");
    const strict = state.progress.strictMacrons;
    const ok = markCell(qf, p.expected, strict);
    if (!state.checkedCurrent) {
      recordOutcome("Quick-Fire Forms", ok, ok ? null : `${p.heading} → ${p.expected}`);
      if (ok && !state.revealedCurrent) {
        recordMissionCredit("quickfire", p.subKind);
      }
      state.checkedCurrent = true;
    }
    showFeedback(ok ? "ok" : "bad", `<strong>${ok ? "Rectē!" : "Check again:"}</strong> ${p.explain}`);
  }

  function checkContextItem() {
    const p = state.currentPrompt;
    const item = p.item;
    const c1 = document.getElementById("ctxCol1");
    const c2 = document.getElementById("ctxCol2");
    const c3 = document.getElementById("ctxCol3");

    const exp1 = item.kind === "noun" ? item.decl : item.conj;
    const exp2 = item.kind === "noun" ? item.caseNum : item.pnv;
    const exp3 = item.kind === "noun" ? item.func : item.meaningOptions[item.correctMeaningIndex];

    const ok1 = c1.value === exp1;
    const ok2 = c2.value === exp2;
    const ok3 = c3.value === exp3;
    const allOk = ok1 && ok2 && ok3;

    [
      [c1, ok1],
      [c2, ok2],
      [c3, ok3],
    ].forEach(([el, ok]) => {
      el.classList.remove("is-correct", "is-wrong");
      el.classList.add(ok ? "is-correct" : "is-wrong");
    });

    if (!state.checkedCurrent) {
      recordOutcome("Grammar in Context", allOk, allOk ? null : `${item.lemma} → ${exp1} | ${exp2} | ${exp3}`);
      if (allOk && !state.revealedCurrent) {
        recordMissionCredit("context", item.tags);
      }
      state.checkedCurrent = true;
    }

    if (allOk) {
      showFeedback("ok", `<strong>Optime!</strong> All 3 parts correct. ${escHtml(item.explanation)}`);
    } else {
      showFeedback(
        "bad",
        `<strong>Check corrections:</strong> ${escHtml(exp1)} • ${escHtml(exp2)} • ${escHtml(exp3)}. ${escHtml(item.explanation)}`
      );
    }
  }

  function showContextKey() {
    state.revealedCurrent = true;
    const item = state.currentPrompt.item;
    const c1 = document.getElementById("ctxCol1");
    const c2 = document.getElementById("ctxCol2");
    const c3 = document.getElementById("ctxCol3");
    c1.value = item.kind === "noun" ? item.decl : item.conj;
    c2.value = item.kind === "noun" ? item.caseNum : item.pnv;
    c3.value = item.kind === "noun" ? item.func : item.meaningOptions[item.correctMeaningIndex];
    [c1, c2, c3].forEach((el) => {
      el.classList.remove("is-wrong");
      el.classList.add("is-correct");
    });
    showFeedback("info", `<strong>Key:</strong> ${escHtml(item.explanation)}`);
  }

  function nextPrompt() {
    if (state.mode === "declension") state.currentPrompt = buildDeclensionPrompt();
    else if (state.mode === "conjugation") state.currentPrompt = buildConjugationPrompt();
    else if (state.mode === "quickfire") state.currentPrompt = buildQuickFirePrompt();
    else if (state.mode === "context") state.currentPrompt = buildContextPrompt();
    else if (state.mode === "vocab") state.currentPrompt = buildVocabPrompt();
    else state.currentPrompt = buildCasePrompt();
    renderStage();
  }

  function insertAtCursor(inp, ch) {
    if (!inp) return;
    const start = inp.selectionStart ?? inp.value.length;
    const end = inp.selectionEnd ?? inp.value.length;
    inp.value = inp.value.slice(0, start) + ch + inp.value.slice(end);
    inp.focus();
    inp.setSelectionRange(start + ch.length, start + ch.length);
  }

  function buildReceiptText() {
    const p = state.progress;
    const mission = getActiveMission();
    const acc = p.totalAttempts > 0 ? Math.round((p.totalCorrect / p.totalAttempts) * 100) + "%" : "0%";
    const lines = [
      "=== CATHEDRAL LATIN I — PRACTICE PROGRESS RECEIPT ===",
      `Student: ${p.studentName || "(Name not entered)"}`,
      `Date/Time: ${new Date().toLocaleString()}`,
    ];

    if (mission) {
      const doneGoals = mission.goals.filter((g) => getMissionGoalCount(mission.id, g.id) >= g.target).length;
      const statusLabel = isMissionComplete(mission)
        ? "MISSION COMPLETE ✓"
        : `IN PROGRESS (${doneGoals}/${mission.goals.length} goals completed)`;
      lines.push(`Active Mission: ${mission.title} [${mission.code}]`);
      lines.push(`Mission Status: ${statusLabel}`);
      mission.goals.forEach((g) => {
        const cur = Math.min(getMissionGoalCount(mission.id, g.id), g.target);
        lines.push(`  [${cur >= g.target ? "✓" : " "}] ${cur}/${g.target} ${g.label}`);
      });
    }

    lines.push(
      `Charts Completed: ${p.chartsCompleted} | Forms/Items Checked: ${p.totalAttempts} | Accuracy: ${acc} (${p.totalCorrect}/${p.totalAttempts}) | Best Streak: ${p.bestStreak}`,
      "",
      "Category Breakdown:"
    );
    Object.entries(p.byCategory).forEach(([cat, s]) => {
      const cAcc = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) + "%" : "—";
      lines.push(`- ${cat}: ${s.correct}/${s.attempts} (${cAcc})`);
    });
    if (p.missedLog.length) {
      lines.push("", "Recent Missed Items to Review:");
      p.missedLog.slice(0, 6).forEach((m) => lines.push(`* ${m}`));
    }
    return lines.join("\n");
  }

  function openReportModal() {
    const p = state.progress;
    const mission = getActiveMission();
    const acc = p.totalAttempts > 0 ? Math.round((p.totalCorrect / p.totalAttempts) * 100) + "%" : "—";

    let missionHtml = "";
    if (mission) {
      const doneGoals = mission.goals.filter((g) => getMissionGoalCount(mission.id, g.id) >= g.target).length;
      const complete = isMissionComplete(mission);
      const goalItems = mission.goals
        .map((g) => {
          const cur = Math.min(getMissionGoalCount(mission.id, g.id), g.target);
          const mark = cur >= g.target ? "✓" : "•";
          return `<li><strong>[${mark}] ${cur}/${g.target}</strong> ${escHtml(g.label)}</li>`;
        })
        .join("");
      missionHtml = `
        <div style="background:${complete ? "#E6F4EA" : "#FAF4E1"}; border:1px solid ${complete ? "#2E7D32" : "#D4AF37"}; border-radius:8px; padding:8px 10px; margin:8px 0;">
          <p style="margin:0 0 4px 0;"><strong>Active Mission:</strong> ${escHtml(mission.title)} [<code>${escHtml(mission.code)}</code>] — <strong>${complete ? "MISSION COMPLETE ✓" : `IN PROGRESS (${doneGoals}/${mission.goals.length})`}</strong></p>
          <ul class="missed-list" style="margin-top:4px;">${goalItems}</ul>
        </div>`;
    }

    const catRows = Object.entries(p.byCategory)
      .map(([cat, s]) => {
        const cAcc = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) + "%" : "—";
        return `<li><strong>${escHtml(cat)}:</strong> ${s.correct} / ${s.attempts} (${cAcc})</li>`;
      })
      .join("");
    const misses = p.missedLog.length
      ? `<p style="margin:10px 0 4px 0;"><strong>Recent Missed Items:</strong></p><ul class="missed-list">${p.missedLog.slice(0, 6).map((m) => `<li>${escHtml(m)}</li>`).join("")}</ul>`
      : `<p style="margin:10px 0 0 0; color:#1B5E20;"><em>No missed forms logged in this session yet!</em></p>`;

    document.getElementById("receiptSummary").innerHTML = `
      <p style="margin:0 0 4px 0;"><strong>Student:</strong> ${escHtml(p.studentName || "(Enter your name in the top bar)")}</p>
      <p style="margin:0 0 4px 0;"><strong>Timestamp:</strong> ${escHtml(new Date().toLocaleString())}</p>
      ${missionHtml}
      <p style="margin:0 0 8px 0;"><strong>Overall:</strong> ${p.totalCorrect} / ${p.totalAttempts} correct (<strong>${acc}</strong>) • <strong>Charts Completed:</strong> ${p.chartsCompleted} • <strong>Best Streak:</strong> ${p.bestStreak}</p>
      <p style="margin:0 0 4px 0;"><strong>By Category:</strong></p>
      <ul class="missed-list">${catRows}</ul>
      ${misses}`;
    document.getElementById("copyConfirm").textContent = "";
    document.getElementById("reportModal").classList.add("open");
  }

  function init() {
    const missionSelect = document.getElementById("missionSelect");
    D.MISSIONS.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = `${m.code} — ${m.title}`;
      missionSelect.appendChild(opt);
    });

    // Apply URL query parameters if provided (?mission=t3-d1&name=Aubrey+Bolin)
    const params = new URLSearchParams(window.location.search);
    const urlName = params.get("name");
    const urlMission = params.get("mission");
    if (urlName && urlName.trim()) {
      state.progress.studentName = urlName.trim();
      saveProgress();
    }

    const nameInput = document.getElementById("studentName");
    nameInput.value = state.progress.studentName || "";
    nameInput.addEventListener("input", () => {
      state.progress.studentName = nameInput.value;
      saveProgress();
    });

    const strictChk = document.getElementById("strictMacrons");
    strictChk.checked = Boolean(state.progress.strictMacrons);
    strictChk.addEventListener("change", () => {
      state.progress.strictMacrons = strictChk.checked;
      saveProgress();
    });

    missionSelect.addEventListener("change", () => {
      activateMission(missionSelect.value, true);
    });

    const codeInput = document.getElementById("missionCodeInput");
    document.getElementById("loadMissionBtn").addEventListener("click", () => {
      const ok = activateMission(codeInput.value, true);
      if (!ok && codeInput.value.trim()) {
        showFeedback("bad", `Mission code <strong>${escHtml(codeInput.value)}</strong> not recognized. Use codes like <code>T1-D1</code> through <code>T4-D2</code>.`);
      }
    });
    codeInput.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        document.getElementById("loadMissionBtn").click();
      }
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.mode = btn.getAttribute("data-mode");
        renderFilters();
        renderMissionBar();
        nextPrompt();
      });
    });

    document.querySelectorAll(".macron-btn").forEach((btn) => {
      btn.addEventListener("mousedown", (ev) => ev.preventDefault());
      btn.addEventListener("click", () => {
        insertAtCursor(state.lastFocusedInput, btn.getAttribute("data-char"));
      });
    });

    document.getElementById("openReportBtn").addEventListener("click", openReportModal);
    document.getElementById("closeReportBtn").addEventListener("click", () => {
      document.getElementById("reportModal").classList.remove("open");
    });
    document.getElementById("copyReportBtn").addEventListener("click", () => {
      const txt = buildReceiptText();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => {
          document.getElementById("copyConfirm").textContent = "Copied to clipboard!";
        }).catch(() => {
          window.prompt("Copy your Progress Receipt:", txt);
        });
      } else {
        window.prompt("Copy your Progress Receipt:", txt);
      }
    });
    document.getElementById("resetStatsBtn").addEventListener("click", () => {
      const keepName = state.progress.studentName;
      const keepStrict = state.progress.strictMacrons;
      const keepMission = state.progress.activeMissionId;
      state.progress = defaultProgress();
      state.progress.studentName = keepName;
      state.progress.strictMacrons = keepStrict;
      state.progress.activeMissionId = keepMission;
      saveProgress();
      updateStatsBar();
      renderMissionBar();
      openReportModal();
    });

    updateStatsBar();
    if (urlMission && D.getMissionById(urlMission)) {
      activateMission(urlMission, true);
    } else if (getActiveMission()) {
      activateMission(state.progress.activeMissionId, true);
    } else {
      renderMissionBar();
      renderFilters();
      nextPrompt();
    }
  }

  init();
})();
