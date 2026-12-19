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
 if os.getenv("QUICK"):p.add_init_script("const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){this.playbackRate.value=4;return start.apply(this,args)}")
 p.goto(Path('Dig.html').resolve().as_uri())
 def shot(name):
  p.wait_for_timeout(580);p.screenshot(path=name+'.png')
 session=p.context.new_cdp_session(p)
 def drag(x,y,u,v):
  for event,points in [('touchStart',[dict(x=x,y=y,id=0)]),('touchMove',[dict(x=u,y=v,id=0)]),('touchEnd',[])]:
   session.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=points))
 p.set_default_timeout(45000)
 def tap(s):p.locator(s).first.tap()
 def ready():p.locator('.rehear:enabled').wait_for()
 def advance():tap('.advance:enabled')
 if os.getenv('DAILY'):
  shot('home21');tap('.todayEntry')
  for n in range(6):
   p.locator('[data-round="'+str(n)+'"]').wait_for()
   ready()
   if n==0:shot('review21')
   if n==2:shot('demo21')
   if n==4:
    p.reload();tap('.todayEntry');ready()
   print(n,p.locator('.rehear').inner_text())
   key=p.evaluate("()=>{const a=JSON.parse(localStorage['lb:today']);return a.step<2?a.review[a.step]:a.order[a.step-4]}")
   tap('[data-card="'+key+'"]' if key else '[data-card]')
   advance()
  p.locator('.dayFinish').wait_for()
  assert p.evaluate("JSON.parse(localStorage['lb:today']).step")==6
  tap('.dayFinish button')
  tap('.lexicon')
  p.get_by_text('游乐场',exact=True).tap()
  assert p.locator('.wordCard').count()==2
 else:
  tap('.primary');shot('map21');tap('.rideEntry')
  for n in range(10):
   p.locator('[data-round="'+str(n)+'"]').wait_for()
   ready()
   line=p.locator('.rehear').inner_text().lower()
   print(n,line)
   if n in [0,2,4,5,7]:shot('ride21-'+str(n))
   if n in (4,5,6):
    a=p.locator('.haulHandle').bounding_box()
    x,y=a['x']+a['width']/2,a['y']+a['height']/2
    drag(x,y,x+560 if n==4 else x,y if n==4 else y+135)
   else:
    target='slide' if 'slide' in line or n==9 else 'swing'
    if n==2:
     tap('[data-ride]:not([data-ride="'+target+'"])')
     ready()
     assert p.locator('.rideZone.lit').get_attribute('aria-label')==target
    tap('[data-ride="'+target+'"]')
   if n==9:shot('Play21')
   advance()
  p.locator('.dayFinish').wait_for()
  tap('.dayFinish button:last-child')
  p.locator('.atlas').wait_for()
  assert p.evaluate("JSON.parse(localStorage['lb:rides']).complete")
  shot('city21')
 assert not errors
 print('passed')
