import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update','--no-first-run'])
 p=b.new_page(viewport={'width':1000,'height':750},has_touch=True,offline=True)
 p.set_default_timeout(60000)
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
 def tap(s):p.locator(s).first.tap()
 def txt(x):p.get_by_text(x,exact=True).first.tap()
 def enter():
  tap('.dock button:last-child')
  tap('.enterTown')
  p.locator('.tour').wait_for()
 enter()
 shot('First23')
 tap('[data-resident="1"]')
 p.locator('[data-goods=book]').wait_for()
 txt("回小镇")
 print("resident OK")
 assert p.locator('.tour').get_attribute('data-power')=='0'
 txt('夜晚')
 shot('Dark23')
 p.evaluate("""()=>{const d={grid:{wind:{stage:4,speed:1},water:{stage:4,speed:2}},house:{count:10,roof:0},bridge:{step:10,runs:1},rides:{step:10,complete:true,seed:10},pip:{sign:{color:'Pink',shape:'Heart'}},ch2:Array(10).fill(1)}
 for(const k in d)localStorage.setItem('lb:'+k,JSON.stringify(d[k]))}""")
 p.reload()
 enter()
 p.locator('.tour[data-power="1"][data-time="2"]').wait_for()
 shot('Night23')
 txt('白天')
 shot('Day23')
 print('power OK')
 drag(400,450,530,390)
 tap('.mapTools button')
 shot('Zoom23')
 tap('.mapTools button:last-child')
 tap('.deliver')
 for i,item in enumerate(['apple','book','sand','bread','ball','water']):
  print('delivering',item)
  if i==0:
   shot('Order23')
   tap('[data-goods=bread]:enabled')
   p.locator('.focusGoods:enabled').wait_for()
  tap('[data-goods='+item+']:enabled')
  p.locator('[data-mode=thanks]').wait_for()
  if i<5:tap('.deliver')
 txt('逛小镇')
 assert p.locator('.tour').get_attribute('data-total')=='6'
 p.reload();enter()
 assert p.locator('.tour').get_attribute('data-total')=='6'
 stats=p.evaluate("JSON.parse(localStorage['lb:english:1'])")
 assert stats['apple']['help']==1 and stats['book']['solo']==1
 txt('去建设')
 tap('.lots [data-site="0"]')
 txt('停止')
 p.get_by_label('返回',exact=True).tap()
 tap('.enterTown')
 assert p.locator('.tour').get_attribute('data-power')=='1'
 txt('去建设')
 tap('.lots [data-site="1"]')
 txt('停止')
 p.get_by_label('返回',exact=True).tap()
 tap('.enterTown')
 assert p.locator('.tour').get_attribute('data-power')=='0'
 assert not errors
 print('town ok')
