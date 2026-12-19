import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1000,'height':750},has_touch=True)
 p.set_default_timeout(30000)
 errors=[]
 p.on('pageerror',lambda e:(print(str(e)),errors.append(str(e))))
 p.on('console',lambda e:print(e.text[:300]) if e.type=='error' else None)
 p.goto(Path('Dig.html').resolve().as_uri())
 def shot(name):
  p.wait_for_timeout(580);p.screenshot(path=name+'.png')
 session=p.context.new_cdp_session(p)
 def drag(x,y,u,v):
  for event,points in [('touchStart',[dict(x=x,y=y,id=0)]),('touchMove',[dict(x=u,y=v,id=0)]),('touchEnd',[])]:
   session.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=points))
 shot('Welcome6')
 p.locator('.garageEntry').tap()
 shot('Dozer6')
 drag(180,419,420,419)
 drag(440,419,693,419)
 p.wait_for_selector('[data-complete=true]')
 print('dozer ok')
 p.locator('.forward').tap();shot('Loader6')
 drag(200,442,374,442)
 p.wait_for_selector('[data-stage="1"]')
 drag(570,490,570,284)
 p.wait_for_selector('[data-complete=true]')
 shot('Dump6')
 print('loader ok')
 p.locator('.forward').tap();shot('Roller6')
 drag(200,440,723,440);p.wait_for_selector('[data-stage="1"]')
 drag(724,440,173,440)
 p.wait_for_selector('[data-complete=true]')
 shot('Flat6')
 print('roller ok')
 assert p.evaluate("localStorage.getItem('lb:fleet')")=='7'
 p.get_by_label('车队返回首页').tap();p.locator('.dock button').first.tap()
 shot('Dig6')
 p.reload()
 p.locator('.garageEntry').tap()
 assert p.locator('.switcher button').filter(has_text='✓').count()==3
 print('3/3 persisted')
 assert not errors
 b.close()
