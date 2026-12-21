# Deployment and launch

The site is a standard Next.js 16 App Router project. It runs on Vercel with
no extra configuration, and on any Node.js 20.9+ host with `npm run build &&
npm start`. Almost every page is prerendered at build time. The only
server-side code at runtime is the inquiry endpoint (`POST /api/contact`) and
image optimization.

Nothing has been deployed yet. No hosting credentials were available, and
the live route44.ca and its DNS were not touched.

---

## 1. Environment variables

`.env.example` documents every variable. Set them in Vercel under **Project →
Settings → Environment Variables**, per environment:

| Variable | Production | Preview | Notes |
|----------|-----------|---------|-------|
| `NEXT_PUBLIC_SITE_URL` | `https://route44.ca` | *leave unset* | Canonical origin. Previews then use their own URL. |
| `SITE_INDEXING` | `enabled` (**only after launch approval**) | *unset* | Anything other than `enabled` sends `noindex` and disallows crawling. |
| `RESEND_API_KEY` | Resend key | *unset* (or a separate key) | Unset: the form reports that online sending is unavailable and offers the email address instead. |
| `CONTACT_FROM_EMAIL` | `Route44 Website <web@route44.ca>` | same | Must be on a domain verified in Resend. |
| `CONTACT_TO_EMAIL` | `info@route44.ca` | an internal test inbox | Comma-separated. The first address is shown to visitors as the fallback. |
| `CONTACT_DELIVERY_MODE` | *never set* | `mock` if previews should never send | `mock` validates without sending. It is ignored on production by design. |
| `CONTACT_RATE_LIMIT_MAX` / `_WINDOW_SECONDS` | `5` / `600` | same | Optional. These are the defaults. |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | recommended | optional | Shares rate-limit counts across serverless instances. Without them, counts are kept per instance. |

Never commit real values. `.env.local` is git-ignored.

## 2. Deploying on Vercel

1. In Vercel, choose **Add New → Project**, import the GitHub repository and
   keep the detected Next.js settings (build command `npm run build`,
   Node.js 22 recommended).
2. Add the environment variables above, then deploy. Every push to a branch
   creates a preview deployment, and pushes to `main` deploy to production.
3. **Keep previews private:** under **Settings → Deployment Protection**,
   keep *Vercel Authentication* on (*Standard Protection*). Only team members
   can then open previews. Previews are also `noindex` regardless.
4. Until launch is approved, the production deployment lives only on its
   `*.vercel.app` address and stays `noindex` because `SITE_INDEXING` is
   unset.

GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck, build and
the Playwright suite (with mocked email delivery) on every push and pull
request. You can require it under **Settings → Branches** on GitHub.

## 3. Email (Resend)

1. Create a Resend account and add the domain `route44.ca` (or a subdomain
   such as `mail.route44.ca`, which keeps the main domain's email
   reputation separate).
2. Resend lists the DNS records to add: an MX and a TXT (SPF) record on a
   `send` subdomain, and a DKIM TXT record. **These are DNS changes on
   route44.ca and need Route44's approval.** They don't affect existing
   email. If route44.ca already has an SPF record, the new one lives on the
   subdomain and doesn't replace it. Add a DMARC record if there isn't one.
3. When the domain shows *Verified*, create an API key with *Sending access*
   and set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` in Vercel.
4. Test from a preview with `CONTACT_TO_EMAIL` set to an internal test inbox.
   **Don't send test inquiries to info@route44.ca.**

What visitors see:

| Situation | What the visitor sees |
|-----------|--------|
| Delivered (Resend accepted the email) | "Inquiry sent." with a summary of what they sent |
| `RESEND_API_KEY` or addresses missing (503) | "The form is unavailable right now", with an **Email info@route44.ca** button that opens a pre-filled draft |
| Resend error or timeout (502/500), network failure | The same "unavailable" message and pre-filled email button |
| Too many submissions (429) | "Please wait before sending again", with the waiting time |
| Honeypot, timing or other spam checks; oversized or malformed request | "We couldn't send this inquiry", with the email fallback |
| `CONTACT_DELIVERY_MODE=mock` (automated tests only) | "Test mode — this inquiry was validated but not sent." |

In every failure case the form keeps everything the visitor typed.

The form never shows success unless the email was actually sent.

## 4. Connecting route44.ca

Do this only after every blocking item in `docs/APPROVALS.md` is signed off.
Route44 (or whoever manages its DNS) makes these changes. The current site
keeps running until DNS switches over, so step 5 is the only moment
visitors notice.

1. **Before you start:** write down the current DNS records for route44.ca
   (A, AAAA, CNAME, MX, TXT). A day ahead, lower the TTL of the apex and
   `www` records to 300 s so the switch, or a rollback, spreads quickly.
2. **Add the domains in Vercel:** under **Settings → Domains**, add
   `route44.ca` and `www.route44.ca`, and set `www.route44.ca` to redirect
   (308) to `route44.ca`. The canonical URLs in this build use the apex
   domain. Vercel shows "Invalid configuration" until DNS changes. That's
   expected.
3. **Check the redirects:** the old site's URLs are mapped in
   `config/redirects.ts` (one hop, 308, see `docs/REDIRECTS.md`). Test them
   on the `*.vercel.app` production URL, for example
   `curl -I https://<project>.vercel.app/our-team`.
4. **Set production variables:** `NEXT_PUBLIC_SITE_URL=https://route44.ca`
   and `SITE_INDEXING=enabled`, then redeploy production.
5. **Switch DNS:** at the DNS provider, change **only** the apex record and
   the `www` record to the values Vercel shows on the Domains page (usually
   an A record for `route44.ca` and a CNAME for `www`). **Don't change the
   nameservers, and don't touch MX or TXT records**, or company email
   (info@route44.ca) stops working.
6. **Verify:** Vercel issues TLS certificates automatically within minutes.
   Then check:
   - `https://route44.ca` loads the new site and `https://www.route44.ca`
     redirects to it;
   - `curl -I https://route44.ca` shows **no** `X-Robots-Tag: noindex`;
   - `https://route44.ca/robots.txt` allows crawling and lists the sitemap;
   - a few old URLs redirect correctly (`/our-team`, `/vehicles`,
     `/xm-production`);
   - the inquiry form delivers to info@route44.ca, with one agreed test
     message.
7. **Search Console:** in Google Search Console (domain property
   route44.ca), submit `https://route44.ca/sitemap.xml` and watch
   *Pages* and *Redirects* over the following weeks. Do the same in Bing
   Webmaster Tools.
8. **Retire the old host** only after a few days of stable traffic. Remove
   the domain from the old Webflow project so it stops trying to serve it,
   then cancel its hosting.

**Rollback:** set the apex and `www` records back to the values you wrote
down in step 1. With a 300 s TTL, most visitors are back on the old site
within minutes.

## GitHub Pages preview

`.github/workflows/pages.yml` publishes a static copy of the site to
`https://<owner>.github.io/<repository>/` on every push to `main`, so the
design can be reviewed without a server. It needs one setting: in the
repository's **Settings → Pages → Build and deployment → Source**, choose
**GitHub Actions**. (With "Deploy from a branch", GitHub only renders the
README.)

The preview is a static export (`NEXT_PUBLIC_STATIC_EXPORT=1`,
`NEXT_PUBLIC_BASE_PATH=/<repository>`), so it differs from production:

- **No server.** The workflow leaves `app/api` out. The inquiry form says it
  can't send from the preview and offers a pre-filled email instead.
- **No headers or redirects.** The security headers and the legacy-URL
  redirects in `next.config.ts` only apply to a server build.
- **Images as they are.** GitHub Pages has no image optimizer, so photos are
  served at their stored size. Pages load heavier than in production; don't
  judge performance from the preview.
- **Out of search.** Every page carries `<meta name="robots" content="noindex">`.
  Canonical links point at route44.ca.

Anything visible on the preview is public, including the photography still
awaiting approval in `docs/APPROVALS.md`. To take it down, choose **None**
as the Pages source or delete the workflow.

To build the same thing locally, use a throwaway copy, because the export
can't include `app/api` and the first step deletes it:

```bash
git worktree add ../r44-pages HEAD && cd ../r44-pages
npm ci && rm -rf app/api
NEXT_PUBLIC_STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/route44-redesign npm run build   # writes out/
```

## 5. Other hosts

Any Node.js 20.9+ host works:

```bash
npm ci
npm run build
NODE_ENV=production npm start   # listens on PORT (default 3000)
```

Put it behind a proxy that sets `X-Forwarded-For` / `X-Forwarded-Host`
truthfully, so rate limiting and the same-origin check work. Use Upstash
(or another shared store) if more than one instance runs.

## 6. Launch checklist

- [ ] All blocking items in `docs/APPROVALS.md` signed off
- [ ] Production variables set (`NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`,
      `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`, Upstash)
- [ ] Resend domain verified; one agreed test inquiry received
- [ ] CI green on `main`
- [ ] Redirects checked on the production `*.vercel.app` URL
- [ ] `SITE_INDEXING=enabled` set **only** on production, redeployed
- [ ] DNS switched (apex + `www` only), TLS active, `www` → apex
- [ ] Sitemap submitted to Google Search Console and Bing
- [ ] Old host retired after a stable week
