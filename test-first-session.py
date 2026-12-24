"""Offline first-session regression for the Academy homepage."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parent
URL="https://academy.test/"
def main_heading_focused(page):
    return page.evaluate("document.activeElement === document.querySelector('main h1, main h2')")

def check(browser,width,theme):
    page=browser.new_page(viewport={"width":width,"height":900},color_scheme=theme)
    page.set_default_timeout(6000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("**/*",lambda route:route.fulfill(path=ROOT/"index.html",content_type="text/html") if route.request.url.split("#")[0]==URL else route.abort())
    page.goto(URL)
    if theme=="dark" and page.locator("html").get_attribute("data-theme")!="dark":
        page.locator("#theme").click()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    if theme=="light" and width in (390,1360) and os.environ.get("SCREENSHOT_DIR"):
        page.screenshot(path=Path(os.environ["SCREENSHOT_DIR"])/f"home-{width}.png")
    start=page.get_by_role("button",name="Start lesson",exact=True)
    start.focus()
    page.keyboard.press("Enter")
    assert page.evaluate("location.hash === '#lesson/0/0'")
    first_focus=main_heading_focused(page)
    page.get_by_role("button",name="Mark complete").click()
    page.goto(URL)
    page.reload()
    start=page.get_by_role("button",name="Start lesson",exact=True)
    start.focus()
    page.keyboard.press("Enter")
    assert page.evaluate("location.hash === '#lesson/0/1'")
    trigger=page.locator('button[onclick="openSearch()"]')
    trigger.focus()
    page.keyboard.press("Control+k")
    q=page.locator("#globalquery")
    expect(q).to_be_focused()
    q.fill("reconciliation")
    hits=page.locator("#globalresults .result")
    n=hits.count()
    page.keyboard.press("Escape")
    restored=trigger.evaluate("el=>document.activeElement===el")
    if os.environ.get("BASELINE_ONLY"):
        print(f"BASE {width}/{theme}: heading_focus={first_focus}, reconciliation_hits={n}, restore_focus={restored}")
        page.close()
        return
    assert first_focus and n>0 and restored
    page.keyboard.press("Enter")
    expect(q).to_be_focused()
    q.fill("reconciliation")
    expect(hits.first).to_be_visible()
    page.keyboard.press("Shift+Tab")
    close=page.get_by_role("button",name="Close",exact=True)
    expect(close).to_be_focused()
    page.keyboard.press("Shift+Tab")
    expect(hits.last).to_be_focused()
    page.keyboard.press("Tab")
    expect(close).to_be_focused()
    page.keyboard.press("Tab")
    expect(q).to_be_focused()
    page.keyboard.press("Tab")
    expect(hits.first).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator("#searchoverlay")).to_have_count(0)
    assert main_heading_focused(page)
    assert page.evaluate("!document.querySelector('.shell').inert")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors,errors
    page.close()
    print(f"PASS {width}/{theme}: start, resume, search, Escape restoration, Tab loop, result focus")

if __name__=="__main__":
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        for width in (320,390,768,1360):
            for theme in ("light","dark"):
                check(b,width,theme)
        b.close()
