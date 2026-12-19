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
 p.locator('.primary').tap()
 shot('Map16')
 p.locator('.farmEntry').tap()
 p.wait_for_selector('.farmUI[data-listened=true]')
 shot('Tractor16')
 drag(178,380,350,380)
 drag(350,380,780,380)
 p.locator('.fireNext').tap()
 for n in range(1,10):
  print('round',61+n)
  p.wait_for_selector('[data-farm]:not(:disabled)')
  assert p.locator('.showSpot').count()==int(n<3)
  opts=p.locator('[data-farm]').evaluate_all('(els)=>els.map(el=>el.dataset.farm)')
  line=p.get_by_label('重听农场英语').inner_text().lower()
  target=next(c for c in opts if c in line)
  print(line,target)
  if n in [1,3,5,7,9]:shot('Farm'+str(61+n))
  if n==3:
   p.locator('[data-farm='+next(c for c in opts if c!=target)+']').tap()
   p.wait_for_selector('.showSpot:not(:disabled)')
  if n==4:p.get_by_label('农场提示').tap()
  if n==6:p.get_by_label('农场声音').tap()
  p.locator('[data-farm='+target+']').tap()
  if n==5:shot('Can16')
  if n==8:shot('Loaded16')
  p.locator('.fireNext').wait_for()
  if n==6:p.get_by_label('农场声音').tap()
  if n==4:
   p.reload()
   p.get_by_text('我的城市',exact=True).tap()
   p.locator('.farmEntry').tap()
  else:p.locator('.fireNext').tap()
 p.locator('.riverWin').wait_for()
 shot('Harvest16')
 s=p.evaluate("JSON.parse(localStorage.getItem('lb:english:1'))")
 assert sum(s[w]['pothelp'] for w in ('big','small'))==2
 assert sum(s[w]['picksolo'] for w in ('big','small'))==2
 assert sum(s[w]['visual'] for w in ('red','blue'))==1
 assert sum(s[w]['cansolo']+s[w]['basketsolo'] for w in ('red','blue'))==2
 p.get_by_text('回小镇',exact=True).tap()
 p.locator('.atlas .back').tap()
 p.locator('.parents').tap()
 shot('Parent16')
 p.locator('.book nav button').first.tap()
 p.get_by_text('大小',exact=True).tap()
 assert p.locator('.wordCard').count()==2
 p.get_by_text('练本组',exact=False).tap()
 p.wait_for_selector('main[data-heard=true]')
 assert p.locator('[data-word]').count()==2 and not errors
 print('farm passed')
 b.close()
