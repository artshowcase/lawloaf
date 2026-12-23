"""Cuts the achievement icon sheets into assets/atlas_ach.webp.
usage: python3 -I tools/ach.py common.jpg rare.jpg legendary.jpg mythic.jpg honorable.jpg"""
import sys,json
import numpy as np
from PIL import Image,ImageDraw
CELL,COLS=112,10
def spans(v,n):
    """the n widest runs of True"""
    out,s=[],None
    for i,x in enumerate(list(v)+[False]):
        if x and s is None:s=i
        if not x and s is not None:out.append((s,i));s=None
    return sorted(sorted(out,key=lambda a:a[0]-a[1])[:n])
def cut(path,cols,rows):
    im=Image.open(path).convert('RGB');ink=(np.asarray(im).min(axis=2)<225)
    ys=spans(ink.sum(axis=1)>3,rows);out=[]
    for y0,y1 in ys:
        for x0,x1 in spans(ink[y0:y1].sum(axis=0)>3,cols):
            side=max(x1-x0,y1-y0)+2;cx,cy=(x0+x1)//2,(y0+y1)//2
            tile=Image.new('RGB',(side,side),'white')
            tile.paste(im.crop((cx-side//2,cy-side//2,cx-side//2+side,cy-side//2+side)))
            for p in ((0,0),(side-1,0),(0,side-1),(side-1,side-1)):
                ImageDraw.floodfill(tile,p,(255,0,255),thresh=40)
            a=np.asarray(tile.convert('RGBA')).copy()
            a[(a[:,:,0]==255)&(a[:,:,1]==0)&(a[:,:,2]==255),3]=0
            out.append(Image.fromarray(a).resize((CELL,CELL),Image.LANCZOS))
    assert len(out)==cols*rows,(path,len(out))
    return out
def red(im):
    """no sheet was drawn for the Impossible tier: the Mythic art, turned crimson"""
    a=im.getchannel('A');h,s,v=im.convert('RGB').convert('HSV').split()
    h=h.point(lambda x:(x+60)%256);o=Image.merge('HSV',(h,s,v)).convert('RGBA');o.putalpha(a);return o
f=sys.argv[1:]
tiles=cut(f[0],6,5)+cut(f[1],5,5)+cut(f[2],5,4)+cut(f[3],5,3)
tiles+=[red(t) for t in tiles[75:85]]+cut(f[4],1,1)
rows=(len(tiles)+COLS-1)//COLS
atlas=Image.new('RGBA',(COLS*CELL,rows*CELL))
for i,t in enumerate(tiles):atlas.paste(t,(i%COLS*CELL,i//COLS*CELL))
atlas.save('assets/atlas_ach.webp',quality=86,method=6)
m=json.load(open('assets/atlas.json'));m['ach']={'cell':CELL,'cols':COLS,'rows':rows,'n':len(tiles)};json.dump(m,open('assets/atlas.json','w'))
print(len(tiles),'icons')
