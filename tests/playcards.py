from pathlib import Path
import json,base64,subprocess,os
from playwright.sync_api import sync_playwright
html=Path('docs/Teddy.html').read_text().split('</style>')[0]+'''article svg{width:68mm;height:43mm}</style>
<header><span>LITTLE BUILDERS　 /　 13</span><span>SHANSHAN’S PLAYGROUND</span></header>
<h1>闪闪，带 Pip 去游乐场！</h1>
<p>请大人沿虚线剪开。每次只摆一排，两张卡都留在桌上。每 10 秒一条指令，随时可以暂停。</p>
<section><strong>00:00　热身</strong>　指一指卡车和沙子。再听一次，可以用玩具卡车来代替。<br>
<strong>00:20　认识新朋友</strong>　先示范滑梯和秋千。到 00:40 时换一下位置，让闪闪自己选。<br>
<strong>01:00　换个颜色</strong>　用最后一排。听 Pip 想玩什么，把手指放到对应的设施上。</section><main>'''
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
 t=b.new_page()
 t.goto(Path('Dig.html').resolve().as_uri())
 t.locator('.lexicon').click()
 for j,i in enumerate([0,2,30,31,31,30]):
  svg=t.locator('.wordCard .hear svg').nth(i).evaluate('(e)=>e.outerHTML')
  if j>=4:svg=svg.replace('#ff7935','#19b392').replace('#ffb823','#ff7935').replace('#19b392','#4581dd')
  html+='<article>'+svg+'</article>'
 html+='</main><footer>下次到公园时，说 “Find the slide.” 或 “Find the swing.”，等闪闪自己指给你看。　　闪闪的小镇</footer>'
 Path('docs/PlayCards.html').write_text(html)
 t.set_content(html)
 t.pdf(path='docs/PlayCards.pdf',prefer_css_page_size=True,print_background=True);b.close()
bank=json.load(open('src/gentle.json'))
parts=[]
for k in ['askTruck','askSand','demoSlide','demoSwing','askSwing','askSlide','rideSlide','rideSwing']:
 block=subprocess.check_output(['ffmpeg','-v','error','-i','-','-ar','24000','-ac','1','-f','s16le','-'],input=base64.b64decode(bank[k]))
 assert len(block)<300000
 parts.append(block.ljust(480000,b'\0'))
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-b:a','96k','docs/PlayCards.mp3'],input=b''.join(parts),check=True)
