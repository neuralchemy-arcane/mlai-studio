/* Two-year journey UI: phase indicator, elective credit planner, 2028 research
   milestones, supervisor/topic worksheet, literature tracker, research log, thesis outline.
   Everything persists in localStorage and feeds the transcript. */
(function () {
  const D = window.MLAI;
  const $ = s => document.querySelector(s);
  const J = D.journey;
  const st = () => D.app.store;
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const days = d => Math.ceil((new Date(d) - new Date(today())) / 86400000);

  /* ---------- phase banner ---------- */
  function renderPhase() {
    const box = $("#phase-banner"); if (!box || !J) return;
    const t = today();
    let phase = J.phases.find(p => p.start <= t && t <= p.end);
    let mode = "current";
    if (!phase) { phase = J.phases.find(p => p.start > t); mode = "next"; }
    if (!phase) { phase = J.phases[J.phases.length - 1]; mode = "done"; }
    const d = days(phase.end);
    box.innerHTML = '<div class="phase-card"><span class="chip project">' + (mode === "current" ? "YOU ARE HERE" : mode === "next" ? "NEXT PHASE" : "PROGRAMME COMPLETE") + '</span>' +
      '<h4></h4><p class="mono phase-dates"></p><p class="phase-focus"></p>' +
      (mode !== "done" ? '<p class="hint mono">' + (mode === "next" ? "starts in " + days(phase.start) + " days" : d + " days left in this phase") + "</p>" : "") + "</div>";
    box.querySelector("h4").textContent = phase.label;
    box.querySelector(".phase-dates").textContent = phase.start + " to " + phase.end;
    box.querySelector(".phase-focus").textContent = phase.focus;
    const list = $("#phase-list"); list.innerHTML = "";
    J.phases.forEach(p => {
      const row = document.createElement("div");
      row.className = "tl-row " + (p.id === phase.id ? "project" : p.start > t ? "note" : "core");
      row.innerHTML = '<span class="mono tl-weeks"></span><span class="tl-label"></span>';
      row.querySelector(".tl-weeks").textContent = p.start.slice(0, 7) + " > " + p.end.slice(0, 7);
      row.querySelector(".tl-label").textContent = p.label;
      list.appendChild(row);
    });
  }

  /* ---------- elective planner ---------- */
  function renderElectives() {
    const box = $("#elective-planner"); if (!box) return;
    const sel = st().get("electives", []);
    const electives = D.modules.filter(m => m.type === "elective");
    box.innerHTML = "";
    electives.forEach(m => {
      const lab = document.createElement("label"); lab.className = "el-row";
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = sel.includes(m.id);
      cb.addEventListener("change", () => {
        const s = st().get("electives", []);
        const ix = s.indexOf(m.id);
        if (cb.checked && ix < 0) s.push(m.id);
        if (!cb.checked && ix >= 0) s.splice(ix, 1);
        st().set("electives", s); renderElectives();
      });
      const name = document.createElement("span"); name.textContent = m.name + " (" + m.weeks + ")";
      lab.appendChild(cb); lab.appendChild(name); box.appendChild(lab);
    });
    const credits = 4 * 15 + sel.length * 10 + 60;
    const info = $("#elective-status");
    const warns = [];
    if (sel.length !== 6) warns.push("select exactly 6 of 7 electives");
    if (sel.includes("rl") && !sel.includes("mc")) warns.push("RL requires Monte Carlo (prereq)");
    info.innerHTML = '<b class="mono ' + (credits === 180 && !warns.length ? "good" : "mid") + '">' + sel.length + '/6 electives - ' + credits + ' / 180 credits</b>' +
      (warns.length ? '<p class="hint bad">' + warns.join("; ") + "</p>" : '<p class="hint good">Plan valid: 4 core (60) + 6 electives (60) + project (60) = 180 cr.</p>');
  }

  /* ---------- milestones ---------- */
  function renderMilestones() {
    const box = $("#milestone-list"); if (!box || !J) return;
    const done = st().get("milestones", {});
    box.innerHTML = "";
    J.milestones.forEach(m => {
      const row = document.createElement("div"); row.className = "ms-row" + (done[m.id] ? " done" : "");
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!done[m.id];
      cb.addEventListener("change", () => {
        const s = st().get("milestones", {});
        if (cb.checked) s[m.id] = today(); else delete s[m.id];
        st().set("milestones", s); renderMilestones(); D.app.refresh();
      });
      const body = document.createElement("div"); body.className = "ms-body";
      const d = days(m.date);
      body.innerHTML = '<p class="ms-title"></p><p class="hint mono ms-date"></p><p class="hint ms-detail"></p>';
      body.querySelector(".ms-title").textContent = m.id + " " + m.label;
      body.querySelector(".ms-date").textContent = m.date + (done[m.id] ? " - done " + done[m.id] : d > 0 ? " - in " + d + " d" : " - overdue");
      body.querySelector(".ms-detail").textContent = m.detail;
      row.appendChild(cb); row.appendChild(body); box.appendChild(row);
    });
    const n = J.milestones.filter(m => done[m.id]).length;
    $("#milestone-count").textContent = n + "/" + J.milestones.length;
    $("#milestone-bar").style.width = Math.round(n / J.milestones.length * 100) + "%";
  }

  /* ---------- worksheet ---------- */
  const WS_FIELDS = [
    ["topic", "Working title / topic"], ["supervisor", "Supervisor (name, contact, meeting cadence)"],
    ["question", "Research question (specific, falsifiable)"], ["gap", "Gap: what the literature has not established"],
    ["method", "Method / approach"], ["data", "Data or environment (source, licence, access)"],
    ["metric", "Primary metric + evaluation protocol (frozen before experiments)"], ["risks", "Top 3 risks and mitigations"]
  ];
  function renderWorksheet() {
    const box = $("#worksheet"); if (!box) return;
    const ws = st().get("worksheet", {});
    box.innerHTML = "";
    WS_FIELDS.forEach(([k, label]) => {
      const wrap = document.createElement("label"); wrap.className = "ws-field";
      const cap = document.createElement("span"); cap.textContent = label;
      const ta = document.createElement("textarea"); ta.rows = 2; ta.value = ws[k] || "";
      ta.addEventListener("input", () => { const s = st().get("worksheet", {}); s[k] = ta.value; st().set("worksheet", s); wsCount(); });
      wrap.appendChild(cap); wrap.appendChild(ta); box.appendChild(wrap);
    });
    wsCount();
  }
  function wsCount() {
    const ws = st().get("worksheet", {});
    const n = WS_FIELDS.filter(([k]) => (ws[k] || "").trim().length > 3).length;
    $("#ws-count").textContent = n + "/" + WS_FIELDS.length + " fields completed";
  }

  /* ---------- literature tracker ---------- */
  function renderLit() {
    const box = $("#lit-list"); if (!box) return;
    const lit = st().get("lit", []);
    $("#lit-count").textContent = lit.length + " papers logged (target 30-50 for M2)";
    box.innerHTML = "";
    lit.forEach((p, i) => {
      const row = document.createElement("div"); row.className = "lit-row";
      row.innerHTML = '<div class="lit-body"><p class="lit-title"></p><p class="hint lit-meta"></p><p class="hint lit-notes"></p></div><button class="btn small ghost lit-del">remove</button>';
      row.querySelector(".lit-title").textContent = p.title;
      row.querySelector(".lit-meta").textContent = [p.authors, p.year, p.venue, p.status].filter(Boolean).join(" - ");
      row.querySelector(".lit-notes").textContent = p.notes || "";
      row.querySelector(".lit-del").addEventListener("click", () => { const s = st().get("lit", []); s.splice(i, 1); st().set("lit", s); renderLit(); });
      box.appendChild(row);
    });
  }
  function initLitForm() {
    $("#lit-add").addEventListener("click", () => {
      const title = $("#lit-title").value.trim();
      if (!title) return;
      const s = st().get("lit", []);
      s.push({ title, authors: $("#lit-authors").value.trim(), year: $("#lit-year").value.trim(), venue: $("#lit-venue").value.trim(), status: $("#lit-status").value, notes: $("#lit-notes").value.trim() });
      st().set("lit", s);
      ["#lit-title", "#lit-authors", "#lit-year", "#lit-venue", "#lit-notes"].forEach(q => $(q).value = "");
      renderLit();
    });
  }

  /* ---------- research log ---------- */
  function renderLog() {
    const box = $("#rlog-list"); if (!box) return;
    const log = st().get("rlog", []);
    $("#rlog-count").textContent = log.length + " entries";
    box.innerHTML = "";
    log.slice().reverse().forEach((e, ri) => {
      const i = log.length - 1 - ri;
      const row = document.createElement("div"); row.className = "lit-row";
      row.innerHTML = '<div class="lit-body"><p class="mono hint"></p><p class="lit-title"></p></div><button class="btn small ghost">remove</button>';
      row.querySelector(".mono").textContent = e.date;
      row.querySelector(".lit-title").textContent = e.text;
      row.querySelector("button").addEventListener("click", () => { const s = st().get("rlog", []); s.splice(i, 1); st().set("rlog", s); renderLog(); });
      box.appendChild(row);
    });
  }
  function initLogForm() {
    $("#rlog-add").addEventListener("click", () => {
      const text = $("#rlog-text").value.trim();
      if (!text) return;
      const s = st().get("rlog", []);
      s.push({ date: today(), text });
      st().set("rlog", s); $("#rlog-text").value = ""; renderLog();
    });
  }

  /* ---------- thesis outline ---------- */
  function renderThesis() {
    const box = $("#thesis-list"); if (!box || !J) return;
    const th = st().get("thesis", {});
    box.innerHTML = "";
    J.thesis.forEach(c => {
      const row = document.createElement("div"); row.className = "ms-row";
      const sel = document.createElement("select");
      ["not started", "drafting", "complete"].forEach(o => { const op = document.createElement("option"); op.value = o; op.textContent = o; sel.appendChild(op); });
      sel.value = th[c.id] || "not started";
      sel.addEventListener("change", () => { const s = st().get("thesis", {}); s[c.id] = sel.value; st().set("thesis", s); renderThesis(); });
      const body = document.createElement("div"); body.className = "ms-body";
      body.innerHTML = '<p class="ms-title"></p><p class="hint ms-detail"></p>';
      body.querySelector(".ms-title").textContent = c.name;
      body.querySelector(".ms-detail").textContent = c.guide;
      row.appendChild(sel); row.appendChild(body); box.appendChild(row);
    });
    const n = J.thesis.filter(c => th[c.id] === "complete").length;
    $("#thesis-count").textContent = n + "/" + J.thesis.length + " chapters complete";
  }

  addEventListener("DOMContentLoaded", () => {
    if (!J || !D.app) return;
    renderPhase(); renderElectives(); renderMilestones(); renderWorksheet(); renderLit(); initLitForm(); renderLog(); initLogForm(); renderThesis();
  });
})();