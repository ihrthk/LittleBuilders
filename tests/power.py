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
 p.evaluate("""() => {
 for(const key of ['lb:ch1','lb:ch2'])localStorage.setItem(key,JSON.stringify(Array(10).fill(1)))
 localStorage.setItem('lb:house',JSON.stringify({count:10,roof:1}))
 }""")
 p.reload()
 def city():p.locator('.dock button').last.tap()
 def phase(i):p.wait_for_selector(f'[data-phase="{i}"]',timeout=12000)
 def deliver():
  drag(180,410,325,410)
  drag(300,410,470,410)
  phase(1)
  p.wait_for_timeout(450)
  p.locator('.siloTap').tap()
  phase(2)
 city()
 shot('PowerMap')
 for i in range(2):
  p.locator('.powerPin').nth(i).tap()
  phase(0)
  if not i:shot('Tanker')
  deliver()
  if not i:
   p.reload();city();p.locator('.wind').tap();phase(2)
  drag(320,505,320,250)
  phase(3)
  shot('Station'+str(i))
  if i:drag(320,487,320,250)
  else:drag(153,366,500,366)
  phase(4)
  shot('Live'+str(i))
  p.locator('.generator button').first.tap()
  p.wait_for_selector('[data-speed="0"]')
  p.locator('.generator button').last.tap()
  p.wait_for_selector('[data-speed="2"]')
  p.locator('.powerExit').tap()
  p.wait_for_selector('.atlas')
  print('station',i,'ok')
 p.reload();city()
 assert p.locator('.powerPin[data-stage="4"]').count()==2
 shot('PowerTown')
 p.locator('.back').tap()
 p.locator('.garageEntry').tap()
 shot('Fleet12')
 p.locator('.switcher button').last.tap()
 phase(0);deliver()
 p.locator('.again').tap();phase(0)
 assert p.evaluate("JSON.parse(localStorage.getItem('lb:grid')).water.speed")==2
 assert not errors
 print('delivery and persistence ok')
 b.close()
