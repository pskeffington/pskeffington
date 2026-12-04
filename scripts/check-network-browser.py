#!/usr/bin/env python3
"""Browser acceptance for the committed animated SVGs. Requires Playwright (QA only)."""
from pathlib import Path
from xml.etree import ElementTree as ET
import hashlib
import json
import os
import re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets" / "website-theme"
NAMES = {"dark": "scholarly-banner-motion.svg", "light": "scholarly-banner-motion-light.svg"}
STATIC = {"dark": "scholarly-banner-static.svg", "light": "scholarly-banner-static-light.svg"}
NS = {"svg": "http://www.w3.org/2000/svg"}

def check_source(path):
    root = ET.parse(path).getroot()
    tracks = root.findall(".//svg:animate", NS)
    assert len(tracks) == 294
    for a in tracks:
        values = a.attrib["values"].split(";")
        assert len(values) == 73 and values[0] == values[-1]
        assert a.attrib["dur"] == "18s" and a.attrib["calcMode"] == "linear"
    assert path.stat().st_size < 400_000

def main():
    for name in NAMES.values():
        check_source(ASSETS / name)
    for name in STATIC.values():
        root = ET.parse(ASSETS / name).getroot()
        assert not any(e.tag.rsplit("}", 1)[-1].startswith("animate") or e.tag.rsplit("}", 1)[-1] == "set" for e in root.iter())
        assert (ASSETS / name).stat().st_size < 15_000
    readme = (ROOT / "README.md").read_text()
    picture = re.search(r"<picture>[\s\S]*?</picture>", readme).group(0)
    html = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;padding:16px}picture,img{display:block;width:100%;max-width:1200px;height:auto}</style>' + picture
    results = []
    # Route only local repository assets, avoiding external network or GitHub caching.
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None, args=["--no-sandbox"])
        for theme, name in NAMES.items():
            for width in (375, 1280):
                for reduced in ("no-preference", "reduce"):
                    ctx = browser.new_context(viewport={"width": width, "height": 500}, color_scheme=theme, reduced_motion=reduced)
                    page = ctx.new_page()
                    def route(request):
                        url = request.request.url
                        if url == "http://header.test/":
                            request.fulfill(content_type="text/html", body=html)
                        elif url.rsplit("/",1)[-1] in (*NAMES.values(), *STATIC.values()):
                            request.fulfill(content_type="image/svg+xml", body=(ASSETS / url.rsplit("/",1)[-1]).read_bytes())
                        else:
                            request.abort()
                    page.route("**/*", route)
                    page.goto("http://header.test/")
                    image = page.locator("picture img")
                    image.evaluate("(img) => img.decode()")
                    current = image.evaluate("(img) => img.currentSrc")
                    expected = STATIC[theme] if reduced == "reduce" else name
                    assert current.endswith("/" + expected), (theme, reduced, current)
                    bounds = image.bounding_box()
                    assert bounds["width"] <= width - 32 + 1
                    assert abs(bounds["width"]/bounds["height"] - 1200/296) < .05
                    first = image.screenshot(animations="allow")
                    page.wait_for_timeout(1800)
                    second = image.screenshot(animations="allow")
                    changed = hashlib.sha256(first).digest() != hashlib.sha256(second).digest()
                    assert changed == (reduced == "no-preference"), (theme,width,reduced,changed)
                    results.append({"theme":theme,"width":width,"motion":reduced,"pixels_changed":changed,"asset":expected})
                    print(results[-1], flush=True)
                    ctx.close()
            # Deterministic inspection of the actual SVG SMIL timeline.
            page = browser.new_page(color_scheme=theme, reduced_motion="no-preference")
            page.set_content((ASSETS / name).read_text())
            state = page.evaluate("""() => {
              const svg=document.querySelector('svg'); svg.pauseAnimations();
              const circles=[...svg.querySelectorAll('.motion circle')];
              function coords(t){svg.setCurrentTime(t);return circles.map(c=>[c.cx.animVal.value,c.cy.animVal.value,c.r.animVal.value]);}
              return {start:coords(0),mid:coords(9),end:coords(18)};
            }""")
            assert state["start"] and state["start"] != state["mid"]
            assert all(abs(a-b)<.02 for x,y in zip(state["start"],state["end"]) for a,b in zip(x,y))
            page.close()
        version=browser.version
        browser.close()
    print(json.dumps({"chromium":version,"cases":results,"inline_loop_closure":"pass"},indent=2))

if __name__ == "__main__":
    main()
