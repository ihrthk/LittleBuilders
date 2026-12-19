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
 for mode in os.getenv('MODES','school park').split():
  shot('Home19')
  p.locator('.primary').tap()
  shot('Map19')
  p.locator('.newEntry.'+mode).tap()
  for n in range(10):
   print(mode,n)
   if mode=='park' and n==0:
    p.locator('.guide').wait_for()
    drag(150,390,845,390)
   else:
    p.locator('.aimSpot:not(:disabled)').first.wait_for()
    line=p.get_by_label('重听探索英语').inner_text().lower()
    print(line)
    if n in [3,5,6,9]:shot(mode+str(n))
    item=next(a for a in p.locator('.aimSpot').all() if n in (0,9) or a.get_attribute('data-find') in line)
    if n in (5,6):
     r=item.bounding_box();drag(r['x']+r['width']/2,r['y']+r['height']/2,500,375)
    else:item.tap()
   p.locator('.fireNext').tap()
  p.locator('.riverWin').wait_for()
  shot(mode+'Win')
  p.get_by_text('回小镇',exact=True).tap()
  p.locator('.atlas .back').tap()
 assert not errors
