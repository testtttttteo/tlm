from base import *
BR=['w','W','m','m','p']
CLAW=["q.q.q","P.P.P"]
def beast(fr=0,pose='q',blink=False):
    W,H=34,31; g=grid(W,H)
    # piernas: solo los pies cambian
    off={0:(0,0),1:(-1,0),2:(0,-1)}[fr]
    for i,(x,o) in enumerate(((10,off[0]),(20,off[1]))):
        limb(g,x+1,22,x,26+o,4.2,3.4,BR[:3],7+i)
        stamp(g,[".WmmmW.","WmmmmmW","WmWmWmW","q.q.q.q"],x-3,26+o)
    # brazo de atrás
    if pose=='arriba': limb(g,8,13,4,5,4.2,3.2,BR,21); stamp(g,["q.q.q.","PqPqP.",".WmWmW","WmmmmW"],1,0)
    else: limb(g,7,13,4,22,4.4,3.0,BR,21); stamp(g,["WmmmmW","WmWmWm","q.q.q.","P.P.P."],1,22)
    # cuerpo y joroba
    fur(g,15.5,15,11,9.5,BR,3,0.14)
    fur(g,17,19.5,6.6,5.2,['W','m','p','P'],9,0.1,tex=0.5)          # panza clara
    # melena oscura en el lomo
    for x,y in ((6,7),(8,5),(10,4),(12,3),(14,3)):
        stamp(g,["w.","wW","Ww"],x,y-1)
    # cinturón azul con hebilla
    stamp(g,["bBBBBBBBcBBBBBBBBBb","bbBbbBbbOyObbBbbBbb","......wW.OoO.W....."],7,22)
    # cabeza adelantada
    fur(g,20.5,10,7.4,6.6,BR,5,0.12,sep=None)
    stamp(g,["mW...","pmW..","mrmW.",".WmmW"],13,1); stamp(g,["..Wm","..mpm",".mrmW","WmmW."],22,1)   # orejas
    stamp(g,["w.w.w","wwwww",".WwWw"],17,3)   # mechón
    ceja=["wwww...wwww","wkyw.w.wykw"] if not blink else ["wwww...wwww","wwww.w.wwww"]
    stamp(g,ceja,16,8)
    if pose=='arriba' or pose=='ruge':
        stamp(g,["..PPnnnPP..",".PPPnnnPPP.","PPPPPPPPPPp","PqkqkqkqkqP","pkrreeerrkp","pkreeeeerkp","pqkqkqkqkqp",".pppppppppp"],17,10)
    else:
        stamp(g,["..PPnnnPP..",".PPPnnnPPP.","PPPPPkPPPPp","PkkkkkkkkPp","pqPPPPPPqpp",".ppppppppp."],17,10)
    # brazo de adelante
    if pose=='arriba': limb(g,27,14,30,6,4,3,BR,31,sep=None); stamp(g,["q.q.q.","PqPqP.",".WmWmW","WmmmmW"],27,0)
    elif pose=='zarpa': limb(g,25,16,30,17,4,3.2,BR,31,sep=None); stamp(g,["Wm.q","mmqP","WmW.","mmqP","Wmq."],30,14)
    else: limb(g,26,15,28.5,23,4.2,3.0,BR,31,sep='w'); stamp(g,["WmmmmW","WmWmWm","q.q.q.","P.P.P."],26,22)
    return rows(g)
YR=['3','3','4','q','q','q']
def mechas(g,x0,y0,x1,y1,seed=0):
    # mechones: pequeñas V de sombra sobre el pelo claro, en filas alternadas
    for r,y in enumerate(range(y0,y1,3)):
        for x in range(x0+(r%2)*2,x1,4):
            x2=x+int(h(x,y,seed)*2)
            for i,j,c in((0,0,'4'),(1,1,'3'),(2,0,'4')):
                if 0<=y+j<len(g) and 0<=x2+i<len(g[0]) and g[y+j][x2+i] in 'q4': g[y+j][x2+i]=c if g[y+j][x2+i]=='q' else '3'
def yeti(fr=0,ruge=False,pelo=0):
    W,H=38,33; g=grid(W,H)
    off={0:(0,0),1:(-1,0),2:(0,-1)}[fr]
    for i,(x,o) in enumerate(((12,off[0]),(23,off[1]))):
        limb(g,x,23,x,28+o,4.6,3.6,['2','3','4','q'],7+i)
        stamp(g,[".wWWWWw.","wWmWmWmw","k1kk1kk1"],x-4,29+o)
    limb(g,7,14,5,23,5,4,['2','3','4','q'],21); stamp(g,["wWmmWw","WmmmmW","wWwWwW","1.1.1."],2,25)
    fur(g,17.5,15.5,13,11,YR,3+pelo,0.16,tex=0.5)
    mechas(g,4,7,20,20,pelo)
    for i,x in enumerate((9,12,15,18,21,24)):    # flecos largos del pecho y la cintura
        stamp(g,["4q4","34q",".34",".3."],x,20+(i+pelo)%2)
    # cabeza
    fur(g,23,11.5,8.6,8,YR,5+pelo,0.14,tex=0.4)
    # cuernos de carnero, gruesos y con anillos
    HI=["...mpp...",".mpPPpm..","mpomPpom.","pPo..mpo.","mPo...o..","opP......",".opPp....","..opPq..."]
    stamp(g,HI,10,1); stamp(g,HI,27,1,True)
    stamp(g,["4q4q4q4","qq4qq4q",".q4.4q."],20,3)    # flequillo
    # cara de cuero: ceño pesado, hocico ancho, colmillos de abajo
    if ruge:
        stamp(g,[".wwwww.wwwww.","wWWkewWwekWWw","wWmWpkkkpWmWw","wWmppkkkppmWw",".wpppPkPpppw.","wkqkkkkkkkqkw","wkPkreeerkPkw","wkkreeeeerkkw","wkqrreeerrqkw","wmPqkqkqkqPmw",".wWmmmmmmmWw."],17,8)
    else:
        stamp(g,[".wwwww.wwwww.","wWWkewWwekWWw","wWmWpkkkpWmWw","wWmppkkkppmWw",".wpppPkPpppw.","wmqppppppppqw"[:13],"wmqkkkkkkkqmw","wWmWWWWWWWmWw",".wWmmmmmmmWw."],17,9)
    stamp(g,["4..q.4...4.q.4","q4.4q4.4.4q4.q",".q4.q4.q.q4.4.","..4...4...4..."],16,18 if not ruge else 19)   # barba
    limb(g,31.5,18,32.5,25,4,3.8,['2','3','4','q','q'],31,sep='3'); stamp(g,["wWmmWw","WmmmmW","wWwWwW","1.1.1."],30,26)
    mechas(g,28,16,37,25,4)
    # r3 (Seba 22-12): pelaje de montaña con sombra fría; lo blanco puro queda solo en el lomo y la frente
    for yy in range(H):
        for x in range(W):
            if 17<=x<=29 and 10<=yy<=(18 if ruge else 17): continue
            l=(x-14)*0.035+(yy-9)*0.085+(h(x//2,yy//2,9)-0.5)*0.35; c=g[yy][x]
            if c=='q' and l>0.24: g[yy][x]='4' if l<0.95 else '3'
            elif c=='4' and l>0.6: g[yy][x]='3'
            elif c=='3' and l>1.1: g[yy][x]='2'
    return rows(g)
def bola(fr):
    g=grid(24,22); fur(g,11.5,10.5,10,9.6,BR,11+fr,0.14,tex=0.5)
    a=fr*math.pi/2
    for k in range(4):   # patas y garras recogidas que giran
        t=a+k*math.pi/2; x,y=11.5+math.cos(t)*7.5,10.5+math.sin(t)*7
        limb(g,x,y,11.5+math.cos(t+.9)*6,10.5+math.sin(t+.9)*5.6,2.6,2,['w','W','m'],k,tex=0)
        for q in (0,.28,.56): 
            i,j=round(11.5+math.cos(t-.2-q)*9.5),round(10.5+math.sin(t-.2-q)*9)
            if 0<=i<24 and 0<=j<22: g[j][i]='q'
    for q in range(0,300,14):
        t=a+math.radians(q); r=2+q/60; i,j=round(11.5+math.cos(t)*r),round(10.5+math.sin(t)*r); g[j][i]='w'
    return rows(g)
if __name__=='__main__':
    sheet([beast(),beast(0,'zarpa'),yeti(),yeti(1,True),bola(0),bola(1),bola(2)],'b.png',9,4)
