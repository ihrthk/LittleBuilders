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
 p.evaluate("localStorage.setItem('lb:ch1',JSON.stringify(Array(10).fill(2)))")
 p.reload()
 p.locator('.primary').tap()
 assert p.locator('.passed').count()==10
 p.locator('.chapters').tap()
 shot('Map7')
 p.locator('.pin').first.tap()
 for j in range(11,21):
  print('level',j)
  p.wait_for_selector(f'[data-job="{j}"]')
  if j in (11,14,17):
   if j==11:
    shot('Pick7')
    for _ in range(2):p.locator('[data-pick="1"]').tap()
    p.wait_for_selector('.suggest')
   p.locator(f'[data-pick="{(j-11)//3}"]').tap()
  else:
   seq={12:[0],13:[0,0],15:[1],16:[1,1],18:[2],19:[2],20:[0,1,2]}[j]
   for n,i in enumerate(seq):
    p.wait_for_selector(f'[data-round="{n}"]')
    p.wait_for_selector(f'[data-machine="{i}"][data-stage="0"]')
    if j==20 and n==1:shot('Team7')
    drag(180,430,760,430)
    if i==1:drag(548,520,548,243)
    if i==2 and j!=18:drag(760,445,161,445)
    if n<len(seq)-1:p.locator('.continue').tap()
  p.locator('.continue').tap()
 p.wait_for_selector('.highway')
 p.reload();p.locator('.dock button').last.tap()
 p.wait_for_selector('.highway')
 shot('City7')
 assert p.locator('.city.passed').count()==10
 assert p.evaluate("JSON.parse(localStorage.getItem('lb:ch2'))")==[1]*10
 car=p.locator('.highway>g').first
 x=car.bounding_box()['x']
 p.wait_for_timeout(600)
 assert car.bounding_box()['x']!=x
 assert p.evaluate("localStorage.getItem('lb:fleet')") is None
 assert not errors
 print('10/10, chapter one preserved, road and cars ok')
 b.close()
