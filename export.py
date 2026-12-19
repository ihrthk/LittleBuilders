from pathlib import Path as P
import re,base64
d=P('dist')
html=re.sub('<script type="module".*?</script>','', (d/'index.html').read_text())
html=re.sub(r'<link [^>]*href="[^"]+\.css"[^>]*>',lambda _: "<style>"+next(d.glob("assets/*.css")).read_text()+"</style>",html)
P('Dig.html').write_text(html+'<script type="module">'+next(d.glob('assets/*.js')).read_text().replace('</script>',r'<\/script>')+'</script>')
