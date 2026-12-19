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
 for mode in os.getenv('MODES','rail air').split():
  p.locator('.primary').tap()
  shot('Map17'+mode)
  p.locator('.freightEntry.'+mode).tap()
  for n in range(9):
   print(mode,n)
   p.wait_for_selector('[data-load]:not(:disabled)')
   assert p.locator('.showSpot').count()==int(n<2)
   opts=p.locator('[data-load]').evaluate_all('(els)=>els.map(el=>el.dataset.load)')
   line=p.get_by_label('重听运输英语').inner_text().lower()
   target=next(c for c in opts if c in line.split() or c+'.' in line)
   if n in (0,2,4,6,7,8):shot(mode+str(n))
   if n==2:
    p.locator('[data-load='+next(c for c in opts if c!=target)+']').tap()
    p.wait_for_selector('.showSpot:not(:disabled)')
   if n==3:p.get_by_label('运输提示').tap()
   if n==6:p.get_by_label('运输声音').tap()
   p.locator('[data-load='+target+']').tap()
   p.locator('.fireNext').wait_for()
   if n==6:p.get_by_label('运输声音').tap()
   if n==4:
    p.reload()
    p.get_by_text('我的城市',exact=True).tap()
    p.locator('.freightEntry.'+mode).tap()
   else:p.locator('.fireNext').tap()
  p.wait_for_selector('.freightUI[data-listened=true]')
  drag(150,390,302,390);drag(302,390,762,390)
  p.locator('.fireNext').tap()
  p.locator('.riverWin').wait_for()
  data=p.evaluate("JSON.parse(localStorage.getItem('lb:"+mode+"'))")
  assert data['complete'] and data['step']==10
  p.get_by_text('回小镇',exact=True).tap()
  p.locator('.atlas .back').tap()
  print(mode,'passed')
 p.locator('.parents').tap()
 shot('Parent17'+mode)
 s=p.evaluate("JSON.parse(localStorage.getItem('lb:english:1'))")
 num=len(os.getenv('MODES','rail air').split())
 for key,total in [('solo',4),('help',2),('visual',1)]:
  assert sum(v[key] for v in s.values())==num*total,(key,total,s)
 assert not errors
 b.close()
