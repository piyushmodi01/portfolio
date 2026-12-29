# Piyush Modi, portfolio

Portfolio of Piyush Modi, a senior product designer in Sacramento. Live at **[piyushmodi.com](https://piyushmodi.com)**.

The site shows selected case studies, a scroll-drawn career timeline and a short About page. It is built to read well on a phone first, in dark and light themes.

## Case studies
- **Singularity**: a design system that designers, developers and AI all build with.
- **MATLAB plot viewing** (MathWorks): a usability redesign that took feature discovery from 1 of 7 engineers to 7 of 7.
- **Form builder** (Deloitte): a no-code government form platform, live in 5+ US state programs.

## How it is built
Plain HTML, CSS and JavaScript. No framework, no build step on the server, no dependencies, so there is nothing to patch and nothing to attack.

- Pages are static files: `index.html`, `work.html`, `about.html`, `resume.html` and three case studies in `work/`.
- Scroll animation, the hero sky and the career timeline are small vanilla JS modules (`hero.js`, `journey.js`, `landing.js`, `case.js`).
- Case-study videos are H.264, 1280 px wide, with a loading spinner, a pause button and autoplay only when 35% visible.
- Dark and light themes follow the visitor's setting and can be switched in the header. Add `?static` to any URL to turn off scroll animation.
- Fonts are self-hosted (Geist). Colour, spacing and type come from a small set of CSS tokens.

## Search and AI discovery
- A canonical URL, Open Graph and Twitter tags on every page.
- Structured data (JSON-LD) for the person, pages, case-study articles and breadcrumbs.
- `sitemap.xml`, `robots.txt` that welcomes search and AI crawlers, and an `llms.txt` summary for AI assistants.

## Run it locally
Open `index.html` in a browser, or serve the folder with any static server:

```
python3 -m http.server 8080
```

## Deploy
Hosted on Vercel as a static site. `vercel.json` turns off any framework and build step and adds security headers.

## Contact
[piyushmodi01@gmail.com](mailto:piyushmodi01@gmail.com) · [LinkedIn](https://www.linkedin.com/in/piyushmodi01)

Design and copy are mine. Please don't copy the case studies or the artwork.

## Licence

Copyright (c) 2026 Piyush Modi. All rights reserved. The design, theme, code, copy and images of this site may not be copied, modified or reused without written permission. See [LICENSE](LICENSE). Singularity, the design system under `singularity/`, is separate and open: MIT for code, CC BY 4.0 for docs.
