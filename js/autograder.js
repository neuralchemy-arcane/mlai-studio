/* Automarker manager: worker lifecycle, timeout enforcement, file ingestion
   (.py / .ipynb / .txt / .md) and upload-to-assignment matching. */
window.MLAI = window.MLAI || {};
MLAI.autograder = (function () {
  const WORKER_URL = "js/grade-worker.js";
  let worker = null, status = "idle", seq = 0, pending = null, timer = null;
  const subs = new Set();

  function setStatus(s, detail) { status = s; subs.forEach(f => { try { f(s, detail); } catch (e) {} }); }
  function onStatus(f) { subs.add(f); return () => subs.delete(f); }

  function ensure() {
    if (worker) return;
    setStatus("loading");
    try { worker = new Worker(WORKER_URL); }
    catch (e) { setStatus("error", String(e)); return; }
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === "ready") setStatus("ready");
      else if (m.type === "init-error") {
        setStatus("error", m.error);
        if (worker) worker.terminate();
        worker = null;
        if (pending) { clearTimeout(timer); const p = pending; pending = null; p.reject(new Error("Engine failed to load: " + m.error)); }
      } else if (m.type === "result" && pending && m.id === pending.id) {
        clearTimeout(timer);
        const p = pending; pending = null;
        p.resolve(m);
      }
    };
    worker.onerror = (e) => {
      setStatus("error", e.message || "worker error");
      if (worker) worker.terminate();
      worker = null;
      if (pending) { clearTimeout(timer); const p = pending; pending = null; p.reject(new Error(e.message || "worker error")); }
    };
    worker.postMessage({ type: "init" });
  }

  function grade(code, tests, timeoutMs) {
    timeoutMs = timeoutMs || 60000;
    ensure();
    return new Promise((resolve, reject) => {
      if (!worker) { reject(new Error("Automarker engine unavailable in this browser")); return; }
      if (pending) { reject(new Error("A grading job is already running")); return; }
      const id = ++seq;
      pending = { id, resolve, reject };
      timer = setTimeout(() => {
        if (worker) worker.terminate();
        worker = null; pending = null;
        setStatus("idle");
        resolve({ results: [], stdout: "", timedOut: true,
          error: "Timed out after " + Math.round(timeoutMs / 1000) + "s. The engine was restarted — check for infinite loops or very large iteration counts." });
      }, timeoutMs);
      const send = () => { if (worker) worker.postMessage({ type: "grade", id, code, tests }); };
      if (status === "ready") send();
      else {
        const un = onStatus((s, detail) => {
          if (s === "ready") { un(); send(); }
          else if (s === "error") { un(); clearTimeout(timer); pending = null; reject(new Error("Engine failed to load: " + (detail || ""))); }
        });
      }
    });
  }

  function readText(file) {
    if (typeof file.text === "function") return file.text();
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(r.error || new Error("Could not read file"));
      r.readAsText(file);
    });
  }

  async function ingest(file) {
    const name = (file.name || "").toLowerCase();
    const text = await readText(file);
    if (name.endsWith(".ipynb")) {
      let nb;
      try { nb = JSON.parse(text); } catch (e) { throw new Error("Could not parse notebook JSON"); }
      const code = (nb.cells || [])
        .filter(c => c.cell_type === "code")
        .map(c => {
          const src = Array.isArray(c.source) ? c.source.join("") : String(c.source || "");
          return src.split("\n").map(l => (/^\s*[%!]/.test(l) || /get_ipython\(/.test(l)) ? "# [notebook magic removed] " + l : l).join("\n");
        })
        .join("\n\n");
      return { text: code, kind: "ipynb" };
    }
    if (name.endsWith(".py") || name.endsWith(".pyw")) return { text, kind: "py" };
    if (name.endsWith(".txt") || name.endsWith(".md")) return { text, kind: "text" };
    throw new Error("Unsupported file type. Upload .py, .ipynb, .txt or .md");
  }

  function match(text) {
    let best = null, bestScore = 0;
    (MLAI.coding || []).forEach(a => {
      let score = 0;
      a.specs.forEach(s => {
        const n = s.sig.split("(")[0].trim();
        if (new RegExp("def\\s+" + n + "\\s*\\(").test(text)) score++;
      });
      if (score > bestScore) { best = a; bestScore = score; }
    });
    return bestScore > 0 ? best : null;
  }

  return { grade, ingest, match, onStatus, ensure, get status() { return status; } };
})();