from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1180,'height':740},has_touch=True)
 p.goto(Path('Dig.html').resolve().as_uri())
 p.evaluate("""() => {
 localStorage.setItem('lb:ch1',JSON.stringify(Array(10).fill(1)))
 localStorage.setItem('lb:ch2',JSON.stringify(Array(10).fill(1)))
 localStorage.setItem('lb:house',JSON.stringify({count:10,roof:2}))
 }""")
 p.reload()
 p.locator('.primary').tap()
 assert p.locator('.passed').count()==10
 p.locator('.chapters').tap()
 assert '11' in p.locator('.pin').first.inner_text()
 p.locator('.third').tap()
 assert '21' in p.locator('.pin').first.inner_text()
 p.locator('.switch').tap()
 p.wait_for_selector('.townHome')
 p.screenshot(path='AllTown.png')
 p.locator('.townHome').tap()
 p.wait_for_selector('[data-house="31"]')
 p.get_by_label('返回建房地图').tap()
 p.locator('.back').tap()
 p.locator('.builderID').tap()
 assert '30 / 40' in p.locator('.builder p').inner_text()
 print('3 chapters, 30 awards and city navigation ok')
 b.close()
