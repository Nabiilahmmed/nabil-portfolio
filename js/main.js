/* ==========================================================================
   Entry point: render content, create icons, wire UI behaviour, start animations.
   ========================================================================== */

(() => {
  Render.nav(SITE.nav);
  Render.hero(SITE.hero);
  Render.whatIDo(SITE.whatIDo);
  Render.about(SITE.about);
  Render.work(SITE.work, SITE.categories, SITE.projects);
  Render.experience(SITE.experienceSection, SITE.experience);
  Render.stack(SITE.stack, SITE.tools);
  Render.contact(SITE.contact);
  Render.footer(SITE.footer);
  document.documentElement.classList.remove("is-rendering");
  Render.photos.settleImages(); // cached images that loaded before the fade listener saw them
  if (typeof Lightbox !== "undefined") Lightbox.init();

  // Any open <dialog> sits in the browser top layer, above the custom cursor:
  // flag it on <html> so CSS hides the custom cursor and brings the native one back.
  const syncDialogs = () =>
    document.documentElement.classList.toggle("dialog-open", Boolean(document.querySelector("dialog[open]")));
  new MutationObserver(syncDialogs).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });


  /* Placeholder links (data-todo) must not jump to the top of the page */
  document.addEventListener("click", (e) => {
    const todo = e.target.closest("a[data-todo]");
    if (todo) e.preventDefault();
  });

  /* Copy-to-clipboard (email card) with "Copied!" feedback */
  const status = document.querySelector("[data-copy-status]");
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    let timer = 0;
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        // Fallback for older browsers / non-secure contexts
        const ta = Object.assign(document.createElement("textarea"), { value: text });
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;opacity:0";
        document.body.append(ta);
        ta.select();
        try { ok = document.execCommand("copy"); } catch { ok = false; }
        ta.remove();
      }
      if (!ok) return;
      btn.classList.add("is-copied");
      if (status) status.textContent = SITE.contact.copied;
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.classList.remove("is-copied");
        if (status) status.textContent = "";
      }, 2000);
    });
  });

  /* Mobile menu: toggle, Esc to close, close on link click, focus management */
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");
  if (toggle && menu) {
    const setOpen = (open, { focus = true } = {}) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? toggle.dataset.closeLabel : toggle.dataset.openLabel);
      menu.hidden = !open;
      document.documentElement.classList.toggle("menu-open", open);
      if (typeof Animations !== "undefined" && window.gsap) Animations.menu(menu, open);
      if (open && focus) menu.querySelector("a")?.focus();
      if (!open && focus) toggle.focus();
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false, { focus: false }); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) setOpen(false);
    });
    // Leaving the mobile breakpoint closes the menu
    matchMedia("(min-width: 1024px)").addEventListener("change", (e) => { if (e.matches) setOpen(false, { focus: false }); });
  }

  /* Back to top: Lenis when available, native smooth scroll otherwise */
  document.querySelectorAll("[data-back-to-top]").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (typeof Animations !== "undefined" && window.gsap) Animations.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: "smooth" });
    })
  );

  /* Libraries load after this file (see index.html); start icons + animations once they ran */
  // Lucide loads async (after this file): create icons now if it is in, otherwise when it arrives
  const createIcons = () => window.lucide && window.lucide.createIcons();

  document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) createIcons();
    else document.querySelector("script[data-lucide-lib]")?.addEventListener("load", createIcons, { once: true });
    if (window.gsap && window.ScrollTrigger && window.SplitText) {
      Animations.init();
    } else {
      // CDN failed: show everything static rather than leaving it hidden
      document.documentElement.classList.add("is-ready", "preloader-done", "no-gsap");
      console.warn("GSAP failed to load; animations disabled.");
    }
  });
})();
