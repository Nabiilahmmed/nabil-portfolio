/* ==========================================================================
   Project photo viewer: native <dialog> (modal, Esc, inert page behind),
   arrows + keyboard, captions, before/after comparison slider,
   page scroll locked (Lenis) while open, focus returned to the card on close.
   ========================================================================== */

const Lightbox = (() => {
  const dialog = document.querySelector("[data-lightbox]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const L = SITE.work.gallery;
  const { picture, settleImages } = Render.photos;
  const esc = Render.esc;

  let project = null;
  let slides = [];
  let index = 0;
  let opener = null;

  const icon = (name) => `<i data-lucide="${name}" aria-hidden="true"></i>`;
  const createIcons = (root) => window.lucide && window.lucide.createIcons({ root });

  /* A before + after pair becomes one comparison slide; other photos one slide each */
  function buildSlides(p) {
    const before = p.images.find((i) => i.type === "before");
    const after = p.images.find((i) => i.type === "after");
    const out = [];
    if (before && after) out.push({ kind: "compare", before, after });
    p.images.filter((i) => i !== before && i !== after).forEach((img) => out.push({ kind: "photo", img }));
    return out;
  }

  function shell(p) {
    const cat = SITE.categories.find((c) => c.id === p.category);
    dialog.innerHTML = `
      <div class="lightbox__panel" data-lb-panel>
        <button class="lightbox__close" type="button" aria-label="${esc(L.close)}" data-lb-close>${icon("x")}</button>
        <div class="lightbox__stage">
          <div class="lightbox__slide" data-lb-slide></div>
          <div class="lightbox__nav" ${slides.length > 1 ? "" : "hidden"}>
            <button class="lightbox__arrow" type="button" aria-label="${esc(L.prev)}" data-lb-prev>${icon("arrow-left")}</button>
            <p class="lightbox__count mono" aria-live="polite" data-lb-count></p>
            <button class="lightbox__arrow" type="button" aria-label="${esc(L.next)}" data-lb-next>${icon("arrow-right")}</button>
          </div>
        </div>
        <div class="lightbox__info">
          <p class="lightbox__cat mono"><span>${esc(cat.num)}</span><span aria-hidden="true">—</span>${esc(cat.name)}</p>
          <h2 class="lightbox__title" id="lightbox-title">${esc(p.title)}</h2>
          <p class="lightbox__desc">${esc(p.description)}</p>
          <ul class="lightbox__tags" aria-label="Tags">${p.tags.map((t) => `<li class="tag mono">${esc(t)}</li>`).join("")}</ul>
        </div>
      </div>`;
    createIcons(dialog);
  }

  function slideHTML(s) {
    if (s.kind === "photo") {
      return `<figure class="lb-figure">
          <div class="lb-media img-skel">${picture(s.img)}</div>
          <figcaption class="lb-caption">${esc(s.img.caption)}</figcaption>
        </figure>`;
    }
    const { before, after } = s;
    return `<figure class="lb-figure">
        <div class="lb-compare img-skel" style="--pos: 50%; --ratio: ${after.width} / ${after.height}; --w: ${after.width}; --h: ${after.height}" data-compare>
          ${picture(after, { cls: "lb-compare__img lb-compare__img--after" })}
          ${picture(before, { cls: "lb-compare__img lb-compare__img--before" })}
          <span class="lb-compare__label lb-compare__label--before mono" aria-hidden="true">${esc(L.before)}</span>
          <span class="lb-compare__label lb-compare__label--after mono" aria-hidden="true">${esc(L.after)}</span>
          <input class="lb-compare__range" type="range" min="0" max="100" step="1" value="50"
                 aria-label="${esc(L.compare)}" aria-valuetext="50% ${esc(L.before)}" data-compare-range>
          <span class="lb-compare__handle" aria-hidden="true"><span class="lb-compare__knob">${icon("chevrons-left-right")}</span></span>
        </div>
        <figcaption class="lb-caption lb-caption--pair">
          <span><b class="mono">${esc(L.before)}</b> ${esc(before.caption)}</span>
          <span><b class="mono">${esc(L.after)}</b> ${esc(after.caption)}</span>
        </figcaption>
      </figure>`;
  }

  function show(i) {
    index = (i + slides.length) % slides.length;
    const host = dialog.querySelector("[data-lb-slide]");
    host.innerHTML = slideHTML(slides[index]);
    createIcons(host);
    const count = dialog.querySelector("[data-lb-count]");
    if (count) count.textContent = `${index + 1} / ${slides.length}`;
    settleImages(host);
    preloadAround(index);
    const compare = host.querySelector("[data-compare]");
    if (compare) initCompare(compare);
    if (window.gsap && !reduce.matches) gsap.fromTo(host.firstElementChild, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
  }

  /* Warm the cache for the previous and next slides (same file the slide will request: largest webp) */
  const warmed = new Set();
  function preloadAround(i) {
    if (slides.length < 2) return;
    [i - 1, i + 1].forEach((n) => {
      const s = slides[(n + slides.length) % slides.length];
      (s.kind === "compare" ? [s.before, s.after] : [s.img]).forEach((img) => {
        const url = img.src.replace(/\.jpe?g$/i, ".webp");
        if (warmed.has(url)) return;
        warmed.add(url);
        const pre = new Image();
        pre.decoding = "async";
        pre.src = url;
      });
    });
  }

  /* ---------- Before / after slider: pointer drag on the image, keyboard via the range ---------- */
  function initCompare(el) {
    const range = el.querySelector("[data-compare-range]");
    const set = (v) => {
      v = Math.max(0, Math.min(100, v));
      el.style.setProperty("--pos", `${v}%`);
      range.value = String(Math.round(v));
      range.setAttribute("aria-valuetext", `${Math.round(v)}% ${L.before}`);
    };
    const fromEvent = (e) => {
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    let dragging = false;
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
      fromEvent(e);
    });
    el.addEventListener("pointermove", (e) => { if (dragging) fromEvent(e); });
    const stop = () => { dragging = false; el.classList.remove("is-dragging"); };
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
    range.addEventListener("input", () => set(Number(range.value)));
  }

  /* ---------- Open / close ---------- */
  function open(id, trigger) {
    project = SITE.projects.find((p) => p.id === id);
    if (!project || !project.images.length) return;
    opener = trigger || null;
    slides = buildSlides(project);
    shell(project);
    show(0);
    dialog.showModal();
    if (typeof Animations !== "undefined" && window.gsap) Animations.lockScroll(true);
    else document.documentElement.classList.add("scroll-locked");
    dialog.querySelector("[data-lb-close]").focus();
    if (window.gsap && !reduce.matches) {
      gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
      gsap.fromTo(dialog.querySelector("[data-lb-panel]"), { y: 28, scale: 0.98 }, { y: 0, scale: 1, duration: 0.5, ease: "power3.out" });
    }
  }

  function close() {
    if (!dialog.open) return;
    const done = () => {
      dialog.close();
      dialog.innerHTML = "";
      if (typeof Animations !== "undefined" && window.gsap) Animations.lockScroll(false);
      else document.documentElement.classList.remove("scroll-locked");
      if (opener) opener.focus({ preventScroll: true });
    };
    if (window.gsap && !reduce.matches) gsap.to(dialog, { opacity: 0, duration: 0.22, ease: "power2.in", onComplete: done });
    else done();
  }

  /* ---------- Wiring ---------- */
  function init() {
    if (!dialog) return;

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open-project]");
      if (btn) open(btn.dataset.openProject, btn);
    });

    dialog.addEventListener("click", (e) => {
      if (e.target.closest("[data-lb-close]")) return close();
      if (e.target.closest("[data-lb-prev]")) return show(index - 1);
      if (e.target.closest("[data-lb-next]")) return show(index + 1);
      if (e.target === dialog) close(); // click on the backdrop
    });

    // Esc: animate out instead of the instant native close
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });

    dialog.addEventListener("keydown", (e) => {
      const inRange = e.target.matches && e.target.matches("[data-compare-range]");
      if (!inRange && slides.length > 1 && e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
      if (!inRange && slides.length > 1 && e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
      // Focus trap: keep Tab inside the dialog
      if (e.key === "Tab") {
        const items = [...dialog.querySelectorAll("button, input, [href], [tabindex]:not([tabindex='-1'])")]
          .filter((n) => !n.disabled && n.offsetParent !== null);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  return { init, open, close };
})();
