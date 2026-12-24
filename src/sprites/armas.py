from base import *
BASTON=[".y.y.","yIqIy","OqvIO","yIIDy",".OyO.","..o.."]+["..O..","..O..","..y..","..O.."]*4+["..O..","..o.."]
FAROL=["..mm...",".mWWm..","mW..W..","Wm..1..","mW.111.","Wm.1y1.","mW.1q1.","Wm.1f1.","mW.111."]+["mW.....","Wm....."]*7+["w......"]
HALA=["...4...","..4q4..","..343..","cc.W.c.","cqcWcc.","qBcmcq4","cqcWcc.","cc.l...","..Gm...","...W...","...m...","..lW...",".GGm...","...W...","...m...","...Wl..","...mGG.","...W...","...m...","...W...","...m...","...W...","...m...","...w...","...3..."]
HH=[''.join(HALA[len(HALA)-1-x][y] for x in range(len(HALA))) for y in range(7)]
