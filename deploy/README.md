# Tencent production deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`. The workflow builds an archive from tracked website files and sends it over SSH to the existing Tencent Ubuntu server. It can also be run manually on `main` from GitHub Actions.

- Website: https://www.pratt-oil.com/
- Server: `43.160.235.91`
- Nginx root: `/var/www/html/demo/pratt-oil-oilfield`
- Receiver installed by an administrator: `/usr/local/sbin/pratt-oil-github-deploy`
- Release storage: `/var/lib/pratt-oil/releases/<release-id>/site`
- Original website backup: `/var/backups/pratt-oil/initial-*`
- GitHub Actions secret: `PRATT_DEPLOY_SSH_KEY`
- Pinned public SSH host key: `deploy/known_hosts`

The deployment key is dedicated to this repository and restricted to the receiver command in `authorized_keys`. It does not provide an interactive shell. Private keys must never be committed. Changing the receiver in this repository requires an administrator to install the reviewed script on the server; a website release cannot replace it.

Only the static website directories `assets/`, `en/`, `ar/`, `ru/`, `admin/`, `privacy-policy/`, `terms/` and the listed root website files are packaged. Git metadata, workflow files, deployment scripts and historical backups are excluded. Each archive includes a fresh manifest with file sizes and SHA256 hashes; the receiver rejects unexpected files, links, path traversal, unsupported metadata and oversized archives. Transfers and validation use bounded chunks.

Before packaging, `python3 deploy/validate_site.py` checks the actual HTML and CSS references, anchors, canonical URLs, reciprocal hreflang, sitemap coverage and JSON-LD. A failed check stops automatic publication. This is a static-file check; it does not verify message delivery or search-engine indexing.

The receiver prepares a separate release and atomically switches the website root to it. On the first deployment it atomically exchanges the original directory and the new symlink, then preserves the original directory outside the public web root. It checks the served homepage, stylesheet and `/__pratt_release.json` against the requested commit. If this check fails, it restores the previous website. TERM, INT and ALRM interruptions are deferred during filesystem transitions and restoration; exception recovery checks the actual live target. Five recent releases and the original backup are retained. Nginx configuration and certificates are not changed.

## Canonical hostname (10 November 2026)

The public hostname is `https://www.pratt-oil.com`. Both HTTP hostnames and the HTTPS bare hostname permanently redirect to it with status 301. The original path and query string are preserved using `$request_uri`; do not append the query string a second time. The existing HTTPS legacy-map include runs before the bare-host rule, so reviewed old HTTPS paths can go directly to their final www destination. Unknown paths on www still return 404.

The active domain file is `/etc/nginx/sites-available/pratt-domain`, enabled by `/etc/nginx/sites-enabled/pratt-domain`. Keep the existing certificate covering both hostnames, Certbot settings, cache/security settings, ACME location and site root. `nginx-example.conf` records this routing shape and its existing include dependencies; it is an administrative reference, not a file installed by normal website releases.

Before any domain configuration change, back up the active file outside the web root, run `nginx -t`, reload only after successful validation, then run `python deploy/verify_canonical_host.py`. This public check covers the three alternate origins, exact paths/query strings, representative product/reference pages, legacy redirects and real 404 responses without sending analytics or inquiries. Separately check an actual temporary HTTP-01 token through both HTTP hostnames when changing certificate-validation routing. Restore the backup and reload if validation fails. The November 10 change does not alter certificate renewal configuration.

## Site integrations

Inquiries continue through the existing public WhatsApp number. A visitor must confirm sending in WhatsApp; opening a prepared message is not a delivery confirmation. The admin page is a browser-local draft editor. Its JSON exports do not generate or publish the static website; reviewed source changes are published through this repository's `main` branch.

Google Analytics 4 is configured in `assets/js/analytics.js` for the `PRATT OIL 官方网站` web data stream, Measurement ID `G-PY30RMKXMD`. The property uses China time (UTC+08:00) for daily reports. Public pages load the shared script once; the browser-local admin page is excluded. The business has not opened a YouTube channel, so the broken placeholder channel links have been removed.

Public footers display small YouTube and Facebook icons as plain, non-interactive spans with no account URLs. Keep them unlinked until the owner supplies the official channel and page links. The standard footer reuses the existing transparent company logo, shows four information columns, and places monochrome social icons between copyright and legal links in its bottom bar. Preserve the approved dark blue background, all contact links, QR codes and landing-page navigation. Compact content footers retain their own backgrounds and use a smaller logo and horizontal icon row. All social marks are local SVG assets; no platform scripts, embeds or Organization `sameAs` entries are added. The original logo and social images remain available.

Public headers include a thin white contact strip with muted local social icons and the existing sales email. YouTube and Facebook remain unlinked here as well; VK and Telegram reuse the existing footer destinations. `header-utility.css` replaces the older contact strip and accounts for the additional height in menu and sticky-sidebar spacing. Custom flex headers use a separate strip before the header. `product-visual-polish.css` keeps full product-card names visible, uses consistent image frames with `contain`, and reduces product-page spacing. Product templates omit the decorative `product-detail-reference-banner` section so breadcrumbs follow the navigation directly. Product listing pages omit the repeated category eyebrow, large heading, count summary and contextual supply-link introduction. Their page identity is a compact, visible H1 in the breadcrumb; product cards, sidebars, pagination, metadata and the destination landing pages remain available. catalog-listing-layout.css applies only to these listing templates. Footer QR images retain their original assets and display WeChat or WhatsApp labels. Load these scoped sheets after the existing page styles.

Arabic pages load `arabic-navigation.css` last to preserve the mobile menu, the eight Arabic product categories and right-to-left layout. Language controls follow the page's existing hreflang counterpart; Arabic home navigation and breadcrumbs point to `/ar/`. Product categories use CollectionPage with an ItemList containing only the current page's visible cards. Verified component cards link to their existing detail pages. Large PNG product assets have pixel-identical lossless WebP alternatives; retain the original assets for old URLs. The shared carousel pauses while a keyboard control has focus. Sitemap modification dates change only for HTML files actually edited in a release.

Search Console ownership for `https://www.pratt-oil.com/` uses the original Google file `google64ce287d7385b530.html` at the website root. Keep this file in future releases to retain verification. The build and receiver explicitly allow this exact filename; the validator checks its original verification text and excludes it from content-page metadata and sitemap coverage. A receiver update must be installed by an administrator before publishing this file.

`product-reference-cards.css` loads after the existing styles on pages with image product cards. Only cards marked `data-product-reference="true"` receive the white rectangular layout, blue category label, left-aligned black product name and outlined arrow. Arabic cards retain right-to-left alignment. The arrow stays inside the existing product or inquiry link, and campaign quotation links are preserved. Text-only related-product lists and technical drawing controls keep their existing layouts. Keep product names fully visible and use `contain` for product images.

`product-breadcrumbs.css` loads last on RU product templates that have breadcrumb navigation. The inner breadcrumb container aligns with the category heading and content width beneath the header; the two brake-band detail layouts follow their own content container width. Arabic navigation remains right-to-left and long names wrap on mobile. The visible breadcrumb links and BreadcrumbList data retain their original destinations.

Product category grids omit the large `product-detail-inquiry` form beneath the cards and pagination. Product detail inquiry forms, the dedicated contact page and existing WhatsApp/contact links remain available. Do not add links to an inquiry-form anchor on a category page that has no corresponding form.

Pages also omit the large repeated `contact-section` directory with multiple email and WhatsApp cards beneath the main content. Links that previously targeted these removed `#contact` sections point to `/en/contact/`. Keep the shared footer contacts, dedicated contact page, product detail inquiry forms and smaller product-specific quotation sections available.

The existing `/en/news/f1600-mud-pump-spare-parts-selection-support/` guide is the English F1600 parts topic page. Its content and internal links cover replacement-part matching and quotation requirements, consistent with the owner's parts-only F1600 business. It uses a labeled cylinder-liner reference photo rather than the former F-1600HL pump photo. Preserve its canonical URL and BlogPosting type; do not invent whole-pump sales, OEM authorization, stock, technical ratings or ranking gains. `f1600-parts-guide.css` affects only this guide. Search Console performance was still processing data when this optimization was released.

Company News contains nine articles: the existing F1600 guide plus eight parts-identification guides published on 15 October 2026 (two mud pump, three fracturing pump and three drawworks guides). The 16 previously removed news details remain unpublished. Industry News contains eight English industry updates published on 15 October 2026, based on 2026 primary announcements by Aramco, Arabian Drilling, ADNOC Drilling, ABRAJ, SLB and Halliburton. The combined News list contains 17 articles. These updates retain the original announcement date separately from the Pratt publication date, cite original sources and identify reused catalogue photos as product references. Only real English article URLs are declared in hreflang. The related-products quotation module has been removed from the Company News and Industry News listing pages at the owner's request; its destination landing pages remain available. Both homepages use full-image news cards with bottom title overlays, rounded corners and automatic sliding at 4.2-second intervals, with manual dot navigation and no pause/start button. The news strip is centered within 1600px, showing four larger 6:5 cards on desktop. Narrower screens show three, two or one card as space permits. Playback pauses on pointer hover, keyboard focus, touch interaction, hidden pages and when the strip leaves the viewport; automatic playback stays off while a visitor prefers reduced motion. Returning from the last group resets instantly rather than scrolling backward through every article. Industry updates appear before the existing parts guides; all 17 news and guide cards remain static HTML links and use a responsive grid without JavaScript. The dedicated news script supports touch scrolling, keyboard navigation, reduced motion and RTL. Arabic cards identify the guides as English. The complete news list remains available. `technical-parts-guides.css` styles the new articles without changing the F1600 guide. Product catalog tables, shared images, search data and inquiry forms are retained. The admin seed contains the 17 posts; existing browser-local drafts remain independent of the published static site.

The new guide keywords use the available Saudi Arabia Google-search estimates from Ahrefs Free Keyword Generator, as approved by the owner. All eight selected phrases were displayed in the same monthly volume bucket, `<100`; do not convert this into exact counts or claim it represents the combined Middle East market. Google Ads monthly volumes and volumes for other Middle East countries were not obtained. Search Console exposure and existing-page indexing observations are separate evidence, not keyword market volume or proof that newly published articles are indexed.

Product navigation points to the catalog pages. The existing landing pages and services page remain available at their original URLs for future reuse. `deploy/landing-pages.json` records these pages and their resources; preserve their source files, shared assets and unused landing images when reorganizing navigation.

## Check a release

### Shared product detail presentation (22 October 2026)

At the owner's request, all 401 actual product detail pages use the reference layout: a large contained product picture, a light-gray information panel, compact category/inquiry fields, the existing sales email and WhatsApp destination, and two quotation buttons. Product names, page titles, canonical URLs, original technical tables and drawing anchors are unchanged. Category listings, news and the contact page are excluded, including the four Arabic category templates that contain a legacy hidden hero.

`assets/css/product-overview.css` styles only `.product-overview`; the existing header/footer and lower product descriptions remain in place. The 11 standalone pump/model pages retain their bounded content widths. On mobile the image and information panel stack before the category directory. Full descriptions are retained rather than cut off to fit a card.

Sixteen detail pages have existing description pictures available as thumbnail choices. `assets/js/product-overview.js` switches the main preview among those existing images with native accessible buttons and restores the previous image on a load failure. Original description images remain in the lower content. No external reference-site logo, product picture, contact details or certification claims were copied. With JavaScript disabled the original main image and all original lower descriptions remain visible.

### WCB brake components (22 October 2026)

The owner requested retaining the original category and product names. Visible headings, card names, title metadata and structured-data names have been restored to their pre-optimization wording in both languages. Future keyword work must not rename these products. The verified number corrections, part lookup, internal links and improved descriptions remain in place.

The WCB category and six product URLs are retained. English and Arabic product introductions distinguish wear plates, friction discs and subassemblies, lip seals, release springs and cylinders. Each component links to its own selected part-number reference and related WCB products. The original assembly tables and images remain available; the secondary tables are explicitly described as shared assembly/kit references.

Sixteen selected component numbers were cross-checked against the standard 24WCB2/36WCB2 references in Airflex WCB11070, sections 6.1 and 6.2, and added to the shared part search. Existing records are preserved. Seal references retain the site's asterisk spelling and display the manual's X spelling, so either query finds the component. This is a selected reference list, not a complete validated bill of materials or a stock/compatibility commitment. CSV: `assets/catalogs/wcb2-component-parts-reference.csv`.

Three evidenced mapping corrections are applied consistently to the existing English and Arabic tables: the 236WCB2 clamp tube is 308204-02 instead of the pressure-plate subassembly number 513985-03; the 24WCB2 kit's lip seals are 000402*0023/0024 rather than the 36WCB2 references 000402*0005/0006; the 24WCB2 reaction-plate wear-plate kit is 107727E rather than cylinder seal kit 107727C (WCB11070 section 7.6). These are 24 cell corrections across copied tables. Other numbers, including incomplete gear references, are retained for drawing confirmation and are not added to the selected component lookup.

`wcb-products.css` is scoped to these pages and places product content ahead of the category directory on mobile. Brand/manufacturer claims are omitted from Product schema unless independently established. No inquiry is submitted during validation; WhatsApp and email links prepare drafts. Search volume, Google indexing and ranking outcomes remain unverified.

### Power tongs and handling tools (22 October 2026)

The `wellhead-tools` category keeps its existing URL and compact breadcrumb heading. English product copy separates TQ casing tongs, ZQ drill-pipe tongs, handling equipment and component inquiries. The four ZQ203, TQ340-35Y, JM12L-F0.8F2 and general tong spare-parts cards now link to their own detail pages in both languages. Existing product URLs, reciprocal language links, images and every original table data cell are retained. Do not rename the Russian-transliterated URLs without a reviewed HTTP redirect migration.

The ZQ203 and TQ340-35Y model lists now expose stable drawing anchors, CSV exports and 398 numbered reference entries in the existing part-number lookup (148 ZQ203 and 250 TQ340-35Y). Blank-number entries remain visible in the HTML but are not assigned invented identifiers; repeated rowspan cells are indexed once. Numbers and leading zeroes remain strings. Search-index entries point to the model reference instead of duplicating the same assembly list across individual component pages. These are reference entries, not a count of unique purchasable products or a compatibility guarantee.

Component pages distinguish a shared assembly reference from a product-specific bill of materials. In particular, the inherited JM12L-F0.8F2 table is a related TQ340-35Y assembly list, and the motor designation JML12-F0.8H must not be silently substituted. Elevator pages also label their shared mixed-model table. Do not convert these references into stock, certification or interchangeability claims. The scoped `wellhead-products.css` places product content before the category directory on small screens. WhatsApp/email drafts carry the product URL and model context; no inquiry is submitted automatically.

The 19 October 2026 refinement keeps the complete static part-number tables and existing model URLs. Reference-table searches also normalize separators in the identifier column, including numeric identifiers and leading zeroes; ordinary description searches retain their previous behavior. The current live tables use `landing-catalog.js`; four older model-specific scripts retain the same identifier behavior if reused.

Homepage product, supply and news cards have width-based WebP `srcset` choices in `assets/images/responsive-home/`. Original image URLs, primary hero image selection, product images and the complete imported descriptions and JC reference tables remain available. English language self-links retain the current page, Arabic menu labels use Arabic, and below-fold Arabic footer QR codes load lazily. Only pages with substantive copy changes receive a sitemap date update.

GA4 custom events `contact_click` and `inquiry_draft_prepared` describe contact-link interaction and a prepared WhatsApp draft respectively. They are not delivery confirmations. Custom parameters contain fixed method, placement, form-kind and language values, with a canonical page URL that omits query strings and fragments. They exclude form values and full contact destinations. The WhatsApp fallback link exposes only the public business number; its click handler opens the visitor's complete draft. Existing automatic pageview and remote Enhanced Measurement settings remain independent of these custom events. Product inquiry drafts include the product's canonical URL for the sales team.

Check the GitHub Actions run and `https://www.pratt-oil.com/__pratt_release.json`. The marker's `commit` must equal the deployed GitHub commit. The receiver returns a nonzero exit code on validation or health-check failure.

## Restore a previous release

Use an administrator SSH connection or Tencent's terminal, rather than the restricted deployment key. Inspect the available releases and the current target:

```bash
readlink -f /var/www/html/demo/pratt-oil-oilfield
ls -1 /var/lib/pratt-oil/releases
```

After choosing an existing release ID, run the following, replacing `RELEASE_ID` with that exact directory name. This takes the same lock as deployment and atomically changes the symlink:

```bash
sudo flock /var/lib/pratt-oil/deploy.lock python3 - RELEASE_ID <<'PY'
import os, pathlib, re, sys, uuid
name = sys.argv[1]
if not re.fullmatch(r'\d{8}T\d{6}Z-[a-f0-9]{12}-[a-f0-9]{8}', name):
    raise SystemExit('Invalid release ID')
target = pathlib.Path('/var/lib/pratt-oil/releases') / name / 'site'
if not (target / 'index.html').is_file():
    raise SystemExit('Release does not exist')
live = pathlib.Path('/var/www/html/demo/pratt-oil-oilfield')
temporary = live.parent / ('.pratt-rollback-' + uuid.uuid4().hex)
temporary.symlink_to(target, target_is_directory=True)
os.replace(temporary, live)
print('Restored:', target)
PY
```

Verify the homepage and marker after recovery. A subsequent successful push to `main` publishes that new commit again. Updating `admin/seed.json` does not clear data already stored in a visitor's browser localStorage.

## Historical URLs and product layout repair (21 October 2026)

`legacy-redirects.json` records 278 reviewed historical paths and their specific current destinations. `legacy_redirects.py` generates 1,547 exact Nginx map entries, including trailing-slash, `index.html` and old deployment-prefix variants. Removed model news links go to the matching model reference or catalogue; old product slugs, former language prefixes, pagination and renamed image URLs go to verified equivalents. An unavailable Arabic replacement explicitly falls back to the matching English content. No catch-all redirect is used: unknown or invalid paths retain HTTP 404. Query strings are preserved, and redirect destinations must exist without another redirect in this map.

Generate with `python deploy/legacy_redirects.py`; check with `python deploy/legacy_redirects.py --check`. The site validator also checks these destinations and every URL/CSV/fragment in the part-number search dataset, so future missing targets block publication. Map source files are administrative configuration and are excluded from website release archives. An administrator must install `nginx-legacy-redirects.conf` as `/etc/nginx/conf.d/pratt-legacy-redirects.conf` and `nginx-legacy-redirects-server.conf` as `/etc/nginx/snippets/pratt-legacy-redirects-server.conf`, with the latter included in the existing HTTPS server. Back up the original domain configuration outside the web root, run `nginx -t`, reload, and verify known redirects and an unknown 404. To roll back, restore the backed-up domain file and remove only these two newly installed files, validate, then reload. The production backup for this installation is `/var/backups/pratt-oil/legacy-redirects-20261021T082914Z`.

The English and Arabic `tormoz-burovoy-lebedki-lenta-tormoznaya` pages now use the shared blue product layout and WhatsApp/email buttons. Original drawing numbers, table cells and all three content images are preserved. The shared `product-visual-polish.css` also removes fixed 478px hero children that previously overflowed at laptop widths. Its version query is bumped wherever loaded; catalogue and news content remain unchanged.

## Static delivery configuration

On 2026-10-13, the existing Tencent HTTPS server received the reviewed static delivery settings in `nginx-seo-static-cache.conf` and `nginx-seo-static-delivery.conf`. The first file is installed in `/etc/nginx/conf.d/` and defines the HTTP-context cache map. The second is installed in `/etc/nginx/snippets/` and included by the existing Pratt domain HTTPS server. These administrative configuration files are excluded from website archives; an ordinary website deployment cannot change them.

CSS, JavaScript, images and fonts receive a one-day browser cache lifetime. HTML, sitemap XML and the release marker use `Cache-Control: no-cache` so a browser revalidates documents rather than heuristically retaining an old release. This is generated by the existing `expires` map, preserving inherited security headers. Text assets receive negotiated gzip compression, with `Vary: Accept-Encoding`; the existing security headers, TLS settings, site roots and routing are preserved. Bump the stylesheet or script URL version whenever its contents change so visitors can receive a new revision immediately.

Before the change, the existing domain configuration was backed up outside the web root under `/var/backups/pratt-oil/seo-nginx-*`. Configuration validation with `nginx -t`, a reload and an HTTPS health check passed. Restore the reviewed domain configuration and remove its added include and map together if these settings need to be reverted, then validate before reloading.


### Blue interface and contact page (30 October 2026)

The approved public-site palette uses blue text, buttons and borders with pale blue panels and navy headings/footer. Product photography, QR images, gold accents, product names, technical data and inquiry tracking are retained. Modified stylesheets use the `20261030-blue1` cache version.

The English contact page now presents Jackson Wang and Tom He, one telephone per person, WhatsApp QR codes and email/WhatsApp links. The park map and visitor note remain available. The inquiry form uses the existing draft-only WhatsApp flow. `assets/css/contact-redesign.css` is scoped to this page.

Seven existing category/landing-page part-reference links use the concise Search Parts label and magnifier, with `assets/css/parts-search-entry.css`. Their destinations and all original reference data are retained. Local preview noindex metadata and preview server files are not part of this release.


### Confirmed park location (2 November 2026)

The owner confirmed the Google Maps place for Shandong Zhigu Entrepreneurship Park (山东智谷创业园), Zhangqiu District, Jinan, Shandong, China 250220. The contact embed and directions link use that place, not the former Wangyue Zhigu coordinates in Shizhong District. Google Maps identifies the park; no building number or company entrance is asserted. Public company address text and Organization streetAddress references, plus the admin seed address, use the same confirmed park. Contact details, inquiry behavior and page styling are unchanged.
