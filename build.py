#!/usr/bin/env python3
"""Build the Arabic (/) and English (/en/) pages from the bilingual source.

Edit src/index.html (every text appears twice: class="ar" and class="en"),
then run:  python3 build.py
"""
import datetime, pathlib, re
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).parent
GITHUB_URL = "https://sheedosa.github.io/national-reform-current/"
GITHUB_PATH = "/national-reform-current/"

# ---- Settings -------------------------------------------------------------
# Custom domain. Leave "" while the domain's DNS does not point to GitHub Pages
# yet: setting it writes a CNAME file, and GitHub then redirects the github.io
# address to the domain, so the site goes offline if the domain is not ready.
DOMAIN = "inrm.ly"
# Contact email, shown in the contact section.
EMAIL = "info@inrm.ly"
# Nasser Alsanusi's own address, shown with his personal accounts.
PERSONAL_EMAIL = "alsanusi@inrm.ly"
# Message form (sent to EMAIL through FormSubmit). Switch on only once the
# mailbox receives mail: the first message triggers an activation email.
FORM_ON = False
# ---------------------------------------------------------------------------

URL = f"https://{DOMAIN}/" if DOMAIN else GITHUB_URL
PATH = "/" if DOMAIN else GITHUB_PATH
SRC = (ROOT / "src/index.html").read_text(encoding="utf-8").replace(GITHUB_URL, URL)

EN_HEAD = {
    "title": "National Reform Movement | Citizens first",
    "description": "The National Reform Movement is an independent Libyan national initiative with a reformist outlook. Its slogan: reconciliation, consensus, constitution, elections. Read its principles, political and social foundations, and approach to reform.",
    "og_title": "National Reform Movement | Citizens first",
    "og_desc": "An independent Libyan national initiative. Reconciliation, consensus, constitution, elections.",
    "alt": "Logo of the National Reform Movement with the slogan Citizens first",
    "site_name": "National Reform Movement",
}

MAIL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V6a1 1 0 011-1zm9 7.700L4.600 7h14.800L12 12.700zM4 8.500V17h16V8.500l-8 6.100-8-6.100z" fill-rule="evenodd"/></svg>'


def build(lang):
    other = "en" if lang == "ar" else "ar"
    soup = BeautifulSoup(SRC, "html.parser")
    for el in soup.select("." + other):
        el.decompose()
    for el in soup.select(".ar, .en"):
        cls = [c for c in el.get("class", []) if c not in ("ar", "en")]
        if cls:
            el["class"] = cls
        elif el.name == "span" and not el.attrs.get("dir") and len(el.attrs) == 1:
            el.unwrap()
        else:
            del el["class"]

    for el in soup.select("[data-en-label]"):
        if lang == "en":
            el["aria-label"] = el["data-en-label"]
        del el["data-en-label"]

    for el in soup.select("[data-en-alt]"):
        if lang == "en":
            el["alt"] = el["data-en-alt"]
        del el["data-en-alt"]

    for a in soup.select('a[target="_blank"]'):
        hint = soup.new_tag("span")
        hint["class"] = "sr"
        hint.string = " (opens in a new tab)" if lang == "en" else " (يفتح في نافذة جديدة)"
        a.append(hint)

    form = soup.select_one("#msg")
    if EMAIL:
        # written address as a button in the Movement's group, and in the page data
        group = soup.select_one(".soc .links")
        link = soup.new_tag("a", href="mailto:" + EMAIL)
        link["class"] = "mail-link"
        icon = BeautifulSoup(MAIL_ICON, "html.parser")
        link.append(icon)
        label = soup.new_tag("span", dir="ltr")
        label.string = EMAIL
        link.append(label)
        group.insert(0, link)
        ld = soup.find("script", type="application/ld+json")
        ld.string = ld.string.replace('"@type":"Organization",', '"@type":"Organization","email":"' + EMAIL + '",', 1)
    if PERSONAL_EMAIL:
        groups = soup.select(".soc .links")
        if len(groups) > 1:
            link = soup.new_tag("a", href="mailto:" + PERSONAL_EMAIL)
            link.append(BeautifulSoup(MAIL_ICON, "html.parser"))
            label = soup.new_tag("span", dir="ltr")
            label.string = PERSONAL_EMAIL
            link.append(label)
            groups[1].insert(0, link)
        ld = soup.find("script", type="application/ld+json")
        ld.string = ld.string.replace('"@type":"Person",', '"@type":"Person","email":"' + PERSONAL_EMAIL + '",', 1)
    if EMAIL and FORM_ON and form:
        del form["hidden"]
        form["action"] = "https://formsubmit.co/" + EMAIL
        form["data-ajax"] = "https://formsubmit.co/ajax/" + EMAIL
        addr = soup.select_one("#mail-addr")
        addr["href"] = "mailto:" + EMAIL
        addr.string = EMAIL
        for name, value in (("_subject", "رسالة من موقع التيار الوطني الإصلاحي" if lang == "ar" else "Message from the National Reform Movement website"),
                            ("_template", "table"), ("_captcha", "false"),
                            ("_next", URL + ("en/" if lang == "en" else "") + "?sent=1#contact")):
            hid = soup.new_tag("input", type="hidden", value=value)
            hid["name"] = name
            form.append(hid)

    html = soup.html
    if lang == "en":
        html["lang"], html["dir"], html["data-base"] = "en", "ltr", "../"
        h = soup.head
        h.title.string = EN_HEAD["title"]
        def meta(attr, key, val):
            tag = h.find("meta", attrs={attr: key})
            if tag: tag["content"] = val
        meta("name", "description", EN_HEAD["description"])
        meta("name", "author", EN_HEAD["site_name"])
        meta("property", "og:site_name", EN_HEAD["site_name"])
        meta("property", "og:title", EN_HEAD["og_title"])
        meta("property", "og:description", EN_HEAD["og_desc"])
        meta("property", "og:url", URL + "en/")
        for k in ("og:image", "og:image:secure_url"):
            meta("property", k, URL + "assets/og-en.png")
        meta("property", "og:image:alt", EN_HEAD["alt"])
        meta("property", "og:locale", "en_GB")
        meta("property", "og:locale:alternate", "ar_LY")
        meta("name", "twitter:title", EN_HEAD["og_title"])
        meta("name", "twitter:description", EN_HEAD["og_desc"])
        meta("name", "twitter:image", URL + "assets/og-en.png")
        meta("name", "twitter:image:alt", EN_HEAD["alt"])
        h.find("link", rel="canonical")["href"] = URL + "en/"
        pre = h.find_all("link", rel="preload")
        pre[0]["href"] = "assets/fonts/tajawal-latin-800-normal.woff2"
        pre[1]["href"] = "assets/fonts/ibm-plex-sans-latin-400-normal.woff2"
        ld = h.find("script", type="application/ld+json")
        ld.string = (ld.string.replace('"inLanguage":"ar"', '"inLanguage":"en"')
                     .replace(f'"@id":"{URL}#webpage","url":"{URL}"', f'"@id":"{URL}en/#webpage","url":"{URL}en/"')
                     .replace('"name":"التيار الوطني الإصلاحي | المواطن أولاً"', '"name":"National Reform Movement | Citizens first"'))
        sw = soup.select_one("a.lang")
        sw["href"], sw["hreflang"], sw["lang"] = "../", "ar", "ar"
        sw.string = "العربية"
        # relative asset paths
        for tag, attr in (("link", "href"), ("img", "src"), ("source", "srcset"), ("script", "src")):
            for el in soup.find_all(tag):
                v = el.get(attr)
                if v and v.startswith(("assets/", "site.webmanifest")):
                    el[attr] = "../" + v
    out = str(soup)
    out = re.sub(r"\n\s*\n+", "\n", out)
    return out


(ROOT / "index.html").write_text(build("ar"), encoding="utf-8")
(ROOT / "en").mkdir(exist_ok=True)
(ROOT / "en/index.html").write_text(build("en"), encoding="utf-8")

today = datetime.date.today().isoformat()
alts = (f'<xhtml:link rel="alternate" hreflang="ar" href="{URL}"/>'
        f'<xhtml:link rel="alternate" hreflang="en" href="{URL}en/"/>'
        f'<xhtml:link rel="alternate" hreflang="x-default" href="{URL}"/>')
(ROOT / "sitemap.xml").write_text(f'''<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>{URL}</loc><lastmod>{today}</lastmod>{alts}</url>
<url><loc>{URL}en/</loc><lastmod>{today}</lastmod>{alts}</url>
</urlset>
''', encoding="utf-8")
print("built index.html, en/index.html, sitemap.xml")

# robots.txt, 404 page and CNAME follow the address settings
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {URL}sitemap.xml\n", encoding="utf-8")
p404 = ROOT / "404.html"
t404 = p404.read_text(encoding="utf-8")
for attr in ('href="',):
    t404 = t404.replace(attr + GITHUB_PATH, attr + "/__BASE__/").replace(attr + "/assets/", attr + "/__BASE__/assets/")
t404 = t404.replace('href="/en/"', 'href="/__BASE__/en/"').replace('href="/"', 'href="/__BASE__/"').replace("/__BASE__/", PATH)
p404.write_text(t404, encoding="utf-8")
cname = ROOT / "CNAME"
if DOMAIN:
    cname.write_text(DOMAIN + "\n", encoding="utf-8")
elif cname.exists():
    cname.unlink()
print("address:", URL, "| email:", EMAIL or "-", "| form:", "on" if (EMAIL and FORM_ON) else "off")
