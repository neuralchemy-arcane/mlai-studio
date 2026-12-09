/* Daily coach: Today dashboard (phase, streak, daily goal, activity history,
   spaced-review queue) and a guided session runner that mixes due reviews,
   assessment prep, the next lesson in your phase and a coding lab.
   The plan is generated from your actual state, not a fixed syllabus order. */
(function () {
  const D = window.MLAI;
  const $ = s => document.querySelector(s);
  const st = () => D.app.store;
  const GOAL = 15;
  let session = null;

  function phaseNow() {
    const t = D.srs.today(), J = D.journey;
    return J.phases.find(p => p.start <= t && t <= p.end) || J.phases.find(p => p.start > t) || J.phases[J.phases.length - 1];
  }

  function buildPlan() {
    const tasks = [];
    const due = D.srs.due(20);
    if (due.length) tasks.push({ kind: "review", label: "Spaced review: " + due.length + " card" + (due.length === 1 ? "" : "s") + " due today", cards: due });
    const t = D.srs.today();
    const upcoming = D.mmlAssessments.map(a => ({ a, d: a.date || a.due })).filter(x => x.d >= t).sort((x, y) => x.d < y.d ? -1 : 1);
    if (upcoming.length) {
      const u = upcoming[0];
      const days = Math.ceil((new Date(u.d) - new Date(t)) / 86400000);
      if (days <= 21) {
        const prac = [...D.quizzes, ...D.assignments].find(q => q.id === u.a.id);
        if (prac) tasks.push({ kind: "assessment", id: u.a.id, label: u.a.id + " practice (" + u.a.weight + "%): " + u.a.covers + " - real assessment in " + days + " d", quiz: prac });
      }
    }
    const ph = phaseNow();
    const modMap = { prestudy: "mml", mml: "mml", pmr: "pmr", fodl: "fodl", amls: "amls", scoping: "proj", research: "proj", defence: "proj" };
    const lg = st().get("lgrades", {});
    const mid = modMap[ph.id];
    const pool = mid ? D.lessons.filter(l => l.mod === mid) : D.lessons.filter(l => ["dgm", "brain", "cv", "mc", "nlp", "apm", "rl"].includes(l.mod));
    const unpassed = l => !(lg[l.id] && lg[l.id].best >= D.app.PASS);
    let next = pool.find(unpassed) || D.lessons.find(unpassed);
    if (next) tasks.push({ kind: "lesson", id: next.id, label: "Lesson check: " + next.title, lesson: next });
    else {
      const weakest = D.lessons.filter(l => !unpassed(l)).sort((a, b) => lg[a.id].best - lg[b.id].best)[0];
      if (weakest) tasks.push({ kind: "lesson", id: weakest.id, label: "Maintenance: " + weakest.title + " (weakest mastery)", lesson: weakest });
    }
    const cg = st().get("cgrades", {});
    const ca = (D.coding || []).find(c => !(cg[c.id] && cg[c.id].best >= D.app.PASS));
    if (ca) tasks.push({ kind: "coding", id: ca.id, label: "Coding lab: " + ca.id + " " + ca.title });
    return tasks.slice(0, 4);
  }

  function renderToday() {
    if (!D.srs || !D.app) return;
    const ph = phaseNow(), t = D.srs.today();
    $("#today-date").textContent = t;
    $("#today-phase").textContent = ph.label.toUpperCase();
    $("#today-focus").textContent = ph.focus;
    const s = D.srs.stats();
    $("#streak").textContent = D.srs.streak();
    $("#srs-due").textContent = s.due;
    $("#srs-total").textContent = s.total;
    $("#srs-mature").textContent = s.mature;
    const act = D.srs.activity()[t] || { items: 0, correct: 0, minutes: 0 };
    $("#goal-text").textContent = "Daily goal: " + act.items + " / " + GOAL + " items - " + act.minutes + " min - " + (act.items ? Math.round(act.correct / act.items * 100) + "% accuracy" : "no activity yet");
    $("#goal-bar").style.width = Math.min(100, Math.round(act.items / GOAL * 100)) + "%";
    const strip = $("#activity-strip"); strip.innerHTML = "";
    D.srs.lastDays(14).forEach(d => {
      const sq = document.createElement("span");
      sq.className = "act-sq" + (d.items >= GOAL ? " full" : d.items > 0 ? " some" : "");
      sq.title = d.date + ": " + d.items + " items";
      strip.appendChild(sq);
    });
    const plan = buildPlan();
    const box = $("#today-plan"); box.innerHTML = "";
    if (!plan.length) box.innerHTML = '<p class="hint">Nothing due. Everything is passed and reviewed - use the coding studio or get ahead on the next phase.</p>';
    plan.forEach((task, i) => {
      const row = document.createElement("div"); row.className = "plan-row";
      row.innerHTML = '<span class="mono plan-n">' + (i + 1) + '</span><span class="chip ' + (task.kind === "review" ? "quiz" : task.kind === "assessment" ? "assignment" : task.kind === "coding" ? "project" : "core") + '">' + task.kind + '</span><span class="plan-label"></span>';
      row.querySelector(".plan-label").textContent = task.label;
      box.appendChild(row);
    });
    $("#start-session").disabled = !plan.length;
    $("#review-only").disabled = !s.due;
    $("#review-only").textContent = s.due ? "Review " + s.due + " due card" + (s.due === 1 ? "" : "s") + " only" : "No reviews due";
  }

  /* ---------- session runner ---------- */
  function startSession(tasks) {
    session = { tasks, i: 0, items: 0, correct: 0, start: Date.now() };
    runTask();
  }
  function tally(frac, detail) {
    session.items += detail.length;
    session.correct += detail.filter(d => d.ok).length;
  }
  function afterMarker(fn) {
    setTimeout(() => {
      const stage = $("#session-stage");
      const nav = document.createElement("div"); nav.className = "q-nav";
      const b = document.createElement("button"); b.className = "btn"; b.textContent = "Continue session";
      b.addEventListener("click", fn);
      nav.appendChild(b); stage.appendChild(nav);
    }, 0);
  }
  function runTask() {
    const stage = $("#session-stage");
    const task = session.tasks[session.i];
    const head = '<p class="mono hint">Task ' + (session.i + 1) + " / " + session.tasks.length + "</p>";
    if (task.kind === "coding") {
      stage.innerHTML = head + '<h4 class="q-text"></h4><p class="hint">Grade this lab in the coding studio (upload or write code, run the automarker), then continue.</p><div class="q-nav"><button class="btn" id="sess-open">Open coding studio</button> <button class="btn ghost" id="sess-skip">Continue</button></div>';
      stage.querySelector(".q-text").textContent = task.label;
      stage.querySelector("#sess-open").addEventListener("click", () => document.dispatchEvent(new CustomEvent("mlai:open-coding", { detail: task.id })));
      stage.querySelector("#sess-skip").addEventListener("click", nextTask);
      return;
    }
    let questions, meta, save;
    if (task.kind === "review") {
      questions = task.cards.map(c => c.q);
      meta = { id: "SRS", kind: "quiz", title: "Spaced review" };
      save = () => {};
    } else if (task.kind === "assessment") {
      questions = task.quiz.questions;
      meta = { id: task.quiz.id, kind: task.quiz.id[0] === "Q" ? "quiz" : "assignment", weight: task.quiz.weight, title: task.quiz.title };
      save = frac => { const all = st().get("scores", {}); all[task.quiz.id] = Math.max(all[task.quiz.id] || 0, frac); st().set("scores", all); };
    } else {
      questions = task.lesson.quiz;
      meta = { id: task.lesson.id, kind: "quiz", title: task.lesson.title };
      save = frac => { const all = st().get("lgrades", {}); const prev = all[task.lesson.id] || { best: 0, attempts: 0 }; all[task.lesson.id] = { best: Math.max(prev.best, frac), attempts: prev.attempts + 1, last: frac }; st().set("lgrades", all); };
    }
    stage.innerHTML = head;
    const holder = document.createElement("div"); stage.appendChild(holder);
    D.app.runQuiz(holder, questions, meta, (frac, detail) => {
      tally(frac, detail); save(frac); D.app.refresh(); renderToday();
      afterMarker(nextTask);
    });
  }
  function nextTask() {
    session.i++;
    if (session.i >= session.tasks.length) return finishSession();
    runTask();
  }
  function finishSession() {
    const minutes = Math.max(1, Math.round((Date.now() - session.start) / 60000));
    D.srs.recordActivity(0, 0, minutes);
    const acc = session.items ? Math.round(session.correct / session.items * 100) : 0;
    $("#session-stage").innerHTML = '<h4 class="q-text">Session complete</h4>' +
      '<p class="hint">' + session.items + " items - " + acc + "% accuracy - " + minutes + " min. Streak: " + D.srs.streak() + " day(s).</p>" +
      '<p class="hint">Missed items are scheduled for re-review; correct items return at expanding intervals. Tomorrow\'s plan regenerates automatically.</p>' +
      '<div class="q-nav"><button class="btn" id="sess-done">Back to Today</button></div>';
    $("#sess-done").addEventListener("click", () => { session = null; $("#session-stage").innerHTML = '<p class="hint">Start the session to work through today\'s plan.</p>'; renderToday(); });
    session = null;
    renderToday();
  }

  addEventListener("DOMContentLoaded", () => {
    if (!D.srs || !D.app || !$("#today")) return;
    renderToday();
    $("#start-session").addEventListener("click", () => { const p = buildPlan(); if (p.length) startSession(p); });
    $("#review-only").addEventListener("click", () => { const due = D.srs.due(20); if (due.length) startSession([{ kind: "review", label: "Spaced review", cards: due }]); });
    document.addEventListener("mlai:grades-changed", renderToday);
  });
})();