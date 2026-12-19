import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1024,'height':768})
 p.on('pageerror',lambda e:print('error',e))
 p.on('console',lambda e:print(e.text[:190]) if e.type=='error' else None)
 p.add_init_script("window.stamp=10000; performance.now=()=>window.stamp")
 p.goto(Path('Dig.html').resolve().as_uri())
 p.locator('.dock button').first.click()
 p.wait_for_selector('canvas')
 def at(sec,name):
  p.evaluate('(t)=>window.stamp=t',10000+sec*1000)
  p.wait_for_timeout(590)
  p.screenshot(path=name+'.png')
 m=p.mouse;m.move(471,381);m.down();m.move(468,486)
 p.evaluate('window.stamp=10550')
 m.move(678,323);m.up()
 at(1.09,'Pour')
 at(5.48,'Unload')
 at(6.99,'Built')
 at(9.5,'Back')
 print(p.locator('main').get_attribute('data-road'))
 b.close()
