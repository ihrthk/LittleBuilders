from pathlib import Path
import json,base64,subprocess,os
from playwright.sync_api import sync_playwright
html=Path('docs/Harbor.html').read_text().split('</style>')[0]+'''svg{width:68mm}</style>
<header><span>LITTLE BUILDERS　 /　 11 + 12</span><span>SHANSHAN & TEDDY</span></header>
<h1>闪闪，陪 Teddy 玩一会儿吧！</h1>
<p>请大人沿虚线剪开。一次只摆一排，先示范，再交换位置。每题留了几秒钟等闪闪回应。</p>
<section><strong>00:00　书和球</strong>　Teddy 打招呼后，指给闪闪看。听到请求，请闪闪把卡片递给你。<br>
<strong>00:40　小恐龙</strong>　一起摸摸头，摆摆尾巴。听指令，找到对应的身体部位。<br>
<strong>01:10　工地</strong>　先指卡车和沙子，再听两步指令。如果太快，可以只做第一步。</section><main>'''
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
 t=b.new_page()
 t.goto(Path('Dig.html').resolve().as_uri())
 t.locator('.lexicon').click()
 for i in [26,27,29,28,0,2]:
  svg=t.locator('.wordCard .hear svg').nth(i).evaluate('(e)=>e.outerHTML')
  html+='<article>'+svg+'</article>'
 html+='</main><footer>下次换成真书、玩具球或恐龙玩偶。孩子用动作回应就可以，不要求跟读。　　闪闪的小镇</footer>'
 Path('docs/Teddy.html').write_text(html)
 t.set_content(html)
 t.pdf(path='docs/Teddy.pdf',prefer_css_page_size=True,print_background=True);b.close()
bank=json.load(open('src/gentle.json'))
def audio(k):
 return subprocess.check_output(['ffmpeg','-v','error','-i','-','-ar','24000','-ac','1','-f','s16le','-'],input=base64.b64decode(bank[k]))
parts=[]
for keys in [['helloBear'],['showBook','showBall'],['actionBall'],['actionBook'],['showTail','showHead'],['touchHead'],['touchTail'],['word_truck','word_sand'],['pair0_1'],['pair0_0'],['byeBear']]:
 block=bytes(36000).join(map(audio,keys))
 assert len(block)<480000
 parts.append(block.ljust(480000,b'\0'))
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-b:a','96k','docs/Teddy.mp3'],input=b''.join(parts),check=True)
