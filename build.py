"""Build the standalone HTML using only Python 3 standard library modules."""
import base64, json
from pathlib import Path
P=Path(__file__).resolve().parent
def read(n):return (P/n).read_text('utf8')
def asset(n,kind):return 'data:'+kind+';base64,'+base64.b64encode((P/n).read_bytes()).decode('ascii')
assets={n:asset(n+'.webp','image/webp') for n in ('sun','moon','daylight','dark','dayon')}
assets['license']=read('THREE-LICENSE.txt')
scripts=['const assets='+json.dumps(assets,ensure_ascii=False)+';']+[read(n+'.js') for n in ('three.min','astro','model','flow','diagram','landscape','pavilion','station','panels','load','software','ui','mission','shift')]
js='\n'.join('<script>\n'+s.replace('</script','<\\/script')+'\n</script>' for s in scripts)
html=read('shell.html').replace('/*STYLE*/',read('app.css')+read('diagram.css')+read('shift.css')).replace('<!--SCRIPTS-->',js)
dest=P;dest.mkdir(exist_ok=True)
(dest/'index.html').write_bytes(html.encode('utf8'))
print(dest,'bytes',len(html.encode('utf8')))
