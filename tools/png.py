import json,sys
from PIL import Image,ImageDraw
src,out,k=sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 4
only=sys.argv[4].split(',') if len(sys.argv)>4 else None
shots=[s for s in json.load(open(src)) if not only or s['name'] in only]
bgs=['#faf9f5','#262624']
W=1240; pages=[]
for bg in bgs:
    x=y=0; row=0; items=[]
    for s in shots:
        w,h=s['w']*k+16,s['h']*k+26
        if x+w>W and x: x=0;y+=row;row=0
        items.append((x,y,s)); x+=w; row=max(row,h)
    im=Image.new('RGB',(W,y+row),bg); d=ImageDraw.Draw(im)
    for x,y,s in items:
        d.text((x+4,y),s['name'],fill='#888888')
        for px,py,pw,ph,c in s['parts']:
            a,b=x+px*k,y+12+py*k
            if pw>0 and ph>0: d.rectangle([a,b,a+pw*k-1,b+ph*k-1],fill=c)
        d.line([x,y+12+48*k,x+s['w']*k,y+12+48*k],fill='#999999')
    pages.append(im)
H=sum(p.height for p in pages); A=Image.new('RGB',(W,H)); y=0
for p in pages: A.paste(p,(0,y)); y+=p.height
A.save(out); print(A.size)
