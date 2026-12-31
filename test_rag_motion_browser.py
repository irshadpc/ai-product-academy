from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as w:
        b=w.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        page=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
        errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(base)
        page.get_by_role('link',name='Concepts in motion: RAG reranking').click()
        assert page.get_by_role('heading',name='Why reranking matters').is_visible()
        assert page.get_by_role('button',name='Previous').is_disabled()
        assert page.get_by_role('button',name='Play',exact=True).is_visible()
        page.get_by_role('button',name='3. Score').focus()
        page.keyboard.press('Enter')
        assert page.locator('#documents li').evaluate_all('(els)=>els.map(e=>e.dataset.id)')==['A','B','C']
        page.get_by_role('button',name='4. Rerank').click()
        assert page.locator('#documents li').evaluate_all('(els)=>els.map(e=>e.dataset.id)')==['C','A','B']
        assert page.evaluate('document.getAnimations().length')==0
        assert page.get_by_role('button',name='4. Rerank').get_attribute('aria-current')=='step'
        page.get_by_role('button',name='5. Ground').click()
        assert '[C]' in page.locator('#answer').inner_text()
        assert page.get_by_role('button',name='Next').is_disabled()
        page.get_by_role('checkbox',name='Use reranking').uncheck()
        assert 'does not establish' in page.locator('#answer').inner_text()
        assert 'does not establish' in page.get_by_role('status').inner_text()
        page.get_by_role('button',name='Replay').click()
        assert page.get_by_role('button',name='Pause').is_visible()
        page.get_by_role('button',name='Pause').click()
        assert page.locator('#counter').inner_text()=='Step 1 of 5'
        for width in (320,390,1440):
            page.set_viewport_size({'width':width,'height':900})
            page.get_by_role('button',name='5. Ground').click()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        page.goto(base)
        page.evaluate("go('lesson',2,0)")
        assert page.get_by_role('link',name='Explore RAG reranking').is_visible()
        assert not errors,errors
        b.close()
    print('PASS: homepage and lesson entry, keyboard, rank order, evidence/abstention, playback controls, live status, reduced motion, 320/390/1440 widths, no JS errors')
finally:
    server.shutdown();server.server_close()
