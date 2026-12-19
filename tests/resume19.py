import os,subprocess,json
from playwright.sync_api import sync_playwright
server=subprocess.Popen(['python','serve.py'])
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=['--enable-unsafe-swiftshader'])
  p=b.new_page(viewport={'width':1180,'height':820},has_touch=True)
  p.set_default_timeout(45000)
  p.goto('http://localhost:8080/')
  p.evaluate("""() => {localStorage.setItem('lb:ch1',JSON.stringify([1,1,0,0,0,0,0,0,0,0]));localStorage.setItem('lb:school',JSON.stringify({step:3,complete:false,plan:[0,1,0,1,0,1,0,1,0,0]}))}""")
  p.reload()
  p.locator('.primary').tap()
  p.locator('.newEntry.school').tap()
  p.locator('[data-find=ball]').tap()
  p.locator('[data-find=book].showSpot:enabled').wait_for()
  p.locator('[data-find=book]').tap()
  p.locator('.fireNext').tap()
  p.locator('[data-find=ball]').tap()
  p.locator('.fireNext').tap()
  p.get_by_text('‹ 小镇',exact=True).tap()
  p.locator('.atlas .back').tap()
  p.locator('.parents').tap()
  with p.expect_download() as dl:p.locator('.vault button').first.tap()
  f=dl.value.path()
  data=json.load(open(f))['data']
  stats=json.loads(data['lb:english:1'])
  assert stats['book']['classroomhelp']==1 and stats['ball']['classroomsolo']==1
  p.evaluate('localStorage.clear()')
  p.locator('.vault input').set_input_files(f)
  p.get_by_text('确认覆盖并刷新').tap()
  p.locator('.primary').tap()
  assert p.locator('.passed').count()==2
  p.locator('.newEntry.school').tap()
  p.locator('[data-step="106"]').wait_for()
  print('LAN OK')
finally:
 server.terminate()
