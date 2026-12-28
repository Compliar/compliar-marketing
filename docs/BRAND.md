# Compliar brand style guide

This sheet is the source of truth for the marketing site. The app at
app.compliar.co.uk lives in another repository and should follow the same
rules.

## Wordmark

Write the product name as **Compliar** in sentence case, everywhere.

- Header, footer, titles, body copy, alt text and structured data: Compliar
- Do not write COMPLIAR, compliar, or CompliAr
- The registered company name stays **COMPLIAR LTD**, as on Companies House
- The orange C mark sits to the left of the wordmark
- The header badge reads **FIRE · SECURITY · ELECTRICAL**

## Colour

Core palette:

| Role | Hex | Use |
| --- | --- | --- |
| Navy | `#1B2430` | Header, dark bands, body ink |
| Orange | `#E07B39` | Primary buttons, the C mark, accents |

Supporting colours already used on the site:

| Role | Hex |
| --- | --- |
| Navy deep | `#141B24` |
| Navy raised | `#232E3D` |
| Hero ground | `#0B1220` |
| Cream | `#F7F5F0` |
| Cream raised | `#EFEBE2` |
| Muted text | `#5C6773` |
| Muted on navy | `#9CA8B8` |
| Line | `#E4E0D8` |
| Line on navy | `#33404F` |
| Orange deep | `#C4611F` |
| Orange tint | `#FBE9DB` |
| Orange on navy | `#F6C3A2` |
| Good / ticks | `#3F8F5F` |
| C mark | `#CF6225` |
| C mark highlight | `#E6A98A` |
| Favicon ground | `#192C30` |

Theme colour for browser chrome is `#1B2430`.

## Typography

- Body: Inter, weights 400, 500, 600, 700
- Display headings: Oswald, weights 500 and 700, uppercase
- Homepage hero heading: Inter, sentence case, so the outcome stays readable
- Figures, badges and prices: IBM Plex Mono

## The three trades

Always name them in this order:

**fire, security and electrical**

- Header badge: FIRE · SECURITY · ELECTRICAL
- Homepage trade cards follow the same order: fire, then security, then electrical
- Category phrase: **job management software for fire, security and electrical contractors**

Use that phrase in titles, meta descriptions and structured data. Do not
describe Compliar as compliance software.

## Tone of voice

- UK English
- Plain, specific, short sentences
- Trade vocabulary where it helps: loop, zone, RAMS, CIS, retention, ARC
- No hype, no customer logos.
- Competitor names are allowed only on the /compare/ pages, stated factually. Everywhere else, the only accounting package named is Xero.
- Real testimonials are allowed once they exist. Invented testimonials never are.
- No “guarantee” wording and no compliance claims
- Smaller and medium firms can be the angle; never say Compliar is only for them
- Never mention an early-adopter offer
- Prices stay as published, plus VAT
- First person (“I”) only in founder sections
- “We” for the company everywhere else
- Keep one responsibility note per page, near the records: Compliar keeps the
  records; competent engineers and the scheme remain responsible for the work
  and the certificates

## Copy rules

- Lead with the outcome and who it is for
- Footer line: “One app for the whole job, from quote to invoice.”
- Primary action: Start free trial, to `https://app.compliar.co.uk/signup?plan=trial`
- Secondary actions: Book a demo, See how it works, See pricing
- On the certificates only pages the button says Sign up and goes to
  `https://app.compliar.co.uk/signup?plan=certs`. Always give the plan in the
  link, so nobody starts the wrong kind of account
- One free trial and one set of free certificates for each business
- The log book only account has no online sign-up: its button is Book a demo
- Certificates only prices, limits and terms must match the app
  (`src/lib/cert-credits.ts` there) and section 3C of `/terms/`
- Certificates and log books keep their own branding, templates, wording and
  layout. Do not restyle those pages from this sheet beyond site-wide chrome
  that already exists

## What this sheet does not cover

Search Console and the app sign-in screen need work outside this repository.

## Social pages

- LinkedIn: https://www.linkedin.com/company/compliar-uk/ (never /company/compliar,
  which is a different company)
- Facebook: https://www.facebook.com/compliar
