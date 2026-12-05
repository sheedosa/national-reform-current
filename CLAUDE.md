# Notes for whoever edits this site next

Site of التيار الوطني الإصلاحي (National Reform Movement). Arabic is the main page (`/`), English is `/en/`.
Edit `src/index.html`, run `python3 build.py`, push to `main` **and** `gh-pages` (Pages serves `gh-pages`).

## Evidence rule
No change on taste alone. Each change names a published standard or a measurement taken on this site.
Charter wording and the biography are the client's text: do not rewrite them without the client's say.

## Audit of 29 November 2026 (measured at 320, 390 and 1280px, Arabic and English)
- Contrast (WCAG 2.2 AA, 1.4.3): header links over the hero's orange glow measured 2.56–4.27:1. Fixed with a dark scrim at the top of the hero; no text now measures below AA.
- Tap targets (WCAG 2.5.8): none under 44px.
- Horizontal overflow: 0px at every width.
- Headings: one h1, h2 per section, h3 beneath; no skipped levels.
- Reduced motion: 0 hidden elements. JavaScript off: all content visible.
- If `main.js` fails to load, content used to stay hidden; an inline 4-second fallback now shows it.
- Open mobile menu now makes the page behind it inert (keyboard and screen readers stay in the menu).
- External links announce "opens in a new tab" to screen readers (WCAG technique G201).
- Removed the decorative scroll-mouse icon (opinion, not evidence).
- English prose reads at about US grade 13 (7 sentences over 25 words). Left as is: it mirrors the client's Arabic charter.

## Waiting on the client
- Contact email: set `EMAIL` in `build.py` and rebuild. That switches on the message form (sent through FormSubmit; the first message triggers a one-time activation email the owner must click) and shows the address. Until then the form is hidden and the contact section shows only the social accounts.
- Custom domain (then replace the github.io address in `src/index.html`, `build.py`, `robots.txt`, `404.html`).
- Confirm which Facebook link is personal and which is the movement's (set from message order, 5 Dec 2026; neither could be opened).
- Africa Press item: headline taken from the link, page not opened. Le Pont "sortie de crise" item: date not confirmed.
- His role: Le Pont de Genève (2 Dec 2026) says he "préside" the movement; the site states no role until the client asks.
- Press archive items after no. 8, plus date and details for Le Pont de Genève.
- Original logo file (current one is cropped from a screenshot).

## Not done
No test with real users yet. Recommended: 3 to 5 people, on their own phones, finding the principles and the press archive while someone watches.
