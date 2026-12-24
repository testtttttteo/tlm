from base import *
# r3 (Seba 22-12, noche): base oscura o media y UN punto brillante por héroe. Mismas medidas y poses que gente2
F={0:(0,0),1:(-1,0),2:(0,-1)}
def sombra(g,mapa,cond):
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c in mapa and cond(x,y): r[x]=mapa[c]
def ash(fr=0,pose='q',fl=0,blink=False):   # piel de bronce; lo único que brilla es el fuego
    g=grid(28,24); o=F[fr]
    HAIR=[["....f...f....","..e.ff..f....",".ef.fyyff.e..","..ffyqyyffe..",".effyyyyffeR.",".efffyffyfeR.","ReeRfeeRfeRr."],
          [".....f...f...","...e.ff.f....",".e.fffyf..e..",".effyyqyffe..","..ffyyyyyfeR.","eeffyfffyfeR.","ReeRfeeRfeRr."]][fl]
    stamp(g,["rRRrrrrrrk","RRrrkkrrrk"],9,20)
    A=["rRrk","mppW"]
    stamp(g,A,9,22+o[0]); stamp(g,A,15,22+o[1])
    stamp(g,[".pPpmpPpm.","pPPppppppmW","pPpmWfWmpmW",".pmmfyfmmW.",".ppWmfmWmW.","..pmpWpmW..",".oyyOOyOoo."],8,13)
    stamp(g,["RpppppppW","RRRpppRRW" if not blink else "RpppppppW","RpkPppkPW" if not blink else "RmmmpmmmW","mpkpppkpW" if not blink else "mpppppppW",".ppmWWmW.","..mppmW.."],9,7)
    stamp(g,HAIR,7,0); stamp(g,["eR","R.","e."],8,7)
    S=['m','p','p']; D=['W','m','p']; V=["rRr","fyf"]   # vendas y brasa en los nudillos
    if pose=='q':
        limb(g,8.5,15.5,7,18,1.6,1.4,S,1,tex=0); stamp(g,["rRr","ppm","fyf"],6,18)
        limb(g,19,15.5,21,16.5,1.6,1.4,D,2,tex=0); stamp(g,["rpf","Rpy","rmf"],21,13)
    elif pose=='golpe':
        limb(g,8.5,15.5,6.5,16.5,1.6,1.4,S,1,tex=0); stamp(g,["fpR","ypR","fmr"],4,14)
        limb(g,19,15,22,15,1.6,1.4,['m','p','P'],2,tex=0); stamp(g,["rppf","RpPy","rpmf"],22,14)
    elif pose=='patada':
        limb(g,8.5,15.5,6,13.5,1.6,1.4,S,1,tex=0); stamp(g,["fyf","ppm","rRr"],4,10)
        limb(g,18.5,15.5,17,17,1.6,1.4,D,2,tex=0); stamp(g,["Rpm"],16,17)
        erase(g,15,22,5,2); limb(g,17,20.5,21,20,2,1.5,['r','r','R'],1,tex=0); stamp(g,[".pm","ppp","ppm",".mm"],23,18)
    else:
        limb(g,8.5,15,5.5,11.5,1.6,1.4,S,1,tex=0); stamp(g,["fyf","ppm","rRr"],4,8)
        limb(g,19,15,21.5,11.5,1.6,1.4,D,2,tex=0); stamp(g,["fyf","ppm","rRr"],20,8)
    return rows(g)
def monh(fr=0,pose='q',blink=False):   # túnica de lino crudo con sombra; brillan la cruz y el farol
    g=grid(28,24); o=F[fr]
    stamp(g,["WmmW"],9,23+o[0]); stamp(g,["WmmW"],15,23+o[1])
    stamp(g,[".PrRRRRRRrp.","qPRRRRRRRrPp","qPrRRyyRRrPp","qPryyyyyyrPp",".PPrRyyRrPp.",".wWWWoWWWww.",".qPProrPPPp.","qPwWPoPqPWpm","qPWwPPPPPwpm","PPpPqPpPPppm","RRRRRRRRRrrr","rRrRrRrRrrrr"],8,11)
    H=["....qqPPP...","..qqqPPPPp..",".qqPPPPPPPp.",".qPrrrrrrPp.","qPRrwwwwwrPp","qPRmppppmmrp","PPrwwpppwwrp","PPrpkpppkmrp","PprWmpmpmWrp",".PrwWWWWWwr.","..prwWWWwr..","...mrrrrr..."]
    if blink: H[6]="PPrppppppmrp"; H[7]="PPrWWpppWWrp"
    stamp(g,H,8,0)
    C=['p','P','q']; D=['p','P','P']
    if pose=='q':
        limb(g,9,15,7.5,17,1.9,1.7,C,2,tex=0); stamp(g,["RRr","ppm"],6,18)
        limb(g,19,15,20.5,16,1.9,1.7,D,3,tex=0); stamp(g,["Rpp","rpm"],21,15)
    else:
        limb(g,9,14.5,6.5,12,1.9,1.7,C,2,tex=0); stamp(g,["pp.","ppm","RRr"],5,8)
        limb(g,19,15,21,13,1.9,1.7,D,3,tex=0); stamp(g,["Rpp","rpm"],22,11)
    return rows(g)
def biteroi(fr=0,pose='q',blink=False):   # bata sucia de hollín; brillan el líquido, las antiparras y la bomba
    g=grid(28,25); o=F[fr]
    stamp(g,["1nn","wWWw"],10,23+o[0]); stamp(g,["1nn","wWWw"],15,23+o[1])
    stamp(g,[".33..","3221.","R221.","rR21.","3221.","3221.","OooO.","2211.",".Oo.."],4,12)
    stamp(g,[".q4JuJ4443.","qq44Jn4443.","q444nn4433W","4Wq44y44433","4wW44n44W43",".wWWwWWwWW.",".q44nn443..","q444n1443W3","4W44nn43wW2","w.43nn3W.w2","...3.nn...."],9,12)
    H=["......w....","...pPPppp..","..pPPPpppm.",".pPPppmRmpm",".pPppRemRpm","wPppppmrmmW","w1111111111","11cc211cc21","11Bc111Bc11",".1111mm111.","pmkkkkkkkmW",".mkPkPkPkW.","..mppppmW.."]
    if blink: H[7]="11bbb11bbb1"; H[8]="11bbb11bbb1"
    stamp(g,H,9,0)
    S=['3','4','q']; D=['3','4','4']
    if pose=='q':
        limb(g,9.5,14.5,8,17,1.8,1.6,S,2,tex=0); stamp(g,["oOo","WWw"],7,18)
        limb(g,19.5,14.5,21,16,1.8,1.6,D,3,tex=0); stamp(g,["oWm","oWw"],22,15)
    else:
        limb(g,9.5,14.5,7.5,16.5,1.8,1.6,S,2,tex=0); stamp(g,["oOo","WWw"],6,18)
        limb(g,19.5,14.5,21.5,11,1.8,1.6,D,3,tex=0); stamp(g,["WmW","oOo"],21,7)
    return rows(g)
def driiar(fr=0,pose='q',blink=False):   # cuero, musgo y corteza; brillan la barba y el hielo
    g=grid(28,26); o=F[fr]
    stamp(g,["wWWw"],10,25+o[0]); stamp(g,["wWWw"],15,25+o[1])
    stamp(g,["...gGGG.",".gGlGGg.","gGGgGGg.","GlGGgGg.","GGggGGg.","gGlGGgg.","GGgGggg.","gGGgGgg.","ggGGggg.",".gg.Gg..","..g..g..."],5,13)
    stamp(g,["...WWWWWw..","..mWWwWWWw.",".mWWWwWWWww",".WWwWWWwWwn",".OyOowwoOyo",".nmWGlGgWwn",".nmWGGGGgWw","nWWWGlGgWWw","nmWwGGgGwWw","nWmWgGggWww",".wGwgGgwgw."],8,14)
    H=[".gGlGGGGgGg.","GgGGgGGgGggg","WmpppppppmmW","m44qpmp44qmW","mpkqpmpkqmmW","mppppmppppmW","mqqq4mm4qqqW",".4qqqqqqqq3.","..4qq4qq43..","...4qqq43...","....4q43....",".....33....."]
    if blink: H[4]="mpWWpmpWWpmW"
    stamp(g,H,8,4)
    stamp(g,["mW...","mppW.",".mpW"],4,7); stamp(g,["...Wm",".Wpmw",".WmW."],19,7)
    stamp(g,["l...l.","m.lm..",".mpm..","..mW.."],7,0); stamp(g,[".l...l","..ml.m","..mpm.","..Wm.."],15,0)
    C=['W','m','p']; D=['W','W','m']
    if pose=='q':
        limb(g,9,17,8,19.5,1.8,1.6,C,2,tex=0); stamp(g,["gGg","mpW"],7,20)
        limb(g,19,16.5,20.5,18,1.8,1.6,D,3,tex=0); stamp(g,["mpW","mpW"],21,17)
    else:
        limb(g,9,16.5,7,15,1.8,1.6,C,2,tex=0); stamp(g,["pmW","mWW"],5,13)
        limb(g,19,16.5,21,14.5,1.8,1.6,D,3,tex=0); stamp(g,["mpW","mpW"],21,12)
    return rows(g)
if __name__=='__main__':
    import gente2 as V
    L=[]
    for n,ps in (('ash',['q','golpe','patada','alza']),('driiar','qx'),('monh','qx'),('biteroi','qx')):
        L+=[getattr(V,n)()]+[globals()[n](0,p) for p in ps]
    sheet(L,'g3.png',7,7)
