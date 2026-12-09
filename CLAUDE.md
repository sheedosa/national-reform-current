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

## Design pass of 6 December 2026 (spec and numbers: see git history of this note)
Measured at 320, 390, 768, 1100, 1280 and 1440px, Arabic and English, by a research agent; applied by a second agent; re-checked by the lead.
- Buttons: one family. 44px in the header, 52px everywhere else, 56px for the CV row. Solid white = the main action of a view (orange on hover); outline = everything else. Orange is never a button's resting fill (it belongs to the motto pill, numerals, rules and dots).
- Radius scale: 8px (fields), 14px (form, CV, photo), 999px (things you press, the motto), 50% (logo, dots). Nothing else.
- Panels: only the message form is a boxed panel. Principles are a numbered list, approach topics are heading+prose rows, the press archive is an index (outlet and date in their own column from 900px), social groups are ruled, not boxed.
- Motion budget: keep the hero drawing, slogan progress, word-by-word quote, header hide/show, one 0.45s fade per block (23 blocks). No per-child stagger, heading wipes, hover movement on non-links, hero text fade, or hexagon parallax. Hexagon artwork is in the hero only.
- Fixed defects: Arabic mobile menu was 17.6px vs 28.8px in English; CV row had no visible focus ring; English h1 wrapped to 3 lines; "Reconciliation" overflowed its column; hero text faded to 3.44:1 while on screen; menu links landed 168px down instead of 84px (offset applied twice with Lenis).
- Not verified: real phones and in-app browsers, screen readers, 200% zoom.

## Waiting on the client
- Domain: the registered domain is `inrm.ly` (letter i; `lnrm.ly` with an L does not exist). Connected 9 Dec 2026: `DOMAIN = "inrm.ly"` in `build.py` writes `CNAME` and every address. To go back to the github.io address, set `DOMAIN = ""` and rebuild.
- Email `info@inrm.ly` is shown in the contact section. On 9 Dec 2026 the domain had no mail (MX) records, so the mailbox could not receive mail yet.
- English spelling of his name is "Nasser Alsanusi" everywhere (owner's decision, 9 Dec 2026, to match his X and TikTok handles). Real headlines from other outlets and the historical terms "Senussi zawiya" / "Senussi heritage" keep their own spelling. His address `alsanusi@inrm.ly` (`PERSONAL_EMAIL` in `build.py`) is shown with his personal accounts; the mailbox must be created.
- Message form: set `FORM_ON = True` in `build.py` once the mailbox works (sent through FormSubmit; the first message triggers a one-time activation email the owner must click).
- Confirm which Facebook link is personal and which is the movement's (set from message order, 5 Dec 2026; neither could be opened).
- Africa Press item: headline taken from the link, page not opened. Le Pont "sortie de crise" item: date not confirmed.
- His role: Le Pont de Genève (2 Dec 2026) says he "préside" the movement; the site states no role until the client asks.
- Press archive items after no. 8, plus date and details for Le Pont de Genève.
- Original logo file (current one is cropped from a screenshot).

## Not done
No test with real users yet. Recommended: 3 to 5 people, on their own phones, finding the principles and the press archive while someone watches.
