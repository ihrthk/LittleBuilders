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
 p.evaluate("""localStorage.setItem('lb:english:1',JSON.stringify({truck:{heard:4,solo:3}}))""")
 p.reload()
 p.locator('.todayEntry').tap()
 p.locator('.rehear:enabled').wait_for()
 assert 'truck' in p.locator('.rehear').inner_text()
 def heard():
  return p.evaluate("JSON.parse(localStorage['lb:english:1']).truck.heard")
 base=heard()
 p.wait_for_function("n=>JSON.parse(localStorage['lb:english:1']).truck.heard===n",arg=base+1,timeout=30000)
 print('single auto reminder played')
 p.locator('.coachBtn').tap()
 p.locator('.rehear:enabled').wait_for()
 assert heard()==base+2
 wrong=p.locator('[data-card=sand]')
 wrong.tap()
 p.locator('.rehear:enabled').wait_for()
 assert p.locator('.dayCards .lit').count()==0
 wrong.tap()
 p.locator('.rehear:enabled').wait_for()
 assert p.locator('.dayCards .lit').get_attribute('data-card')=='truck'
 shot('hint22')
 p.locator('[data-card=truck]').tap()
 p.locator('.advance:enabled').wait_for()
 row=p.evaluate("JSON.parse(localStorage['lb:english:1']).truck")
 assert row['solo']==3 and row['help']==1
 p.locator('.advance').tap()
 p.locator('.rehear:enabled').wait_for()
 p.get_by_label('任务声音').tap()
 p.locator('[data-card=sand]').tap()
 assert p.evaluate("JSON.parse(localStorage['lb:english:1']).sand.visual")==1
 assert not errors
 print('PASS')
