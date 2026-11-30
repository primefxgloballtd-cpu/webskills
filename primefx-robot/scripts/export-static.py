#!/usr/bin/env python3
"""
Export the public PrimeFX Robot website as static HTML that works BOTH on any
web host and when opened directly from disk (double-click index.html).

Usage (from the project root, after `npm run build`):
    npx next start -p 3200 &
    python3 scripts/export-static.py http://localhost:3200 ../primefx-robot-website

What it does:
  1. Fetches every sitemap page (+ /login, /checkout, 404) and saves it as <path>/index.html.
  2. Copies .next/static and public/ alongside.
  3. Makes asset paths relative, embeds fonts into the CSS, and patches the
     Turbopack runtime so scripts load and internal links work from file://.
"""
import base64
import glob
import os
import re
import shutil
import sys
import urllib.error
import urllib.request

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3200"
OUT = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else "static-site")
PROJECT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def get(path):
    return urllib.request.urlopen(BASE + path).read()


def save(rel, data):
    p = os.path.join(OUT, rel.lstrip("/"))
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "wb") as f:
        f.write(data)


if os.path.exists(OUT):
    shutil.rmtree(OUT)
os.makedirs(OUT)

# 1. Pages
sitemap = get("/sitemap.xml").decode()
pages = [re.sub(r"^https?://[^/]+", "", u) or "/" for u in re.findall(r"<loc>(.*?)</loc>", sitemap)]
pages += ["/login", "/checkout"]
for p in pages:
    save("index.html" if p == "/" else p.rstrip("/") + "/index.html", get(p))
try:
    get("/__not_found__")
except urllib.error.HTTPError as e:
    save("404.html", e.read())
for f in ["/robots.txt", "/sitemap.xml", "/llms.txt", "/manifest.webmanifest", "/icon.svg"]:
    save(f, get(f))
for f in ["/opengraph-image", "/twitter-image"]:
    save(f, get(f))
for html in glob.glob(os.path.join(OUT, "blog", "*", "index.html")):
    for m in set(re.findall(r'/blog/[a-z0-9-]+/opengraph-image-[a-z0-9]+', open(html, encoding="utf-8").read())):
        save(m, get(m))

# 2. Static assets
shutil.copytree(os.path.join(PROJECT, ".next", "static"), os.path.join(OUT, "_next", "static"), dirs_exist_ok=True)
shutil.copytree(os.path.join(PROJECT, "public"), OUT, dirs_exist_ok=True)

# 3a. CSS: embed fonts (file:// blocks cross-origin font loads) and make url() paths relative
for css in glob.glob(os.path.join(OUT, "_next", "static", "chunks", "*.css")):
    s = open(css).read()

    def embed(m):
        fp = os.path.normpath(os.path.join(os.path.dirname(css), m.group(2)))
        if os.path.exists(fp):
            return "url(data:font/woff2;base64," + base64.b64encode(open(fp, "rb").read()).decode() + ")"
        return m.group(0)

    s = re.sub(r'url\((["\']?)([^)"\']+\.woff2)\1\)', embed, s)
    s = re.sub(r'url\((["\']?)/(?!/)', lambda m: f"url({m.group(1)}../../../", s)
    open(css, "w").write(s)

# 3b. Runtime: relative chunk base path + internal-link handling when opened from disk
runtime = glob.glob(os.path.join(OUT, "_next", "static", "chunks", "turbopack-*.js"))[0]
boot = r"""(function(){try{var s=document.currentScript&&document.currentScript.getAttribute("src");if(s&&s.indexOf("_next/")>-1){self.TURBOPACK_CHUNK_BASE_PATH=s.slice(0,s.indexOf("_next/")+6);}}catch(e){}
if(location.protocol==="file:"&&!window.__pfxLinks){window.__pfxLinks=1;window.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(!a)return;var r=a.getAttribute("href");if(!r||/^(https?:|mailto:|tel:)/.test(r)||a.target==="_blank"||r.charAt(0)==="#")return;e.stopImmediatePropagation();if(r.charAt(0)==="/"&&r.charAt(1)!=="/"){e.preventDefault();var b=(self.TURBOPACK_CHUNK_BASE_PATH||"_next/").replace(/_next\/$/,"");var m=r.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);var p=m[1].replace(/^\/+|\/+$/g,"");location.href=b+(p?p+"/index.html":"index.html")+(m[2]||"")+(m[3]||"");}},true);}})();
"""
original = open(runtime).read()
with open(runtime, "w") as f:
    f.write(boot + original)

# 3c. HTML: relative asset paths (page links are handled by the runtime patch)
for html in glob.glob(os.path.join(OUT, "**", "*.html"), recursive=True):
    d = os.path.relpath(os.path.dirname(html), OUT)
    pre = "" if d == "." else "../" * len(d.split(os.sep))
    s = open(html, encoding="utf-8").read()
    s = s.replace('"/_next/', f'"{pre}_next/').replace('\\"/_next/', f'\\"{pre}_next/')
    s = re.sub(r'(src|href)="/((?:brand|icon\.svg|manifest)[^"]*)"', lambda m: f'{m.group(1)}="{pre}{m.group(2)}"', s)
    open(html, "w", encoding="utf-8").write(s)

with open(os.path.join(OUT, "HOW-TO-OPEN.txt"), "w") as f:
    f.write("""PrimeFX Robot - static website

OPEN ON YOUR COMPUTER: double-click index.html. Everything public works:
pages, navigation, the animated trading terminal, the risk calculator,
the strategy and workflow charts, the FAQ and the mobile menu.

PUT IT ONLINE: upload the CONTENTS of this folder to the root of any web host
(Netlify Drop, Cloudflare Pages, Vercel, cPanel public_html, etc.).

NEEDS A SERVER (use the Next.js project instead): client login and dashboard,
admin area, Stripe checkout, the contact form and live Myfxbook figures.
On this static copy those pages show a "currently unavailable" message.
""")
print(f"Exported {len(pages)} pages to {OUT}")
