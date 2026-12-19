from pathlib import Path
import json,base64,subprocess,os
from playwright.sync_api import sync_playwright
html=Path('docs/Teddy.html').read_text().split('</style>')[0]+'''article svg{width:68mm;height:43mm}</style>
<header><span>LITTLE BUILDERS　 /　 TOWN</span><span>SHANSHAN’S DELIVERY</span></header>
<h1>闪闪，开卡车去送货！</h1>
<p>请大人沿虚线剪开，一次摆一排。每 12 秒一个请求。让闪闪把选好的卡片送到玩具车上。</p>
<section><strong>00:00　早餐店</strong>　摆好苹果和面包。指给闪闪看，听完等一等，再让他选。<br>
<strong>00:24　幼儿园</strong>　换成球和书。也可以用一个玩具球和一本书，听 Teddy 想要什么。<br>
<strong>00:48　游乐场</strong>　摆好沙子和水。每次送完，把两张卡都放回桌上，左右换一换。</section><main>'''
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update','--no-first-run'])
 t=b.new_page(offline=True)
 t.goto(Path('Dig.html').resolve().as_uri())
 t.locator('.lexicon').click()
 for j,i in enumerate([12,13,27,26,2,10]):
  svg=t.locator('.wordCard .hear svg').nth(i).evaluate('(e)=>e.outerHTML')
  html+='<article>'+svg+'</article>'
 html+='</main><footer>送对了就说 “Thank you, Shanshan!”　只玩一排也可以。下一次，请闪闪当顾客，大人来送货。</footer>'
 Path('docs/Delivery.html').write_text(html)
 t.set_content(html)
 t.pdf(path='docs/Delivery.pdf',prefer_css_page_size=True,print_background=True);b.close()
bank=json.load(open('src/gentle.json'))
parts=[]
for k in ['shipApple','shipBread','townAskBook','townAskBall','shipWater','shipSand']:
 block=subprocess.check_output(['ffmpeg','-v','error','-i','-','-ar','24000','-ac','1','-f','s16le','-'],input=base64.b64decode(bank[k]))
 assert len(block)<300000
 parts.append(block.ljust(576000,b'\0'))
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-b:a','96k','docs/Delivery.mp3'],input=b''.join(parts),check=True)