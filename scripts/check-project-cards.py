#!/usr/bin/env python3
"""Check all featured SVGs for responsive theme selection and reduced motion."""
from pathlib import Path
from xml.etree import ElementTree as ET
import hashlib
import os
import re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
NAMES = ("projects/applied-network-science", "projects/pauls-notes", "projects/arch-notebook", "research-workflow")
readme = (ROOT / "README.md").read_text()
pictures = re.findall(r"<picture>[\s\S]*?</picture>", readme)
cards = [p for p in pictures if "assets/website-theme/projects/" in p or "assets/website-theme/research-workflow" in p]
assert len(cards) == len(NAMES)
assets = {}
for name in NAMES:
    for motion in ("", "-motion"):
        for theme in ("", "-light"):
            path = f"assets/website-theme/{name}{motion}{theme}.svg"
            data = (ROOT / path).read_bytes()
            root = ET.fromstring(data)
            tracks = [e for e in root.iter() if e.tag.rsplit("}", 1)[-1].startswith("animate")]
            assert bool(tracks) == bool(motion)
            assert len(data) < 25_000
            assets[path] = data
html = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}picture{display:inline-block;max-width:100%}img{max-width:100%;height:auto}</style>' + "".join(cards)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None, args=["--no-sandbox"])
    for theme in ("dark", "light"):
        for width in (375, 1280):
            for reduced in ("no-preference", "reduce"):
                context = browser.new_context(viewport={"width": width, "height": 800}, reduced_motion=reduced, color_scheme=theme)
                page = context.new_page()
                def route(r):
                    path = r.request.url.removeprefix("http://cards.test/")
                    if path == "":
                        r.fulfill(content_type="text/html", body=html)
                    elif path in assets:
                        r.fulfill(content_type="image/svg+xml", body=assets[path])
                    else:
                        r.abort()
                page.route("**/*", route)
                page.goto("http://cards.test/")
                for i, name in enumerate(NAMES):
                    image = page.locator("picture img").nth(i)
                    image.evaluate("(img) => img.decode()")
                    suffix = ("-motion" if reduced == "no-preference" else "") + ("-light" if theme == "light" else "")
                    expected = f"/assets/website-theme/{name}{suffix}.svg"
                    assert image.evaluate("(img) => img.currentSrc").endswith(expected), (name, theme, reduced)
                    bounds = image.bounding_box()
                    assert bounds["width"] <= width + 1 and bounds["height"] > 0
                    a = image.screenshot(animations="allow")
                    page.wait_for_timeout(1600)
                    b = image.screenshot(animations="allow")
                    assert (hashlib.sha256(a).digest() != hashlib.sha256(b).digest()) == (reduced == "no-preference"), (name, theme, width, reduced)
                    print(name, theme, width, reduced, "PASS", flush=True)
                context.close()
    browser.close()
