"""Draw the invitation's original vector plates. Run from the project root."""
from math import sin, cos, pi
from pathlib import Path
import re
import xml.etree.ElementTree as ET

OUT = Path("public/art")
OUT.mkdir(parents=True, exist_ok=True)


def path(d, fill="none", stroke="none", width=1, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" {extra}/>'


def group(x, y, scale, art, tilt=0):
    return f'<g transform="translate({x} {y}) rotate({tilt}) scale({scale})">{art}</g>'


def use(name, x, y, scale=1, tilt=0):
    return group(x, y, scale, f'<use href="#{name}"/>', tilt)


def circle(x, y, r, fill, stroke="none", w=1):
    return f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{w}"/>'


def flower(n, r, a, b, middle):
    petal = path(f'M0 0 Q{-r*.57} {-r*.6} 0 {-r} Q{r*.57} {-r*.6} 0 0Z', a, b, .9)
    return ''.join(group(0, 0, 1, petal, i*360/n) for i in range(n)) + circle(0,0,r*.22,middle,b)


gold="#bc9454"
light="#ecd29a"
wine="#6e2734"
ink="#5d4635"
lotus = path("M-39 3 Q-25 -6 -11 -1 Q-26 -13 -27 -27 Q-9 -25 0 -7 Q-9 -24 1 -42 Q17 -28 12 -9 Q23 -24 35 -24 Q33 -5 17 2 Q31 -2 42 2 Q25 20 2 18 Q-16 20 -39 3Z","#d49088","#953f53",1.5)
lotus += path("M-25 -22 Q-17 4 2 12 Q11 -4 2 -35 M29 -18 Q20 8 2 12 M-29 5 Q-13 16 2 12 Q21 19 34 4","none","#f3c1a8",1.8)
leaf=path("M0 0 Q-9 -21 2 -34 Q14 -17 0 0Z","#56785d","#284f43",.9)+path("M0 -2 L2 -28","none","#bfad75",.9)
sprig=path("M0 0 Q-22 -58 4 -123","none","#647452",2)
for i in range(7):
    sprig+=use("leaf",-10+abs(3-i)*3,-i*16-9,.58+(.1 if i<3 else 0),(-54 if i%2 else 49))
sprig+=use("lotus",4,-129,.61,12)
rose=flower(11,15,"#c67873","#924653","#f7cc87")
marigold=flower(13,8,"#e3a352","#a96436","#f7c884")
smallflower=flower(7,8,"#eee0b2","#c29b62","#cf8650")

def garden():
    g=""
    for x,y,s,t in [(5,4,1.04,-21),(65,16,.95,-34),(119,16,.76,-20),(178,14,.54,8),(229,11,.38,25),(44,-17,.82,26),(99,-18,.71,32),(20,-33,.77,-6)]:
        g+=use("sprig",x,y,s,t)
    for x,y,s in [(12,-42,1),(43,-77,.64),(88,-36,1),(154,-20,.84),(134,-58,.55),(199,-12,.55)]:
        g+=use("rose",x,y,s)
    for i in range(22):
        x=6+i*10; y=-12-((i*19)%54)*(1-i/23)
        g+=use("blossom",x,int(y),.36+(i%3)*.09)
    return g


def peacock():
    # Long overlapping coverts, each carrying its own painted eye.
    p=""
    for i in range(14):
        x=32+i*4.15; y=56+i*2.5
        ex=156+i*4.1; ey=120+51*sin((i+1)*pi/16)
        p+=path(f"M{x} {y} Q{100+i*2} {74+i} {ex:.1f} {ey:.1f} Q{ex+12:.1f} {ey+10:.1f} {ex+18:.1f} {ey+10:.1f} Q{ex-13:.1f} {ey-28:.1f} {x} {y}Z", ["#32695f","#647e5d","#447869"][i%3],"#c1a46b",.85)
        eye=path("M0 6 Q-11 -2 -8 -11 Q4 -10 5 0 Q6 6 0 6Z","#cdac69")+circle(-1,-2,3.8,"#3e7b77")+circle(-1,-3,2.1,"#203e50")
        p+=group(round(ex,1),round(ey,1),.85,eye,-30)
    p+=path("M-2 7 Q-15 16 -13 36 Q-15 57 2 75 Q22 94 54 88 Q72 86 91 91 Q71 55 43 50 Q23 48 17 41 Q10 30 14 17 Q20 5 12 -1 Q1 -8 -6 0Z","#205e63","#153f46",1.8)
    p+=path("M12 2 Q17 9 8 24 Q3 43 20 56 M-8 22 Q-13 49 0 61","none","#95b6a2",1.4)
    p+=path("M15 54 Q39 46 66 69 Q80 81 86 88 Q60 81 44 82 Q23 81 15 54Z","#64827a","#bbab71",1.2)
    for i in range(6):
        p+=path(f"M{22+i*4} {56+i*.6} Q{40+i*5} {74+i} {71+i*2} {81+i}","none","#d0bb82",.95)
    p+=path("M-6 4 L-20 10 L-7 12Z","#bd9866",ink)+path("M-6 2 Q0 -2 5 3 Q0 8 -6 6Z","#f3e4b4")+circle(-1,3.9,1.7,"#252d30")
    for i in range(3):
        p+=path(f"M3 -3 Q{2+i*4} -15 {i*6-4} {-22-i%2*4}","none",gold,1.2)+circle(i*6-4,-23-i%2*4,2.7,"#296965",gold,.7)
    p+=path("M14 79 l-1 17 -8 5 m8 -5 9 3 M25 83 l3 13 -5 5 m5 -5 9 2","none","#a78052",1.8)
    return p


def pavilion():
    p=path("M-47 7 Q-26 -3 -22 -18 Q-10 -20 0 -39 Q8 -21 20 -18 Q23 -4 47 7Z","#c18c77","#704550",1.3)
    for i in (-24,-12,0,12,24):
        p+=path(f"M0 -35 Q{i*.45} -6 {i*1.5} 6","none","#efd1a2",1)
    p+=path("M-51 7 H51 L46 12 H-46Z M-44 15 H44 V20 H-44Z","#9f645a","#e0b087",1)
    for x in [-39,-26,24,37]:
        p+=path(f"M{x} 20 h5 v58 h-5Z","#c39580","#91645a",1)+path(f"M{x-2} 21 h9 l-2 4 h-5Z M{x-2} 79 h9 v4 h-9Z","#d1ac8f")
    p+=path("M-41 20 H42 V38 Q28 20 17 36 Q5 23 0 42 Q-9 23 -20 36 Q-33 22 -41 38Z","#ad7768")
    p+=path("M-49 83 H49 V89 H-49Z M-54 89 H54 V95 H-54Z","#bb8c77","#eed1ac",.8)
    p+=path("M0 -40 v-9 m-3 7 h6","none",gold,1.7)+circle(0,-40,2.2,gold)
    return p


bell=path("M0 -15 Q-8 -14 -8 -4 Q-8 4 -12 7 Q0 11 12 7 Q8 4 8 -4 Q8 -14 0 -15Z","#ccaa67","#866039",1)+circle(0,10,2.5,light)+path("M-9 5 Q0 8 9 5","none",light)


def defs():
    ids={"lotus":lotus,"leaf":leaf,"rose":rose,"marigold":marigold,"blossom":smallflower,"sprig":sprig,"garden":garden(),"bird":peacock(),"pavilion":pavilion(),"bell":bell}
    symbols="".join(f'<g id="{k}">{v}</g>' for k,v in ids.items())
    return '<defs>'+symbols+'''
    <linearGradient id="wall" x2="0" y2="1" gradientUnits="objectBoundingBox" gradientTransform="rotate(2)"><stop stop-color="#652c32"/><stop offset=".56" stop-color="#883c40"/><stop offset="1" stop-color="#542b34"/></linearGradient>
    <radialGradient id="paper"><stop stop-color="#fff9e9"/><stop offset=".78" stop-color="#f8ebd1"/><stop offset="1" stop-color="#ecdbb9"/></radialGradient>
    <linearGradient id="column"><stop stop-color="#884947"/><stop offset=".4" stop-color="#b87060"/><stop offset=".68" stop-color="#a36054"/><stop offset="1" stop-color="#743a3e"/></linearGradient>
    <pattern id="damask" width="48" height="58" patternUnits="userSpaceOnUse"><g fill="none" stroke="#dba26b" stroke-width=".85"><path d="M24 5 Q9 18 24 28 Q39 18 24 5Z M24 5v22 M24 38 q-9-7-13-2 q2 8 13 9 q12-1 14-9 q-6-4-14 2z M24 28v24 M0 0l4 5-4 5-4-5Z"/></g></pattern>
    <pattern id="silk" width="32" height="16" patternUnits="userSpaceOnUse"><path d="m0 8 8-6 8 6 8-6 8 6-8 6-8-6-8 6Z" fill="none" stroke="#d7b472" stroke-width=".9"/><circle cx="8" cy="8" r="1.4" fill="#d7b472"/><circle cx="24" cy="8" r="1.4" fill="#d7b472"/></pattern>
    </defs>'''


def plate(name,w,h,body,with_defs=True):
    resources=''
    if with_defs:
        nodes={node.attrib['id']: ET.tostring(node, encoding='unicode') for node in ET.fromstring(defs())}
        used=set()
        def collect(fragment):
            for ref in re.findall(r'(?:href="#|url\(#)([\w-]+)',fragment):
                if ref not in used and ref in nodes:
                    used.add(ref)
                    collect(nodes[ref])
        collect(body)
        resources='<defs>'+''.join(v for k,v in nodes.items() if k in used)+'</defs>'
    aspect=' preserveAspectRatio="none"' if name.startswith('palace') else ''
    (OUT/(name+".svg")).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"{aspect} fill="none" stroke-linecap="round" stroke-linejoin="round">'+resources+body+'</svg>',encoding="utf-8")


def arch(cx,w,top,bottom,shoulder):
    # Cusped sides and a pointed central crown recall a painted jharokha.
    s=w/2; k=shoulder-top
    half=[(-1,1),(-1,.90,-.97,.82,-.91,.81),(-.94,.71,-.87,.62,-.79,.63),(-.8,.5,-.72,.44,-.63,.47),(-.61,.32,-.52,.27,-.43,.30),(-.37,.19,-.28,.19,-.22,.17),(-.12,.13,-.06,.07,0,0)]
    d=f'M{cx-s} {bottom} V{shoulder}'
    for seg in half[1:]:
        d+=' C'+' '.join(f'{cx+seg[i]*s:.2f} {top+seg[i+1]*k:.2f}' for i in (0,2,4))
    for i in range(len(half)-1,0,-1):
        seg=half[i]; end=half[i-1][-2:]
        d+=' C'+' '.join(f'{cx-u*s:.2f} {top+v*k:.2f}' for u,v in [(seg[2],seg[3]),(seg[0],seg[1]),end])
    return d+f' V{bottom}Z'


def curtain(w,h,mobile):
    cx=w/2; aw=w*(.84 if mobile else .6); top=58 if mobile else 30
    shoulder=top+(126 if mobile else 168); base=h-15
    g=f'<rect width="{w}" height="{h}" fill="url(#wall)"/><rect width="{w}" height="{h}" fill="url(#damask)" opacity=".42"/>'
    # Painted exterior galleries with recessed panels, fluting and flower inlay.
    for mirrored in (False,True):
        side=""
        edge=(w-aw)/2
        for x in [edge*.28,edge*.75]:
            d=arch(x,edge*.37,110 if not mobile else 180,base-72,181 if not mobile else 231)
            side+=path(d,"#79383d","#bc8969",2)+path(arch(x,edge*.31,120 if not mobile else 189,base-77,185 if not mobile else 237),"url(#damask)","#ac735e",1)
        for x in [edge*.02,edge*.53,edge*.95]:
            cw=13 if mobile else 20
            side+=f'<rect x="{x-cw/2}" y="32" width="{cw}" height="{h-49}" fill="url(#column)" stroke="#ba8762"/>'
            for v in (46,63,h-75,h-49): side+=path(f"M{x-cw*.72} {v}h{cw*1.44}l-3 6h{-cw*1.44+6}Z","#ab7561",gold,.9)
        side+=use("pavilion",edge*.51,h*.66,.68 if mobile else 1.27)
        if mirrored:g+=f'<g transform="translate({w} 0) scale(-1 1)">{side}</g>'
        else:g+=side
    for off,dy,color,stroke,lw in [(42,-19,"#421f2a","#aa8058",2),(29,-11,"#aa7360","#e0b97d",2),(18,-6,"#89504c","#66303b",2),(10,-1,"#ddbd86","#ecce9c",2),(0,6,"url(#paper)","#95694c",2)]:
        g+=path(arch(cx,aw+off,top+dy,base,shoulder+dy),color,stroke,lw)
    g+=path(arch(cx,aw-17,top+22,base-9,shoulder+14),"none","#b99458",1.3)
    g+=path(arch(cx,aw-26,top+29,base-15,shoulder+21),"none","#cfb47e",.85,'stroke-dasharray="2 5"')
    g+=path(f"M{cx} {top+22}V{base-15}","none","#cfbfa2",1,'opacity=".42"')
    # Engraved door fittings toward the outside of each ivory panel.
    for x in (cx-aw*.433,cx+aw*.433):
        for d in [-1,1]:
            g+=group(x,h*.565+d*26,.52,flower(8,14,"#c7aa75","#a28a60","#b99358"))
        g+=path(f"M{x} {h*.565-24}q-8 23 0 48","none","#b49a6d",3)
    for flip in [False,True]:
        ornaments=""
        for i in range(4 if mobile else 6):
            x=10+i*(14 if mobile else 32); drop=(15 if mobile else 26)+(i%3)*12
            ornaments+=path(f"M{x} 0v{drop+5}","none",gold,1)
            for j in range(2,drop,8): ornaments+=use("marigold",x,j,.57)
            ornaments+=use("leaf",x,drop+10,.45,169)
        bx=w*(.055 if mobile else .176)
        ornaments+=path(f"M{bx} 0v{h*.22}","none",gold,1.5,'stroke-dasharray="2 3"')+use("bell",bx,h*.22+6,1 if mobile else 1.25)
        ornaments+=use("garden",mobile and -11 or 2,h-19,.72 if mobile else 1.53)
        px=(52 if mobile else cx-aw*.48); py=h-(129 if mobile else 188)
        # Birds face the entrance and their eye feathers flow into the flowers.
        ornaments+=f'<g transform="translate({px} {py}) scale({-.56 if mobile else -1.03} {.56 if mobile else 1.03})"><use href="#bird"/></g>'
        ornaments+=use("garden",mobile and -18 or 5,h-6,.6 if mobile else .91)
        if flip:g+=f'<g transform="translate({w} 0) scale(-1 1)">{ornaments}</g>'
        else:g+=ornaments
    g+=f'<rect y="{h-16}" width="{w}" height="16" fill="#703339"/><rect y="{h-16}" width="{w}" height="16" fill="url(#silk)"/>'
    return g


for name,w,h,m in [("palace",1440,720,False),("palace-narrow",480,740,True)]:
    plate(name,w,h,curtain(w,h,m))

plate("floral-corner",275,180,use("garden",8,169,1.13))
plate("peacock",255,210,use("bird",22,28,1))
plate("chhatri",360,165,use("pavilion",65,97,.63)+use("pavilion",292,100,.65)+use("pavilion",180,61,1.05)+path("M0 161 Q70 139 120 154 Q187 135 236 155 Q298 145 360 161","none",gold,1))
ganesh=path("M48 32 Q29 13 21 35 Q18 47 32 57 Q15 55 12 38 Q4 21 17 16 Q29 9 43 20 M52 32 Q69 11 82 18 Q99 26 86 48 Q82 54 70 57 M32 31 Q38 22 47 28 Q59 23 66 32 Q73 43 62 55 Q50 65 57 73 Q66 82 78 66 Q76 87 59 89 Q39 88 39 71 Q39 60 46 48 M39 40 q-4 -4 -8 -2 M57 40 q4 -5 8 -2 M45 24 Q49 17 54 24 M34 19 L42 9 L48 13 L53 4 L59 12 L65 8 L69 19 M49 33 v8","none","#995e36",2.5)+circle(49,30,1.5,wine)
plate("ganesha",100,94,ganesh,False)


def portrait(bride):
    bg="#e5c8b3" if bride else "#c5c8aa"
    g=f'<rect width="360" height="360" fill="{bg}"/><rect width="360" height="360" fill="url(#damask)" opacity=".5"/>'
    g+=path(arch(180,297,15,360,103),"#f2dfb7","#a57f4c",4)
    g+=circle(182,148,78,"#e6c98d","#cfad70",1)
    if bride:
        g+=path("M96 356 Q102 281 130 241 Q134 206 123 155 Q119 101 156 84 Q204 68 227 103 Q247 145 221 193 Q219 232 252 279 L282 360Z","#a84e55","#743945",2)
        g+=path("M137 140 Q147 104 173 102 Q204 93 218 130 L217 149 L229 166 L219 170 Q222 186 205 193 L195 195 L197 217 L170 233 L147 210 L159 177Z","#cf9b72",ink,1.6)
        g+=path("M131 151 Q120 106 148 88 Q191 64 217 111 Q185 87 175 114 Q165 142 151 151 Q132 207 142 242L115 274Z","#8a3b4b",gold,4)
        g+=path("M111 357 Q121 272 152 221 Q177 238 198 213 Q236 225 256 356Z","#b6565c","#824050",2)
        g+=path("M124 356 Q137 283 215 221 M131 357 Q152 282 221 227","none","#d7b26f",4)
        g+=path("M166 218 Q177 256 203 220 M158 220 Q179 273 209 224","none","#c79c52",3)
        g+=circle(156,157,8,"none",gold,2)+use("bell",157,174,.6)+circle(216,169,6,"none",gold,1.3)
        g+=path("M201 146q6 -5 13 -1 M204 149q4 3 8 -1 M216 180l-8 1","none",ink,1.4)
        for i in range(4):
            for j in range(3):g+=use("blossom",161+i*20,290+j*23+(i%2)*8,.35)
    else:
        g+=path("M80 360 Q90 258 150 223 L154 183 L199 184 L205 220 Q262 229 283 360Z","#e5d1a0","#9d815d",2)
        g+=path("M148 127 Q134 136 143 153 L130 167 L139 170 Q134 189 151 197 L165 199 L163 225 L190 231 L204 207 L203 166 Q224 136 199 114Z","#c99570",ink,1.6)
        g+=path("M143 173 Q151 168 160 174 Q153 175 148 180 L139 178Z","#403634")
        g+=path("M138 143Q132 116 146 96 Q169 68 206 83 Q232 90 232 112 Q232 130 214 142 L204 158 L195 146 L200 125 Q164 122 138 143Z","#a64a50","#82404b",2)
        g+=path("M139 128 Q172 94 220 100 M141 135 Q183 103 225 104 M149 101 Q181 83 218 93 M200 125L214 141 L226 192 L212 179Z","none","#dbaf76",2.2)
        g+=path("M155 103 Q136 85 148 51 Q166 68 159 93 L161 99","none","#a68b55",2)+use("leaf",154,97,1.12,-14)+circle(155,106,6,gold,wine,1.2)
        g+=path("M141 150q6 -3 12 1 M143 153q4 2 8 0","none",ink,1.3)
        g+=path("M156 221 L176 233 L199 211 L213 225 L181 252 L153 235Z","#be9d67",ink)
        g+=path("M210 223 Q200 293 232 360 H252 Q219 282 230 228Z","#984652",gold,2)
        g+=path("M180 252v108","none",gold,2)
        for j in range(4):g+=circle(184,261+j*20,2.4,gold)
        g+=path("M148 233 Q170 294 211 243 M142 238 Q175 312 213 250","none","#c3a367",2)
    g+=use("garden",-6,364,.49)+f'<g transform="translate(366 364) scale(-.49 .49)"><use href="#garden"/></g>'
    return g


plate("bride",360,360,portrait(True))
plate("groom",360,360,portrait(False))
mandap=path("M32 60 Q100 52 144 28 Q175 18 194 4 Q216 19 251 29 Q300 52 358 60 L347 68 H42Z","#986064",gold,2)
for x in [50,78,314,342]:
    mandap+=path(f"M{x} 68v102","none",gold,4)+path(f"M{x-7} 67q18 26 5 51l-3 43h-7q12-52-2-88Z","#bf7774",gold,1)
for x in [52,100,148,196,244,292]:mandap+=path(f"M{x} 66q24 26 48 0","none",gold,2)+use("marigold",x+24,82,.5)
mandap+=use("garden",8,182,.66)+'<g transform="translate(394 182) scale(-.66 .66)"><use href="#garden"/></g>'
plate("mandap",400,185,mandap)
plate("lotus",100,75,use("lotus",50,48,1.04))
monogram='<g fill="none" stroke="#c9a563"><path d="M32 2 41 8 51 9 54 18 61 26 59 36 60 45 51 50 45 58 35 58 26 62 18 56 9 53 8 43 3 35 7 26 7 16 17 12 23 5Z"/><circle cx="32" cy="32" r="23"/></g><g fill="#fff0cf" font-family="Georgia,serif"><text x="13" y="37" font-size="26">N</text><text x="28" y="46" font-size="25" font-style="italic">V</text></g>'
plate("nv",64,64,'<rect width="64" height="64" rx="32" fill="#741c2c"/>'+monogram,False)

kalash=path("M32 48 Q35 53 29 61 Q19 74 33 82 Q48 93 65 81 Q76 72 65 60 Q59 53 64 48Z","#c89558","#885d40",1.8)+path("M29 63q18 9 37 0 M28 70q20 10 40 0","none","#efd69a",2)+use("leaf",46,50,.72,-49)+use("leaf",50,51,.77,45)+path("M40 45q-2-13 9-23 14 11 9 24Z","#966b48",ink)+path("M34 48h28","none",gold,4)
plate("kalash",96,94,kalash)
plate("pendant",48,70,path("M24 0v27","none",gold,1.3,'stroke-dasharray="2 3"')+circle(24,28,2.5,gold)+use("bell",24,47,1.25))
diya=path("M10 48 Q24 75 50 71 Q72 70 86 46 Q60 62 10 48Z","#b97a42","#edce8d",1.5)+path("M9 47 Q45 37 85 46 Q59 57 9 47Z","#e9b972","#aa763e",1.1)+path("M47 47Q35 35 48 13Q48 26 54 32Q58 44 47 47Z","#f8c365")+path("M48 46q-5-6 2-13q4 10-2 13Z","#fff0a7")
plate("diya",96,84,diya)
elephant=path("M22 53Q20 34 37 27Q49 16 65 24Q93 19 101 42Q104 49 105 65L110 68Q121 71 119 56Q131 76 114 82Q102 87 94 78L87 66L84 91H73L72 70L52 70L48 91H36L35 66L29 88H19L24 59Q15 53 12 66", "#8c9b95","#566b65",1.6)+path("M79 35 Q102 29 96 57 Q91 69 83 58 Q74 47 79 35Z","#9aaba3",ink,1.3)+path("M33 26Q54 22 73 28L70 54Q53 63 34 50Z",wine,gold,2)+path("M38 31Q52 26 67 32L65 48Q52 55 39 47Z","none",light,1.2)+group(52,40,.6,flower(8,11,"#d7ad6a","#9a5c4d","#f4dba4"))+circle(101,51,1.5,ink)+path("M101 64q7 7 12 0q-4 12-12 5Z","#eadcb4")+path("M80 28q8-14 19-6l3 18-8-5Z",wine,gold,1.5)+circle(90,19,3,gold)
plate("elephant",144,104,elephant)
rituals={
  "ganesh":ganesh,
  "haldi":path("M16 54 Q21 86 46 83 Q73 85 81 53Z","#c89548",ink,2)+path("M17 53q27-12 64 0q-27 11-64 0Z","#edbc54",gold)+path("M53 51l16-32q4-7 10-2t2 10L63 54Z","#ab7953",ink,1.4),
  "mehendi":path("M38 79L22 52q-5-10 2-11q4-1 12 11L28 23q-1-6 4-7q4-1 6 5l7 22-4-30q0-7 5-7q5 0 5 7l2 28 2-28q1-6 6-5q4 1 3 8l-1 27 6-22q2-6 6-4q5 1 2 9l-6 31q-2 13-11 22v8H39Z","#dbb18e","#986950",1.5)+group(51,57,.9,flower(8,12,"#8c7250","#67573b","#cda271")),
  "sangeet":path("M28 55Q14 57 15 72Q17 90 35 85Q49 81 44 65L75 26L69 20L37 58Z","#b27e4d",ink,2)+path("M25 76L74 16 M30 79L78 18 M67 17l15 9","none","#e0c591",2)+circle(32,71,5,"#71543a"),
  "baraat":group(1,3,.72,elephant),
  "varmala":path("M20 14Q14 81 48 83Q80 84 77 13","none",gold,4)+''.join(use("rose",int(48-28*cos(i*pi/14)),int(16+64*sin(i*pi/14)),.43) for i in range(15)),
  "phere":path("M19 71L49 61L81 71L52 86Z","#a47656",ink,2)+path("M23 64L52 55L78 64L50 75Z","#c28c64",gold,2)+path("M50 63Q27 52 41 33Q41 47 47 43Q40 26 55 11Q52 29 63 39Q75 53 50 63Z","#dc9047","#b76b3c",1.4)+path("M52 59Q43 53 51 40Q50 47 55 49Q60 55 52 59Z","#f7d47d"),
  "reception":kalash
}
for name,art in rituals.items():plate("ritual-"+name,100,94,art)
