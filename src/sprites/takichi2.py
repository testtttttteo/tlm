"""Takichi ninja (Seba 24-12): el modelo de lola_123 (09-12) rehecho sobre su misma silueta. Se mantiene: cabeza envuelta con
rendija, cinta morada, mascara, kimono negro cruzado, faja violeta con nudo, hakama morada con pliegues y una sola katana."""
from base import *
import base
from gente5 import inclina
base.CH.update({'s':'#f0c39c','S':'#c98862'})
W,H,PX,PY=37,27,10,4          # PX,PY: margen respecto del modelo de 17 x 24
def cabeza(g,x,y,blink=False,brilla=False):
    R=["....nnnnn...",
       "..nn1nnn1nA.",
       ".n12nnn1nnnA",
       ".n1nn11nnnAA",
       "DIvvqqvvvIID",
       "ADIIIvIIIDDA",
       ".nSssssssSnA",
       ".nskkssskksA",
       ".ASsksssksSA",
       ".AADADDDADAA",
       "..AADADDAAA.",
       "...nAADAAn.."]
    if brilla: R[8]=".ASvqsssvqSA"
    if blink: R[7]=".nsssssssssA"; R[8]=".ASkkssskkSA"
    stamp(g,R,x,y)
def nudo(g,x,y): stamp(g,["Iv","DI"],x,y)     # nudo de la cinta, atras (la cinta que flamea la dibuja el juego)
def hakama(g,x,y,fr,abre=0):
    """pliegues de la hakama; abre: cuanto se separan las piernas en el corte"""
    if abre:
        R=["....DIDDIDDIDA....","...DIDDAIDADIDDA...","..DIDDA.DIDA.DIDDA..",".DIDDA...AA...DIDDA.","DIDDA..........DIDDA","AAAA............AAAA"]
        stamp(g,R,x-4,y); stamp(g,["wqw","knn"],x-4,y+6); stamp(g,["wqw","nnk"],x+13,y+6); return
    stamp(g,["..DIDDIDDIA..","..DIDDIDADIA.",".DIDDAIDADIDA",".DIDADIDADIDA","DIDDADIDDADIDA","DIDADDIDDADIDA","AAAAAAAAAAAAA."],x-1,y)
    a,b=[(0,0),(-9,0),(0,-9)][fr]                 # solo se mueven los pies
    if a==0: stamp(g,["wqn"],x+1,y+7)
    if b==0: stamp(g,["wqn"],x+7,y+7)
def torso(g,x,y):
    stamp(g,["..n1nDInn1nA..",
             ".n12nnDInn1nA.",
             ".n1nnnnDInnnA.",
             ".nn1nnnnDInnA.",
             "..IvIIvvIIID..",
             "..DIDDvIDDDA.."],x-1,y)
S=['A','n','n','1','2']
def mano(g,x,y): stamp(g,["DID",".ss",".sS"],x,y)          # punho morado y mano
def takichi(fr=0,pose='q',blink=False):
    g=grid(W,H); X,Y=PX+3,PY
    baja=3 if pose=='c' else 1 if pose=='golpe' else 0
    if pose=='golpe': hakama(g,X,Y+15,0,1)
    elif pose=='c':
        stamp(g,["...DIDDIDDIDA...","..DIDDAIDADIDDA..",".DIDDADIDDADIDDA.","DIDDADDIDDADDIDDA","AAAAAAAAAAAAAAAAA"],X-3,Y+17); stamp(g,["wqn"],X-2,Y+22); stamp(g,["wqn"],X+10,Y+22)
    else: hakama(g,X,Y+15,fr)
    yt=Y+9+baja
    # brazo de atras
    if pose=='golpe': limb(g,X+2,yt+1.5,X-3,yt-.5,2.2,2,S,1,tex=0); stamp(g,["sD","sI"],X-7,yt-2)
    elif pose!='x': limb(g,X+1,yt+1.5,X-1,yt+5,2.2,2,S,1,tex=0)
    torso(g,X,yt)
    if pose in('q','c'): mano(g,X-2,yt+5)                     # mano sobre la vaina
    # brazo de adelante
    if pose=='golpe': limb(g,X+9,yt+1.5,X+14,yt+2,2.2,2.1,S,2,tex=0); stamp(g,["Ds.","Iss","DsS"],X+16,yt+1)
    elif pose=='c': limb(g,X+9,yt+1.5,X+8,yt+4.5,2.2,1.9,S,2,tex=0); stamp(g,["sI","ss"],X+5,yt+5)
    elif pose=='x':                                          # sello de manos frente a la mascara
        limb(g,X+1,yt+1.5,X+3,yt+4,2.3,1.9,S,1,tex=0); limb(g,X+9,yt+1.5,X+8,yt+4,2.3,1.9,S,2,tex=0); stamp(g,[".ss.",".ss.","IssI","DSSD"],X+4,yt)
    else: limb(g,X+9.5,yt+1.5,X+11,yt+4.5,2.2,2,S,2,tex=0); mano(g,X+10,yt+5)
    cabeza(g,X-1+(1 if pose=='golpe' else 0),Y-2+baja+(1 if pose=='c' else 0),blink,pose in('x','c')); nudo(g,X-2+(1 if pose=='golpe' else 0),Y+2+baja+(1 if pose=='c' else 0))
    if pose=='golpe': inclina(g,2,Y+16)
    return rows(g)
if __name__=='__main__':
    import json,re
    src=open('../sprites.js').read(); i=src.index('const TAKICHI_GRANDE'); v=re.findall(r"'([^']+)'",src[i:src.index('];',i)])[:24]
    sheet([v,takichi(),takichi(1),takichi(0,'golpe'),takichi(0,'c'),takichi(0,'x'),takichi(0,'q',True)],'/tmp/claude-0/s/095716428133/scratchpad/tk.png',9,7)
