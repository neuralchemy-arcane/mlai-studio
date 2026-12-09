/* Spaced-repetition engine + activity ledger.
   Every graded question becomes a card scheduled at expanding intervals
   (1 -> 3 -> ~7 -> ~16 -> ~35 days, ease-adjusted). Misses return the same day.
   This is the mechanism a textbook cannot provide: the site tracks what you
   are about to forget and resurfaces it on schedule. */
window.MLAI = window.MLAI || {};
MLAI.srs = (function () {
  const KEY = "mlai_srs", AKEY = "mlai_activity";
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const fmt = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const today = () => fmt(new Date());
  const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return fmt(d); };

  function record(q, ok, src) {
    if (!q || !q.q) return;
    const cards = load(KEY, {});
    const c = cards[q.q] || { q, src: src || "", due: today(), ivl: 0, ease: 2.5, reps: 0, lapses: 0 };
    c.q = q; c.src = src || c.src;
    if (ok) {
      c.reps++;
      c.ease = Math.min(2.8, c.ease + 0.05);
      c.ivl = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.max(1, Math.round(c.ivl * c.ease));
      c.due = addDays(today(), c.ivl);
    } else {
      c.lapses++;
      c.ease = Math.max(1.3, c.ease - 0.2);
      c.ivl = 0;
      c.due = today();
    }
    cards[q.q] = c;
    save(KEY, cards);
  }

  function due(limit) {
    const t = today();
    return Object.values(load(KEY, {}))
      .filter(c => c.due <= t)
      .sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : b.lapses - a.lapses)
      .slice(0, limit || 20);
  }

  function stats() {
    const cards = Object.values(load(KEY, {}));
    const t = today();
    return {
      total: cards.length,
      due: cards.filter(c => c.due <= t).length,
      mature: cards.filter(c => c.ivl >= 7).length,
      lapses: cards.reduce((s, c) => s + c.lapses, 0)
    };
  }

  function recordActivity(items, correct, minutes) {
    const act = load(AKEY, {});
    const t = today();
    const a = act[t] || { items: 0, correct: 0, minutes: 0 };
    a.items += items || 0; a.correct += correct || 0; a.minutes += minutes || 0;
    act[t] = a;
    save(AKEY, act);
  }

  function activity() { return load(AKEY, {}); }

  function streak() {
    const act = load(AKEY, {});
    let n = 0, d = today();
    if (!act[d] || !act[d].items) d = addDays(d, -1);
    while (act[d] && act[d].items > 0) { n++; d = addDays(d, -1); }
    return n;
  }

  function lastDays(n) {
    const act = load(AKEY, {});
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = addDays(today(), -i);
      out.push({ date: d, items: (act[d] || {}).items || 0 });
    }
    return out;
  }

  return { record, due, stats, recordActivity, activity, streak, lastDays, today, addDays };
})();