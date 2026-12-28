import json,sys
out,k=sys.argv[1],int(sys.argv[2]); cols=[a.split('=') for a in sys.argv[3].split(',')]; names=sys.argv[4].split(',')
from PIL import Image,ImageDraw
data=[(l,{s['name']:s for s in json.load(open(f))}) for l,f in cols]
cw,ch=88*k//1,52*k
im=Image.new('RGB',(cw*len(cols),(ch+16)*len(names)*2),'#fff'); d=ImageDraw.Draw(im)
for bi,(bg,fg) in enumerate([('#faf9f5','#555'),('#262624','#bbb')]):
    for r,n in enumerate(names):
        for c,(l,sh) in enumerate(data):
            x,y=c*cw,(bi*len(names)+r)*(ch+16); d.rectangle([x,y,x+cw,y+ch+16],fill=bg); d.text((x+6,y+2),l+' - '+n,fill=fg)
            cell=Image.new('RGB',(cw,ch),bg); e=ImageDraw.Draw(cell)
            for px,py,pw,ph,co in sh[n]['parts']:
                if pw>0 and ph>0: e.rectangle([px*k,py*k+2*k,(px+pw)*k-1,(py+ph)*k+2*k-1],fill=co)
            im.paste(cell,(x,y+16))
im.save(out); print(im.size)
