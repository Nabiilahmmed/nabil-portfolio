# Nabil Ahmed — Portfolio

## Communication

Always reply to me in Egyptian Arabic (العامية المصرية), clear and simple. Keep technical terms, file names and code in English. At the end of every reply, write 2 lines: what was done, and what I should check.

One-page portfolio website for **Nabil Ahmed**, IT & Network Support Specialist (2+ years experience, available for work in Dubai, UAE).

## Stack

- Plain **HTML + CSS + vanilla JS**. No npm, no build step, no frameworks.
- **GSAP 3** (core + ScrollTrigger + SplitText), **Lenis** (smooth scroll, synced with ScrollTrigger), **Lucide** icons — all loaded from **jsDelivr CDN**.
- Always respect `prefers-reduced-motion` (use `gsap.matchMedia()`; disable Lenis smoothing and reveal animations when reduced motion is requested).

## File structure

```
index.html                 page shell: section containers, CDN scripts
css/base.css               tokens (CSS variables), reset, typography, layout utilities
css/components.css         reusable pieces: navbar pill, buttons, glass cards, tags, terminal, labels
css/sections.css           per-section layout
js/data.js                 ALL content data (projects, experience, tools, contact, socials)
js/render.js               builds DOM from data.js into the section containers
js/animations.js           GSAP / ScrollTrigger / SplitText / Lenis setup
js/lightbox.js             project photo viewer (<dialog>, arrows/keyboard, before/after slider)
js/main.js                 entry point: render, then init icons + animations
assets/images/nabil.jpg    Nabil's photo (800px web version; original in _source/references/nabil-original.jpg)
assets/images/nabil-portrait.jpg  1000x1250 portrait crop for 02 About (+ .webp)
assets/images/projects/    Nabil's own project photos: <project-id>-1 / -before / -after, each in sizes -480 / -800 / -1200 (or crop width) as .jpg + .webp; see CREDITS.md
assets/images/gallery/     optimized photos that match no project (not used on the site yet)
assets/cv/                 (unused: the CV is hosted on Google Drive, see links.cv)
_source/content/           original content text (page-1..page-9; 4 and 8 intentionally do not exist)
_source/references/        skills-cards-1.jpeg (8 tool cards), skills-cards-2.jpeg (2 tool cards)
_source/photos-original/   untouched originals of Nabil's photos (1.jpeg..22.jpeg; 18-22 are screenshots of an old site design)
```

`_source/` is reference material only — never link to it from the site.

## Content rules

- **All content text must be copied exactly from `_source/content/`. Never invent copy.** The only allowed changes are the corrections listed below.
- **All content data (projects, experience, tools, contact, socials) lives in `js/data.js` and is rendered by `js/render.js`.** `index.html` holds structure only (plus static headings if needed).
- Source files contain Arabic notes for the developer (e.g. "الصفحه الاولي" = "first page", "أعلى الصفحة على اليمين" = "top right of the section", "الصورتين" = "the two images", "معاك" = "link pending from owner"). These are instructions, **not** site content.
- Section numbers in the source files (e.g. "05 — SELECTED TECHNICAL WORK", "07 / TECHNICAL STACK") are outdated; use the section numbering in **Section order** below.

### Corrections (override the source)

| Source says | Use instead |
|---|---|
| `15 Technical Projects · 5 Core Specializations` | `16 Technical Projects · 5 Core Specializations` (there are 16 projects: 4 + 4 + 3 + 3 + 2) |
| Moharb job dates | `May 2026 — December 2026` (he left; never "Present") |
| `PROFESSIONAL EXPERIENCEMAY` | `PROFESSIONAL EXPERIENCE` |

Also note missing separators in page-6 card footers: `ORGANIZATIONiSchool` = label "ORGANIZATION" + value "iSchool"; `PROFESSIONAL DEVELOPMENTMilitary Experience` = "PROFESSIONAL DEVELOPMENT" + "Military Experience"; `ACADEMIC JOURNEYClass of 2024` = "ACADEMIC JOURNEY" + "Class of 2024".

### Contact & links

- WhatsApp: **+20 101 565 7521** → `https://wa.me/201015657521`
- Email: **nabilahmedahmedali@gmail.com** → `mailto:`
- TryHackMe: `https://tryhackme.com/p/nabilahmedahmedali`
- Facebook: `https://www.facebook.com/share/1TpifK7XZJ/`
- Instagram: `https://www.instagram.com/nabiiil.ahmed/`
- CV (Google Drive, opens in a new tab): `https://drive.google.com/file/d/1zCR68T8DGh7bMXKaINAhwv6HsQgKFnvi/view`
- Location: Dubai, United Arab Emirates

These are the **only** real external links. External links open in a new tab with `rel="noopener noreferrer"`. Never put a fake or guessed link (e.g. "[حط اللينك]") in the site.

### Project photos

- `images: [{ src, width, height, type, alt, caption }]` per project in `js/data.js`; `type` is `photo`, `before` or `after`.
- `src` points at the largest size (e.g. `…-1200.jpg`); render.js derives the -480/-800 srcset for cards. The viewer loads only the largest.
- Card shows the `after` photo of a pair, otherwise the first; click opens the photo viewer.
- alt/caption describe only what is visible. Blur anything private (IDs, passwords, people on CCTV, browser tabs) before publishing.
- No photo yet: Windows & Office Licensing (waiting for a suitable photo from the owner), CCTV System Installation.

### Pending placeholders

Never ship dead `#` links. A key in `SITE.links` that is empty (`null`) is **not rendered**: its button, contact card and footer icon are hidden. Mark it with a `// TODO` comment in `js/data.js`; setting the URL shows everything again automatically.

- LinkedIn URL (`links.linkedin`): "View My LinkedIn" button, LinkedIn contact card, footer icon, and JSON-LD `sameAs` in `index.html`

## Section order

1. **Navbar** — floating centered glass pill (~72vw on desktop, ~16px from top). Brand: "NABIL AHMED" + mono subtitle "IT & Network Support" (page-1). Links: About / Work / Experience / Stack / Contact + a "Hire Me" button to `#contact`. Active link highlighted on scroll; more solid after 50px of scroll. Mobile: hamburger opening a full-screen menu with staggered links. Anchor scrolling via Lenis with a navbar offset.
2. **Hero** (page-1) — availability label, specialty line, name, intro, "Connect. Secure. Support.", Cisco IOS **terminal** with the exact command sequence from page-1 ending in `[OK] Configuration Saved.` and the "SYSTEM ONLINE" status (green dot). Bottom bar: `DUBAI, UAE · 2+ YEARS OF EXPERIENCE · NETWORKING · IT INFRASTRUCTURE`.
3. **01 What I Do** (page-2) — "I Can / Troubleshoot. / Secure. / Optimize." + description.
4. **02 About** (page-3) — headline, intro paragraph, 3 numbered pillars. Uses Nabil's photo.
5. **03 Selected Technical Work** (page-5) — counter "16 Technical Projects · 5 Core Specializations" (top right), 5 categories, 16 projects with title, description, tags.
6. **04 Experience & Education** (page-6) — 4 entries (Moharb, iSchool, Military Intelligence Authority, Menoufia University), each with counter "0X / 04", label, dates, role, place, description, tags, side card.
7. **05 Technical Stack** (page-7 + the two reference screenshots) — heading "Tools I Actually / Work With.", description, tool cards, bottom tags `NETWORKING · IT SUPPORT · CYBERSECURITY · SYSTEM ADMINISTRATION · TROUBLESHOOTING`.
8. **06 Contact** (page-9) — "OPEN TO NEW OPPORTUNITIES", "Let's Connect. / Let's Make IT Work.", paragraph, buttons (WhatsApp, CV, LinkedIn), direct contact details.
9. **Footer** (page-9) — "CONNECT. SECURE. SUPPORT." + socials: WhatsApp, Facebook, Instagram, LinkedIn, TryHackMe.

### Tool cards (from `_source/references/`, copy exactly)

| Category | Tool | Details | Icon in screenshot |
|---|---|---|---|
| NETWORKING | Cisco IOS | Routing · Switching · VLANs | network |
| CORE | Windows Server | Backup · Administration · Services | server |
| ADMINISTRATION | Active Directory | Users · Groups · GPO | users |
| CORE | Microsoft 365 | Outlook · Teams · User Support | monitor |
| SECURITY | Fortinet | Firewall · Network Security | shield-check |
| IT SUPPORT | TeamViewer | Remote Access · Troubleshooting | headphones |
| RECOVERY | Hiren's BootCD | Data Recovery · System Rescue | hard-drive |
| SURVEILLANCE | CCTV & NVR | IP Cameras · Configuration | cctv |
| OS SUPPORT | Windows & macOS | Configuration · Deployment · Troubleshooting | monitor |
| NETWORK DIAGNOSTICS | Network Diagnostic Tools | Ping · Traceroute · Nslookup | network |

Icon names are Lucide equivalents. The screenshots show content only — restyle them in this site's design system.

## Design rules

- **Dark mode only.**
- Palette (define as CSS variables in `base.css`):
  - background `#05070D`
  - surface `#0B1220`
  - surface-2 `#0F1A2E`
  - navy `#0A1F44`
  - primary blue `#1E6BFF`
  - accent cyan `#38BDF8`
  - text `#E6EDF7`
  - muted `#8B98AD`
  - border `rgba(56,189,248,0.12)`
  - status green `#22C55E`
- Fonts: **Space Grotesk** for headings and body; **JetBrains Mono** for labels, numbers, tags and the terminal (Google Fonts).
- Theme: modern IT / network / cybersecurity. Subtle grid background, glowing network-node feel, glassy cards with thin borders. **Premium and clean, not neon-cheesy.**

### Design reference (look & feel only)

https://mohamed-hisham-portfolio-kappa.vercel.app/ — **do not copy its content or layout 1:1.** Borrow its visual language:

- very dark background with soft ambient radial glows
- thin-border glass panels
- floating centered pill navbar
- huge headings where the second line is outlined text (transparent fill + stroke)
- small mono labels with section numbers
- smooth reveal-up animations

Nabil's site must still feel like its own: IT / network theme, blue identity, terminal and network-node motifs.
