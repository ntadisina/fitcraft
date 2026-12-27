window.FITCRAFT_ENGINE = (function() {
  "use strict";

  const DIET_RANK = { vegan: 0, veg: 1, egg: 2, nonveg: 3 };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function formatHourLabel(hourFloat) {
    const wrapped = ((hourFloat % 24) + 24) % 24;
    const h24 = Math.floor(wrapped);
    const m = Math.round((wrapped - h24) * 60) % 60;
    const ampm = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
  }

  // Science-backed Mifflin-St Jeor BMR + TDEE + Goal Targets
  function calcTargets(profile) {
    const w = clamp(Number(profile.weightKg) || 75, 35, 220);
    const h = clamp(Number(profile.heightCm) || 172, 130, 225);
    const age = clamp(Number(profile.age) || 30, 15, 85);
    const targetW = clamp(Number(profile.targetKg) || w, 35, 220);
    const isFemale = profile.gender === "female";

    const bmr = 10 * w + 6.25 * h - 5 * age + (isFemale ? -161 : 5);
    const multMap = { sedentary: 1.2, light: 1.375, moderate: 1.55, very: 1.725 };
    const tdee = Math.round(bmr * (multMap[profile.activity] || 1.45));

    let kcal = tdee;
    if (profile.goal === "fat_loss") {
      const deficit = Math.min(650, Math.round(tdee * 0.20));
      kcal = Math.max(isFemale ? 1250 : 1500, tdee - deficit);
    } else if (profile.goal === "recomp") {
      kcal = Math.max(isFemale ? 1350 : 1600, Math.round(tdee * 0.90));
    } else if (profile.goal === "bulk") {
      kcal = tdee + clamp(Math.round(tdee * 0.12), 240, 420);
    }
    kcal = Math.round(kcal / 10) * 10;

    if (Number(profile.customKcal) >= 1100 && Number(profile.customKcal) <= 5000) {
      kcal = Math.round(Number(profile.customKcal) / 10) * 10;
    }

    // Protein anchor: use closer of current/target weight so overweight fat-loss targets stay practical
    const leanRef = profile.goal === "fat_loss" ? Math.min(w, Math.max(targetW, w * 0.88)) : w;
    const protPerKg = profile.goal === "recomp" ? 2.0 : profile.goal === "fat_loss" ? 1.85 : profile.goal === "bulk" ? 1.9 : 1.65;
    const proteinG = clamp(Math.round((leanRef * protPerKg) / 5) * 5, 75, 230);

    const fatKcal = Math.round(kcal * 0.26);
    const fatG = Math.max(35, Math.round(fatKcal / 9));
    const carbsG = Math.max(60, Math.round((kcal - proteinG * 4 - fatG * 9) / 4));
    const waterL = clamp(Math.round(w * 0.036 * 4) / 4, 2.25, 4.5);
    const waterGlasses = Math.round(waterL / 0.25);

    const drinkKcal = profile.drink === "milk_tea" ? 70 : 0;

    return {
      bmr: Math.round(bmr),
      tdee,
      kcal,
      proteinG,
      carbsG,
      fatG,
      waterL,
      waterGlasses,
      drinkKcal
    };
  }

  // Dynamic Schedule Builder (handles Day Shift, Night Shift & Custom hours cleanly)
  function buildSchedule(profile) {
    const wake = Number.isFinite(Number(profile.wakeHour)) ? Number(profile.wakeHour) : 7.5;
    const sleepRaw = Number.isFinite(Number(profile.sleepHour)) ? Number(profile.sleepHour) : 23.5;
    const wkRaw = Number.isFinite(Number(profile.workoutHour)) ? Number(profile.workoutHour) : 17.5;

    const wakeMin = Math.round(wake * 60);
    let sleepMin = Math.round(sleepRaw * 60);
    if (sleepMin <= wakeMin + 360) sleepMin += 1440; // overnight sleep (e.g. 1:30 AM = 1530)

    let wkMin = Math.round(wkRaw * 60);
    if (wkMin < wakeMin) wkMin += 1440;
    if (wkMin > sleepMin - 60) wkMin = Math.round((wakeMin + sleepMin) * 0.55);

    const awakeSpan = sleepMin - wakeMin;
    const bfMin = wakeMin + 60;
    const lunchMin = wakeMin + Math.round(awakeSpan * 0.31);
    const preMin = Math.max(wakeMin + 30, wkMin - 30);
    const postMin = Math.min(sleepMin - 90, wkMin + 75);
    const dinnerMin = Math.min(sleepMin - 165, Math.max(lunchMin + 240, wakeMin + Math.round(awakeSpan * 0.69)));
    const snackMin = Math.min(sleepMin - 90, Math.max(dinnerMin + 135, sleepMin - 135));

    // Cutoff hour right after sleep (+30 min) if sleeping past midnight, else 0 (midnight)
    let defaultCutoffHour = 0;
    if (sleepMin >= 1440) {
      defaultCutoffHour = Math.min(6, Math.ceil(((sleepMin - 1440) + 30) / 60));
    }

    const slots = [
      { id: "breakfast", min: bfMin, time: formatHourLabel(bfMin / 60), label: { en: "Breakfast", te: "టిఫిన్", hi: "नाश्ता" } },
      { id: "lunch", min: lunchMin, time: formatHourLabel(lunchMin / 60), label: { en: "Lunch", te: "లంచ్", hi: "लंच" } },
      { id: "pre", min: preMin, time: formatHourLabel(preMin / 60), label: { en: "Pre-Workout", te: "ప్రీ-వర్కౌట్", hi: "प्री-वर्कआउट" } },
      { id: "post", min: postMin, time: formatHourLabel(postMin / 60), label: { en: "Post-Workout", te: "పోస్ట్-వర్కౌట్", hi: "पोस्ट-वर्कआउट" } },
      { id: "dinner", min: dinnerMin, time: formatHourLabel(dinnerMin / 60), label: { en: "Dinner", te: "డిన్నర్", hi: "डिनर" } },
      { id: "snack", min: snackMin, time: formatHourLabel(snackMin / 60), label: { en: "Light Snack", te: "లైట్ స్నాక్", hi: "लाइट स्नैक" } }
    ].sort((a, b) => a.min - b.min);

    return {
      wakeMin,
      sleepMin,
      wkMin,
      awakeSpan,
      wakeLabel: formatHourLabel(wake),
      sleepLabel: formatHourLabel(sleepRaw),
      wkLabel: formatHourLabel(wkMin / 60),
      defaultCutoffHour,
      slots
    };
  }

  function mealMatches(meal, opts) {
    if (DIET_RANK[meal.diet] > DIET_RANK[opts.maxDiet]) return false;
    if (opts.exclusions && opts.exclusions.length) {
      for (const ex of opts.exclusions) {
        if (meal.tags.includes(ex)) return false;
      }
    }
    if (opts.disallowProtein && meal.proteins.includes(opts.disallowProtein)) return false;
    if (opts.requireProtein && !meal.proteins.includes(opts.requireProtein)) return false;
    if (opts.cuisines && opts.cuisines.length) {
      const hit = meal.cuisines.some(c => opts.cuisines.includes(c));
      if (!hit) return false;
    }
    if (opts.proteins && opts.proteins.length && meal.proteins.length) {
      const ok = meal.proteins.some(p => opts.proteins.includes(p));
      if (!ok) return false;
    }
    return true;
  }

  function pickCandidates(catalog, profile, slot, dayDiet, disallowProtein, requireProtein) {
    const slotMeals = catalog.MEALS.filter(m => m.slot === slot);
    const excl = profile.exclusions || [];
    const cuisines = profile.cuisines && profile.cuisines.length ? profile.cuisines : ["south_indian", "north_indian", "global"];
    const proteins = profile.proteins && profile.proteins.length ? profile.proteins : [];

    // Strict pass -> relax protein preference -> relax cuisine -> never violate diet or exclusions!
    const ladders = [
      { maxDiet: dayDiet, exclusions: excl, cuisines, proteins, disallowProtein, requireProtein },
      { maxDiet: dayDiet, exclusions: excl, cuisines, proteins: [], disallowProtein, requireProtein },
      { maxDiet: dayDiet, exclusions: excl, cuisines: [], proteins: [], disallowProtein, requireProtein },
      { maxDiet: dayDiet, exclusions: excl, cuisines: [], proteins: [], disallowProtein: null, requireProtein: null },
      { maxDiet: dayDiet, exclusions: [], cuisines: [], proteins: [], disallowProtein: null, requireProtein: null }
    ];
    for (const opt of ladders) {
      const hits = slotMeals.filter(m => mealMatches(m, opt));
      if (hits.length) return hits;
    }
    return slotMeals.slice(0, 1);
  }

  function getSwapCandidates(catalog, profile, dayIdx, slot) {
    const vegDays = Array.isArray(profile.vegDays) ? profile.vegDays : [];
    let dayDiet = profile.diet || "nonveg";
    if (vegDays.includes(dayIdx) && DIET_RANK[dayDiet] > DIET_RANK.veg) dayDiet = "veg";
    return pickCandidates(catalog, profile, slot, dayDiet, null, null);
  }

  function scaleMeal(meal, factor) {
    const f = clamp(factor, 0.72, 1.55);
    return {
      ...meal,
      scale: Number(f.toFixed(2)),
      kcal: Math.round((meal.kcal * f) / 5) * 5,
      prot: Math.round(meal.prot * f),
      carbs: Math.round(meal.carbs * f),
      fat: Math.round(meal.fat * f),
      scaledItems: meal.items.map(it => ({ id: it.id, qty: it.qty * f }))
    };
  }

  function generateWeeklyPlan(catalog, profile, mealSwaps) {
    const targets = calcTargets(profile);
    const schedule = buildSchedule(profile);
    const swaps = mealSwaps || {};
    const vegDays = Array.isArray(profile.vegDays) ? profile.vegDays : [];
    const baseDiet = profile.diet || "nonveg";
    const allowFish = baseDiet === "nonveg" && (profile.proteins || []).includes("fish");
    const allowChicken = baseDiet === "nonveg" && (profile.proteins || []).includes("chicken");
    const noOverlap = Boolean(profile.noChickenFishOverlap);

    // Pick 1–2 dedicated fish days (prefer Friday, never a vegDay) if fish enabled
    const fishDays = new Set();
    if (allowFish) {
      if (!vegDays.includes(5)) fishDays.add(5);
      else {
        for (let d = 0; d < 7; d++) {
          if (!vegDays.includes(d)) { fishDays.add(d); break; }
        }
      }
    }

    const days = [];
    for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
      let dayDiet = baseDiet;
      if (vegDays.includes(dayIdx) && DIET_RANK[dayDiet] > DIET_RANK.veg) {
        dayDiet = "veg";
      }
      const isFishDay = fishDays.has(dayIdx) && dayDiet === "nonveg";
      const disallowLunchDinner = noOverlap
        ? (isFishDay ? "chicken" : (allowChicken ? "fish" : null))
        : null;
      const requireFish = isFishDay ? "fish" : null;

      const rawDayMeals = schedule.slots.map((slotObj, sIdx) => {
        const swapKey = `${dayIdx}_${slotObj.id}`;
        let chosen = null;
        if (swaps[swapKey]) {
          chosen = catalog.MEALS.find(m => m.id === swaps[swapKey]) || null;
        }
        if (!chosen) {
          const reqProt = (slotObj.id === "lunch" || slotObj.id === "dinner") ? requireFish : null;
          const disProt = (slotObj.id === "lunch" || slotObj.id === "dinner") ? disallowLunchDinner : null;
          // For post-workout: prefer curd/eggs if whey not selected
          const cands = pickCandidates(catalog, profile, slotObj.id, dayDiet, disProt, reqProt);
          // Rotate deterministically across the week for pleasant variety
          chosen = cands[(dayIdx + sIdx * 2) % cands.length];
        }
        return { slotObj, meal: chosen };
      });

      // Scale main meals proportionally so day's total matches user's calorie target (minus daily drink)
      const mealBudget = Math.max(1000, targets.kcal - targets.drinkKcal);
      const rawSum = rawDayMeals.reduce((acc, x) => acc + x.meal.kcal, 0);
      const rawFactor = rawSum > 0 ? mealBudget / rawSum : 1;

      const finalMeals = rawDayMeals.map(({ slotObj, meal }) => {
        // Keep pre/post/snack gently scaled, absorb main scaling into breakfast/lunch/dinner
        const isMain = slotObj.id === "breakfast" || slotObj.id === "lunch" || slotObj.id === "dinner";
        const f = isMain ? rawFactor : clamp(1 + (rawFactor - 1) * 0.45, 0.85, 1.35);
        const scaled = scaleMeal(meal, f);
        return {
          slotId: slotObj.id,
          min: slotObj.min,
          time: slotObj.time,
          slotLabel: slotObj.label,
          mealId: scaled.id,
          title: scaled.title,
          sub: scaled.sub,
          scale: scaled.scale,
          kcal: scaled.kcal,
          prot: scaled.prot,
          carbs: scaled.carbs,
          fat: scaled.fat,
          proteins: scaled.proteins,
          scaledItems: scaled.scaledItems,
          steps: scaled.steps
        };
      });

      // Determine day food badge
      const allProts = new Set(finalMeals.flatMap(m => m.proteins || []));
      let badgeKey = "mixed_badge";
      let badgeTone = "green";
      if (dayDiet === "vegan") { badgeKey = "vegan_badge"; badgeTone = "green"; }
      else if (dayDiet === "veg") { badgeKey = "veg_badge"; badgeTone = "green"; }
      else if (allProts.has("fish")) { badgeKey = "fish_badge"; badgeTone = "blue"; }
      else if (allProts.has("chicken")) { badgeKey = "chicken_badge"; badgeTone = "amber"; }
      else if (allProts.has("egg")) { badgeKey = "egg_badge"; badgeTone = "indigo"; }

      const totalKcal = finalMeals.reduce((s, m) => s + m.kcal, 0);
      const totalProt = finalMeals.reduce((s, m) => s + m.prot, 0);

      days.push({
        id: dayIdx,
        badgeKey,
        badgeTone,
        totalKcal,
        totalProt,
        meals: finalMeals
      });
    }

    return { targets, schedule, days };
  }

  function generateGroceryList(catalog, weeklyPlan, profile, filter, todayIdx) {
    const tomorrowIdx = (todayIdx + 1) % 7;
    const targetDays = filter === "today" ? [todayIdx]
      : filter === "tomorrow" ? [tomorrowIdx]
      : [0, 1, 2, 3, 4, 5, 6];

    const totals = {};
    targetDays.forEach(dIdx => {
      const day = weeklyPlan.days[dIdx];
      day.meals.forEach(m => {
        m.scaledItems.forEach(it => {
          totals[it.id] = (totals[it.id] || 0) + it.qty;
        });
      });
      if (profile.drink === "milk_tea") {
        totals.toned_milk = (totals.toned_milk || 0) + 100;
      }
    });

    return Object.entries(totals)
      .filter(([id, qty]) => catalog.GROCERY_ITEMS[id] && qty > 0)
      .map(([id, qty]) => {
        const meta = catalog.GROCERY_ITEMS[id];
        const step = meta.round || 1;
        const rounded = Math.max(step, Math.round(qty / step) * step);
        let qtyText = `${rounded} ${meta.unit}`;
        if (meta.unit === "g" && rounded >= 1000) qtyText = `${(rounded / 1000).toFixed(2).replace(/\.?0+$/, "")} kg`;
        else if (meta.unit === "ml" && rounded >= 1000) qtyText = `${(rounded / 1000).toFixed(1)} L`;
        else if (meta.unit === "pcs") qtyText = `${rounded}`;
        else if (meta.unit === "scoop") qtyText = `${rounded} ${rounded === 1 ? "scoop" : "scoops"}`;
        return {
          id,
          cat: meta.cat,
          name: meta.name,
          qtyText,
          rawQty: rounded
        };
      });
  }

  function generateWorkoutPlan(catalog, profile) {
    const eq = profile.equipment || "barbell_bench";
    const sets = profile.experience === "beginner" ? 3 : 4;
    const isoSets = 3;
    const addFinisher = profile.goal === "fat_loss" || profile.goal === "recomp";
    const wkDays = clamp(Number(profile.workoutDays) || 5, 3, 6);
    const hasTreadmill = Boolean(profile.hasTreadmill);

    const makeEx = (id, exSets) => {
      const e = catalog.EXERCISES[id];
      return {
        id,
        name: e.name,
        sets: exSets,
        reps: e.reps,
        defaultLoad: e.load,
        numericKg: Boolean(e.numericKg),
        timerSec: e.timerSec || 0,
        timerLabel: e.timerLabel || ""
      };
    };

    const sessions = {};

    if (eq === "barbell_bench") {
      sessions.A = {
        key: "A", warmup: "upper",
        short: { en: "Upper A", te: "అప్పర్ A", hi: "अपर A" },
        title: { en: "Upper Body + Core (Barbell)", te: "అప్పర్ బాడీ + కోర్ (బార్‌బెల్)", hi: "अपर बॉडी + कोर (बारबेल)" },
        meta: { en: "35–40 min · 60–90s rest · Bench + Barbell", te: "35–40 నిమిషాలు · బెంచ్ + బార్‌బెల్", hi: "35–40 मिनट · बेंच + बारबेल" },
        exercises: [
          makeEx("bb_bench", sets), makeEx("bb_row", sets), makeEx("bb_ohp", isoSets),
          makeEx("bb_curl", isoSets), makeEx("bench_dips", isoSets), makeEx("bench_leg_raise", isoSets),
          ...(addFinisher ? [makeEx("finisher_walk", 1)] : [])
        ]
      };
      sessions.B = {
        key: "B", warmup: "lower",
        short: { en: "Lower B", te: "లోయర్ B", hi: "लोअर B" },
        title: { en: "Lower Body + Core (Barbell)", te: "లోయర్ బాడీ + కోర్ (బార్‌బెల్)", hi: "लोअर बॉडी + कोर (बारबेल)" },
        meta: { en: "35–40 min · Progressive overload weekly", te: "35–40 నిమిషాలు · ప్రతి వారం బరువు/రెప్స్ పెంచండి", hi: "35–40 मिनट · हर सप्ताह प्रोग्रेसिव ओवरलोड" },
        exercises: [
          makeEx("bb_squat", sets), makeEx("bb_rdl", sets), makeEx("bss", isoSets),
          makeEx("bb_hip_thrust", isoSets), makeEx("plank", isoSets),
          ...(addFinisher ? [makeEx("finisher_walk", 1)] : [])
        ]
      };
    } else if (eq === "dumbbells") {
      sessions.A = {
        key: "A", warmup: "upper",
        short: { en: "Upper A", te: "అప్పర్ A", hi: "अपर A" },
        title: { en: "Upper Body + Core (Dumbbells)", te: "అప్పర్ బాడీ + కోర్ (డంబెల్స్)", hi: "अपर बॉडी + कोर (डंबेल)" },
        meta: { en: "35 min · 60–90s rest · Home Dumbbells", te: "35 నిమిషాలు · ఇంటి డంబెల్స్", hi: "35 मिनट · होम डंबेल" },
        exercises: [
          makeEx("db_press", sets), makeEx("db_row", sets), makeEx("db_ohp", isoSets),
          makeEx("db_lat_raise", isoSets), makeEx("bb_curl", isoSets), makeEx("dead_bug", isoSets),
          ...(addFinisher ? [makeEx("finisher_walk", 1)] : [])
        ]
      };
      sessions.B = {
        key: "B", warmup: "lower",
        short: { en: "Lower B", te: "లోయర్ B", hi: "लोअर B" },
        title: { en: "Lower Body + Core (Dumbbells)", te: "లోయర్ బాడీ + కోర్ (డంబెల్స్)", hi: "लोअर बॉडी + कोर (डंबेल)" },
        meta: { en: "35 min · Controlled tempo · Dumbbells", te: "35 నిమిషాలు · డంబెల్స్", hi: "35 मिनट · डंबेल" },
        exercises: [
          makeEx("goblet_squat", sets), makeEx("db_rdl", sets), makeEx("bss", isoSets),
          makeEx("lunges", isoSets), makeEx("plank", isoSets),
          ...(addFinisher ? [makeEx("finisher_walk", 1)] : [])
        ]
      };
    } else if (eq === "gym") {
      sessions.A = {
        key: "A", warmup: "upper",
        short: { en: "Push", te: "పుష్", hi: "पुश" },
        title: { en: "Push — Chest, Shoulders & Triceps", te: "పుష్ — ఛాతీ, భుజాలు & ట్రైసెప్స్", hi: "पुश — छाती, कंधे और ट्राइसेप्स" },
        meta: { en: "45 min · Full Commercial Gym", te: "45 నిమిషాలు · పూర్తి జిమ్", hi: "45 मिनट · फुल जिम" },
        exercises: [
          makeEx("bb_bench", sets), makeEx("db_ohp", sets), makeEx("db_press", isoSets),
          makeEx("db_lat_raise", isoSets), makeEx("tricep_pushdown", isoSets),
          ...(addFinisher ? [makeEx("finisher_walk", 1)] : [])
        ]
      };
      sessions.B = {
        key: "B", warmup: "upper",
        short: { en: "Pull", te: "పుల్", hi: "पुल" },
        title: { en: "Pull — Back, Biceps & Core", te: "పుల్ — వీపు, బైసెప్స్ & కోర్", hi: "पुल — पीठ, बाइसेप्स और कोर" },
        meta: { en: "45 min · Full Commercial Gym", te: "45 నిమిషాలు · పూర్తి జిమ్", hi: "45 मिनट · फुल जिम" },
        exercises: [
          makeEx("lat_pulldown", sets), makeEx("cable_row", sets), makeEx("db_row", isoSets),
          makeEx("bb_curl", isoSets), makeEx("bench_leg_raise", isoSets)
        ]
      };
      sessions.C = {
        key: "C", warmup: "lower",
        short: { en: "Legs", te: "లెగ్స్", hi: "लेग्स" },
        title: { en: "Legs — Quads, Hamstrings & Glutes", te: "లెగ్స్ — తొడలు & గ్లూట్స్", hi: "लेग्स — क्वाड्स, हैमस्ट्रिंग और ग्लूट्स" },
        meta: { en: "45 min · Full Commercial Gym", te: "45 నిమిషాలు · పూర్తి జిమ్", hi: "45 मिनट · फुल जिम" },
        exercises: [
          makeEx("bb_squat", sets), makeEx("leg_press", sets), makeEx("bb_rdl", sets),
          makeEx("bb_hip_thrust", isoSets), makeEx("plank", isoSets)
        ]
      };
    } else {
      // Bodyweight only
      sessions.A = {
        key: "A", warmup: "upper",
        short: { en: "Upper + Core", te: "అప్పర్ + కోర్", hi: "अपर + कोर" },
        title: { en: "Bodyweight Upper + Core", te: "బాడీవెయిట్ అప్పర్ + కోర్", hi: "बॉडीवेट अपर + कोर" },
        meta: { en: "30 min · Zero equipment", te: "30 నిమిషాలు · పరికరాలు లేకుండా", hi: "30 मिनट · बिना उपकरण" },
        exercises: [
          makeEx("pushups", sets), makeEx("bench_dips", isoSets), makeEx("plank", isoSets),
          makeEx("dead_bug", isoSets), makeEx("bench_leg_raise", isoSets),
          ...(addFinisher ? [makeEx("finisher_walk", 1)] : [])
        ]
      };
      sessions.B = {
        key: "B", warmup: "lower",
        short: { en: "Lower + Core", te: "లోయర్ + కోర్", hi: "लोअर + कोर" },
        title: { en: "Bodyweight Lower + Glutes", te: "బాడీవెయిట్ లోయర్ + గ్లూట్స్", hi: "बॉडीवेट लोअर + ग्लूट्स" },
        meta: { en: "30 min · Zero equipment", te: "30 నిమిషాలు · పరికరాలు లేకుండా", hi: "30 मिनट · बिना उपकरण" },
        exercises: [
          makeEx("bw_squat", sets), makeEx("bss", isoSets), makeEx("lunges", isoSets),
          makeEx("bb_hip_thrust", isoSets), makeEx("plank", isoSets),
          ...(addFinisher ? [makeEx("finisher_walk", 1)] : [])
        ]
      };
    }

    sessions.cardio = {
      key: "cardio", warmup: null,
      short: { en: "Cardio", te: "కార్డియో", hi: "कार्डियो" },
      title: { en: hasTreadmill ? "Incline Treadmill Fat-Burn" : "Brisk Walk + Core Burn", te: hasTreadmill ? "ఇంక్లైన్ ట్రెడ్‌మిల్ ఫ్యాట్-బర్న్" : "వేగవంతమైన నడక + కోర్", hi: hasTreadmill ? "इंक्लाइन ट्रेडमिल फैट-बर्न" : "तेज़ वॉक + कोर बर्न" },
      meta: { en: "35–40 min · Steady Zone-2", te: "35–40 నిమిషాలు · Zone-2", hi: "35–40 मिनट · ज़ोन-2" },
      exercises: [makeEx("incline_walk", 1), makeEx("dead_bug", 3), makeEx("mobility", 1)]
    };

    sessions.rest = {
      key: "rest", warmup: null,
      short: { en: "Recovery", te: "రికవరీ", hi: "रिकवरी" },
      title: { en: "Active Recovery & Mobility", te: "యాక్టివ్ రికవరీ & మొబిలిటీ", hi: "एक्टिव रिकवरी और मोबिलिटी" },
      meta: { en: "20–30 min easy movement", te: "20–30 నిమిషాల తేలికపాటి నడక & స్ట్రెచ్", hi: "20–30 मिनट हल्की वॉक और स्ट्रेच" },
      exercises: [makeEx("finisher_walk", 1), makeEx("mobility", 1)]
    };

    // Build 7-day map [Sun=0, Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6]
    let dayMap;
    if (eq === "gym") {
      if (wkDays <= 3) dayMap = ["rest", "A", "rest", "B", "rest", "C", "rest"];
      else if (wkDays === 4) dayMap = ["rest", "A", "B", "rest", "C", "A", "rest"];
      else if (wkDays === 5) dayMap = ["rest", "A", "B", "C", "cardio", "A", "rest"];
      else dayMap = ["rest", "A", "B", "C", "A", "B", "C"];
    } else {
      if (wkDays <= 3) dayMap = ["rest", "A", "rest", "B", "rest", "A", "rest"];
      else if (wkDays === 4) dayMap = ["rest", "A", "B", "rest", "A", "B", "rest"];
      else if (wkDays === 5) dayMap = ["rest", "A", "cardio", "B", "cardio", "A", "rest"];
      else dayMap = ["rest", "A", "cardio", "B", "cardio", "A", "cardio"];
    }

    return { sessions, dayMap };
  }

  return {
    calcTargets,
    buildSchedule,
    generateWeeklyPlan,
    getSwapCandidates,
    generateGroceryList,
    generateWorkoutPlan,
    formatHourLabel
  };
})();
