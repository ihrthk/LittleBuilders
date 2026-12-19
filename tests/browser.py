from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={"width":1000,"height":660})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on("console",lambda msg:print(msg.text[:120]) if msg.type=='error' else None)
 p.goto(Path("Dig.html").resolve().as_uri())
 p.locator('.dock button').first.click()
 p.wait_for_selector('canvas')
 p.wait_for_timeout(1100)
 m=p.mouse
 m.move(460,327);m.down();m.move(460,434,steps=3);m.up()
 p.wait_for_selector('main[data-state=loaded]',timeout=4000)
 p.wait_for_timeout(350)
 m.down();m.move(487,268,steps=2);m.move(650,298,steps=2);m.up()
 for phase in ['drive','tip','returning','empty']:
  p.wait_for_selector('main[data-state='+phase+']',timeout=9000)
  print(phase)
 assert p.locator('main').get_attribute('data-road')=='1'
 p.reload();p.locator(".dock button").first.click();p.wait_for_selector('main[data-road="1"]')
 p.locator(".progress").click();p.wait_for_selector("main[data-state=road]")
 p.wait_for_timeout(1300);p.locator(".progress").click();p.wait_for_selector("main[data-state=empty]")
 assert not errors,errors
 b.close()
