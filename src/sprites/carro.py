from base import *
import json
def carro(fr=0,mecha=0):
    """vagoneta de mina vista de frente a 3/4, llena de cartuchos de dinamita"""
    W,H=34,31; g=grid(W,H)
    # cartuchos: filas de dinamita con tapas claras y mechas
    def cart(x,y,h,l=False):
        for j in range(h):
            for i,c in enumerate(("e","R","r") if not l else ("f","e","R")): g[y+j][x+i]=c
        for i in range(3): g[y][x+i]='P' if i<2 else 'p'
        g[y-1][x+1]='W'
    for x,y in((6,8),(10,6),(14,5),(18,5),(22,6),(26,8)): cart(x,y,9)
    for x,y in((8,10),(12,9),(16,8),(20,9),(24,10)): cart(x,y,9,True)
    # cuerda que amarra
    for x in range(6,29): 
        if g[14][x]!='.': g[14][x]='p' if x%2 else 'm'
    # mecha principal
    M=[(17,6),(17,5),(18,4),(18,3),(19,2)]
    for x,y in M: g[y][x]='P'
    # caja de hierro remachada
    B=["kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk","43333333333333333333333333332k","k2222222222222222222222222221k",".k3W3WmWmWmW33WmWmWmW33WmW21k.",".k3wmWwWwWwm32wWwWwWw32wWw21k.",".k3WmWmWmWmW32mWmWmWm32mWm21k.","..k2wWwWwWw322wWwWwW322wW21k..","..k3mWmWmWm322mWmWmW322mW21k..","...k22222222222222222222211k...","...k11111111111111111111111k..."]
    B=[(r+'.'*30)[:30] for r in B]; stamp(g,B,2,16)
    for x,y in((5,17),(13,17),(21,17),(28,17)): g[y][x]='4'
    # calavera de peligro en la chapa
    stamp(g,["qqqq","qkkq","qqqq",".kk."],14,20)
    # ruedas con rayos
    R=[["..11..",".1331.","13k431","134k31",".1331.","..11.."],["..11..",".1331.","134k31","13k431",".1331.","..11.."]][fr]
    stamp(g,R,5,25); stamp(g,R,23,25)
    for x in range(11,23): g[27][x]='1'
    return rows(g)
if __name__=='__main__':
    sheet([carro(),carro(1)],'c.png',9,2)
    open('carro.json','w').write(json.dumps([carro(),carro(1)],separators=(',',':')))
