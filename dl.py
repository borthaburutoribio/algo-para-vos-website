import json,os,urllib.request,re,io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
P=json.load(open('prods.json'))
items=[(k,v) for k,v in P.items() if 'InStock' in v[1]]
os.makedirs('tn',exist_ok=True)
def f(i):
    k,v=items[i]; u=v[2][0] if isinstance(v[2],list) else v[2]
    fn=f'tn/{i:03d}.webp'
    if not os.path.exists(fn):
        for s in ('-1024-1024.webp','-480-0.webp'):
            try:
                b=urllib.request.urlopen(urllib.request.Request(u.replace('-480-0.webp',s),headers={'User-Agent':'Mozilla/5.0'}),timeout=40).read(); open(fn,'wb').write(b); break
            except Exception as e: pass
list(ThreadPoolExecutor(8).map(f,range(len(items))))
for part in range(2):
    idx=list(range(part*66,min(len(items),part*66+66))); W=11
    S=Image.new('RGB',(W*130,(len(idx)+W-1)//W*178),'white'); d=ImageDraw.Draw(S)
    for n,i in enumerate(idx):
        try: im=Image.open(f'tn/{i:03d}.webp').convert('RGB')
        except: continue
        sz=im.size; im.thumbnail((128,160)); x,y=n%W*130,n//W*178; S.paste(im,(x,y)); d.text((x,y+161),f'{i} {items[i][0][:12]} {sz[0]}',fill='black')
    S.save(f'hoja{part}.jpg')
l=Image.open('logo.png');print(l.size,l.mode)
