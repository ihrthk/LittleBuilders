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
 p.add_init_script("""window.spoken=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){window.spoken.push([this.buffer.duration,performance.now()]);return start.apply(this,args)}""")
 p.goto(Path('Dig.html').resolve().as_uri())
 p.locator('.parents').tap()
 p.screenshot(path='Voice13.png')
 opt=p.locator('.tempos button')
 assert opt.first.get_attribute('aria-pressed')=='true'
 for i in [1,0]:
  opt.nth(i).tap()
  p.wait_for_function('spoken.length>='+str(2-i))
 p.locator('.echoWord').tap()
 p.wait_for_function('spoken.length>=4')
 a,c,x,y=p.evaluate('spoken.slice(0,4)')
 print(a,c,x,y)
 assert a[0]<c[0] and y[1]-x[1]>=x[0]*1000+1700
 p.reload()
 p.locator('.lexicon').tap()
 p.get_by_text('发电站',exact=True).tap()
 assert p.locator('.wordCard').count()==4
 p.screenshot(path='Energy13.png')
 p.get_by_label('收藏 wind',exact=True).tap()
 p.get_by_text('日常',exact=True).tap()
 p.get_by_label('收藏 milk',exact=True).tap()
 p.locator('.book nav button').nth(2).tap()
 assert p.locator('.echoWord').get_attribute('aria-pressed')=='true'
 p.locator('.book nav button').nth(1).tap()
 p.locator('.reviewNow').tap()
 for w in ['wind','milk']:
  p.wait_for_selector('main[data-target='+w+'][data-heard=true]')
  assert p.locator('[data-word]').count()==3
  if w=='milk':p.locator('.hint').tap()
  p.screenshot(path=w+'13.png')
  p.locator('[data-word='+w+']').tap()
 p.wait_for_function("JSON.parse(localStorage.getItem('lb:english:1'))?.milk?.help===1")
 assert p.evaluate("JSON.parse(localStorage.getItem('lb:english:1')).wind.solo===1")
 assert not errors
 print('audio settings, repeat, topics, review ok')
 b.close()
