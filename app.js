(function() {
  "use strict";

  const I18N = window.FITCRAFT_I18N;
  const CAT = window.FITCRAFT_CATALOG;
  const ENG = window.FITCRAFT_ENGINE;
  const STORE_KEY = "fitcraft_user_v1";
  const LANG_ORDER = ["en", "te", "hi"];
  const LANG_BADGE = { en: "EN", te: "తె", hi: "हि" };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cloneProfile(p) {
    return JSON.parse(JSON.stringify(p));
  }

  // ---------------- LIVE DEVICE TIMEZONE ----------------
  function getDeviceTzInfo() {
    const now = new Date();
    let tz = "Local", shortTz = "", clockText = "";
    try {
      const opts = Intl.DateTimeFormat().resolvedOptions();
      if (opts && opts.timeZone) tz = opts.timeZone;
      const parts = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", timeZoneName: "short" }).formatToParts(now);
      const tzPart = parts.find(p => p.type === "timeZoneName");
      shortTz = tzPart ? tzPart.value : "";
      clockText = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(now);
    } catch (e) {
      clockText = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    }
    const offset = now.getTimezoneOffset();
    return { tz, shortTz, clockText, label: shortTz ? `${clockText} ${shortTz}` : clockText, offset, key: `${tz}|${offset}` };
  }

  function formatLocalKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadRaw() {
    try {
      const s = localStorage.getItem(STORE_KEY);
      if (s) return JSON.parse(s);
    } catch (e) {}
    return {};
  }

  const saved = loadRaw();
  const defaultProfile = cloneProfile(CAT.PRESETS[0].profile);
  const hasSavedProfile = Boolean(saved.profile && saved.onboarded);

  const state = {
    lang: LANG_ORDER.includes(saved.lang) ? saved.lang : "en",
    dark: Boolean(saved.dark),
    onboarded: hasSavedProfile,
    wizardOpen: !hasSavedProfile,
    wizardStep: 1,
    draftProfile: hasSavedProfile ? cloneProfile(saved.profile) : cloneProfile(defaultProfile),
    profile: hasSavedProfile ? cloneProfile(saved.profile) : cloneProfile(defaultProfile),
    resetMode: saved.resetMode === "midnight" ? "midnight" : "after_sleep",
    tab: "today",
    selectedDay: 0,
    selectedWorkout: "A",
    groceryFilter: "today",
    openRecipe: null,
    showExtraForm: false,
    showWarmup: false,
    mealSwaps: saved.mealSwaps && typeof saved.mealSwaps === "object" ? saved.mealSwaps : {},
    groceryChecked: saved.groceryChecked || {},
    customGroceries: Array.isArray(saved.customGroceries) ? saved.customGroceries : [],
    weights: saved.weights || {},
    autoRestSec: typeof saved.autoRestSec === "number" ? saved.autoRestSec : 60,
    videoMode: saved.videoMode === "inline" ? "inline" : "app",
    logs: Array.isArray(saved.logs) ? saved.logs.filter(x => x && x.date && x.weight) : [],
    dayStatus: saved.dayStatus && typeof saved.dayStatus === "object" ? saved.dayStatus : {},
    dailyData: saved.dailyData && typeof saved.dailyData === "object" ? saved.dailyData : {},
    // Current day active pointers
    dateKey: "",
    eaten: {},
    water: 0,
    teaAm: false,
    teaPm: false,
    extraKcal: 0,
    extraProt: 0,
    setsDone: {}
  };

  let tzInfo = getDeviceTzInfo();
  let weeklyPlan = ENG.generateWeeklyPlan(CAT, state.profile, state.mealSwaps);
  let workoutPlan = ENG.generateWorkoutPlan(CAT, state.profile);

  function getActiveCutoffHour() {
    if (state.resetMode === "midnight") return 0;
    return weeklyPlan.schedule.defaultCutoffHour || 0;
  }

  function getShiftDateObj(offsetDays) {
    const cutoff = getActiveCutoffHour();
    const d = new Date();
    if (cutoff > 0 && d.getHours() < cutoff) d.setDate(d.getDate() - 1);
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    return d;
  }

  function getNowShiftMinutes() {
    const cutoff = getActiveCutoffHour();
    const now = new Date();
    let mins = now.getHours() * 60 + now.getMinutes();
    if (cutoff > 0 && now.getHours() < cutoff) mins += 1440;
    return mins;
  }

  let shiftDate = getShiftDateObj(0);
  let todayIdx = shiftDate.getDay();
  let todayKey = formatLocalKey(shiftDate);
  state.dateKey = todayKey;
  state.selectedDay = todayIdx;
  state.selectedWorkout = workoutPlan.dayMap[todayIdx] || "A";

  function loadDaySnapshot(key) {
    const snap = state.dailyData[key] || {};
    state.eaten = snap.eaten ? { ...snap.eaten } : {};
    state.water = typeof snap.water === "number" ? snap.water : 0;
    state.teaAm = Boolean(snap.teaAm);
    state.teaPm = Boolean(snap.teaPm);
    state.extraKcal = typeof snap.extraKcal === "number" ? snap.extraKcal : 0;
    state.extraProt = typeof snap.extraProt === "number" ? snap.extraProt : 0;
    state.setsDone = snap.setsDone ? { ...snap.setsDone } : {};
  }
  loadDaySnapshot(todayKey);

  function persistCurrentDaySnapshot() {
    state.dailyData[todayKey] = {
      eaten: { ...state.eaten },
      water: state.water,
      teaAm: state.teaAm,
      teaPm: state.teaPm,
      extraKcal: state.extraKcal,
      extraProt: state.extraProt,
      setsDone: { ...state.setsDone }
    };
    const keys = Object.keys(state.dailyData).sort();
    if (keys.length > 30) keys.slice(0, keys.length - 30).forEach(k => delete state.dailyData[k]);
  }

  function rebuildPlans() {
    weeklyPlan = ENG.generateWeeklyPlan(CAT, state.profile, state.mealSwaps);
    workoutPlan = ENG.generateWorkoutPlan(CAT, state.profile);
    if (!workoutPlan.sessions[state.selectedWorkout]) {
      state.selectedWorkout = workoutPlan.dayMap[todayIdx] || "A";
    }
  }

  function getWorkoutProgress(wkKey) {
    const sess = workoutPlan.sessions[wkKey];
    if (!sess) return { done: 0, total: 0 };
    let total = 0, done = 0;
    sess.exercises.forEach(ex => {
      total += ex.sets;
      for (let i = 0; i < ex.sets; i++) {
        if (state.setsDone[`${wkKey}_${ex.id}_s${i}`]) done++;
      }
    });
    return { done, total };
  }

  function updateTodaySummaryHistory() {
    const day = weeklyPlan.days[todayIdx];
    const mealCount = day.meals.filter(m => state.eaten[m.slotId]).length;
    const wkKey = workoutPlan.dayMap[todayIdx];
    const wkProg = getWorkoutProgress(wkKey);
    const complete = mealCount >= 5 || (mealCount >= 4 && wkProg.total > 0 && wkProg.done >= Math.ceil(wkProg.total * 0.7));
    if (mealCount > 0 || wkProg.done > 0 || state.water > 0) {
      state.dayStatus[todayKey] = {
        meals: mealCount,
        wkDone: wkProg.total > 0 && wkProg.done >= wkProg.total,
        complete
      };
    }
  }

  function saveState() {
    persistCurrentDaySnapshot();
    updateTodaySummaryHistory();
    const toStore = {
      lang: state.lang,
      dark: state.dark,
      onboarded: state.onboarded,
      profile: state.profile,
      resetMode: state.resetMode,
      mealSwaps: state.mealSwaps,
      groceryChecked: state.groceryChecked,
      customGroceries: state.customGroceries,
      weights: state.weights,
      autoRestSec: state.autoRestSec,
      videoMode: state.videoMode,
      logs: state.logs,
      dayStatus: state.dayStatus,
      dailyData: state.dailyData
    };
    try { localStorage.setItem(STORE_KEY, JSON.stringify(toStore)); } catch (e) {}
  }

  function syncDeviceClock(notifyTz) {
    const nextTz = getDeviceTzInfo();
    const tzChanged = nextTz.key !== tzInfo.key;
    tzInfo = nextTz;
    const latest = getShiftDateObj(0);
    const newKey = formatLocalKey(latest);
    const dayChanged = newKey !== todayKey;
    if (dayChanged) {
      persistCurrentDaySnapshot();
      shiftDate = latest;
      todayIdx = latest.getDay();
      todayKey = newKey;
      state.dateKey = todayKey;
      loadDaySnapshot(todayKey);
      state.selectedDay = todayIdx;
      state.selectedWorkout = workoutPlan.dayMap[todayIdx] || "A";
      saveState();
    }
    if (tzChanged && notifyTz) showToast(`${t("tz_updated_toast")} ${tzInfo.shortTz || tzInfo.tz}`);
    return tzChanged || dayChanged;
  }

  // ---------------- TRANSLATION HELPERS ----------------
  function t(key) { return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key; }
  function L(obj) { return obj ? (obj[state.lang] || obj.en || "") : ""; }
  function dayShort(i) { return (I18N[state.lang].days_short || I18N.en.days_short)[i]; }
  function dayFull(i) { return (I18N[state.lang].days_full || I18N.en.days_full)[i]; }

  // ---------------- WALL-CLOCK TIMER + iOS AUDIO ----------------
  let timerTotal = 60, timerSec = 60, timerRunning = false, timerEndAt = null, timerInterval = null, audioCtx = null;

  function unlockAudio() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
    } catch (e) {}
  }

  function playDoneChime() {
    try { if (navigator.vibrate) navigator.vibrate([180, 90, 180, 90, 260]); } catch (e) {}
    try {
      unlockAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      [880, 1174.66, 1318.5].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = now + idx * 0.16;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.24);
      });
    } catch (e) {}
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function syncTimerFromClock() {
    if (!timerRunning || !timerEndAt) return;
    const rem = Math.ceil((timerEndAt - Date.now()) / 1000);
    if (rem <= 0) {
      timerSec = 0;
      stopTimer();
      playDoneChime();
      showToast(t("timer_done"));
    } else {
      timerSec = rem;
    }
    updateTimerUI();
  }

  function startTimer(overrideSec) {
    unlockAudio();
    if (typeof overrideSec === "number") {
      stopTimer();
      timerTotal = overrideSec;
      timerSec = overrideSec;
    } else if (timerSec <= 0) {
      timerSec = timerTotal;
    }
    timerRunning = true;
    timerEndAt = Date.now() + timerSec * 1000;
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(syncTimerFromClock, 250);
    updateTimerUI();
  }

  function stopTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    if (timerRunning && timerEndAt) timerSec = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
    timerRunning = false;
    timerEndAt = null;
    updateTimerUI();
  }

  function updateTimerUI() {
    const txt = formatMMSS(timerSec);
    const disp = document.getElementById("timer-display");
    const ring = document.getElementById("timer-ring");
    const btn = document.getElementById("btn-timer-toggle");
    if (disp && ring && btn) {
      disp.textContent = txt;
      const c = 2 * Math.PI * 42;
      const pct = timerTotal > 0 ? timerSec / timerTotal : 0;
      ring.setAttribute("stroke-dashoffset", (c * (1 - pct)).toFixed(1));
      btn.textContent = timerRunning ? t("pause") : t("start");
    }
    const mini = document.getElementById("mini-timer");
    const miniText = document.getElementById("mini-timer-text");
    if (mini && miniText) {
      miniText.textContent = txt;
      mini.classList.toggle("show", timerRunning && (state.tab !== "workout" || state.wizardOpen));
    }
  }

  // ---------------- TOAST ----------------
  let toastUndoFn = null;
  function showToast(msg, undoCb) {
    const el = document.getElementById("toast");
    toastUndoFn = undoCb || null;
    el.innerHTML = `<span>${escapeHtml(msg)}</span>` +
      (undoCb ? `<button type="button" id="toast-undo-btn" style="color:#FDE047;font-weight:800;text-decoration:underline;">${escapeHtml(t("undo"))}</button>` : "");
    el.classList.add("show");
    if (undoCb) {
      const u = document.getElementById("toast-undo-btn");
      if (u) u.addEventListener("click", () => { el.classList.remove("show"); if (toastUndoFn) toastUndoFn(); });
    }
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), undoCb ? 4000 : 2100);
  }

  // ---------------- THEME & HEADER ----------------
  function applyTheme() {
    document.documentElement.classList.toggle("dark", state.dark);
    const meta = document.getElementById("meta-theme-color");
    if (meta) meta.setAttribute("content", state.dark ? "#0A1014" : "#F3F6F8");
    const icon = document.getElementById("theme-icon");
    if (icon) {
      icon.innerHTML = state.dark
        ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
  }

  function updateStaticChrome() {
    tzInfo = getDeviceTzInfo();
    document.documentElement.lang = state.lang;
    const titleEl = document.getElementById("app-title");
    const subEl = document.getElementById("app-subtitle");
    const userName = state.profile.name ? `${state.profile.name}'s ` : "";
    titleEl.textContent = state.wizardOpen ? t("app_name") : `${userName}${t("app_name")}`;
    subEl.textContent = state.wizardOpen
      ? tzInfo.label
      : `${weeklyPlan.targets.kcal} kcal · ${weeklyPlan.schedule.wakeLabel}–${weeklyPlan.schedule.sleepLabel} · ${tzInfo.label}`;
    document.getElementById("lang-toggle").textContent = LANG_BADGE[state.lang];
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.getElementById("bottom-nav").classList.toggle("hidden", state.wizardOpen);
    document.getElementById("plan-toggle").style.display = state.wizardOpen ? "none" : "inline-flex";
    document.querySelectorAll("[data-tab]").forEach(btn => {
      const act = btn.dataset.tab === state.tab;
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-current", act ? "page" : "false");
    });
  }

  // ---------------- LIVE SHIFT CUE ----------------
  function getLiveCue(day) {
    const sched = weeklyPlan.schedule;
    const nowMin = getNowShiftMinutes();
    const wkKey = workoutPlan.dayMap[todayIdx];
    const wkSess = workoutPlan.sessions[wkKey];
    const wkProg = getWorkoutProgress(wkKey);

    const events = [
      ...day.meals.map(m => ({
        id: m.slotId, min: m.min, time: m.time,
        label: L(m.slotLabel), desc: L(m.title),
        mealId: m.mealId, done: Boolean(state.eaten[m.slotId]), kind: "meal"
      })),
      {
        id: "workout", min: sched.wkMin, time: sched.wkLabel,
        label: t("tab_workout"), desc: L(wkSess.title),
        done: wkProg.total > 0 && wkProg.done >= wkProg.total, kind: "workout"
      },
      {
        id: "sleep", min: sched.sleepMin, time: sched.sleepLabel,
        label: t("sleep_lbl"), desc: `${t("sleep_lbl")} · ${sched.sleepLabel}`,
        done: false, kind: "sleep"
      }
    ].sort((a, b) => a.min - b.min);

    let active = events.find(ev => !ev.done && ev.min >= nowMin - 45);
    if (!active) active = events[events.length - 1];

    const diff = active.min - nowMin;
    let statusTag = t("up_next");
    let timingText = active.time;
    if (active.kind === "sleep" && diff <= 45) statusTag = t("bedtime_cue");
    else if (diff <= 15 && diff >= -45) statusTag = t("now_cue");
    else if (diff > 15) {
      const hrs = Math.floor(diff / 60), mins = diff % 60;
      const rel = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
      timingText = `${active.time} · ${t("in_time")} ${rel}`;
    }

    const shiftPct = Math.max(0, Math.min(100, Math.round(((nowMin - sched.wakeMin) / Math.max(1, sched.awakeSpan)) * 100)));
    return { active, statusTag, timingText, shiftPct };
  }

  function ringSvg(pct, color, label, valText, subText) {
    const r = 34, c = 2 * Math.PI * r;
    const offset = c * (1 - Math.max(0, Math.min(1, pct)));
    return `
      <div class="ring-col">
        <div class="ring-box">
          <svg width="82" height="82" viewBox="0 0 82 82" class="ring-svg" aria-hidden="true">
            <circle cx="41" cy="41" r="${r}" fill="none" stroke="var(--border)" stroke-width="7"/>
            <circle cx="41" cy="41" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" class="ring-progress"/>
          </svg>
          <div class="ring-center tabular">
            <span class="ring-val">${valText}</span>
            <span class="ring-sub">${subText}</span>
          </div>
        </div>
        <span class="ring-label">${label}</span>
      </div>`;
  }

  function checkIconSvg() {
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
  }

  function renderSparkline(logs) {
    if (logs.length < 2) return "";
    const pts = logs.slice(0, 14).reverse();
    const vals = pts.map(p => Number(p.weight));
    const min = Math.min(...vals), max = Math.max(...vals), span = Math.max(0.5, max - min);
    const W = 280, H = 56, pad = 8;
    const coords = pts.map((p, i) => [
      pad + (i / (pts.length - 1)) * (W - pad * 2),
      pad + (1 - (Number(p.weight) - min) / span) * (H - pad * 2)
    ]);
    const d = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(" ");
    const delta = (vals[vals.length - 1] - vals[0]).toFixed(1);
    const deltaStr = Number(delta) > 0 ? `+${delta} kg` : `${delta} kg`;
    const isGood = state.profile.goal === "bulk" ? Number(delta) >= 0 : Number(delta) <= 0;
    return `
      <div class="sparkline-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <span class="text-2xs muted font-bold">${pts[0].date} → ${pts[pts.length - 1].date}</span>
          <span class="text-xs font-extrabold tabular" style="color:${isGood ? "var(--accent)" : "var(--amber)"};">${deltaStr}</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Weight trend">
          <path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          ${coords.map(c => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="3.2" fill="var(--accent)"/>`).join("")}
        </svg>
      </div>`;
  }

  // ---------------- 4-STEP PERSONALIZATION WIZARD ----------------
  function hourOptionsHtml(selectedVal) {
    let html = "";
    for (let h = 0; h < 24; h += 0.5) {
      const sel = Math.abs(h - Number(selectedVal)) < 0.01 ? "selected" : "";
      html += `<option value="${h}" ${sel}>${ENG.formatHourLabel(h)}</option>`;
    }
    return html;
  }

  function renderWizard() {
    const dp = state.draftProfile;
    const calc = ENG.calcTargets(dp);
    const st = state.wizardStep;

    const proteinChoices = [
      { id: "chicken", lbl: { en: "Chicken", te: "చికెన్", hi: "चिकन" }, minDiet: "nonveg" },
      { id: "fish", lbl: { en: "Fish", te: "చేప", hi: "मछली" }, minDiet: "nonveg" },
      { id: "egg", lbl: { en: "Eggs", te: "గుడ్లు", hi: "अंडे" }, minDiet: "egg" },
      { id: "paneer", lbl: { en: "Paneer", te: "పనీర్", hi: "पनीर" }, minDiet: "veg" },
      { id: "curd", lbl: { en: "Curd / Yogurt", te: "పెరుగు / యోగర్ట్", hi: "दही / योगर्ट" }, minDiet: "veg" },
      { id: "whey", lbl: { en: "Whey / Plant Shake", te: "ప్రోటీన్ షేక్", hi: "प्रोटीन शेक" }, minDiet: "vegan" },
      { id: "soya", lbl: { en: "Soya Chunks", te: "సోయా చంక్స్", hi: "सोया चंक्स" }, minDiet: "vegan" },
      { id: "tofu", lbl: { en: "Tofu", te: "టోఫు", hi: "टोफू" }, minDiet: "vegan" },
      { id: "dal", lbl: { en: "Dal / Sprouts / Beans", te: "పప్పులు / మొలకలు", hi: "दाल / स्प्राउट्स / चना" }, minDiet: "vegan" },
      { id: "oats", lbl: { en: "Oats", te: "ఓట్స్", hi: "ओट्स" }, minDiet: "vegan" }
    ];
    const dietRank = { vegan: 0, veg: 1, egg: 2, nonveg: 3 };
    const availProteins = proteinChoices.filter(p => dietRank[p.minDiet] <= dietRank[dp.diet]);

    const exclusionChoices = [
      { id: "capsicum", lbl: { en: "No Capsicum", te: "క్యాప్సికం వద్దు", hi: "शिमला मिर्च नहीं" } },
      { id: "dairy", lbl: { en: "Dairy-Free", te: "పాలు/పెరుగు వద్దు", hi: "डेयरी-फ्री" } },
      { id: "gluten", lbl: { en: "Gluten-Free", te: "గ్లూటెన్ వద్దు", hi: "ग्लूटेन-फ्री" } },
      { id: "soy", lbl: { en: "Soy-Free", te: "సోయా వద్దు", hi: "सोया-फ्री" } },
      { id: "nuts", lbl: { en: "Nut-Free", te: "నట్స్ వద్దు", hi: "नट्स-फ्री" } }
    ];

    return `
      <section class="wizard-hero">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span class="cue-pill">${t("wiz_step" + st)}</span>
          ${state.onboarded ? `<button type="button" id="wiz-cancel" class="cue-btn">✕</button>` : ""}
        </div>
        <h2 class="cue-title" style="font-size:20px;margin-top:10px;">${t("wiz_title")}</h2>
        <p class="cue-sub">${t("wiz_sub")}</p>
        <div class="wizard-steps-bar">
          ${[1, 2, 3, 4].map(i => `<div class="wiz-seg ${i < st ? "done" : i === st ? "active" : ""}"></div>`).join("")}
        </div>
      </section>

      ${st === 1 ? `
        <section class="card">
          <p class="field-label">${t("wiz_presets_lbl")}</p>
          <div class="preset-grid">
            ${CAT.PRESETS.map(p => `
              <button type="button" data-apply-preset="${p.id}" class="preset-card">
                <div class="text-xs font-extrabold">${L(p.title)}</div>
                <div class="text-2xs muted" style="margin-top:3px;">${L(p.desc)}</div>
              </button>`).join("")}
          </div>
        </section>

        <section class="card stack">
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="w-name">${t("wiz_name")}</label>
              <input id="w-name" class="field" type="text" maxlength="24" placeholder="${t("wiz_name_ph")}" value="${escapeHtml(dp.name || "")}">
            </div>
            <div>
              <span class="field-label">${t("wiz_gender")}</span>
              <div class="btn-row">
                <button type="button" data-dp="gender" data-val="male" class="preset-chip flex-1 ${dp.gender === "male" ? "active" : ""}" style="padding:9px;">${t("wiz_male")}</button>
                <button type="button" data-dp="gender" data-val="female" class="preset-chip flex-1 ${dp.gender === "female" ? "active" : ""}" style="padding:9px;">${t("wiz_female")}</button>
              </div>
            </div>
          </div>

          <div class="form-grid-2">
            <div>
              <label class="field-label" for="w-age">${t("wiz_age")}</label>
              <input id="w-age" class="field tabular" type="number" min="15" max="85" value="${dp.age}">
            </div>
            <div>
              <label class="field-label" for="w-height">${t("wiz_height")}</label>
              <input id="w-height" class="field tabular" type="number" min="130" max="225" value="${dp.heightCm}">
            </div>
            <div>
              <label class="field-label" for="w-weight">${t("wiz_weight")}</label>
              <input id="w-weight" class="field tabular" type="number" step="0.5" min="35" max="220" value="${dp.weightKg}">
            </div>
            <div>
              <label class="field-label" for="w-target">${t("wiz_target")}</label>
              <input id="w-target" class="field tabular" type="number" step="0.5" min="35" max="220" value="${dp.targetKg}">
            </div>
          </div>

          <div>
            <span class="field-label">${t("wiz_goal")}</span>
            <div class="choice-grid">
              ${[
                { k: "fat_loss", l: t("goal_fat_loss"), s: t("goal_fat_loss_sub") },
                { k: "recomp", l: t("goal_recomp"), s: t("goal_recomp_sub") },
                { k: "maintain", l: t("goal_maintain"), s: t("goal_maintain_sub") },
                { k: "bulk", l: t("goal_bulk"), s: t("goal_bulk_sub") }
              ].map(g => `
                <button type="button" data-dp="goal" data-val="${g.k}" class="choice-btn ${dp.goal === g.k ? "active" : ""}">
                  <div class="text-xs font-extrabold">${g.l}</div>
                  <div class="text-2xs muted" style="margin-top:2px;">${g.s}</div>
                </button>`).join("")}
            </div>
          </div>

          <div>
            <span class="field-label">${t("wiz_activity")}</span>
            <div class="chip-wrap">
              ${[
                { k: "sedentary", l: t("act_sedentary") },
                { k: "light", l: t("act_light") },
                { k: "moderate", l: t("act_moderate") },
                { k: "very", l: t("act_very") }
              ].map(a => `<button type="button" data-dp="activity" data-val="${a.k}" class="chip-btn ${dp.activity === a.k ? "active" : ""}">${a.l}</button>`).join("")}
            </div>
          </div>

          <div class="macro-preview-box" id="wiz-live-calc">
            <div class="text-xs font-extrabold" style="color:var(--accent-deep);">${t("wiz_calc_title")}</div>
            <div class="macro-preview-grid tabular">
              <div><div class="text-sm font-extrabold">${calc.kcal}</div><div class="text-2xs muted">kcal</div></div>
              <div><div class="text-sm font-extrabold" style="color:var(--amber);">${calc.proteinG}g</div><div class="text-2xs muted">${t("protein")}</div></div>
              <div><div class="text-sm font-extrabold">${calc.carbsG}g</div><div class="text-2xs muted">${t("carbs")}</div></div>
              <div><div class="text-sm font-extrabold" style="color:var(--blue);">${calc.waterL}L</div><div class="text-2xs muted">${t("water")}</div></div>
            </div>
          </div>

          <div>
            <label class="field-label" for="w-custom-kcal">${t("wiz_custom_kcal")}</label>
            <input id="w-custom-kcal" class="field tabular" type="number" min="1100" max="5000" step="10" placeholder="Auto (${calc.kcal} kcal)" value="${dp.customKcal || ""}">
          </div>
        </section>` : ""}

      ${st === 2 ? `
        <section class="card stack">
          <div class="form-grid-3">
            <div>
              <label class="field-label" for="w-wake">${t("wiz_wake")}</label>
              <select id="w-wake" class="field">${hourOptionsHtml(dp.wakeHour)}</select>
            </div>
            <div>
              <label class="field-label" for="w-sleep">${t("wiz_sleep")}</label>
              <select id="w-sleep" class="field">${hourOptionsHtml(dp.sleepHour)}</select>
            </div>
            <div>
              <label class="field-label" for="w-wkhour">${t("wiz_workout_time")}</label>
              <select id="w-wkhour" class="field">${hourOptionsHtml(dp.workoutHour)}</select>
            </div>
          </div>

          <div>
            <span class="field-label">${t("wiz_drink")}</span>
            <div class="stack-sm">
              ${[
                { k: "milk_tea", l: t("drink_milk_tea") },
                { k: "coffee", l: t("drink_coffee") },
                { k: "none", l: t("drink_none") }
              ].map(dr => `
                <button type="button" data-dp="drink" data-val="${dr.k}" class="choice-btn ${dp.drink === dr.k ? "active" : ""}">
                  <div class="text-xs font-bold">${dr.l}</div>
                </button>`).join("")}
            </div>
          </div>
        </section>` : ""}

      ${st === 3 ? `
        <section class="card stack">
          <div>
            <span class="field-label">${t("wiz_diet")}</span>
            <div class="choice-grid">
              ${[
                { k: "nonveg", l: t("diet_nonveg") },
                { k: "egg", l: t("diet_egg") },
                { k: "veg", l: t("diet_veg") },
                { k: "vegan", l: t("diet_vegan") }
              ].map(dt => `
                <button type="button" data-dp="diet" data-val="${dt.k}" class="choice-btn ${dp.diet === dt.k ? "active" : ""}">
                  <div class="text-xs font-extrabold">${dt.l}</div>
                </button>`).join("")}
            </div>
          </div>

          <div>
            <span class="field-label">${t("wiz_cuisine")}</span>
            <div class="chip-wrap">
              ${[
                { k: "south_indian", l: t("cui_south") },
                { k: "north_indian", l: t("cui_north") },
                { k: "global", l: t("cui_global") }
              ].map(c => `<button type="button" data-toggle-arr="cuisines" data-val="${c.k}" class="chip-btn ${(dp.cuisines || []).includes(c.k) ? "active" : ""}">${c.l}</button>`).join("")}
            </div>
          </div>

          <div>
            <span class="field-label">${t("wiz_proteins")}</span>
            <div class="chip-wrap">
              ${availProteins.map(p => `<button type="button" data-toggle-arr="proteins" data-val="${p.id}" class="chip-btn ${(dp.proteins || []).includes(p.id) ? "active" : ""}">${L(p.lbl)}</button>`).join("")}
            </div>
          </div>

          ${dp.diet === "nonveg" || dp.diet === "egg" ? `
            <div>
              <span class="field-label">${t("wiz_veg_days")}</span>
              <div class="chip-wrap">
                ${[0,1,2,3,4,5,6].map(d => `<button type="button" data-toggle-numarr="vegDays" data-val="${d}" class="chip-btn ${(dp.vegDays || []).includes(d) ? "active" : ""}">${dayShort(d)}</button>`).join("")}
              </div>
            </div>` : ""}

          ${dp.diet === "nonveg" ? `
            <button type="button" id="w-toggle-overlap" class="choice-btn ${dp.noChickenFishOverlap ? "active" : ""}">
              <div class="text-xs font-bold">${dp.noChickenFishOverlap ? "✓ " : ""}${t("wiz_no_overlap")}</div>
            </button>` : ""}

          <div>
            <span class="field-label">${t("wiz_avoid_foods")}</span>
            <div class="chip-wrap">
              ${exclusionChoices.map(ex => `<button type="button" data-toggle-arr="exclusions" data-val="${ex.id}" class="chip-btn ${(dp.exclusions || []).includes(ex.id) ? "warn-active" : ""}">${L(ex.lbl)}</button>`).join("")}
            </div>
          </div>
        </section>` : ""}

      ${st === 4 ? `
        <section class="card stack">
          <div>
            <span class="field-label">${t("wiz_equip")}</span>
            <div class="choice-grid">
              ${[
                { k: "barbell_bench", l: t("eq_barbell"), s: t("eq_barbell_sub") },
                { k: "dumbbells", l: t("eq_dumbbells"), s: t("eq_dumbbells_sub") },
                { k: "gym", l: t("eq_gym"), s: t("eq_gym_sub") },
                { k: "bodyweight", l: t("eq_bodyweight"), s: t("eq_bodyweight_sub") }
              ].map(eq => `
                <button type="button" data-dp="equipment" data-val="${eq.k}" class="choice-btn ${dp.equipment === eq.k ? "active" : ""}">
                  <div class="text-xs font-extrabold">${eq.l}</div>
                  <div class="text-2xs muted" style="margin-top:2px;">${eq.s}</div>
                </button>`).join("")}
            </div>
          </div>

          <button type="button" id="w-toggle-treadmill" class="choice-btn ${dp.hasTreadmill ? "active" : ""}">
            <div class="text-xs font-bold">${dp.hasTreadmill ? "✓ " : ""}${t("wiz_treadmill")}</div>
          </button>

          <div>
            <span class="field-label">${t("wiz_days_wk")}</span>
            <div class="chip-wrap">
              ${[3, 4, 5, 6].map(n => `<button type="button" data-dp-num="workoutDays" data-val="${n}" class="chip-btn ${Number(dp.workoutDays) === n ? "active" : ""}">${n}</button>`).join("")}
            </div>
          </div>

          <div>
            <span class="field-label">${t("wiz_exp")}</span>
            <div class="btn-row">
              <button type="button" data-dp="experience" data-val="beginner" class="preset-chip flex-1 ${dp.experience === "beginner" ? "active" : ""}" style="padding:9px;">${t("exp_beginner")}</button>
              <button type="button" data-dp="experience" data-val="intermediate" class="preset-chip flex-1 ${dp.experience === "intermediate" ? "active" : ""}" style="padding:9px;">${t("exp_intermediate")}</button>
            </div>
          </div>
        </section>` : ""}

      <div class="btn-row">
        ${st > 1 ? `<button type="button" id="wiz-prev" class="btn-soft btn-outline flex-1">${t("wiz_back")}</button>` : ""}
        ${st < 4
          ? `<button type="button" id="wiz-next" class="btn-soft btn-primary flex-1">${t("wiz_next")}</button>`
          : `<button type="button" id="wiz-finish" class="btn-soft btn-primary flex-1">${t("wiz_finish")}</button>`}
      </div>
    `;
  }

  // ---------------- TAB RENDERERS ----------------
  function renderToday() {
    const day = weeklyPlan.days[todayIdx];
    const tgt = weeklyPlan.targets;
    const sched = weeklyPlan.schedule;
    const teaKcal = state.profile.drink === "milk_tea" ? ((state.teaAm ? 35 : 0) + (state.teaPm ? 35 : 0)) : 0;
    let eatenKcal = teaKcal + (state.extraKcal || 0);
    let eatenProt = state.extraProt || 0;
    let eatenCarbs = 0, eatenFat = 0;

    day.meals.forEach(m => {
      if (state.eaten[m.slotId]) {
        eatenKcal += m.kcal;
        eatenProt += m.prot;
        eatenCarbs += m.carbs;
        eatenFat += m.fat;
      }
    });

    const wkKey = workoutPlan.dayMap[todayIdx];
    const wkSess = workoutPlan.sessions[wkKey];
    const wkProg = getWorkoutProgress(wkKey);
    const cue = getLiveCue(day);
    const latest = state.logs[0];

    const kcalDiff = tgt.kcal - eatenKcal;
    const protDiff = tgt.proteinG - eatenProt;
    const kcalRemText = kcalDiff >= 0 ? `${kcalDiff} kcal ${t("remaining_left")}` : `${Math.abs(kcalDiff)} kcal ${t("over_target")}`;
    const protRemText = protDiff > 0 ? `${protDiff}g P ${t("remaining_left")}` : `✓ ${t("goal_hit")}`;

    const weekCells = [];
    for (let offset = -6; offset <= 0; offset++) {
      const d = getShiftDateObj(offset);
      const k = formatLocalKey(d);
      const st = state.dayStatus[k];
      const done = Boolean(st && st.complete);
      weekCells.push(`
        <div class="week-dot-cell">
          <div class="week-dot ${done ? "done" : ""} ${offset === 0 ? "is-today" : ""}">${done ? "✓" : d.getDate()}</div>
          <span>${dayShort(d.getDay())}</span>
        </div>`);
    }

    return `
      <!-- Live Next-Up Cue -->
      <section class="cue-card">
        <div class="cue-top">
          <span class="cue-pill"><span class="cue-dot"></span>${cue.statusTag}</span>
          <span class="text-2xs font-bold tabular" style="opacity:0.92;">${cue.timingText}</span>
        </div>
        <h2 class="cue-title">${escapeHtml(cue.active.label)}</h2>
        <p class="cue-sub">${escapeHtml(cue.active.desc)}</p>
        ${cue.active.kind === "meal" && !cue.active.done ? `
          <div class="cue-actions">
            <button type="button" data-eat="${cue.active.id}" class="cue-btn primary">${t("mark_eaten_btn")}</button>
            <button type="button" data-open-recipe="${cue.active.mealId}" class="cue-btn">${t("view_recipe")} →</button>
          </div>` : ""}
        ${cue.active.kind === "workout" && !cue.active.done ? `
          <div class="cue-actions">
            <button type="button" id="cue-start-wk" class="cue-btn primary">${t("start_workout_btn")}</button>
          </div>` : ""}
        <div class="shift-bar-wrap">
          <div class="shift-bar-labels">
            <span>${sched.wakeLabel} ${t("wake_lbl")}</span>
            <span class="tabular">${escapeHtml(tzInfo.label)} · ${cue.shiftPct}%</span>
            <span>${sched.sleepLabel} ${t("sleep_lbl")}</span>
          </div>
          <div class="shift-track"><div class="shift-fill" style="width:${cue.shiftPct}%;"></div></div>
        </div>
      </section>

      <!-- Rings & Daily Targets -->
      <section class="card">
        <div class="card-header">
          <div>
            <p class="section-eyebrow">${dayFull(todayIdx)} · ${todayKey}</p>
            <h2 class="section-title">${t("dashboard_title")}</h2>
          </div>
          <span class="badge badge-${day.badgeTone}">${t(day.badgeKey)}</span>
        </div>

        <div class="rings-grid">
          ${ringSvg(eatenKcal / tgt.kcal, kcalDiff < -120 ? "var(--amber)" : "var(--accent)", t("calories"), eatenKcal, `/ ${tgt.kcal}`)}
          ${ringSvg(eatenProt / tgt.proteinG, "var(--amber)", t("protein"), `${eatenProt}g`, `/ ${tgt.proteinG}g`)}
          ${ringSvg(state.water / tgt.waterGlasses, "var(--blue)", t("water"), `${(state.water * 0.25).toFixed(2)}L`, `/ ${tgt.waterL}L`)}
        </div>

        <div class="remaining-strip tabular">
          <span style="color:${kcalDiff < -120 ? "var(--amber)" : "var(--ink-2)"};">${kcalRemText}</span>
          <span style="color:${protDiff <= 0 ? "var(--accent)" : "var(--amber)"};">${protRemText}</span>
        </div>

        <div class="macro-mini-bar tabular">
          <div><div class="text-xs font-extrabold">${eatenCarbs}g / ${tgt.carbsG}g</div><div class="text-2xs muted">${t("carbs")}</div></div>
          <div><div class="text-xs font-extrabold">${eatenFat}g / ${tgt.fatG}g</div><div class="text-2xs muted">${t("fat")}</div></div>
          <div><div class="text-xs font-extrabold">${t("goal_" + state.profile.goal)}</div><div class="text-2xs muted">${state.profile.targetKg} kg</div></div>
        </div>

        <div class="quick-bar">
          <div class="water-row">
            <button type="button" id="btn-sub-water" class="btn-soft btn-outline" style="width:42px;" aria-label="Remove 250 ml">−</button>
            <button type="button" id="btn-add-water" class="btn-soft ${state.water >= tgt.waterGlasses ? "btn-green" : "btn-blue"} flex-1">
              <span>💧</span><span>${state.water >= tgt.waterGlasses ? `✓ ${t("goal_hit")} (${(state.water * 0.25).toFixed(2)}L)` : `${t("add_water")} (${state.water}/${tgt.waterGlasses})`}</span>
            </button>
          </div>
          ${state.profile.drink !== "none" ? `
            <div class="tea-row">
              <button type="button" id="btn-tea-am" class="tea-btn ${state.teaAm ? "active" : ""}"><span>☕</span><span>${t("tea_am")} ${state.teaAm ? "✓" : ""}</span></button>
              <button type="button" id="btn-tea-pm" class="tea-btn ${state.teaPm ? "active" : ""}"><span>☕</span><span>${t("tea_pm")} ${state.teaPm ? "✓" : ""}</span></button>
            </div>` : ""}
        </div>

        <div class="week-strip">${weekCells.join("")}</div>
      </section>

      <!-- Today's Workout Quick Banner -->
      <section class="card">
        <button type="button" id="jump-today-workout" class="banner-btn">
          <div style="min-width:0;flex:1;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="badge badge-green">${sched.wkLabel}</span>
              <span class="text-xs font-bold muted tabular">${wkProg.done}/${wkProg.total} ${t("sets_done")}</span>
            </div>
            <p class="card-title truncate" style="margin-top:6px;">${L(wkSess.title)}</p>
            <p class="text-2xs muted truncate" style="margin:2px 0 0;">${L(wkSess.meta)}</p>
          </div>
          <span class="btn-soft btn-primary" style="padding:8px 12px;border-radius:999px;">→</span>
        </button>
      </section>

      <!-- Today's Checkable Meals -->
      <section class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${dayFull(todayIdx)} · ${t("tab_meals")}</h3>
            <span class="text-2xs muted">${t("tap_to_log")}</span>
          </div>
          <button type="button" id="btn-toggle-extra" class="swap-chip ${state.showExtraForm || state.extraKcal ? "active" : ""}">${t("extra_snack_btn")}</button>
        </div>

        ${state.showExtraForm || state.extraKcal ? `
          <div class="card-soft" style="margin-bottom:10px;">
            ${state.extraKcal || state.extraProt ? `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:${state.showExtraForm ? "8px" : "0"};">
                <span class="text-xs font-bold tabular" style="color:var(--amber);">${t("extra_label")}: +${state.extraKcal} kcal${state.extraProt ? ` · +${state.extraProt}g P` : ""}</span>
                <button type="button" id="btn-clear-extra" class="text-xs font-bold muted">${t("reset")}</button>
              </div>` : ""}
            ${state.showExtraForm ? `
              <form id="extra-form" class="log-grid">
                <input id="input-extra-kcal" class="field tabular" type="number" min="0" max="2000" step="10" placeholder="${t("extra_kcal_ph")}" required>
                <input id="input-extra-prot" class="field tabular" type="number" min="0" max="200" step="1" placeholder="${t("extra_prot_ph")}">
                <button type="submit" class="btn-soft btn-primary">${t("add_btn")}</button>
              </form>` : ""}
          </div>` : ""}

        <div class="stack">
          ${day.meals.map(m => {
            const done = Boolean(state.eaten[m.slotId]);
            const isCue = cue.active.id === m.slotId && !done;
            const scaleBadge = Math.abs(m.scale - 1) >= 0.12 ? ` · ${m.scale}×` : "";
            return `
              <div class="card-soft meal-row ${done ? "done" : ""} ${isCue ? "active-slot" : ""}">
                <button type="button" data-eat="${m.slotId}" class="check-circle ${done ? "checked" : ""}" style="margin-top:2px;" aria-label="Toggle ${L(m.slotLabel)}">
                  ${done ? checkIconSvg() : ""}
                </button>
                <div class="meal-body">
                  <div class="meal-meta-row">
                    <span class="meal-time">${m.time} · ${L(m.slotLabel)}</span>
                    <span class="meal-macros tabular">${m.kcal} kcal · ${m.prot}g P${scaleBadge}</span>
                  </div>
                  <p class="meal-title">${escapeHtml(L(m.title))}</p>
                  <p class="meal-sub">${escapeHtml(L(m.sub))}</p>
                  <div class="meal-actions">
                    <button type="button" data-open-recipe="${m.mealId}" class="inline-link">${t("view_recipe")} →</button>
                    <button type="button" data-swap-day="${todayIdx}" data-swap-slot="${m.slotId}" class="swap-chip">${t("swap_meal")}</button>
                  </div>
                </div>
              </div>`;
          }).join("")}
        </div>
      </section>

      <!-- Weight & Waist Log -->
      <section class="card">
        <h3 class="card-title" style="margin-bottom:10px;">${t("progress_log")}</h3>
        <form id="log-form" class="log-grid">
          <input id="input-weight" class="field tabular" type="number" step="0.1" min="30" max="250" placeholder="${t("weight_ph")}" value="${latest ? latest.weight : ""}" required>
          <input id="input-waist" class="field tabular" type="number" step="0.1" min="40" max="200" placeholder="${t("waist_ph")}" value="${latest && latest.waist ? latest.waist : ""}">
          <button type="submit" class="btn-soft btn-primary">${t("save_btn")}</button>
        </form>
        ${renderSparkline(state.logs)}
        <div style="margin-top:8px;">
          ${state.logs.length ? state.logs.slice(0, 6).map(l => `
            <div class="log-item">
              <span class="ink-2 tabular">${escapeHtml(l.date)}</span>
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="font-bold tabular">${l.weight} kg${l.waist ? ` · ${l.waist} cm` : ""}</span>
                <button type="button" data-del-log="${escapeHtml(l.date)}" class="text-2xs muted" aria-label="Delete">✕</button>
              </div>
            </div>`).join("") : `<p class="text-xs muted" style="margin:6px 0 0;">${t("no_logs")}</p>`}
        </div>
      </section>
    `;
  }

  function renderMeals() {
    const day = weeklyPlan.days[state.selectedDay];
    const isToday = day.id === todayIdx;
    const dotColor = { amber: "var(--amber)", green: "var(--accent)", blue: "var(--blue)", indigo: "var(--indigo)" };
    const wkSess = workoutPlan.sessions[workoutPlan.dayMap[day.id]];

    return `
      <div class="pill-scroll" role="tablist">
        ${weeklyPlan.days.map(d => `
          <button type="button" role="tab" aria-selected="${state.selectedDay === d.id}" data-select-day="${d.id}" class="pill-btn ${state.selectedDay === d.id ? "active" : ""}">
            <span class="day-type-dot" style="background:${state.selectedDay === d.id ? "#FFFFFF" : dotColor[d.badgeTone]};"></span>
            <span>${dayShort(d.id)}${d.id === todayIdx ? " •" : ""}</span>
          </button>`).join("")}
      </div>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="section-title">${dayFull(day.id)}${isToday ? ` (${t("today_tag")})` : ""}</h2>
            <p class="text-xs muted font-bold tabular" style="margin:2px 0 0;">
              ${t("meals_total")}: ${day.totalKcal + weeklyPlan.targets.drinkKcal} kcal · ${day.totalProt}g P
            </p>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;">
            <span class="badge badge-${day.badgeTone}">${t(day.badgeKey)}</span>
            <span class="text-2xs font-bold muted">${weeklyPlan.schedule.wkLabel} · ${L(wkSess.short)}</span>
          </div>
        </div>

        <div class="stack">
          ${day.meals.map(m => {
            const done = isToday && Boolean(state.eaten[m.slotId]);
            return `
              <div class="card-soft ${done ? "meal-row done" : ""}" style="${done ? "display:block;" : ""}">
                <div class="meal-meta-row">
                  <span class="meal-time">${m.time} · ${L(m.slotLabel)}</span>
                  <span class="meal-macros tabular">${m.kcal} kcal · ${m.prot}g P</span>
                </div>
                <p class="meal-title">${escapeHtml(L(m.title))}</p>
                <p class="meal-sub">${escapeHtml(L(m.sub))}</p>
                <div class="meal-actions">
                  ${isToday ? `<button type="button" data-eat="${m.slotId}" class="swap-chip ${done ? "active" : ""}">${done ? t("eaten_pill") : t("mark_eaten_btn")}</button>` : ""}
                  <button type="button" data-open-recipe="${m.mealId}" class="inline-link">${t("view_recipe")} →</button>
                  <button type="button" data-swap-day="${day.id}" data-swap-slot="${m.slotId}" class="swap-chip">${t("swap_meal")}</button>
                </div>
              </div>`;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderWorkout() {
    const sess = workoutPlan.sessions[state.selectedWorkout] || workoutPlan.sessions.A;
    const prog = getWorkoutProgress(sess.key);
    const progPct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0;
    const timerPct = timerTotal > 0 ? timerSec / timerTotal : 0;
    const r = 42, c = 2 * Math.PI * r;
    const warmupList = sess.warmup ? CAT.WARMUPS[sess.warmup] : null;

    let wkDoneCount = 0;
    for (let off = -6; off <= 0; off++) {
      const k = formatLocalKey(getShiftDateObj(off));
      if (state.dayStatus[k] && state.dayStatus[k].wkDone) wkDoneCount++;
    }

    // Build day labels for each session button
    const sessionKeys = Object.keys(workoutPlan.sessions);
    const daysForSession = (sk) => [0,1,2,3,4,5,6].filter(d => workoutPlan.dayMap[d] === sk).map(d => dayShort(d)).join("/");

    return `
      <section class="card">
        <div class="card-header" style="margin-bottom:10px;">
          <h2 class="card-title">${t("weekly_split")} (${weeklyPlan.schedule.wkLabel})</h2>
          <span class="badge badge-green tabular">${wkDoneCount}/${state.profile.workoutDays} ${t("sessions_week")}</span>
        </div>
        <div class="split-grid">
          ${sessionKeys.map(sk => {
            const s = workoutPlan.sessions[sk];
            const sub = daysForSession(sk);
            return `
              <button type="button" data-select-wk="${sk}" class="split-btn ${sess.key === sk ? "active" : ""}">
                <div class="text-xs font-extrabold">${L(s.short)}</div>
                <div class="text-2xs" style="opacity:0.84;margin-top:2px;">${sub || "—"}</div>
              </button>`;
          }).join("")}
        </div>
      </section>

      <!-- Wall-Clock Timer -->
      <section class="card">
        <div class="timer-layout">
          <div class="timer-circle">
            <svg width="96" height="96" viewBox="0 0 96 96" class="ring-svg" aria-hidden="true">
              <circle cx="48" cy="48" r="${r}" fill="none" stroke="var(--border)" stroke-width="7"/>
              <circle id="timer-ring" cx="48" cy="48" r="${r}" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - timerPct)).toFixed(1)}" class="ring-progress"/>
            </svg>
            <span id="timer-display" class="timer-readout tabular">${formatMMSS(timerSec)}</span>
          </div>
          <div class="timer-controls">
            <div class="text-xs font-bold muted">${t("rest_timer")}</div>
            <div class="preset-row">
              ${[{ s: 45, l: "45s" }, { s: 60, l: "60s" }, { s: 90, l: "90s" }, { s: 300, l: "5m" }, { s: 900, l: "15m" }, { s: 1800, l: "30m" }]
                .map(p => `<button type="button" data-preset="${p.s}" class="preset-chip ${timerTotal === p.s ? "active" : ""}">${p.l}</button>`).join("")}
            </div>
            <div class="btn-row">
              <button type="button" id="btn-timer-toggle" class="btn-soft btn-primary flex-1">${timerRunning ? t("pause") : t("start")}</button>
              <button type="button" id="btn-timer-reset" class="btn-soft btn-outline">${t("reset")}</button>
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid var(--border);flex-wrap:wrap;">
          <span class="text-xs muted font-bold">${t("auto_rest")}</span>
          <div style="display:flex;gap:6px;">
            ${[{ s: 0, l: t("off") }, { s: 60, l: "60s" }, { s: 90, l: "90s" }]
              .map(o => `<button type="button" data-autorest="${o.s}" class="preset-chip ${state.autoRestSec === o.s ? "active" : ""}">${o.l}</button>`).join("")}
          </div>
        </div>
      </section>

      ${warmupList ? `
        <section class="card" style="padding:12px 16px;">
          <button type="button" id="btn-toggle-warmup" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span class="card-title" style="font-size:13.5px;">🔥 ${t("warmup_title")}</span>
            <span class="text-xs font-bold muted">${state.showWarmup ? "−" : "+"}</span>
          </button>
          ${state.showWarmup ? `<ul class="rule-list" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">${L(warmupList).map(w => `<li>${escapeHtml(w)}</li>`).join("")}</ul>` : ""}
        </section>` : ""}

      <section class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h3 class="section-title" style="font-size:16px;">${L(sess.title)}</h3>
            <p class="text-xs muted" style="margin:2px 0 0;">${L(sess.meta)}</p>
          </div>
          <span class="badge badge-green tabular">${prog.done}/${prog.total}</span>
        </div>
        <div class="progress-track" style="margin-bottom:14px;"><div class="progress-fill" style="width:${progPct}%;"></div></div>

        <div class="stack">
          ${sess.exercises.map(ex => {
            const wt = state.weights[ex.id] !== undefined ? state.weights[ex.id] : ex.defaultLoad;
            return `
              <div class="card-soft">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
                  <div style="min-width:0;flex:1;">
                    <p class="card-title" style="font-size:13.5px;">${L(ex.name)}</p>
                    <p class="text-xs muted" style="margin:2px 0 0;">${ex.sets} × ${ex.reps}</p>
                    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;">
                      <button type="button" data-open-guide="${ex.id}" class="guide-btn">${t("form_video_btn")}</button>
                      ${ex.timerSec ? `<button type="button" data-start-sec="${ex.timerSec}" class="swap-chip">⏱ ${ex.timerLabel}</button>` : ""}
                    </div>
                  </div>
                  ${ex.numericKg ? `
                    <div class="stepper">
                      <button type="button" class="step-btn" data-step-ex="${ex.id}" data-step-delta="-2.5" aria-label="Decrease">−</button>
                      <input type="text" data-weight-id="${ex.id}" value="${escapeHtml(wt)}" aria-label="Weight" class="step-input tabular">
                      <button type="button" class="step-btn" data-step-ex="${ex.id}" data-step-delta="2.5" aria-label="Increase">+</button>
                    </div>` : `
                    <input type="text" data-weight-id="${ex.id}" value="${escapeHtml(wt)}" aria-label="Load" class="field tabular" style="width:92px;padding:5px 8px;text-align:center;font-size:12px;font-weight:700;">`}
                </div>
                <div class="set-row">
                  ${Array.from({ length: ex.sets }, (_, i) => {
                    const key = `${sess.key}_${ex.id}_s${i}`;
                    const done = Boolean(state.setsDone[key]);
                    return `<button type="button" data-set-key="${key}" data-is-lift="${ex.sets > 1 ? "1" : "0"}" class="set-btn ${done ? "done" : ""}">${done ? "✓ " : ""}S${i + 1}</button>`;
                  }).join("")}
                </div>
              </div>`;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderGrocery() {
    const tomorrowIdx = (todayIdx + 1) % 7;
    const list = ENG.generateGroceryList(CAT, weeklyPlan, state.profile, state.groceryFilter, todayIdx);
    const allIds = [...list.map(g => g.id), ...state.customGroceries.map(c => c.id)];
    const checked = allIds.filter(id => state.groceryChecked[id]).length;
    const pct = allIds.length ? Math.round((checked / allIds.length) * 100) : 0;

    const cats = [
      { id: "protein", label: t("cat_protein") },
      { id: "veg", label: t("cat_veg") },
      { id: "pantry", label: t("cat_pantry") }
    ];

    return `
      <section class="card">
        <div class="pill-scroll" style="margin-bottom:12px;">
          ${[
            { id: "today", lbl: `${t("grocery_today")} (${dayShort(todayIdx)})` },
            { id: "tomorrow", lbl: `${t("grocery_tomorrow")} (${dayShort(tomorrowIdx)})` },
            { id: "all", lbl: t("grocery_all") }
          ].map(f => `<button type="button" data-gfilter="${f.id}" class="pill-btn ${state.groceryFilter === f.id ? "active" : ""}">${f.lbl}</button>`).join("")}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px;flex-wrap:wrap;">
          <span class="text-xs font-bold tabular">${checked} / ${allIds.length} ${t("in_cart")}</span>
          <div style="display:flex;align-items:center;gap:12px;">
            <button type="button" id="btn-copy-grocery" class="text-xs font-bold" style="color:var(--accent);">${t("copy_list_btn")}</button>
            <button type="button" id="btn-clear-grocery" class="text-xs font-bold" style="color:var(--amber);">${t("clear_checks")}</button>
          </div>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
      </section>

      <section class="card" style="padding:12px 14px;">
        <form id="custom-grocery-form" style="display:flex;gap:8px;">
          <input id="custom-grocery-input" class="field" type="text" placeholder="${t("add_item_ph")}" maxlength="60" required>
          <button type="submit" class="btn-soft btn-primary">${t("add_btn")}</button>
        </form>
      </section>

      ${state.customGroceries.length ? `
        <section class="card">
          <h3 class="card-title" style="margin-bottom:10px;">${t("cat_custom")}</h3>
          <div class="stack-sm">
            ${state.customGroceries.map(c => {
              const done = Boolean(state.groceryChecked[c.id]);
              return `
                <div class="card-soft" style="display:flex;align-items:center;gap:10px;">
                  <button type="button" data-grocery-id="${c.id}" class="grocery-btn flex-1 ${done ? "done" : ""}">
                    <span class="check-circle ${done ? "checked" : ""}">${done ? checkIconSvg() : ""}</span>
                    <span class="g-name text-sm font-bold truncate">${escapeHtml(c.name)}</span>
                  </button>
                  <button type="button" data-del-custom="${c.id}" class="text-xs muted" aria-label="Remove">✕</button>
                </div>`;
            }).join("")}
          </div>
        </section>` : ""}

      ${cats.map(cat => {
        const items = list.filter(g => g.cat === cat.id);
        if (!items.length) return "";
        return `
          <section class="card">
            <h3 class="card-title" style="margin-bottom:10px;">${cat.label}</h3>
            <div class="stack-sm">
              ${items.map(g => {
                const done = Boolean(state.groceryChecked[g.id]);
                return `
                  <button type="button" data-grocery-id="${g.id}" class="card-soft grocery-btn ${done ? "done" : ""}">
                    <span class="check-circle ${done ? "checked" : ""}">${done ? checkIconSvg() : ""}</span>
                    <div style="flex:1;min-width:0;">
                      <p class="g-name text-sm font-bold truncate" style="margin:0;">${L(g.name)}</p>
                    </div>
                    <span class="qty-pill tabular">${escapeHtml(g.qtyText)}</span>
                  </button>`;
              }).join("")}
            </div>
          </section>`;
      }).join("")}
    `;
  }

  function renderRecipes() {
    // Collect unique recipes actually used in the user's personalized 7-day plan
    const seen = new Map();
    const todayIds = new Set(weeklyPlan.days[todayIdx].meals.map(m => m.mealId));
    weeklyPlan.days.forEach(d => {
      d.meals.forEach(m => {
        if (!seen.has(m.mealId)) seen.set(m.mealId, m);
      });
    });
    const usedMeals = [...seen.values()];
    if (!state.openRecipe && usedMeals.length) state.openRecipe = usedMeals[0].mealId;

    return `
      <section class="card">
        <h2 class="section-title" style="font-size:16px;margin-bottom:12px;">${t("core_recipes")} (${usedMeals.length})</h2>
        <div class="stack-sm">
          ${usedMeals.map((m, idx) => {
            const open = state.openRecipe === m.mealId;
            const isToday = todayIds.has(m.mealId);
            const ingList = m.scaledItems.map(it => {
              const meta = CAT.GROCERY_ITEMS[it.id];
              if (!meta) return "";
              const q = Math.max(1, Math.round(it.qty));
              return `${L(meta.name)} (${q}${meta.unit === "pcs" ? "" : " " + meta.unit})`;
            }).filter(Boolean).join(", ");
            return `
              <div class="accordion-item" id="recipe-card-${m.mealId}">
                <button type="button" data-toggle-recipe="${m.mealId}" class="accordion-trigger" aria-expanded="${open}">
                  <div style="min-width:0;">
                    <div style="display:flex;align-items:center;gap:6px;">
                      <p class="card-title truncate" style="font-size:13.5px;">${idx + 1}. ${L(m.title)}</p>
                      ${isToday ? `<span class="badge badge-green" style="padding:2px 7px;font-size:10px;">${t("used_today")}</span>` : ""}
                    </div>
                    <p class="text-2xs font-bold tabular" style="color:var(--amber);margin:2px 0 0;">${m.kcal} kcal · ${m.prot}g P · ${m.carbs}g C · ${m.fat}g F</p>
                  </div>
                  <span class="font-bold muted" style="font-size:16px;flex-shrink:0;">${open ? "−" : "+"}</span>
                </button>
                ${open ? `
                  <div class="accordion-body">
                    <p class="text-xs muted" style="margin:10px 0 0;line-height:1.5;">
                      <strong style="color:var(--ink);">${t("ingredients_lbl")}</strong> ${escapeHtml(ingList)}
                    </p>
                    <ol class="recipe-steps">
                      ${L(m.steps).map(st => `<li>${escapeHtml(st)}</li>`).join("")}
                    </ol>
                  </div>` : ""}
              </div>`;
          }).join("")}
        </div>
      </section>

      <section class="card">
        <h2 class="section-title" style="font-size:16px;margin-bottom:10px;">${t("cooking_rules")}</h2>
        <ul class="rule-list">
          ${L(CAT.TIPS).map(rule => `<li>${escapeHtml(rule)}</li>`).join("")}
        </ul>
      </section>
    `;
  }

  // ---------------- MODALS ----------------
  function openYouTubeApp(vid) {
    const webUrl = `https://www.youtube.com/watch?v=${vid}`;
    const ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (typeof navigator !== "undefined" && navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (isIOS) {
      let handoffDone = false;
      const cancelFallback = () => {
        handoffDone = true;
        document.removeEventListener("visibilitychange", onVis);
        window.removeEventListener("pagehide", cancelFallback);
      };
      const onVis = () => { if (document.hidden) cancelFallback(); };
      document.addEventListener("visibilitychange", onVis);
      window.addEventListener("pagehide", cancelFallback);
      window.location.href = `youtube://www.youtube.com/watch?v=${vid}`;
      setTimeout(() => {
        document.removeEventListener("visibilitychange", onVis);
        window.removeEventListener("pagehide", cancelFallback);
        if (!handoffDone && !document.hidden) window.open(webUrl, "_blank", "noopener,noreferrer");
      }, 1100);
    } else {
      window.open(webUrl, "_blank", "noopener,noreferrer");
    }
  }

  function openExerciseGuide(exId) {
    const ex = CAT.EXERCISES[exId];
    if (!ex) return;
    const ytSearch = `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.query)}`;
    const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
    const preferApp = state.videoMode !== "inline";

    document.getElementById("guide-title").textContent = L(ex.name);
    document.getElementById("guide-sub").textContent = `${ex.reps} · ${ex.channel}`;
    document.getElementById("guide-body").innerHTML = `
      <div class="video-box" id="guide-video-box">
        <button type="button" id="btn-play-embed" class="video-facade" aria-label="${escapeHtml(preferApp ? t("watch_video") : t("watch_video_inline"))}">
          <img src="https://i.ytimg.com/vi/${ex.vid}/hqdefault.jpg" alt="" loading="lazy">
          <div class="play-overlay">
            <span class="play-circle"><svg width="24" height="24" viewBox="0 0 24 24" fill="#ffffff"><polygon points="8 5 19 12 8 19 8 5"/></svg></span>
            <span class="text-xs font-extrabold">${preferApp ? t("watch_video") : t("watch_video_inline")}</span>
          </div>
          <span class="video-channel">${escapeHtml(ex.channel)}</span>
        </button>
      </div>
      ${isOffline ? `<p class="text-2xs muted" style="margin:-4px 0 0;">📡 ${t("offline_video_note")}</p>` : ""}
      <div style="display:flex;gap:7px;flex-wrap:wrap;">
        <button type="button" id="btn-open-yt-app" class="btn-soft btn-primary flex-1">${t("open_youtube")}</button>
        <button type="button" id="btn-play-inline-now" class="btn-soft btn-outline">${t("play_inline_btn")}</button>
        <a href="${ytSearch}" target="_blank" rel="noopener noreferrer" class="btn-soft btn-outline" style="text-decoration:none;">${t("more_videos")}</a>
      </div>
      <p class="text-2xs muted" style="margin:-6px 0 0;line-height:1.4;">${t("video_premium_tip")}</p>
      <div>
        <p class="section-eyebrow" style="margin-bottom:6px;">${t("target_muscles")}</p>
        <div class="muscle-chips">${L(ex.muscles).map(m => `<span class="badge badge-green">${escapeHtml(m)}</span>`).join("")}</div>
      </div>
      <div class="card-soft">
        <p class="card-title" style="font-size:13px;margin-bottom:6px;">✅ ${t("form_steps_lbl")}</p>
        <ol class="recipe-steps" style="margin-top:0;">${L(ex.steps).map(s => `<li>${escapeHtml(s)}</li>`).join("")}</ol>
      </div>
      <div class="card-soft">
        <p class="card-title" style="font-size:13px;margin-bottom:4px;">💨 ${t("breathing_lbl")}</p>
        <p class="text-xs ink-2" style="margin:0;line-height:1.5;">${escapeHtml(L(ex.breath))}</p>
      </div>
      <div class="warn-box">
        <p class="card-title" style="font-size:13px;margin-bottom:6px;color:var(--amber);">⚠️ ${t("avoid_lbl")}</p>
        <ul class="rule-list">${L(ex.avoid).map(a => `<li>${escapeHtml(a)}</li>`).join("")}</ul>
      </div>
    `;

    const loadInline = () => {
      document.getElementById("guide-video-box").innerHTML = `<iframe src="https://www.youtube.com/embed/${ex.vid}?autoplay=1&rel=0&playsinline=1" title="${escapeHtml(L(ex.name))}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
    };
    document.getElementById("btn-play-embed").addEventListener("click", () => { if (preferApp) openYouTubeApp(ex.vid); else loadInline(); });
    document.getElementById("btn-open-yt-app").addEventListener("click", () => openYouTubeApp(ex.vid));
    document.getElementById("btn-play-inline-now").addEventListener("click", loadInline);
    const dlg = document.getElementById("guide-dialog");
    if (!dlg.open) dlg.showModal();
  }

  function openSwapModal(dayIdx, slotId) {
    const cands = ENG.getSwapCandidates(CAT, state.profile, dayIdx, slotId);
    const current = weeklyPlan.days[dayIdx].meals.find(m => m.slotId === slotId);
    document.getElementById("swap-title").textContent = `${t("swap_title")} · ${dayShort(dayIdx)}`;
    document.getElementById("swap-body").innerHTML = `
      <div class="stack-sm">
        ${cands.map(c => {
          const isCur = current && current.mealId === c.id;
          return `
            <button type="button" data-pick-swap="${c.id}" class="choice-btn ${isCur ? "active" : ""}">
              <div class="meal-meta-row">
                <span class="text-xs font-extrabold">${escapeHtml(L(c.title))}</span>
                <span class="text-2xs muted tabular">${c.kcal} kcal · ${c.prot}g P</span>
              </div>
              <p class="text-2xs muted" style="margin:3px 0 0;">${escapeHtml(L(c.sub))}</p>
            </button>`;
        }).join("")}
      </div>
    `;
    document.querySelectorAll("[data-pick-swap]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.mealSwaps[`${dayIdx}_${slotId}`] = btn.dataset.pickSwap;
        rebuildPlans();
        saveState();
        document.getElementById("swap-dialog").close();
        showToast(t("saved_toast"));
        render();
      });
    });
    document.getElementById("swap-dialog").showModal();
  }

  function renderSettingsModal() {
    tzInfo = getDeviceTzInfo();
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    document.getElementById("settings-title").textContent = t("settings_title");
    document.getElementById("settings-body").innerHTML = `
      <div class="card-soft">
        <p class="card-title" style="font-size:13px;margin-bottom:4px;">🕒 ${t("tz_synced_lbl")}</p>
        <p class="text-xs font-bold tabular" style="margin:0;color:var(--accent);">${escapeHtml(tzInfo.label)} · ${escapeHtml(tzInfo.tz)}</p>
        <p class="text-2xs ink-2" style="margin:6px 0 0;line-height:1.45;">${t("shift_boundary_note")}</p>
      </div>
      <div class="card-soft">
        <p class="card-title" style="font-size:13px;margin-bottom:8px;">${t("day_reset_lbl")}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" data-rmode="after_sleep" class="preset-chip flex-1 ${state.resetMode === "after_sleep" ? "active" : ""}" style="padding:8px 10px;">${t("reset_after_sleep")}</button>
          <button type="button" data-rmode="midnight" class="preset-chip flex-1 ${state.resetMode === "midnight" ? "active" : ""}" style="padding:8px 10px;">${t("reset_midnight")}</button>
        </div>
      </div>
      <div class="card-soft">
        <p class="card-title" style="font-size:13px;margin-bottom:8px;">▶ ${t("video_mode_lbl")}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" data-vmode="app" class="preset-chip flex-1 ${state.videoMode !== "inline" ? "active" : ""}" style="padding:8px 10px;">${t("video_mode_app")}</button>
          <button type="button" data-vmode="inline" class="preset-chip flex-1 ${state.videoMode === "inline" ? "active" : ""}" style="padding:8px 10px;">${t("video_mode_inline")}</button>
        </div>
        <p class="text-2xs ink-2" style="margin:6px 0 0;line-height:1.4;">${t("video_premium_tip")}</p>
      </div>
      ${!isStandalone ? `
        <div class="card-soft">
          <p class="card-title" style="font-size:13px;margin-bottom:4px;">📱 ${t("install_title")}</p>
          <p class="text-xs ink-2" style="margin:0;line-height:1.45;">${t("install_steps")}</p>
        </div>` : ""}
      <div class="stack-sm">
        <button type="button" id="btn-reconfig" class="btn-soft btn-primary">${t("reconfigure_btn")}</button>
        <button type="button" id="btn-export-data" class="btn-soft btn-outline">${t("export_btn")}</button>
        <button type="button" id="btn-import-data" class="btn-soft btn-outline">${t("import_btn")}</button>
        <button type="button" id="btn-reset-today" class="btn-soft btn-danger">${t("reset_today_btn")}</button>
      </div>
    `;

    document.querySelectorAll("[data-rmode]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.resetMode = btn.dataset.rmode;
        syncDeviceClock(false);
        saveState();
        renderSettingsModal();
        render();
        showToast(t("saved_toast"));
      });
    });

    document.querySelectorAll("[data-vmode]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.videoMode = btn.dataset.vmode === "inline" ? "inline" : "app";
        saveState();
        renderSettingsModal();
        showToast(t("saved_toast"));
      });
    });

    document.getElementById("btn-reconfig").addEventListener("click", () => {
      state.draftProfile = cloneProfile(state.profile);
      state.wizardStep = 1;
      state.wizardOpen = true;
      document.getElementById("settings-dialog").close();
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.getElementById("btn-export-data").addEventListener("click", () => {
      const raw = localStorage.getItem(STORE_KEY) || JSON.stringify(state);
      const blob = new Blob([raw], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fitcraft-backup-${todayKey}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(t("saved_toast"));
    });

    document.getElementById("btn-import-data").addEventListener("click", () => {
      document.getElementById("import-file").click();
    });

    document.getElementById("btn-reset-today").addEventListener("click", () => {
      const snap = { eaten: { ...state.eaten }, water: state.water, teaAm: state.teaAm, teaPm: state.teaPm, extraKcal: state.extraKcal, extraProt: state.extraProt, setsDone: { ...state.setsDone } };
      state.eaten = {}; state.water = 0; state.teaAm = false; state.teaPm = false; state.extraKcal = 0; state.extraProt = 0; state.setsDone = {};
      saveState();
      document.getElementById("settings-dialog").close();
      render();
      showToast(t("reset_toast"), () => { Object.assign(state, snap); saveState(); render(); });
    });
  }

  // ---------------- RENDER & BIND ----------------
  function render() {
    applyTheme();
    updateStaticChrome();
    const main = document.getElementById("app-main");
    if (state.wizardOpen) main.innerHTML = renderWizard();
    else if (state.tab === "today") main.innerHTML = renderToday();
    else if (state.tab === "meals") main.innerHTML = renderMeals();
    else if (state.tab === "workout") main.innerHTML = renderWorkout();
    else if (state.tab === "grocery") main.innerHTML = renderGrocery();
    else if (state.tab === "recipes") main.innerHTML = renderRecipes();
    bindEvents();
    updateTimerUI();
  }

  function updateWizardCalcPreview() {
    const box = document.getElementById("wiz-live-calc");
    if (!box) return;
    const calc = ENG.calcTargets(state.draftProfile);
    box.innerHTML = `
      <div class="text-xs font-extrabold" style="color:var(--accent-deep);">${t("wiz_calc_title")}</div>
      <div class="macro-preview-grid tabular">
        <div><div class="text-sm font-extrabold">${calc.kcal}</div><div class="text-2xs muted">kcal</div></div>
        <div><div class="text-sm font-extrabold" style="color:var(--amber);">${calc.proteinG}g</div><div class="text-2xs muted">${t("protein")}</div></div>
        <div><div class="text-sm font-extrabold">${calc.carbsG}g</div><div class="text-2xs muted">${t("carbs")}</div></div>
        <div><div class="text-sm font-extrabold" style="color:var(--blue);">${calc.waterL}L</div><div class="text-2xs muted">${t("water")}</div></div>
      </div>`;
  }

  function bindEvents() {
    // Wizard events
    if (state.wizardOpen) {
      const dp = state.draftProfile;
      const cancel = document.getElementById("wiz-cancel");
      if (cancel) cancel.addEventListener("click", () => { state.wizardOpen = false; render(); });

      document.querySelectorAll("[data-apply-preset]").forEach(btn => {
        btn.addEventListener("click", () => {
          const p = CAT.PRESETS.find(x => x.id === btn.dataset.applyPreset);
          if (!p) return;
          state.profile = cloneProfile(p.profile);
          state.draftProfile = cloneProfile(p.profile);
          state.mealSwaps = {};
          state.onboarded = true;
          state.wizardOpen = false;
          rebuildPlans();
          syncDeviceClock(false);
          saveState();
          showToast(t("plan_ready_toast"));
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });

      const bindInput = (id, field, isNum) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("input", () => {
          dp[field] = isNum ? (parseFloat(el.value) || 0) : el.value.trim();
          updateWizardCalcPreview();
        });
      };
      bindInput("w-name", "name", false);
      bindInput("w-age", "age", true);
      bindInput("w-height", "heightCm", true);
      bindInput("w-weight", "weightKg", true);
      bindInput("w-target", "targetKg", true);
      bindInput("w-custom-kcal", "customKcal", true);

      ["w-wake:wakeHour", "w-sleep:sleepHour", "w-wkhour:workoutHour"].forEach(pair => {
        const [id, field] = pair.split(":");
        const el = document.getElementById(id);
        if (el) el.addEventListener("change", () => { dp[field] = parseFloat(el.value); });
      });

      document.querySelectorAll("[data-dp]").forEach(btn => {
        btn.addEventListener("click", () => {
          dp[btn.dataset.dp] = btn.dataset.val;
          if (btn.dataset.dp === "diet" && (dp.diet === "veg" || dp.diet === "vegan")) {
            dp.vegDays = [0, 1, 2, 3, 4, 5, 6];
          }
          render();
        });
      });
      document.querySelectorAll("[data-dp-num]").forEach(btn => {
        btn.addEventListener("click", () => { dp[btn.dataset.dpNum] = Number(btn.dataset.val); render(); });
      });
      document.querySelectorAll("[data-toggle-arr]").forEach(btn => {
        btn.addEventListener("click", () => {
          const arr = dp[btn.dataset.toggleArr] || [];
          const v = btn.dataset.val;
          const idx = arr.indexOf(v);
          if (idx >= 0) {
            if (btn.dataset.toggleArr === "cuisines" && arr.length <= 1) return;
            arr.splice(idx, 1);
          } else arr.push(v);
          dp[btn.dataset.toggleArr] = arr;
          render();
        });
      });
      document.querySelectorAll("[data-toggle-numarr]").forEach(btn => {
        btn.addEventListener("click", () => {
          const arr = dp[btn.dataset.toggleNumarr] || [];
          const v = Number(btn.dataset.val);
          const idx = arr.indexOf(v);
          if (idx >= 0) arr.splice(idx, 1); else arr.push(v);
          dp[btn.dataset.toggleNumarr] = arr;
          render();
        });
      });
      const ov = document.getElementById("w-toggle-overlap");
      if (ov) ov.addEventListener("click", () => { dp.noChickenFishOverlap = !dp.noChickenFishOverlap; render(); });
      const tr = document.getElementById("w-toggle-treadmill");
      if (tr) tr.addEventListener("click", () => { dp.hasTreadmill = !dp.hasTreadmill; render(); });

      const prev = document.getElementById("wiz-prev");
      if (prev) prev.addEventListener("click", () => { state.wizardStep = Math.max(1, state.wizardStep - 1); render(); window.scrollTo({ top: 0, behavior: "smooth" }); });
      const next = document.getElementById("wiz-next");
      if (next) next.addEventListener("click", () => { state.wizardStep = Math.min(4, state.wizardStep + 1); render(); window.scrollTo({ top: 0, behavior: "smooth" }); });
      const fin = document.getElementById("wiz-finish");
      if (fin) fin.addEventListener("click", () => {
        state.profile = cloneProfile(state.draftProfile);
        state.mealSwaps = {};
        state.onboarded = true;
        state.wizardOpen = false;
        state.tab = "today";
        rebuildPlans();
        syncDeviceClock(false);
        saveState();
        showToast(t("plan_ready_toast"));
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      return;
    }

    // Main app dynamic events
    const addWater = document.getElementById("btn-add-water");
    if (addWater) addWater.addEventListener("click", () => { state.water = Math.min(24, state.water + 1); saveState(); render(); });
    const subWater = document.getElementById("btn-sub-water");
    if (subWater) subWater.addEventListener("click", () => { if (state.water > 0) { state.water--; saveState(); render(); } });
    const teaAm = document.getElementById("btn-tea-am");
    if (teaAm) teaAm.addEventListener("click", () => { state.teaAm = !state.teaAm; saveState(); render(); });
    const teaPm = document.getElementById("btn-tea-pm");
    if (teaPm) teaPm.addEventListener("click", () => { state.teaPm = !state.teaPm; saveState(); render(); });

    const goTodayWk = () => {
      state.selectedWorkout = workoutPlan.dayMap[todayIdx] || "A";
      state.tab = "workout";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    const jumpWk = document.getElementById("jump-today-workout");
    if (jumpWk) jumpWk.addEventListener("click", goTodayWk);
    const cueWk = document.getElementById("cue-start-wk");
    if (cueWk) cueWk.addEventListener("click", goTodayWk);

    const toggleExtra = document.getElementById("btn-toggle-extra");
    if (toggleExtra) toggleExtra.addEventListener("click", () => { state.showExtraForm = !state.showExtraForm; render(); });
    const clearExtra = document.getElementById("btn-clear-extra");
    if (clearExtra) clearExtra.addEventListener("click", () => {
      const prev = { extraKcal: state.extraKcal, extraProt: state.extraProt };
      state.extraKcal = 0; state.extraProt = 0; saveState(); render();
      showToast(t("reset_toast"), () => { Object.assign(state, prev); saveState(); render(); });
    });
    const extraForm = document.getElementById("extra-form");
    if (extraForm) extraForm.addEventListener("submit", e => {
      e.preventDefault();
      const k = parseInt(document.getElementById("input-extra-kcal").value, 10) || 0;
      const p = parseInt(document.getElementById("input-extra-prot").value, 10) || 0;
      if (k > 0 || p > 0) { state.extraKcal += k; state.extraProt += p; state.showExtraForm = false; saveState(); showToast(t("saved_toast")); render(); }
    });

    document.querySelectorAll("[data-eat]").forEach(btn => {
      btn.addEventListener("click", () => { state.eaten[btn.dataset.eat] = !state.eaten[btn.dataset.eat]; saveState(); render(); });
    });
    document.querySelectorAll("[data-open-recipe]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.openRecipe = btn.dataset.openRecipe;
        state.tab = "recipes";
        render();
        requestAnimationFrame(() => {
          const el = document.getElementById(`recipe-card-${state.openRecipe}`);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    });
    document.querySelectorAll("[data-swap-slot]").forEach(btn => {
      btn.addEventListener("click", () => openSwapModal(Number(btn.dataset.swapDay), btn.dataset.swapSlot));
    });

    const logForm = document.getElementById("log-form");
    if (logForm) logForm.addEventListener("submit", e => {
      e.preventDefault();
      const w = parseFloat(document.getElementById("input-weight").value);
      const ws = document.getElementById("input-waist").value.trim();
      if (!isNaN(w) && w > 0) {
        state.logs = [{ date: todayKey, weight: Number(w.toFixed(1)), waist: ws }, ...state.logs.filter(x => x.date !== todayKey)].slice(0, 365);
        saveState();
        showToast(t("saved_toast"));
        render();
      }
    });
    document.querySelectorAll("[data-del-log]").forEach(btn => {
      btn.addEventListener("click", () => {
        const prev = [...state.logs];
        state.logs = state.logs.filter(x => x.date !== btn.dataset.delLog);
        saveState(); render();
        showToast(t("reset_toast"), () => { state.logs = prev; saveState(); render(); });
      });
    });

    document.querySelectorAll("[data-select-day]").forEach(btn => {
      btn.addEventListener("click", () => { state.selectedDay = Number(btn.dataset.selectDay); render(); });
    });
    document.querySelectorAll("[data-select-wk]").forEach(btn => {
      btn.addEventListener("click", () => { state.selectedWorkout = btn.dataset.selectWk; render(); });
    });

    const toggleWarmup = document.getElementById("btn-toggle-warmup");
    if (toggleWarmup) toggleWarmup.addEventListener("click", () => { state.showWarmup = !state.showWarmup; render(); });

    document.querySelectorAll("[data-open-guide]").forEach(btn => {
      btn.addEventListener("click", () => openExerciseGuide(btn.dataset.openGuide));
    });
    document.querySelectorAll("[data-start-sec]").forEach(btn => {
      btn.addEventListener("click", () => {
        const sec = Number(btn.dataset.startSec);
        if (sec > 0) { startTimer(sec); showToast(`${t("start_timer_toast")} · ${formatMMSS(sec)}`); window.scrollTo({ top: 0, behavior: "smooth" }); }
      });
    });
    document.querySelectorAll("[data-preset]").forEach(btn => {
      btn.addEventListener("click", () => { stopTimer(); timerTotal = Number(btn.dataset.preset); timerSec = timerTotal; render(); });
    });
    document.querySelectorAll("[data-autorest]").forEach(btn => {
      btn.addEventListener("click", () => { state.autoRestSec = Number(btn.dataset.autorest); saveState(); render(); });
    });
    const timerBtn = document.getElementById("btn-timer-toggle");
    if (timerBtn) timerBtn.addEventListener("click", () => { if (timerRunning) stopTimer(); else startTimer(); });
    const resetBtn = document.getElementById("btn-timer-reset");
    if (resetBtn) resetBtn.addEventListener("click", () => { stopTimer(); timerSec = timerTotal; updateTimerUI(); });

    document.querySelectorAll("[data-set-key]").forEach(btn => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.setKey;
        const wasDone = Boolean(state.setsDone[k]);
        state.setsDone[k] = !wasDone;
        saveState();
        const prog = getWorkoutProgress(state.selectedWorkout);
        if (!wasDone && prog.done >= prog.total) showToast(t("workout_complete"));
        else if (!wasDone && btn.dataset.isLift === "1" && state.autoRestSec > 0) startTimer(state.autoRestSec);
        render();
      });
    });
    document.querySelectorAll("[data-weight-id]").forEach(inp => {
      inp.addEventListener("change", () => { state.weights[inp.dataset.weightId] = inp.value.trim(); saveState(); });
    });
    document.querySelectorAll("[data-step-ex]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.stepEx;
        const delta = parseFloat(btn.dataset.stepDelta);
        const inp = document.querySelector(`[data-weight-id="${id}"]`);
        const cur = parseFloat((inp ? inp.value : state.weights[id] || "15").replace(/[^\d.]/g, "")) || 0;
        const next = Math.max(0, Math.round((cur + delta) * 10) / 10);
        const val = `${next} kg`;
        state.weights[id] = val;
        if (inp) inp.value = val;
        saveState();
      });
    });

    document.querySelectorAll("[data-gfilter]").forEach(btn => {
      btn.addEventListener("click", () => { state.groceryFilter = btn.dataset.gfilter; render(); });
    });
    document.querySelectorAll("[data-grocery-id]").forEach(btn => {
      btn.addEventListener("click", () => { state.groceryChecked[btn.dataset.groceryId] = !state.groceryChecked[btn.dataset.groceryId]; saveState(); render(); });
    });
    const clearG = document.getElementById("btn-clear-grocery");
    if (clearG) clearG.addEventListener("click", () => {
      const prev = { ...state.groceryChecked };
      state.groceryChecked = {}; saveState(); render();
      showToast(t("reset_toast"), () => { state.groceryChecked = prev; saveState(); render(); });
    });
    const copyG = document.getElementById("btn-copy-grocery");
    if (copyG) copyG.addEventListener("click", () => {
      const list = ENG.generateGroceryList(CAT, weeklyPlan, state.profile, state.groceryFilter, todayIdx)
        .filter(g => !state.groceryChecked[g.id])
        .map(g => `• ${L(g.name)} — ${g.qtyText}`);
      state.customGroceries.forEach(c => { if (!state.groceryChecked[c.id]) list.push(`• ${c.name}`); });
      if (!list.length) { showToast(t("all_bought_toast")); return; }
      const text = `FitCraft Grocery List:\n${list.join("\n")}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(t("copied_toast"))).catch(() => {
          if (navigator.share) navigator.share({ title: "FitCraft Grocery List", text }).catch(() => {});
        });
      } else if (navigator.share) {
        navigator.share({ title: "FitCraft Grocery List", text }).catch(() => {});
      }
    });
    const customForm = document.getElementById("custom-grocery-form");
    if (customForm) customForm.addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("custom-grocery-input").value.trim();
      if (!name) return;
      state.customGroceries.unshift({ id: "cg_" + Date.now(), name });
      saveState(); render();
    });
    document.querySelectorAll("[data-del-custom]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.customGroceries = state.customGroceries.filter(c => c.id !== btn.dataset.delCustom);
        delete state.groceryChecked[btn.dataset.delCustom];
        saveState(); render();
      });
    });
    document.querySelectorAll("[data-toggle-recipe]").forEach(btn => {
      btn.addEventListener("click", () => { state.openRecipe = state.openRecipe === btn.dataset.toggleRecipe ? null : btn.dataset.toggleRecipe; render(); });
    });
  }

  // ---------------- GLOBAL LISTENERS ----------------
  document.getElementById("lang-toggle").addEventListener("click", () => {
    state.lang = LANG_ORDER[(LANG_ORDER.indexOf(state.lang) + 1) % LANG_ORDER.length];
    saveState();
    render();
  });
  document.getElementById("theme-toggle").addEventListener("click", () => {
    state.dark = !state.dark;
    saveState();
    applyTheme();
  });
  document.getElementById("plan-toggle").addEventListener("click", () => {
    state.draftProfile = cloneProfile(state.profile);
    state.wizardStep = 1;
    state.wizardOpen = true;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const settingsDlg = document.getElementById("settings-dialog");
  document.getElementById("settings-toggle").addEventListener("click", () => { renderSettingsModal(); settingsDlg.showModal(); });
  document.getElementById("settings-close").addEventListener("click", () => settingsDlg.close());
  settingsDlg.addEventListener("click", e => { if (e.target === settingsDlg) settingsDlg.close(); });

  const guideDlg = document.getElementById("guide-dialog");
  const closeGuide = () => { guideDlg.close(); document.getElementById("guide-body").innerHTML = ""; };
  document.getElementById("guide-close").addEventListener("click", closeGuide);
  guideDlg.addEventListener("click", e => { if (e.target === guideDlg) closeGuide(); });
  guideDlg.addEventListener("cancel", () => { document.getElementById("guide-body").innerHTML = ""; });

  const swapDlg = document.getElementById("swap-dialog");
  document.getElementById("swap-close").addEventListener("click", () => swapDlg.close());
  swapDlg.addEventListener("click", e => { if (e.target === swapDlg) swapDlg.close(); });

  document.getElementById("import-file").addEventListener("change", e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && parsed.profile) {
          ["lang", "dark", "onboarded", "profile", "resetMode", "videoMode", "mealSwaps", "groceryChecked", "customGroceries", "weights", "autoRestSec", "logs", "dayStatus", "dailyData"].forEach(k => {
            if (parsed[k] !== undefined) state[k] = parsed[k];
          });
          state.wizardOpen = false;
          rebuildPlans();
          syncDeviceClock(false);
          loadDaySnapshot(todayKey);
          saveState();
          settingsDlg.close();
          render();
          showToast(t("saved_toast"));
        }
      } catch (err) { showToast("Invalid backup file"); }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  document.getElementById("mini-timer").addEventListener("click", () => {
    state.wizardOpen = false;
    state.tab = "workout";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.querySelectorAll("[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => { state.tab = btn.dataset.tab; render(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  });

  function isTypingInMain() {
    const ae = document.activeElement;
    return Boolean(ae && (ae.tagName === "INPUT" || ae.tagName === "SELECT" || ae.tagName === "TEXTAREA") && document.getElementById("app-main").contains(ae));
  }
  function onResumeSync() {
    const changed = syncDeviceClock(true);
    syncTimerFromClock();
    if (!state.wizardOpen && (changed || state.tab === "today") && !isTypingInMain()) render();
    else updateStaticChrome();
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) onResumeSync(); });
  window.addEventListener("pageshow", onResumeSync);
  window.addEventListener("focus", onResumeSync);
  setInterval(() => {
    if (document.hidden) return;
    const changed = syncDeviceClock(true);
    if (!state.wizardOpen && (changed || state.tab === "today") && !isTypingInMain()) render();
    else updateStaticChrome();
  }, 30000);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("./sw.js").catch(() => {}); });
  }

  render();
})();
