#!/usr/bin/env python3
"""Renders /og/<slug>.png (1200x630) for non-post pages in the blog cover style.
Usage: python3 scripts/og/pages.py /path/to/chrome-headless-shell"""
import pathlib, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
ROOT = pathlib.Path(__file__).resolve().parents[2]
# slug: (lang, kicker, title with <b> for the lime part)
PAGES = {
 "ana-sayfa": ("tr", "saGen2", "İstanbul merkezli <b>dijital pazarlama ajansı</b>"),
 "en": ("en", "saGen2", "We say it <b>differently</b>"),
 "chatgpt": ("tr", "saGen2", "ChatGPT reklamı ve <b>görünürlük paketleri</b>"),
 "export": ("en", "saGen2", "<b>AI visibility</b> for Turkish exporters"),
 "ihracat": ("tr", "saGen2", "İhracatçılar için <b>yapay zeka görünürlüğü</b>"),
 "hakkimizda": ("tr", "Hakkımızda", "<b>saGen2</b> hakkında"),
 "hizmetler": ("tr", "Hizmetler", "<b>Dijital pazarlama</b> hizmetlerimiz"),
 "blog": ("tr", "saGen2", "<b>Blog</b>"),
 "raporlar": ("tr", "saGen2", "<b>Raporlar</b>"),
 "2027-b2b-pazarlama-egilimleri": ("tr", "Rapor", "2027 <b>B2B</b> Pazarlama Eğilimleri"),
 "2027-b2c-pazarlama-egilimleri": ("tr", "Rapor", "2027 <b>B2C</b> Pazarlama Eğilimleri"),
 "yapay-zeka-gorunurlugu": ("tr", "Hizmet", "<b>Yapay zeka görünürlüğü</b> ve GEO hizmeti"),
 "seo": ("tr", "Hizmet", "<b>SEO hizmeti</b> ve arama motoru optimizasyonu"),
 "icerik-pazarlamasi": ("tr", "Hizmet", "<b>İçerik pazarlaması</b> ve metin yazarlığı"),
 "sosyal-medya-yonetimi": ("tr", "Hizmet", "<b>Sosyal medya</b> ve LinkedIn yönetimi"),
 "reklam-yonetimi": ("tr", "Hizmet", "<b>Reklam yönetimi:</b> ChatGPT Ads, Meta, LinkedIn"),
 "influencer-pazarlamasi": ("tr", "Hizmet", "<b>Influencer pazarlaması</b> hizmeti"),
 "pr-ve-itibar-yonetimi": ("tr", "Hizmet", "<b>PR ve itibar yönetimi</b> hizmeti"),
 "strateji-ve-danismanlik": ("tr", "Hizmet", "<b>Pazarlama stratejisi</b> ve danışmanlık"),
 "web-sitesi-ve-donusum": ("tr", "Hizmet", "<b>Web sitesi,</b> landing page ve dönüşüm (CRO)"),
}
def alt(slug): return re.sub(r"</?b>", "", PAGES[slug][2]) + ("" if slug == "hakkimizda" else " | saGen2")
def main():
    base = (ROOT / "scripts/og/chatgpt-ads.html").read_text().replace("../../fonts/", (ROOT / "fonts").as_uri() + "/")
    (ROOT / "og").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        def render(item):
            slug, (lang, kick, title) = item
            h = base.replace('<html lang="tr">', f'<html lang="{lang}">')
            h = re.sub(r'<p class="kick">.*?</p>', f'<p class="kick">{kick}</p>', h)
            h = re.sub(r"<h1>.*?</h1>", f"<h1>{title}</h1>", h).replace("sagen2.com/blog", "sagen2.com")
            f = pathlib.Path(tmp) / f"{slug}.html"; f.write_text(h)
            subprocess.run([sys.argv[1], "--allow-file-access-from-files", "--hide-scrollbars", "--window-size=1200,630", "--virtual-time-budget=2000",
                            f"--user-data-dir={tmp}/p-{slug}", f"--screenshot={ROOT}/og/{slug}.png", f.as_uri()], check=True, capture_output=True)
        with ThreadPoolExecutor(4) as ex: list(ex.map(render, PAGES.items()))
if __name__ == "__main__": main()
