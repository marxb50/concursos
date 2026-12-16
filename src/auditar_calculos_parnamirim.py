"""Confere Matemática e planilhas sem ler a resposta marcada.

As regras seguem os modelos dos enunciados. Itens conceituais têm valores de
referência explícitos. Reavalie a regra ao mudar o texto ou o modelo do item.
"""
import re
from decimal import Decimal
from fractions import Fraction as F
from math import comb, cos, factorial, gcd, isqrt, lcm, log, prod, radians, sin, tan
from statistics import median, mode

def fmt(x):
    if isinstance(x, F) and x.denominator != 1:
        return str(x).replace('-', '−')
    return f'{int(x):,}'.replace(',', '.').replace('-', '−')

def moeda(x):
    return 'R$ ' + f'{x:,.2f}'.translate(str.maketrans(',.','.,'))

def numeros(s):
    return list(map(int, re.findall('[0-9]+', s)))

def resolver(n, q, dados, opcoes=()):
    t = numeros(q)
    d = [int(re.findall('[0-9]+', s)[-1]) for s in dados]
    if n <= 1110:
        a,b,c,total = d
        regioes = [a-c,b-c,c,total-a-b+c]
        return fmt(sum(regioes[i] for i in [[0,1,2],[3],[0],[0,1],[1]][(n-1)%5]))
    if n <= 1120:
        if n%2: return fmt(int(re.search(r'lê-se ([A-F0-9]+)',q)[1],t[0]))
        x,base=t
        r=''
        while x:
            x,b=divmod(x,base)
            r='0123456789ABCDEF'[b]+r
        return r
    if n==1121:return fmt(-t[0]+t[1]+t[2])
    if n==1122:return fmt(F(*t[:2])-F(*t[2:]))
    if n==1123:return fmt(F(-t[0]*t[1],t[2]))
    if n==1124:return fmt(F(t[0],t[1])*t[2]+t[3])
    if n in (1125,1127):
        raizes = [s for s in opcoes if s.startswith('√')]
        resultado, = [s for s in raizes if (isqrt(int(s[1:]))**2 == int(s[1:])) == (n==1127)]
        return resultado
    if n==1126:return fmt(F(int(str(t[1])[0]),9))
    if n==1128:return fmt(F(*t[:2])*(1-F(*t[2:])))
    if n==1129:return fmt(sum(F(a,b) for a,b in zip(t[::2],t[1::2])))
    if n==1130:return fmt(t[-2]%t[-1])
    if n<=1140:
        a,b=t[-2:]
        if 'kits' in q:return fmt(gcd(a,b))
        if 'resto' in q:return fmt(lcm(a,b)+t[0])
        return fmt(lcm(a,b))+' min'
    if n<=1148:
        a,b,c=t
        if 'pessoas' in q:return fmt(F(a*b,c))+' h'
        return fmt(F(b*c,a))+' L'
    if n==1149:
        pesos=[F(*numeros(s)) for s in dados]
        return moeda(Decimal(int(t[0]*pesos[0]/sum(pesos))))
    if n==1150:return fmt(F(t[0],4*t[1])*6*t[2])
    valores=[Decimal(a.replace('.','').replace(',','.')) for a in re.findall(r'[0-9]+(?:\.[0-9]{3})*(?:,[0-9]+)?',q)]
    if n<=1160:
        if n%2:return fmt(prod(valores)/100)
        a,b,c=valores
        return moeda(a*(100+b)*(100-c)/10000)
    if n<=1170:
        a,b,c=valores
        if 'simples' in q:return moeda(a*b*c/100)
        for _ in range(int(c)):a+=a*b/100
        return moeda(a)
    if n==1171:return fmt(valores[0]*1000)+' m'
    if n in (1172,1179):return fmt(valores[0]*100+sum(valores[1:]))+' cm'
    if n in (1173,1174):return fmt(valores[0]*1000+sum(valores[1:]))+' g'
    if n==1175:return fmt(valores[0]*1000)+' mL'
    if n<=1177:return fmt(60*(t[2]-t[0])+t[3]-t[1])+' min'
    if n==1178:return '{} h {} min'.format(*divmod(t[0],60))
    if n==1180:return fmt(t[0]-(-t[1]))+' °C'
    if n<=1190:
        unidade=q.rsplit(' ',1)[-1].rstrip('.')
        return fmt(valores[0]*(100**2 if unidade=='cm²' else 10**3))+' '+unidade
    if n<=1200:
        a,b,c=valores
        return moeda(c-a*b if n%2 else a*b*(1-c/100))
    if n<=1210:
        if n%2:return fmt(t[0]+t[1])
        x,a,b,c=t
        return fmt((a*x-b)*x+c)
    if n<=1220:
        a=t[0] if n%2 else isqrt(t[0])
        return f'x² − {a+a}x + {a*a}' if n%2 else f'(x − {a})(x + {a})'
    if n<=1230:
        a,b,c,*other=t
        v=other[0] if other else 0
        if '−' in q:v=-v
        return fmt(F(v-b,a-c))
    if n<=1240:
        if n<=1237:
            s,p,_=t
            roots=[x for x in range(1,s) if x*(s-x)==p]
        else:roots=[-t[0],t[1],t[2]]
        return '{'+', '.join(map(fmt,roots))+'}'
    if n<=1250:
        p,m,num,total=d
        return fmt(next(i for i in range(num+1) if p*i+m*(num-i)==total))
    if n<=1260:
        if n%2:return fmt(t[0]*t[2]+t[1]*t[3])
        return fmt(numeros(dados[1])[0]+d[2])
    if n<=1266:return fmt(t[0]*t[3]-t[1]*t[2])
    if n<=1269:return fmt(prod(numeros(s)[i+1] for i,s in enumerate(dados)))
    if n==1270:return '0'
    if n<=1275:return fmt(t[0]*t[2]+t[1])+' reais'
    if n<=1280:return f'({t[0]}; −{t[1]})'
    if n==1281:return fmt(t[0]*t[1]**t[2])
    if n==1282:return fmt(t[0]*F(t[1],t[2])**t[3])
    if n==1283:return fmt(round(log(t[1],t[0])))
    if n==1284:return fmt(round(log(t[0],3)))
    if n==1285:return fmt(round(log(F(*t),2)))
    if n==1286:return 'x > '+fmt(t[0])
    if n==1287:return fmt(round(sin(radians(t[0]))))
    if n==1288:return fmt(round(cos(radians(t[0]))))
    if n==1289:return ('' if t[0]==2 else fmt(F(2,t[0])))+'π'
    if n==1290:return ' e '.join(f'{x}°' for x in range(0,t[1],180))
    if n<=1300:
        a,r,k=t
        serie=[a]
        for _ in range(k-1):serie.append(serie[-1]+r if 'PA' in q else serie[-1]*r)
        return fmt(sum(serie) if 'soma' in q else serie[-1])
    if n<=1309:
        return ['Congruência.','Paralelismo.','Retas reversas.','Planos perpendiculares.',
                'Semelhança com fator linear 2.','É paralela ao plano inferior.','Prisma triangular.',
                'É um paralelogramo.','Ela é perpendicular ao plano da base.'][n-1301]
    if n==1310:return fmt(t[0]**2)
    if n<=1320:return fmt(prod(t) if n%2 else F(t[2]*t[1],t[0]))+' cm'
    if n in (1321,1325):return fmt(F(prod(t),2))+' cm²'
    if n==1322:return fmt(sum(t))+' cm'
    if n==1323:return fmt(prod(t))+' m²'
    if n==1324:return fmt(F(sum(t[:2])*t[2],2))+' m²'
    if n==1326:return fmt(prod(t))+' cm²'
    if n==1327:return fmt(F(t[0],2)**2)+'π m²'
    if n==1328:return fmt(2*t[0])+'π cm'
    if n==1329:return fmt(6*t[0]*t[1]//2)+'√'+fmt(t[2])+' cm²'
    if n==1330:return fmt(2*(3*t[0]+t[0]))+' m'
    if n<=1335:return fmt(2+t[1]-t[0])
    if n<=1340:return fmt((t[0]-2)*180)+'°'
    if n<=1360:
        r=t[0]
        k=(n-1)%5
        if n<=1350:
            v=[lambda:prod(t),lambda:r*r*t[1],lambda:F(r*r*t[1],3),lambda:F(r*r*t[1],3),lambda:F(4*r**3,3)][k]()
        else:
            v=[lambda:2*(r*t[1]+r*t[2]+t[1]*t[2]),lambda:2*r*(r+t[1]),lambda:r*(r+2*t[1]),lambda:r*(r+t[2]),lambda:4*r*r][k]()
        s=fmt(v)
        if k in (1,3,4):s=s.replace('/','π/') if '/' in s else s+'π'
        return s+(' cm³' if n<=1350 else ' cm²')
    if n<=1370:
        a,b=t
        return fmt(isqrt(a*b if n%2==0 else a*a+(-1 if a>b else 1)*b*b))+(' cm' if n%2==0 else ' m')
    if n==1371:return fmt(F(t[0]*t[1],t[2]))+' cm'
    if n==1372:return fmt(F(t[0],2))+'°'
    if n==1373:return '90°'
    if n in (1374,1376):return fmt(F(*t))
    if n==1375:return fmt(F(t[1],t[0]))
    if n==1377:return fmt(round(t[0]*sin(radians(t[1]))))+' m'
    if n==1378:return fmt(round(t[0]*tan(radians(t[1]))))+' m'
    if n==1379:
        a,b,c=sorted(t)
        if a*a+b*b!=c*c:raise ValueError('Triângulo sem ângulo reto')
        return f'É retângulo, com hipotenusa {c} cm.'
    if n==1380:return fmt(isqrt(prod(t)))+' cm'
    if n<=1390:
        x,y,u,v=t
        if n<=1384:return f'({(x+u)//2}; {(y+v)//2})'
        if n<=1387:return fmt(isqrt((x-u)**2+(y-v)**2))
        return f'y = {(v-y)//(u-x)}x + {y}'
    if n<=1400:
        x,y,r=t
        return f'({x}; −{y}) e {isqrt(r)}' if n<=1395 else f'({x+isqrt(r)}; −{y})'
    if n<=1410:return fmt(sum(d) if 'quatro dias' in q else max(d)-min(d) if 'amplitude' in q else d[1]-d[3])
    if n<=1420:return fmt(mode(t) if 'moda' in q else median(list(map(F,t))) if 'mediana' in q else F(sum(t),len(t)))
    if n<=1430:
        if n%2:return fmt(F(sum(a*b for a,b in zip(t,t[3:])),sum(t[3:])))
        return fmt(F(t[1]*360,t[0]))+'°'
    if n<=1440:return fmt(prod(t) if n%2 else t[0]*(t[1]-1))
    if n<=1450:return fmt(factorial(sum(t))//(factorial(t[0])*factorial(t[1])) if n%2==0 else factorial(t[0]))
    if n<=1470:
        k,a=t
        if n<=1460:return fmt(prod(range(a-k+1,a+1)) if 'sem repetição' in q else a**k)
        return fmt(comb(a+k-1 if 'repetir' in q else a,k))
    if n<=1480:return fmt(F(sum(t)-t[1] if 'ou verde' in q else t[0],sum(t)))
    if n<=1485:return fmt(F(2**t[0]-1,2**t[0]))
    if n<=1490:return fmt(F(comb(t[0],2),comb(sum(t),2)))
    if n<=1500:return fmt(F(d[0],d[0]+(d[1] if 'pedidos digitais' in q else d[2])))
    if n<=1710:
        for func,op in [('SOMA',sum),('MÉDIA',lambda l:F(sum(l),len(l))),('MÍNIMO',min),('MÁXIMO',max),('CONT.NÚM',len)]:
            if func in q:return fmt(op(d))
    if n<=1720:
        a,b,c=map(int,re.findall(r'= ([0-9]+)',q))
        return fmt((a+b)*c if '=(' in q else a+b*c)
    if n<=1730:
        dest=re.search(r'para ([A-Z])([0-9]+)',q)
        col=chr(ord(dest[1])-2)
        lin=int(dest[2])
        return f'={col}{lin-1}+$B$4' if 'A2+' in q else f'={col}$2+$B{lin-2}'
    if n<=1740:
        filtrado=[x for x in d if x>=t[-1]]
        return fmt(len(filtrado) if 'CONT.SE' in q else sum(filtrado))
    if n<=1745:return 'Baixa' if t[1]<50 else 'Média' if t[1]<80 else 'Alta'
    if n<=1750:
        a,b=map(int,re.findall(r'vale ([0-9]+)',q))
        return fmt(a*b if a>=int(re.search('>=([0-9]+)',q)[1]) else 0)
    raise ValueError(n)
