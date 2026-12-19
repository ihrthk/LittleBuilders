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
 shot('Home8')
 p.locator('.lexicon').tap()
 shot('Book8')
 for name in ['up','wheel loader']:
  p.get_by_label('收藏 '+name,exact=True).tap()
 p.get_by_label('听 wheel loader',exact=True).tap()
 p.reload()
 p.locator('.lexicon').tap()
 p.locator('.book nav button').nth(1).tap()
 assert p.locator('.wordCard').count()==2
 p.locator('.reviewNow').tap()
 p.wait_for_selector('main[data-target=up][data-heard=true]')
 drag(460,372,460,288)
 p.wait_for_selector('main[data-target=loader][data-heard=true]')
 shot('Review8')
 p.locator('.hint').tap()
 p.wait_for_selector('[data-pick="1"].suggest')
 p.locator('[data-pick="1"]').tap()
 p.wait_for_selector('.win')
 p.locator('.choices button').last.tap()
 p.locator('.book nav button').last.tap()
 shot('Report8')
 data=p.evaluate("JSON.parse(localStorage.getItem('lb:book:1'))")
 assert data['up']['level']==1 and data['loader']['level']==0
 assert data['up']['due']==data['loader']['due']>0
 print('favorites, review, timing ok')
 p.get_by_label('关闭记录').tap()
 p.touchscreen.tap(173,410)
 p.wait_for_selector('.pipLine:has-text("Hello, excavator!")')
 drag(460,372,460,487)
 p.wait_for_selector('.pipLine:has-text("You got some sand!")')
 shot('Pip8')
 drag(460,487,460,317)
 p.wait_for_selector('.pipLine:has-text("Up, up, up!")')
 drag(460,317,665,297)
 p.wait_for_selector('main[data-state=drive]')
 assert not errors
 print('Pip tap, dig, lift, load ok')
 b.close()
