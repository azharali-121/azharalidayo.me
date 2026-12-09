# Azhar Ali Portfolio

**Live site:** https://azharalidayo.me
**Repository:** https://github.com/azharali-121/azharalidayo-portfolio

The official portfolio website for Azhar Ali — Software Developer and Cybersecurity Specialist —
showcasing skills, projects, and professional information. Deployed as a static site on GitHub
Pages via the `CNAME` file in this repo.

## Features

- Five pages: home, projects, skills, security lab (an interactive breach-simulation demo), and
  contact
- A 400 ms WebGL ribbon entrance in the homepage hero, with reduced-motion support
- PWA-installable via `manifest.json`, with real per-size icons in `assets/icons/pwa/`
- Working contact form ([formsubmit.co](https://formsubmit.co), with real-time client-side
  validation and a honeypot field)
- `prefers-reduced-motion` support

## Security posture (accurate as of this rewrite)

This is a static site hosted on GitHub Pages — there is no server-side code, so anything that
needs a server to be meaningful (CSRF validation, rate limiting, custom response headers) isn't
achievable here without adding a real backend or moving to a host that supports one (e.g. a
Netlify/Vercel serverless function, or a VPS).

What's actually in place today:

- **Content-Security-Policy** via `<meta http-equiv>` on every page — meta-tag CSP is genuinely
  enforced by browsers (unlike `X-Frame-Options`, which browsers silently ignore when set via
  `<meta>` rather than a real HTTP header).
- **Client-side input handling** (`js/input-sanitizer.js`) that escapes user input before any DOM
  insertion.
- **Contact form spam mitigation**: a honeypot field plus formsubmit.co's own server-side
  filtering, and a client-side submit cooldown (a UX safeguard against double-clicks, not a
  security control).

What used to be claimed here and has been removed, either because it didn't do what it said or
because the file implementing it was never actually loaded by any page:

- A "CSRF token" system that generated a token into `sessionStorage` and then validated it against
  that same `sessionStorage` value — the same browser checking itself proves nothing.
- A "rate limiting" feature whose enforcement code (`RateLimitManager`) was never actually defined
  anywhere in the repo; every real submission attempt threw a `ReferenceError`.
- `.htaccess` / `security-headers.conf`, which declare real Apache directives (`Options -Indexes`,
  security headers) but are inert here — GitHub Pages doesn't read `.htaccess` at all. (Directory
  listing *is* blocked in practice, but only because GitHub Pages never serves directory indexes
  for any site, not because of anything in this repo.)
- A "Core Web Vitals monitoring" / Sentry error-tracking setup (`js/production-config.js`,
  `js/error-tracking.js`) that looked like real, working telemetry code - and would have been, but
  neither file was ever referenced by a `<script>` tag on any of the five pages, so none of it ran.
  Removed rather than wired up, since re-adding real monitoring is a deliberate choice, not a bug
  fix.
- A CSRF test suite (`csrf-test-suite.html`) that tested a local mock copy of the token logic, not
  the site's real code.

`js/backend-example.js` remains in the repo as reference Node/Python/PHP snippets for anyone who
wants to stand up a real backend later — it isn't loaded by any page either, but it's kept because
it's clearly labeled as reference material rather than presented as active functionality.

## Accessibility

- Every page has one `<h1>`, a `<main>` landmark, and a skip-to-content link.
- Global focus-visible styling for keyboard navigation.
- Respects `prefers-reduced-motion`.

This hasn't been through a full WCAG audit, so "compliant" isn't claimed here — the above are the
specific things that have been verified.

## Folder structure

```
/
├── assets/
│   ├── documents/       # Resume PDF
│   ├── icons/pwa/       # Per-size PWA icons (see manifest.json)
│   ├── images/          # Photos, project screenshots, etc.
│   ├── styles/          # Source CSS: base/, components/, layout/, min/ (build output)
│   └── scripts/         # Site-wide JS (main.js, performance.js, accessibility.js, etc.)
├── js/                  # Feature-specific scripts (contact form, security-lab demo, etc.)
├── index.html, projects.html, skills.html, security-lab.html, contact.html
├── manifest.json        # PWA manifest
├── sitemap.xml, robots.txt
└── .well-known/         # security.txt
```

## Development

No install is required to just view the site — it's plain HTML/CSS/JS. The build step only
matters if you're editing CSS:

```bash
npm install
npm run build:css   # rebuilds assets/styles/min/main.min.css from base/ + components/ + layout/
npm run serve        # local server at http://localhost:8080
```

`assets/styles/min/main.min.css` is the file every page actually `<link>`s — it's a checked-in
build artifact (GitHub Pages has no build step of its own), so **run `npm run build:css` and
commit the result** after editing anything under `assets/styles/`.

### Adding a project

1. Add the image to `assets/images/projects/`.
2. Add a `.project-card` block to `projects.html` (see the existing cards for the markup pattern).

### Modifying JavaScript

Site-wide behavior lives in `assets/scripts/`; feature-specific scripts (contact form, security-lab
demo, easter eggs, etc.) live in `js/`. Every script is loaded directly via `<script src>` — there's
no JS bundling step currently wired up in production (a `build:js` script exists in
`build-scripts/` but its bundle definitions don't match what's actually loaded page-to-page; treat
it as a starting point for a future bundling pass, not something to run and deploy as-is).

## Deployment

This site deploys via GitHub Pages: push to `main`, GitHub Pages serves the repo root directly
(see `CNAME` for the custom domain). There is no separate build/deploy step — whatever's committed
is what's live, which is why `assets/styles/min/main.min.css` must be rebuilt and committed after
CSS changes.

---

**Built by Azhar Ali**
© 2026 Azhar Ali. All rights reserved.
