# Legacy redirects

The current route44.ca is a Webflow site. At launch every URL it exposes
answers with a single **308 permanent redirect** to the closest page in the new
information architecture, or keeps its path where the new site serves the same
page. This preserves link equity and stops old links from landing on 404s.

- **Source of truth:** [`config/redirects.ts`](../config/redirects.ts). `next.config.ts`
  maps every entry to `{ ...entry, permanent: true }`. This table documents that file.
- **Inputs:** the old sitemap (`research/raw/pages/sitemap.xml`, 53 URLs), the
  crawl index (`research/raw/pages/_pages.json`), the saved HTML of each crawled
  page, and the legacy URLs named in the project brief.
- **Rules:** one hop only (no destination is itself redirected). A path the new
  site serves is never redirected. Matching is case-insensitive. `:path*` also
  matches the bare prefix (`/blog/:path*` covers `/blog`). The query string is
  passed on to the destination.

**Old status legend**

| Value | Meaning |
| --- | --- |
| `200` | Status recorded in `_pages.json` (only `/`, `/our-team`, `/vehicles`, `/contact`). |
| `200*` | Page saved by the crawl with real content; `_pages.json` records no status, so 200 is inferred. |
| `401` | Webflow password-protected template page. The saved HTML is the "Protected page" password form that posts to `/.wf_auth`. |
| `—` | Not in the old sitemap or crawl: named in the brief, or added as a safety net. Status unknown. |

## Route44 pages

| Legacy URL | Old status | New destination | Rationale |
| --- | --- | --- | --- |
| `/` | 200 | `/` (kept) | The home page stays at the root. |
| `/contact` | 200 | `/contact` (kept) | Same page, same path. |
| `/our-team` | 200 | `/about` | The team now lives on About. |
| `/vehicles` | 200 | `/rentals` | The old "Rental Assets" index is now the rental fleet page. |
| `/vehicles/shipping-container` | 200* | `/rentals` | Rental item; the 20ft shipping container is listed on /rentals. |
| `/xm-production` | 200* | `/services/experiential-activations` | "XM Production" means experiential marketing production. |
| `/print-production` | 200* | `/services/print-production` | Same discipline, now under /services. |
| `/design` | 200* | `/services/design-engineering` | Design is now Design & Engineering. |
| `/logistics` | 200* | `/services/installation-logistics` | Logistics is now Installation & Logistics. |
| `/retail` | 200* | `/services/packaging-displays` | Page titled "Retail", headed "Brand Packaging": now Packaging & Displays. |
| `/facilities` | 200* | `/about` | HQ, shop equipment and locations are covered on About. |
| `/video` | 200* | `/rentals` | Unlisted vehicles demo page ("EXAMPLE"); its meta was copied from /vehicles. |
| `/coming-soon` | 200* | `/` | Template "Check back soon" page. |
| `/search` | 200* | `/` | Template search page; the new site has no search. |

## Service URLs named in the brief

| Legacy URL | Old status | New destination | Rationale |
| --- | --- | --- | --- |
| `/services/xm-production` | — | `/services/experiential-activations` | Renamed service slug. |
| `/services/design` | — | `/services/design-engineering` | Renamed service slug. |
| `/services/logistics` | — | `/services/installation-logistics` | Renamed service slug. |
| `/services/retail` | — | `/services/packaging-displays` | Renamed service slug. |
| `/services/print-production` | — | **not redirected** | The new site serves this exact path. Redirecting it would break a live page. |

> **/services/print-production keeps its path.** It is a live route in the new
> IA (`app/services/[slug]`), so it is deliberately absent from
> `config/redirects.ts`. Only the old top-level `/print-production` redirects
> to it.

## Safety nets

Cheap catches for URLs people plausibly bookmarked or typed. None appears in the crawl.

| Legacy URL | Old status | New destination | Rationale |
| --- | --- | --- | --- |
| `/fabrication` | — | `/services/custom-fabrication` | Plausible old or shared URL for the fabrication service. |
| `/our-work` | — | `/work` | Plausible portfolio URL. |
| `/services/rentals` | — | `/rentals` | Rentals is a top-level page, not a service detail page. |
| `/vehicles/<anything else>` | — | `/rentals` | Any other "Rental Assets" CMS item (`/vehicles/:path*`). |

## Webflow template leftovers (401)

The site was built on Webflow's "Legend" template. The template's unused
collections are still in the old sitemap but are password-protected. None of
them is Route44 content. `/works/high-park` is a template item, not the High
Park project. Each collection redirects by prefix
(`/blog/:path*`, `/blog-tags/:path*`, `/blog-categories/:path*`,
`/works/:path*`, `/work-category/:path*`, `/team/:path*`), which also covers
the bare collection paths (`/blog`, `/works`, `/team`, …).

| Legacy URL | Old status | New destination | Rationale |
| --- | --- | --- | --- |
| `/blog-tags/advertising` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/app` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/gagets` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/inspiration` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/mac` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/mobile` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/motivation` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/photo` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/social` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/technology` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/travel` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/blog-tags/web-design` | 401 | `/` | Template blog tag; no blog in the new site. |
| `/works/calipso` | 401 | `/work` | Template portfolio item, not a Route44 project; closest equivalent is the Work index. |
| `/works/colibri` | 401 | `/work` | Template portfolio item, not a Route44 project; closest equivalent is the Work index. |
| `/works/creado` | 401 | `/work` | Template portfolio item, not a Route44 project; closest equivalent is the Work index. |
| `/works/high-park` | 401 | `/work` | Template portfolio item, not a Route44 project; closest equivalent is the Work index. |
| `/works/jules` | 401 | `/work` | Template portfolio item, not a Route44 project; closest equivalent is the Work index. |
| `/works/vega` | 401 | `/work` | Template portfolio item, not a Route44 project; closest equivalent is the Work index. |
| `/work-category/3d-modeling` | 401 | `/work` | Template portfolio category; closest equivalent is the Work index. |
| `/work-category/interior` | 401 | `/work` | Template portfolio category; closest equivalent is the Work index. |
| `/work-category/landscape` | 401 | `/work` | Template portfolio category; closest equivalent is the Work index. |
| `/blog-categories/architecture` | 401 | `/` | Template blog category; no blog in the new site. |
| `/blog-categories/interior-design` | 401 | `/` | Template blog category; no blog in the new site. |
| `/blog-categories/tutorials` | 401 | `/` | Template blog category; no blog in the new site. |
| `/blog/how-to-make-your-product-stand-out-with-elastic-themes` | 401 | `/` | Template blog post (Webflow demo copy); no blog in the new site. |
| `/blog/how-to-make-your-template-look-amazing` | 401 | `/` | Template blog post (Webflow demo copy); no blog in the new site. |
| `/blog/how-to-save-money-with-templates` | 401 | `/` | Template blog post (Webflow demo copy); no blog in the new site. |
| `/blog/how-webflow-made-me-a-better-designer` | 401 | `/` | Template blog post (Webflow demo copy); no blog in the new site. |
| `/blog/master-your-new-template-in-5-easy-steps` | 401 | `/` | Template blog post (Webflow demo copy); no blog in the new site. |
| `/blog/stop-wasting-time-and-create-a-website` | 401 | `/` | Template blog post (Webflow demo copy); no blog in the new site. |
| `/blog/succeed-with-elastic-themes-in-24-hours` | 401 | `/` | Template blog post (Webflow demo copy); no blog in the new site. |
| `/blog/the-ultimate-guide-to-elastic-themes` | 401 | `/` | Template blog post (Webflow demo copy); no blog in the new site. |
| `/blog/what-is-webflow-and-how-does-it-work` | 401 | `/` | Template blog post (Webflow demo copy); no blog in the new site. |
| `/team/adam-walker` | 401 | `/about` | Template team member (placeholder person); the team lives on About. |
| `/team/christina-parker` | 401 | `/about` | Template team member (placeholder person); the team lives on About. |
| `/team/john-davidson` | 401 | `/about` | Template team member (placeholder person); the team lives on About. |
| `/team/julie-harrison` | 401 | `/about` | Template team member (placeholder person); the team lives on About. |
| `/team/maisie-rose` | 401 | `/about` | Template team member (placeholder person); the team lives on About. |
| `/team/roger-chavez` | 401 | `/about` | Template team member (placeholder person); the team lives on About. |

## Not redirected

- **Hash links** in the old nav (`/#XM`, `/#Print`, `/#Brand`, `/#Our-Services`,
  `/#About-Us`): browsers never send the fragment to the server, so they land
  on `/`.
- **`/.wf_auth`**: Webflow's password-form endpoint (POST only), not a page.
- **Trailing slashes** (`/xm-production/`): Next first strips the slash with its
  own 308, then applies the redirect above (two hops). Webflow never published
  trailing-slash URLs, so only hand-typed links are affected.
- **`www.route44.ca`**: the host redirect to the apex domain belongs in the
  hosting/DNS settings, not in this file. A legacy `www` URL takes two hops:
  host, then path.

## How to verify after launch

Run these against production, or before launch against a preview deployment or
`npx next build && npx next start` (http://localhost:3000). Redirects are part
of `next.config.ts`, so they behave the same everywhere.

```sh
# One URL: expect 308 and the new location.
curl -sI https://route44.ca/xm-production | grep -iE '^(HTTP|location)'
# HTTP/2 308
# location: /services/experiential-activations

# A served path must answer directly, with no redirect.
curl -sI https://route44.ca/services/print-production | head -n 1
# HTTP/2 200

# Every URL from the old sitemap: expect 200 after hops=1 (hops=0 for / and /contact).
grep -o '<loc>[^<]*</loc>' research/raw/pages/sitemap.xml \
  | sed -E 's#</?loc>##g; s#^https?://[^/]+##' \
  | while read -r path; do
      curl -s -o /dev/null -L -w "%{http_code} hops=%{num_redirects} ${path:-/} -> %{url_effective}\n" \
        "https://route44.ca${path:-/}"
    done

# URLs named in the brief, and the safety nets.
for path in /services/xm-production /services/design /services/logistics /services/retail \
            /services/rentals /fabrication /our-work /vehicles/anything /blog /works /team; do
  curl -s -o /dev/null -L -w "%{http_code} hops=%{num_redirects} $path -> %{url_effective}\n" \
    "https://route44.ca$path"
done
```

Every line should read `200 hops=1` (or `hops=0` for `/` and `/contact`). After
launch, submit `https://route44.ca/sitemap.xml` in Google Search Console and
spot-check a few legacy URLs with URL Inspection. Keep these redirects in place
permanently, or at least for a year.
