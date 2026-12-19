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
 localStorage.setItem('lb:ch1',JSON.stringify(Array(10).fill(1)))
 localStorage.setItem('lb:ch2',JSON.stringify(Array(10).fill(1)))
 }""")
 p.reload()
 if p.viewport_size['width']==1180:shot('WideHome9')
 shot('Home9')
 p.locator('.builderID').tap()
 p.locator('.pickRow').first.locator('button').nth(1).tap()
 assert '20 / 40' in p.locator('.builder p').inner_text()
 shot('Hat9')
 p.locator('.engines button').first.tap()
 p.wait_for_selector('.pipLine:has-text("Shanshan")')
 shot('Dig9')
 p.locator('.homeBtn').tap()
 p.locator('.dock button').last.tap()
 p.locator('.parkPlot').tap()
 p.locator('.pickRow button').last.tap()
 p.locator('.toTown').tap()
 p.locator('.signed').tap()
 shot('Town9')
 p.set_viewport_size(dict(width=1180,height=700))
 shot('WideTown9')
 p.reload()
 if p.viewport_size['width']==1180:shot('WideHome9')
 p.locator('.builderID').tap()
 assert p.locator('.pickRow button[aria-pressed=true]').inner_text()=='红色'
 p.locator('.engines button').last.tap()
 p.wait_for_selector('[data-machine="2"]')
 p.get_by_label('车队返回首页').tap()
 p.locator('.dock button').last.tap()
 p.wait_for_selector('.spinMill')
 assert p.locator('.city.passed').count()==10
 assert not errors
 print('builder persistence, machines, city and credit ok')
 b.close()
