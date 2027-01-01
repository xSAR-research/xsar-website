# xSAR copy style guide

Dev reference for user-facing copy. Shared chrome is duplicated across all pages — apply every chrome change in all files.

## Messaging (every page)

- Firmly blue team. Defence, not offence.
- Theme: “I think like an attacker so you don't have to meet one.”
- “I don't break in. I find the doors before someone else does.”
- A **Red Team Penetrator** is a real attacker, explained in the same breath so laypeople are not left guessing. Repeat the term, with that short definition, on Home and How I work.
- Nothing touches their systems without written permission. Since 1 January 2027 this is said once per relevant page, in the consent block near the bottom.
- Never imply “I looked at your site and found a hole.”
- Essential Eight is ASD's baseline, described in plain English.
- Stats only if verified. The approved figure is: average reported cybercrime loss **A$55,400 per small business** and **A$141,300 per medium business** (ASD Annual Cyber Threat Report 2025–26). Name the source on the page.
- Hook, if used: “You don't have to be a target to be a victim.”
- Australian English. Local human in Toowoomba, not a call centre.
- xSAR means **Search Assess Respond**, never Rescue or Response.
- The **X** is the unknown: the threat you can't see yet.
- Phone is **0492 585 723**, linked with `tel:+61492585723`. ABN is **64 471 365 583**. Do not mention insurance on the site until Charlie supplies a line to add.
- Commercial prices belong on Services. Do not present the Lab as a philanthropic pitch on the paid-services pages.
- Avoid hoodie-hacker imagery, exploit names, “we hack you” wording, client logos, and claims about any company's systems.
- Home includes “How a break-in actually happens”: four plain steps (quiet entry, weeks unnoticed, data copied, systems locked), each paired with “what xSAR checks to stop it.”
- How I work includes “Think like an attacker, act like a guard”, the scam test (“If anyone says they've found a hole and wants paying to tell you, that's extortion. Legitimate security work asks first.”), and “Attackers work 24/7. A business that only watches Monday to Friday is unwatched every weekend.” Keep the honest limit: xSAR does not offer 24/7 incident response.
- Lab has a “Demo lab” section marked coming soon: a future video on Charlie's own vulnerable test site, never a client's.
- About states: “45 years in tech, including how attackers think. I use it only for defence.”

## Brand and HTML

- Home `<title>`: `xSAR — Search Assess Respond`; subpages: `xSAR — Services`, `xSAR — How I work`, `xSAR — About`, `xSAR — Contact`, `xSAR — Lab`, `xSAR — Progress`, `xSAR — Open Source`, `xSAR — Supporters`, `xSAR — Privacy`, `xSAR — Responsible disclosure`.
- `<html lang="en-AU">` on all pages.
- `og:image` path: `https://xsar.com.au/images/xsar-logo.png` (lowercase filename).
- Home `og:url`: `https://xsar.com.au/` (canonical home; do not also promote `/index.html`).
- Logo in the header goes Home. Primary nav, in this order: Home · Services · How I work · About · Contact · Lab · Progress · Open Source · Testimonials (same items in the mobile burger menu).
- Brand strip at the top of the navigation on every page: **X** the unknown · **S** Search · **A** Assess · **R** Respond. The blue-team answer to red-team attacks.
- Footer: Home · Services · How I work · About · Contact · Lab · Progress · Open Source · Testimonials · Supporters · Privacy · Disclosure.
- Footer copyright: `© 2027 xSAR, Toowoomba, Queensland. Search, Assess, Respond. ABN 64 471 365 583.` Do not describe the practice as “a philanthropic project” in the footer.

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

## Services and pricing (from 1 January 2027)

No "from" prices are published. The services stay listed, and the call to action is the free review: the free 10-minute chat and public-info check. Charlie will discuss pricing later, directly with the client.

- Free 10-minute chat and public-info check (outside-view check) — Free
- Free 'is this a scam?' email check — Free
- Scoped review, Essential Eight Maturity Level 1 assessment, Microsoft 365 / Google Workspace review, secure code / dependency review, monthly re-check, half-day tabletop workshop, partner / referral — listed without a price

## Permission wording (from 1 January 2027)

Written permission is still required before any hands-on work. Say it once per relevant page, warmly, in the "We do nothing without your explicit consent." block near the bottom (Home, Services, How I work, About). Don't repeat "signed scope" or "written permission" through the body copy.
