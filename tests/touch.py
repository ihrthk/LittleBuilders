from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={"width":1024,"height":768},has_touch=True)
 p.goto(Path("Dig.html").resolve().as_uri())
 p.locator('.dock button').first.click()
 p.wait_for_selector('canvas')
 session=p.context.new_cdp_session(p)
 def move(kind,*points):
  session.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':[dict(x=x*1.024,y=y*1.024+76.8,id=i) for i,(x,y) in enumerate(points)]})
  p.wait_for_timeout(160)
 move('Start',(450,310))
 move('Move',(456,407))
 move('End')
 p.wait_for_selector('main[data-state=loaded]',timeout=6000)
 move('Start',(465,396))
 move('Move',(515,300))
 move('Move',(662,226))
 move('End')
 p.wait_for_selector('main[data-state=drive]',timeout=6000)
 print('Touch pickup and delivery passed')
 b.close()
