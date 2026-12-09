import json,re,os,glob,unicodedata
from PIL import Image,ImageOps,ImageFilter
R='assets/raw/'; O='assets/img/'
P=json.load(open(R+'prods.json',encoding='utf8'))
items=[(k,v) for k,v in P.items() if 'InStock' in v[1]]
idx={k.strip():i for i,(k,v) in enumerate(items)}
def slug(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')
def save(im,name,w,q=78):
    im=im.convert('RGB'); 
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(O+name+'.webp',quality=q,method=6); return name+'.webp'
# hero + crops
st=Image.open(R+'maps/m00.jpg')
save(st,'algo-para-vos-local-peron-sur-61-ushuaia',1600,84)
st.save(O+'algo-para-vos-local-peron-sur-61-ushuaia.jpg',quality=86)
save(st.crop((560,360,830,760)),'mara-en-la-puerta-del-local',600)
save(st.crop((640,240,1280,700)),'vidriera-algo-para-vos',900)
def ig(code): return Image.open(glob.glob(R+f'ig/{code}*')[0])
save(ig('056').crop((0,0,640,560)),'mara-con-ingresos-nuevos',700)
save(ig('062').crop((0,0,640,540)),'interior-del-local-ushuaia',700)
save(ig('053').crop((0,180,720,980)),'perfumes-importados-algo-para-vos',700)
# logo wordmark: dark strokes -> transparent
L=Image.open(R+'logo.png').convert('L').crop((60,370,970,620))
a=L.point(lambda p:255 if p<90 else (0 if p>150 else int((150-p)*255/60)))
for col,n in (((255,255,255),'logo-algo-para-vos-blanco'),((122,19,19),'logo-algo-para-vos-bordo')):
    im=Image.new('RGBA',L.size,col+(0,)); im.putalpha(a); im=im.crop(im.getbbox()); im.save(O+n+'.png',optimize=True)
print('logo',im.size)
Image.open(R+'logo.png').convert('RGB').resize((512,512)).save(O+'logo-algo-para-vos.jpg',quality=88)
Image.open(R+'logo.png').convert('RGB').resize((180,180)).save('apple-touch-icon.png')
Image.open(R+'logo.png').convert('RGB').resize((64,64)).save('favicon.png')
CAT={
 'abrigo-pesado':['Campera Isabella','Campera Naomi','Campera Luli','Campera Teff','Gamulan Antártida','Tapado Alaska'],
 'abrigo-liviano':['Campera Soraya','Campera Sofi','Chaqueta Mery','Saco Gaspar','Bleazer negro Candela'],
 'sweater':['Sweters Derek','Sweters Portugal','Sweters California','Sweters Toffy','Poleron Madrid','Sweters Blanquita','Saquito Dubai'],
 'arriba':['Blusa Olivia','Blusa Wanda','Camisa Elena','Remera Perrito','Remera Ositos','Remera SOL','Remera Salchi corazón','Vestido Catamarca','Vestido negros Laura'],
 'abajo':['Wide Choco','Jeans Ibiza Sander','Oxford Dave','Wide Black','Palazo Roma','Pantalón Soley'],
 'detalle':['Cinto arandelas','Cinto Camel','Cinto cebra Xl','Gargantilla Ojito','Aros cerezas','Aros strass','Labial hidratante','Gloss Miel'],
}
out=[]
for c,names in CAT.items():
    for n in names:
        k=n if n in idx else [x for x in idx if x.lower().startswith(n.lower()[:10])][0]
        i=idx[k]; v=items[i][1]
        f=save(Image.open(R+f'tn/{i:03d}.webp'),'prenda-'+slug(k),640,76)
        nm=k.replace('Sweters','Sweater').replace('Bleazer','Blazer').replace('Gamulan','Gamulán').replace('Palazo','Palazzo').replace('negros','negro').strip()
        out.append(dict(id=slug(k),n=nm,p=int(float(v[0])),c=c,img='assets/img/'+f))
open('products.js','w',encoding='utf8').write('window.APV_PRODUCTS = '+json.dumps(out,ensure_ascii=False,indent=0)+';\n')
print(len(out))
# category "desde" prices from whole store
import collections
mins=collections.defaultdict(list)
for k,v in items:
    p=float(v[0]); 
    if p<100: continue
    kl=k.lower()
    for cat,kw in [('Remeras y musculosas',('remera','musculosa','muscu','top')),('Sweaters y buzos',('sweter','buzo','poleron','polera')),('Camperas y tapados',('campera','tapado','gamulan','chaqueta','piloto','camperita')),('Jeans y pantalones',('jean','wide','oxford','chupin','pantal','palazo','corte ibiza')),('Blusas y camisas',('blusa','camisa','kimono','body')),('Blazers y sacos',('bleazer','saco','sastrero','camisaco','chaleco')),('Vestidos y polleras',('vestido','pollera','short')),('Cintos',('cinto',)),('Aros, cadenitas y pulseras',('aros','cadenita','gargantilla','pulsera','escarapela')),('Labiales y gloss',('labial','gloss'))]:
        if any(w in kl for w in kw): mins[cat].append(p); break
for c,l in mins.items(): print(c,len(l),min(l),max(l))
