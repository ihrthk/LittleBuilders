from playwright.sync_api import sync_playwright
import os
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1000,'height':750},has_touch=True)
 p.set_default_timeout(25000)
 errors=[]
 p.on('pageerror',lambda e: (print('ERROR',e),errors.append(e)))
 p.goto(Path('Dig.html').resolve().as_uri())
 p.wait_for_selector('.primary')
 p.screenshot(path='Home5.png')
 p.locator('.primary').tap()
 p.screenshot(path='Map5.png')
 def tap(x,y):p.touchscreen.tap(x,75+y)
 def drag(a,b,x,y):
  p.mouse.move(a,b+75);p.mouse.down();p.mouse.move(x,y+75,steps=2);p.mouse.up()
 def won():return p.locator('.win').count()>0
 def choose(n):
  for i in range(n):
   tap(int((i+.5)*1000/n),350)
   if won() or p.locator('main').get_attribute('data-step')=='1' and n==2:return
 for j in range(1,11):
  print('level',j)
  p.locator('.pin').nth(j-1).tap()
  p.wait_for_selector('main[data-level="'+str(j)+'"]')
  if j in (4,6,7,9):
   p.wait_for_timeout(500);p.screenshot(path='Level'+str(j)+'.png')
  if j==1:tap(175,346)
  if j==2:tap(720,350)
  if j==3:drag(460,297,465,406)
  if j==4:drag(260,441,681,270)
  if j==5:
   drag(460,297,460,221);drag(460,221,460,380)
  if j==6:
   choose(2)
   tap(250,320)
   if not won():tap(750,320)
  if j in (7,8):choose(3)
  if j==9:
   for x,y in [(260,441),(399,456),(520,427)]:drag(x,y,704,268)
  if j==10:
   drag(460,297,458,410);drag(458,410,665,242)
  p.wait_for_selector('.win')
  p.locator('.choices button').first.tap()
 p.reload();p.locator('.dock button').last.tap()
 assert p.locator('.city.passed').count()==10
 p.screenshot(path='City5.png')
 print('10/10 saved',errors)
 assert not errors
 b.close()
