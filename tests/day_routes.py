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
 for (const k of ['lb:ch1','lb:ch2'])localStorage.setItem(k,JSON.stringify(Array(10).fill(1)))
 localStorage.setItem('lb:house',JSON.stringify({count:10,roof:2}))
 localStorage.setItem('lb:routine',JSON.stringify({count:10,vehicle:0,shirt:0,food:0}))
 }""")
 p.reload()
 p.locator('.builderID').tap()
 assert '40 / 40' in p.locator('.builder p').inner_text()
 p.get_by_label('收起').tap()
 p.locator('.primary').tap()
 p.locator('.fourth').tap()
 for i in [0,2]:
  p.locator('.pin').nth(5).tap()
  p.locator('.dayPick button').nth(i).tap()
  p.wait_for_selector('.win');p.wait_for_timeout(500)
  p.locator('.win button').first.tap()
  p.wait_for_selector('.atlas',timeout=4000)
  p.locator('.pin').nth(7).tap()
  shot('Route'+str(i))
  drag(160,445,522,445)
  p.wait_for_selector('.win')
  p.wait_for_selector('.win');p.wait_for_timeout(500)
  p.locator('.win button').first.tap()
  p.wait_for_selector('.atlas',timeout=4000)
  assert p.evaluate("JSON.parse(localStorage.getItem('lb:routine')).vehicle")==i
  print('vehicle',i,'ok')
 p.locator('.switch').tap()
 shot('DayTown')
 assert p.locator('.townHome').count()==1
 assert p.locator('.highway').count()==1
 assert not errors
 b.close()
