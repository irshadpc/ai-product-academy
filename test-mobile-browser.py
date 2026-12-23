"""Browser gate for the Academy shell; serves checked-in HTML without a server."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent

def verify(browser, width, theme):
    page = browser.new_page(viewport={'width': width, 'height': 844}, color_scheme=theme)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('https://academy.test/', lambda route: route.fulfill(
        path=ROOT / 'index.html', content_type='text/html'))
    page.goto('https://academy.test/')
    nav = page.get_by_role('navigation', name='Main navigation')
    buttons = nav.get_by_role('button')
    assert buttons.count() == 8
    if theme == 'dark':
        if page.locator('html').get_attribute('data-theme') != 'dark':
            page.locator('#theme').click()
        assert page.locator('html').get_attribute('data-theme') == 'dark'
    for index, button in enumerate(buttons.all()):
        label = button.inner_text().strip()
        assert button.is_visible()
        if width <= 760:
            box = button.bounding_box()
            assert box['height'] >= 44 and box['width'] >= 44, (width, label, box)
            assert 0 <= box['x'] and box['x'] + box['width'] <= width + 1, (width, label, box)
            assert 0 <= box['y'] and box['y'] + box['height'] <= 845, (width, label, box)
        button.focus()
        page.keyboard.press('Enter')
        assert page.evaluate("document.activeElement === document.querySelector('main h1, main h2')"), (width, theme, label, page.evaluate('document.activeElement.tagName'))
        assert buttons.nth(index).get_attribute('aria-current') == 'page'
        assert nav.locator('[aria-current=page]').count() == 1
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, label)
        if width <= 760:
            page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
            assert page.evaluate("document.querySelector('footer').getBoundingClientRect().bottom <= document.querySelector('header nav').getBoundingClientRect().top + 1"), (width, label)
    # Direct links must select the parent destination, including after reload.
    for fragment, parent in [('lesson/0/0', 'Curriculum'), ('lab/0/0', 'Playground')]:
        page.goto('https://academy.test/#' + fragment)
        page.reload()
        assert nav.locator('[aria-current=page]').inner_text().strip().endswith(parent)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.emulate_media(reduced_motion='reduce')
    page.goto('https://academy.test/#home/0/0')
    # The redesigned homepage has a static cost chart; future SVG animation must
    # still respect the user's reduced-motion setting.
    assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
    for animation in page.locator('.hero-art animate').all():
        assert animation.evaluate("(el) => getComputedStyle(el).display") == 'none'
    assert page.evaluate("document.querySelector('main').getAnimations({subtree:true}).every(a=>a.playState!=='running')")
    assert not errors, errors
    page.close()

if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        for width in (320, 390, 768, 1440):
            for theme in ('light', 'dark'):
                verify(browser, width, theme)
            print(f'PASS: all eight destinations and keyboard focus at {width}px, light and dark')
        browser.close()
