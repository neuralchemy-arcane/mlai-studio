/* Automarker worker: executes submitted Python inside Pyodide (WebAssembly sandbox)
   with NumPy, then runs the assignment's test suite in the same namespace.
   Runs off the main thread; the manager terminates and restarts it on timeout. */
let py = null;

const RUNNER = `
import json, io, contextlib, traceback
import numpy as np

def __approx(a, b, tol=1e-6):
    try:
        aa = np.asarray(a, dtype=float); bb = np.asarray(b, dtype=float)
        if aa.shape != bb.shape:
            return False
        return bool(np.allclose(aa, bb, atol=tol, rtol=tol))
    except Exception:
        try:
            return abs(float(a) - float(b)) <= tol
        except Exception:
            return a == b

def __run(student, tests):
    ns = {"__name__": "__main__", "approx": __approx, "np": np}
    buf = io.StringIO()
    out = {"results": [], "stdout": "", "error": None}
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(student, "<submission>", "exec"), ns)
    except BaseException:
        out["error"] = traceback.format_exc(limit=8)
        out["stdout"] = buf.getvalue()[-4000:]
        return json.dumps(out)
    ns["approx"] = __approx
    ns["np"] = np
    try:
        exec(compile(tests, "<tests>", "exec"), ns)
    except BaseException:
        out["error"] = "Test harness error:\\n" + traceback.format_exc(limit=8)
        out["stdout"] = buf.getvalue()[-4000:]
        return json.dumps(out)
    for name, points, fn in ns.get("TESTS", []):
        rec = {"name": name, "points": points, "passed": False, "msg": ""}
        try:
            with contextlib.redirect_stdout(buf):
                fn()
            rec["passed"] = True
        except AssertionError as e:
            rec["msg"] = str(e) or "assertion failed"
        except BaseException:
            rec["msg"] = traceback.format_exc(limit=4)
        out["results"].append(rec)
    out["stdout"] = buf.getvalue()[-4000:]
    return json.dumps(out)

__run(__student_code, __test_code)
`;

self.onmessage = async function (e) {
  const msg = e.data;
  if (msg.type === "init") {
    try {
      const base = new URL("../vendor/pyodide/", self.location.href).href;
      importScripts(base + "pyodide.js");
      py = await loadPyodide({ indexURL: base });
      await py.loadPackage("numpy");
      self.postMessage({ type: "ready" });
    } catch (err) {
      self.postMessage({ type: "init-error", error: String((err && err.message) || err) });
    }
    return;
  }
  if (msg.type === "grade") {
    if (!py) {
      self.postMessage({ type: "result", id: msg.id, results: [], stdout: "", error: "Engine not ready" });
      return;
    }
    const t0 = Date.now();
    try {
      py.globals.set("__student_code", msg.code);
      py.globals.set("__test_code", msg.tests);
      const out = JSON.parse(py.runPython(RUNNER));
      out.type = "result";
      out.id = msg.id;
      out.ms = Date.now() - t0;
      self.postMessage(out);
    } catch (err) {
      self.postMessage({ type: "result", id: msg.id, results: [], stdout: "", error: String((err && err.message) || err), ms: Date.now() - t0 });
    }
  }
};