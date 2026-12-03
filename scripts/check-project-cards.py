#!/usr/bin/env python3
"""Check project-card animation and reduced-motion image selection in Chromium."""
from pathlib import Path
from xml.etree import ElementTree as ET
import hashlib
import os
import re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
NAMES = ("applied-network-science", "pauls-notes", "arch-notebook")
readme = (ROOT / "README.md").read_text()
pictures = re.findall(r"<picture>[\s\S]*?</picture>", readme)
cards = [p for p in pictures if "assets/projects/" in p]
assert len(cards) == 3
assets = {}
for name in NAMES:
    for suffix in ("", "-motion"):
        path = f"assets/projects/{name}{suffix}.svg"
        data = (ROOT / path).read_bytes()
        root = ET.fromstring(data)
        tracks = [e for e in root.iter() if e.tag.rsplit("}", 1)[-1].startswith("animate")]
        assert bool(tracks) == bool(suffix)
        assert len(data) < 25_000
        assets[path] = data
html = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}img{max-width:100%;height:auto}</style>' + "".join(cards)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None, args=["--no-sandbox"])
    for reduced in ("no-preference", "reduce"):
        context = browser.new_context(viewport={"width": 375, "height": 600}, reduced_motion=reduced)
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
            suffix = "-motion" if reduced == "no-preference" else ""
            assert image.evaluate("(img) => img.currentSrc").endswith(f"/{name}{suffix}.svg")
            a = image.screenshot(animations="allow")
            page.wait_for_timeout(1400)
            b = image.screenshot(animations="allow")
            assert (hashlib.sha256(a).digest() != hashlib.sha256(b).digest()) == bool(suffix), (name, reduced)
            print(name, reduced, "PASS", flush=True)
        context.close()
    browser.close()
