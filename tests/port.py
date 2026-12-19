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
 p.get_by_text("我的城市",exact=True).tap()
 shot('Map18')
 p.locator('.portEntry').tap()
 def stats():
  return p.evaluate("""()=>{const rows=Object.values(JSON.parse(localStorage.getItem('lb:english:1')||'{}'));return ['solo','help','visual'].map(k=>rows.reduce((s,r)=>s+r[k],0))}""")
 def dock(n,mixed=False):
  print('order',n,mixed)
  p.wait_for_selector('[data-load]:not(:disabled)')
  opts=p.locator('[data-load]').evaluate_all('(els)=>els.map(el=>el.dataset.load)')
  line=p.get_by_label('重听港口英语').inner_text().lower()
  word=next(c for c in opts if c in line.split() or c+'.' in line)
  print(line,word)
  assert p.locator('.showSpot').count()==int(n<2 and not mixed)
  if not mixed and n in (0,2,4,6,8):shot('Port'+str(n))
  if not mixed:
   if n==2:
    p.locator('[data-load='+next(c for c in opts if c!=word)+']').tap()
    p.wait_for_selector('.showSpot:not(:disabled)')
   if n==3:p.get_by_label('港口提示').tap()
   if n==5:p.get_by_label('港口声音').tap()
  p.locator('[data-load='+word+']').tap()
  if n==4 and not mixed:
   previous=stats();p.reload();p.locator('.primary').tap();p.locator('.portEntry').tap()
   p.wait_for_selector('.portUI[data-phase=lift]')
   assert stats()==previous
  if n==5 and not mixed:p.get_by_label('港口声音').tap()
  p.wait_for_selector('.portUI[data-phase=lift] .guide')
  drag(170,410,340,410)
  if n==2 and not mixed:shot('Lift18')
  if n==8 and not mixed:shot('Deck18')
  drag(340,410,810,410)
  p.locator('.fireNext').tap()
 def sail():
  p.wait_for_selector('.portUI[data-phase=sail] .guide')
  drag(160,400,785,400)
  p.locator('.riverWin').wait_for()
 for n in range(9):dock(n)
 print('scores',stats())
 assert stats()==[4,2,1]
 sail();shot('Sail18')
 p.get_by_text('接三单',exact=False).tap()
 for n in range(3):dock(n,True)
 sail()
 assert stats()==[7,2,1]
 assert p.evaluate("JSON.parse(localStorage.getItem('lb:harbor')).voyages")==2
 p.wait_for_timeout(500)
 p.get_by_text('‹ 小镇').tap()
 p.locator('.atlas .back').tap()
 p.locator('.parents').tap()
 shot('Parent18')
 p.locator('.book nav button').first.tap()
 p.get_by_text('满和空',exact=True).tap()
 assert p.locator('.wordCard').count()==2
 p.get_by_text('练本组',exact=False).tap()
 p.wait_for_selector('main[data-heard=true]')
 assert 'cup' in p.locator('.phrase').inner_text() and not errors
 print('port passed')
 b.close()
