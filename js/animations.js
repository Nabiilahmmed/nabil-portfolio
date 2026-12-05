/* ==========================================================================
   Animations: Lenis smooth scroll, hero network canvas, hero entrance,
   terminal typing, marquee. Everything respects prefers-reduced-motion.
   ========================================================================== */

const Animations = (() => {
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReduced = () => reduceQuery.matches;
  const root = document.documentElement;
  let lenis = null;

  /* ---------- Lenis, synced with ScrollTrigger ---------- */
  function initSmoothScroll() {
    if (prefersReduced() || typeof Lenis === "undefined") return null;
    lenis = new Lenis({ duration: 1.15 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    return lenis;
  }

  /* ---------- In-page anchors: smooth scroll, skip "#" and data-todo placeholders ---------- */
  function initAnchors() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.hasAttribute("data-todo")) return;
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      scrollTo(target);
      history.replaceState(null, "", id);
    });
  }

  /* ---------- Network nodes background ---------- */
  function initNetwork(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const LINK = 150;
    let w = 0, h = 0, nodes = [], raf = 0, inView = true;
    const still = prefersReduced();

    const targetCount = () => (w < 768 ? 26 : Math.min(60, Math.round((w * h) / 24000)));

    function seed(count) {
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.2 + 1,
      }));
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = targetCount();
      if (nodes.length !== count) seed(count);
      else nodes.forEach((n) => { n.x = Math.min(n.x, w); n.y = Math.min(n.y, h); });
      if (still || !raf) draw();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const alpha = (1 - Math.sqrt(d2) / LINK) * 0.32;
            ctx.strokeStyle = `rgba(30, 107, 255, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle = "rgba(56, 189, 248, 0.75)";
      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function step() {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
      draw();
      raf = requestAnimationFrame(step);
    }

    const start = () => { if (!raf && !still && inView && !document.hidden) raf = requestAnimationFrame(step); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    new ResizeObserver(resize).observe(canvas);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? start() : stop(); }).observe(canvas);

    resize();
    start();
  }

  /* ---------- Terminal typing (runs once) ---------- */
  function typeTerminal(term) {
    const body = term.querySelector(".term__body");
    const cursor = body.querySelector(".term__cursor");
    const lines = [...body.querySelectorAll("[data-term-line]")];
    const out = body.querySelector("[data-term-out]");
    const status = body.querySelector("[data-term-status]");

    const finish = (line) => {
      const typed = line.querySelector(".term__typed");
      const rest = line.querySelector(".term__rest");
      typed.textContent += rest.textContent;
      rest.textContent = "";
    };

    if (prefersReduced()) {
      lines.forEach((l) => { finish(l); l.classList.remove("is-pending"); });
      out.classList.remove("is-pending");
      status.classList.remove("is-pending");
      out.append(cursor);
      return;
    }

    const tl = gsap.timeline();
    lines.forEach((line, i) => {
      const typed = line.querySelector(".term__typed");
      const rest = line.querySelector(".term__rest");
      const text = rest.textContent;
      const state = { n: 0 };

      tl.call(() => {
        line.classList.remove("is-pending");
        typed.after(cursor);
        cursor.classList.add("is-typing");
      }, null, i === 0 ? 0.2 : "+=0.32");

      tl.to(state, {
        n: text.length,
        duration: text.length * 0.042,
        ease: "none",
        onUpdate() {
          const n = Math.round(state.n);
          typed.textContent = text.slice(0, n);
          rest.textContent = text.slice(n);
        },
        onComplete() { cursor.classList.remove("is-typing"); },
      });
    });

    tl.call(() => { out.classList.remove("is-pending"); out.append(cursor); }, null, "+=0.4");
    tl.from(out, { autoAlpha: 0, x: -6, duration: 0.3, ease: "power2.out" }, "<");
    tl.call(() => status.classList.remove("is-pending"), null, "+=0.45");
    tl.from(status, { autoAlpha: 0, scale: 0.85, transformOrigin: "left center", duration: 0.5, ease: "back.out(2)" }, "<");
  }

  /* ---------- Marquee ---------- */
  function initMarquee(track) {
    if (!track || prefersReduced()) return;
    // 4 identical groups: moving one group width (-25%) loops seamlessly
    gsap.to(track, { xPercent: -25, duration: 26, ease: "none", repeat: -1 });
  }

  /* ---------- Hero entrance ---------- */
  function heroIntro(hero) {
    const term = hero.querySelector(".terminal");
    const startTyping = () =>
      ScrollTrigger.create({ trigger: term, start: "top 90%", once: true, onEnter: () => typeTerminal(term) });

    if (prefersReduced()) {
      root.classList.add("is-ready");
      startTyping();
      return;
    }

    const q = gsap.utils.selector(hero);
    // Short preloader: on a slow connection the webfont may not be in yet. Then animate whole
    // lines instead of splitting chars measured with the fallback font.
    const fontsIn = document.fonts.status === "loaded";
    const split = fontsIn ? SplitText.create(q(".hero__name-line"), { type: "chars", aria: "none" }) : null;
    const nameParts = split ? split.chars : q(".hero__name-line");

    const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.9 } });

    tl.from(q('[data-anim="badge"]'), { autoAlpha: 0, y: 14, duration: 0.7 })
      .from(q('[data-anim="specialties"]'), { autoAlpha: 0, y: 14, duration: 0.7 }, "-=0.5")
      .from(nameParts, {
        autoAlpha: 0,
        yPercent: 85,
        rotateX: -70,
        transformPerspective: 600,
        transformOrigin: "50% 100%",
        duration: 1.05,
        ease: "power4.out",
        stagger: fontsIn ? 0.045 : 0.12,
      }, "-=0.45")
      .from(q('[data-anim="intro"]'), { autoAlpha: 0, y: 22 }, "-=0.7")
      .from(q('[data-anim="tagline"]'), { autoAlpha: 0, y: 16 }, "-=0.7")
      .from(q('[data-anim="actions"] .btn'), { autoAlpha: 0, y: 18, stagger: 0.08 }, "-=0.65")
      .from(q('[data-anim="terminal"]'), { autoAlpha: 0, x: 70, duration: 1.2, ease: "expo.out" }, "-=0.9")
      .from(q('[data-anim="orbit"]'), { autoAlpha: 0, scale: 0.85, duration: 1.4 }, "<")
      .from(q('[data-anim="topo"]'), { autoAlpha: 0, y: 24, scale: 0.92, duration: 0.9 }, "-=0.75")
      .from(q('[data-anim="chip"]'), { autoAlpha: 0, scale: 0.7, duration: 0.6, ease: "back.out(2)", stagger: 0.12 }, "-=0.5")
      .from(q('[data-anim="scroll"]'), { autoAlpha: 0, y: 10, duration: 0.6 }, "-=0.3")
      .add(() => split && split.revert()) // restore real text (kerning) once chars have landed
      .add(startTyping, "-=0.9");

    // Start states are applied (immediateRender), so the CSS guard can be lifted
    root.classList.add("is-ready");

    // Gentle float on the chips
    q('[data-anim="chip"]').forEach((chip, i) => {
      gsap.to(chip, { y: i ? 7 : -7, duration: 2.6 + i * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1 });
    });
  }

  /* ---------- Hero: topology diagram. Packets travel the links, nodes pulse, card floats (desktop).
     Loops pause while the hero is off screen or the tab is hidden; static on reduced motion. ---------- */
  function initTopology(card, hero) {
    if (!card || !hero) return;
    gsap.matchMedia().add(
      { motion: "(min-width: 561px) and (prefers-reduced-motion: no-preference)", // hidden below 561px (CSS)
        desktop: "(min-width: 901px) and (prefers-reduced-motion: no-preference)" },
      (ctx) => {
        if (!ctx.conditions.motion) return;
        const loops = [];
        const links = [...card.querySelectorAll("[data-topo-link]")];
        const packets = [...card.querySelectorAll("[data-topo-packet]")];

        links.forEach((path, i) => {
          const dot = packets[i];
          const len = path.getTotalLength();
          const up = path.dataset.dir === "-1";
          const p = { t: 0 };
          loops.push(gsap.to(p, {
            t: 1,
            duration: 2.4,
            ease: "sine.inOut",
            repeat: -1,
            repeatDelay: 1.4,
            delay: 0.4 + i * 0.75,
            onUpdate: () => {
              const pt = path.getPointAtLength((up ? 1 - p.t : p.t) * len);
              dot.setAttribute("cx", pt.x.toFixed(2));
              dot.setAttribute("cy", pt.y.toFixed(2));
              dot.style.opacity = Math.sin(Math.PI * p.t).toFixed(3); // fade in/out at the ends
            },
          }));
        });

        loops.push(gsap.fromTo(card.querySelectorAll("[data-topo-halo]"),
          { opacity: 0.5, scale: 1 },
          { opacity: 0, scale: 1.4, duration: 2.2, ease: "sine.out", transformOrigin: "50% 50%",
            stagger: { each: 0.7, repeat: -1, repeatDelay: 1.3 } }));

        if (ctx.conditions.desktop) {
          loops.push(gsap.to(card, { y: -8, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 }));
        }

        let inView = true;
        const sync = () => loops.forEach((t) => (inView && !document.hidden ? t.resume() : t.pause()));
        const st = ScrollTrigger.create({
          trigger: hero, start: "top bottom", end: "bottom top",
          onToggle: (self) => { inView = self.isActive; sync(); },
        });
        inView = st.isActive;
        sync();
        document.addEventListener("visibilitychange", sync);
        return () => {
          document.removeEventListener("visibilitychange", sync);
          packets.forEach((d) => (d.style.opacity = ""));
        };
      }
    );
  }

  /* ---------- 01 What I Do: active word driven by scroll (desktop) / timer (mobile) ---------- */
  function initWhatIDo(section) {
    if (!section) return;
    const words = [...section.querySelectorAll(".what__word")];
    const fill = section.querySelector(".what__rail-fill");
    let active = 0;
    const setActive = (i) => {
      active = i;
      words.forEach((w, j) => w.classList.toggle("is-active", j === i));
    };

    gsap.matchMedia().add(
      { desktop: "(min-width: 768px)", mobile: "(max-width: 767.98px)", reduce: "(prefers-reduced-motion: reduce)" },
      (ctx) => {
        const { desktop, reduce } = ctx.conditions;

        if (desktop) {
          // Section is 250vh with a sticky inner; progress through it picks the word
          gsap.fromTo(fill, { scaleY: 0 }, {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: reduce ? true : 0.6 },
          });
          ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
              const i = Math.min(words.length - 1, Math.floor(self.progress * words.length));
              if (i !== active) setActive(i);
            },
          });
          return;
        }

        // Mobile: auto-rotate the active word while the section is on screen
        if (reduce) {
          words.forEach((w) => w.classList.add("is-active"));
          gsap.set(fill, { scaleY: 1 });
          return () => setActive(active);
        }
        setActive(0);
        gsap.set(fill, { scaleY: 0 });
        const step = () => {
          const i = (active + 1) % words.length;
          setActive(i);
          gsap.to(fill, { scaleY: i / (words.length - 1), duration: 0.7, ease: "power3.inOut" });
        };
        let timer = 0;
        const st = ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            clearInterval(timer);
            if (self.isActive) timer = setInterval(step, 2200);
          },
        });
        return () => { clearInterval(timer); st.kill(); };
      }
    );
  }

  /* ---------- Scroll reveals: split headings, fade-up blocks, staggered cards ---------- */
  function initScrollReveals() {
    if (prefersReduced()) return;
    const outsideHero = (el) => !el.closest(".hero");

    // Headings: words rise from below (split once the webfonts are in, so word boxes are final)
    const splitHeadings = () => gsap.utils.toArray("[data-split-words]").filter(outsideHero).forEach((el) => {
      const split = SplitText.create(el, { type: "words" });
      const extra = el.classList.contains("what__lead") ? el.closest(".what__title").querySelectorAll(".what__word") : [];
      gsap.from([...split.words, ...extra], {
        opacity: 0,
        yPercent: 110,
        duration: 1.1,
        ease: "power4.out",
        stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });
    if (document.fonts.status === "loaded") splitHeadings();
    else document.fonts.ready.then(() => { splitHeadings(); ScrollTrigger.refresh(); });

    // Labels, paragraphs, sublines
    gsap.utils.toArray("[data-reveal]").filter(outsideHero).forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 26,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Cards: hidden + lowered up front, raised in a stagger as each batch enters
    gsap.set("[data-card]", { opacity: 0, y: 56 });
    ScrollTrigger.batch("[data-card]", {
      start: "top 88%",
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.12, overwrite: "auto" }),
    });
  }

  /* ---------- Cards: pointer spotlight + subtle tilt (fine pointers, desktop only) ---------- */
  function initCards() {
    const cards = gsap.utils.toArray("[data-card]");
    if (!cards.length || !window.matchMedia("(hover: hover)").matches) return;

    cards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });

    gsap.matchMedia().add(
      "(min-width: 1001px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const cleanups = cards.map((card) => {
          gsap.set(card, { transformPerspective: 900 });
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });
          const move = (e) => {
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            ry(px * 8);
            rx(-py * 8);
          };
          const leave = () => { rx(0); ry(0); };
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerleave", leave);
          return () => {
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerleave", leave);
            gsap.set(card, { rotationX: 0, rotationY: 0 });
          };
        });
        return () => cleanups.forEach((fn) => fn());
      }
    );
  }

  /* ---------- 02 About: portrait fades up, then a gentle parallax (desktop, motion allowed) ---------- */
  function initAboutPortrait(fig) {
    if (!fig) return;
    const img = fig.querySelector("[data-about-photo]");
    gsap.matchMedia().add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from(fig, {
        opacity: 0,
        y: 40,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: fig, start: "top 85%", once: true },
      });
      // Image is scaled up a little so it can drift inside the frame without showing edges
      gsap.fromTo(
        img,
        { scale: 1.1, yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });
  }

  /* ---------- 03 Selected Technical Work: counter, card reveal, filtering ---------- */
  function initWork(section) {
    if (!section) return;
    const reduce = prefersReduced();
    const cards = gsap.utils.toArray("[data-project]", section);
    const buttons = gsap.utils.toArray("[data-filter]", section);
    const status = section.querySelector("[data-filter-status]");

    // Counter: numbers count up once when in view
    if (!reduce) {
      section.querySelectorAll("[data-count]").forEach((el) => {
        const state = { v: 0 };
        el.textContent = "0";
        gsap.to(state, {
          v: +el.dataset.count,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => (el.textContent = Math.round(state.v)),
        });
      });
    }

    // Cards rise in batches as they scroll into view; once revealed, GSAP's inline styles are dropped
    const RESET = "opacity,visibility,transform,translate,rotate,scale";
    let revealed = reduce;
    let batchTriggers = [];
    if (!reduce) {
      gsap.set(cards, { opacity: 0, y: 48 });
      batchTriggers = ScrollTrigger.batch(cards, {
        start: "top 90%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: "auto",
            onComplete: () => gsap.set(batch, { clearProps: RESET }),
          }),
      });
    }
    // Before the first filter every card must be in its resting state (never-revealed ones included)
    const revealAll = () => {
      if (revealed) return;
      revealed = true;
      batchTriggers.forEach((t) => t.kill());
      batchTriggers = [];
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: RESET });
    };

    // Sliding highlight behind the active tab
    const filtersBar = section.querySelector(".work__filters");
    const glider = section.querySelector("[data-filter-glider]");
    const moveGlider = (btn, instant) => {
      if (!glider || !btn) return;
      gsap.to(glider, {
        x: btn.offsetLeft, y: btn.offsetTop, width: btn.offsetWidth, height: btn.offsetHeight,
        duration: instant || reduce ? 0 : 0.45, ease: "power3.out", overwrite: true,
      });
    };
    const activeBtn = () => buttons.find((b) => b.getAttribute("aria-pressed") === "true");
    if (glider && filtersBar) {
      const place = () => moveGlider(activeBtn(), true);
      place();
      filtersBar.classList.add("has-glider");
      document.fonts && document.fonts.ready.then(place); // tab widths change when the fonts arrive
      new ResizeObserver(place).observe(filtersBar);
    }
    // On a scrolling tab row (mobile), bring the active tab to the middle
    const centerTab = (btn) => {
      if (!filtersBar || filtersBar.scrollWidth <= filtersBar.clientWidth) return;
      filtersBar.scrollTo({
        left: btn.offsetLeft - (filtersBar.clientWidth - btn.offsetWidth) / 2,
        behavior: reduce ? "auto" : "smooth",
      });
    };

    // Filtering only toggles .is-hidden on the existing cards (no re-render, no layout animation):
    // visible cards fade out (0.2s), the matching ones fade up (0.35s, opacity/transform only).
    const grid = section.querySelector(".work__grid");
    const matches = (card, filter) => filter === "all" || card.dataset.category === filter;
    let current = "all";
    let tl = null;

    const finish = () => {
      gsap.set(cards, { clearProps: RESET });
      grid.style.minHeight = "";
      ScrollTrigger.refresh();
    };

    buttons.forEach((btn) =>
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        if (filter === current) return;
        current = filter;
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        moveGlider(btn);
        centerTab(btn);
        revealAll();

        const shown = cards.filter((c) => matches(c, filter));
        if (status) status.textContent = `${shown.length} / ${cards.length}`;
        const apply = () => cards.forEach((c) => c.classList.toggle("is-hidden", !matches(c, filter)));

        // Interrupt a running switch cleanly: stop it, keep whatever is on screen as the start state
        if (tl) { tl.kill(); tl = null; }
        gsap.killTweensOf(cards);

        if (reduce) {
          apply();
          finish();
          return;
        }

        // Keep the grid height while cards swap so the page below doesn't jump
        if (!grid.style.minHeight) grid.style.minHeight = `${grid.offsetHeight}px`;
        const visible = cards.filter((c) => !c.classList.contains("is-hidden"));
        tl = gsap.timeline({ onComplete: () => { tl = null; finish(); } });
        tl.to(visible, { opacity: 0, scale: 0.96, duration: 0.2, ease: "power1.in" })
          .add(() => {
            apply();
            gsap.set(shown, { opacity: 0, y: 18, scale: 1 });
          })
          .to(shown, {
            opacity: 1, y: 0, duration: 0.35, ease: "power2.out",
            stagger: Math.min(0.04, 0.3 / shown.length),
          });
      })
    );
  }

  /* ---------- 04 Experience: line fills with scroll, nodes light up, cards slide in ---------- */
  function initTimeline(tl) {
    if (!tl) return;
    const fill = tl.querySelector("[data-tl-fill]");
    const line = tl.querySelector(".tl__line");
    const items = gsap.utils.toArray("[data-tl-item]", tl);
    const nodes = items.map((it) => it.querySelector("[data-tl-node]"));

    if (prefersReduced()) {
      gsap.set(fill, { scaleY: 1 });
      nodes.forEach((n) => n.classList.add("is-lit"));
      return;
    }

    // The fill's tip tracks the 60% mark of the viewport...
    gsap.fromTo(fill, { scaleY: 0 }, {
      scaleY: 1,
      ease: "none",
      scrollTrigger: { trigger: line, start: "top 60%", end: "bottom 60%", scrub: true },
    });
    // ...so each node lights exactly when the tip reaches its centre
    nodes.forEach((node) =>
      ScrollTrigger.create({
        trigger: node,
        start: "center 60%",
        onEnter: () => node.classList.add("is-lit"),
        onLeaveBack: () => node.classList.remove("is-lit"),
      })
    );

    // Entries slide in from their own side (desktop) / from the right of the line (mobile)
    gsap.matchMedia().add({ desktop: "(min-width: 901px)", mobile: "(max-width: 900px)" }, (ctx) => {
      const { desktop } = ctx.conditions;
      items.forEach((item) => {
        const fromLeft = desktop && item.dataset.side === "left";
        const card = item.querySelector("[data-tl-card]");
        const side = item.querySelectorAll(".tl__kicker, .tl__info");
        const t = gsap.timeline({ scrollTrigger: { trigger: item, start: "top 82%", once: true } });
        t.from(card, { opacity: 0, x: fromLeft ? -90 : 70, duration: 1.1, ease: "power4.out" })
          .from(side, { opacity: 0, x: desktop ? (fromLeft ? 50 : -50) : 40, duration: 0.9, ease: "power3.out", stagger: 0.12 }, "-=0.85")
          .from(item.querySelector("[data-tl-node]"), { scale: 0.4, opacity: 0, duration: 0.7, ease: "back.out(2.2)", clearProps: "transform" }, "<");
      });
    });
  }

  /* ---------- 05 Technical Stack: orbit, tag marquees, card stagger ---------- */
  function initStack(section) {
    if (!section) return;
    const cards = gsap.utils.toArray("[data-tool]", section);
    if (prefersReduced()) return;

    // Only run the looping motion while the section is on screen
    const loops = [];
    ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => loops.forEach((t) => (self.isActive ? t.play() : t.pause())),
    });

    // Orbit: the ring spins, each tile counter-spins to stay upright. Eases to a stop on hover.
    const orbit = section.querySelector("[data-orbit]");
    if (orbit) {
      const spin = orbit.querySelector("[data-orbit-spin]");
      const tiles = orbit.querySelectorAll("[data-orbit-tile]");
      const tl = gsap.timeline({ repeat: -1, paused: true });
      tl.to(spin, { rotation: 360, duration: 40, ease: "none" }, 0)
        .to(tiles, { rotation: -360, duration: 40, ease: "none" }, 0);
      loops.push(tl);
      orbit.addEventListener("mouseenter", () => gsap.to(tl, { timeScale: 0, duration: 0.6, ease: "power2.out" }));
      orbit.addEventListener("mouseleave", () => gsap.to(tl, { timeScale: 1, duration: 0.8, ease: "power2.in" }));
    }

    // Tag rows: 4 identical groups, so one group (-25%) loops seamlessly
    section.querySelectorAll(".tags-row").forEach((row) => {
      const track = row.querySelector(".tags-row__track");
      const left = row.dataset.dir === "left";
      loops.push(gsap.fromTo(track, { xPercent: left ? 0 : -25 }, { xPercent: left ? -25 : 0, duration: 46, ease: "none", repeat: -1, paused: true }));
    });

    // Cards stagger in
    gsap.set(cards, { opacity: 0, y: 40 });
    ScrollTrigger.batch(cards, {
      start: "top 90%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", stagger: 0.08, overwrite: "auto" }),
    });
  }

  /* ---------- Magnetic buttons (fine pointers only) ---------- */
  function initMagnetic() {
    gsap.matchMedia().add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const cleanups = gsap.utils.toArray("[data-magnetic]").map((el) => {
        const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
        const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
        const move = (e) => {
          const r = el.getBoundingClientRect();
          x((e.clientX - (r.left + r.width / 2)) * 0.3);
          y((e.clientY - (r.top + r.height / 2)) * 0.4);
        };
        const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" });
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
          gsap.set(el, { x: 0, y: 0 });
        };
      });
      return () => cleanups.forEach((fn) => fn());
    });
  }

  /* ---------- Contact info cards stagger in ---------- */
  function initContact(section) {
    if (!section || prefersReduced()) return;
    const cards = gsap.utils.toArray("[data-info]", section);
    gsap.set(cards, { opacity: 0, y: 36 });
    ScrollTrigger.batch(cards, {
      start: "top 92%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", stagger: 0.08, overwrite: "auto" }),
    });
  }

  /* Smooth scroll to a target (number or element) through Lenis when present */
  /* Navbar offset: same value as html { scroll-padding-top } in base.css */
  const navOffset = () => parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;

  function scrollTo(target) {
    const offset = typeof target === "number" ? 0 : -navOffset();
    if (lenis) return lenis.scrollTo(target, { duration: 1.2, offset });
    const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: prefersReduced() ? "auto" : "smooth" });
  }

  /* ---------- Public ---------- */
  /* ---------- Preloader: short terminal boot (<= ~1s from navigation), skipped on reduced motion.
     It leaves as soon as the fonts are ready: the boot text then finishes at 3x speed. ---------- */
  async function runPreloader(fontsReady) {
    const el = document.querySelector("[data-preloader]");
    if (!el) return;
    if (prefersReduced()) { el.remove(); await fontsReady; return; }

    if (lenis) lenis.stop();
    const linesEl = el.querySelector("[data-pre-lines]");
    const bar = el.querySelector("[data-pre-bar]");
    const pct = el.querySelector("[data-pre-pct]");
    const lines = SITE.preloader.map((text) => {
      const p = document.createElement("p");
      p.className = "preloader__line";
      linesEl.append(p);
      return { p, text };
    });

    const tl = gsap.timeline();
    const per = 0.14;
    lines.forEach(({ p, text }, i) => {
      const st = { n: 0 };
      tl.to(st, {
        n: text.length,
        duration: per,
        ease: "none",
        onUpdate: () => (p.textContent = text.slice(0, Math.round(st.n))),
      }, i * (per + 0.02));
    });
    const prog = { v: 0 };
    tl.to(prog, {
      v: 100,
      duration: tl.duration(),
      ease: "power1.inOut",
      onUpdate: () => {
        bar.style.transform = `scaleX(${prog.v / 100})`;
        pct.textContent = `${Math.round(prog.v)}%`;
      },
    }, 0);
    lines[lines.length - 1].p.classList.add("is-ok");

    await fontsReady;
    if (tl.progress() < 1) { tl.timeScale(3); await tl; }
    // Fade out without waiting: the hero intro starts underneath at the same time
    gsap.to(el, {
      autoAlpha: 0,
      duration: 0.25,
      ease: "power2.inOut",
      onComplete: () => {
        el.remove();
        root.classList.add("preloader-done");
        if (lenis) lenis.start();
      },
    });
  }

  /* ---------- Custom cursor (fine pointers only, not on reduced motion) ---------- */
  function initCursor() {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!mq.matches || prefersReduced()) return;
    const cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = '<span class="cursor__ring"></span><span class="cursor__dot"></span>';
    document.body.append(cursor);
    root.classList.add("has-cursor");

    const dot = cursor.querySelector(".cursor__dot");
    const ring = cursor.querySelector(".cursor__ring");
    const dotX = gsap.quickSetter(dot, "x", "px");
    const dotY = gsap.quickSetter(dot, "y", "px");
    const ringX = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3.out" });
    const interactive = "a, button, [data-card], [data-project], .tool, [data-orbit]";

    let shown = false;
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      dotX(e.clientX); dotY(e.clientY);
      ringX(e.clientX); ringY(e.clientY);
      if (!shown) { shown = true; gsap.to(cursor, { autoAlpha: 1, duration: 0.3 }); }
    }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      const hit = e.target.closest(interactive);
      gsap.to(ring, { scale: hit ? 1.8 : 1, duration: 0.35, ease: "power3.out" });
      gsap.to(dot, { scale: hit ? 0.5 : 1, duration: 0.35, ease: "power3.out" });
    });
    document.addEventListener("pointerdown", () => gsap.to(ring, { scale: "*=0.82", duration: 0.15 }));
    document.addEventListener("pointerup", () => gsap.to(ring, { scale: "/=0.82", duration: 0.25 }));
    document.documentElement.addEventListener("pointerleave", () => { shown = false; gsap.to(cursor, { autoAlpha: 0, duration: 0.3 }); });
  }

  /* ---------- Scroll progress bar ---------- */
  function initProgress() {
    const bar = document.querySelector("[data-progress]");
    if (!bar) return;
    gsap.fromTo(bar, { scaleX: 0 }, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { trigger: document.documentElement, start: 0, end: "max", scrub: prefersReduced() ? true : 0.3 },
    });
  }

  /* ---------- Navbar: scrolled state + active link per section ---------- */
  function initNav() {
    const nav = document.querySelector("[data-nav]");
    if (!nav) return;
    ScrollTrigger.create({
      start: 50,
      end: "max",
      onToggle: (self) => nav.classList.toggle("is-scrolled", self.isActive),
    });
    // Active link = the section crossing the middle of the viewport (none while in the hero).
    // Computed from positions on every update, so jumps (Home key, instant scroll) stay correct.
    const links = [...nav.querySelectorAll("[data-nav-link]")];
    const sections = [...new Set(links.map((l) => l.getAttribute("href")))]
      .map((id) => [id, document.querySelector(id)])
      .filter(([, el]) => el);
    let current;
    const update = () => {
      const mid = window.innerHeight / 2;
      let id = null;
      for (const [sid, el] of sections) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) id = sid;
      }
      if (id === current) return;
      current = id;
      links.forEach((l) => {
        const on = l.getAttribute("href") === id;
        l.classList.toggle("is-active", on);
        if (on) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
      });
    };
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: update });
    update();
  }

  /* ---------- Section labels: scramble the text when they enter view ---------- */
  function initLabelScramble() {
    if (prefersReduced()) return;
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#_<>";
    document.querySelectorAll(".section-label").forEach((label) => {
      const el = label.lastElementChild;
      const final = el.textContent;
      label.setAttribute("aria-label", label.textContent.replace(/\s+/g, " ").trim());
      const st = { p: 0 };
      gsap.to(st, {
        p: 1,
        duration: 0.9,
        ease: "power1.out",
        scrollTrigger: { trigger: label, start: "top 88%", once: true },
        onStart: () => (el.textContent = final.replace(/\S/g, () => glyphs[(Math.random() * glyphs.length) | 0])),
        onUpdate: () => {
          const n = Math.floor(st.p * final.length);
          let out = final.slice(0, n);
          for (let i = n; i < final.length; i++) out += final[i] === " " ? " " : glyphs[(Math.random() * glyphs.length) | 0];
          el.textContent = out;
        },
        onComplete: () => (el.textContent = final),
      });
    });
  }

  /* ---------- Public ---------- */
  async function init() {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    initSmoothScroll();
    initAnchors();
    initCursor();

    // Fonts or ~0.8s after navigation start, whichever comes first (keeps the preloader under ~1s)
    const cap = Math.max(150, 800 - performance.now());
    const fontsReady = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, cap))]);

    const hero = document.querySelector(".hero");
    if (hero) {
      initNetwork(hero.querySelector(".hero__net"));
      initMarquee(hero.querySelector(".marquee__track"));
    }

    // Boot sequence; fonts load meanwhile (SplitText needs final glyph widths)
    await runPreloader(fontsReady);
    if (hero) heroIntro(hero);
    else root.classList.add("is-ready");
    initTopology(document.querySelector("[data-topo]"), hero);

    initProgress();
    initNav();
    initWhatIDo(document.querySelector(".what"));
    initLabelScramble();
    initScrollReveals();
    initCards();
    initAboutPortrait(document.querySelector("[data-about-portrait]"));
    initWork(document.querySelector(".work"));
    initTimeline(document.querySelector("[data-tl]"));
    initStack(document.querySelector(".stack"));
    initContact(document.querySelector(".contact"));
    initMagnetic();
    ScrollTrigger.refresh();

    // Re-measure once late fonts / images settle so trigger positions stay exact
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    if (document.readyState === "complete") ScrollTrigger.refresh();
    else window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  }

  /* ---------- Mobile menu: pause smooth scroll, stagger the links in ---------- */
  /* Page scroll lock for overlays (mobile menu, photo viewer) */
  function lockScroll(on) {
    root.classList.toggle("scroll-locked", on);
    if (lenis) (on ? lenis.stop() : lenis.start());
  }

  function menu(el, open) {
    lockScroll(open);
    if (!open || prefersReduced() || !window.gsap) return;
    // opacity, not autoAlpha: the first link gets focus while the menu fades in
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
    gsap.fromTo(el.querySelectorAll("li, .nav__menu-cta"),
      { y: 32, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, delay: 0.05, ease: "power3.out" });
  }

  return { init, scrollTo, menu, lockScroll };
})();
