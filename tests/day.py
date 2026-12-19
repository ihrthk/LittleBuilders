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
 p.locator('.fourth').tap()
 assert p.locator('.pin:disabled').count()==9
 shot('DayMap')
 p.locator('.pin').first.tap()
 def tap(label):p.get_by_label(label,exact=True).tap()
 for i in range(31,41):
  p.wait_for_selector(f'[data-day="{i}"]')
  print(i)
  shot('Day'+str(i))
  if i==31:tap('叫醒小熊')
  if i==32:tap('蓝上衣')
  if i==33:
   drag(450,407,570,407)
   drag(570,407,384,407)
   drag(380,407,590,407)
  if i==34:tap('面包')
  if i==35:
   tap('面包');tap('面包')
   p.wait_for_selector('.spot span')
   tap('牛奶')
  if i==36:p.locator('.dayPick button').nth(1).tap()
  if i==37:drag(170,423,675,423)
  if i==38:drag(345,480,345,270)
  if i==39:drag(750,430,250,430)
  if i==40:tap('关灯')
  p.wait_for_selector('.win')
  p.wait_for_timeout(420)
  if i==40:
   shot('DayRecap')
   for name in ['听上衣颜色','听早餐','听工程车']:tap(name)
  p.locator('.continue').tap()
  if i==35:
   p.wait_for_selector('[data-day="36"]')
   p.wait_for_timeout(500)
   assert p.evaluate("JSON.parse(localStorage.getItem('lb:routine')).count")==5
   p.reload()
   p.locator('.dock button').last.tap()
   p.locator('.fourth').tap()
   p.wait_for_timeout(450);print("after reload",p.locator("main").inner_text())
 p.wait_for_selector('.atlas')
 p.reload()
 p.locator('.primary').tap()
 p.locator('.fourth').tap()
 assert p.locator('.pin.passed').count()==10
 assert p.evaluate('JSON.parse(localStorage.getItem("lb:routine"))')==dict(count=10,shirt=1,food=1,vehicle=1)
 assert not errors
 print('day 10/10 saved')
 b.close()
