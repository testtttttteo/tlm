"""Trelgon (Seba 22-12, r2): el sprite base calcado y trabajado desde ahí. Misma melena-capucha, ceja única, ojos de ámbar,
boca ancha con dos colmillos de abajo, banda y taparrabos azules, brazos caídos y mazo de tronco con piedras."""
from base import grid,stamp,rows,sheet
CUERPO=[
"............gGgGgg..........",
"..........gGGgGggggg........",
"..........gGllllllGg........",
".........gGllllllllGgg......",
"........ggllllllllllGgg.....",
".......gGgllllGllGllGggg....",
".......gggggggGggggggGgg....",
".......ggkkkkgGgkkkkgGgGg...",
".......gGlGykGllGykGlGGlGg..",
".......gglllGGllGGlllGGGg...",
".......ggllllgGGglllGGggg...",
".......gGggggggggggggGgg....",
".......gGqkkkkkkkkkqgGgg....",
"........gqGGGGGGGGGqGggg....",
".........gGGllllGGGgggg.....",
".........gGGGGGGGGGGggg.....",
".........BBcllllGllGGg......",
".........bBBcllllllGGg......",
"........GlbBBcllllllGg......",
"........GlllbBBcllllGg......",
"........GllGlbBBBcllGg......",
"........wwwwwwbBBBcwwg......",
"........gwbBBcBBcBBBwg......",
".........gbBBcBBBcBbgg......",
".........GGbBbBBbBbGg.......",
"..........G.b.bB..b.........",]
PIES={0:["........GGGGg...GGGGg.......",".......GGlGGgg..GGlGGgg.....",".......PgPgPg..PgPgPggg....."]}
MELENA_L=["..gGgg..",".gGgGgg.","gGgGggGg","gGllGggg"]
BL_Q=["..ggGgg.",".gGgGggg","gGGllGgg","gGlllGg.","gllllGg.","gGlllGg.","ggGllgg.","gGgGGgg.","gGGgGgg.","ggGGGgg.",".gPgPgP."]
BR_Q=["ggGgg....","gGGggg...","gGllGgg..","gGllllGg.",".gGlllGGg","..gGGGlGg","...ggGGgg","....gggg."]
BR_G=["ggGggg......","gGGgGGggg...","gGllllGGlGg.",".gGllllGGlGg","..ggGGgggGgg","....ggg.ggg."]
BR_A=["...gGgg.","...GlGGg","...gGGgg","..gGlGg.","..gllGg.",".gGllGg.","gGGllg..","gGlGgg..","ggGgg...","gggg...."]
BL_P=["..ggGgg...",".gGgGggg..","gGllGGgg..","gGlllGGgg.",".gGllllGGg","..ggGGlGGg","....gGgGgg","......ggg."]
RUGE=["gGkkkkkkkkkkgGg","gGqkrrrrrrkqgGg",".gqkReeeeRkqGgg","..gGkkkkkkkGgg."]
W,H,OX=36,29,4
def esp(r): return [x[::-1] for x in r]
def trelgon(fr=0,pose='q'):
    g=grid(W,H); a,b=[(0,0),(0,-1),(-1,0)][fr]; d=3 if pose=='raiz' else 1 if pose=='golpe' else 0; dx=1 if pose=='golpe' else 0
    if pose!='raiz':
        for (x0,x1,s) in((0,14,a),(14,28,b)):
            for y,r in enumerate(PIES[0]):
                for x in range(x0,x1):
                    if r[x]!='.' and 0<=26+y+s<H: g[26+y+s][x+OX]=r[x]
    def cuerpo():
        stamp(g,CUERPO[:H-d],OX+dx,1+d-(1 if pose!='raiz' else 0)+ (0 if pose=='raiz' else 0))
        if pose in('alza','raiz'): stamp(g,RUGE,OX+7+dx,1+d-(1 if pose!='raiz' else 0)+11)
    y=13+d
    if pose=='q': stamp(g,BL_Q,OX+1,y); cuerpo(); stamp(g,BR_Q,OX+19,y)
    elif pose=='golpe': stamp(g,BL_Q,OX+0,y-1); cuerpo(); stamp(g,BR_G,OX+20,y)
    elif pose=='alza': stamp(g,BR_A,OX+20,y-8); cuerpo(); stamp(g,BL_P,OX+2,y)
    else: cuerpo(); stamp(g,BL_Q,OX+0,y+2); stamp(g,esp(BL_Q),OX+20,y+2)
    return rows(g)
def epx(R):
    h,w=len(R),len(R[0]); P=lambda x,y: R[y][x] if 0<=x<w and 0<=y<h else '.'; o=[]
    for y in range(h):
        r1=r2=''
        for x in range(w):
            p,A,B,C,D=P(x,y),P(x,y-1),P(x+1,y),P(x-1,y),P(x,y+1)
            r1+=(A if C==A and C!=D and A!=B else p)+(B if A==B and A!=C and B!=D else p)
            r2+=(C if D==C and D!=B and C!=A else p)+(D if B==D and B!=A and D!=C else p)
        o+=[r1,r2]
    return o
def escala(R,f):
    E=epx(epx(R)); w,h=round(len(R[0])*f),round(len(R)*f)
    return [''.join(E[min(len(E)-1,int((y+.5)*4/f))][min(len(E[0])-1,int((x+.5)*4/f))] for x in range(w)) for y in range(h)]
def brotes(R,pose):
    """gigante: raíces enrolladas en los brazos y brotes en la melena"""
    g=[list(r) for r in R]; h=len(g)
    if pose!='raiz':
        for (x0,y0,n) in((7,27,9),(7,31,9)) if pose!='alza' else():
            for i in range(n):
                y=y0+(i//3); x=x0+i
                if g[y][x]!='.': g[y][x]='W' if i%3 else 'm'; g[y+1][x]='w' if g[y+1][x]!='.' else '.'
    for x,y,s in((11,17,["l..",".lG",".W."]),(40,16,["..l","Gl.",".W."]),(24,0,["l.l",".W."]),(31,1,[".l","Gl","W."]),(25,33,["l.","WG"]),(13,24,["Gl","W."])):
        if pose=='alza' and x==40: continue
        stamp(g,s,x,y)
    return rows(g)
def gig(fr=0,pose='q'): return brotes(escala(trelgon(fr,pose),1.5),pose)
MAZO=["............www.....","...........wWWmw....","..........wWWWmmw...","..........wW34WWmw..",".........wWW33WmWmw.","....wwwwwWWWWWWmmWmw","wwwwWWmWWWWWWW4mmWmw","WmWWWWWWWmWW33WmmWmw","wwwwWWWWWWWW33WWmWmw","....wwwwwWWWWWWmmWmw",".........wWW3WWWmWmw","..........wW33WmWmw.","..........wGgWWWmw..","...........wGGWww...","............wg......"]
if __name__=='__main__': sheet([trelgon(0),trelgon(1),trelgon(0,'golpe'),trelgon(0,'alza'),trelgon(0,'raiz'),escala(trelgon(0),1.17),gig(0),gig(0,'golpe'),gig(0,'alza'),escala(MAZO,1),escala(MAZO,1.5)],'tr2.png',7)
