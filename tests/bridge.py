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
 p.get_by_text('我的城市',exact=True).tap()
 shot('Town14')
 p.locator('.bridgeEntry').tap()
 def at(n):p.wait_for_selector('[data-stage="'+str(n)+'"]',timeout=22000)
 at(0);shot('Crane14')
 for i in range(3):
  drag(190,460,190,305);at(i*3+1)
  drag(190,300,360+140*i,300);at(i*3+2)
  if i==2:shot('Span14')
  drag(360+140*i,300,360+140*i,460);at(i*3+3)
 shot('Drive14')
 drag(165,410,824,410);at(10);shot('Won14')
 for i in range(2):
  p.wait_for_timeout(550)
  p.get_by_text('接新订单',exact=False).tap();at(11)
  if not i:shot('Shop14')
  p.locator('[data-cargo]').first.tap()
  p.wait_for_timeout(500)
  if p.locator('.correct').count():p.locator('.correct').tap()
  at(12);drag(183,396,825,396);at(13)
 p.reload()
 p.locator('.primary').tap()
 p.locator('.bridgeEntry').tap()
 at(10)
 assert '2 份' in p.locator('.riverWin').inner_text()
 p.get_by_text('‹ 小镇',exact=True).tap();shot('Open14')
 p.locator('.riverMap').tap();at(11)
 assert not errors
 print('10 steps, two deliveries, resume passed')
 b.close()
