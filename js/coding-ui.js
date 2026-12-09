/* Coding studio UI: assignment browser, side upload dock (.py/.ipynb/.txt/.md),
   code editor, automarker report, reference-solution reveal, transcript events. */
(function () {
  const D = window.MLAI;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem("mlai_" + k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("mlai_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const PASS = 0.6, MASTERY = 0.8;
  let cur = null, running = false, lastResult = null, pendingUpload = null;

  function byId(id) { return (D.coding || []).find(a => a.id === id); }
  function grades() { return store.get("cgrades", {}); }
  function notify() { document.dispatchEvent(new CustomEvent("mlai:grades-changed")); }

  /* ---------- sidebar list ---------- */
  function renderList() {
    const box = $("#coding-list"); if (!box) return;
    const g = grades(); box.innerHTML = "";
    (D.codingTracks || []).forEach(tr => {
      const grp = document.createElement("div"); grp.className = "syl-group";
      const head = document.createElement("div"); head.className = "syl-mod mono"; head.textContent = tr.name;
      grp.appendChild(head);
      (D.coding || []).filter(a => a.track === tr.id).forEach(a => {
        const gA = g[a.id];
        const b = document.createElement("button");
        b.className = "syl-lesson" + (cur === a.id ? " active" : "");
        b.innerHTML = '<span class="tick ' + (gA && gA.best >= PASS ? "done" : "") + '"></span><span class="syl-title"></span><span class="mono syl-pct">' + (gA ? Math.round(gA.best * 100) + "%" : "") + "</span>";
        b.querySelector(".syl-title").textContent = a.id + " " + a.title;
        b.addEventListener("click", () => openCoding(a.id));
        grp.appendChild(b);
      });
      box.appendChild(grp);
    });
  }

  /* ---------- panes ---------- */
  function openCoding(id) {
    const a = byId(id); if (!a) return;
    cur = id; store.set("currentCode", id); lastResult = null;
    $("#ca-title").textContent = a.id + " - " + a.title;
    const tr = (D.codingTracks || []).find(t => t.id === a.track);
    $("#ca-meta").textContent = (tr ? tr.name : a.track) + " - " + a.skills.join(", ");
    renderBrief(a); renderCodePane(a); renderReportPlaceholder(a);
    setCTab("brief"); renderList();
  }

  function renderBrief(a) {
    const p = $("#pane-brief");
    let html = '<div class="obj"><h5>Skills trained</h5><div class="terms">' + a.skills.map(s => '<span class="chip term">' + s + "</span>").join("") + "</div></div>";
    a.brief.forEach(n => { html += '<div class="note-sec"><h5>' + n.h + "</h5><p>" + n.html + "</p></div>"; });
    html += '<div class="note-sec"><h5>Function contract</h5><div id="brief-specs"></div></div>';
    html += '<div class="note-cta"><button class="btn" id="go-code">Write / upload code</button> <button class="btn ghost" id="go-hints">Hints</button></div><div id="hints-box" style="display:none"></div>';
    p.innerHTML = html;
    const sp = p.querySelector("#brief-specs");
    a.specs.forEach(s => {
      const row = document.createElement("p"); row.className = "spec-row";
      const code = document.createElement("code"); code.className = "mono"; code.textContent = s.sig;
      const desc = document.createElement("span"); desc.textContent = " - " + s.desc;
      row.appendChild(code); row.appendChild(desc); sp.appendChild(row);
    });
    p.querySelector("#go-code").addEventListener("click", () => setCTab("code"));
    p.querySelector("#go-hints").addEventListener("click", () => {
      const box = p.querySelector("#hints-box");
      if (box.style.display === "none") {
        box.innerHTML = '<div class="note-sec"><h5>Hints (no penalty)</h5><ol>' + a.hints.map(h => "<li>" + h + "</li>").join("") + "</ol></div>";
        box.style.display = "";
      } else box.style.display = "none";
    });
  }

  function renderCodePane(a) {
    const p = $("#pane-code");
    const g = grades()[a.id];
    p.innerHTML =
      '<div class="code-head"><span class="chip assignment">' + a.id + '</span><span class="mono" id="engine-status">engine: not loaded (starts on first run)</span></div>' +
      '<p class="hint">Implement every function in the contract. Python 3.12 + NumPy run in your browser via Pyodide - nothing is uploaded to any server. ' +
      (g ? "Best so far " + Math.round(g.best * 100) + "% over " + g.attempts + " attempt(s)." : "Not attempted yet.") + '</p>' +
      '<textarea id="code-editor" class="code-editor mono" spellcheck="false"></textarea>' +
      '<div class="code-actions"><button class="btn" id="run-marker">Run automarker</button> ' +
      '<button class="btn ghost" id="load-starter">Load starter code</button> ' +
      '<button class="btn ghost" id="pick-file">Upload a file&hellip;</button> ' +
      '<span class="mono hint" id="file-note"></span></div>' +
      '<div id="run-status" class="hint"></div>';
    const ed = p.querySelector("#code-editor");
    ed.value = store.get("code_" + a.id, a.starter);
    ed.addEventListener("input", () => store.set("code_" + a.id, ed.value));
    ed.addEventListener("keydown", e => {
      if (e.key === "Tab") {
        e.preventDefault();
        const s = ed.selectionStart, en = ed.selectionEnd;
        ed.value = ed.value.slice(0, s) + "    " + ed.value.slice(en);
        ed.selectionStart = ed.selectionEnd = s + 4;
        store.set("code_" + a.id, ed.value);
      }
    });
    p.querySelector("#load-starter").addEventListener("click", () => { ed.value = a.starter; store.set("code_" + a.id, ed.value); });
    p.querySelector("#pick-file").addEventListener("click", () => $("#file-input").click());
    p.querySelector("#run-marker").addEventListener("click", () => runMarker(a, ed.value));
    updateEngineStatus();
  }

  function renderReportPlaceholder(a) {
    const g = grades()[a.id];
    $("#pane-report").innerHTML = '<p class="hint">' + (g
      ? "Best " + Math.round(g.best * 100) + "% (" + g.earned + "/" + g.total + " points) over " + g.attempts + " attempt(s). Run the automarker to see a fresh per-test report."
      : "No report yet. Write code or upload a file, then run the automarker.") + "</p>";
  }

  function setCTab(tab) {
    $$("#coding .tab").forEach(t => t.classList.toggle("active", t.dataset.ctab === tab));
    $("#pane-brief").style.display = tab === "brief" ? "" : "none";
    $("#pane-code").style.display = tab === "code" ? "" : "none";
    $("#pane-report").style.display = tab === "report" ? "" : "none";
  }

  /* ---------- engine status ---------- */
  function updateEngineStatus() {
    const el = $("#engine-status"); if (!el) return;
    const s = D.autograder.status;
    el.textContent = "engine: " + (s === "ready" ? "ready (Python + NumPy)" : s === "loading" ? "loading Pyodide (~25 MB, once)..." : s === "error" ? "failed - see report" : "not loaded (starts on first run)");
    el.className = "mono " + (s === "ready" ? "good" : s === "error" ? "bad" : "hint");
  }
  D.autograder.onStatus(updateEngineStatus);

  /* ---------- grading ---------- */
  async function runMarker(a, code) {
    if (running) return;
    running = true;
    const btn = $("#run-marker"); if (btn) btn.disabled = true;
    const st = $("#run-status"); if (st) st.textContent = "Running automarker... first run loads the Python engine, which can take a few seconds.";
    setCTab("report");
    $("#pane-report").innerHTML = '<p class="hint">Grading in progress&hellip;</p>';
    let res;
    try { res = await D.autograder.grade(code, a.tests); }
    catch (e) { res = { results: [], stdout: "", error: String((e && e.message) || e) }; }
    running = false;
    if (btn) btn.disabled = false;
    if (st) st.textContent = "";
    lastResult = res;
    const earned = (res.results || []).reduce((s, r) => s + (r.passed ? r.points : 0), 0);
    const totalPts = (res.results || []).reduce((s, r) => s + r.points, 0) || expectedTotal(a);
    const frac = totalPts ? earned / totalPts : 0;
    const all = grades(); const prev = all[a.id] || { best: 0, attempts: 0 };
    all[a.id] = { best: Math.max(prev.best, frac), attempts: prev.attempts + 1, last: frac, earned, total: totalPts };
    store.set("cgrades", all);
    renderReport(a, res, frac, earned, totalPts);
    renderList(); notify();
  }

  function expectedTotal(a) {
    const m = a.tests.match(/\(\s*"[^"]*"\s*,\s*(\d+)\s*,/g) || [];
    return m.reduce((s, x) => s + parseInt(x.match(/(\d+)\s*,\s*$/)[1], 10), 0) || 100;
  }

  function renderReport(a, res, frac, earned, totalPts) {
    const p = $("#pane-report");
    const pct = Math.round(frac * 100);
    const status = frac >= MASTERY ? "MASTERED" : frac >= PASS ? "PASSED" : "NOT YET PASSED";
    const cls = frac >= MASTERY ? "good" : frac >= PASS ? "mid" : "bad";
    p.innerHTML =
      '<div class="marker"><div class="mk-top"><div><span class="chip assignment">' + a.id + '</span><h4 style="margin:8px 0 2px">Automarker report</h4></div>' +
      '<div class="mk-score"><b class="mono ' + cls + '">' + pct + '%</b><span class="mk-status ' + cls + '">' + status + '</span></div></div>' +
      '<p class="hint">' + earned + " / " + totalPts + ' points. Pass ' + Math.round(PASS * 100) + '%, mastery ' + Math.round(MASTERY * 100) + '%.' +
      (res.ms ? " Graded in " + (res.ms / 1000).toFixed(1) + "s." : "") + '</p>' +
      (res.error ? '<div class="err-box mono"></div>' : "") +
      '<div class="mk-list"></div>' +
      (res.stdout ? '<h5 class="mono">program output</h5><pre class="stdout mono"></pre>' : "") +
      '<div class="q-nav"><button class="btn" id="rp-retry">Edit &amp; retry</button> <button class="btn ghost" id="rp-solution" style="display:none">Show reference solution</button></div>' +
      '<div id="solution-box" style="display:none"></div></div>';
    if (res.error) p.querySelector(".err-box").textContent = res.error;
    const list = p.querySelector(".mk-list");
    (res.results || []).forEach((r, k) => {
      const row = document.createElement("div"); row.className = "mk-row " + (r.passed ? "ok" : "no");
      row.innerHTML = '<span class="mono mk-n">' + (k + 1) + '</span><div class="mk-body"><p class="mk-q"></p><p class="mk-e mono"></p></div><span class="mk-flag">' + (r.passed ? "&#10003;" : "&#10007;") + '</span><span class="mono mk-pts">' + (r.passed ? r.points : 0) + "/" + r.points + "</span>";
      row.querySelector(".mk-q").textContent = r.name;
      row.querySelector(".mk-e").textContent = r.passed ? "passed" : (r.msg || "failed");
      list.appendChild(row);
    });
    if (res.stdout) p.querySelector(".stdout").textContent = res.stdout;
    p.querySelector("#rp-retry").addEventListener("click", () => setCTab("code"));
    const g = grades()[a.id];
    if (g && g.best >= PASS && D.solutions && D.solutions[a.id]) {
      const sb = p.querySelector("#rp-solution"); sb.style.display = "";
      sb.addEventListener("click", () => {
        const box = p.querySelector("#solution-box");
        if (box.style.display === "none") {
          box.innerHTML = '<h5 class="mono">reference solution (unlocked by passing)</h5><pre class="stdout mono"></pre>';
          box.querySelector("pre").textContent = D.solutions[a.id];
          box.style.display = "";
        } else box.style.display = "none";
      });
    }
  }

  /* ---------- upload dock ---------- */
  async function handleFile(file) {
    const note = $("#upload-note");
    let inc;
    try { inc = await D.autograder.ingest(file); }
    catch (e) { if (note) note.textContent = String((e && e.message) || e); return; }
    const target = D.autograder.match(inc.text);
    if (!target) {
      pendingUpload = { name: file.name, text: inc.text };
      if (note) note.textContent = "Could not auto-match " + file.name + " to an assignment. Choose one:";
      const sel = $("#upload-target"); sel.style.display = "";
      $("#upload-apply").style.display = "";
      return;
    }
    applyUpload(target, inc.text, file.name);
  }
  function applyUpload(a, text, name) {
    pendingUpload = null;
    $("#upload-target").style.display = "none";
    $("#upload-apply").style.display = "none";
    openCoding(a.id);
    store.set("code_" + a.id, text);
    const ed = $("#code-editor"); if (ed) ed.value = text;
    const fn = $("#file-note"); if (fn) fn.textContent = "loaded: " + name;
    const note = $("#upload-note"); if (note) note.textContent = name + " matched to " + a.id + " - grading...";
    setCTab("code");
    runMarker(a, text);
  }

  function initDock() {
    const dock = $("#upload-dock"), input = $("#file-input");
    if (!dock || !input) return;
    input.addEventListener("change", () => { if (input.files && input.files[0]) handleFile(input.files[0]); input.value = ""; });
    ["dragenter", "dragover"].forEach(ev => dock.addEventListener(ev, e => { e.preventDefault(); dock.classList.add("over"); }));
    ["dragleave", "drop"].forEach(ev => dock.addEventListener(ev, e => { e.preventDefault(); dock.classList.remove("over"); }));
    dock.addEventListener("drop", e => { const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) handleFile(f); });
    dock.addEventListener("click", e => { if (e.target.tagName !== "SELECT" && e.target.tagName !== "BUTTON") input.click(); });
    const sel = $("#upload-target");
    (D.coding || []).forEach(a => {
      const o = document.createElement("option"); o.value = a.id; o.textContent = a.id + " - " + a.title; sel.appendChild(o);
    });
    $("#upload-apply").addEventListener("click", () => {
      if (pendingUpload) applyUpload(byId(sel.value), pendingUpload.text, pendingUpload.name);
    });
  }

  /* ---------- boot ---------- */
  addEventListener("DOMContentLoaded", () => {
    renderList(); initDock();
    openCoding(store.get("currentCode", (D.coding || [])[0].id));
    $$("#coding .tab").forEach(t => t.addEventListener("click", () => setCTab(t.dataset.ctab)));
    document.addEventListener("mlai:open-coding", e => {
      openCoding(e.detail);
      $("#coding").scrollIntoView({ behavior: "smooth" });
    });
  });
})();