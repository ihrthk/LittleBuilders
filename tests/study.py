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
 if os.getenv("QUICK"):p.add_init_script("const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){this.playbackRate.value=4;return start.apply(this,args)}")
 p.goto(Path('Dig.html').resolve().as_uri())
 def shot(name):
  p.wait_for_timeout(580);p.screenshot(path=name+'.png')
 session=p.context.new_cdp_session(p)
 def drag(x,y,u,v):
  for event,points in [('touchStart',[dict(x=x,y=y,id=0)]),('touchMove',[dict(x=u,y=v,id=0)]),('touchEnd',[])]:
   session.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=points))
 p.set_default_timeout(45000)
 p.locator('.academyEntry').tap()
 shot('Study19')
 for j in range(6):
  print(j)
  p.locator('.bandRow button').nth(j).tap()
  p.locator('[data-unit="0"]').tap()
  if j==2:
   for choice in p.locator("[data-sample]").all(): choice.tap()
   p.locator('[data-match="0"]').tap()
  if j==0:
   p.locator('.studyChoices button:enabled').first.wait_for()
   p.locator('.giveHint').tap()
   shot('Steps19')
   seq=p.locator('[role=status]').inner_text().split('参考')[-1].strip().split(' → ')
  else:seq=[[],['🏖️'],list('sun'),['Sand'],[],['B']][j]
  for x in seq:p.locator('[data-value="'+x+'"]').tap()
  if j>3:
   p.locator('textarea').fill('two rocks' if j==4 else 'Route B is shorter.')
   p.locator('.submitStudy').tap()
  p.get_by_text('下一题 ›').wait_for()
  p.locator('.campHead button').tap()
 p.locator('.campHead button').tap()
 p.locator('.parents').tap()
 shot('Parent19')
 with p.expect_download() as dl:p.locator('.vault button').first.tap()
 p.locator('.vault input').set_input_files(dl.value.path())
 p.get_by_text('确认覆盖并刷新').tap()
 p.locator('.academyEntry').tap()
 assert '6 / 72' in p.locator('.campHead').inner_text()
 p.locator('.pipPlan button').tap()
 shot('Pip19')
 assert not errors
