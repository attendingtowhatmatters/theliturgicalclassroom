# The Liturgical Classroom (Adam Bond's eBook sales site)

Static site for theliturgicalclassroom.com: `index.html` (long-form sales page), `thanks.html` (after purchase), `review.html` + `review.js` (reader reviews), `foursoils/index.html` (interactive Four Soils Room Audit, Appendix A), `book.css` on top of `styles.css` (copied from attendingtowhatmatters.com; its DESIGN.md describes the look: navy board, white paper, sky mats, Permanent Marker notes, red only for the myth). No build step. Pushing to `main` publishes through `.github/workflows/pages.yml`, which copies only the public site files; a new file the page needs must be added to its copy step.

Adam Bond is not a programmer and works through Claude. Report in plain language with screenshots; skip code jargon.

## Rules

- **Before starting, and again before publishing:** `git pull --rebase`.
- **Preview locally** (`python3 -m http.server 8767` in this folder) and check computer and phone width before showing Adam.
- **Publish only when Adam says "publish."** Pushing to `main` publishes in about a minute; check with `gh run list --limit 1`, then confirm the live page.
- **Never invent facts:** no testimonials, reviews, sales figures or prices Adam hasn't given. Wording comes from his book (*The Liturgical Classroom*, EPUB in his Dropbox) or from him. The page follows the *flow* of realgrowthos.ai but must never copy its text or look.
- **Never put the EPUB (or any paid file) in this repository.** The repo is public. The book is sold and delivered by Payhip (product `FUrHi`); every buy button has class `payhip-buy-button` and `data-success-url` pointing to `thanks.html`.
- **Pricing:** $4.99 launch price, regular price $14.99 (shown struck through). When Adam moves to $14.99, update every button and the "Special price" line, and remove the struck-through price. No refunds: "all sales are final".
- **Reviews:** `review.html` posts to a Google Apps Script in Adam's account (`scripts/review-email.gs`; URL goes in `ENDPOINT` in `review.js`). Reviews are never shown automatically; add one to the page only when Adam forwards it and the reader gave permission.
- **Domain:** DNS is in Adam's GoDaddy account; he makes DNS changes himself, guided step by step.
- **If a publish run fails** with "No artifacts named \"github-pages\"" (a GitHub glitch seen 2026-12-14, not a page problem): wait a minute and start a fresh run with `gh workflow run pages.yml --ref main`; a plain re-run may fail again.
