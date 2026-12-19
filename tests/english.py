from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1024,'height':768},has_touch=True)
 err=[]
 p.on('pageerror',lambda e:err.append(str(e)))
 p.goto(Path('Dig.html').resolve().as_uri())
 p.set_default_timeout(15000)
 main=p.locator('main')
 p.locator('.dock button').first.click()
 p.wait_for_selector('canvas')
 p.wait_for_timeout(1200)
 p.screenshot(path="Play.png")
 p.locator('.study').tap()
 def xy(x,y):return (x*1.024,y*1.024+76.8)
 points={'excavator':(165,310),'truck':(730,345),'sand':(455,431)}
 for i in range(5):
  p.wait_for_selector('main[data-heard=true]')
  w=main.get_attribute('data-target')
  print(i,w)
  if i==0:
   p.touchscreen.tap(*xy(*points['truck' if w!='truck' else 'excavator']))
   p.wait_for_selector('.phrase:not(.good)')
   p.wait_for_timeout(1750)
   p.locator('.hint').tap()
   p.wait_for_selector('.ring')
   p.screenshot(path="Help.png")
  if i==3:
   p.locator('.hint').tap();p.wait_for_selector('.ring');p.screenshot(path="Direction.png")
  if w in points:p.touchscreen.tap(*xy(*points[w]))
  else:
   m=p.mouse;m.move(*xy(460,297));m.down();m.move(*xy(460,218 if w=='up' else 391));m.up()
  if i<4:p.wait_for_selector('main:not([data-target='+w+'])')
 p.wait_for_selector('.win')
 p.locator('.choices button').first.tap()
 p.reload()
 p.locator('.parents').tap()
 data=json.loads(p.evaluate("localStorage.getItem('lb:english:1')"))
 print(data)
 assert sum(v['solo'] for v in data.values())==3
 assert sum(v['help'] for v in data.values())==2
 p.screenshot(path='Progress.png')
 assert not err,err
 b.close()
