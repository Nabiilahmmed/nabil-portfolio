# Nabil Ahmed — Portfolio

One-page portfolio for **Nabil Ahmed**, IT & Network Support Specialist.

**Live site:** https://mohisham200.github.io/nabil-portfolio/  
**Repository:** https://github.com/MoHisham200/nabil-portfolio

## Stack

- Plain HTML, CSS and vanilla JavaScript (no build step, no npm)
- [GSAP 3](https://gsap.com/) (ScrollTrigger, SplitText, Flip) and [Lenis](https://lenis.darkroom.engineering/) smooth scroll
- [Lucide](https://lucide.dev/) icons, Space Grotesk + JetBrains Mono (Google Fonts)
- Libraries load from the jsDelivr CDN; `prefers-reduced-motion` is respected

## Project structure

```
index.html           page shell
css/                 base (tokens), components, sections
js/data.js           all site content (projects, experience, tools, links)
js/render.js         builds the page from data.js
js/animations.js     GSAP / ScrollTrigger / Lenis
js/lightbox.js       project photo viewer (before/after slider)
js/main.js           entry point
assets/images/       photos (JPEG + WebP)
```

## Run locally

Open the folder in VS Code and start **Live Server** on `index.html`
(or any static server, e.g. `python -m http.server`). Opening the file directly with `file://` also works.

## Adding LinkedIn later

LinkedIn is hidden until a URL exists. In `js/data.js` set:

```js
links: {
  linkedin: "https://www.linkedin.com/in/your-profile/",
}
```

The "View My LinkedIn" button, the LinkedIn contact card and the footer icon then appear automatically.
Also add the URL to `"sameAs"` in the JSON-LD block in `index.html`.

## Content

All text lives in `js/data.js`. Project photos are Nabil's own work (see `assets/images/projects/CREDITS.md`).
