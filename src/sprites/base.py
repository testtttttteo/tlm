import math,json
from PIL import Image
CH={'k':'#1a1424','n':'#2b2340','1':'#3d3a4f','2':'#5b5872','3':'#8a87a0','4':'#c2bfd1','w':'#3e2416','W':'#6b3f22','m':'#9c6334','p':'#c9a46a','P':'#ead7a4','q':'#fff4d6','o':'#8a5a12','O':'#d99a1e','y':'#ffd34d','r':'#5e1424','R':'#a8233a','e':'#e3485a','g':'#1f3d2a','G':'#3f7a3a','l':'#7fbf4f','b':'#2c4766','B':'#4f7fb0','c':'#9cc8e8','f':'#ff8a2b','v':'#b66cff','E':'#151a3c','F':'#24357a','H':'#4aa8e8','A':'#241044','D':'#4a2590','I':'#7e48d8','j':'#1e5248','J':'#3fae8a','u':'#9cf2c8','N':'#5a1650','M':'#b3288f','h':'#ff5fd2'}
def h(x,y,s=0):
    n=(x*374761393+y*668265263+s*1274126177)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535
def grid(W,H): return [['.']*W for _ in range(H)]
def stamp(g,rows,x,y,flip=False):
    for j,r in enumerate(rows):
        if flip: r=r[::-1]
        for i,c in enumerate(r):
            if c!='.' and 0<=y+j<len(g) and 0<=x+i<len(g[0]): g[y+j][x+i]=c
def erase(g,x,y,w,hh):
    for j in range(y,y+hh):
        for i in range(x,x+w): g[j][i]='.'
def fur(g,cx,cy,rx,ry,ramp,seed=0,tuft=0.16,sep=None,tex=0.35):
    """masa de pelo: volumen con luz de arriba a la izquierda, mechones en el borde y textura de mechas"""
    H,W=len(g),len(g[0])
    for y in range(H):
        for x in range(W):
            dx=(x-cx)/rx; dy=(y-cy)/ry; d=math.hypot(dx,dy); a=math.atan2(dy,dx)
            t=1+tuft*(h(int((a+4)*rx*0.55),0,seed)-0.45)*(1.3 if dy>0 else 0.8)
            if d>t: continue
            l=-(dx*0.5+dy*0.8)+ (h(x,(y+(x%2))//2,seed+3)-0.5)*tex
            n=len(ramp)
            i=int((l+0.95)/1.9*n); i=max(0,min(n-1,i))
            if d>t-0.17 and (dy>0.1 or dx>0.5): i=max(0,i-1)
            if sep and d>t-1.0/min(rx,ry) and (dy>-0.2): g[y][x]=sep; continue
            g[y][x]=ramp[i]
def limb(g,x0,y0,x1,y1,r0,r1,ramp,seed=0,sep=None,tex=0.3):
    H,W=len(g),len(g[0]); L=math.hypot(x1-x0,y1-y0) or 1; ux,uy=(x1-x0)/L,(y1-y0)/L
    for y in range(H):
        for x in range(W):
            t=max(0,min(1,((x-x0)*ux+(y-y0)*uy)/L)); r=r0+(r1-r0)*t; px,py=x0+ux*L*t,y0+uy*L*t
            dx,dy=(x-px)/r,(y-py)/r; d=math.hypot(dx,dy)
            if d>1: continue
            l=-(dx*0.6+dy*0.5)+0.25-0.35*t+(h(x,(y+(x%2))//2,seed+3)-0.5)*tex; n=len(ramp)
            i=max(0,min(n-1,int((l+0.95)/1.9*n)))
            if sep and d>1-0.9/r and dx>0.2: g[y][x]=sep; continue
            g[y][x]=ramp[i]
def rows(g): return [''.join(r) for r in g]
def outline(rs):
    W=len(rs[0])+2; b=['.'*W]+['.'+r+'.' for r in rs]+['.'*W]; o=[list(r) for r in b]
    for y in range(len(b)):
        for x in range(W):
            if b[y][x]=='.' and any(0<=y+j<len(b) and 0<=x+i<W and b[y+j][x+i]!='.' for i,j in((1,0),(-1,0),(0,1),(0,-1))): o[y][x]='k'
    return [''.join(r) for r in o]
def img(rs,s=8,bg='#4a7a44'):
    rs=outline(rs); im=Image.new('RGB',(len(rs[0]),len(rs)),bg)
    for y,r in enumerate(rs):
        for x,c in enumerate(r):
            if c!='.': im.putpixel((x,y),tuple(int(CH[c][k:k+2],16) for k in(1,3,5)))
    return im.resize((im.width*s,im.height*s),0)
def sheet(lst,out,s=8,cols=6):
    ims=[img(r,s) for r in lst]; w=max(i.width for i in ims)+8; hh=max(i.height for i in ims)+8; R=-(-len(ims)//cols)
    c=Image.new('RGB',(w*min(cols,len(ims)),hh*R),'#4a7a44')
    for k,i in enumerate(ims): c.paste(i,(k%cols*w+4,k//cols*hh+hh-4-i.height))
    c.save(out); print(c.size)
