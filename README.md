# sagen2.com

Static site (plain HTML/CSS/JS) served by GitHub Pages from `main` (custom domain in `CNAME`, `.nojekyll` = files are served as-is).

## Blog

- Index: `blog/index.html`. To add a post, copy `blog/chatgpt-ads-b2b-pazarlama-rehberi/` to a new slug folder, edit it, then copy the card in `blog/index.html` (newest first).
- Shared styles and script: `blog/blog.css`, `blog/blog.js` (TOC highlight, copy link, native share). No third-party scripts.
- Add every new public URL to `sitemap.xml` (absolute https URL + `<lastmod>`), and to `llms.txt` under "Blog".

## Open Graph images

Each post has a 1200×630 `og.png` rendered from an HTML source with Chromium, using the site's own fonts:

```bash
# source: scripts/og/chatgpt-ads.html  →  output: blog/<slug>/og.png
npx playwright screenshot --viewport-size=1200,630 "file://$PWD/scripts/og/chatgpt-ads.html" blog/chatgpt-ads-b2b-pazarlama-rehberi/og.png
```

## Search engines

- Google: verified through DNS in Search Console (no verification tag in the HTML).
- IndexNow (Bing, Yandex and others): after a deploy is live, ping the changed URLs:

```bash
scripts/indexnow.sh                                   # every URL in the live sitemap
scripts/indexnow.sh https://sagen2.com/blog/new-post/ # only specific URLs
```

  The key file (`<key>.txt` at the site root) must stay in place; the script checks it is live first.

## Exporter pages

`/ihracat` (Turkish) and `/export` (English) are indexable and live in `ihracat.html` / `export.html` at the root, so GitHub Pages serves them without a trailing-slash redirect. Do not create an `ihracat/` or `export/` folder: it would turn `/ihracat` into a redirect. Styles: `/chatgpt/chatgpt.css` + `/ihracat.css`.

## Hidden pages

`/chatgpt/`, `/en/chatgpt/` and `/gida-ihracati/` (and its `ornek-*` demos) carry `noindex, nofollow`, are not in the sitemap and are not linked from public pages. Keep it that way.
