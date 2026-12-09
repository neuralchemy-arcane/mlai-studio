/* WebGL / Three.js interactive labs. Each lab builds into a ctx provided by app.js.
   ctx = { THREE, scene, camera, add, slider, button, readout, onTick, panel } */
window.MLAI = window.MLAI || {};
MLAI.labDefs = {};

(function () {
  const L = MLAI.labDefs;

  function helpers(ctx) {
    const T = ctx.THREE;
    return {
      T,
      axes(s = 3) {
        const g = new T.Group();
        const mk = (dir, col) => {
          const geo = new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), dir.clone().multiplyScalar(s)]);
          g.add(new T.Line(geo, new T.LineBasicMaterial({ color: col })));
        };
        mk(new T.Vector3(1, 0, 0), 0xff5577); mk(new T.Vector3(0, 1, 0), 0x55ff99); mk(new T.Vector3(0, 0, 1), 0x5599ff);
        return g;
      },
      grid(s = 6, d = 12) { return new T.GridHelper(s, d, 0x224455, 0x112233); },
      arrow(from, to, col) {
        const dir = to.clone().sub(from); const len = dir.length();
        const a = new T.ArrowHelper(dir.clone().normalize(), from, len, col, len * 0.2, len * 0.1);
        return a;
      },
      cloud(pts, col, size = 0.06) {
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.Float32BufferAttribute(pts.flat(), 3));
        return new T.Points(geo, new T.PointsMaterial({ color: col, size }));
      },
      sphere(r, col, wire = false) {
        return new T.Mesh(new T.SphereGeometry(r, 20, 16),
          wire ? new T.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.35 })
               : new T.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.2 }));
      },
      surface(fn, nx = 40, range = 3, col = 0x22d3ee) {
        const geo = new T.PlaneGeometry(range * 2, range * 2, nx, nx);
        geo.rotateX(-Math.PI / 2);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), z = pos.getZ(i);
          pos.setY(i, fn(x, z));
        }
        geo.computeVertexNormals();
        return new T.Mesh(geo, new T.MeshStandardMaterial({ color: col, roughness: 0.5, metalness: 0.15, side: T.DoubleSide, transparent: true, opacity: 0.9 }));
      },
      // Jacobi eigen-decomposition of a symmetric 3x3 (array of 9). Returns {vals, vecs}
      eig3(m) {
        let a = m.slice(); const v = [1, 0, 0, 0, 1, 0, 0, 0, 1];
        const idx = (i, j) => i * 3 + j;
        for (let sweep = 0; sweep < 32; sweep++) {
          let off = Math.abs(a[1]) + Math.abs(a[2]) + Math.abs(a[5]);
          if (off < 1e-10) break;
          for (let p = 0; p < 2; p++) for (let q = p + 1; q < 3; q++) {
            if (Math.abs(a[idx(p, q)]) < 1e-12) continue;
            const theta = (a[idx(q, q)] - a[idx(p, p)]) / (2 * a[idx(p, q)]);
            const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
            const c = 1 / Math.sqrt(t * t + 1), s = t * c;
            const app = a[idx(p, p)], aqq = a[idx(q, q)], apq = a[idx(p, q)];
            a[idx(p, p)] = app - t * apq; a[idx(q, q)] = aqq + t * apq; a[idx(p, q)] = a[idx(q, p)] = 0;
            for (let k = 0; k < 3; k++) {
              if (k !== p && k !== q) {
                const akp = a[idx(k, p)], akq = a[idx(k, q)];
                a[idx(k, p)] = a[idx(p, k)] = c * akp - s * akq;
                a[idx(k, q)] = a[idx(q, k)] = s * akp + c * akq;
              }
              const vkp = v[idx(k, p)], vkq = v[idx(k, q)];
              v[idx(k, p)] = c * vkp - s * vkq; v[idx(k, q)] = s * vkp + c * vkq;
            }
          }
        }
        const vals = [a[0], a[4], a[8]];
        const order = [0, 1, 2].sort((i, j) => vals[j] - vals[i]);
        return {
          vals: order.map(i => vals[i]),
          vecs: order.map(i => [v[idx(0, i)], v[idx(1, i)], v[idx(2, i)]])
        };
      }
    };
  }

  /* ---- Ch2 Linear Algebra: live matrix transform ---- */
  L.transform = {
    title: "Linear Transform Lab", ch: "MML Ch2", quiz: "Q1",
    blurb: "Drag the sliders to apply a 3x3 matrix to the unit cube and basis. Watch volume scale by |det| and see rank collapse.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      ctx.add(H.grid()); ctx.add(H.axes(2.5));
      const ghost = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0x334455, wireframe: true, transparent: true, opacity: 0.4 }));
      ghost.position.set(0.5, 0.5, 0.5); ctx.add(ghost);
      const cube = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55, roughness: 0.3 }));
      const edges = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: 0x67e8f9 }));
      const grp = new T.Group(); grp.add(cube); grp.add(edges); ctx.add(grp);
      const basis = [0xff5577, 0x55ff99, 0x5599ff].map(c => H.arrow(new T.Vector3(), new T.Vector3(1, 0, 0), c));
      const bgrp = new T.Group(); basis.forEach(a => bgrp.add(a)); ctx.add(bgrp);
      const ro = ctx.readout();
      const m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const apply = () => {
        const M = new T.Matrix4().set(m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, 0, 0, 0, 1);
        grp.matrix.copy(M); grp.matrixAutoUpdate = false;
        bgrp.children.forEach((a, i) => {
          const v = new T.Vector3(m[i], m[3 + i], m[6 + i]);
          a.setDirection(v.clone().normalize()); a.setLength(Math.max(v.length(), 0.001), 0.2, 0.1);
        });
        const det = m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
        ro.textContent = "det = " + det.toFixed(2) + "  | volume scale = " + Math.abs(det).toFixed(2);
      };
      const labels = ["a11", "a12", "a13", "a21", "a22", "a23", "a31", "a32", "a33"];
      labels.forEach((lb, i) => ctx.slider(lb, -2, 2, 0.1, m[i], v => { m[i] = v; apply(); }));
      ctx.button("Reset", () => { for (let i = 0; i < 9; i++) m[i] = (i % 4 === 0) ? 1 : 0; apply(); });
      apply();
    }
  };

  /* ---- Ch3 Analytic Geometry: norms, dot, projection ---- */
  L.geometry = {
    title: "Vector Geometry Lab", ch: "MML Ch3", quiz: "Q1",
    blurb: "Two vectors in 3D. See the inner product, the angle, and the orthogonal projection of u onto v.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      ctx.add(H.grid()); ctx.add(H.axes(3));
      const au = H.arrow(new T.Vector3(), new T.Vector3(2, 1, 1), 0x22d3ee);
      const av = H.arrow(new T.Vector3(), new T.Vector3(1, 0, 0), 0xf472b6);
      const ap = H.arrow(new T.Vector3(), new T.Vector3(1, 0, 0), 0xfacc15);
      ctx.add(au); ctx.add(av); ctx.add(ap);
      const drop = new T.Line(new T.BufferGeometry(), new T.LineDashedMaterial({ color: 0xfacc15, dashSize: 0.1, gapSize: 0.08 }));
      ctx.add(drop);
      const ro = ctx.readout();
      let ua = 0.6, ul = 2.4, va = 0.0, vl = 2.0;
      const upd = () => {
        const u = new T.Vector3(Math.cos(ua) * ul, Math.sin(ua) * ul * 0.6, ul * 0.4);
        const v = new T.Vector3(Math.cos(va) * vl, Math.sin(va) * vl * 0.3, 0);
        au.setDirection(u.clone().normalize()); au.setLength(u.length(), 0.25, 0.12);
        av.setDirection(v.clone().normalize()); av.setLength(v.length(), 0.25, 0.12);
        const vn = v.clone().normalize(); const proj = vn.multiplyScalar(u.dot(v.clone().normalize()));
        ap.setDirection(proj.clone().normalize() || new T.Vector3(1, 0, 0)); ap.setLength(Math.max(proj.length(), 0.001), 0.2, 0.1);
        drop.geometry.setFromPoints([u, proj]); drop.computeLineDistances();
        const cos = u.dot(v) / (u.length() * v.length());
        ro.textContent = "u.v = " + u.dot(v).toFixed(2) + "  angle = " + (Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI).toFixed(1) + " deg  |proj| = " + proj.length().toFixed(2);
      };
      ctx.slider("u angle", 0, 6.28, 0.05, ua, v => { ua = v; upd(); });
      ctx.slider("u length", 0.3, 3, 0.1, ul, v => { ul = v; upd(); });
      ctx.slider("v angle", 0, 6.28, 0.05, va, v => { va = v; upd(); });
      ctx.slider("v length", 0.3, 3, 0.1, vl, v => { vl = v; upd(); });
      upd();
    }
  };

  /* ---- Ch4 Decompositions: eigen / SVD of a symmetric map ---- */
  L.svd = {
    title: "Eigen / SVD Ellipsoid Lab", ch: "MML Ch4", quiz: "Q2",
    blurb: "A symmetric 2x2 map sends the unit circle to an ellipse. The ellipse axes are eigenvectors; their lengths are singular values.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      ctx.add(H.grid()); ctx.add(H.axes(3));
      const circle = new T.LineLoop(new T.BufferGeometry().setFromPoints(
        Array.from({ length: 64 }, (_, i) => new T.Vector3(Math.cos(i / 64 * 6.283), 0, Math.sin(i / 64 * 6.283)))),
        new T.LineBasicMaterial({ color: 0x334455 }));
      ctx.add(circle);
      const ell = new T.LineLoop(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0x22d3ee }));
      ctx.add(ell);
      const ax1 = H.arrow(new T.Vector3(), new T.Vector3(1, 0, 0), 0xf472b6);
      const ax2 = H.arrow(new T.Vector3(), new T.Vector3(0, 0, 1), 0xfacc15);
      ctx.add(ax1); ctx.add(ax2);
      const ro = ctx.readout();
      let a = 1.5, b = 0.6, c = 1.0;
      const upd = () => {
        const pts = [];
        for (let i = 0; i < 64; i++) {
          const t = i / 64 * 6.283, x = Math.cos(t), z = Math.sin(t);
          pts.push(new T.Vector3(a * x + b * z, 0, b * x + c * z));
        }
        ell.geometry.setFromPoints(pts);
        const tr = a + c, det = a * c - b * b;
        const disc = Math.sqrt(Math.max(tr * tr / 4 - det, 0));
        const l1 = tr / 2 + disc, l2 = tr / 2 - disc;
        const v1 = Math.abs(b) > 1e-9 ? new T.Vector3(l1 - c, 0, b).normalize() : new T.Vector3(1, 0, 0);
        const v2 = new T.Vector3(-v1.z, 0, v1.x);
        ax1.setDirection(v1); ax1.setLength(Math.sqrt(Math.max(l1, 0.001)), 0.2, 0.1);
        ax2.setDirection(v2); ax2.setLength(Math.sqrt(Math.max(l2, 0.001)), 0.2, 0.1);
        ro.textContent = "eigenvalues = " + l1.toFixed(2) + ", " + l2.toFixed(2) + "  singular values = " + Math.sqrt(Math.max(l1, 0)).toFixed(2) + ", " + Math.sqrt(Math.max(l2, 0)).toFixed(2);
      };
      ctx.slider("a", -2, 3, 0.1, a, v => { a = v; upd(); });
      ctx.slider("b (off-diag)", -2, 2, 0.1, b, v => { b = v; upd(); });
      ctx.slider("c", -2, 3, 0.1, c, v => { c = v; upd(); });
      upd();
    }
  };

  /* ---- Ch5 Vector Calculus: gradient + tangent plane ---- */
  L.gradient = {
    title: "Gradient & Tangent Plane Lab", ch: "MML Ch5", quiz: "Q2",
    blurb: "A surface z=f(x,y). The arrow is the gradient (steepest ascent); the disc is the tangent plane at the probe point.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      const f = (x, y) => 0.4 * (x * x + y * y) + 0.3 * Math.sin(2 * x) * Math.cos(2 * y);
      const gx = (x, y) => 0.8 * x + 0.6 * Math.cos(2 * x) * Math.cos(2 * y);
      const gy = (x, y) => 0.8 * y - 0.6 * Math.sin(2 * x) * Math.sin(2 * y);
      ctx.add(H.surface(f, 48, 3, 0x22d3ee)); ctx.add(H.axes(3));
      const probe = H.sphere(0.09, 0xfacc15); ctx.add(probe);
      const garrow = H.arrow(new T.Vector3(), new T.Vector3(0, 1, 0), 0xf472b6); ctx.add(garrow);
      const plane = new T.Mesh(new T.CircleGeometry(0.9, 32), new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.3, side: T.DoubleSide }));
      ctx.add(plane);
      const ro = ctx.readout();
      let px = 1, py = 1;
      const upd = () => {
        const z = f(px, py); probe.position.set(px, z, py);
        const g = new T.Vector3(gx(px, py), 0, gy(px, py));
        garrow.position.copy(probe.position);
        garrow.setDirection(g.clone().normalize() || new T.Vector3(1, 0, 0)); garrow.setLength(Math.max(g.length(), 0.001) * 0.6, 0.2, 0.1);
        const n = new T.Vector3(-gx(px, py), 1, -gy(px, py)).normalize();
        plane.position.copy(probe.position);
        plane.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n);
        ro.textContent = "grad f = (" + gx(px, py).toFixed(2) + ", " + gy(px, py).toFixed(2) + ")  |grad| = " + g.length().toFixed(2);
      };
      ctx.slider("probe x", -3, 3, 0.1, px, v => { px = v; upd(); });
      ctx.slider("probe y", -3, 3, 0.1, py, v => { py = v; upd(); });
      upd();
    }
  };

  /* ---- Ch6 Probability: bivariate Gaussian ---- */
  L.gaussian = {
    title: "Bivariate Gaussian Lab", ch: "MML Ch6", quiz: "Q3",
    blurb: "The joint density surface. Slide the correlation to tilt the bell; marginals stay Gaussian.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      let mx = 0, my = 0, sx = 1, sy = 1, rho = 0.3;
      let mesh = null;
      const ro = ctx.readout();
      const rebuild = () => {
        if (mesh) ctx.scene.remove(mesh);
        const pdf = (x, y) => {
          const a = (x - mx) / sx, b = (y - my) / sy;
          const q = (a * a - 2 * rho * a * b + b * b) / (1 - rho * rho);
          return 3.0 * Math.exp(-q / 2) / (2 * Math.PI * sx * sy * Math.sqrt(1 - rho * rho));
        };
        mesh = H.surface(pdf, 44, 3.5, 0xa78bfa); ctx.add(mesh);
        ro.textContent = "rho = " + rho.toFixed(2) + "  cov = " + (rho * sx * sy).toFixed(2);
      };
      ctx.add(H.grid());
      ctx.slider("mu_x", -2, 2, 0.1, mx, v => { mx = v; rebuild(); });
      ctx.slider("mu_y", -2, 2, 0.1, my, v => { my = v; rebuild(); });
      ctx.slider("sigma_x", 0.3, 2, 0.1, sx, v => { sx = v; rebuild(); });
      ctx.slider("sigma_y", 0.3, 2, 0.1, sy, v => { sy = v; rebuild(); });
      ctx.slider("rho", -0.9, 0.9, 0.05, rho, v => { rho = v; rebuild(); });
      rebuild();
    }
  };

  /* ---- Ch7 Optimisation: gradient descent on a loss surface ---- */
  L.optim = {
    title: "Gradient Descent Trajectory Lab", ch: "MML Ch7", quiz: "Q3",
    blurb: "Watch a ball roll down a loss surface. Raise the learning rate to see oscillation and divergence; add momentum to smooth it.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      let bowl = true;
      const f = (x, y) => bowl ? 0.5 * (x * x + 3 * y * y) : 0.15 * ((x * x + y * y) ** 2) - 0.6 * (x * x + y * y) + 0.02 * x;
      const g = (x, y) => bowl ? [x, 3 * y] : [0.6 * (x * x + y * y) * x - 1.2 * x + 0.02, 0.6 * (x * x + y * y) * y - 1.2 * y];
      let mesh = H.surface(f, 48, 3, 0x34d399); ctx.add(mesh); ctx.add(H.axes(3));
      const ball = H.sphere(0.1, 0xfacc15); ctx.add(ball);
      const trail = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xf472b6 })); ctx.add(trail);
      const ro = ctx.readout();
      let lr = 0.15, mom = 0.0, x = 2.4, y = 2.2, vx = 0, vy = 0, pts = [], running = true;
      const reset = () => { x = 2.4; y = 2.2; vx = vy = 0; pts = []; };
      ctx.onTick(() => {
        if (!running) return;
        const [gx, gy] = g(x, y);
        vx = mom * vx - lr * gx; vy = mom * vy - lr * gy;
        x += vx; y += vy;
        if (!isFinite(x) || Math.abs(x) > 6 || Math.abs(y) > 6) reset();
        pts.push(new T.Vector3(x, f(x, y) + 0.1, y)); if (pts.length > 300) pts.shift();
        trail.geometry.setFromPoints(pts);
        ball.position.set(x, f(x, y) + 0.1, y);
        ro.textContent = "loss = " + f(x, y).toFixed(3) + "  step = " + lr.toFixed(2) + "  momentum = " + mom.toFixed(2);
      });
      ctx.slider("learning rate", 0.01, 0.9, 0.01, lr, v => lr = v);
      ctx.slider("momentum", 0, 0.9, 0.05, mom, v => mom = v);
      ctx.button("Reset ball", reset);
      ctx.button("Toggle bowl / double-well", () => { bowl = !bowl; ctx.scene.remove(mesh); mesh = H.surface(f, 48, 3, 0x34d399); ctx.add(mesh); reset(); });
    }
  };

  /* ---- Ch8-9 Regression: fit a plane, residuals, ridge ---- */
  L.regression = {
    title: "Linear Regression / Model Fit Lab", ch: "MML Ch8-9", quiz: "Q4",
    blurb: "Noisy 3D data and the least-squares plane. Add ridge regularisation and noise to feel bias-variance and overfitting.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      const ro = ctx.readout();
      let noise = 0.3, lam = 0.0;
      const N = 60; const data = [];
      for (let i = 0; i < N; i++) {
        const x1 = (Math.random() * 4 - 2), x2 = (Math.random() * 4 - 2);
        data.push([x1, x2, 1 + 1.5 * x1 - 0.8 * x2]);
      }
      let cloud = null, plane = null, resid = null;
      const fit = () => {
        const y = data.map(d => d[2] + (Math.random() * 2 - 1) * noise);
        // normal equations with ridge on slopes
        let XtX = [[N, 0, 0], [0, 0, 0], [0, 0, 0]], Xty = [0, 0, 0];
        for (let i = 0; i < N; i++) {
          const r = [1, data[i][0], data[i][1]];
          for (let a = 0; a < 3; a++) { Xty[a] += r[a] * y[i]; for (let b = 0; b < 3; b++) XtX[a][b] += r[a] * r[b]; }
        }
        XtX[1][1] += lam; XtX[2][2] += lam;
        // solve 3x3
        const M = XtX.map((r, i) => [...r, Xty[i]]);
        for (let c = 0; c < 3; c++) {
          let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
          [M[c], M[p]] = [M[p], M[c]];
          for (let r = 0; r < 3; r++) if (r !== c) { const fct = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= fct * M[c][k]; }
        }
        const w = [0, 1, 2].map(i => M[i][3] / M[i][i]);
        if (cloud) ctx.scene.remove(cloud);
        cloud = H.cloud(data.map((d, i) => [d[0], y[i], d[1]]), 0x22d3ee, 0.08); ctx.add(cloud);
        if (plane) ctx.scene.remove(plane);
        plane = H.surface((x, z) => w[0] + w[1] * x + w[2] * z, 20, 2.4, 0xf472b6); ctx.add(plane);
        if (resid) ctx.scene.remove(resid);
        const rp = [];
        data.forEach((d, i) => { rp.push(d[0], y[i], d[1], d[0], w[0] + w[1] * d[0] + w[2] * d[1], d[1]); });
        resid = new T.LineSegments(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(rp, 3)), new T.LineBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.5 }));
        ctx.add(resid);
        let rss = 0; data.forEach((d, i) => { const e = y[i] - (w[0] + w[1] * d[0] + w[2] * d[1]); rss += e * e; });
        ro.textContent = "w = (" + w.map(v => v.toFixed(2)).join(", ") + ")  RSS = " + rss.toFixed(2) + "  ridge = " + lam.toFixed(1);
      };
      ctx.add(H.grid()); ctx.add(H.axes(3));
      ctx.slider("noise", 0, 1.5, 0.05, noise, v => { noise = v; fit(); });
      ctx.slider("ridge lambda", 0, 40, 1, lam, v => { lam = v; fit(); });
      ctx.button("Resample noise", fit);
      fit();
    }
  };

  /* ---- Ch10 PCA ---- */
  L.pca = {
    title: "PCA in 3D Lab", ch: "MML Ch10", quiz: "Q5",
    blurb: "A correlated point cloud. The arrows are principal components scaled by variance. Project to 2D to see information loss.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      const ro = ctx.readout();
      const pts = [];
      for (let i = 0; i < 200; i++) {
        const t = (Math.random() * 2 - 1) * 2;
        pts.push([t + (Math.random() - 0.5) * 0.4, 0.7 * t + (Math.random() - 0.5) * 0.4, 0.3 * t + (Math.random() - 0.5) * 0.9]);
      }
      const mean = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / pts.length);
      const C = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      pts.forEach(p => { const d = p.map((v, k) => v - mean[k]); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a * 3 + b] += d[a] * d[b] / pts.length; });
      const { vals, vecs } = H.eig3(C);
      const cloud = H.cloud(pts, 0x22d3ee, 0.06); ctx.add(cloud); ctx.add(H.axes(3));
      const arrows = vecs.map((v, i) => { const a = H.arrow(new T.Vector3(...mean), new T.Vector3(...mean).add(new T.Vector3(...v).multiplyScalar(Math.sqrt(Math.max(vals[i], 0)) * 2)), [0xf472b6, 0xfacc15, 0x34d399][i]); ctx.add(a); return a; });
      let projected = false;
      const total = vals.reduce((a, b) => a + b, 0);
      ro.textContent = "variance fractions = " + vals.map(v => (v / total).toFixed(2)).join(", ");
      ctx.button("Project onto top-2 PCs", () => {
        projected = !projected;
        const pos = cloud.geometry.attributes.position;
        for (let i = 0; i < pts.length; i++) {
          const d = pts[i].map((v, k) => v - mean[k]);
          let rec = [0, 0, 0];
          const keep = projected ? 2 : 3;
          for (let c = 0; c < keep; c++) { const coef = d.reduce((s, v, k) => s + v * vecs[c][k], 0); for (let k = 0; k < 3; k++) rec[k] += coef * vecs[c][k]; }
          pos.setXYZ(i, mean[0] + rec[0], mean[1] + rec[1], mean[2] + rec[2]);
        }
        pos.needsUpdate = true;
        ro.textContent = projected ? "projected to 2D; retained variance = " + ((vals[0] + vals[1]) / total).toFixed(2) : "variance fractions = " + vals.map(v => (v / total).toFixed(2)).join(", ");
      });
    }
  };

  /* ---- Ch11 GMM / EM ---- */
  L.gmm = {
    title: "Gaussian Mixture / EM Lab", ch: "MML Ch11", quiz: "Q5",
    blurb: "Two clusters and their Gaussian ellipsoids. Step EM to watch responsibilities re-assign points and the likelihood climb.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      const ro = ctx.readout();
      const pts = [];
      for (let i = 0; i < 60; i++) pts.push([Math.random() * 1.2 - 2, Math.random() * 1.2 - 1, Math.random() * 1.2]);
      for (let i = 0; i < 60; i++) pts.push([Math.random() * 1.2 + 1.5, Math.random() * 1.2 + 1, Math.random() * 1.2]);
      const cloud = H.cloud(pts, 0x94a3b8, 0.07); ctx.add(cloud); ctx.add(H.axes(3));
      let mu = [[-1, 0, 0], [1, 1, 0]], sd = [1, 1], w = [0.5, 0.5];
      const ell = [0, 1].map(k => { const m = H.sphere(1, k ? 0xf472b6 : 0x22d3ee, true); ctx.add(m); return m; });
      const place = () => ell.forEach((m, k) => { m.position.set(...mu[k]); m.scale.setScalar(sd[k]); });
      const dens = (p, k) => { const d2 = p.reduce((s, v, i) => s + (v - mu[k][i]) ** 2, 0); return Math.exp(-d2 / (2 * sd[k] * sd[k])) / (sd[k] ** 3); };
      const ll = () => pts.reduce((s, p) => s + Math.log(w[0] * dens(p, 0) + w[1] * dens(p, 1) + 1e-12), 0);
      const step = () => {
        const R = pts.map(p => { const a = w[0] * dens(p, 0), b = w[1] * dens(p, 1); return a / (a + b + 1e-12); });
        for (let k = 0; k < 2; k++) {
          const rk = R.map(r => k ? 1 - r : r); const Nk = rk.reduce((a, b) => a + b, 0) + 1e-9;
          mu[k] = [0, 1, 2].map(i => pts.reduce((s, p, n) => s + rk[n] * p[i], 0) / Nk);
          sd[k] = Math.sqrt(pts.reduce((s, p, n) => s + rk[n] * p.reduce((t, v, i) => t + (v - mu[k][i]) ** 2, 0), 0) / (3 * Nk)) || 0.3;
          w[k] = Nk / pts.length;
        }
        place();
        const col = cloud.geometry.attributes.color;
        ro.textContent = "log-likelihood = " + ll().toFixed(1) + "  weights = " + w.map(v => v.toFixed(2)).join(", ");
      };
      place();
      ro.textContent = "log-likelihood = " + ll().toFixed(1);
      ctx.button("EM step", step);
      ctx.button("Run 10 steps", () => { for (let i = 0; i < 10; i++) step(); });
    }
  };

  /* ---- Ch12 SVM ---- */
  L.svm = {
    title: "Maximum-Margin SVM Lab", ch: "MML Ch12", quiz: "A3",
    blurb: "Two classes in 3D. The plane separates them; the slab is the margin; the nearest points are support vectors.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      const ro = ctx.readout();
      let sep = 1.6;
      const A = [], B = [];
      for (let i = 0; i < 30; i++) A.push([Math.random() * 1.4 - 0.7 - sep / 2, Math.random() * 2 - 1, Math.random() * 2 - 1]);
      for (let i = 0; i < 30; i++) B.push([Math.random() * 1.4 - 0.7 + sep / 2, Math.random() * 2 - 1, Math.random() * 2 - 1]);
      const ca = H.cloud(A, 0x22d3ee, 0.09), cb = H.cloud(B, 0xf472b6, 0.09);
      ctx.add(ca); ctx.add(cb); ctx.add(H.axes(3));
      const plane = new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.3, side: T.DoubleSide }));
      plane.rotation.y = Math.PI / 2; ctx.add(plane);
      const slab = new T.Mesh(new T.BoxGeometry(0.2, 4, 4), new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.12 }));
      ctx.add(slab);
      const upd = () => {
        const mA = A.reduce((s, p) => s + p[0], 0) / A.length, mB = B.reduce((s, p) => s + p[0], 0) / B.length;
        const mid = (mA + mB) / 2;
        plane.position.x = mid; slab.position.x = mid;
        const margin = Math.min(...A.map(p => mid - p[0]), ...B.map(p => p[0] - mid));
        slab.scale.x = Math.max(margin * 2, 0.05) / 0.2;
        ro.textContent = "margin = " + margin.toFixed(2) + "  (maximise this)";
      };
      ctx.slider("class separation", 0.6, 3, 0.1, sep, v => { sep = v; ca.geometry.attributes.position.array.forEach((_, i) => { }); upd(); });
      upd();
    }
  };

  /* ---- Beyond: neural network forward pass ---- */
  L.neural = {
    title: "Neural Network Forward Pass", ch: "Foundations of DL", quiz: null,
    blurb: "A 3-4-4-2 network in 3D. Pulses propagate input to output; toggle the activation to see nonlinearity matter.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      const ro = ctx.readout();
      const layers = [3, 4, 4, 2];
      const nodes = []; const edges = [];
      layers.forEach((n, li) => {
        for (let i = 0; i < n; i++) {
          const x = (li - 1.5) * 2.2, y = (i - (n - 1) / 2) * 1.1;
          const s = H.sphere(0.16, li === 0 ? 0x22d3ee : li === layers.length - 1 ? 0xf472b6 : 0xa78bfa);
          s.position.set(x, y, 0); ctx.add(s); nodes.push({ s, li, i });
        }
      });
      for (let li = 0; li < layers.length - 1; li++) {
        const from = nodes.filter(n => n.li === li), to = nodes.filter(n => n.li === li + 1);
        from.forEach(a => to.forEach(b => {
          const g = new T.BufferGeometry().setFromPoints([a.s.position, b.s.position]);
          const ln = new T.Line(g, new T.LineBasicMaterial({ color: 0x334455, transparent: true, opacity: 0.6 }));
          ctx.add(ln); edges.push(ln);
        }));
      }
      let t = 0, act = "relu";
      const W = [];
      for (let li = 0; li < layers.length - 1; li++) W.push(Array.from({ length: layers[li + 1] }, () => Array.from({ length: layers[li] }, () => Math.random() * 1.6 - 0.8)));
      const f = v => act === "relu" ? Math.max(0, v) : Math.tanh(v);
      ctx.onTick(() => {
        t += 0.02;
        const phase = (t % 4) / 4 * layers.length;
        nodes.forEach(n => {
          const on = Math.abs(n.li - phase) < 0.6;
          n.s.material.emissive = new T.Color(on ? 0x224455 : 0x000000);
          n.s.scale.setScalar(on ? 1.35 : 1);
        });
        const inp = [Math.sin(t), Math.cos(t * 0.7), 0.5];
        let a = inp;
        for (let li = 0; li < W.length; li++) a = W[li].map(row => f(row.reduce((s, w, j) => s + w * a[j], 0)));
        ro.textContent = "output = (" + a.map(v => v.toFixed(2)).join(", ") + ")  activation = " + act;
      });
      ctx.button("Toggle relu / tanh", () => { act = act === "relu" ? "tanh" : "relu"; });
    }
  };

  /* ---- Beyond: Monte Carlo integration ---- */
  L.montecarlo = {
    title: "Monte Carlo Estimation Lab", ch: "Monte Carlo Methods", quiz: null,
    blurb: "Estimate pi by sampling a cube and testing the inscribed sphere. More samples shrink the error as 1/sqrt(N).",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      const ro = ctx.readout();
      const inPts = [], outPts = [];
      const ci = H.cloud([], 0x34d399, 0.05), co = H.cloud([], 0xf472b6, 0.05);
      ctx.add(ci); ctx.add(co);
      const box = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2, 2, 2)), new T.LineBasicMaterial({ color: 0x334455 })); ctx.add(box);
      const sph = H.sphere(1, 0x22d3ee, true); ctx.add(sph);
      let N = 0, hits = 0;
      const add = (n) => {
        for (let i = 0; i < n; i++) {
          const p = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1];
          const inside = p.reduce((s, v) => s + v * v, 0) <= 1;
          (inside ? inPts : outPts).push(p); N++; if (inside) hits++;
        }
        ci.geometry.setAttribute("position", new T.Float32BufferAttribute(inPts.flat(), 3));
        co.geometry.setAttribute("position", new T.Float32BufferAttribute(outPts.flat(), 3));
        const est = 6 * hits / N;
        ro.textContent = "N = " + N + "  pi estimate = " + est.toFixed(4) + "  error = " + Math.abs(est - Math.PI).toFixed(4);
      };
      ctx.slider("samples per click", 50, 2000, 50, 500, v => { addBtn._n = v; });
      const addBtn = ctx.button("Add samples", () => add(addBtn._n || 500)); addBtn._n = 500;
      ctx.button("Reset", () => { inPts.length = 0; outPts.length = 0; N = 0; hits = 0; ci.geometry.setAttribute("position", new T.Float32BufferAttribute([], 3)); co.geometry.setAttribute("position", new T.Float32BufferAttribute([], 3)); ro.textContent = "N = 0"; });
      add(300);
    }
  };

  /* ---- Beyond: RL gridworld value iteration ---- */
  L.rl = {
    title: "RL Gridworld Value Iteration", ch: "Reinforcement Learning", quiz: null,
    blurb: "A 3D gridworld with a goal. Run value iteration to propagate value backwards from the goal; the agent then acts greedily.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      const ro = ctx.readout();
      const n = 7; const goal = [n - 1, n - 1];
      let V = Array.from({ length: n }, () => Array(n).fill(0));
      const tiles = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const m = new T.Mesh(new T.BoxGeometry(0.9, 0.1, 0.9), new T.MeshStandardMaterial({ color: 0x112233 }));
        m.position.set(i - n / 2, 0, j - n / 2); ctx.add(m); tiles.push(m);
      }
      const goalM = H.sphere(0.25, 0x34d399); goalM.position.set(goal[0] - n / 2, 0.4, goal[1] - n / 2); ctx.add(goalM);
      const agent = H.sphere(0.2, 0xfacc15); agent.position.set(-n / 2, 0.4, -n / 2); ctx.add(agent);
      let gamma = 0.9;
      const paint = () => {
        const mx = Math.max(...V.flat(), 1e-9);
        tiles.forEach((m, k) => { const i = Math.floor(k / n), j = k % n; const v = V[i][j] / mx; m.material.color.setRGB(0.1 + 0.2 * v, 0.2 + 0.7 * v, 0.3 + 0.6 * v); m.scale.y = 1 + v * 6; });
      };
      const iter = () => {
        const nv = V.map(r => r.slice());
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          if (i === goal[0] && j === goal[1]) { nv[i][j] = 1; continue; }
          let best = -1;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => {
            const a = i + d[0], b = j + d[1];
            if (a >= 0 && a < n && b >= 0 && b < n) best = Math.max(best, -0.05 + gamma * V[a][b]);
          });
          nv[i][j] = best;
        }
        V = nv; paint();
        ro.textContent = "value at start = " + V[0][0].toFixed(3) + "  gamma = " + gamma.toFixed(2);
      };
      ctx.slider("gamma", 0.5, 0.99, 0.01, gamma, v => gamma = v);
      ctx.button("Value iteration x10", () => { for (let k = 0; k < 10; k++) iter(); });
      ctx.button("Greedy rollout", () => {
        let i = 0, j = 0;
        const path = [[i, j]];
        for (let s = 0; s < 40 && !(i === goal[0] && j === goal[1]); s++) {
          let best = -1e9, bd = null;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const a = i + d[0], b = j + d[1]; if (a >= 0 && a < n && b >= 0 && b < n && V[a][b] > best) { best = V[a][b]; bd = [a, b]; } });
          if (!bd) break; [i, j] = bd; path.push([i, j]);
        }
        let t = 0;
        const move = () => { if (t >= path.length) return; agent.position.set(path[t][0] - n / 2, 0.4, path[t][1] - n / 2); t++; setTimeout(move, 120); };
        move();
      });
      paint();
    }
  };

  /* ---- Beyond: CNN convolution ---- */
  L.cnn = {
    title: "CNN Convolution Lab", ch: "Computer Vision", quiz: null,
    blurb: "A 3D kernel slides over an input feature map; the output map builds up one dot product at a time.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      const ro = ctx.readout();
      const n = 8, k = 3;
      const inp = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Math.sin(i * 0.8) * Math.cos(j * 0.6)));
      const ker = [[1, 0, -1], [1, 0, -1], [1, 0, -1]];
      const inM = [], outM = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const m = new T.Mesh(new T.BoxGeometry(0.85, 0.1, 0.85), new T.MeshStandardMaterial({ color: 0x22d3ee }));
        m.position.set(i - n / 2, inp[i][j] * 0.6, j - n / 2); ctx.add(m); inM.push(m);
      }
      const on = n - k + 1;
      for (let i = 0; i < on; i++) for (let j = 0; j < on; j++) {
        const m = new T.Mesh(new T.BoxGeometry(0.85, 0.1, 0.85), new T.MeshStandardMaterial({ color: 0x112233 }));
        m.position.set(i - on / 2 + 3.5, -1.6, j - on / 2); ctx.add(m); outM.push(m);
      }
      const kbox = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(k * 0.9, 0.6, k * 0.9)), new T.LineBasicMaterial({ color: 0xfacc15 })); ctx.add(kbox);
      let pos = 0;
      const step = () => {
        const i = Math.floor(pos / on), j = pos % on;
        kbox.position.set(i - n / 2 + 1, 0.4, j - n / 2 + 1);
        let s = 0; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) s += inp[i + a][j + b] * ker[a][b];
        const m = outM[pos]; m.material.color.setHex(s > 0 ? 0xf472b6 : 0x34d399); m.scale.y = 1 + Math.abs(s) * 2;
        ro.textContent = "output[" + i + "," + j + "] = " + s.toFixed(2);
        pos = (pos + 1) % (on * on);
      };
      ctx.button("Step kernel", step);
      ctx.button("Run all", () => { for (let t = 0; t < on * on; t++) step(); });
      step();
    }
  };

  /* ---- Beyond: word embeddings ---- */
  L.embeddings = {
    title: "Word Embedding Space Lab", ch: "NLP", quiz: null,
    blurb: "Words as 3D vectors. The analogy arrow king - man + woman lands near queen: geometry carries meaning.",
    build(ctx) {
      const H = helpers(ctx), T = H.T;
      const ro = ctx.readout();
      const words = {
        king: [1.6, 1.2, 0.4], queen: [1.5, 1.3, 1.4], man: [1.4, -0.6, 0.3], woman: [1.3, -0.5, 1.3],
        paris: [-1.4, 1.0, 0.6], france: [-1.5, 1.1, 1.5], berlin: [-1.2, -0.8, 0.5], germany: [-1.3, -0.7, 1.4],
        cat: [0.2, -1.6, -1.2], dog: [0.4, -1.4, -1.0]
      };
      const sprites = [];
      Object.entries(words).forEach(([w, v]) => {
        const s = H.sphere(0.1, 0x22d3ee); s.position.set(...v); ctx.add(s);
        sprites.push({ w, v: new T.Vector3(...v), s });
      });
      ctx.add(H.axes(2.5));
      const analogy = H.arrow(new T.Vector3(...words.man), new T.Vector3(...words.queen), 0xfacc15); ctx.add(analogy);
      const target = words.king.map((v, i) => v - words.man[i] + words.woman[i]);
      const tgt = H.sphere(0.12, 0xf472b6); tgt.position.set(...target); ctx.add(tgt);
      const cos = (a, b) => a.dot(b) / (a.length() * b.length());
      ro.textContent = "king-man+woman = (" + target.map(v => v.toFixed(1)).join(", ") + "); nearest = queen, cos = " + cos(new T.Vector3(...target), new T.Vector3(...words.queen)).toFixed(3);
      ctx.onTick(() => { const t = Date.now() * 0.0003; sprites.forEach(o => { o.s.position.copy(o.v).add(new T.Vector3(0, Math.sin(t + o.v.x) * 0.03, 0)); }); });
    }
  };
})();
