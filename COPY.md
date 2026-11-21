# xSAR copy style guide

Dev reference for user-facing copy. Shared chrome is duplicated across all pages — apply every chrome change in all files.

## Messaging (every page)

- Firmly blue team. Defence, not offence.
- “I don't break in. I find the doors before someone else does.”
- A **Red Team Penetrator** is a real attacker, explained in the same breath so laypeople are not left guessing. Repeat the term, with that short definition, on Home and How I work.
- Nothing touches their systems without written permission.
- Never imply “I looked at your site and found a hole.”
- Essential Eight is ASD's baseline, described in plain English.
- Stats only if verified. The approved figure is: average reported cybercrime loss **A$55,400 per small business** and **A$141,300 per medium business** (ASD Annual Cyber Threat Report 2025–26). Name the source on the page.
- Hook, if used: “You don't have to be a target to be a victim.”
- Australian English. Local human in Toowoomba, not a call centre.
- xSAR means **Search Assess Respond**, never Rescue or Response.
- The **X** is the unknown: the threat you can't see yet.
- Leave `[phone]`, `[ABN]` and `[insurance details]` as visible placeholders until Charlie supplies the real values. Do not invent them.
- Commercial prices belong on Services. Do not present the Lab as a philanthropic pitch on the paid-services pages.

## Brand and HTML

- Home `<title>`: `xSAR — Search Assess Respond`; subpages: `xSAR — Services`, `xSAR — How I work`, `xSAR — About`, `xSAR — Contact`, `xSAR — Lab`, `xSAR — Progress`, `xSAR — Open Source`, `xSAR — Supporters`, `xSAR — Privacy`, `xSAR — Responsible disclosure`.
- `<html lang="en-AU">` on all pages.
- `og:image` path: `https://xsar.com.au/images/xsar-logo.png` (lowercase filename).
- Home `og:url`: `https://xsar.com.au/` (canonical home; do not also promote `/index.html`).
- Logo in the header goes Home. Primary nav, in this order: Services · How I work · About · Contact · Lab.
- Brand strip at the top of the navigation on every page: **X** the unknown · **S** Search · **A** Assess · **R** Respond. The blue-team answer to red-team attacks.
- Footer: Services · How I work · About · Contact · Lab · Progress · Open Source · Supporters · Privacy · Disclosure.
- Footer copyright: `© 2026 xSAR, Toowoomba, Queensland. Search, Assess, Respond.` plus the ABN placeholder. Do not describe the practice as “a philanthropic project” in the footer.

## Lab pages

- Progress, Open Source and Supporters are Lab pages. Keep their existing URLs.
- Each should open with: “This is part of xSAR Research. For defensive security services, see Services.”
- SES geography rules still apply on Lab pages:
  - Use full names: **Queensland and the Northern Territory**
  - Do not use abbreviations (`QLD`, `NT`) in body copy
  - First mention per page: **emergency services and the State Emergency Service (SES)**
  - Later mentions: **the SES** or **emergency services and the SES**
  - Use singular **State Emergency Service**, not “State Emergency Services”
- Supporters is a thank-you for help with the research and the email hosting, not a fundraising pitch in the primary nav.

## Hyphenation and terms

- **human-in-the-loop** — hyphenated, no quotes
- **multispectral** — one word
- **bushfires** — one word (site-wide standard)
- Australian English: honour, centre, organisation
- Licence: **AGPL-3.0** / **GNU Affero General Public License version 3.0** in formal first mention

## Contact

- Visible email: `charlie@xsar.com.au`
- Security contact: `security@xsar.com.au`, published in `/.well-known/security.txt` with `Canonical` and `Policy`.
- Form default subject: `xSAR website: free chat`
- Always include the password warning: don't send passwords, recovery codes, private keys or copies of ID.
