/* Class tests UI: master's-level tests with study notes, graded runner (shared marker),
   best-score tracking and transcript integration. */
(function () {
  const D = window.MLAI;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  let cur = null;

  function api() { return D.app; }
  function byId(id) { return (D.classTests || []).find(t => t.id === id); }

  function renderList() {
    const box = $("#ct-list"); if (!box) return;
    const g = api().store.get("ctgrades", {}); box.innerHTML = "";
    const mods = [...new Set((D.classTests || []).map(t => t.mod))];
    mods.forEach(mid => {
      const m = D.modules.find(x => x.id === mid);
      const grp = document.createElement("div"); grp.className = "syl-group";
      const head = document.createElement("div"); head.className = "syl-mod mono";
      head.textContent = m ? m.name : mid;
      grp.appendChild(head);
      (D.classTests || []).filter(t => t.mod === mid).forEach(t => {
        const gt = g[t.id];
        const b = document.createElement("button");
        b.className = "syl-lesson" + (cur === t.id ? " active" : "");
        b.innerHTML = '<span class="tick ' + (gt && gt.best >= api().PASS ? "done" : "") + '"></span><span class="syl-title"></span><span class="mono syl-pct">' + (gt ? Math.round(gt.best * 100) + "%" : "") + "</span>";
        b.querySelector(".syl-title").textContent = t.id + " " + t.title;
        b.addEventListener("click", () => openCT(t.id));
        grp.appendChild(b);
      });
      box.appendChild(grp);
    });
  }

  function openCT(id) {
    const t = byId(id); if (!t) return;
    cur = id; api().store.set("currentCT", id);
    $("#ct-title").textContent = t.id + " - " + t.title;
    const m = D.modules.find(x => x.id === t.mod);
    $("#ct-meta").textContent = "Master's level - " + (m ? m.name : t.mod) + " - " + t.questions.length + " questions";
    const notes = $("#pane-ct-notes");
    notes.innerHTML = t.notes.map(n => '<div class="note-sec"><h5>' + n.h + "</h5><p>" + n.html + "</p></div>").join("") +
      '<div class="note-cta"><button class="btn" id="ct-go">Sit the class test</button></div>';
    notes.querySelector("#ct-go").addEventListener("click", () => { setTab("test"); startTest(t); });
    const g = api().store.get("ctgrades", {})[id];
    $("#pane-ct-test").innerHTML = '<div class="prac-intro"><h5>Class test ' + t.id + '</h5><p class="hint">' + t.questions.length +
      " master's-level questions. Pass " + Math.round(api().PASS * 100) + "%, mastery " + Math.round(api().MASTERY * 100) + "%. " +
      (g ? "Best so far " + Math.round(g.best * 100) + "% over " + g.attempts + " attempt(s)." : "Not attempted yet.") +
      ' Read the study notes first; every answer is explained in full after submission.</p><button class="btn" id="ct-start">' + (g ? "Retake test" : "Start test") + "</button></div>";
    $("#pane-ct-test").querySelector("#ct-start").addEventListener("click", () => startTest(t));
    setTab("notes"); renderList();
  }

  function startTest(t) {
    api().runQuiz($("#pane-ct-test"), t.questions, { id: t.id, kind: "quiz", title: t.title }, (frac) => {
      const all = api().store.get("ctgrades", {}); const prev = all[t.id] || { best: 0, attempts: 0 };
      all[t.id] = { best: Math.max(prev.best, frac), attempts: prev.attempts + 1, last: frac };
      api().store.set("ctgrades", all);
      renderList(); api().refresh();
    });
  }

  function setTab(tab) {
    $$("#classtests .tab").forEach(x => x.classList.toggle("active", x.dataset.ttab === tab));
    $("#pane-ct-notes").style.display = tab === "notes" ? "" : "none";
    $("#pane-ct-test").style.display = tab === "test" ? "" : "none";
  }

  addEventListener("DOMContentLoaded", () => {
    renderList();
    openCT(api().store.get("currentCT", (D.classTests || [])[0].id));
    $$("#classtests .tab").forEach(x => x.addEventListener("click", () => setTab(x.dataset.ttab)));
    document.addEventListener("mlai:open-ct", e => { openCT(e.detail); $("#classtests").scrollIntoView({ behavior: "smooth" }); });
  });
})();