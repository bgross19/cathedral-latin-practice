(function () {
  "use strict";

  const D = window.LATIN_DATA;
  const STORAGE_KEY = "cathedral_latin1_practice_v1";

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
  };

  function defaultProgress() {
    return {
      studentName: "",
      strictMacrons: false,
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
      },
      missedLog: [],
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultProgress(), parsed);
    } catch (_e) {
      return defaultProgress();
    }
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
    },
    currentPrompt: null,
    checkedCurrent: false,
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

    // imperative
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

  function renderStage() {
    clearFeedback();
    state.checkedCurrent = false;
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
          <span style="font-size:0.82rem; color:var(--muted);">Decline all 10 forms</span>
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
          <span style="font-size:0.82rem; color:var(--muted);">Conjugate all 6 forms</span>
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
        qf.value = p.expected;
        showFeedback("info", p.explain);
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
      // Credit each correct cell once per chart check
      for (let k = 0; k < right; k += 1) recordOutcome("Declensions 1–3", true, null);
      state.progress.chartsCompleted += 1;
      saveProgress();
      state.checkedCurrent = true;
    }

    if (right === total) {
      showFeedback("ok", `<strong>Optime!</strong> 10 / 10 forms correct for <em>${escHtml(p.noun.nomSg)}</em>!`);
    } else {
      showFeedback("bad", `<strong>${right} / 10 correct.</strong> Check the blue corrections above, then try another noun!`);
    }
  }

  function showDeclensionKey() {
    clearCellCorrections();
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
      state.checkedCurrent = true;
    }

    if (right === total) {
      showFeedback("ok", `<strong>Bene factum!</strong> 6 / 6 forms correct for <em>${escHtml(p.verb.firstPP)}, ${escHtml(p.verb.inf)}</em>!`);
    } else {
      showFeedback("bad", `<strong>${right} / 6 correct.</strong> Review the corrections above and click Next Verb.`);
    }
  }

  function showConjugationKey() {
    clearCellCorrections();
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
      state.checkedCurrent = true;
    }
    showFeedback(ok ? "ok" : "bad", `<strong>${ok ? "Rectē!" : "Check again:"}</strong> ${p.explain}`);
  }

  function nextPrompt() {
    if (state.mode === "declension") state.currentPrompt = buildDeclensionPrompt();
    else if (state.mode === "conjugation") state.currentPrompt = buildConjugationPrompt();
    else if (state.mode === "quickfire") state.currentPrompt = buildQuickFirePrompt();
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
    const acc = p.totalAttempts > 0 ? Math.round((p.totalCorrect / p.totalAttempts) * 100) + "%" : "0%";
    const lines = [
      "=== CATHEDRAL LATIN I — PRACTICE PROGRESS RECEIPT ===",
      `Student: ${p.studentName || "(Name not entered)"}`,
      `Date/Time: ${new Date().toLocaleString()}`,
      `Charts Completed: ${p.chartsCompleted} | Forms/Items Checked: ${p.totalAttempts} | Accuracy: ${acc} (${p.totalCorrect}/${p.totalAttempts}) | Best Streak: ${p.bestStreak}`,
      "",
      "Category Breakdown:",
    ];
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
    const acc = p.totalAttempts > 0 ? Math.round((p.totalCorrect / p.totalAttempts) * 100) + "%" : "—";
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
      <p style="margin:0 0 8px 0;"><strong>Overall:</strong> ${p.totalCorrect} / ${p.totalAttempts} correct (<strong>${acc}</strong>) • <strong>Charts Completed:</strong> ${p.chartsCompleted} • <strong>Best Streak:</strong> ${p.bestStreak}</p>
      <p style="margin:0 0 4px 0;"><strong>By Category:</strong></p>
      <ul class="missed-list">${catRows}</ul>
      ${misses}`;
    document.getElementById("copyConfirm").textContent = "";
    document.getElementById("reportModal").classList.add("open");
  }

  function init() {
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

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.mode = btn.getAttribute("data-mode");
        renderFilters();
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
      state.progress = defaultProgress();
      state.progress.studentName = keepName;
      state.progress.strictMacrons = keepStrict;
      saveProgress();
      updateStatsBar();
      openReportModal();
    });

    updateStatsBar();
    renderFilters();
    nextPrompt();
  }

  init();
})();
