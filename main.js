/* ==========================================================================
   QA portfolio – Krzysztof Kiełb
   1) SITE – site URL and all contact values live here (PLACEHOLDERS, replace them).
      siteUrl is rewritten by scripts/set-domain.sh together with the canonical,
      Open Graph, sitemap and robots files, so do not edit it by hand.
   2) Contact binding, scroll reveal, count-up, photo fallback.
   3) Hero canvas: faint monospace glyph grid that lights up around the cursor.
   ========================================================================== */

const SITE = {
  siteUrl: "https://krzysiek-kielb.github.io",       // set with scripts/set-domain.sh
  email: "krzysztof.kielb1@gmail.com",
  phone: "+48 691 866 460",
  linkedin: "https://www.linkedin.com/in/krzysztof-kielb",
  github: "https://github.com/Krzysiek-Kielb",
  recommendationsUrl: "https://www.linkedin.com/in/krzysztof-kielb/details/recommendations/",
  courseYear: "2019",                                  // year of the Tester Oprogramowania course (timeline + courses)
};

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Contact data ---------- */
  function bindContacts() {
    document.querySelectorAll("[data-contact]").forEach((el) => {
      const key = el.dataset.contact;
      const value = SITE[key];
      if (!value) return;
      if (el.tagName === "A") {
        if (key === "email") el.href = "mailto:" + value;
        else if (key === "phone") el.href = "tel:" + value.replace(/[^\d+]/g, "");
        else el.href = value;
      }
      if (el.hasAttribute("data-contact-text")) {
        el.textContent = /^https?:\/\//.test(value) ? value.replace(/^https?:\/\/(www\.)?/, "") : value;
      }
    });
  }

  /* ---------- Photo fallback (initials shown when the image is missing) ---------- */
  function initPhoto() {
    document.querySelectorAll("[data-photo]").forEach((wrap) => {
      const img = wrap.querySelector("img");
      if (!img) return;
      const fail = () => wrap.classList.add("is-missing");
      img.addEventListener("error", fail);
      if (img.complete && img.naturalWidth === 0) fail();
    });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion.matches) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    items.forEach((el, i) => {
      // tiny stagger for siblings revealed together
      el.style.transitionDelay = (i % 3) * 70 + "ms";
      io.observe(el);
    });
    // Safety net: never leave content hidden.
    setTimeout(() => items.forEach((el) => el.classList.add("is-visible")), 6000);
  }

  /* ---------- Count-up for the numbers section ---------- */
  function initCounters() {
    const nums = document.querySelectorAll("[data-count]");
    if (!nums.length || reduceMotion.matches || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          const el = entry.target;
          const target = Number(el.dataset.count);
          const suffix = el.dataset.suffix || "";
          const duration = 1100;
          const start = performance.now();
          const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased) + (p === 1 ? suffix : "");
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.6 }
    );
    nums.forEach((el) => io.observe(el));
  }

  /* ---------- Hero canvas ---------- */
  function initHero() {
    const hero = document.querySelector(".hero");
    const canvas = hero && hero.querySelector(".hero__canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const GLYPHS = ["X", "O", "S", "@", "8", "+", ".", "+", "X", "·", "8", "O", ".", "S", "#", "$"];
    const GOLD = "230,185,77";
    const HOT = "255,226,140";
    const touchLike = window.matchMedia("(hover: none), (pointer: coarse)");

    let w = 0, h = 0, dpr = 1, cell = 18, cols = 0, rows = 0;
    let heat, glyph, phase;
    let baseLayer = null;
    let rafId = 0, lastT = 0;
    let inView = true;
    const pointer = { x: -9999, y: -9999, px: null, py: null, active: false, lastReal: 0 };

    const rand = (seed) => {
      // deterministic hash -> [0,1)
      const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const fontFor = () => `${Math.round(cell * 0.72)}px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace`;

    function buildBase() {
      baseLayer = document.createElement("canvas");
      baseLayer.width = canvas.width;
      baseLayer.height = canvas.height;
      const b = baseLayer.getContext("2d");
      b.scale(dpr, dpr);
      b.font = fontFor();
      b.textAlign = "center";
      b.textBaseline = "middle";
      b.fillStyle = `rgba(${GOLD},0.085)`;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          b.fillText(GLYPHS[glyph[r * cols + c]], c * cell + cell / 2, r * cell + cell / 2);
        }
      }
    }

    function resize() {
      w = hero.clientWidth;
      h = hero.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cell = w < 600 ? 15 : 18;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      heat = new Float32Array(cols * rows);
      glyph = new Uint8Array(cols * rows);
      phase = new Float32Array(cols * rows);
      for (let i = 0; i < glyph.length; i++) {
        glyph[i] = Math.floor(rand(i + 1) * GLYPHS.length);
        phase[i] = rand(i + 9999) * Math.PI * 2;
      }
      buildBase();
      if (reduceMotion.matches) drawStatic();
    }

    /** Add heat in a soft round blob around (x, y) in px. */
    function deposit(x, y, strength, radiusCells) {
      const cx = x / cell, cy = y / cell;
      const r = radiusCells;
      const c0 = Math.max(0, Math.floor(cx - r)), c1 = Math.min(cols - 1, Math.ceil(cx + r));
      const r0 = Math.max(0, Math.floor(cy - r)), r1 = Math.min(rows - 1, Math.ceil(cy + r));
      for (let rr = r0; rr <= r1; rr++) {
        for (let cc = c0; cc <= c1; cc++) {
          const dx = cc + 0.5 - cx, dy = rr + 0.5 - cy;
          const d2 = (dx * dx + dy * dy) / (r * r);
          if (d2 > 1) continue;
          const f = (1 - d2) * (1 - d2);
          const i = rr * cols + cc;
          heat[i] = Math.min(1, heat[i] + strength * f);
        }
      }
    }

    function render(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(baseLayer, 0, 0, w, h);

      if (pointer.active) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 220);
        g.addColorStop(0, `rgba(${GOLD},0.10)`);
        g.addColorStop(1, `rgba(${GOLD},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(pointer.x - 220, pointer.y - 220, 440, 440);
      }

      ctx.font = fontFor();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const ts = t / 1000;
      // Soft diagonal streak that drifts across the grid; glyphs inside it glow and change.
      const L = w * 0.8 + h * 0.6;
      const streakPos = reduceMotion.matches ? 0.55 * L : (((ts * 0.04 + 0.2) % 1.5) - 0.25) * L; // +0.2: start already near the left edge, no idle wait
      const streakW = L * 0.1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          let x = c * cell + cell / 2;
          let y = r * cell + cell / 2;
          const hv = heat[i];
          const du = (x * 0.8 + y * 0.6 - streakPos) / streakW;
          let sv = 0;
          if (du > -2.5 && du < 2.5) {
            sv = Math.exp(-du * du) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(ts * 2.4 + phase[i] * 2))) * 0.6;
          }
          const v = hv > sv ? hv : sv;
          if (v < 0.025) continue;

          // gentle swirl around the pointer + per-glyph wobble
          if (pointer.active) {
            const dx = x - pointer.x, dy = y - pointer.y;
            const d = Math.hypot(dx, dy);
            if (d > 1 && d < 170) {
              const k = (1 - d / 170) * 7 * hv;
              x += (-dy / d) * k;
              y += (dx / d) * k;
            }
          }
          const a = ts * 1.7 + phase[i];
          x += Math.cos(a) * v * 2.2;
          y += Math.sin(a) * v * 2.2;

          let gi = glyph[i];
          if (v > 0.45) gi = (gi + Math.floor(ts * 5 + phase[i] * 3)) % GLYPHS.length;
          const alpha = Math.min(1, 0.085 + v * 0.95);
          ctx.fillStyle = `rgba(${v > 0.7 ? HOT : GOLD},${alpha.toFixed(3)})`;
          ctx.fillText(GLYPHS[gi], x, y);
        }
      }
    }

    function drawStatic() {
      // Reduced motion: faint pattern + a few fixed soft clusters, no animation.
      heat.fill(0);
      deposit(w * 0.72, h * 0.35, 0.55, 8);
      deposit(w * 0.55, h * 0.78, 0.4, 6);
      deposit(w * 0.9, h * 0.8, 0.35, 5);
      pointer.active = false;
      render(0);
    }

    function frame(now) {
      rafId = 0;
      if (!inView || document.hidden) return;
      const dt = Math.min(0.05, (now - (lastT || now)) / 1000);
      lastT = now;

      // Touch / no cursor: a soft glow drifts on its own (unless a finger is on the hero).
      if (touchLike.matches && now - pointer.lastReal > 3000) {
        const s = now / 1000;
        pointer.x = w * (0.5 + 0.34 * Math.sin(s * 0.31) + 0.1 * Math.sin(s * 0.83));
        pointer.y = h * (0.5 + 0.3 * Math.sin(s * 0.23 + 1.3));
        pointer.active = true;
        deposit(pointer.x, pointer.y, 0.22, 6);
      }

      const decay = Math.pow(0.955, dt * 60);
      for (let i = 0; i < heat.length; i++) heat[i] *= decay;

      render(now);
      schedule();
    }

    function schedule() {
      if (!rafId && inView && !document.hidden && !reduceMotion.matches) rafId = requestAnimationFrame(frame);
    }

    function onMove(e) {
      if (reduceMotion.matches) return;
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      pointer.lastReal = performance.now();
      pointer.active = true;
      // Fill the gap between events so the trail is continuous.
      if (pointer.px !== null) {
        const dist = Math.hypot(x - pointer.px, y - pointer.py);
        const steps = Math.max(1, Math.ceil(dist / (cell * 0.6)));
        for (let s = 1; s <= steps; s++) {
          deposit(pointer.px + ((x - pointer.px) * s) / steps, pointer.py + ((y - pointer.py) * s) / steps, 0.32, 5.5);
        }
      } else {
        deposit(x, y, 0.4, 5.5);
      }
      pointer.x = x; pointer.y = y; pointer.px = x; pointer.py = y;
      lastT = 0;
      schedule();
    }
    function onLeave() {
      pointer.active = false;
      pointer.px = pointer.py = null;
    }

    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    hero.addEventListener("pointercancel", onLeave);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        if (inView) { lastT = 0; schedule(); }
      }).observe(hero);
    }
    document.addEventListener("visibilitychange", () => { lastT = 0; schedule(); });

    let resizeTimer = 0;
    let lastW = 0;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        // ignore height-only changes (mobile URL bar) to avoid flicker
        if (Math.abs(hero.clientWidth - lastW) < 2 && !reduceMotion.matches) {
          if (hero.clientHeight === h) return;
        }
        lastW = hero.clientWidth;
        resize();
        schedule();
      }, 120);
    });
    reduceMotion.addEventListener("change", () => { resize(); if (reduceMotion.matches) drawStatic(); else schedule(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { buildBase(); if (reduceMotion.matches) drawStatic(); });
    }

    lastW = hero.clientWidth;
    resize();
    if (reduceMotion.matches) drawStatic();
    else schedule();
  }

  // Cursor trail below the hero: glyphs from the hero grid spawn at the pointer and shrink away.
  function initCursorTrail() {
    const hero = document.querySelector(".hero");
    if (!hero || reduceMotion.matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const GLYPHS = ["X", "O", "S", "@", "8", "+", "0", "X", "O", "S", "#", "$"];
    const canvas = document.createElement("canvas");
    canvas.className = "cursor-trail";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const LIFE = 900;      // ms
    const MAX_SIZE = 22;   // px at spawn
    const STEP = 20;       // px of pointer travel per glyph
    const MAX_PARTS = 60;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--mono") || "monospace";
    let w = 0, h = 0;
    let heroVisible = true;
    let parts = [];
    let last = null;
    let raf = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
    }

    function frame(now) {
      ctx.clearRect(0, 0, w, h);
      parts = parts.filter((p) => now - p.t < LIFE);
      for (const p of parts) {
        const k = 1 - (now - p.t) / LIFE; // 1 -> 0
        const size = MAX_SIZE * k * p.s;
        if (size < 1.5) continue;
        ctx.font = "600 " + size.toFixed(1) + "px " + family;
        ctx.fillStyle = "rgba(230,185,77," + (0.85 * k).toFixed(3) + ")";
        ctx.fillText(p.g, p.x, p.y + (1 - k) * 10); // drifts down slightly while shrinking
      }
      raf = parts.length ? requestAnimationFrame(frame) : 0;
    }

    function spawn(x, y) {
      parts.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        g: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        s: 0.7 + Math.random() * 0.5,
        t: performance.now()
      });
      if (parts.length > MAX_PARTS) parts.shift();
      if (!raf) raf = requestAnimationFrame(frame);
    }

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || heroVisible) { last = null; return; }
      if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < STEP) return;
      last = { x: e.clientX, y: e.clientY };
      spawn(e.clientX, e.clientY);
    }, { passive: true });

    // Inside the hero the canvas grid handles the cursor; below it the trail takes over.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        heroVisible = entries[0].intersectionRatio > 0.5;
      }, { threshold: [0, 0.5, 1] }).observe(hero);
    }
    window.addEventListener("resize", resize);
    resize();
  }

  bindContacts();
  initPhoto();
  initReveal();
  initCounters();
  initHero();
  initCursorTrail();
})();
