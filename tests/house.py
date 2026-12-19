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
 p.locator('.primary').tap()
 p.locator('.third').tap()
 assert p.locator('.pin:disabled').count()==9
 shot('HouseMap')
 p.locator('.pin').first.tap()
 for i in range(21,31):
  print(i)
  p.wait_for_selector(f'[data-house="{i}"]')
  shot('Build'+str(i))
  if i==21:drag(600,300,600,500)
  elif i==25:drag(430,435,430,240)
  elif i==23:
   p.get_by_label('木料').tap()
   p.get_by_label('砖块').tap()
  elif i==24:p.get_by_label('木料').tap()
  elif i==29:p.get_by_label('蓝屋顶').tap()
  elif i==30:p.get_by_label('开门').tap()
  else:drag(220,395,700,395)
  p.wait_for_selector('.win');p.wait_for_timeout(480)
  p.locator('.continue').tap()
  if i==24:
   p.reload()
   p.locator('.dock button').last.tap()
   p.locator('.myHouse').tap()
 p.wait_for_selector('[data-house="31"]')
 shot('Room')
 p.get_by_label('灯',exact=True).tap()
 p.wait_for_selector('.night')
 p.wait_for_timeout(400)
 for key in ['灯','床','小熊']:p.get_by_label(key,exact=True).tap()
 p.reload()
 p.locator('.dock button').last.tap()
 shot('HouseCity')
 p.locator('.townHome').tap()
 p.wait_for_selector('[data-house="31"]')
 assert p.evaluate("JSON.parse(localStorage.getItem('lb:house'))")=={'count':10,'roof':1}
 assert not errors
 print('10/10 room ok')
 b.close()
