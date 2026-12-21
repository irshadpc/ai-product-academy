"""Offline Chromium smoke test: python test-attention-browser.py."""
import mimetypes
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent
ORIGIN = "https://academy.test"
ASSETS = {"career.html", "career.css", "career.js", "career-data.js",
          "attention-lab.html", "attention-lab.js"}

def serve(route):
    url = urlsplit(route.request.url)
    name = url.path.lstrip("/")
    if url.netloc != "academy.test" or name not in ASSETS:
        return route.abort()
    content_type = mimetypes.guess_type(name)[0] or "text/plain"
    route.fulfill(path=ROOT / name, content_type=content_type)

def verify(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 844})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("**/*", serve)
    page.goto(ORIGIN + "/career.html")
    link = page.get_by_role("link", name="Paper to code: causal attention")
    expect(link).to_be_visible()
    link.focus()
    page.keyboard.press("Enter")
    expect(page).to_have_url(ORIGIN + "/attention-lab.html")
    expect(page.get_by_role("heading", name="What can a token attend to?")).to_be_visible()
    page.keyboard.press("Tab")
    assert page.evaluate("document.activeElement.classList.contains('skip')")
    page.keyboard.press("Enter")
    assert page.evaluate("document.activeElement.id === 'main'")
    label = page.get_by_label("Will the later")
    label.focus()
    page.keyboard.press("End")
    assert label.input_value() == "no"
    page.keyboard.press("Tab")
    page.keyboard.press("Enter")
    expect(page.get_by_role("status")).to_contain_text("Correct.")
    expect(page.locator("#logit-2")).to_have_text("Masked")
    expect(page.locator("#weight-2")).to_have_text("0.000")
    expect(page.locator("#vector")).to_have_text("[0.269, 0.731]")
    mask = page.get_by_label("Enable causal mask")
    mask.focus()
    page.keyboard.press("Space")
    expect(page.locator("#result")).to_be_hidden()
    expect(page.get_by_role("status")).to_be_empty()
    label.focus()
    page.keyboard.press("Home")
    page.keyboard.press("ArrowDown")
    assert label.input_value() == "yes"
    page.keyboard.press("Tab")
    page.keyboard.press("Enter")
    expect(page.get_by_role("status")).to_contain_text("Correct.")
    expect(page.locator("#weight-2")).to_have_text("0.665")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    page.close()
    print(f"PASS: keyboard prediction, mask, reset and layout at {width}px")

if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        for width in (320, 390, 768, 1360):
            verify(browser, width)
        browser.close()
