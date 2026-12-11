"""Offline Chromium regression for the capacity lab (no network navigation).
Setup: python -m pip install playwright; python -m playwright install chromium
Run: python test-capacity-browser.py
Optionally set CHROMIUM_PATH to a system Chromium executable.
The actual local page, styles and scripts are inlined in their original order.
This tests browser interactions and layout, not hosting or asset delivery.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent

def fixture():
    page = (ROOT / 'capacity-lab.html').read_text(encoding='utf-8')
    page = page.replace('<link rel="stylesheet" href="./career.css">', '<style>' + (ROOT / 'career.css').read_text(encoding='utf-8') + '</style>', 1)
    for name in ('capacity-engine.js', 'capacity-ui.js'):
        tag = f'<script src="./{name}"></script>'
        assert tag in page, f'Missing script: {name}'
        page = page.replace(tag, '<script>' + (ROOT / name).read_text(encoding='utf-8') + '</script>', 1)
    return page


def test(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_content(fixture())
    def run():
        page.get_by_role('button', name='Run experiment').click()
        assert page.locator('#results').is_visible()
        assert page.evaluate('document.activeElement.id') == 'result-title'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    def preset(name):
        page.locator(f'[data-preset={name}]').click()
    def compare():
        return page.locator('#compare').inner_text()
    page.locator('#baseline').click()
    assert 'Run an experiment first' in page.locator('#error').inner_text()
    preset('healthy')
    page.locator('#prediction').fill('0')
    run()
    assert 'absolute error: 0' in page.locator('#predResult').inner_text()
    assert page.locator('#timeline tr').count() == 60
    # Editing the form does not change the baseline of the last executed run.
    page.locator('#arrival').fill('90')
    page.locator('#baseline').click()
    assert 'pending 0, rejected 0' in compare()
    preset('overload')
    run()
    assert 'Comparison unavailable' in compare() and 'Incoming requests / second' in compare()
    assert 'Current minus saved baseline' not in compare()
    # Same total offered requests (1800) but a different rate and duration.
    page.locator('#arrival').fill('60')
    page.locator('#seconds').fill('30')
    run()
    assert 'Comparison unavailable' in compare() and 'Experiment duration' in compare()
    # Equal workload: allow a fault/capacity change and disclose the changed inputs.
    preset('outage')
    run()
    assert 'Current minus saved baseline' in compare() and 'Changed settings:' in compare()
    assert 'Fault duration' in compare()
    page.locator('#baseline').click()
    assert 'pending 0, rejected 0' in compare()
    assert 'No settings changed' in compare()
    assert page.locator('#compare').get_attribute('aria-live') == 'polite'
    page.locator('summary').click()
    assert page.locator('#timeline').is_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as p:
        executable = os.environ.get('CHROMIUM_PATH')
        browser = p.chromium.launch(headless=True, **({'executable_path': executable} if executable else {}))
        try:
            for width, height in ((1360, 900), (390, 844), (320, 740)):
                page = browser.new_page(viewport={'width': width, 'height': height})
                test(page)
                page.close()
                print(f'PASS: capacity browser interactions at {width}x{height}')
        finally:
            browser.close()
