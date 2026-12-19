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
 import json,subprocess
 # Speed through all 72 prompts. The separate touch test uses the actual audio engine.
 p.add_init_script("""AudioBufferSourceNode.prototype.start=function(){setTimeout(()=>this.onended?.(),5)}""")
 data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import * as a from './src/academy.mjs';console.log(JSON.stringify(a.themes.map((_,i)=>[[],[a.stories[i][1]],Array.from(a.sounds[i]),[a.stories[i][5]],a.orderLine(i).answer,[a.route(i).winner]])))"""]))
 p.goto(Path('Dig.html').resolve().as_uri())
 def click(s):
  p.locator(s).first.evaluate('(e)=>e.click()')
 click('.academyEntry')
 for j in range(6):
  click('.bandRow button:nth-child('+str(j+1)+')')
  click('[data-unit="0"]')
  for i in range(12):
   print(j,i)
   seq=data[i][j]
   if j==0:
    click('.giveHint')
    seq=p.locator('[role=status]').inner_text().split('参考')[-1].strip().split(' → ')
   if j==2:
    for k in [i,(i+3)%12]:click(f'[data-sample="{k}"]:enabled')
    click(f'[data-match="{i}"]')
   if j!=4:
    for x in seq:click('[data-value="'+x+'"]:enabled')
   if j>3:
    p.locator('textarea').fill(seq if j==4 else 'I prefer route '+seq[0]+'.')
    click('.submitStudy')
   p.locator('.lesson h3').last.wait_for()
   if (j,i) in [(1,10),(2,9),(4,8),(5,11)]:p.screenshot(path='unit'+str(j)+'.png')
   click('.submitStudy')
 p.reload()
 click('.academyEntry')
 print(p.locator('.campHead').inner_text())
 assert '72 / 72' in p.locator('.campHead').inner_text()
 assert not errors
