/* ==========================================================================
   Render: builds DOM from SITE (data.js) into the section containers.
   ========================================================================== */

const Render = (() => {
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const $ = (sel, root = document) => root.querySelector(sel);

  function hero(data) {
    const root = $(".hero");
    if (!root) return;
    const slot = (name) => $(`[data-hero="${name}"]`, root);

    slot("availability").textContent = data.availability;

    slot("specialties").innerHTML = data.specialties
      .map((s) => `<span>${esc(s)}</span>`)
      .join('<span class="sep" aria-hidden="true">·</span>');

    const [first, last] = data.name;
    // Visual lines are split into chars by GSAP, so screen readers get a clean copy instead
    slot("name").innerHTML =
      `<span class="sr-only">${esc(first)} ${esc(last)}</span>` +
      `<span class="hero__name-line" aria-hidden="true">${esc(first)}</span>` +
      `<span class="hero__name-line hero__name-line--outline" aria-hidden="true">${esc(last)}</span>`;

    slot("intro").innerHTML = data.intro.map((p) => `<p>${esc(p)}</p>`).join("");

    slot("tagline").innerHTML = data.tagline
      .map((w) => `${esc(w)}<span class="tagline-dot">.</span>`)
      .join(" ");

    slot("actions").innerHTML = data.actions
      .map(
        (a) =>
          `<a class="btn btn--${a.variant}" href="${esc(a.href)}">` +
          `<span>${esc(a.label)}</span><i data-lucide="${esc(a.icon)}" aria-hidden="true"></i></a>`
      )
      .join("");

    slot("chips").innerHTML = data.chips
      .map((c, i) => `<span class="chip chip--${i + 1} mono" data-anim="chip">${esc(c)}</span>`)
      .join("");

    topology(slot("topology"), data.topology);

    slot("scroll").innerHTML = `<span>${esc(data.scrollHint)}</span><span class="hero__scroll-line" aria-hidden="true"></span>`;

    terminal(slot("terminal"), data.terminal);
    marquee(slot("bottomBar"), data.bottomBar);
  }

  /* Terminal: every line is pre-rendered (hidden) so its final size is reserved
     and nothing shifts while typing. The full transcript is exposed to screen readers. */
  function terminal(el, t) {
    const transcript = [...t.lines.map((l) => `${l.prompt} ${l.cmd}`), t.output, t.status].join("\n");

    const lines = t.lines
      .map(
        (l) =>
          `<div class="term__line is-pending" data-term-line>` +
          `<span class="term__prompt">${esc(l.prompt)}</span> ` +
          `<span class="term__typed"></span><span class="term__rest">${esc(l.cmd)}</span></div>`
      )
      .join("");

    el.innerHTML = `
      <div class="term__bar">
        <span class="term__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="term__title mono">${esc(t.title)}</span>
      </div>
      <pre class="sr-only">${esc(transcript)}</pre>
      <div class="term__body mono" aria-hidden="true">
        ${lines}
        <div class="term__line term__line--ok is-pending" data-term-out>${esc(t.output)}</div>
        <div class="term__line term__status is-pending" data-term-status>
          <span class="status-dot" aria-hidden="true"></span><span>${esc(t.status)}</span>
        </div>
        <span class="term__cursor" aria-hidden="true"></span>
      </div>`;
  }

  /* Marquee: the group is rendered twice so the track can loop seamlessly by -50%. */
  function marquee(el, items) {
    const group = (hidden) =>
      `<div class="marquee__group"${hidden ? ' aria-hidden="true"' : ""}>` +
      items.map((s) => `<span class="marquee__item">${esc(s)}</span><span class="marquee__sep" aria-hidden="true"></span>`).join("") +
      `</div>`;
    el.innerHTML = `<div class="marquee__track mono">${group(false)}${group(true)}${group(true)}${group(true)}</div>`;
  }

  /* Section label: "01 — WHAT I DO" */
  const label = (l) =>
    `<p class="section-label mono" data-reveal><span class="section-label__num">${esc(l.num)}</span>` +
    `<span class="section-label__dash" aria-hidden="true">${esc(l.sep || "—")}</span><span>${esc(l.text)}</span></p>`;

  /* ---------- Hero: network topology diagram (router > switch > PC / server / CCTV) ---------- */
  // Lucide icon paths (24x24, stroke), drawn at 18px inside each tile
  const TOPO_ICONS = {
    router: '<rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6.01 18H6"/><path d="M10.01 18H10"/><path d="M15 10v4"/><path d="M17.84 7.17a4 4 0 0 0-5.66 0"/><path d="M20.66 4.34a8 8 0 0 0-11.31 0"/>',
    switch: '<rect width="20" height="10" x="2" y="7" rx="2"/><path d="M6 12h.01"/><path d="M10 12h.01"/><path d="M14 12h.01"/><path d="M18 12h.01"/>',
    pc: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
    server: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01"/><path d="M6 18h.01"/>',
    cctv: '<path d="M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97"/><path d="M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z"/><path d="M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15"/><path d="M2 21v-4"/><path d="M7 9h.01"/>',
  };
  function topology(el, data) {
    if (!el || !data) return;
    const nodes = [
      { id: "router", x: 106, y: 22, s: 38 },
      { id: "switch", x: 106, y: 76, s: 34 },
      { id: "pc", x: 34, y: 132, s: 32 },
      { id: "server", x: 106, y: 132, s: 32 },
      { id: "cctv", x: 178, y: 132, s: 32 },
    ];
    // Links; data-dir says which way the packet travels (1 = down from the router, -1 = up to it)
    const links = [
      { d: "M106 41 L106 59", dir: 1 },
      { d: "M106 93 C106 108 34 102 34 116", dir: -1 },
      { d: "M106 93 L106 116", dir: 1 },
      { d: "M106 93 C106 108 178 102 178 116", dir: -1 },
    ];
    const node = (n) => `
      <g class="topo__node topo__node--${n.id}" transform="translate(${n.x} ${n.y})">
        <rect class="topo__halo" x="${-n.s / 2}" y="${-n.s / 2}" width="${n.s}" height="${n.s}" rx="10" data-topo-halo/>
        <rect class="topo__tile" x="${-n.s / 2}" y="${-n.s / 2}" width="${n.s}" height="${n.s}" rx="10"/>
        <g class="topo__icon" transform="translate(-9 -9) scale(0.75)">${TOPO_ICONS[n.id]}</g>
      </g>`;
    el.innerHTML = `
      <svg class="topo__svg" viewBox="0 0 212 150" role="img" aria-label="${esc(data.ariaLabel)}">
        ${links.map((l) => `<path class="topo__link" d="${l.d}" data-topo-link data-dir="${l.dir}"/>`).join("")}
        ${links.map(() => `<circle class="topo__packet" r="2.6" cx="-10" cy="-10" data-topo-packet/>`).join("")}
        ${nodes.map(node).join("")}
      </svg>
      <figcaption class="topo__status mono"><span class="status-dot" aria-hidden="true"></span>${esc(data.label)}</figcaption>`;
  }

  /* ---------- 01 What I Do ---------- */
  function whatIDo(data) {
    const el = $("[data-what]");
    if (!el) return;
    el.innerHTML = `
      ${label(data.label)}
      <h2 class="what__title" id="what-title">
        <span class="what__lead" data-split-words>${esc(data.lead)}</span>
        <span class="what__words">
          <span class="what__rail" aria-hidden="true"><span class="what__rail-fill"></span></span>
          ${data.words
            .map(
              (w, i) =>
                `<span class="what__word${i === 0 ? " is-active" : ""}" data-word="${esc(w)}">` +
                `<span class="what__node" aria-hidden="true"></span><span class="what__word-text">${esc(w)}</span></span>`
            )
            .join("")}
        </span>
      </h2>
      <p class="what__text" data-reveal>${esc(data.text)}</p>`;
  }

  /* ---------- 02 About ---------- */
  function about(data) {
    const el = $("[data-about]");
    if (!el) return;
    const ph = data.portrait;
    const actions = data.actions
      .filter((a) => !a.link || hasLink(a.link))
      .map((a) => {
        const attrs = a.link ? link(a.link).attrs : `href="${esc(a.href)}"`;
        return `<a class="btn btn--${a.variant}" ${attrs} data-magnetic>${icon(a.icon)}<span>${esc(a.label)}</span></a>`;
      })
      .join("");
    el.innerHTML = `
      <div class="about__profile">
        <figure class="about__portrait" data-about-portrait>
          <div class="about__frame img-skel">
            <picture>
              <source type="image/webp" srcset="${esc(ph.webp)}">
              <img src="${esc(ph.src)}" alt="${esc(ph.alt)}" width="${ph.width}" height="${ph.height}"
                   loading="lazy" decoding="async" data-fade data-about-photo>
            </picture>
          </div>
        </figure>
        <div class="about__body">
          ${label(data.label)}
          <h2 class="section-title" id="about-title" data-split-words>
            ${esc(data.heading.lead)} <span class="outline-text">${esc(data.heading.outline)}</span>
          </h2>
          <p class="about__subline mono" data-reveal>${esc(data.subline)}</p>
          <p class="about__intro" data-reveal>${esc(data.intro)}</p>
          <ul class="about__facts" data-reveal>
            ${data.facts
              .map(
                (f) => `<li class="about__fact${f.status ? " about__fact--status" : ""}">${
                  f.status ? '<span class="status-dot" aria-hidden="true"></span>' : icon(f.icon)
                }<span>${esc(f.text)}</span></li>`
              )
              .join("")}
          </ul>
          <div class="about__actions" data-reveal>${actions}</div>
        </div>
      </div>
      <div class="about__cards">
        ${data.pillars
          .map(
            (p) => `
          <article class="card pillar" data-card>
            <span class="pillar__num mono">${esc(p.num)}</span>
            <span class="pillar__icon" aria-hidden="true"><i data-lucide="${esc(p.icon)}"></i></span>
            <h3 class="pillar__title">${esc(p.title)}</h3>
            <p class="pillar__text">${esc(p.text)}</p>
          </article>`
          )
          .join("")}
      </div>`;
  }

  /* ---------- 03 Selected Technical Work ---------- */
  /* ---------- Project photos (shared by the cards and the lightbox) ---------- */
  // Card image width: 1 column below 700px, 2 up to 1100px, 3 above (grid max ~1200px)
  const CARD_SIZES = "(max-width: 699px) calc(100vw - 40px), (max-width: 1100px) calc(50vw - 60px), 380px";
  const webpOf = (src) => src.replace(/\.jpe?g$/i, ".webp");
  const hasPair = (p) => p.images.some((i) => i.type === "before") && p.images.some((i) => i.type === "after");
  const coverImage = (p) => p.images.find((i) => i.type === "after") || p.images[0] || null;
  /* Project photos come in sizes <name>-480 / -800 / -<max> (.jpg + .webp); data.js points at the largest.
     With `sizes` the browser picks a size from the srcset (cards); without it only the largest is used (viewer). */
  const variants = (img) => {
    const m = img.src.match(/^(.*)-(\d+)\.jpe?g$/);
    if (!m) return null;
    const max = +m[2];
    return { base: m[1], widths: [480, 800].filter((w) => w < max).concat(max) };
  };
  function picture(img, { lazy = false, cls = "", sizes = "" } = {}) {
    const v = variants(img);
    let webp = webpOf(img.src), jpgSet = "", src = img.src;
    if (v && sizes) {
      const set = (ext) => v.widths.map((w) => `${v.base}-${w}.${ext} ${w}w`).join(", ");
      webp = set("webp");
      jpgSet = ` srcset="${esc(set("jpg"))}" sizes="${esc(sizes)}"`;
      src = `${v.base}-${v.widths[Math.min(1, v.widths.length - 1)]}.jpg`;
    }
    return `<picture${cls ? ` class="${cls}"` : ""}><source type="image/webp" srcset="${esc(webp)}"${sizes ? ` sizes="${esc(sizes)}"` : ""}>` +
      `<img src="${esc(src)}"${jpgSet} alt="${esc(img.alt)}" width="${img.width}" height="${img.height}"` +
      `${lazy ? ' loading="lazy"' : ""} decoding="async" data-fade></picture>`;
  }

  /* Images with data-fade start transparent over a shimmer and fade in once loaded */
  const markLoaded = (img) => img.classList.add("is-loaded");
  document.addEventListener("load", (e) => { if (e.target.matches && e.target.matches("img[data-fade]")) markLoaded(e.target); }, true);
  document.addEventListener("error", (e) => { if (e.target.matches && e.target.matches("img[data-fade]")) markLoaded(e.target); }, true);
  // Cached images can finish before the listener sees them
  function settleImages(root = document) {
    root.querySelectorAll("img[data-fade]:not(.is-loaded)").forEach((img) => { if (img.complete) markLoaded(img); });
  }

  function work(data, categories, projects) {
    const el = $("[data-work]");
    if (!el) return;
    const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
    const countIn = (id) => projects.filter((p) => p.category === id).length;

    const g = data.gallery;
    const visual = (p) => {
      const img = coverImage(p);
      if (!img) return placeholder(p);
      const badge = hasPair(p)
        ? g.beforeAfter
        : p.images.length > 1 ? `${p.images.length} ${g.photos}` : "";
      return `<div class="project__visual project__visual--photo img-skel">
             ${picture(img, { lazy: true, sizes: CARD_SIZES })}
             <span class="project__badge mono" aria-hidden="true">${badge ? `<span>${esc(badge)}</span>` : ""}<i data-lucide="maximize-2"></i></span>
           </div>`;
    };
    const placeholder = (p) =>
        `<div class="project__visual project__visual--placeholder" aria-hidden="true">
             <span class="project__ring project__ring--outer"></span>
             <span class="project__ring"></span>
             <span class="project__icon"><i data-lucide="${esc(p.icon)}"></i></span>
           </div>`;

    const card = (p) => {
      const c = catById[p.category];
      const open = p.images.length
        ? `<button class="project__open" type="button" data-open-project="${esc(p.id)}" aria-haspopup="dialog"
                   aria-label="${esc(g.open)}: ${esc(p.title)}"></button>`
        : "";
      return `
        <article class="project${p.images.length ? " project--has-photos" : ""}" data-project data-category="${esc(p.category)}">
          <div class="project__inner">
            ${open}
            <p class="project__cat mono"><span>${esc(c.num)}</span><span aria-hidden="true">—</span>${esc(c.name)}</p>
            ${visual(p)}
            <div class="project__body">
              <h3 class="project__title">${esc(p.title)}</h3>
              <p class="project__desc">${esc(p.description)}</p>
              <ul class="project__tags" aria-label="Tags">
                ${p.tags.map((t) => `<li class="tag mono">${esc(t)}</li>`).join("")}
              </ul>
            </div>
          </div>
        </article>`;
    };

    const tab = (id, name, count, num, pressed) =>
      `<button class="filter" type="button" data-filter="${esc(id)}" aria-pressed="${pressed}">` +
      (num ? `<span class="filter__num mono">${esc(num)}</span>` : "") +
      `<span>${esc(name)}</span><span class="filter__count mono">(${count})</span></button>`;

    el.innerHTML = `
      <div class="work__head">
        <div>
          ${label(data.label)}
          <h2 class="section-title" id="work-title" data-split-words>
            ${esc(data.heading.lead)} <span class="outline-text">${esc(data.heading.outline)}</span>
          </h2>
        </div>
        <p class="work__counter" data-reveal>
          <span class="work__stat"><span class="work__num mono" data-count="${projects.length}">${projects.length}</span>
            <span class="work__stat-label mono">${esc(data.counter.projects)}</span></span>
          <span class="work__dot" aria-hidden="true">·</span>
          <span class="work__stat"><span class="work__num mono" data-count="${categories.length}">${categories.length}</span>
            <span class="work__stat-label mono">${esc(data.counter.categories)}</span></span>
        </p>
      </div>

      <div class="work__filters" role="group" aria-label="Filter projects by category" data-reveal>
        ${tab("all", data.allLabel, projects.length, "", true)}
        ${categories.map((c) => tab(c.id, c.name, countIn(c.id), c.num, false)).join("")}
        <span class="filter__glider" aria-hidden="true" data-filter-glider></span>
      </div>
      <p class="sr-only" aria-live="polite" data-filter-status></p>

      <div class="work__grid">
        ${projects.map(card).join("")}
      </div>`;
  }

  /* ---------- 04 Experience / Education: alternating timeline ---------- */
  function experience(section, entries) {
    const el = $("[data-experience]");
    if (!el) return;
    const pad = (n) => String(n).padStart(2, "0");
    const total = pad(entries.length);

    const item = (e, i) => {
      const num = pad(i + 1);
      const side = i % 2 === 0 ? "left" : "right"; // which side the card sits on (desktop)
      return `
        <li class="tl__item tl__item--${side}" data-tl-item data-side="${side}">
          <article class="tl__card" data-tl-card>
            <div class="tl__meta">
              <p class="tl__label mono"><span>${num} / ${total}</span><span aria-hidden="true">—</span>${esc(e.label)}</p>
              <p class="tl__date mono">${esc(e.date)}</p>
            </div>
            <h3 class="tl__role">${esc(e.role)}</h3>
            <p class="tl__org">${esc(e.org)}</p>
            <p class="tl__desc">${esc(e.description)}</p>
            <ul class="tl__tags" aria-label="Skills">
              ${e.tags.map((t) => `<li class="tag mono">${esc(t)}</li>`).join("")}
            </ul>
          </article>

          <div class="tl__node" data-tl-node aria-hidden="true">
            <i data-lucide="${esc(e.icon)}"></i>
          </div>

          <div class="tl__aside">
            <p class="tl__kicker mono"><span>${num}</span><span aria-hidden="true">—</span>${esc(e.kicker)}</p>
            <div class="tl__info">
              <p class="tl__info-label mono">${esc(e.side.label)}</p>
              <p class="tl__info-title">${esc(e.side.title)}</p>
              <p class="tl__info-text">${esc(e.side.text)}</p>
            </div>
          </div>
        </li>`;
    };

    el.innerHTML = `
      <div class="experience__head">
        ${label(section.label)}
        <h2 class="section-title" id="experience-title" data-split-words>
          ${esc(section.heading.lead)} <span class="outline-text">${esc(section.heading.outline)}</span>
        </h2>
      </div>
      <div class="tl" data-tl>
        <div class="tl__line" aria-hidden="true"><span class="tl__line-fill" data-tl-fill></span></div>
        <ol class="tl__list">
          ${entries.map(item).join("")}
        </ol>
      </div>`;
  }

  /* ---------- 05 Technical Stack ---------- */
  function stack(data, tools) {
    const el = $("[data-stack]");
    if (!el) return;
    const orbiting = tools.slice(0, data.orbit);

    // Orbit: each slot sits on the ring at its own angle; the ring spins and tiles counter-spin
    const orbit = `
      <div class="orbit" data-orbit aria-hidden="true">
        <span class="orbit__ring"></span>
        <span class="orbit__ring orbit__ring--inner"></span>
        <span class="orbit__core"><i data-lucide="router"></i></span>
        <div class="orbit__spin" data-orbit-spin>
          ${orbiting
            .map(
              (t, i) =>
                `<span class="orbit__slot" style="--a:${(360 / orbiting.length) * i}deg">` +
                `<span class="orbit__tile" data-orbit-tile title="${esc(t.name)}"><i data-lucide="${esc(t.icon)}"></i></span></span>`
            )
            .join("")}
        </div>
      </div>`;

    const card = (t) => `
      <article class="tool" data-tool>
        <span class="tool__cat mono">${esc(t.category)}</span>
        <span class="tool__icon" aria-hidden="true"><i data-lucide="${esc(t.icon)}"></i></span>
        <div class="tool__body">
          <h3 class="tool__name">${esc(t.name)}</h3>
          <p class="tool__details">${t.details.map(esc).join('<span class="tool__sep"> · </span>')}</p>
        </div>
      </article>`;

    el.innerHTML = `
      <div class="stack__intro">
        <div class="stack__copy">
          ${label(data.label)}
          <h2 class="section-title" id="stack-title" data-split-words>
            ${esc(data.heading.lead)} <span class="outline-text">${esc(data.heading.outline)}</span>
          </h2>
          <p class="stack__text" data-reveal>${esc(data.text)}</p>
        </div>
        ${orbit}
      </div>
      <div class="stack__grid">
        ${tools.map(card).join("")}
      </div>`;

    // Two rows in opposite directions; outlined / filled alternate (offset on row 2)
    const row = (offset, dir) => {
      const group = (hidden) =>
        `<div class="tags-row__group"${hidden ? ' aria-hidden="true"' : ""}>` +
        data.tags
          .map((t, i) => `<span class="tags-row__item${(i + offset) % 2 ? " is-outline" : ""}">${esc(t)}</span><span class="tags-row__sep" aria-hidden="true"></span>`)
          .join("") +
        `</div>`;
      return `<div class="tags-row" data-dir="${dir}"${offset ? ' aria-hidden="true"' : ""}><div class="tags-row__track">${group(false)}${group(true)}${group(true)}${group(true)}</div></div>`;
    };
    const marquee = $("[data-stack-marquee]");
    if (marquee) marquee.innerHTML = row(0, "left") + row(1, "right");
  }

  /* ---------- Links + brand icons ---------- */

  // Brand glyphs Lucide doesn't ship (stroke style matches Lucide; paths from Tabler Icons, MIT).
  // TryHackMe has no simple-line mark, so a terminal glyph stands in for it.
  // Filled brand logos from Simple Icons (simpleicons.org, CC0), slug "tryhackme" (v16.39.0)
  const BRAND_FILLED = {
    tryhackme: '<path d="M10.705 0C7.54 0 4.902 2.285 4.349 5.291a4.525 4.525 0 0 0-4.107 4.5 4.525 4.525 0 0 0 4.52 4.52h6.761a.625.625 0 1 0 0-1.25H4.761a3.273 3.273 0 0 1-3.27-3.27A3.273 3.273 0 0 1 6.59 7.08a.625.625 0 0 0 .7-1.035 4.488 4.488 0 0 0-1.68-.69 5.223 5.223 0 0 1 5.096-4.104 5.221 5.221 0 0 1 5.174 4.57 4.489 4.489 0 0 0-.488.305.625.625 0 1 0 .731 1.013 3.245 3.245 0 0 1 1.912-.616 3.278 3.278 0 0 1 3.203 2.61.625.625 0 0 0 1.225-.251 4.533 4.533 0 0 0-4.428-3.61 4.54 4.54 0 0 0-.958.105C16.556 2.328 13.9 0 10.705 0zm5.192 10.64a.925.925 0 0 0-.462.108.913.913 0 0 0-.313.29 1.27 1.27 0 0 0-.175.427 2.39 2.39 0 0 0-.054.514c0 .181.018.353.054.517.036.164.095.307.175.43a.899.899 0 0 0 .313.297c.127.073.281.11.462.11.18 0 .334-.037.46-.11a.897.897 0 0 0 .309-.296c.08-.124.137-.267.173-.431.036-.164.054-.336.054-.517 0-.18-.018-.352-.054-.514a1.271 1.271 0 0 0-.173-.426.901.901 0 0 0-.309-.291.917.917 0 0 0-.46-.108zm6.486 0a.925.925 0 0 0-.462.108.913.913 0 0 0-.313.29 1.27 1.27 0 0 0-.175.427 2.39 2.39 0 0 0-.053.514c0 .181.017.353.053.517.036.164.095.307.175.43a.899.899 0 0 0 .313.297c.127.073.281.11.462.11.18 0 .334-.037.46-.11a.897.897 0 0 0 .31-.296c.078-.124.136-.267.172-.431.036-.164.054-.336.054-.517 0-.18-.018-.352-.054-.514a1.271 1.271 0 0 0-.173-.426.901.901 0 0 0-.308-.291.916.916 0 0 0-.461-.108zm-8.537.068l-.84.618.313.43.476-.368v1.877h.603v-2.557zm6.486 0l-.841.618.314.43.477-.368v1.877h.603v-2.557zm-4.435.445c.08 0 .143.028.193.084.05.057.087.127.114.21.026.083.044.173.054.269a2.541 2.541 0 0 1 0 .533c-.01.097-.028.187-.054.27a.584.584 0 0 1-.114.21.243.243 0 0 1-.193.085.248.248 0 0 1-.195-.086.584.584 0 0 1-.118-.209 1.245 1.245 0 0 1-.056-.27 2.645 2.645 0 0 1 0-.533c.01-.096.029-.186.056-.27a.583.583 0 0 1 .118-.209.25.25 0 0 1 .195-.084zm6.486 0c.08 0 .144.028.193.084.05.057.087.127.114.21.027.083.044.173.054.269a2.541 2.541 0 0 1 0 .533c-.01.097-.027.187-.054.27a.584.584 0 0 1-.114.21.243.243 0 0 1-.193.085.249.249 0 0 1-.195-.086.581.581 0 0 1-.117-.209 1.245 1.245 0 0 1-.056-.27 2.642 2.642 0 0 1 0-.533c.01-.096.028-.186.056-.27a.58.58 0 0 1 .117-.209.25.25 0 0 1 .195-.084zm-2.191 3.51a.93.93 0 0 0-.463.109.908.908 0 0 0-.312.291c-.08.122-.139.263-.175.426a2.383 2.383 0 0 0-.054.514c0 .18.018.353.054.516.036.164.094.308.175.432a.91.91 0 0 0 .312.296.92.92 0 0 0 .463.11c.18 0 .333-.037.46-.11a.892.892 0 0 0 .308-.296 1.32 1.32 0 0 0 .174-.432c.036-.163.054-.335.054-.516 0-.18-.018-.352-.054-.514a1.274 1.274 0 0 0-.174-.426.89.89 0 0 0-.309-.291.918.918 0 0 0-.46-.108zm-6.402.07l-.841.617.314.43.476-.369v1.878h.604v-2.557zm2.125 0l-.841.617.314.43.477-.369v1.878h.603v-2.557zm2.116 0l-.84.617.313.43.477-.369v1.878h.603v-2.557zm2.16.443c.08 0 .144.028.194.085a.605.605 0 0 1 .114.21c.026.083.044.172.053.269a2.639 2.639 0 0 1 0 .532 1.28 1.28 0 0 1-.053.27.585.585 0 0 1-.114.21.244.244 0 0 1-.193.085.25.25 0 0 1-.196-.085.589.589 0 0 1-.117-.21 1.245 1.245 0 0 1-.056-.27 2.597 2.597 0 0 1 0-.532c.01-.097.028-.186.056-.27a.589.589 0 0 1 .117-.209.249.249 0 0 1 .196-.085zm-6.729 3.073a.676.676 0 0 0-.335.078.661.661 0 0 0-.227.211.91.91 0 0 0-.127.31c-.027.118-.04.242-.04.373s.013.256.04.375a.93.93 0 0 0 .127.313.65.65 0 0 0 .227.215c.092.053.204.08.335.08a.655.655 0 0 0 .334-.08.65.65 0 0 0 .225-.215c.057-.09.1-.194.125-.313a1.75 1.75 0 0 0 .04-.375c0-.13-.014-.255-.04-.373a.931.931 0 0 0-.125-.31.658.658 0 0 0-.225-.21.667.667 0 0 0-.334-.08zm3.086 0a.675.675 0 0 0-.336.078.661.661 0 0 0-.226.211.907.907 0 0 0-.127.31 1.69 1.69 0 0 0-.04.373c0 .131.013.256.04.375a.928.928 0 0 0 .127.313c.058.09.134.162.226.215.093.053.205.08.336.08a.655.655 0 0 0 .334-.08.65.65 0 0 0 .224-.215c.058-.09.1-.194.126-.313a1.752 1.752 0 0 0 0-.748.94.94 0 0 0-.126-.31.657.657 0 0 0-.224-.21.667.667 0 0 0-.334-.08zm5.108 0a.675.675 0 0 0-.336.078.661.661 0 0 0-.226.211.91.91 0 0 0-.127.31c-.027.118-.04.242-.04.373s.013.256.04.375a.931.931 0 0 0 .127.313c.058.09.134.162.226.215.093.053.205.08.336.08.13 0 .243-.027.334-.08a.65.65 0 0 0 .224-.215c.058-.09.1-.194.126-.313a1.75 1.75 0 0 0 .04-.375c0-.13-.014-.255-.04-.373a.943.943 0 0 0-.126-.31.657.657 0 0 0-.224-.21.668.668 0 0 0-.334-.08zm-6.658.05l-.61.448.227.311.346-.266v1.362h.438v-1.856zm3.068 0l-.61.448.227.311.346-.266v1.362h.438v-1.856zm5.108 0l-.611.448.228.311.346-.266v1.362h.438v-1.856zm-9.712.322c.058 0 .105.02.14.062a.421.421 0 0 1 .083.151.96.96 0 0 1 .04.196 1.932 1.932 0 0 1 0 .386.954.954 0 0 1-.04.197.421.421 0 0 1-.083.152.176.176 0 0 1-.14.061.18.18 0 0 1-.141-.06.427.427 0 0 1-.085-.153.887.887 0 0 1-.041-.197 1.96 1.96 0 0 1 0-.386.893.893 0 0 1 .04-.196.42.42 0 0 1 .086-.151.181.181 0 0 1 .141-.062zm3.086 0c.058 0 .104.02.14.062a.421.421 0 0 1 .082.151.94.94 0 0 1 .04.196 1.906 1.906 0 0 1 0 .386.93.93 0 0 1-.04.197.421.421 0 0 1-.082.152.176.176 0 0 1-.14.061.18.18 0 0 1-.141-.06.42.42 0 0 1-.086-.153.846.846 0 0 1-.04-.197 1.965 1.965 0 0 1-.011-.195c0-.057.004-.121.01-.191a.849.849 0 0 1 .041-.196.42.42 0 0 1 .086-.151.182.182 0 0 1 .141-.062zm5.108 0c.058 0 .104.02.14.062a.421.421 0 0 1 .082.151.92.92 0 0 1 .04.196 1.963 1.963 0 0 1 0 .386.943.943 0 0 1-.04.197.421.421 0 0 1-.082.152.177.177 0 0 1-.14.061.18.18 0 0 1-.142-.06.437.437 0 0 1-.085-.153.95.95 0 0 1-.04-.197 1.965 1.965 0 0 1-.011-.195c0-.057.004-.121.01-.191a.959.959 0 0 1 .04-.196.47.47 0 0 1 .086-.151.181.181 0 0 1 .142-.062zm-1.684 1.814a.675.675 0 0 0-.336.079.66.66 0 0 0-.227.21.91.91 0 0 0-.127.31 1.731 1.731 0 0 0 0 .748.939.939 0 0 0 .127.314c.059.09.134.162.227.215.093.053.205.08.336.08a.66.66 0 0 0 .334-.08.648.648 0 0 0 .224-.215c.058-.09.1-.195.126-.314a1.737 1.737 0 0 0-.001-.747.928.928 0 0 0-.125-.31.65.65 0 0 0-.224-.211.668.668 0 0 0-.334-.079zm3.063 0a.676.676 0 0 0-.336.079.664.664 0 0 0-.227.21.906.906 0 0 0-.127.31 1.74 1.74 0 0 0 0 .748.936.936 0 0 0 .127.314.66.66 0 0 0 .227.215c.092.053.204.08.336.08a.654.654 0 0 0 .334-.08.648.648 0 0 0 .223-.215c.058-.09.1-.195.126-.314a1.74 1.74 0 0 0 0-.747.928.928 0 0 0-.126-.31.65.65 0 0 0-.223-.211.666.666 0 0 0-.334-.079zm-1.545.05l-.611.448.228.312.346-.267v1.363h.438v-1.856zm-1.518.323c.057 0 .104.02.14.061a.42.42 0 0 1 .082.152.91.91 0 0 1 .04.195 1.966 1.966 0 0 1 0 .387.951.951 0 0 1-.04.197.421.421 0 0 1-.082.152.177.177 0 0 1-.14.06.18.18 0 0 1-.142-.06.428.428 0 0 1-.085-.152.914.914 0 0 1-.04-.197 1.96 1.96 0 0 1-.011-.195c0-.058.003-.122.01-.192a.923.923 0 0 1 .041-.195c.02-.06.048-.11.085-.152a.181.181 0 0 1 .142-.061zm3.063 0c.057 0 .104.02.14.061a.42.42 0 0 1 .082.152.94.94 0 0 1 .04.195 1.91 1.91 0 0 1 0 .387.93.93 0 0 1-.04.197.422.422 0 0 1-.083.152.175.175 0 0 1-.14.06.18.18 0 0 1-.141-.06.423.423 0 0 1-.085-.152.907.907 0 0 1-.04-.197 1.95 1.95 0 0 1 0-.387.915.915 0 0 1 .04-.195c.02-.06.048-.11.085-.152a.182.182 0 0 1 .142-.061zm-9.713.185a.465.465 0 0 0-.232.055.456.456 0 0 0-.157.146.627.627 0 0 0-.089.215 1.168 1.168 0 0 0-.027.259c0 .09.009.177.027.26a.648.648 0 0 0 .089.216c.04.063.093.112.157.149a.459.459 0 0 0 .232.056c.09 0 .168-.02.231-.056a.45.45 0 0 0 .156-.149.67.67 0 0 0 .087-.217 1.218 1.218 0 0 0 0-.518.647.647 0 0 0-.087-.215.448.448 0 0 0-.156-.146.458.458 0 0 0-.23-.055zm1.052.035l-.423.31.158.217.24-.185v.944h.303v-1.286zm-1.052.224c.04 0 .073.014.097.042a.284.284 0 0 1 .057.105.69.69 0 0 1 .028.136c.004.049.007.092.007.133 0 .04-.003.086-.007.135a.684.684 0 0 1-.028.136.285.285 0 0 1-.057.105.123.123 0 0 1-.097.043.125.125 0 0 1-.098-.043.298.298 0 0 1-.059-.105.612.612 0 0 1-.028-.136 1.39 1.39 0 0 1 0-.268.62.62 0 0 1 .028-.136.297.297 0 0 1 .06-.105.125.125 0 0 1 .097-.042zm3.775 1.394a.463.463 0 0 0-.232.054.452.452 0 0 0-.157.146.621.621 0 0 0-.088.214 1.19 1.19 0 0 0 0 .519.641.641 0 0 0 .088.217.46.46 0 0 0 .157.15.458.458 0 0 0 .232.054.454.454 0 0 0 .232-.055.45.45 0 0 0 .155-.149.664.664 0 0 0 .087-.217 1.189 1.189 0 0 0 0-.519.642.642 0 0 0-.087-.214.446.446 0 0 0-.155-.146.459.459 0 0 0-.232-.054zm1.052.034l-.423.31.158.216.24-.185v.945h.303V22.68zm-1.052.223c.04 0 .073.014.098.043a.3.3 0 0 1 .057.105.643.643 0 0 1 .027.135 1.31 1.31 0 0 1 0 .268.654.654 0 0 1-.027.137.307.307 0 0 1-.057.105.124.124 0 0 1-.098.042.125.125 0 0 1-.098-.042.293.293 0 0 1-.059-.105.618.618 0 0 1-.028-.137 1.364 1.364 0 0 1 0-.268.612.612 0 0 1 .028-.135.287.287 0 0 1 .06-.105.123.123 0 0 1 .097-.043z"/>',
  };

  const BRAND = {
    whatsapp: '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
    facebook: '<path d="M7 10v4h3v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1h3V3h-3a5 5 0 0 0-5 5v2H7"/>',
    instagram: '<path d="M4 8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0-6 0"/><path d="M16.5 7.5v.01"/>',
    linkedin: '<path d="M8 11v5"/><path d="M8 8v.01"/><path d="M12 16v-5"/><path d="M16 16v-3a2 2 0 1 0-4 0"/><path d="M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/>',
  };
  const icon = (name) =>
    BRAND_FILLED[name]
      ? `<svg class="brand-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${BRAND_FILLED[name]}</svg>`
      : BRAND[name]
      ? `<svg class="brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BRAND[name]}</svg>`
      : `<i data-lucide="${esc(name)}" aria-hidden="true"></i>`;

  /* Links with no URL yet in SITE.links (e.g. linkedin: null) are not rendered at all,
     so the live site never ships dead "#" links. Setting the URL in data.js shows them again. */
  const hasLink = (key) => key === "email" || Boolean(SITE.links[key]);

  /* Resolve a key from SITE.links into anchor attributes */
  function link(key) {
    const links = SITE.links;
    if (key === "email") return { attrs: `href="mailto:${esc(links.email)}"`, todo: "" };
    const url = links[key];
    const external = /^https?:/.test(url);
    return {
      attrs: `href="${esc(url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}`,
      todo: "",
    };
  }

  /* ---------- 06 Contact ---------- */
  function contact(data) {
    const el = $("[data-contact]");
    if (!el) return;
    const [line1, line2] = data.heading;
    // "IT" in the second line gets the blue gradient
    const line2Html = esc(line2).replace(/\bIT\b/, '<span class="gradient-text">IT</span>');

    const buttons = data.buttons
      .filter((b) => hasLink(b.link))
      .map((b) => {
        const l = link(b.link);
        return `${l.todo}<a class="btn btn--${b.variant}" ${l.attrs} data-magnetic>${icon(b.icon)}<span>${esc(b.label)}</span></a>`;
      })
      .join("");

    const card = (c) => {
      const l = c.link ? link(c.link) : null;
      const value = l
        ? `${l.todo}<a class="info__value" ${l.attrs}>${esc(c.value).replace("@", "@<wbr>")}</a>`
        : `<p class="info__value">${esc(c.value)}</p>`;
      const copy = c.copy
        ? `<button class="info__copy" type="button" data-copy="${esc(c.value)}" aria-label="${esc(data.copyLabel)}">
             <i data-lucide="copy" aria-hidden="true"></i>
             <span class="info__copied mono" data-copied aria-hidden="true">${esc(data.copied)}</span>
           </button>`
        : "";
      return `
        <div class="info" data-info>
          <span class="info__icon" aria-hidden="true">${icon(c.icon)}</span>
          <p class="info__label mono">${esc(c.label)}</p>
          ${value}
          ${copy}
        </div>`;
    };

    el.innerHTML = `
      <div class="contact__main">
        <span class="badge" data-reveal><span class="status-dot" aria-hidden="true"></span><span>${esc(data.badge)}</span></span>
        <h2 class="contact__title" id="contact-title" data-split-words>
          <span class="contact__line">${esc(line1)}</span>
          <span class="contact__line outline-text">${line2Html}</span>
        </h2>
        <p class="contact__text" data-reveal>${esc(data.text)}</p>
        <div class="contact__actions" data-reveal>${buttons}</div>
      </div>
      ${(() => {
        const cards = data.cards.filter((c) => !c.link || hasLink(c.link));
        return `<div class="contact__cards" style="--cards: ${cards.length}" data-count="${cards.length}">${cards.map(card).join("")}</div>`;
      })()}
      <p class="sr-only" role="status" aria-live="polite" data-copy-status></p>`;
  }

  /* ---------- Footer ---------- */
  function footer(data) {
    const el = $("[data-footer]");
    if (!el) return;
    const socials = data.socials
      .filter((s) => hasLink(s.link))
      .map((s) => {
        const l = link(s.link);
        return `<li>${l.todo}<a class="social" ${l.attrs} aria-label="${esc(s.name)}" title="${esc(s.name)}">${icon(s.icon)}</a></li>`;
      })
      .join("");
    el.innerHTML = `
      <p class="footer__tagline mono" data-reveal>${esc(data.tagline)}</p>
      <div class="footer__bar">
        <ul class="footer__socials" aria-label="Social links">${socials}</ul>
        <p class="footer__copy">${esc(data.copyright)}</p>
        <button class="footer__top" type="button" data-back-to-top>
          <span>${esc(data.backToTop)}</span><i data-lucide="arrow-up" aria-hidden="true"></i>
        </button>
      </div>`;
  }

  /* ---------- Navbar ---------- */
  function nav(data) {
    const el = $("[data-nav]");
    if (!el) return;
    const links = data.links.map((l) => `<li><a class="nav__link" href="${esc(l.href)}" data-nav-link>${esc(l.label)}</a></li>`).join("");
    el.innerHTML = `
      <div class="nav__pill">
        <a class="nav__brand" href="#home" aria-label="${esc(data.brand.name)}, ${esc(data.brand.role)}">
          <span class="nav__logo mono" aria-hidden="true">${esc(data.brand.monogram)}</span>
          <span class="nav__brand-text" aria-hidden="true">
            <span class="nav__name">${esc(data.brand.name)}</span>
            <span class="nav__role mono">${esc(data.brand.role)}</span>
          </span>
        </a>
        <nav class="nav__primary" aria-label="Primary"><ul class="nav__links">${links}</ul></nav>
        <a class="btn btn--primary nav__cta" href="${esc(data.cta.href)}">${esc(data.cta.label)}</a>
        <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-menu"
                aria-label="${esc(data.openLabel)}" data-open-label="${esc(data.openLabel)}" data-close-label="${esc(data.closeLabel)}" data-nav-toggle>
          <span></span><span></span>
        </button>
      </div>
      <nav class="nav__menu" id="nav-menu" aria-label="Mobile" data-nav-menu hidden>
        <ul>${data.links
          .map((l, i) => `<li><a class="nav__menu-link" href="${esc(l.href)}" data-nav-link><span class="mono">${String(i + 1).padStart(2, "0")}</span>${esc(l.label)}</a></li>`)
          .join("")}</ul>
        <a class="btn btn--primary nav__menu-cta" href="${esc(data.cta.href)}">${esc(data.cta.label)}</a>
      </nav>`;
  }

  return { nav, hero, whatIDo, about, work, experience, stack, contact, footer, photos: { picture, hasPair, coverImage, variants, settleImages }, esc };
})();
