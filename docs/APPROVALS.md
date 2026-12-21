# Launch approvals

Everything on this site comes from material Route44 already publishes on
route44.ca (crawled December 2026) or from Route44's public listings. Nothing
was invented: no clients, results, budgets, dates, prices, inventory figures,
awards or history.

Reusing published material in a new design still needs sign-off before the
site goes public. **Do not set `SITE_INDEXING=enabled` or point route44.ca at
this build until every item marked Blocking is approved.**

Each item says where it lives in the code, so approving or removing it is a
small change. `docs/CONTENT.md` explains how to edit content.
`docs/asset-sources.json` records, for every image in `assets/`, the original
route44.ca file it came from and the pages that published it.

| # | Item | Status | Blocking |
|---|------|--------|----------|
| 1 | Client photography in the portfolio | Needs Route44 confirmation | Yes |
| 2 | Client logo marquee | Needs Route44 confirmation | Yes |
| 3 | Testimonial attribution | Needs Route44 confirmation | Yes |
| 4 | Team roster, roles and portraits | Needs current-roster check | Yes |
| 5 | Office addresses (Florida, Bradford postal code) | Conflicting public records | Yes |
| 6 | Privacy policy | Needs legal review | Yes |
| 7 | Email delivery domain (Resend DNS records) | Needs DNS approval | Yes, for the form |
| 8 | Concept renders shown in the portfolio | Needs Route44 confirmation | Yes |
| 9 | Images that may not be real photos | Needs Route44 confirmation | No (labelled or excluded) |
| 10 | Excluded images (AI-generated, supplier) | Replacement photos wanted | No |
| 11 | Wrap-template download links | Needs Route44 confirmation | No |
| 12 | Company facts, figures and copy | Needs Route44 confirmation | No |
| 13 | Hero reel footage | Replacement footage wanted | No |

---

## 1. Client photography in the portfolio — Blocking

`content/projects.ts` holds 48 portfolio entries grouping the brand photography
Route44 publishes on its XM Production, Print Production, Brand Packaging,
Design, Vehicles and Our Team pages. Brands are named only because they are
visible in the photos. Captions describe only what is visible.

**Needed:** Route44 confirms, per brand, that it may show this work in its
portfolio under the brand's name (many agency and client contracts restrict
this). Remove any entry that isn't cleared: its page, sitemap entry, share
image and links go with it. If the slug is also used on the homepage
(`featuredProjectSlugs`, `HERO_SLUGS`) or in a service's `relatedProjects`,
the build stops with an error naming it, so nothing ships with a dead link.
The `source` field on each entry records where on route44.ca the photos came
from.

The **featured** entries (homepage and top of `/work`) are the most visible.
Clear these first: Prime Video Beast Games prize cube, Casa Bacardí, Kraft
Heinz parade float, SiriusXM Get Closer barn, RBC Training Ground, Xbox Game
Pass ice hut, Cottage Springs, Gay Lea Milk & Cookie Delivery Co.

## 2. Client logo marquee — Blocking

`content/clients.ts` lists the 20 logos from the route44.ca "Our Work" logo
wall: Bacardí, adidas, Appleton Estate, Audi, Coca-Cola, Corona, Cottage
Springs, Kraft Heinz, Land Rover, McCain, Michelob ULTRA, RBC, Rogers,
Samsung, Sephora, SiriusXM, Skip, Stella Artois, TD and Volvo. Showing a logo
implies a client relationship and uses the brand's trademark.

**Needed:** Route44 confirms each brand is a current or past client and that
the logo can be shown. Delete the entry and its file in `assets/clients/` for
any brand that isn't cleared.

## 3. Testimonial attribution — Blocking

`content/company.ts` → `testimonials`. The quote is reproduced word for word
from route44.ca, attributed to **Chris Edwards, CEO, Campari Group**. We found
no public record confirming that title.

**Needed:** Route44 confirms the quote is genuine and approved for reuse, with
the correct name and title. If it can't be confirmed, delete the entry. The
homepage testimonial section is not rendered when the list is empty.

## 4. Team roster, roles and portraits — Blocking

`content/team.ts` (27 people) and `assets/team/`, from route44.ca/our-team.
The founder lines in `content/company.ts` → `founder` come from the same page.

**Needed:** confirm the current roster and titles, and that every person
shown agrees to their name and portrait being published. Staff email
addresses are deliberately not published. People without a portrait are
shown as an initials plate.

## 5. Office addresses — Blocking

`content/locations.ts`:

- **Route44 Florida.** route44.ca lists *3341 W McNab Road, Pompano Beach, FL
  33069*. Public business filings show *2901 Gateway Dr*. The site uses
  route44.ca's address. Confirm which one is current and receives visitors.
- **Route44 HQ postal code.** route44.ca shows *L3Z 4C6*. Other listings for
  819 Canal Rd, Bradford show *L3Z 2A6*. Confirm the correct code. It appears
  in the footer, map cards, schema.org data and the closing call to action.
- **Route44 North.** route44.ca's facilities page mentions a secret northern
  wood shop with no address. The About page shows it as "Location:
  classified", and the homepage still says 3 locations (Route44's own figure).
  Confirm this is how Route44 wants it presented.

Only the HQ map pin uses address-level coordinates (from Route44's own Google
Maps link). The Vancouver and Florida pins are placed at city level, and the
schema.org data carries no coordinates for them.

## 6. Privacy policy — Blocking

`app/privacy/page.tsx` describes what the site actually does: inquiries are
emailed through Resend (a US-based processor), there is no database, no
analytics or advertising cookies, one `sessionStorage` flag for the intro
animation, in-memory rate-limit counters and the hosting provider's standard
logs.

**Needed:** legal review against PIPEDA and the laws of the provinces and
states Route44 serves. Update the policy if analytics, a CRM or another
processor is added. Update `LAST_UPDATED` whenever the text changes.

## 7. Email delivery domain — Blocking for the inquiry form

The form sends through Resend from `CONTACT_FROM_EMAIL`
(default `web@route44.ca`). Resend only sends from a verified domain, which
means adding SPF and DKIM records (and ideally DMARC) to route44.ca DNS. That
DNS change needs Route44's approval and was **not** made.

Until it is approved and `RESEND_API_KEY` is set, the form never pretends to
succeed. It reports that online sending is unavailable and offers
info@route44.ca instead. See `docs/DEPLOYMENT.md` § Email.

## 8. Concept renders in the portfolio — Blocking

Some images are 3D concept renders or on-screen designs, not photos of built
work. Each has `kind: 'render'` in the content files and shows a "Render"
label wherever it appears. They are in the Gay Lea Milk & Cookie Delivery Co.,
Aperol, Corona, Pirelli 22' event trailer and Big Wave beach-bar entries, the
22' Event Trailer rental, two service illustrations (`content/services.ts`) and
one production-stage image (`content/process.ts`).

**Needed:** confirm each concept may be published. Unbuilt concepts
are often confidential to the client.

## 9. Images that may not be real photos — not blocking

These are shown as photos, but they may be composites or renders:

- **BioGaia counter display** (`biogaia-counter-display`). It may be a
  render. If so, add `kind: 'render'` to its media entry.
- **Best Buy event cubes** (`best-buy-event-cubes`, also the Event Cubes
  rental). One image may be a composite.
- **Big Rig** rental photo. Only a low-resolution copy exists, so it looks
  soft at large sizes. A better original is wanted.
- **Corona beach-bar cover** (`corona-beach-bar`, figure 01). The only copy
  is a 597px Instagram export with Instagram's "tagged people" icon baked into
  the lower-left corner. The bottom 45px were cropped off to remove it. The
  original file is wanted.
- **Cover resolution in general.** Most portfolio images exist only as the
  1500px copies published on route44.ca. Case-study heroes run full screen,
  so they look soft on 1920px and wider displays. Higher-resolution originals
  would fix that; nothing else needs to change.

## 10. Excluded images — replacement photos wanted

These route44.ca images were **not** used:

- **Probably AI-generated:** the Espolòn, Kit Set CBD and Liquid I.V. images
  and the three Airstream rental images (26', 16' and 11').
- **Probably supplier or catalogue photos:** the New Shape Service Container
  (shown with "MANNER" branding), the Arch Trailer and the Serving Containers.
- **Webflow template pages and placeholder content** on route44.ca. Their
  URLs redirect to the nearest real page (`docs/REDIRECTS.md`).

The six rentals without approved photos appear as typographic spec plates
instead. Add real photos to `assets/rentals/` and reference them in
`content/rentals.ts` to replace a plate.

## 11. Wrap-template download links — not blocking

Five rentals (Volkswagen Bus, Ford Sprinter, Citroën Milk Truck, Workhorse,
Box Bikes) link to the wrap templates Route44 shares from its SharePoint.
These are the links route44.ca already publishes. SharePoint sharing links
can expire or be revoked. Confirm they should stay public, or move the
templates to a permanent location. The links are in `content/rentals.ts` →
`WRAP_TEMPLATE`.

## 12. Company facts, figures and copy — not blocking, confirm before launch

- **Figures:** 30+ employees, 3 locations, 100+ rental assets
  (`content/company.ts` → `stats`), as shown on Route44's homepage.
- **Sales contact:** Justin Vickers, VP Sales & Operations, 1 (647) 545-5099,
  and the Florida phone number, as published on route44.ca.
- **Social profiles:** Instagram @route44_productions and the LinkedIn company
  page.
- **Equipment:** listed as published (HP Latex, AGFA Anapurna, Graphtec,
  Kongsberg, Epilog Fusion Pro). route44.ca names one printer "HP Latex Z
  3500". The site says "HP Latex roll-to-roll printing" instead of repeating
  a model name we couldn't verify. Confirm the exact models if Route44 wants
  them named.
- **Copy:** About, Services and the homepage reuse Route44's own wording,
  lightly edited for length (positioning line, audience lines, facilities
  definition, founder lines). Confirm the edits. The response-time promise
  on route44.ca ("within 24 hours") is **not** repeated. Add it to
  `/contact` only if Route44 commits to it.
- **Rentals:** no prices, availability or inventory counts are shown.
  Specifications appear only for the 20' shipping container (published by
  Route44) and the Workhorse (dimensions marked on Route44's own photo).

## 13. Hero reel footage — not blocking

The homepage hero is a montage of the strongest published photos, with a
pause control and a clickable project index. No video reel was available at a
usable resolution. A 20–40 s silent reel (1920×1080 or larger,
H.264 + AV1/WebM, under ~8 MB) could replace or join the montage. See
`docs/CONTENT.md` § Homepage hero.

---

### Fonts and code

All fonts (Barlow, Barlow Condensed, IBM Plex Mono) are SIL Open Font License
and are self-hosted. Next.js downloads them at build time, so there are no
font requests to third parties at runtime. Nothing was purchased. The map is
generated from Natural Earth data (public domain) via `world-atlas`.
