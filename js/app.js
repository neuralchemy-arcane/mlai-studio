/* MLAI Studio app: Coursera-style course player + 3D arenas + grading marker + transcript.
   Boot renders content first; WebGL hero/arenas degrade gracefully if unavailable. */
(function () {
  const T = window.THREE;
  const D = window.MLAI;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem("mlai_" + k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("mlai_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const PASS = 0.6, MASTERY = 0.8;

  /* ================= hero (optional, graceful) ================= */
  function initHero() {
    const cv = $("#hero-canvas"); if (!cv || !T) return;
    let r;
    try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
    catch (e) { cv.style.display = "none"; document.body.classList.add("no-webgl"); return; }
    const sc = new T.Scene();
    const cam = new T.PerspectiveCamera(60, 1, 0.1, 100); cam.position.set(0, 0, 7);
    const N = 1500, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const t = Math.random() * 6.283, p = Math.acos(2 * Math.random() - 1), rad = 2.6 + Math.random() * 1.6;
      pos[i * 3] = rad * Math.sin(p) * Math.cos(t); pos[i * 3 + 1] = rad * Math.sin(p) * Math.sin(t) * 0.6; pos[i * 3 + 2] = rad * Math.cos(p);
      const c = new T.Color().setHSL(0.5 + Math.random() * 0.35, 0.9, 0.6);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setAttribute("color", new T.BufferAttribute(col, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.85 }));
    sc.add(pts);
    const knot = new T.Mesh(new T.TorusKnotGeometry(1.5, 0.32, 140, 20),
      new T.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.25, metalness: 0.7, wireframe: true, transparent: true, opacity: 0.22 }));
    sc.add(knot);
    sc.add(new T.AmbientLight(0xffffff, 0.6));
    const pl = new T.PointLight(0xf472b6, 40); pl.position.set(4, 3, 4); sc.add(pl);
    function size() { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; r.setSize(w, h, false); r.setPixelRatio(Math.min(devicePixelRatio, 2)); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    size(); addEventListener("resize", size);
    (function loop(t) { requestAnimationFrame(loop); pts.rotation.y = t * 0.00006; pts.rotation.x = Math.sin(t * 0.00004) * 0.2; knot.rotation.x = t * 0.0002; knot.rotation.y = t * 0.00013; r.render(sc, cam); })(0);
  }

  /* ================= lab session (shared by overlay + player) ================= */
  function createLabSession(id, els) {
    const def = D.labDefs[id]; if (!def || !T) return null;
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas: els.canvas, antialias: true, alpha: true }); }
    catch (e) { els.wrap.innerHTML = '<p class="hint">WebGL is unavailable in this browser, so the 3D arena cannot render. The lecture notes and graded practice still work.</p>'; return null; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(55, 1, 0.1, 200);
    scene.add(new T.AmbientLight(0xffffff, 0.7));
    const dl = new T.DirectionalLight(0xffffff, 1.4); dl.position.set(5, 8, 4); scene.add(dl);
    const pl = new T.PointLight(0x22d3ee, 30); pl.position.set(-4, 3, -4); scene.add(pl);
    let theta = 0.7, phi = 1.05, dist = 9, target = new T.Vector3(0, 0.4, 0), dragging = false, lx = 0, ly = 0;
    els.canvas.addEventListener("pointerdown", e => { dragging = true; lx = e.clientX; ly = e.clientY; els.canvas.setPointerCapture(e.pointerId); });
    els.canvas.addEventListener("pointermove", e => { if (!dragging) return; theta -= (e.clientX - lx) * 0.006; phi = Math.max(0.15, Math.min(2.9, phi - (e.clientY - ly) * 0.006)); lx = e.clientX; ly = e.clientY; });
    els.canvas.addEventListener("pointerup", () => dragging = false);
    els.canvas.addEventListener("wheel", e => { e.preventDefault(); dist = Math.max(3, Math.min(30, dist + e.deltaY * 0.01)); }, { passive: false });
    const ticks = [];
    const ctx = {
      THREE: T, scene, camera: cam, add: o => scene.add(o),
      slider(label, min, max, step, val, fn) {
        const row = document.createElement("label"); row.className = "ctl";
        row.innerHTML = "<span>" + label + '</span><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><b>' + val + "</b>";
        const inp = row.querySelector("input"), out = row.querySelector("b");
        inp.addEventListener("input", () => { out.textContent = inp.value; fn(parseFloat(inp.value)); });
        els.ctrl.appendChild(row); return inp;
      },
      button(label, fn) { const b = document.createElement("button"); b.className = "btn small"; b.textContent = label; b.addEventListener("click", fn); els.ctrl.appendChild(b); return b; },
      readout: () => els.ro, onTick: f => ticks.push(f)
    };
    def.build(ctx);
    function size() { const w = els.wrap.clientWidth, h = els.wrap.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    size();
    const robs = new ResizeObserver(size); robs.observe(els.wrap);
    let raf;
    (function loop(t) { raf = requestAnimationFrame(loop); cam.position.set(target.x + dist * Math.sin(phi) * Math.cos(theta), target.y + dist * Math.cos(phi), target.z + dist * Math.sin(phi) * Math.sin(theta)); cam.lookAt(target); ticks.forEach(f => f(t)); renderer.render(scene, cam); })(0);
    const visited = store.get("labs", []); if (!visited.includes(id)) { visited.push(id); store.set("labs", visited); }
    return function dispose() {
      cancelAnimationFrame(raf); robs.disconnect();
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); });
      renderer.dispose();
    };
  }
  let overlayDispose = null;
  function openLabOverlay(id) {
    closeLabOverlay();
    const def = D.labDefs[id]; if (!def) return;
    const ov = document.createElement("div"); ov.className = "lab-overlay";
    ov.innerHTML = '<div class="lab-panel"><div class="lab-head"><div><h3></h3><span class="chip"></span></div><button class="x">&times;</button></div><p class="lab-blurb"></p><div class="lab-body"><div class="lab-canvas-wrap"><canvas></canvas></div><div class="lab-controls"></div></div><div class="lab-readout mono"></div></div>';
    document.body.appendChild(ov);
    ov.querySelector("h3").textContent = def.title;
    ov.querySelector(".chip").textContent = def.ch;
    ov.querySelector(".lab-blurb").textContent = def.blurb;
    overlayDispose = createLabSession(id, { canvas: ov.querySelector("canvas"), wrap: ov.querySelector(".lab-canvas-wrap"), ctrl: ov.querySelector(".lab-controls"), ro: ov.querySelector(".lab-readout") });
    ov.querySelector(".x").addEventListener("click", closeLabOverlay);
    ov.addEventListener("click", e => { if (e.target === ov) closeLabOverlay(); });
  }
  function closeLabOverlay() { if (overlayDispose) overlayDispose(); overlayDispose = null; const ov = $(".lab-overlay"); if (ov) ov.remove(); }
  addEventListener("keydown", e => { if (e.key === "Escape") closeLabOverlay(); });

  /* ================= grading marker / quiz runner ================= */
  function runQuiz(container, questions, meta, onDone) {
    let i = 0, correct = 0, answered = false; const detail = [];
    function question() {
      if (i >= questions.length) return finish();
      const q = questions[i];
      container.innerHTML = '<div class="q-head"><span class="chip ' + (meta.kind || "quiz") + '">' + meta.id + (meta.weight ? " &middot; " + meta.weight + "%" : "") + '</span><span class="mono">' + (i + 1) + " / " + questions.length + '</span></div><h4 class="q-text"></h4><div class="opts"></div><div class="q-feed"></div><div class="q-nav"><button class="btn" id="q-next" disabled>Next</button></div>';
      container.querySelector(".q-text").textContent = q.q;
      const opts = container.querySelector(".opts");
      q.o.forEach((o, k) => {
        const b = document.createElement("button"); b.className = "opt"; b.textContent = o;
        b.addEventListener("click", () => {
          if (answered) return; answered = true;
          const ok = k === q.a; if (ok) correct++;
          detail.push({ q: q.q, ok, picked: o, right: q.o[q.a], e: q.e, full: q });
          opts.querySelectorAll(".opt").forEach((el, j) => { el.classList.add(j === q.a ? "right" : (j === k ? "wrong" : "dim")); el.disabled = true; });
          container.querySelector(".q-feed").innerHTML = '<b class="' + (ok ? "good" : "bad") + '">' + (ok ? "Correct." : "Incorrect.") + "</b> " + q.e;
          container.querySelector("#q-next").disabled = false;
        });
        opts.appendChild(b);
      });
      container.querySelector("#q-next").addEventListener("click", () => { i++; answered = false; question(); });
    }
    function finish() {
      const frac = correct / questions.length;
      const deck = store.get("mistakes", []);
      detail.forEach(d => {
        const ix = deck.findIndex(m => m.q === d.q);
        if (!d.ok && ix < 0 && deck.length < 120) deck.push(d.full);
        if (d.ok && ix >= 0) deck.splice(ix, 1);
      });
      store.set("mistakes", deck);
      updateMistakeCount();
      if (window.MLAI.srs) {
        detail.forEach(d => MLAI.srs.record(d.full, d.ok, meta.id));
        MLAI.srs.recordActivity(detail.length, correct, 0);
      }
      onDone(frac, detail);
      marker(container, questions, meta, frac, detail, () => runQuiz(container, questions, meta, onDone));
    }
    question();
  }
  function marker(container, questions, meta, frac, detail, retry) {
    const pct = Math.round(frac * 100);
    const status = frac >= MASTERY ? "MASTERED" : frac >= PASS ? "PASSED" : "NOT YET PASSED";
    const cls = frac >= MASTERY ? "good" : frac >= PASS ? "mid" : "bad";
    let rows = "";
    detail.forEach((d, k) => {
      rows += '<div class="mk-row ' + (d.ok ? "ok" : "no") + '"><span class="mono mk-n">' + (k + 1) + '</span><div class="mk-body"><p class="mk-q"></p><p class="mk-a mono"></p><p class="mk-e"></p></div><span class="mk-flag">' + (d.ok ? "&#10003;" : "&#10007;") + "</span></div>";
    });
    container.innerHTML = '<div class="marker"><div class="mk-top"><div><span class="chip ' + (meta.kind || "quiz") + '">' + meta.id + '</span><h4 style="margin:8px 0 2px">Marker report</h4></div><div class="mk-score"><b class="mono ' + cls + '">' + pct + '%</b><span class="mk-status ' + cls + '">' + status + '</span></div></div><p class="hint">' + detail.filter(d => d.ok).length + " / " + questions.length + ' correct. Pass mark ' + Math.round(PASS * 100) + '%, mastery ' + Math.round(MASTERY * 100) + '%.' + (meta.weight ? " Weight in module: " + meta.weight + "%, contribution " + (frac * meta.weight).toFixed(1) + " marks." : " Formative lesson check.") + '</p><div class="mk-list">' + rows + '</div><div class="q-nav"><button class="btn" id="mk-retry">Retry</button></div></div>';
    container.querySelectorAll(".mk-q").forEach((el, k) => el.textContent = detail[k].q);
    container.querySelectorAll(".mk-a").forEach((el, k) => el.textContent = "your answer: " + detail[k].picked + (detail[k].ok ? "" : "  |  correct: " + detail[k].right));
    container.querySelectorAll(".mk-e").forEach((el, k) => el.textContent = detail[k].e);
    container.querySelector("#mk-retry").addEventListener("click", retry);
  }

  /* ================= course player ================= */
  let cur = null, arenaDispose = null;
  function lessonById(id) { return D.lessons.find(l => l.id === id); }
  function renderSyllabus() {
    const grades = store.get("lgrades", {});
    const box = $("#syllabus"); box.innerHTML = "";
    const mods = [...new Set(D.lessons.map(l => l.mod))];
    mods.forEach(mid => {
      const m = D.modules.find(x => x.id === mid);
      const grp = document.createElement("div"); grp.className = "syl-group";
      grp.innerHTML = '<div class="syl-mod mono"></div>';
      grp.querySelector(".syl-mod").textContent = (m ? m.name : mid);
      D.lessons.filter(l => l.mod === mid).forEach(l => {
        const g = grades[l.id];
        const b = document.createElement("button"); b.className = "syl-lesson" + (cur === l.id ? " active" : "");
        b.innerHTML = '<span class="tick ' + (g && g.best >= PASS ? "done" : "") + '"></span><span class="syl-title"></span><span class="mono syl-pct">' + (g ? Math.round(g.best * 100) + "%" : "") + "</span>";
        b.querySelector(".syl-title").textContent = l.title;
        b.addEventListener("click", () => openLesson(l.id));
        grp.appendChild(b);
      });
      box.appendChild(grp);
    });
  }
  function openLesson(id) {
    cur = id; store.set("current", id);
    const l = lessonById(id);
    if (arenaDispose) { arenaDispose(); arenaDispose = null; }
    $("#lesson-title").textContent = l.title;
    $("#lesson-meta").textContent = l.ch + " - " + l.week + " - " + ((D.modules.find(m => m.id === l.mod) || {}).name || "");
    const learn = $("#pane-learn");
    let html = '<div class="obj"><h5>Learning objectives</h5><ul>' + l.objectives.map(o => "<li>" + o + "</li>").join("") + "</ul></div>";
    html += '<div class="terms">' + l.terms.map(t => '<span class="chip term">' + t + "</span>").join("") + "</div>";
    l.notes.forEach(n => { html += '<div class="note-sec"><h5>' + n.h + "</h5><p>" + n.html + "</p></div>"; });
    html += '<div class="note-cta"><button class="btn" id="go-arena">Open the 3D arena</button> <button class="btn ghost" id="go-practice">Take the graded check</button></div>';
    const cas = (D.coding || []).filter(c => c.lesson === id);
    if (cas.length) html += '<div class="note-cta">' + cas.map(c => '<button class="btn ghost" data-ca="' + c.id + '">Coding assignment ' + c.id + ': ' + c.title + ' &rarr;</button>').join(" ") + "</div>";
    html += '<div class="note-sec"><h5>Your notes</h5><textarea id="lesson-notes" class="lesson-notes" rows="4" placeholder="Private notes for this lesson: derivations to redo, questions for the lecturer, connections to your project. Saved automatically."></textarea></div>';
    learn.innerHTML = html;
    const notesEl = learn.querySelector("#lesson-notes");
    notesEl.value = store.get("notes", {})[id] || "";
    notesEl.addEventListener("input", () => { const n = store.get("notes", {}); n[id] = notesEl.value; store.set("notes", n); });
    learn.querySelector("#go-arena").addEventListener("click", () => setTab("arena"));
    learn.querySelector("#go-practice").addEventListener("click", () => setTab("practice"));
    learn.querySelectorAll("[data-ca]").forEach(b => b.addEventListener("click", () => document.dispatchEvent(new CustomEvent("mlai:open-coding", { detail: b.dataset.ca }))));
    const g = store.get("lgrades", {})[id];
    $("#pane-practice").innerHTML = '<div class="prac-intro"><h5>Graded lesson check</h5><p class="hint">' + l.quiz.length + ' questions. Pass ' + Math.round(PASS * 100) + '%, mastery ' + Math.round(MASTERY * 100) + '%. ' + (g ? "Best so far " + Math.round(g.best * 100) + "% over " + g.attempts + " attempt(s)." : "Not attempted yet.") + '</p><button class="btn" id="prac-start">' + (g ? "Retake check" : "Start check") + "</button></div>";
    $("#pane-practice").querySelector("#prac-start").addEventListener("click", () => {
      runQuiz($("#pane-practice"), l.quiz, { id: l.id, kind: "quiz", title: l.title }, (frac) => {
        const all = store.get("lgrades", {}); const prev = all[id] || { best: 0, attempts: 0 };
        all[id] = { best: Math.max(prev.best, frac), attempts: prev.attempts + 1, last: frac };
        store.set("lgrades", all); renderSyllabus(); renderTranscript(); updateProgress();
      });
    });
    const idx = D.lessons.findIndex(x => x.id === id);
    $("#prev-lesson").disabled = idx === 0;
    $("#next-lesson").disabled = idx === D.lessons.length - 1;
    $("#prev-lesson").onclick = () => openLesson(D.lessons[idx - 1].id);
    $("#next-lesson").onclick = () => openLesson(D.lessons[idx + 1].id);
    setTab("learn");
    renderSyllabus();
  }
  function setTab(tab) {
    $$("#course .tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tab));
    $("#pane-learn").style.display = tab === "learn" ? "" : "none";
    $("#pane-arena").style.display = tab === "arena" ? "" : "none";
    $("#pane-practice").style.display = tab === "practice" ? "" : "none";
    if (arenaDispose) { arenaDispose(); arenaDispose = null; }
    if (tab === "arena") {
      const l = lessonById(cur);
      const mount = $("#arena-mount");
      mount.innerHTML = '<div class="lab-body"><div class="lab-canvas-wrap"><canvas></canvas></div><div class="lab-controls"></div></div><div class="lab-readout mono"></div><p class="hint arena-hint"></p>';
      mount.querySelector(".arena-hint").textContent = D.labDefs[l.arena].blurb + "  Drag to orbit, scroll to zoom.";
      arenaDispose = createLabSession(l.arena, { canvas: mount.querySelector("canvas"), wrap: mount.querySelector(".lab-canvas-wrap"), ctrl: mount.querySelector(".lab-controls"), ro: mount.querySelector(".lab-readout") });
    }
  }

  /* ================= transcript / marker overview ================= */
  function renderTranscript() {
    const lg = store.get("lgrades", {}), sc = store.get("scores", {});
    let mark = 0;
    const sum = [...D.quizzes, ...D.assignments];
    sum.forEach(a => { if (sc[a.id] != null) mark += sc[a.id] * a.weight; });
    $("#tr-mark").textContent = mark.toFixed(1);
    const passed = D.lessons.filter(l => (lg[l.id] || {}).best >= PASS).length;
    $("#tr-lessons").textContent = passed + " / " + D.lessons.length;
    $("#tr-mastered").textContent = D.lessons.filter(l => (lg[l.id] || {}).best >= MASTERY).length;
    const tb = $("#tr-lessons-table"); tb.innerHTML = "";
    D.lessons.forEach(l => {
      const g = lg[l.id];
      const tr = document.createElement("div"); tr.className = "tr-row";
      tr.innerHTML = '<span class="mono tr-id">' + l.id + '</span><span class="tr-title"></span><span class="mono tr-grade ' + (g ? (g.best >= MASTERY ? "good" : g.best >= PASS ? "mid" : "bad") : "") + '">' + (g ? Math.round(g.best * 100) + "%" : "--") + '</span><span class="mono tr-att">' + (g ? g.attempts + " att" : "") + '</span><span class="tr-status">' + (g ? (g.best >= MASTERY ? "MASTERED" : g.best >= PASS ? "PASSED" : "RETRY") : "NOT STARTED") + "</span>";
      tr.querySelector(".tr-title").textContent = l.title;
      tb.appendChild(tr);
    });
    const sb = $("#tr-sum-table"); sb.innerHTML = "";
    sum.forEach(a => {
      const b = sc[a.id];
      const tr = document.createElement("div"); tr.className = "tr-row";
      tr.innerHTML = '<span class="mono tr-id">' + a.id + '</span><span class="tr-title"></span><span class="mono wt">' + a.weight + '%</span><span class="mono tr-grade ' + (b != null ? (b >= MASTERY ? "good" : b >= PASS ? "mid" : "bad") : "") + '">' + (b != null ? Math.round(b * 100) + "%" : "--") + '</span><span class="mono tr-att">' + (b != null ? (b * a.weight).toFixed(1) + " marks" : "") + "</span>";
      tr.querySelector(".tr-title").textContent = a.title;
      sb.appendChild(tr);
    });
    const cg = store.get("cgrades", {}), coding = D.coding || [];
    const cPassed = coding.filter(a => (cg[a.id] || {}).best >= PASS).length;
    $("#tr-coding").textContent = cPassed + "/" + coding.length;
    const cb = $("#tr-coding-table"); cb.innerHTML = "";
    coding.forEach(a => {
      const g = cg[a.id];
      const tr = document.createElement("div"); tr.className = "tr-row";
      tr.innerHTML = '<span class="mono tr-id">' + a.id + '</span><span class="tr-title"></span><span class="mono tr-grade ' + (g ? (g.best >= MASTERY ? "good" : g.best >= PASS ? "mid" : "bad") : "") + '">' + (g ? Math.round(g.best * 100) + "%" : "--") + '</span><span class="mono tr-att">' + (g ? g.attempts + " att" : "") + '</span><span class="tr-status">' + (g ? (g.best >= MASTERY ? "MASTERED" : g.best >= PASS ? "PASSED" : "RETRY") : "NOT STARTED") + "</span>";
      tr.querySelector(".tr-title").textContent = a.title;
      cb.appendChild(tr);
    });
    const ctg = store.get("ctgrades", {}), cts = D.classTests || [];
    const ctPassed = cts.filter(t => (ctg[t.id] || {}).best >= PASS).length;
    $("#tr-ct").textContent = ctPassed + "/" + cts.length;
    const ctb = $("#tr-ct-table"); ctb.innerHTML = "";
    cts.forEach(t => {
      const g = ctg[t.id];
      const tr = document.createElement("div"); tr.className = "tr-row";
      tr.innerHTML = '<span class="mono tr-id">' + t.id + '</span><span class="tr-title"></span><span class="mono tr-grade ' + (g ? (g.best >= MASTERY ? "good" : g.best >= PASS ? "mid" : "bad") : "") + '">' + (g ? Math.round(g.best * 100) + "%" : "--") + '</span><span class="mono tr-att">' + (g ? g.attempts + " att" : "") + '</span><span class="tr-status">' + (g ? (g.best >= MASTERY ? "MASTERED" : g.best >= PASS ? "PASSED" : "RETRY") : "NOT STARTED") + "</span>";
      tr.querySelector(".tr-title").textContent = t.title;
      ctb.appendChild(tr);
    });
    const ms = store.get("milestones", {});
    const msDone = (D.journey ? D.journey.milestones : []).filter(m => ms[m.id]).length;
    $("#tr-research").textContent = msDone + "/" + (D.journey ? D.journey.milestones.length : 0);
    const cert = $("#certificate");
    if (mark >= 50 && passed === D.lessons.length) {
      cert.style.display = "";
      $("#cert-mark").textContent = mark.toFixed(1);
      $("#cert-date").textContent = new Date().toISOString().slice(0, 10);
    } else cert.style.display = "none";
  }

  /* ================= progress / timeline / modules / resources ================= */
  function updateProgress() {
    const lg = store.get("lgrades", {}), sc = store.get("scores", {}), labs = store.get("labs", []);
    const passed = D.lessons.filter(l => (lg[l.id] || {}).best >= PASS).length;
    let mark = 0; [...D.quizzes, ...D.assignments].forEach(a => { if (sc[a.id] != null) mark += sc[a.id] * a.weight; });
    const cg = store.get("cgrades", {}), coding = D.coding || [];
    const cPassed = coding.filter(a => (cg[a.id] || {}).best >= PASS).length;
    const ctg = store.get("ctgrades", {}), cts = D.classTests || [];
    const ctPassed = cts.filter(t => (ctg[t.id] || {}).best >= PASS).length;
    const ms = store.get("milestones", {});
    const msDone = (D.journey ? D.journey.milestones : []).filter(m => ms[m.id]).length;
    const ready = Math.round((passed / D.lessons.length) * 30 + (mark / 100) * 20 + (labs.length / Object.keys(D.labDefs).length) * 10 + (coding.length ? cPassed / coding.length : 0) * 20 + (cts.length ? ctPassed / cts.length : 0) * 15 + (D.journey ? msDone / D.journey.milestones.length : 0) * 5);
    $("#prog-ready").textContent = ready + "%";
    $("#prog-ready-bar").style.width = ready + "%";
    $("#prog-mark").textContent = mark.toFixed(1);
    $("#prog-lessons").textContent = passed + "/" + D.lessons.length;
    $("#prog-labs").textContent = labs.length + "/" + Object.keys(D.labDefs).length;
    $("#prog-coding").textContent = cPassed + "/" + coding.length;
    $("#prog-ct").textContent = ctPassed + "/" + cts.length;
    $("#prog-research").textContent = msDone + "/" + (D.journey ? D.journey.milestones.length : 0);
  }
  function renderTimeline() {
    const now = new Date();
    const tl = $("#timeline-list"); tl.innerHTML = "";
    D.timeline.forEach(t => {
      const el = document.createElement("div"); el.className = "tl-row " + t.type;
      el.innerHTML = '<span class="mono tl-weeks"></span><span class="tl-label"></span>';
      el.querySelector(".tl-weeks").textContent = t.weeks; el.querySelector(".tl-label").textContent = t.label;
      tl.appendChild(el);
    });
    const az = $("#assessment-list"); az.innerHTML = "";
    D.mmlAssessments.forEach(a => {
      const d = new Date(a.date || a.due); const days = Math.ceil((d - now) / 86400000);
      const el = document.createElement("div"); el.className = "tl-row assess";
      el.innerHTML = '<span class="chip ' + a.kind + '">' + a.id + '</span><span class="tl-label"></span><span class="mono tl-days"></span>';
      el.querySelector(".tl-label").textContent = (a.date ? "Quiz " : "Assignment due ") + (a.date || a.due) + " - " + a.covers;
      el.querySelector(".tl-days").textContent = days > 0 ? "in " + days + " d" : "past";
      az.appendChild(el);
    });
    const sb = $("#sum-launch"); sb.innerHTML = "";
    [...D.quizzes, ...D.assignments].forEach(a => {
      const b = document.createElement("button"); b.className = "btn small ghost"; b.textContent = a.id + " (" + a.weight + "%)";
      b.addEventListener("click", () => {
        $("#transcript").scrollIntoView({ behavior: "smooth" });
        runQuiz($("#sum-stage"), a.questions, { id: a.id, kind: a.kind || (a.id[0] === "Q" ? "quiz" : "assignment"), weight: a.weight, title: a.title }, (frac) => {
          const all = store.get("scores", {}); all[a.id] = Math.max(all[a.id] || 0, frac); store.set("scores", all);
          renderTranscript(); updateProgress();
        });
      });
      sb.appendChild(b);
    });
  }
  function renderModules() {
    const box = $("#module-grid"); box.innerHTML = "";
    D.modules.forEach(m => {
      const el = document.createElement("div"); el.className = "card module " + m.type;
      el.innerHTML = '<div class="row"><span class="chip ' + m.type + '">' + m.type + '</span><span class="mono wt">' + m.cr + ' cr</span></div><h4></h4><p class="sub mono"></p><p class="desc"></p><p class="sub pre"></p>';
      el.querySelector("h4").textContent = m.name;
      el.querySelector(".sub.mono").textContent = m.weeks + (m.code ? " - " + m.code : "");
      el.querySelector(".desc").textContent = m.desc;
      el.querySelector(".pre").textContent = m.prereq.length ? "Prereq: " + m.prereq.map(p => D.modules.find(x => x.id === p).name).join(", ") : "";
      box.appendChild(el);
    });
  }
  function renderLabsGrid() {
    const box = $("#lab-grid"); box.innerHTML = "";
    Object.entries(D.labDefs).forEach(([id, l]) => {
      const el = document.createElement("button"); el.className = "card lab-card";
      el.innerHTML = '<span class="chip">' + l.ch + '</span><h4></h4><p class="desc"></p><span class="mono go">open 3D lab &rarr;</span>';
      el.querySelector("h4").textContent = l.title; el.querySelector(".desc").textContent = l.blurb;
      el.addEventListener("click", () => openLabOverlay(id));
      box.appendChild(el);
    });
  }
  function renderResources() {
    const box = $("#resource-list"); box.innerHTML = "";
    D.textbooks.forEach(t => {
      const el = document.createElement("div"); el.className = "card res";
      el.innerHTML = '<div class="row"><span class="chip ' + (t.free ? "free" : "pay") + '">' + (t.free ? "free" : "paywalled") + '</span><span class="sub mono"></span></div><h4></h4><p class="sub auth"></p><p class="desc"></p><div class="row links"></div>';
      el.querySelector(".sub.mono").textContent = t.module;
      el.querySelector("h4").textContent = t.title;
      el.querySelector(".auth").textContent = t.authors;
      el.querySelector(".desc").textContent = t.note;
      const links = el.querySelector(".links");
      const a2 = document.createElement("a"); a2.className = "btn small ghost"; a2.href = t.url; a2.target = "_blank"; a2.rel = "noopener"; a2.textContent = "official site"; links.appendChild(a2);
      if (t.local) { const sp = document.createElement("span"); sp.className = "mono"; sp.style.cssText = "color:var(--mut);font-size:11px"; sp.textContent = "personal copy: " + t.local; links.appendChild(sp); }
      box.appendChild(el);
    });
  }

  function updateMistakeCount() {
    const b = $("#review-mistakes"); if (!b) return;
    const n = store.get("mistakes", []).length;
    b.textContent = n ? "Review " + n + " mistake" + (n === 1 ? "" : "s") : "Review mistakes (none yet)";
    b.disabled = !n;
  }

  /* Shared API for the class-test and journey UIs. */
  window.MLAI.app = { runQuiz, store, PASS, MASTERY, refresh() { renderSyllabus(); renderTranscript(); updateProgress(); updateMistakeCount(); } };

  /* ================= boot ================= */
  addEventListener("DOMContentLoaded", () => {
    renderSyllabus(); renderTimeline(); renderModules(); renderLabsGrid(); renderResources(); renderTranscript(); updateProgress();
    $("#year").textContent = D.program.year;
    $$("#course .tab").forEach(t => t.addEventListener("click", () => setTab(t.dataset.tab)));
    $$("[data-nav]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); document.querySelector(a.getAttribute("href")).scrollIntoView({ behavior: "smooth" }); }));
    $("#continue-btn").addEventListener("click", () => { openLesson(store.get("current", D.lessons[0].id)); $("#course").scrollIntoView({ behavior: "smooth" }); });
    $("#print-transcript").addEventListener("click", () => window.print());
    document.addEventListener("mlai:grades-changed", () => { renderTranscript(); updateProgress(); updateMistakeCount(); });
    updateMistakeCount();
    $("#review-mistakes").addEventListener("click", () => {
      const deck = store.get("mistakes", []);
      if (!deck.length) return;
      $("#transcript").scrollIntoView({ behavior: "smooth" });
      runQuiz($("#sum-stage"), deck.slice(), { id: "REVIEW", kind: "quiz", title: "Mistake review" }, () => { renderTranscript(); updateProgress(); updateMistakeCount(); });
    });
    $("#export-progress").addEventListener("click", () => {
      const data = {};
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("mlai_")) data[k] = localStorage.getItem(k); }
      const blob = new Blob([JSON.stringify({ exported: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = "mlai-progress-" + new Date().toISOString().slice(0, 10) + ".json"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
    $("#import-progress").addEventListener("click", () => $("#import-file").click());
    $("#import-file").addEventListener("change", async () => {
      const f = $("#import-file").files[0]; if (!f) return;
      try {
        const obj = JSON.parse(await f.text());
        const data = obj.data || obj;
        Object.keys(data).forEach(k => { if (k.startsWith("mlai_")) localStorage.setItem(k, typeof data[k] === "string" ? data[k] : JSON.stringify(data[k])); });
        location.reload();
      } catch (e) { alert("Import failed: " + e.message); }
      $("#import-file").value = "";
    });
    openLesson(store.get("current", D.lessons[0].id));
    try { initHero(); } catch (e) { document.body.classList.add("no-webgl"); }
  });
})();
