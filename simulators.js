/* ==========================================================================
   力学アトラス (Mechanics Atlas) — Interactive Physics Simulation Engine
   9 High-Precision RK4 HTML5 Canvas Laboratories:
   1. Hero: Newton's Cannonball (Parabola -> Circular -> Elliptical -> Escape)
   2. Ch.1: Coordinate System Vector Explorer (Cartesian / Polar / Frenet-Serret)
   3. Ch.2: Air-Resistance Projectile Lab (Vacuum vs Linear vs Quadratic Drag)
   4. Ch.3: Potential Well & Phase Space Visualizer
   5. Ch.4: 2D Collision Lab (Lab Frame vs CM Frame)
   6. Ch.5: Damped/Driven Resonance & Coupled Normal Modes Lab
   7. Ch.6: Central Force, Effective Potential, Perihelion Precession & Rutherford
   8. Ch.7: Rotating Frame Dual-View (Inertial vs Rotating) & Foucault Pendulum
   9. Ch.8: Rigid Body Dual Lab (Inclined Rolling Race & 3D Dzhanibekov Euler RK4)
   ========================================================================== */

window.MECH_SIMS = (function () {
  "use strict";

  const loops = [];
  let rafId = 0;
  let lastTs = 0;

  function isDark() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function palette() {
    if (isDark()) {
      return {
        bg: "#121822",
        bgSubtle: "#182130",
        ink: "#e8e4dc",
        muted: "#8c9bb0",
        axis: "#303d52",
        grid: "rgba(148, 163, 184, 0.12)",
        primary: "#60a5fa",
        primarySoft: "rgba(96, 165, 250, 0.22)",
        warm: "#f59e0b",
        warmSoft: "rgba(245, 158, 11, 0.22)",
        teal: "#2dd4bf",
        emerald: "#34d399",
        crimson: "#fb7185",
        slate: "#94a3b8"
      };
    }
    return {
      bg: "#fcfbf8",
      bgSubtle: "#f2ede3",
      ink: "#1b2432",
      muted: "#647084",
      axis: "#cbd5e1",
      grid: "rgba(100, 116, 139, 0.14)",
      primary: "#1b4d89",
      primarySoft: "rgba(27, 77, 137, 0.16)",
      warm: "#c2521e",
      warmSoft: "rgba(194, 82, 30, 0.18)",
      teal: "#0f766e",
      emerald: "#15803d",
      crimson: "#be123c",
      slate: "#64748b"
    };
  }

  function setupCanvas(canvas, aspectH) {
    if (!canvas) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(260, Math.floor(canvas.clientWidth || canvas.parentElement.clientWidth || 560));
    const cssH = Math.round(aspectH || cssW * 0.62);
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.height = cssH + "px";
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: cssW, h: cssH };
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, width, label) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    const angle = Math.atan2(dy, dx);
    const head = Math.min(10, Math.max(5.5, len * 0.28));

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width || 2.1;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    if (label) {
      ctx.font = "600 11px 'JetBrains Mono', monospace";
      ctx.fillText(label, x2 + 6 * Math.cos(angle) - 4, y2 + 6 * Math.sin(angle) + 4);
    }
    ctx.restore();
  }

  function registerLoop(el, stepFn) {
    const entry = { el, stepFn, visible: true };
    loops.push(entry);
    if (typeof IntersectionObserver === "function" && el) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            entry.visible = en.isIntersecting;
          });
        },
        { rootMargin: "120px" }
      );
      io.observe(el);
    }
    if (!rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }
    return entry;
  }

  function tick(now) {
    const dt = Math.min(0.035, Math.max(0.004, (now - lastTs) / 1000));
    lastTs = now;
    for (let i = 0; i < loops.length; i++) {
      if (loops[i].visible) {
        try {
          loops[i].stepFn(dt, now / 1000);
        } catch (_) {
          // Isolate per-sim errors
        }
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  /* ========================================================================
     1. HERO SIMULATOR: Newton's Cannonball Orbital Experiment
     ======================================================================== */
  function initHeroCannon() {
    const canvas = document.getElementById("canvas-hero-cannon");
    if (!canvas) return;

    const slider = document.getElementById("hero-v0-slider");
    const v0Label = document.getElementById("hero-v0-val");
    const statusPill = document.getElementById("hero-status-pill");
    const fireBtn = document.getElementById("hero-fire-btn");
    const presetBtns = document.querySelectorAll("[data-hero-v]");
    const outE = document.getElementById("hero-out-e");
    const outEcc = document.getElementById("hero-out-ecc");
    const outAlt = document.getElementById("hero-out-alt");

    // Dimensionless units: GM = 1, R_earth = 1.0, launch height r0 = 1.15 -> v1_circ = sqrt(1/1.15)
    const GM = 1.0;
    const R = 1.0;
    const r0 = 1.16;
    const vCirc = Math.sqrt(GM / r0);

    let vRatio = 1.0;
    let state = { x: 0, y: -r0, vx: vCirc, vy: 0 };
    let trail = [];
    let impacted = false;
    let maxR = r0;

    function launch(ratio) {
      vRatio = ratio;
      if (slider) slider.value = String(ratio);
      if (v0Label) v0Label.textContent = ratio.toFixed(2) + " v₁";
      presetBtns.forEach((b) => {
        b.classList.toggle("is-active", Math.abs(parseFloat(b.dataset.heroV) - ratio) < 0.02);
      });
      state = { x: 0, y: -r0, vx: vCirc * ratio, vy: 0 };
      trail = [{ x: state.x, y: state.y }];
      impacted = false;
      maxR = r0;
      updateMetrics();
    }

    function updateMetrics() {
      const v = vCirc * vRatio;
      const E = 0.5 * v * v - GM / r0;
      const L = r0 * v;
      const disc = Math.max(0, 1 + (2 * E * L * L) / (GM * GM));
      const ecc = Math.sqrt(disc);
      let label = "円軌道 (Circular)";
      if (vRatio < 0.96) label = "弾道落下 (Suborbital)";
      else if (vRatio <= 1.04) label = "第一宇宙速度・円軌道";
      else if (vRatio < Math.SQRT2 - 0.015) label = "楕円軌道 (Kepler Ellipse)";
      else label = "第二宇宙速度・脱出 (Escape)";

      if (statusPill) statusPill.textContent = label;
      if (outE) outE.textContent = E.toFixed(3);
      if (outEcc) outEcc.textContent = ecc.toFixed(2);
      if (outAlt) outAlt.textContent = (maxR / R).toFixed(2) + " R";
    }

    function accel(x, y) {
      const r2 = x * x + y * y;
      const r = Math.sqrt(r2);
      const f = -GM / (r2 * r);
      return [f * x, f * y];
    }

    function rk4Step(h) {
      const { x, y, vx, vy } = state;
      const [ax1, ay1] = accel(x, y);
      const [ax2, ay2] = accel(x + 0.5 * h * vx, y + 0.5 * h * vy);
      const vx2 = vx + 0.5 * h * ax1;
      const vy2 = vy + 0.5 * h * ay1;
      const [ax3, ay3] = accel(x + 0.5 * h * vx2, y + 0.5 * h * vy2);
      const vx3 = vx + 0.5 * h * ax2;
      const vy3 = vy + 0.5 * h * ay2;
      const [ax4, ay4] = accel(x + h * vx3, y + h * vy3);
      const vx4 = vx + h * ax3;
      const vy4 = vy + h * ay3;

      state.x += (h / 6) * (vx + 2 * vx2 + 2 * vx3 + vx4);
      state.y += (h / 6) * (vy + 2 * vy2 + 2 * vy3 + vy4);
      state.vx += (h / 6) * (ax1 + 2 * ax2 + 2 * ax3 + ax4);
      state.vy += (h / 6) * (ay1 + 2 * ay2 + 2 * ay3 + ay4);
    }

    if (slider) {
      slider.addEventListener("input", () => launch(parseFloat(slider.value)));
    }
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => launch(parseFloat(btn.dataset.heroV)));
    });
    if (fireBtn) {
      fireBtn.addEventListener("click", () => launch(vRatio));
    }

    launch(1.0);

    registerLoop(canvas, (dt) => {
      const setup = setupCanvas(canvas, 330);
      if (!setup) return;
      const { ctx, w, h } = setup;
      const pal = palette();

      if (!impacted) {
        const subSteps = 6;
        const stepH = (dt * 1.45) / subSteps;
        for (let s = 0; s < subSteps; s++) {
          rk4Step(stepH);
          const dist = Math.hypot(state.x, state.y);
          if (dist > maxR) maxR = dist;
          if (dist <= R) {
            impacted = true;
            break;
          }
          if (dist > 6.5) {
            // Re-launch escape smoothly so user keeps watching
            launch(vRatio);
            break;
          }
        }
        trail.push({ x: state.x, y: state.y });
        if (trail.length > 360) trail.shift();
        if (outAlt) outAlt.textContent = (maxR / R).toFixed(2) + " R";
      }

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.48;
      const cy = h * 0.54;
      const scale = Math.min(w, h) * 0.24;

      // Subtle reference circular orbit ring
      ctx.save();
      ctx.strokeStyle = pal.grid;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r0 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Earth sphere
      const earthGrad = ctx.createRadialGradient(cx - scale * 0.25, cy - scale * 0.25, scale * 0.1, cx, cy, R * scale);
      earthGrad.addColorStop(0, isDark() ? "#2e65a8" : "#3a78bd");
      earthGrad.addColorStop(1, isDark() ? "#153257" : "#183d6e");
      ctx.fillStyle = earthGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R * scale, 0, Math.PI * 2);
      ctx.fill();

      // Mountain / cannon tower at top of Earth
      ctx.fillStyle = isDark() ? "#475569" : "#7a6f5d";
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - R * scale + 2);
      ctx.lineTo(cx, cy - r0 * scale - 2);
      ctx.lineTo(cx + 10, cy - R * scale + 2);
      ctx.closePath();
      ctx.fill();

      // Label inside Earth
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "600 11px 'Noto Sans JP', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("地球 (M, R)", cx, cy + 4);
      ctx.textAlign = "left";

      // Trajectory trail
      if (trail.length > 1) {
        ctx.strokeStyle = pal.warm;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const px = cx + trail[i].x * scale;
          const py = cy + trail[i].y * scale;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Cannonball + Vectors
      const bx = cx + state.x * scale;
      const by = cy + state.y * scale;
      if (!impacted) {
        const vScale = 34;
        drawArrow(ctx, bx, by, bx + state.vx * vScale, by + state.vy * vScale, pal.teal, 2.2, "v");
        const [gx, gy] = accel(state.x, state.y);
        const gScale = 28;
        drawArrow(ctx, bx, by, bx + gx * gScale, by + gy * gScale, pal.crimson, 2.0, "g");
      }

      ctx.fillStyle = impacted ? pal.crimson : pal.warm;
      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (impacted) {
        ctx.fillStyle = pal.muted;
        ctx.font = "600 11px 'Noto Sans JP', sans-serif";
        ctx.fillText("地表に着弾 — 「再発射」または初速を上げると周回します", 14, h - 14);
      }
    });
  }

  /* ========================================================================
     2. CHAPTER 1 LAB: Coordinate System Vector Explorer
     ======================================================================== */
  function initCoordSim() {
    const canvas = document.getElementById("canvas-coords");
    if (!canvas) return;

    const trajBtns = document.querySelectorAll("[data-coord-traj]");
    const basisBtns = document.querySelectorAll("[data-coord-basis]");
    const speedSlider = document.getElementById("coord-speed");
    const speedVal = document.getElementById("coord-speed-val");
    const toggleBtn = document.getElementById("coord-toggle");

    const t1 = document.getElementById("coord-t1");
    const t2 = document.getElementById("coord-t2");
    const t3 = document.getElementById("coord-t3");
    const t4 = document.getElementById("coord-t4");

    let traj = "ellipse";
    let basis = "polar";
    let speed = 1.0;
    let paused = false;
    let t = 0.6;

    function posAt(tau) {
      if (traj === "circle") {
        return { x: 1.55 * Math.cos(tau), y: 1.55 * Math.sin(tau) };
      }
      if (traj === "spiral") {
        const r = 0.75 + 0.85 * (0.5 + 0.5 * Math.sin(0.55 * tau));
        return { x: r * Math.cos(tau), y: r * Math.sin(tau) };
      }
      if (traj === "lissajous") {
        return { x: 1.75 * Math.sin(tau), y: 1.25 * Math.sin(2 * tau) };
      }
      // ellipse (Kepler-like variable speed along ellipse)
      return { x: 1.9 * Math.cos(tau) - 0.5, y: 1.2 * Math.sin(tau) };
    }

    function kinematics(tau) {
      const eps = 1e-4;
      const p0 = posAt(tau - eps);
      const p1 = posAt(tau);
      const p2 = posAt(tau + eps);
      const vx = (p2.x - p0.x) / (2 * eps);
      const vy = (p2.y - p0.y) / (2 * eps);
      const ax = (p2.x - 2 * p1.x + p0.x) / (eps * eps);
      const ay = (p2.y - 2 * p1.y + p0.y) / (eps * eps);
      return { x: p1.x, y: p1.y, vx, vy, ax, ay };
    }

    trajBtns.forEach((b) =>
      b.addEventListener("click", () => {
        traj = b.dataset.coordTraj;
        trajBtns.forEach((x) => x.classList.toggle("is-active", x === b));
      })
    );
    basisBtns.forEach((b) =>
      b.addEventListener("click", () => {
        basis = b.dataset.coordBasis;
        basisBtns.forEach((x) => x.classList.toggle("is-active", x === b));
      })
    );
    if (speedSlider) {
      speedSlider.addEventListener("input", () => {
        speed = parseFloat(speedSlider.value);
        if (speedVal) speedVal.textContent = speed.toFixed(1) + "×";
      });
    }
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        paused = !paused;
        toggleBtn.textContent = paused ? "再生 ▶" : "一時停止 ⏸";
      });
    }

    registerLoop(canvas, (dt) => {
      const setup = setupCanvas(canvas, 340);
      if (!setup) return;
      const { ctx, w, h } = setup;
      const pal = palette();

      if (!paused) t += dt * 0.9 * speed;

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.52;
      const scale = Math.min(w, h) * 0.21;

      // Axes
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, cy);
      ctx.lineTo(w - 20, cy);
      ctx.moveTo(cx, 18);
      ctx.lineTo(cx, h - 18);
      ctx.stroke();

      // Origin marker
      ctx.fillStyle = pal.muted;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "500 11px 'JetBrains Mono', monospace";
      ctx.fillText("O", cx + 6, cy + 13);

      // Full curve preview
      ctx.strokeStyle = pal.primarySoft;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const N = 220;
      const maxTau = traj === "spiral" ? Math.PI * 4 : Math.PI * 2;
      for (let i = 0; i <= N; i++) {
        const pt = posAt((i / N) * maxTau);
        const px = cx + pt.x * scale;
        const py = cy - pt.y * scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const k = kinematics(t);
      const px = cx + k.x * scale;
      const py = cy - k.y * scale;

      // Position vector r
      ctx.save();
      ctx.strokeStyle = pal.muted;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.restore();

      const r = Math.max(0.01, Math.hypot(k.x, k.y));
      const theta = Math.atan2(k.y, k.x);
      const vMag = Math.max(0.01, Math.hypot(k.vx, k.vy));

      // Basis unit vectors
      let e1x, e1y, e2x, e2y, l1, l2;
      if (basis === "polar") {
        e1x = Math.cos(theta);
        e1y = Math.sin(theta);
        e2x = -Math.sin(theta);
        e2y = Math.cos(theta);
        l1 = "ê_r";
        l2 = "ê_θ";
      } else if (basis === "frenet") {
        e1x = k.vx / vMag;
        e1y = k.vy / vMag;
        // Normal pointing toward curvature
        const aDotT = k.ax * e1x + k.ay * e1y;
        const anx = k.ax - aDotT * e1x;
        const any = k.ay - aDotT * e1y;
        const anMag = Math.hypot(anx, any);
        if (anMag > 1e-4) {
          e2x = anx / anMag;
          e2y = any / anMag;
        } else {
          e2x = -e1y;
          e2y = e1x;
        }
        l1 = "t̂";
        l2 = "n̂";
      } else {
        e1x = 1;
        e1y = 0;
        e2x = 0;
        e2y = 1;
        l1 = "ê_x";
        l2 = "ê_y";
      }

      // Draw local basis unit vectors
      drawArrow(ctx, px, py, px + e1x * 38, py - e1y * 38, pal.slate, 1.6, l1);
      drawArrow(ctx, px, py, px + e2x * 38, py - e2y * 38, pal.slate, 1.6, l2);

      // Velocity vector & Acceleration vector
      const vScale = 28;
      const aScale = 22;
      drawArrow(ctx, px, py, px + k.vx * vScale, py - k.vy * vScale, pal.teal, 2.6, "v");
      drawArrow(ctx, px, py, px + k.ax * aScale, py - k.ay * aScale, pal.warm, 2.6, "a");

      // Acceleration projections onto chosen basis
      const a1 = k.ax * e1x + k.ay * e1y;
      const a2 = k.ax * e2x + k.ay * e2y;
      const v1 = k.vx * e1x + k.vy * e1y;
      const v2 = k.vx * e2x + k.vy * e2y;

      ctx.save();
      ctx.setLineDash([3, 3]);
      drawArrow(ctx, px, py, px + a1 * e1x * aScale, py - a1 * e1y * aScale, pal.primary, 1.8);
      drawArrow(ctx, px, py, px + a2 * e2x * aScale, py - a2 * e2y * aScale, pal.crimson, 1.8);
      ctx.restore();

      // Particle dot
      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.arc(px, py, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Telemetry
      if (t1) t1.textContent = `r=${r.toFixed(2)}, θ=${((theta * 180) / Math.PI).toFixed(0)}°`;
      if (t2) t2.textContent = `${v1.toFixed(2)} / ${v2.toFixed(2)}`;
      if (t3) t3.textContent = `${a1.toFixed(2)}`;
      if (t4) t4.textContent = `${a2.toFixed(2)}`;
    });
  }

  /* ========================================================================
     3. CHAPTER 2 LAB: Air-Resistance Projectile & Drag Lab
     ======================================================================== */
  function initProjectileSim() {
    const canvas = document.getElementById("canvas-projectile");
    if (!canvas) return;

    const v0El = document.getElementById("proj-v0");
    const angEl = document.getElementById("proj-angle");
    const k1El = document.getElementById("proj-k1");
    const k2El = document.getElementById("proj-k2");
    const v0Val = document.getElementById("proj-v0-val");
    const angVal = document.getElementById("proj-angle-val");
    const k1Val = document.getElementById("proj-k1-val");
    const k2Val = document.getElementById("proj-k2-val");
    const fireBtn = document.getElementById("proj-fire");
    const outVac = document.getElementById("proj-out-vac");
    const outDrag = document.getElementById("proj-out-drag");
    const outPeak = document.getElementById("proj-out-peak");
    const outTime = document.getElementById("proj-out-time");

    const g = 9.81;
    let vacPts = [];
    let dragPts = [];
    let simIdx = 0;
    let simTimer = 0;
    let params = { v0: 36, deg: 42, k1: 0.12, k2: 0.014 };

    function computeTrajectories() {
      const rad = (params.deg * Math.PI) / 180;
      const vx0 = params.v0 * Math.cos(rad);
      const vy0 = params.v0 * Math.sin(rad);
      const dt = 0.015;

      // Vacuum trajectory
      vacPts = [];
      const tFlightVac = (2 * vy0) / g;
      for (let t = 0; t <= tFlightVac + dt; t += dt) {
        const tt = Math.min(t, tFlightVac);
        vacPts.push({ t: tt, x: vx0 * tt, y: Math.max(0, vy0 * tt - 0.5 * g * tt * tt) });
        if (t >= tFlightVac) break;
      }

      // Drag trajectory via RK4: a = (0, -g) - k1*v - k2*|v|*v
      dragPts = [];
      let x = 0,
        y = 0,
        vx = vx0,
        vy = vy0,
        t = 0;
      let peakY = 0;
      dragPts.push({ t: 0, x: 0, y: 0, vx, vy });

      const deriv = (ux, uy) => {
        const sp = Math.hypot(ux, uy);
        const factor = params.k1 + params.k2 * sp;
        return [-factor * ux, -g - factor * uy];
      };

      for (let step = 0; step < 1600; step++) {
        const [ax1, ay1] = deriv(vx, vy);
        const [ax2, ay2] = deriv(vx + 0.5 * dt * ax1, vy + 0.5 * dt * ay1);
        const [ax3, ay3] = deriv(vx + 0.5 * dt * ax2, vy + 0.5 * dt * ay2);
        const [ax4, ay4] = deriv(vx + dt * ax3, vy + dt * ay3);

        const nx = x + (dt / 6) * (vx + 2 * (vx + 0.5 * dt * ax1) + 2 * (vx + 0.5 * dt * ax2) + (vx + dt * ax3));
        const ny = y + (dt / 6) * (vy + 2 * (vy + 0.5 * dt * ay1) + 2 * (vy + 0.5 * dt * ay2) + (vy + dt * ay3));
        const nvx = vx + (dt / 6) * (ax1 + 2 * ax2 + 2 * ax3 + ax4);
        const nvy = vy + (dt / 6) * (ay1 + 2 * ay2 + 2 * ay3 + ay4);
        t += dt;

        if (ny < 0 && step > 0) {
          const frac = y / Math.max(1e-6, y - ny);
          dragPts.push({ t: t - dt + frac * dt, x: x + frac * (nx - x), y: 0, vx: nvx, vy: nvy });
          break;
        }
        x = nx;
        y = ny;
        vx = nvx;
        vy = nvy;
        if (y > peakY) peakY = y;
        dragPts.push({ t, x, y, vx, vy });
      }

      simIdx = 0;
      simTimer = 0;

      const vacRange = vacPts.length ? vacPts[vacPts.length - 1].x : 0;
      const dragRange = dragPts.length ? dragPts[dragPts.length - 1].x : 0;
      const flightT = dragPts.length ? dragPts[dragPts.length - 1].t : 0;
      if (outVac) outVac.textContent = vacRange.toFixed(1) + " m";
      if (outDrag) outDrag.textContent = dragRange.toFixed(1) + " m";
      if (outPeak) outPeak.textContent = peakY.toFixed(1) + " m";
      if (outTime) outTime.textContent = flightT.toFixed(2) + " s";
    }

    function syncInputs() {
      params.v0 = parseFloat(v0El.value);
      params.deg = parseFloat(angEl.value);
      params.k1 = parseFloat(k1El.value);
      params.k2 = parseFloat(k2El.value);
      if (v0Val) v0Val.textContent = params.v0.toFixed(0) + " m/s";
      if (angVal) angVal.textContent = params.deg.toFixed(0) + "°";
      if (k1Val) k1Val.textContent = params.k1.toFixed(2) + " s⁻¹";
      if (k2Val) k2Val.textContent = params.k2.toFixed(3) + " m⁻¹";
      computeTrajectories();
    }

    [v0El, angEl, k1El, k2El].forEach((el) => el && el.addEventListener("input", syncInputs));
    if (fireBtn) fireBtn.addEventListener("click", () => { simIdx = 0; simTimer = 0; });

    syncInputs();

    registerLoop(canvas, (dt) => {
      const setup = setupCanvas(canvas, 320);
      if (!setup) return;
      const { ctx, w, h } = setup;
      const pal = palette();

      simTimer += dt * 1.3;
      const totalPts = Math.max(vacPts.length, dragPts.length);
      simIdx = Math.min(totalPts - 1, Math.floor(simTimer / 0.015));

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const padL = 42,
        padR = 24,
        padB = 34,
        padT = 22;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      const maxX = Math.max(40, (vacPts[vacPts.length - 1]?.x || 60) * 1.08);
      let maxY = 18;
      for (const p of vacPts) if (p.y > maxY) maxY = p.y;
      maxY *= 1.18;

      const sx = (x) => padL + (x / maxX) * plotW;
      const sy = (y) => h - padB - (y / maxY) * plotH;

      // Ground & Axis
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, h - padB);
      ctx.lineTo(w - padR, h - padB);
      ctx.stroke();

      // Axis labels
      ctx.fillStyle = pal.muted;
      ctx.font = "500 11px 'JetBrains Mono', monospace";
      ctx.fillText("x [m]", w - padR - 34, h - 10);
      ctx.fillText("y [m]", 8, padT + 8);

      // Vacuum curve (dashed)
      ctx.save();
      ctx.strokeStyle = pal.slate;
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      vacPts.forEach((p, i) => (i === 0 ? ctx.moveTo(sx(p.x), sy(p.y)) : ctx.lineTo(sx(p.x), sy(p.y))));
      ctx.stroke();
      ctx.restore();

      // Drag curve
      ctx.strokeStyle = pal.warm;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      dragPts.forEach((p, i) => (i === 0 ? ctx.moveTo(sx(p.x), sy(p.y)) : ctx.lineTo(sx(p.x), sy(p.y))));
      ctx.stroke();

      // Animated balls
      const vp = vacPts[Math.min(simIdx, vacPts.length - 1)];
      const dp = dragPts[Math.min(simIdx, dragPts.length - 1)];

      if (vp) {
        ctx.fillStyle = pal.slate;
        ctx.beginPath();
        ctx.arc(sx(vp.x), sy(vp.y), 4.8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (dp) {
        const bx = sx(dp.x);
        const by = sy(dp.y);
        // Draw drag vector and velocity vector while in flight
        if (simIdx < dragPts.length - 1) {
          drawArrow(ctx, bx, by, bx + dp.vx * 1.1, by - dp.vy * 1.1, pal.teal, 2.0, "v");
          const sp = Math.hypot(dp.vx, dp.vy);
          const f = params.k1 + params.k2 * sp;
          drawArrow(ctx, bx, by, bx - f * dp.vx * 3.0, by + f * dp.vy * 3.0, pal.crimson, 2.0, "F_drag");
        }
        ctx.fillStyle = pal.warm;
        ctx.beginPath();
        ctx.arc(bx, by, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.bg;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    });
  }

  /* ========================================================================
     4. CHAPTER 3 LAB: Potential Well & Phase Space Visualizer
     ======================================================================== */
  function initPotentialSim() {
    const canvas = document.getElementById("canvas-potential");
    if (!canvas) return;

    const potBtns = document.querySelectorAll("[data-pot-type]");
    const eSlider = document.getElementById("pot-energy");
    const eVal = document.getElementById("pot-energy-val");
    const resetBtn = document.getElementById("pot-reset");
    const outX = document.getElementById("pot-out-x");
    const outP = document.getElementById("pot-out-p");
    const outK = document.getElementById("pot-out-k");
    const outRegime = document.getElementById("pot-out-regime");

    let potType = "doublewell";
    let E = -0.35;
    let x = 1.05;
    let p = 0;
    let trail = [];

    const specs = {
      doublewell: {
        xMin: -2.0, xMax: 2.0, uMin: -1.3, uMax: 2.2, pMax: 2.6,
        eMin: -0.95, eMax: 1.5, defaultE: -0.35,
        U: (q) => q * q * q * q - 2 * q * q,
        dU: (q) => 4 * q * q * q - 4 * q,
        initX: (en) => (en < 0 ? 1.0 : 0.0)
      },
      lj: {
        xMin: 0.85, xMax: 3.1, uMin: -1.25, uMax: 1.4, pMax: 2.2,
        eMin: -0.95, eMax: 0.6, defaultE: -0.45,
        U: (q) => {
          const s = 1 / Math.max(0.65, q);
          const s6 = s * s * s * s * s * s;
          return 4 * (s6 * s6 - s6);
        },
        dU: (q) => {
          const r = Math.max(0.65, q);
          const s = 1 / r;
          const s6 = s * s * s * s * s * s;
          return 4 * (-12 * s6 * s6 / r + 6 * s6 / r);
        },
        initX: () => 1.12246
      },
      pendulum: {
        xMin: -Math.PI, xMax: Math.PI, uMin: -0.2, uMax: 3.2, pMax: 2.8,
        eMin: 0.15, eMax: 2.75, defaultE: 1.35,
        U: (q) => 1 - Math.cos(q),
        dU: (q) => Math.sin(q),
        initX: () => 0.0
      },
      morse: {
        xMin: -0.7, xMax: 3.5, uMin: -1.25, uMax: 1.6, pMax: 2.2,
        eMin: -0.92, eMax: 0.55, defaultE: -0.35,
        U: (q) => {
          const ex = Math.exp(-q);
          return (1 - ex) * (1 - ex) - 1;
        },
        dU: (q) => {
          const ex = Math.exp(-q);
          return 2 * (1 - ex) * ex;
        },
        initX: () => 0.0
      }
    };

    function applyType(type) {
      potType = type;
      const sp = specs[type];
      potBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.potType === type));
      if (eSlider) {
        eSlider.min = String(sp.eMin);
        eSlider.max = String(sp.eMax);
        eSlider.step = "0.02";
        eSlider.value = String(sp.defaultE);
      }
      setEnergy(sp.defaultE);
    }

    function setEnergy(val) {
      E = val;
      const sp = specs[potType];
      if (eVal) eVal.textContent = E.toFixed(2);
      x = sp.initX(E);
      const K = Math.max(0.001, E - sp.U(x));
      p = Math.sqrt(2 * K);
      trail = [{ x, p }];
    }

    potBtns.forEach((b) => b.addEventListener("click", () => applyType(b.dataset.potType)));
    if (eSlider) eSlider.addEventListener("input", () => setEnergy(parseFloat(eSlider.value)));
    if (resetBtn) resetBtn.addEventListener("click", () => setEnergy(E));

    applyType("doublewell");

    registerLoop(canvas, (dt) => {
      const setup = setupCanvas(canvas, 330);
      if (!setup) return;
      const { ctx, w, h } = setup;
      const pal = palette();
      const sp = specs[potType];

      // Symplectic Verlet / Leapfrog integration (m = 1)
      const sub = 10;
      const hStep = (dt * 1.4) / sub;
      for (let i = 0; i < sub; i++) {
        const f1 = -sp.dU(x);
        p += 0.5 * hStep * f1;
        x += hStep * p;
        if (potType === "pendulum") {
          if (x > Math.PI) x -= 2 * Math.PI;
          if (x < -Math.PI) x += 2 * Math.PI;
        } else if (x > sp.xMax) {
          // Wrap escaping particle softly back
          setEnergy(E);
          break;
        }
        const f2 = -sp.dU(x);
        p += 0.5 * hStep * f2;
      }

      trail.push({ x, p });
      if (trail.length > 260) trail.shift();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const mid = w * 0.52;
      const padL = 36,
        padR = 18,
        padT = 28,
        padB = 30;

      // ---- LEFT PANEL: Potential U(x) ----
      const lw = mid - padL - 18;
      const ph = h - padT - padB;
      const mapX = (q) => padL + ((q - sp.xMin) / (sp.xMax - sp.xMin)) * lw;
      const mapU = (u) => padT + ph - ((u - sp.uMin) / (sp.uMax - sp.uMin)) * ph;

      // Divider
      ctx.strokeStyle = pal.border || pal.axis;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mid, 12);
      ctx.lineTo(mid, h - 12);
      ctx.stroke();

      // Titles
      ctx.fillStyle = pal.muted;
      ctx.font = "600 11px 'Noto Sans JP', sans-serif";
      ctx.fillText("ポテンシャル曲線 U(x) と全エネルギー E", padL, 17);
      ctx.fillText("位相空間軌道 (x, p)", mid + 24, 17);

      // Axes Left
      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      const yZero = mapU(0);
      if (yZero > padT && yZero < h - padB) {
        ctx.moveTo(padL, yZero);
        ctx.lineTo(padL + lw, yZero);
      }
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, h - padB);
      ctx.stroke();

      // Shade allowed region where U(x) <= E
      ctx.save();
      ctx.fillStyle = pal.primarySoft;
      ctx.beginPath();
      let inRegion = false;
      const samples = 180;
      const yE = Math.max(padT, Math.min(h - padB, mapU(E)));
      for (let i = 0; i <= samples; i++) {
        const q = sp.xMin + (i / samples) * (sp.xMax - sp.xMin);
        const u = sp.U(q);
        const px = mapX(q);
        const py = Math.max(padT, Math.min(h - padB, mapU(u)));
        if (u <= E) {
          if (!inRegion) {
            ctx.moveTo(px, yE);
            inRegion = true;
          }
          ctx.lineTo(px, py);
        } else if (inRegion) {
          ctx.lineTo(px, yE);
          ctx.closePath();
          inRegion = false;
        }
      }
      if (inRegion) {
        ctx.lineTo(padL + lw, yE);
        ctx.closePath();
      }
      ctx.fill();
      ctx.restore();

      // Potential curve U(x)
      ctx.strokeStyle = pal.primary;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= samples; i++) {
        const q = sp.xMin + (i / samples) * (sp.xMax - sp.xMin);
        const u = sp.U(q);
        if (u > sp.uMax + 0.4) {
          started = false;
          continue;
        }
        const px = mapX(q);
        const py = Math.max(padT, Math.min(h - padB, mapU(u)));
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();

      // Energy horizontal line E
      ctx.save();
      ctx.strokeStyle = pal.warm;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(padL, yE);
      ctx.lineTo(padL + lw, yE);
      ctx.stroke();
      ctx.restore();

      // Kinetic energy vertical bar from U(x) to E
      const curU = sp.U(x);
      const pxL = mapX(x);
      const pyU = Math.max(padT, Math.min(h - padB, mapU(curU)));
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(pxL, pyU);
      ctx.lineTo(pxL, yE);
      ctx.stroke();

      // Particle on U(x)
      ctx.fillStyle = pal.warm;
      ctx.beginPath();
      ctx.arc(pxL, pyU, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // ---- RIGHT PANEL: Phase Space (x, p) ----
      const rPadL = mid + 28;
      const rw = w - rPadL - padR;
      const mapRX = (q) => rPadL + ((q - sp.xMin) / (sp.xMax - sp.xMin)) * rw;
      const mapRP = (mom) => padT + ph * 0.5 - (mom / sp.pMax) * (ph * 0.48);

      // Phase axes
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rPadL, padT + ph * 0.5);
      ctx.lineTo(rPadL + rw, padT + ph * 0.5);
      const xZeroR = mapRX(0);
      if (xZeroR >= rPadL && xZeroR <= rPadL + rw) {
        ctx.moveTo(xZeroR, padT);
        ctx.lineTo(xZeroR, h - padB);
      }
      ctx.stroke();

      // Draw exact energy contour in phase space
      ctx.strokeStyle = pal.primarySoft;
      ctx.lineWidth = 1.8;
      [1, -1].forEach((sgn) => {
        ctx.beginPath();
        let on = false;
        for (let i = 0; i <= 180; i++) {
          const q = sp.xMin + (i / 180) * (sp.xMax - sp.xMin);
          const K = E - sp.U(q);
          if (K >= 0) {
            const mom = sgn * Math.sqrt(2 * K);
            const xx = mapRX(q);
            const yy = mapRP(mom);
            if (!on) {
              ctx.moveTo(xx, yy);
              on = true;
            } else {
              ctx.lineTo(xx, yy);
            }
          } else {
            on = false;
          }
        }
        ctx.stroke();
      });

      // Live phase trail
      ctx.strokeStyle = pal.warm;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < trail.length; i++) {
        const pt = trail[i];
        const xx = mapRX(pt.x);
        const yy = mapRP(pt.p);
        if (i === 0 || Math.abs(trail[i].x - trail[i - 1].x) > 2.2) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();

      // Current phase point
      ctx.fillStyle = pal.warm;
      ctx.beginPath();
      ctx.arc(mapRX(x), mapRP(p), 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Telemetry
      const Kcur = 0.5 * p * p;
      let regime = "束縛振動 (Bound)";
      if (potType === "doublewell") regime = E < 0 ? "単一井戸に局在" : "障壁超え大振幅";
      else if (potType === "pendulum") regime = E < 2 ? "往復振動 (Libration)" : "連続回転 (Rotation)";
      else if (E >= 0) regime = "非束縛・解離 (Unbound)";

      if (outX) outX.textContent = x.toFixed(2);
      if (outP) outP.textContent = p.toFixed(2);
      if (outK) outK.textContent = Kcur.toFixed(2);
      if (outRegime) outRegime.textContent = regime;
    });
  }

  /* ========================================================================
     5. CHAPTER 4 LAB: 2D Collision Lab (Lab Frame vs CM Frame)
     ======================================================================== */
  function initCollisionSim() {
    const canvas = document.getElementById("canvas-collision");
    if (!canvas) return;

    const m1El = document.getElementById("coll-m1");
    const m2El = document.getElementById("coll-m2");
    const bEl = document.getElementById("coll-b");
    const eEl = document.getElementById("coll-e");
    const m1Val = document.getElementById("coll-m1-val");
    const m2Val = document.getElementById("coll-m2-val");
    const bVal = document.getElementById("coll-b-val");
    const eVal = document.getElementById("coll-e-val");
    const frameBtns = document.querySelectorAll("[data-coll-frame]");
    const presetBtns = document.querySelectorAll("[data-coll-preset]");
    const fireBtn = document.getElementById("coll-fire");

    const outAng = document.getElementById("coll-out-ang");
    const outK = document.getElementById("coll-out-k");
    const outVcm = document.getElementById("coll-out-vcm");
    const outP = document.getElementById("coll-out-p");

    let frame = "lab";
    let m1 = 1.0,
      m2 = 1.0,
      bFrac = 0.55,
      restitution = 1.0;

    let b1, b2, collided, kInit, trails1, trails2;
    const radScale = 16;

    function radiusOf(m) {
      return radScale * Math.cbrt(m);
    }

    function resetSim() {
      const r1 = radiusOf(m1);
      const r2 = radiusOf(m2);
      const impactY = bFrac * (r1 + r2) * 0.88;
      b1 = { x: -165, y: -impactY, vx: 145, vy: 0, m: m1, r: r1 };
      b2 = { x: 20, y: 0, vx: 0, vy: 0, m: m2, r: r2 };
      collided = false;
      kInit = 0.5 * b1.m * b1.vx * b1.vx;
      trails1 = [];
      trails2 = [];
      updateTelemetry();
    }

    function updateTelemetry() {
      const M = b1.m + b2.m;
      const vcmx = (b1.m * b1.vx + b2.m * b2.vx) / M;
      const kNow = 0.5 * b1.m * (b1.vx * b1.vx + b1.vy * b1.vy) + 0.5 * b2.m * (b2.vx * b2.vx + b2.vy * b2.vy);
      const kPct = kInit > 0 ? (kNow / kInit) * 100 : 100;
      const px = b1.m * b1.vx + b2.m * b2.vx;

      let angStr = "衝突前";
      if (collided) {
        const s1 = Math.hypot(b1.vx, b1.vy);
        const s2 = Math.hypot(b2.vx, b2.vy);
        if (s1 > 2 && s2 > 2) {
          const dot = (b1.vx * b2.vx + b1.vy * b2.vy) / (s1 * s2);
          const deg = (Math.acos(Math.max(-1, Math.min(1, dot))) * 180) / Math.PI;
          angStr = deg.toFixed(1) + "°";
        } else {
          angStr = "正面 / 静止";
        }
      }

      if (outAng) outAng.textContent = angStr;
      if (outK) outK.textContent = kPct.toFixed(1) + "%";
      if (outVcm) outVcm.textContent = (vcmx / 145).toFixed(2) + " v₀";
      if (outP) outP.textContent = (px / 145).toFixed(2) + " (保存)";
    }

    function syncSliders() {
      m1 = parseFloat(m1El.value);
      m2 = parseFloat(m2El.value);
      bFrac = parseFloat(bEl.value);
      restitution = parseFloat(eEl.value);
      if (m1Val) m1Val.textContent = m1.toFixed(1) + " kg";
      if (m2Val) m2Val.textContent = m2.toFixed(1) + " kg";
      if (bVal) bVal.textContent = bFrac.toFixed(2);
      if (eVal) eVal.textContent = restitution.toFixed(2);
      resetSim();
    }

    [m1El, m2El, bEl, eEl].forEach((el) => el && el.addEventListener("input", syncSliders));
    frameBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        frame = btn.dataset.collFrame;
        frameBtns.forEach((x) => x.classList.toggle("is-active", x === btn));
        trails1 = [];
        trails2 = [];
      })
    );
    presetBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        const p = btn.dataset.collPreset;
        if (p === "ortho") { m1El.value = 1; m2El.value = 1; bEl.value = 0.55; eEl.value = 1.0; }
        else if (p === "headon") { m1El.value = 1; m2El.value = 1; bEl.value = 0.0; eEl.value = 1.0; }
        else if (p === "inelastic") { m1El.value = 1.5; m2El.value = 1.5; bEl.value = 0.0; eEl.value = 0.0; }
        else if (p === "heavy") { m1El.value = 0.6; m2El.value = 3.5; bEl.value = 0.3; eEl.value = 1.0; }
        syncSliders();
      })
    );
    if (fireBtn) fireBtn.addEventListener("click", resetSim);

    syncSliders();

    registerLoop(canvas, (dt) => {
      const setup = setupCanvas(canvas, 310);
      if (!setup) return;
      const { ctx, w, h } = setup;
      const pal = palette();

      // Advance physics
      const sub = 6;
      const hStep = dt / sub;
      for (let s = 0; s < sub; s++) {
        b1.x += b1.vx * hStep;
        b1.y += b1.vy * hStep;
        b2.x += b2.vx * hStep;
        b2.y += b2.vy * hStep;

        const dx = b2.x - b1.x;
        const dy = b2.y - b1.y;
        const dist = Math.hypot(dx, dy);
        const minDist = b1.r + b2.r;
        if (!collided && dist <= minDist && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          const rvx = b1.vx - b2.vx;
          const rvy = b1.vy - b2.vy;
          const vn = rvx * nx + rvy * ny;
          if (vn > 0) {
            const j = ((1 + restitution) * vn) / (1 / b1.m + 1 / b2.m);
            b1.vx -= (j / b1.m) * nx;
            b1.vy -= (j / b1.m) * ny;
            b2.vx += (j / b2.m) * nx;
            b2.vy += (j / b2.m) * ny;
            // Separate overlap
            const overlap = minDist - dist;
            b1.x -= overlap * 0.5 * nx;
            b1.y -= overlap * 0.5 * ny;
            b2.x += overlap * 0.5 * nx;
            b2.y += overlap * 0.5 * ny;
            collided = true;
            updateTelemetry();
          }
        }
      }

      const M = b1.m + b2.m;
      const cmx = (b1.m * b1.x + b2.m * b2.x) / M;
      const cmy = (b1.m * b1.y + b2.m * b2.y) / M;
      const vcmx = (b1.m * b1.vx + b2.m * b2.vx) / M;
      const vcmy = (b1.m * b1.vy + b2.m * b2.vy) / M;

      const offX = frame === "cm" ? -cmx : 0;
      const offY = frame === "cm" ? -cmy : 0;
      const cx = w * 0.5;
      const cy = h * 0.5;

      const p1x = cx + b1.x + offX;
      const p1y = cy + b1.y + offY;
      const p2x = cx + b2.x + offX;
      const p2y = cy + b2.y + offY;

      // Auto-loop if both leave viewport
      if (Math.abs(p1x - cx) > w * 0.62 && Math.abs(p2x - cx) > w * 0.62) {
        resetSim();
      }

      trails1.push({ x: p1x, y: p1y });
      trails2.push({ x: p2x, y: p2y });
      if (trails1.length > 220) trails1.shift();
      if (trails2.length > 220) trails2.shift();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // Axes
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(w, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      ctx.stroke();

      // Frame indicator
      ctx.fillStyle = pal.muted;
      ctx.font = "600 11px 'Noto Sans JP', sans-serif";
      ctx.fillText(
        frame === "cm"
          ? "重心系 (CM Frame)：重心 G が原点に静止し、2球は常に正反対に運動"
          : "実験室系 (Lab Frame)：静止した標的球 m₂ へ m₁ が入射",
        14,
        20
      );

      // Trails
      const drawTrail = (arr, color) => {
        if (arr.length < 2) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        arr.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
      };
      drawTrail(trails1, pal.primary);
      drawTrail(trails2, pal.warm);

      // CM marker
      const gx = cx + cmx + offX;
      const gy = cy + cmy + offY;
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx - 6, gy);
      ctx.lineTo(gx + 6, gy);
      ctx.moveTo(gx, gy - 6);
      ctx.lineTo(gx, gy + 6);
      ctx.stroke();
      ctx.fillStyle = pal.emerald;
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      ctx.fillText("G", gx + 8, gy - 6);

      // Velocity arrows in active frame
      const v1x = b1.vx - (frame === "cm" ? vcmx : 0);
      const v1y = b1.vy - (frame === "cm" ? vcmy : 0);
      const v2x = b2.vx - (frame === "cm" ? vcmx : 0);
      const v2y = b2.vy - (frame === "cm" ? vcmy : 0);
      drawArrow(ctx, p1x, p1y, p1x + v1x * 0.35, p1y + v1y * 0.35, pal.primary, 2.2);
      drawArrow(ctx, p2x, p2y, p2x + v2x * 0.35, p2y + v2y * 0.35, pal.warm, 2.2);

      // Balls
      const drawBall = (x, y, r, color, label) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.bg;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 11px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(label, x, y + 4);
        ctx.textAlign = "left";
      };
      drawBall(p1x, p1y, b1.r, pal.primary, "m₁");
      drawBall(p2x, p2y, b2.r, pal.warm, "m₂");
    });
  }

  /* ========================================================================
     6. CHAPTER 5 LAB: Forced Resonance & Coupled Normal Modes Lab
     ======================================================================== */
  function initOscillatorSim() {
    const canvas = document.getElementById("canvas-oscillator");
    if (!canvas) return;

    const modeBtns = document.querySelectorAll("[data-osc-mode]");
    const coupledPresets = document.getElementById("osc-coupled-presets");
    const coupledPresetBtns = document.querySelectorAll("[data-osc-cpreset]");

    const w0El = document.getElementById("osc-w0");
    const gEl = document.getElementById("osc-gamma");
    const wEl = document.getElementById("osc-w");
    const w0Val = document.getElementById("osc-w0-val");
    const gVal = document.getElementById("osc-gamma-val");
    const wVal = document.getElementById("osc-w-val");
    const wLabel = document.getElementById("osc-w-label");

    const o1 = document.getElementById("osc-out-1");
    const o2 = document.getElementById("osc-out-2");
    const o3 = document.getElementById("osc-out-3");
    const o4 = document.getElementById("osc-out-4");

    let mode = "forced";
    let w0 = 2.4;
    let gamma = 0.25;
    let wDrive = 2.4;
    let kc = 0.65; // coupling ratio kc/k

    // Forced oscillator state
    let x = 0,
      v = 0,
      t = 0;
    let waveHist = [];

    // Coupled 2-mass state
    let c1 = 1.0,
      v1 = 0,
      c2 = 0.0,
      v2 = 0;
    let cHist1 = [],
      cHist2 = [];

    function resetForced() {
      x = 0;
      v = 0;
      t = 0;
      waveHist = [];
    }

    function setCoupledPreset(kind) {
      cHist1 = [];
      cHist2 = [];
      if (kind === "inphase") { c1 = 1; c2 = 1; v1 = 0; v2 = 0; }
      else if (kind === "antiphase") { c1 = 1; c2 = -1; v1 = 0; v2 = 0; }
      else { c1 = 1.15; c2 = 0; v1 = 0; v2 = 0; }
      coupledPresetBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.oscCpreset === kind));
    }

    function sync() {
      w0 = parseFloat(w0El.value);
      gamma = parseFloat(gEl.value);
      if (mode === "forced") {
        wDrive = parseFloat(wEl.value);
        if (wVal) wVal.textContent = wDrive.toFixed(2) + " rad/s";
      } else {
        kc = parseFloat(wEl.value) * 0.5;
        if (wVal) wVal.textContent = kc.toFixed(2) + " k";
      }
      if (w0Val) w0Val.textContent = w0.toFixed(2) + " rad/s";
      if (gVal) gVal.textContent = gamma.toFixed(2) + " s⁻¹";
    }

    modeBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        mode = btn.dataset.oscMode;
        modeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        if (coupledPresets) coupledPresets.hidden = mode !== "coupled";
        if (wLabel) {
          wLabel.innerHTML = mode === "forced" ? "外力角振動数 <i>ω</i>" : "結合ばね比 <i>k</i><sub>c</sub> / <i>k</i>";
        }
        if (mode === "forced") {
          wEl.min = "0.4";
          wEl.max = "5.0";
          wEl.value = String(wDrive);
          resetForced();
        } else {
          wEl.min = "0.1";
          wEl.max = "3.0";
          wEl.value = String(kc * 2);
          setCoupledPreset("beat");
        }
        sync();
      })
    );

    coupledPresetBtns.forEach((btn) => btn.addEventListener("click", () => setCoupledPreset(btn.dataset.oscCpreset)));
    [w0El, gEl, wEl].forEach((el) => el && el.addEventListener("input", sync));

    sync();

    function drawSpring(ctx, x1, y1, x2, y2, coils, amp, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 12) {
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return;
      }
      const ux = dx / len,
        uy = dy / len;
      const nx = -uy,
        ny = ux;
      const pad = 10;
      ctx.lineTo(x1 + ux * pad, y1 + uy * pad);
      const inner = len - 2 * pad;
      for (let i = 0; i < coils; i++) {
        const f1 = (i + 0.25) / coils;
        const f2 = (i + 0.75) / coils;
        ctx.lineTo(x1 + ux * (pad + inner * f1) + nx * amp, y1 + uy * (pad + inner * f1) + ny * amp);
        ctx.lineTo(x1 + ux * (pad + inner * f2) - nx * amp, y1 + uy * (pad + inner * f2) - ny * amp);
      }
      ctx.lineTo(x2 - ux * pad, y2 - uy * pad);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    registerLoop(canvas, (dt) => {
      const setup = setupCanvas(canvas, 340);
      if (!setup) return;
      const { ctx, w, h } = setup;
      const pal = palette();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const mid = w * 0.5;
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mid, 14);
      ctx.lineTo(mid, h - 14);
      ctx.stroke();

      if (mode === "forced") {
        // RK4 integration for x'' + 2*gamma*x' + w0^2*x = F0*cos(wDrive*t)
        const F0 = w0 * w0 * 0.45;
        const sub = 8;
        const hStep = dt / sub;
        for (let s = 0; s < sub; s++) {
          const acc = (xx, vv, tt) => F0 * Math.cos(wDrive * tt) - 2 * gamma * vv - w0 * w0 * xx;
          const a1 = acc(x, v, t);
          const a2 = acc(x + 0.5 * hStep * v, v + 0.5 * hStep * a1, t + 0.5 * hStep);
          const a3 = acc(x + 0.5 * hStep * (v + 0.5 * hStep * a1), v + 0.5 * hStep * a2, t + 0.5 * hStep);
          const a4 = acc(x + hStep * (v + 0.5 * hStep * a2), v + hStep * a3, t + hStep);
          x += (hStep / 6) * (v + 2 * (v + 0.5 * hStep * a1) + 2 * (v + 0.5 * hStep * a2) + (v + hStep * a3));
          v += (hStep / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
          t += hStep;
        }
        waveHist.push({ x, f: 0.45 * Math.cos(wDrive * t) });
        if (waveHist.length > 220) waveHist.shift();

        // LEFT: Spring-mass + live waveform
        ctx.fillStyle = pal.muted;
        ctx.font = "600 11px 'Noto Sans JP', sans-serif";
        ctx.fillText("強制減衰振動のリアルタイム運動と波形 x(t)", 16, 20);

        const wallX = 28;
        const eqX = mid * 0.54;
        const springY = 82;
        const clampedX = Math.max(-1.8, Math.min(1.8, x));
        const massX = eqX + clampedX * 36;

        // Wall
        ctx.fillStyle = pal.axis;
        ctx.fillRect(wallX - 6, springY - 26, 6, 52);
        // Equilibrium guide
        ctx.save();
        ctx.strokeStyle = pal.grid;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(eqX, springY - 30);
        ctx.lineTo(eqX, springY + 34);
        ctx.stroke();
        ctx.restore();

        drawSpring(ctx, wallX, springY, massX - 18, springY, 9, 9, pal.primary);

        // Mass block
        ctx.fillStyle = pal.primary;
        ctx.fillRect(massX - 18, springY - 18, 36, 36);
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 12px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("m", massX, springY + 4);
        ctx.textAlign = "left";

        // Driving force indicator arrow
        const fDir = Math.cos(wDrive * t);
        drawArrow(ctx, massX + 20, springY, massX + 20 + fDir * 28, springY, pal.warm, 2.2);

        // Scrolling waveform box
        const wy = 225;
        ctx.strokeStyle = pal.axis;
        ctx.beginPath();
        ctx.moveTo(18, wy);
        ctx.lineTo(mid - 16, wy);
        ctx.stroke();

        // Driving wave (subtle)
        ctx.strokeStyle = pal.warmSoft;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        waveHist.forEach((pt, i) => {
          const px = 18 + (i / 220) * (mid - 34);
          const py = wy - pt.f * 45;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Response wave x(t)
        ctx.strokeStyle = pal.primary;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        waveHist.forEach((pt, i) => {
          const px = 18 + (i / 220) * (mid - 34);
          const py = wy - Math.max(-2.2, Math.min(2.2, pt.x)) * 34;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // RIGHT: Resonance Amplitude A(ω) & Phase Lag δ(ω)
        const rL = mid + 32;
        const rW = w - rL - 20;
        const ampBottom = 178;
        const ampH = 128;
        const phBottom = h - 26;
        const phH = 98;

        ctx.fillStyle = pal.muted;
        ctx.font = "600 11px 'Noto Sans JP', sans-serif";
        ctx.fillText("共鳴振幅曲線 A(ω) と 位相遅れ δ(ω)", rL, 20);

        const ampFn = (om) => {
          const denom = Math.sqrt((w0 * w0 - om * om) ** 2 + (2 * gamma * om) ** 2);
          return (w0 * w0) / Math.max(0.08, denom);
        };
        const phaseFn = (om) => Math.atan2(2 * gamma * om, w0 * w0 - om * om);

        // Compute scale for amplitude
        const peakAmp = Math.min(9, ampFn(Math.sqrt(Math.max(0.05, w0 * w0 - 2 * gamma * gamma))));
        const yMaxA = Math.max(2.5, peakAmp * 1.15);
        const mapOm = (om) => rL + (om / 5.0) * rW;

        // Axes for A(ω)
        ctx.strokeStyle = pal.axis;
        ctx.beginPath();
        ctx.moveTo(rL, ampBottom - ampH);
        ctx.lineTo(rL, ampBottom);
        ctx.lineTo(rL + rW, ampBottom);
        ctx.stroke();

        // Vertical line at ω = ω0
        ctx.save();
        ctx.strokeStyle = pal.grid;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(mapOm(w0), ampBottom - ampH);
        ctx.lineTo(mapOm(w0), phBottom);
        ctx.stroke();
        ctx.restore();

        // Draw A(ω)
        ctx.strokeStyle = pal.primary;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const om = (i / 140) * 5.0;
          const a = Math.min(yMaxA, ampFn(om));
          const px = mapOm(om);
          const py = ampBottom - (a / yMaxA) * ampH;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Current operating point on A(ω)
        const curA = ampFn(wDrive);
        const curPhase = phaseFn(wDrive);
        ctx.fillStyle = pal.warm;
        ctx.beginPath();
        ctx.arc(mapOm(wDrive), ampBottom - (Math.min(yMaxA, curA) / yMaxA) * ampH, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Axes for δ(ω)
        ctx.strokeStyle = pal.axis;
        ctx.beginPath();
        ctx.moveTo(rL, phBottom - phH);
        ctx.lineTo(rL, phBottom);
        ctx.lineTo(rL + rW, phBottom);
        ctx.stroke();

        // π/2 guide line
        ctx.save();
        ctx.strokeStyle = pal.grid;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(rL, phBottom - phH * 0.5);
        ctx.lineTo(rL + rW, phBottom - phH * 0.5);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = pal.muted;
        ctx.font = "500 10px 'JetBrains Mono', monospace";
        ctx.fillText("π", rL - 14, phBottom - phH + 4);
        ctx.fillText("π/2", rL - 24, phBottom - phH * 0.5 + 3);
        ctx.fillText("ω₀", mapOm(w0) - 6, phBottom + 14);

        // Draw δ(ω)
        ctx.strokeStyle = pal.teal;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const om = (i / 140) * 5.0;
          const ph = phaseFn(om);
          const px = mapOm(om);
          const py = phBottom - (ph / Math.PI) * phH;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.fillStyle = pal.warm;
        ctx.beginPath();
        ctx.arc(mapOm(wDrive), phBottom - (curPhase / Math.PI) * phH, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Telemetry
        const regime =
          Math.abs(gamma - w0) < 0.08 ? "臨界減衰" : gamma < w0 ? "減衰振動" : "過減衰";
        const Q = w0 / Math.max(0.01, 2 * gamma);
        if (o1) o1.textContent = regime;
        if (o2) o2.textContent = "Q = " + Q.toFixed(1);
        if (o3) o3.textContent = curA.toFixed(2) + "×";
        if (o4) o4.textContent = ((curPhase * 180) / Math.PI).toFixed(0) + "°";
      } else {
        // COUPLED 2-MASS 3-SPRING OSCILLATOR
        const k = w0 * w0;
        const kCouple = kc * k;
        const damp = gamma * 0.15;
        const sub = 8;
        const hStep = dt / sub;
        for (let s = 0; s < sub; s++) {
          const a1 = -k * c1 - kCouple * (c1 - c2) - damp * v1;
          const a2 = -k * c2 - kCouple * (c2 - c1) - damp * v2;
          v1 += a1 * hStep;
          v2 += a2 * hStep;
          c1 += v1 * hStep;
          c2 += v2 * hStep;
        }
        cHist1.push(c1);
        cHist2.push(c2);
        if (cHist1.length > 220) { cHist1.shift(); cHist2.shift(); }

        ctx.fillStyle = pal.muted;
        ctx.font = "600 11px 'Noto Sans JP', sans-serif";
        ctx.fillText("2連成振動子（壁–ばねk–m₁–ばねk_c–m₂–ばねk–壁）", 16, 20);
        ctx.fillText("変位波形 x₁(t)・x₂(t) とエネルギー交換（うなり）", mid + 20, 20);

        // Draw mechanical rig on left
        const yRig = h * 0.52;
        const leftWall = 20;
        const rightWall = mid - 20;
        const span = rightWall - leftWall;
        const eq1 = leftWall + span * 0.34;
        const eq2 = leftWall + span * 0.66;
        const m1x = eq1 + c1 * 24;
        const m2x = eq2 + c2 * 24;

        ctx.fillStyle = pal.axis;
        ctx.fillRect(leftWall - 6, yRig - 30, 6, 60);
        ctx.fillRect(rightWall, yRig - 30, 6, 60);

        drawSpring(ctx, leftWall, yRig, m1x - 16, yRig, 6, 8, pal.slate);
        drawSpring(ctx, m1x + 16, yRig, m2x - 16, yRig, 6, 8, pal.teal);
        drawSpring(ctx, m2x + 16, yRig, rightWall, yRig, 6, 8, pal.slate);

        // Blocks
        ctx.fillStyle = pal.primary;
        ctx.fillRect(m1x - 16, yRig - 16, 32, 32);
        ctx.fillStyle = pal.warm;
        ctx.fillRect(m2x - 16, yRig - 16, 32, 32);
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 11px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("m₁", m1x, yRig + 4);
        ctx.fillText("m₂", m2x, yRig + 4);
        ctx.textAlign = "left";

        // Draw x1(t) and x2(t) on right
        const rL = mid + 20;
        const rW = w - rL - 18;
        const y1Mid = h * 0.34;
        const y2Mid = h * 0.72;

        [y1Mid, y2Mid].forEach((ym) => {
          ctx.strokeStyle = pal.axis;
          ctx.beginPath();
          ctx.moveTo(rL, ym);
          ctx.lineTo(rL + rW, ym);
          ctx.stroke();
        });

        const drawWave = (arr, ym, color, label) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          arr.forEach((val, i) => {
            const px = rL + (i / 220) * rW;
            const py = ym - val * 36;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.font = "700 11px 'JetBrains Mono', monospace";
          ctx.fillText(label, rL + 4, ym - 42);
        };
        drawWave(cHist1, y1Mid, pal.primary, "x₁(t)");
        drawWave(cHist2, y2Mid, pal.warm, "x₂(t)");

        const om1 = Math.sqrt(k);
        const om2 = Math.sqrt(k + 2 * kCouple);
        if (o1) o1.textContent = "連成振動モード";
        if (o2) o2.textContent = `ω₁=${om1.toFixed(2)}`;
        if (o3) o3.textContent = `ω₂=${om2.toFixed(2)}`;
        if (o4) o4.textContent = `うなり ${(om2 - om1).toFixed(2)}`;
      }
    });
  }

  /* ========================================================================
     7. CHAPTER 6 LAB: Central Force, Effective Potential & Perihelion Precession
     ======================================================================== */
  function initKeplerSim() {
    const canvas = document.getElementById("canvas-kepler");
    if (!canvas) return;

    const presetBtns = document.querySelectorAll("[data-kep-preset]");
    const vSlider = document.getElementById("kep-v");
    const epsSlider = document.getElementById("kep-alpha");
    const vVal = document.getElementById("kep-v-val");
    const epsVal = document.getElementById("kep-alpha-val");
    const resetBtn = document.getElementById("kep-reset");

    const oEcc = document.getElementById("kep-out-ecc");
    const oL = document.getElementById("kep-out-l");
    const oArea = document.getElementById("kep-out-area");
    const oKind = document.getElementById("kep-out-kind");

    const GM = 1.0;
    let mode = "ellipse"; // ellipse | circle | precession | rutherford
    let v0 = 0.78;
    let eps = 0.0; // Force F = +/- GM / r^(2 + eps)
    let st = { x: 1.4, y: 0, vx: 0, vy: 0.78 };
    let trail = [];
    let wedges = [];
    let wedgeTimer = 0;
    let currentWedge = [];

    function resetOrbit() {
      trail = [];
      wedges = [];
      currentWedge = [];
      wedgeTimer = 0;
      if (mode === "rutherford") {
        st = { x: -2.6, y: 0.65, vx: Math.max(0.75, v0 * 1.45), vy: 0 };
      } else {
        const rStart = 1.45;
        st = { x: rStart, y: 0, vx: 0, vy: v0 };
      }
      trail.push({ x: st.x, y: st.y });
      updateReadout();
    }

    function updateReadout() {
      const L = Math.abs(st.x * st.vy - st.y * st.vx);
      const r = Math.hypot(st.x, st.y);
      const v2 = st.vx * st.vx + st.vy * st.vy;
      const sign = mode === "rutherford" ? 1 : -1;
      const U = sign * (GM / Math.pow(Math.max(0.15, r), 1 + eps)) / (1 + eps);
      const E = 0.5 * v2 + U;
      const ecc = Math.sqrt(Math.max(0, 1 + (2 * E * L * L) / (GM * GM)));
      let kind = "楕円軌道";
      if (mode === "rutherford") kind = "斥力双曲線散乱";
      else if (Math.abs(eps) > 0.01) kind = "近日点移動 (非閉軌道)";
      else if (ecc < 0.05) kind = "円軌道 (e ≈ 0)";
      else if (ecc < 0.99) kind = "ケプラー楕円";
      else kind = "双曲線脱出";

      if (oEcc) oEcc.textContent = mode === "precession" ? "歳差中" : ecc.toFixed(2);
      if (oL) oL.textContent = L.toFixed(2);
      if (oArea) oArea.textContent = (0.5 * L).toFixed(3);
      if (oKind) oKind.textContent = kind;
    }

    function applyPreset(p) {
      mode = p;
      presetBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.kepPreset === p));
      if (p === "circle") { v0 = Math.sqrt(GM / 1.45); eps = 0.0; }
      else if (p === "ellipse") { v0 = 0.64; eps = 0.0; }
      else if (p === "precession") { v0 = 0.66; eps = 0.16; }
      else if (p === "rutherford") { v0 = 0.95; eps = 0.0; }
      if (vSlider) vSlider.value = v0.toFixed(2);
      if (epsSlider) epsSlider.value = eps.toFixed(2);
      if (vVal) vVal.textContent = v0.toFixed(2);
      if (epsVal) epsVal.textContent = (2 + eps).toFixed(2);
      resetOrbit();
    }

    presetBtns.forEach((b) => b.addEventListener("click", () => applyPreset(b.dataset.kepPreset)));
    if (vSlider) {
      vSlider.addEventListener("input", () => {
        v0 = parseFloat(vSlider.value);
        if (vVal) vVal.textContent = v0.toFixed(2);
        resetOrbit();
      });
    }
    if (epsSlider) {
      epsSlider.addEventListener("input", () => {
        eps = parseFloat(epsSlider.value);
        if (epsVal) epsVal.textContent = (2 + eps).toFixed(2);
        if (Math.abs(eps) > 0.01 && mode !== "rutherford") mode = "precession";
        resetOrbit();
      });
    }
    if (resetBtn) resetBtn.addEventListener("click", resetOrbit);

    applyPreset("ellipse");

    function accel(x, y) {
      const r2 = x * x + y * y;
      const r = Math.max(0.18, Math.sqrt(r2));
      const sign = mode === "rutherford" ? 1 : -1;
      const mag = (sign * GM) / Math.pow(r, 3 + eps);
      return [mag * x, mag * y];
    }

    registerLoop(canvas, (dt) => {
      const setup = setupCanvas(canvas, 340);
      if (!setup) return;
      const { ctx, w, h } = setup;
      const pal = palette();

      const sub = 8;
      const hStep = (dt * 1.4) / sub;
      for (let s = 0; s < sub; s++) {
        const { x, y, vx, vy } = st;
        const [ax1, ay1] = accel(x, y);
        const [ax2, ay2] = accel(x + 0.5 * hStep * vx, y + 0.5 * hStep * vy);
        const vx2 = vx + 0.5 * hStep * ax1, vy2 = vy + 0.5 * hStep * ay1;
        const [ax3, ay3] = accel(x + 0.5 * hStep * vx2, y + 0.5 * hStep * vy2);
        const vx3 = vx + 0.5 * hStep * ax2, vy3 = vy + 0.5 * hStep * ay2;
        const [ax4, ay4] = accel(x + hStep * vx3, y + hStep * vy3);
        const vx4 = vx + hStep * ax3, vy4 = vy + hStep * ay3;

        st.x += (hStep / 6) * (vx + 2 * vx2 + 2 * vx3 + vx4);
        st.y += (hStep / 6) * (vy + 2 * vy2 + 2 * vy3 + vy4);
        st.vx += (hStep / 6) * (ax1 + 2 * ax2 + 2 * ax3 + ax4);
        st.vy += (hStep / 6) * (ay1 + 2 * ay2 + 2 * ay3 + ay4);
      }

      const rNow = Math.hypot(st.x, st.y);
      if (rNow > 4.2 || rNow < 0.16) {
        resetOrbit();
      } else {
        trail.push({ x: st.x, y: st.y });
        if (trail.length > 420) trail.shift();

        // Kepler equal-time swept area wedges
        if (mode !== "rutherford") {
          wedgeTimer += dt;
          currentWedge.push({ x: st.x, y: st.y });
          if (wedgeTimer > 0.42) {
            wedges.push(currentWedge);
            if (wedges.length > 6) wedges.shift();
            currentWedge = [{ x: st.x, y: st.y }];
            wedgeTimer = 0;
          }
        }
      }

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const mid = w * 0.54;
      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(mid, 14);
      ctx.lineTo(mid, h - 14);
      ctx.stroke();

      // ---- LEFT: Orbital Plane ----
      const cx = mid * 0.52;
      const cy = h * 0.53;
      const sc = Math.min(mid, h) * 0.24;

      ctx.fillStyle = pal.muted;
      ctx.font = "600 11px 'Noto Sans JP', sans-serif";
      ctx.fillText(
        mode === "rutherford" ? "斥力クーロン散乱（ラザフォード軌道）" : "中心力軌道と面積速度スイープ（等時間 Δt）",
        14,
        20
      );

      // Swept wedges (alternating)
      if (mode !== "rutherford") {
        wedges.forEach((wg, idx) => {
          if (idx % 2 !== 0 || wg.length < 2) return;
          ctx.fillStyle = pal.primarySoft;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          wg.forEach((pt) => ctx.lineTo(cx + pt.x * sc, cy - pt.y * sc));
          ctx.closePath();
          ctx.fill();
        });
      }

      // Orbit trail
      ctx.strokeStyle = pal.warm;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      trail.forEach((pt, i) => {
        const px = cx + pt.x * sc;
        const py = cy - pt.y * sc;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Central body (Sun / Nucleus)
      ctx.fillStyle = mode === "rutherford" ? pal.crimson : pal.warm;
      ctx.beginPath();
      ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting body + velocity vector
      const bx = cx + st.x * sc;
      const by = cy - st.y * sc;
      ctx.strokeStyle = pal.grid;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(bx, by);
      ctx.stroke();

      drawArrow(ctx, bx, by, bx + st.vx * 24, by - st.vy * 24, pal.teal, 2.0, "v");

      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.arc(bx, by, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // ---- RIGHT: Effective Potential U_eff(r) ----
      const rL = mid + 28;
      const rW = w - rL - 18;
      const padT = 32;
      const padB = 30;
      const pH = h - padT - padB;

      ctx.fillStyle = pal.muted;
      ctx.font = "600 11px 'Noto Sans JP', sans-serif";
      ctx.fillText("有効ポテンシャル U_eff(r) = U(r) + L²/(2mr²)", rL, 20);

      const L = Math.abs(st.x * st.vy - st.y * st.vx);
      const sign = mode === "rutherford" ? 1 : -1;
      const uEff = (r) => (sign * GM) / ((1 + eps) * Math.pow(r, 1 + eps)) + (L * L) / (2 * r * r);
      const curE = 0.5 * (st.vx * st.vx + st.vy * st.vy) + (sign * GM) / ((1 + eps) * Math.pow(Math.max(0.18, rNow), 1 + eps));

      const rMaxPlot = 3.0;
      const uMinPlot = mode === "rutherford" ? -0.2 : -1.1;
      const uMaxPlot = 1.5;
      const mapR = (r) => rL + (r / rMaxPlot) * rW;
      const mapU = (u) => padT + pH - ((u - uMinPlot) / (uMaxPlot - uMinPlot)) * pH;

      // Zero line & axes
      const y0 = mapU(0);
      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(rL, padT);
      ctx.lineTo(rL, h - padB);
      ctx.moveTo(rL, y0);
      ctx.lineTo(rL + rW, y0);
      ctx.stroke();

      // Plot U_eff(r)
      ctx.strokeStyle = pal.primary;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let started = false;
      for (let i = 1; i <= 160; i++) {
        const r = 0.14 + (i / 160) * (rMaxPlot - 0.14);
        const u = uEff(r);
        if (u > uMaxPlot + 0.3 || u < uMinPlot - 0.3) {
          started = false;
          continue;
        }
        const px = mapR(r);
        const py = Math.max(padT, Math.min(h - padB, mapU(u)));
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Energy level E
      const yE = Math.max(padT, Math.min(h - padB, mapU(curE)));
      ctx.save();
      ctx.strokeStyle = pal.warm;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(rL, yE);
      ctx.lineTo(rL + rW, yE);
      ctx.stroke();
      ctx.restore();

      // Moving bead at (rNow, E)
      if (rNow <= rMaxPlot) {
        const rx = mapR(rNow);
        const ryU = Math.max(padT, Math.min(h - padB, mapU(uEff(rNow))));
        ctx.strokeStyle = pal.emerald;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(rx, ryU);
        ctx.lineTo(rx, yE);
        ctx.stroke();

        ctx.fillStyle = pal.warm;
        ctx.beginPath();
        ctx.arc(rx, yE, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  /* ========================================================================
     8. CHAPTER 7 LAB: Rotating Frame Dual-View & Foucault Pendulum
     ======================================================================== */
  function initCoriolisSim() {
    const cInert = document.getElementById("canvas-cor-inert");
    const cRot = document.getElementById("canvas-cor-rot");
    if (!cInert || !cRot) return;

    const modeBtns = document.querySelectorAll("[data-cor-mode]");
    const omSlider = document.getElementById("cor-omega");
    const spSlider = document.getElementById("cor-speed");
    const omVal = document.getElementById("cor-omega-val");
    const spVal = document.getElementById("cor-speed-val");
    const omLabel = document.getElementById("cor-omega-label");
    const fireBtn = document.getElementById("cor-fire");

    const out1 = document.getElementById("cor-out-1");
    const out2 = document.getElementById("cor-out-2");
    const out3 = document.getElementById("cor-out-3");

    let mode = "disk"; // disk | foucault
    let omega = 0.75; // rad/s for disk OR latitude deg (35) for foucault
    let puckSpeed = 0.72;
    let diskAngle = 0;

    // Disk puck in inertial coords
    let puck = { x: 0, y: 0, vx: 0, vy: -0.72, active: true };
    let inertTrail = [];
    let rotTrail = [];

    // Foucault pendulum (x, y) in rotating earth local tangent plane
    let fp = { x: 0.9, y: 0, vx: 0, vy: 0 };
    let fpTrail = [];

    function resetCoriolis() {
      diskAngle = 0;
      puck = { x: 0, y: 0, vx: 0, vy: -puckSpeed, active: true };
      inertTrail = [{ x: 0, y: 0 }];
      rotTrail = [{ x: 0, y: 0 }];
      fp = { x: 0.92, y: 0, vx: 0, vy: 0 };
      fpTrail = [{ x: 0.92, y: 0 }];
    }

    function syncInputs() {
      omega = parseFloat(omSlider.value);
      puckSpeed = parseFloat(spSlider.value);
      if (mode === "disk") {
        if (omVal) omVal.textContent = omega.toFixed(2) + " rad/s";
        if (spVal) spVal.textContent = puckSpeed.toFixed(2);
      } else {
        const lat = Math.round(omega * 60); // map slider -1.5..1.5 to -90..+90 deg
        if (omVal) omVal.textContent = (lat >= 0 ? "北緯 " : "南緯 ") + Math.abs(lat) + "°";
        if (spVal) spVal.textContent = puckSpeed.toFixed(2) + "×";
      }
      resetCoriolis();
    }

    modeBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        mode = btn.dataset.corMode;
        modeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        if (omLabel) omLabel.textContent = mode === "disk" ? "円盤の回転角速度 ω（反時計回り正）" : "観測地点の緯度 φ（南極 −90° 〜 北極 +90°）";
        if (mode === "foucault") {
          omSlider.value = "0.6"; // ~36°N Tokyo
        } else {
          omSlider.value = "0.75";
        }
        syncInputs();
      })
    );
    [omSlider, spSlider].forEach((el) => el && el.addEventListener("input", syncInputs));
    if (fireBtn) fireBtn.addEventListener("click", resetCoriolis);

    syncInputs();

    registerLoop(cInert, (dt) => {
      const sL = setupCanvas(cInert, 290);
      const sR = setupCanvas(cRot, 290);
      if (!sL || !sR) return;
      const pal = palette();

      if (mode === "disk") {
        diskAngle += omega * dt;
        if (puck.active) {
          puck.x += puck.vx * dt;
          puck.y += puck.vy * dt;
          inertTrail.push({ x: puck.x, y: puck.y });
          // Disk visually rotates CCW by -diskAngle in y-down canvas, so inertial->rotating is +diskAngle
          const ca = Math.cos(diskAngle);
          const sa = Math.sin(diskAngle);
          const rx = puck.x * ca - puck.y * sa;
          const ry = puck.x * sa + puck.y * ca;
          rotTrail.push({ x: rx, y: ry });
          if (Math.hypot(puck.x, puck.y) > 1.04) {
            puck.active = false;
            setTimeout(() => {
              if (mode === "disk" && !puck.active) resetCoriolis();
            }, 900);
          }
        }

        // Draw helper for turntable disk
        const drawDiskPanel = (setup, title, angle, trailArr, isRot) => {
          const { ctx, w, h } = setup;
          ctx.fillStyle = pal.bg;
          ctx.fillRect(0, 0, w, h);
          const cx = w * 0.5;
          const cy = h * 0.54;
          const R = Math.min(w, h) * 0.39;

          ctx.fillStyle = pal.muted;
          ctx.font = "600 11px 'Noto Sans JP', sans-serif";
          ctx.fillText(title, 12, 18);

          // Turntable disc
          ctx.fillStyle = pal.bgSubtle;
          ctx.strokeStyle = pal.axis;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Radial spokes (rotate CCW on inertial panel, fixed on rotating panel)
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(isRot ? 0 : -angle);
          ctx.strokeStyle = pal.grid;
          ctx.lineWidth = 1.2;
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(R * Math.cos(a), R * Math.sin(a));
            ctx.stroke();
          }
          // Reference target marker on rim
          ctx.fillStyle = pal.teal;
          ctx.beginPath();
          ctx.arc(0, -R + 6, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Trail
          if (trailArr.length > 1) {
            ctx.strokeStyle = isRot ? pal.warm : pal.primary;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            trailArr.forEach((pt, i) => {
              const px = cx + pt.x * R;
              const py = cy + pt.y * R;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            });
            ctx.stroke();
          }

          const last = trailArr[trailArr.length - 1];
          if (last) {
            const px = cx + last.x * R;
            const py = cy + last.y * R;
            if (isRot && puck.active) {
              // Exact rotating-frame velocity and Coriolis force (rightward deflection for CCW omega > 0)
              const ca = Math.cos(diskAngle);
              const sa = Math.sin(diskAngle);
              const vRotX = puck.vx * ca - puck.vy * sa - omega * last.y;
              const vRotY = puck.vx * sa + puck.vy * ca + omega * last.x;
              const fCorX = -2 * omega * vRotY;
              const fCorY = 2 * omega * vRotX;
              drawArrow(ctx, px, py, px + fCorX * 26, py + fCorY * 26, pal.crimson, 2.0, "F_Cor");
            }
            ctx.fillStyle = isRot ? pal.warm : pal.primary;
            ctx.beginPath();
            ctx.arc(px, py, 5.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = pal.bg;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        };

        drawDiskPanel(sL, "慣性系（外から静止観測：パックは直進！）", diskAngle, inertTrail, false);
        drawDiskPanel(sR, "回転系（円盤上の観測者：コリオリ力で右へ曲がる！）", diskAngle, rotTrail, true);

        const aCor = Math.abs(2 * omega * puckSpeed);
        const aCf = omega * omega * Math.hypot(puck.x, puck.y);
        if (out1) out1.textContent = omega.toFixed(2) + " rad/s";
        if (out2) out2.textContent = aCor.toFixed(2);
        if (out3) out3.textContent = aCf.toFixed(2);
      } else {
        // FOUCAULT PENDULUM MODE (Canvas y-down: East=+x, South=+y -> Northern Hemisphere precesses clockwise)
        const latDeg = Math.max(-90, Math.min(90, omega * 60));
        const latRad = (latDeg * Math.PI) / 180;
        const omZ = 0.42 * Math.sin(latRad) * puckSpeed;
        const wPend = 4.6;

        const sub = 10;
        const hStep = dt / sub;
        for (let s = 0; s < sub; s++) {
          const ax = -wPend * wPend * fp.x - 2 * omZ * fp.vy;
          const ay = -wPend * wPend * fp.y + 2 * omZ * fp.vx;
          fp.vx += ax * hStep;
          fp.vy += ay * hStep;
          fp.x += fp.vx * hStep;
          fp.y += fp.vy * hStep;
        }
        fpTrail.push({ x: fp.x, y: fp.y });
        if (fpTrail.length > 520) fpTrail.shift();

        // Left canvas: Earth & Latitude Diagram
        {
          const { ctx, w, h } = sL;
          ctx.fillStyle = pal.bg;
          ctx.fillRect(0, 0, w, h);
          const cx = w * 0.5;
          const cy = h * 0.54;
          const R = Math.min(w, h) * 0.34;

          ctx.fillStyle = pal.muted;
          ctx.font = "600 11px 'Noto Sans JP', sans-serif";
          ctx.fillText(`地球の自転と観測緯度 φ = ${latDeg.toFixed(0)}°`, 12, 18);

          // Earth circle
          ctx.fillStyle = pal.primarySoft;
          ctx.strokeStyle = pal.primary;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Rotation axis N-S
          drawArrow(ctx, cx, cy + R + 18, cx, cy - R - 20, pal.teal, 2.0, "Ω");

          // Equator
          ctx.save();
          ctx.strokeStyle = pal.axis;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(cx - R, cy);
          ctx.lineTo(cx + R, cy);
          ctx.stroke();
          ctx.restore();

          // Point at latitude phi
          const px = cx + R * Math.cos(latRad);
          const py = cy - R * Math.sin(latRad);
          ctx.strokeStyle = pal.warm;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(px, py);
          ctx.stroke();

          ctx.fillStyle = pal.warm;
          ctx.beginPath();
          ctx.arc(px, py, 5.5, 0, Math.PI * 2);
          ctx.fill();

          // Local vertical component Ω sin φ
          const vz = Math.sin(latRad) * 34;
          drawArrow(ctx, px, py, px + Math.cos(latRad) * vz, py - Math.sin(latRad) * vz, pal.crimson, 2.2, "Ω sinφ");
        }

        // Right canvas: Foucault Pendulum Top-Down Precession
        {
          const { ctx, w, h } = sR;
          ctx.fillStyle = pal.bg;
          ctx.fillRect(0, 0, w, h);
          const cx = w * 0.5;
          const cy = h * 0.54;
          const R = Math.min(w, h) * 0.39;

          ctx.fillStyle = pal.muted;
          ctx.font = "600 11px 'Noto Sans JP', sans-serif";
          ctx.fillText("フーコーの振り子（真上から見た振動面の歳差）", 12, 18);

          // Floor compass ring
          ctx.strokeStyle = pal.axis;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = pal.muted;
          ctx.font = "600 10px 'JetBrains Mono', monospace";
          ctx.fillText("N", cx - 3, cy - R - 5);
          ctx.fillText("S", cx - 3, cy + R + 12);
          ctx.fillText("E", cx + R + 6, cy + 3);
          ctx.fillText("W", cx - R - 14, cy + 3);

          // Trail
          ctx.strokeStyle = pal.warm;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          fpTrail.forEach((pt, i) => {
            const px = cx + pt.x * R * 0.92;
            const py = cy + pt.y * R * 0.92;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();

          // Pendulum cable + bob
          const bx = cx + fp.x * R * 0.92;
          const by = cy + fp.y * R * 0.92;
          ctx.strokeStyle = pal.primary;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(bx, by);
          ctx.stroke();

          ctx.fillStyle = pal.primary;
          ctx.beginPath();
          ctx.arc(bx, by, 6.2, 0, Math.PI * 2);
          ctx.fill();
        }

        const sinPhi = Math.abs(Math.sin(latRad));
        const periodH = sinPhi > 0.02 ? (24 / sinPhi).toFixed(1) + " 時間" : "∞ (回転しない)";
        if (out1) out1.textContent = `${latDeg.toFixed(0)}°`;
        if (out2) out2.textContent = `Ω sinφ = ${Math.sin(latRad).toFixed(2)} Ω`;
        if (out3) out3.textContent = periodH;
      }
    });
  }

  /* ========================================================================
     9. CHAPTER 8 LAB: Rigid Body Dual Lab
        Tab A: Inclined Plane Rolling Race (5 bodies)
        Tab B: 3D Euler Equations & Dzhanibekov Effect (Quaternion RK4)
     ======================================================================== */
  function initRigidSim() {
    const canvas = document.getElementById("canvas-rigid");
    if (!canvas) return;

    const modeBtns = document.querySelectorAll("[data-rigid-mode]");
    const rollBox = document.getElementById("rigid-rolling-controls");
    const eulerBox = document.getElementById("rigid-euler-controls");

    const angleEl = document.getElementById("rigid-angle");
    const angleVal = document.getElementById("rigid-angle-val");
    const raceBtn = document.getElementById("rigid-race-btn");

    const axisBtns = document.querySelectorAll("[data-euler-axis]");
    const resetEulerBtn = document.getElementById("rigid-euler-reset");

    const out1 = document.getElementById("rigid-out-1");
    const out2 = document.getElementById("rigid-out-2");
    const out3 = document.getElementById("rigid-out-3");

    let mode = "rolling"; // rolling | dzhanibekov
    let slopeDeg = 26;

    // Rolling race contestants
    const racers = [
      { name: "無摩擦滑走", c: 0.0, colorKey: "slate", s: 0, v: 0, rot: 0, finishT: null },
      { name: "中実球 (2/5)", c: 0.4, colorKey: "emerald", s: 0, v: 0, rot: 0, finishT: null },
      { name: "中実円柱 (1/2)", c: 0.5, colorKey: "primary", s: 0, v: 0, rot: 0, finishT: null },
      { name: "中空球殻 (2/3)", c: 2 / 3, colorKey: "teal", s: 0, v: 0, rot: 0, finishT: null },
      { name: "細い円環 (1)", c: 1.0, colorKey: "warm", s: 0, v: 0, rot: 0, finishT: null }
    ];
    let raceT = 0;
    const trackLen = 10.0; // meters

    function resetRace() {
      raceT = 0;
      racers.forEach((r) => {
        r.s = 0;
        r.v = 0;
        r.rot = 0;
        r.finishT = null;
      });
    }

    // 3D Euler Equations & Quaternion State (I1 < I2 < I3)
    const I1 = 1.0,
      I2 = 2.6,
      I3 = 4.2;
    let eulerAxis = "mid"; // min | mid | max
    let wVec = [0.08, 4.2, 0.06];
    let quat = [1, 0, 0, 0]; // [w, x, y, z]
    let wHist = [];

    function resetEuler(axis) {
      eulerAxis = axis || eulerAxis;
      axisBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.eulerAxis === eulerAxis));
      quat = [1, 0, 0, 0];
      wHist = [];
      if (eulerAxis === "min") wVec = [4.4, 0.14, 0.12];
      else if (eulerAxis === "max") wVec = [0.12, 0.14, 4.4];
      else wVec = [0.06, 4.4, 0.05]; // Intermediate axis with tiny perturbation -> Dzhanibekov flip!
    }

    function eulerDeriv(w) {
      return [
        ((I2 - I3) / I1) * w[1] * w[2],
        ((I3 - I1) / I2) * w[2] * w[0],
        ((I1 - I2) / I3) * w[0] * w[1]
      ];
    }

    function quatDeriv(q, w) {
      // q_dot = 0.5 * q * (0, wx, wy, wz)
      const [qw, qx, qy, qz] = q;
      const [wx, wy, wz] = w;
      return [
        0.5 * (-qx * wx - qy * wy - qz * wz),
        0.5 * (qw * wx + qy * wz - qz * wy),
        0.5 * (qw * wy - qx * wz + qz * wx),
        0.5 * (qw * wz + qx * wy - qy * wx)
      ];
    }

    function stepEulerRK4(h) {
      const add = (a, b, s) => a.map((v, i) => v + b[i] * s);
      const k1w = eulerDeriv(wVec);
      const k1q = quatDeriv(quat, wVec);

      const w2 = add(wVec, k1w, 0.5 * h);
      const q2 = add(quat, k1q, 0.5 * h);
      const k2w = eulerDeriv(w2);
      const k2q = quatDeriv(q2, w2);

      const w3 = add(wVec, k2w, 0.5 * h);
      const q3 = add(quat, k2q, 0.5 * h);
      const k3w = eulerDeriv(w3);
      const k3q = quatDeriv(q3, w3);

      const w4 = add(wVec, k3w, h);
      const q4 = add(quat, k3q, h);
      const k4w = eulerDeriv(w4);
      const k4q = quatDeriv(q4, w4);

      for (let i = 0; i < 3; i++) {
        wVec[i] += (h / 6) * (k1w[i] + 2 * k2w[i] + 2 * k3w[i] + k4w[i]);
      }
      for (let i = 0; i < 4; i++) {
        quat[i] += (h / 6) * (k1q[i] + 2 * k2q[i] + 2 * k3q[i] + k4q[i]);
      }
      const norm = Math.hypot(quat[0], quat[1], quat[2], quat[3]) || 1;
      quat = quat.map((v) => v / norm);
    }

    function rotByQuat(q, v) {
      const [qw, qx, qy, qz] = q;
      const [vx, vy, vz] = v;
      // v' = v + 2*q_vec x (q_vec x v + qw*v)
      const tx = 2 * (qy * vz - qz * vy);
      const ty = 2 * (qz * vx - qx * vz);
      const tz = 2 * (qx * vy - qy * vx);
      return [
        vx + qw * tx + (qy * tz - qz * ty),
        vy + qw * ty + (qz * tx - qx * tz),
        vz + qw * tz + (qx * ty - qy * tx)
      ];
    }

    modeBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        mode = btn.dataset.rigidMode;
        modeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        if (rollBox) rollBox.hidden = mode !== "rolling";
        if (eulerBox) eulerBox.hidden = mode !== "dzhanibekov";
        if (mode === "rolling") resetRace();
        else resetEuler("mid");
      })
    );
    if (angleEl) {
      angleEl.addEventListener("input", () => {
        slopeDeg = parseFloat(angleEl.value);
        if (angleVal) angleVal.textContent = slopeDeg.toFixed(0) + "°";
        resetRace();
      });
    }
    if (raceBtn) raceBtn.addEventListener("click", resetRace);
    axisBtns.forEach((b) => b.addEventListener("click", () => resetEuler(b.dataset.eulerAxis)));
    if (resetEulerBtn) resetEulerBtn.addEventListener("click", () => resetEuler(eulerAxis));

    resetRace();
    resetEuler("mid");

    registerLoop(canvas, (dt) => {
      const setup = setupCanvas(canvas, 350);
      if (!setup) return;
      const { ctx, w, h } = setup;
      const pal = palette();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      if (mode === "rolling") {
        const g = 9.81;
        const sinTh = Math.sin((slopeDeg * Math.PI) / 180);
        let allDone = true;
        raceT += dt;
        racers.forEach((r) => {
          if (r.s < trackLen) {
            const a = (g * sinTh) / (1 + r.c);
            r.v += a * dt;
            r.s += r.v * dt;
            if (r.c > 0) r.rot += (r.v * dt) / 0.42;
            if (r.s >= trackLen) {
              r.s = trackLen;
              r.finishT = raceT;
            } else {
              allDone = false;
            }
          }
        });
        if (allDone && raceT > racers[4].finishT + 1.8) {
          resetRace();
        }

        ctx.fillStyle = pal.muted;
        ctx.font = "600 11px 'Noto Sans JP', sans-serif";
        ctx.fillText(`斜面角 θ = ${slopeDeg}° — 同じ質量 M・半径 R の剛体転がり競争（a = g sinθ / (1 + c)）`, 16, 20);

        const padL = 132;
        const padR = 82;
        const laneW = w - padL - padR;
        const rowH = (h - 56) / racers.length;

        racers.forEach((r, idx) => {
          const yMid = 44 + idx * rowH + rowH * 0.5;
          const color = pal[r.colorKey] || pal.primary;

          // Label
          ctx.fillStyle = pal.ink;
          ctx.font = "600 11px 'Noto Sans JP', sans-serif";
          ctx.fillText(r.name, 14, yMid + 4);

          // Lane track
          ctx.strokeStyle = pal.axis;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(padL, yMid + 14);
          ctx.lineTo(padL + laneW, yMid + 14);
          ctx.stroke();

          // Energy split mini-bar below label
          const transFrac = 1 / (1 + r.c);
          const bx = 14, by = yMid + 10, bw = 96;
          ctx.fillStyle = pal.primary;
          ctx.fillRect(bx, by, bw * transFrac, 4);
          ctx.fillStyle = pal.warm;
          ctx.fillRect(bx + bw * transFrac, by, bw * (1 - transFrac), 4);

          // Rolling object
          const px = padL + (r.s / trackLen) * laneW;
          const rad = 13;
          if (r.c === 0) {
            ctx.fillStyle = color;
            ctx.fillRect(px - rad, yMid + 14 - rad * 1.7, rad * 2, rad * 1.7);
          } else {
            ctx.save();
            ctx.translate(px, yMid + 14 - rad);
            ctx.rotate(r.rot);
            ctx.fillStyle = r.c === 1.0 ? pal.bg : color;
            ctx.strokeStyle = color;
            ctx.lineWidth = r.c === 1.0 ? 4 : 2;
            ctx.beginPath();
            ctx.arc(0, 0, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Spoke to show rotation
            ctx.strokeStyle = r.c === 1.0 ? color : "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(rad - 2, 0);
            ctx.stroke();
            ctx.restore();
          }

          // Time readout
          ctx.fillStyle = r.finishT ? color : pal.muted;
          ctx.font = "700 11px 'JetBrains Mono', monospace";
          ctx.fillText(r.finishT ? r.finishT.toFixed(2) + " s" : r.v.toFixed(1) + " m/s", padL + laneW + 12, yMid + 5);
        });

        // Finish line
        ctx.save();
        ctx.strokeStyle = pal.crimson;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(padL + laneW, 34);
        ctx.lineTo(padL + laneW, h - 14);
        ctx.stroke();
        ctx.restore();

        const aSphere = (9.81 * Math.sin((slopeDeg * Math.PI) / 180)) / 1.4;
        const aRing = (9.81 * Math.sin((slopeDeg * Math.PI) / 180)) / 2.0;
        if (out1) out1.textContent = "中実球 (71%並進)";
        if (out2) out2.textContent = aSphere.toFixed(2) + " m/s²";
        if (out3) out3.textContent = aRing.toFixed(2) + " m/s²";
      } else {
        // 3D DZHANIBEKOV / EULER EQUATIONS SIMULATOR
        const sub = 10;
        const hStep = (dt * 1.15) / sub;
        for (let s = 0; s < sub; s++) stepEulerRK4(hStep);
        wHist.push([...wVec]);
        if (wHist.length > 220) wHist.shift();

        const mid = w * 0.52;
        ctx.strokeStyle = pal.axis;
        ctx.beginPath();
        ctx.moveTo(mid, 14);
        ctx.lineTo(mid, h - 14);
        ctx.stroke();

        ctx.fillStyle = pal.muted;
        ctx.font = "600 11px 'Noto Sans JP', sans-serif";
        ctx.fillText("3D自由剛体（T字ハンドル：I₁ < I₂ < I₃）", 14, 20);
        ctx.fillText("主慣性軸の角速度 (ω₁, ω₂, ω₃) の時間変化", mid + 18, 20);

        // 3D projection helper (simple isometric camera looking down slightly)
        const cx = mid * 0.5;
        const cy = h * 0.54;
        const sc = Math.min(mid, h) * 0.34;
        const project = (v) => {
          // Tilt camera slightly around X
          const pitch = 0.36;
          const y1 = v[1] * Math.cos(pitch) - v[2] * Math.sin(pitch);
          const z1 = v[1] * Math.sin(pitch) + v[2] * Math.cos(pitch);
          const persp = 3.4 / (3.4 - z1 * 0.55);
          return [cx + v[0] * sc * persp, cy - y1 * sc * persp, z1];
        };

        // T-handle geometry in body principal axes:
        // Axis 1 (min I1): long crossbar along X (-1.05..+1.05) -> Wait: crossbar along X makes Ix SMALL!
        // Let's make geometry match I1 < I2 < I3 cleanly:
        // Stem along Y (0..+0.85), Crossbar along X (-0.95..+0.95) with heavy end masses along X?
        // Actually for a T-handle:
        // Mass along X (crossbar -1..+1): contributes to Iy and Iz, NOT Ix -> Ix (I1) is smallest!
        // Mass along Y (stem 0..+0.75): contributes to Ix and Iz -> Iy (I2) is intermediate, Iz (I3) is largest!
        // Exact physical correspondence: X = I1 (min), Y = I2 (intermediate stem!), Z = I3 (max perpendicular)!
        const pts = {
          o: [0, 0, 0],
          xL: [-0.95, 0, 0],
          xR: [0.95, 0, 0],
          yTip: [0, 0.88, 0],
          zTip: [0, 0, 0.55]
        };
        const rPts = {};
        Object.keys(pts).forEach((k) => {
          rPts[k] = project(rotByQuat(quat, pts[k]));
        });

        // Draw conserved angular momentum vector L in lab frame!
        const Lbody = [I1 * wVec[0], I2 * wVec[1], I3 * wVec[2]];
        const Lmag = Math.hypot(Lbody[0], Lbody[1], Lbody[2]) || 1;
        const Llab = rotByQuat(quat, Lbody.map((v) => (v / Lmag) * 1.08));
        const Lp = project(Llab);
        drawArrow(ctx, cx, cy, Lp[0], Lp[1], pal.emerald, 2.0, "L(保存)");

        // Draw T-handle rods with depth-ordered caps
        const drawRod = (a, b, color, width) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        };

        // Crossbar (axis 1: I1)
        drawRod(rPts.xL, rPts.xR, pal.primary, 10);
        // Stem (axis 2: I2 — the famous Dzhanibekov handle!)
        drawRod(rPts.o, rPts.yTip, pal.warm, 9);

        // End caps to make 180° flip unmistakably vivid
        [
          { p: rPts.xL, c: pal.primary, r: 9, lbl: "" },
          { p: rPts.xR, c: pal.teal, r: 9, lbl: "" },
          { p: rPts.yTip, c: pal.crimson, r: 10, lbl: "I₂" }
        ]
          .sort((a, b) => a.p[2] - b.p[2])
          .forEach((cap) => {
            ctx.fillStyle = cap.c;
            ctx.beginPath();
            ctx.arc(cap.p[0], cap.p[1], cap.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = pal.bg;
            ctx.lineWidth = 2;
            ctx.stroke();
          });

        // Right panel: Live ω1, ω2, ω3 time series
        const rL = mid + 24;
        const rW = w - rL - 18;
        const yMid = h * 0.54;
        const ampH = h * 0.34;

        ctx.strokeStyle = pal.axis;
        ctx.beginPath();
        ctx.moveTo(rL, yMid);
        ctx.lineTo(rL + rW, yMid);
        ctx.moveTo(rL, yMid - ampH);
        ctx.lineTo(rL, yMid + ampH);
        ctx.stroke();

        const series = [
          { idx: 0, color: pal.primary, label: "ω₁ (最小軸)" },
          { idx: 1, color: pal.warm, label: "ω₂ (中間軸)" },
          { idx: 2, color: pal.teal, label: "ω₃ (最大軸)" }
        ];

        series.forEach((sr, sIdx) => {
          ctx.strokeStyle = sr.color;
          ctx.lineWidth = sr.idx === 1 ? 2.6 : 1.9;
          ctx.beginPath();
          wHist.forEach((wv, i) => {
            const px = rL + (i / 220) * rW;
            const py = yMid - (wv[sr.idx] / 5.2) * ampH;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
          ctx.fillStyle = sr.color;
          ctx.font = "600 10.5px 'JetBrains Mono', monospace";
          ctx.fillText(sr.label, rL + 8 + sIdx * 92, h - 12);
        });

        const Trot = 0.5 * (I1 * wVec[0] ** 2 + I2 * wVec[1] ** 2 + I3 * wVec[2] ** 2);
        const Ltot = Math.hypot(I1 * wVec[0], I2 * wVec[1], I3 * wVec[2]);
        if (out1) out1.textContent = eulerAxis === "mid" ? "不安定（180°反転！）" : "安定回転";
        if (out2) out2.textContent = "T = " + Trot.toFixed(2);
        if (out3) out3.textContent = "|L| = " + Ltot.toFixed(2);
      }
    });
  }

  function initAll() {
    initHeroCannon();
    initCoordSim();
    initProjectileSim();
    initPotentialSim();
    initCollisionSim();
    initOscillatorSim();
    initKeplerSim();
    initCoriolisSim();
    initRigidSim();
  }

  return { initAll };
})();
