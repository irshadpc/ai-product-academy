from playwright.sync_api import sync_playwright
from pathlib import Path
import os
p=Path(__file__).parent
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH', '/usr/bin/chromium'),headless=True,args=['--no-sandbox']); page=b.new_page(viewport={'width':1360,'height':900}); errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 page.set_content((p/'index.html').read_text()); assert page.locator('h1').inner_text().startswith('Learn how AI systems work')
 if os.environ.get('SCREENSHOT_DIR'):
  path=Path(os.environ['SCREENSHOT_DIR']);path.mkdir(parents=True,exist_ok=True);page.screenshot(path=path/'home-preview.png')
 for i in range(12):
  for j in range(3):
   page.evaluate(f"go('lesson',{i},{j})"); assert page.locator('h2').count()==1
   page.locator('input[name=q]').nth(0).check();page.get_by_role('button',name='Check answer').click();assert page.locator('#qfeedback').inner_text()
  page.evaluate(f"go('lab',{i})"); assert page.locator('#result').inner_text().strip(); page.locator('#v0').fill(page.locator('#v0').get_attribute('max'));assert page.locator('#result').inner_text().strip();page.get_by_role('button',name='Reset parameters').click()
 page.evaluate("go('lab',0)");assert '$0.009' in page.locator('#result').inner_text(); page.locator('#v0').fill('12000'); assert page.locator('#result').inner_text().count('CONTEXT OVERFLOW')==2;page.get_by_role('button',name='Reset parameters').click()
 if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=path/'lab-preview.png',full_page=True)
 page.evaluate("go('lab',3)");page.locator('#v0').fill('49');page.locator('#v1').fill('1');assert 'BLOCK' in page.locator('#result').inner_text();page.get_by_role('button',name='Reset parameters').click()
 page.evaluate("go('lab',7)");assert 'Executed value\n$100' in page.locator('#result').inner_text();page.locator('#v2').fill('0');assert 'Executed value\n$0' in page.locator('#result').inner_text();
 page.evaluate("go('lab',4)");page.locator('#v0').fill('0');page.locator('#v4').fill('2');page.get_by_role('button',name='Run UX').click();page.wait_for_timeout(100);assert 'SERVICE ERROR' in page.locator('#ux').inner_text();page.get_by_role('button',name='Cancel').click();assert 'CANCELLED' in page.locator('#ux').inner_text()
 page.evaluate("go('gold')");assert page.locator('select').count()==50;page.locator('select').first.select_option('pass');assert '1/50' in page.locator('main').inner_text()
 page.evaluate("go('lesson',0,0)");page.get_by_role('button',name='Mark complete').click();page.evaluate("go('home');go('lesson',0,0)");assert page.get_by_role('button',name='Completed ✓').count()==1
 for v in ['home','curriculum','labs','interview','build','gold','progress','glossary']:page.evaluate(f"go('{v}')");assert page.locator('main').inner_text()
 page.set_viewport_size({'width':390,'height':844});page.evaluate("go('home')"); assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');page.evaluate("go('lab',0)"); assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');
 assert not errs,errs
 print('PASS: 36 lessons, 12 labs, eight navigation views, golden grading, session progress, model/agent/release checks, mobile width and no JS exceptions')
 b.close()
