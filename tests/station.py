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
 p.locator('.primary').tap()
 shot('Map15')
 p.locator('.stationEntry').tap()
 def ready():
  p.wait_for_selector('.aimSpot:not(:disabled)')
 def scores():
  return p.evaluate("""()=>{let a=JSON.parse(localStorage.getItem('lb:english:1')||'{}');return ['solo','help','visual'].map(k=>(a.red?.[k]||0)+(a.blue?.[k]||0))}""")
 for n in range(10):
  print('round',51+n)
  ready()
  names=p.locator('[data-color]').evaluate_all('(els)=>els.map(el=>el.dataset.color)')
  line=p.get_by_label('重听消防站英语').inner_text().lower()
  correct=next(c for c in names if c in line)
  if n<2:assert len(names)==1 and scores()==[0,0,0]
  else:
   assert len(names)==2 and p.locator('.showSpot').count()==0
  if n==2:
   shot('Balls15')
   p.locator('[data-color='+next(c for c in names if c!=correct)+']').tap()
   ready()
   assert p.locator('.showSpot').get_attribute('data-color')==correct
  if n==3:p.get_by_label('提示颜色').tap()
  if n==4:p.get_by_label('消防站声音').tap()
  if n==6:shot('Flowers15')
  p.locator('[data-color='+correct+']').tap()
  if n==6:shot('Water15')
  p.locator('.fireNext').wait_for()
  if n==4:p.get_by_label('消防站声音').tap()
  if n==5:
   p.reload()
   p.get_by_text('我的城市',exact=True).tap()
   p.locator('.stationEntry').tap()
  else:p.locator('.fireNext').tap()
 p.locator('.riverWin').wait_for()
 print('scores',scores())
 assert scores()==[5,2,1] and not errors
 p.get_by_text('回小镇',exact=True).tap()
 p.locator('.atlas .back').tap()
 p.locator('.lexicon').tap()
 p.locator('.book nav button').nth(2).tap()
 shot('Report15')
 assert p.locator('.stationReport span').count()==4
 s=p.evaluate("JSON.parse(localStorage.getItem('lb:english:1'))")
 for key,total in [('ballsolo',1),('ballhelp',2),('flowersolo',4),('flowerhelp',0)]:
  assert s['red'][key]+s['blue'][key]==total
 p.locator('.book nav button').first.tap()
 p.get_by_text('颜色',exact=True).tap()
 assert p.locator('.wordCard').count()==2
 p.get_by_text('练本组',exact=False).tap()
 p.wait_for_selector('main[data-heard=true]')
 assert p.locator('[data-word]').count()==2
 print('station & review passed')
 b.close()
