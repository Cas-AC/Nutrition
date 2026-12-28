"""Builds foods.js from the NEVO csv. USDA SR28 supplies three nutrients NEVO lacks and helps estimate gaps."""
import csv,json,math,re,statistics,sys
nevo,usda,verbose=sys.argv[1],sys.argv[2],'-v' in sys.argv
R=list(csv.DictReader(open(nevo,encoding='utf-8-sig'),delimiter='|'));K=list(R[0])
U={}
for l in open(usda,encoding='latin-1'):
    r=l.rstrip('\r\n').replace('~','').split('^');U[r[0]]=r
def num(s):
    s=(s or '').strip().replace(',','.')
    return float(s) if s else None
def rd(x):
    if x is None:return None
    x=float(f'{x:.4g}');return int(x) if x==int(x) else x
C=['ENERCC (kcal)','PROT (g)','CHO (g)','FAT (g)','FIBT (g)','SUGAR (g)','FASAT (g)','VITA_RAE (µg)','VITC (mg)','VITE (mg)','VITD (µg)','K1','THIA (mg)','RIBF (mg)','NIAEQ (mg)','B5','VITB6 (mg)','FOL (µg)','VITB12 (µg)','CHOL','CA (mg)','FE (mg)','MG (mg)','P (mg)','K (mg)','ZN (mg)','CU (mg)','MN','SE (µg)','ID (µg)','NA (mg)','N3','FOLAC (µg)','RETOL (µg)']
def vals(r,u):
    o=[]
    for c in C:
        if c=='K1': v=num(r['VITK1 (µg)']); v=num(r['VITK (µg)']) if v is None else v
        elif c=='N3':
            a,b=num(r['F20:5CN3 (g)']),num(r['F22:6CN3 (g)']); v=None if a is None and b is None else ((a or 0)+(b or 0))*1000
        elif c in('B5','CHOL','MN'):
            s=U[u][{'B5':24,'CHOL':30,'MN':18}[c]] if u else ''; v=float(s) if s else None
        else: v=num(r[c])
        o.append(rd(v))
    return o
UI={'ENERCC':3,'PROT':4,'FAT':5,'FIBT':8,'SUGAR':9,'FASAT':44,'A':33,'C':20,'E':40,'D':41,'K1':43,'B1':21,'B2':22,'B5':24,'B6':25,'FOL':29,'B12':31,'CHOL':30,'CA':10,'FE':11,'MG':12,'P':13,'K':14,'ZN':16,'CU':17,'MN':18,'SE':19,'NA':15}
IDX=['ENERCC','PROT','CHO','FAT','FIBT','SUGAR','FASAT','A','C','E','D','K1','B1','B2','B3','B5','B6','FOL','B12','CHOL','CA','FE','MG','P','K','ZN','CU','MN','SE','ID','NA','N3','FOLAC','RETOL']
def uvals(u):
    r=U[u];f=lambda k:float(r[UI[k]]) if r[UI[k]] else None
    v=[f(k) if k in UI else None for k in IDX]
    v[2]=max(0,(float(r[7] or 0))-(v[4] or 0)); n=float(r[23]) if r[23] else None
    v[14]=None if n is None else n+(v[1] or 0)*11/60   # niacin equivalents, tryptophan about 1.1% of protein
    v[32]=float(r[27]) if r[27] else 0; v[33]=float(r[34]) if r[34] else None
    return [rd(x) for x in v]
UV={u:uvals(u) for u in U}
# ---- estimating gaps: the closest foods in the same food group, by nutrients and name ----
FE=[(0,30),(1,1),(2,2),(3,1),(4,.7),(5,1),(20,10),(21,.4),(22,6),(23,20),(24,40),(25,.3),(26,.05),(12,.04),(13,.04),(16,.05),(17,8),(30,40)]
def dist(a,b):
    s=n=0
    for i,e in FE:
        if a[i] is not None and b[i] is not None: s+=abs(math.log((a[i]+e)/(b[i]+e)));n+=1
    return s/n if n>7 else 9
GM={'Potatoes and tubers':'11','Cereal products':'20 08 18','Vegetables':'11','Fruits':'09 12','Eggs':'01','Meat and poultry':'05 07 10 13 17 23','Fish':'15','Legumes':'16','Herbs':'02 06 11','Nuts':'12 16','Bread':'18','Milk':'01 19','Meat substitutes':'16 14 12 01','Cheese':'01','Fats':'04 01','Cold meat':'07 10 13 05','Non-alc':'14 09','Savoury sauces':'06 04 11 16','Savoury bread':'16 12 07 15 06','Alcoholic':'14','Pastry':'18 19','Sugar':'19','Soups':'06','Mixed':'22 21 36 06 11','Savoury snacks':'19 25 18 21','Misc':'06 02 18 19 16'}
def ugroup(g): return next((set(v.split()) for k,v in GM.items() if g.startswith(k)),None)
st4=lambda s:{w[:4] for w in re.findall('[a-z]{3,}',s.lower()) if w not in('raw','boiled','with','without','prepared','ckd','bld','drnd','salt','and')}
UN={u:st4(U[u][1]) for u in U}
def near(v,name,group,i,skip=None):
    gs=ugroup(group);nm=st4(name);c=[]
    for u,w in UV.items():
        if (gs and u[:2] not in gs) or w[i] is None or u==skip: continue
        c.append((dist(v,w)-.35*len(nm&UN[u])/max(1,len(nm)),w[i]))
    c.sort(key=lambda x:x[0]);return rd(statistics.median(x[1] for x in c[:5])) if len(c)>4 else None
def nearN(v,code,group,i):
    c=sorted((dist(v,w),w[i]) for k,w in NV_.items() if k!=code and by[k]['Food group']==group and w[i] is not None)[:5]
    return rd(statistics.median(x[1] for x in c)) if len(c)>4 else None
by={r['NEVO-code']:r for r in R};NV_={c:vals(r,None) for c,r in by.items()};com={}
for l in open('src/common.txt',encoding='utf-8'):
    if l[0]=='#' or not l.strip():continue
    p=l.rstrip('\n').split('|');assert len(p)==10,l
    com[p[0]]=p
    if p[0][0]=='u':continue
    r=by[p[0]]
    if verbose:print(p[1],'<-',r[K[4]],'|',r[K[5]],'| USDA',U[p[9]][1] if p[9] else '-')
PORTION={'Bread':35,'Cheese':20,'Cold meat cuts':15,'Pastry and biscuits':40,'Savoury bread spreads':15,'Savoury sauces':20,'Fats and oils':10,'Nuts and seeds':25,'Soups':250,'Mixed dishes':300,'Sugar, sweets and sweet sauces':20,'Herbs and spices':2,'Alcoholic beverages':125,'Vegetables':150,'Legumes':150,'Savoury snacks':40,'Potatoes and tubers':200,'Milk and milk products':150}
def portion(g,d,n):
    if d:return 200
    if g=='Alcoholic beverages' and 'Beer' in n:return 250
    if g.startswith('Cereal') and re.search('boiled|cooked',n):return 180
    if g.startswith('Cereal') and re.search('cereal|Muesli|Flakes',n):return 50
    return PORTION.get(g,100)
def clean(n):
    n=re.sub(r'\bwo\b','without',n);n=re.sub(r'\bw\b','with',n);n=re.sub(r'\bprep\b','prepared',n);n=re.sub(r'\bsat fa\b','saturated fat',n)
    return re.sub(r'\s+',' ',re.sub(r'\bav\b','',n)).strip(' ,')
out=[]
order=list(com)+[c for c in by if c not in com]
filled=0
for c in order:
    if c[0]=='u':
        p=com[c];v=UV[c[1:]][:];est=[]
        for i in(29,31):
            v[i]=nearN(v,c,'Legumes',i);est.append(i)
        out.append([c,p[1],p[2],U[c[1:]][1].title(),p[3],float(p[4]),p[5],p[6],int(p[7]),0,v,est]);continue
    r=by[c]
    if c not in com and re.search('special nutritional',r['Food group']):continue
    if re.search('^Infant|^Toddler',r[K[5]]):continue
    p=com.get(c);g=r['Food group']
    names=[r[K[4]],r[K[5]]]+[s for s in re.split('/',r['Synoniem']) if s.strip()]
    d=1 if (p and p[8]) or (not p and re.search('beverages',g) and not re.search('concentrate|powder|undiluted',r[K[5]])) or (not p and re.search('^Milk (?!condensed|\\w+ dried)|^Drink|Yoghurt drink',r[K[5]])) else 0
    row=[int(c),p[1] if p else clean(r[K[5]]),p[2] if p else '','/'.join(names),p[3] if p else '',float(p[4]) if p else portion(g,d,r[K[5]]),p[5] if p else '',p[6] if p else g,int(p[7]) if p else 0,d,vals(r,p[9] if p else None)]
    v=row[10];b=v[:];est=[]
    for i in range(32):
        if v[i] is None:
            x=None if i in(29,31) else near(b,r[K[5]],g,i)
            if x is None:x=nearN(b,c,g,i)
            if x is not None:v[i]=x;est.append(i);filled+=1
    row.append(est)
    out.append(row)
open('foods.js','w',encoding='utf-8').write('// Dutch Food Composition Database, NEVO-online version 2025/9.0, RIVM. Licence: CC BY 4.0.\n// Vitamin B5, choline and manganese: USDA National Nutrient Database SR28. Values per 100 g; the last list holds the nutrients that are estimates.\n// [code, name, spoken names, NEVO names, unit grams, portion g, portion label, group, suggest, drink, nutrients, estimated nutrients]\nself.FOODS=[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in out)+'\n];\n')
print(len(out),'foods',len(com),'common;',filled,'gaps estimated;',sum(x is None for o in out for x in o[10][:32]),'still empty')
if '-t' in sys.argv: # how good are the estimates, for foods whose USDA value is known?
    for i in(15,19,27):
        T=[]
        for c,p in com.items():
            if c[0]=='u' or not p[9] or p[8]:continue
            real=UV[p[9]][i];e=near(NV_[c],by[c][K[5]],by[c]['Food group'],i,p[9])
            if real is not None and e is not None:T.append((p[1],real,e))
        t={15:5,19:400,27:3}[i];err=sorted(abs(a-b)/t*100 for _,a,b in T)
        print(IDX[i],'n',len(T),'error per 100 g as %% of daily target: median %.1f, 90th percentile %.1f'%(err[len(err)//2],err[int(len(err)*.9)]),'| worst',sorted(T,key=lambda x:-abs(x[1]-x[2]))[:4])
if verbose:
    for c in('84','181','1887','1019','604','246','689'):
        o=next(x for x in out if str(x[0])==c);print(o[1],dict(zip([x.split(' ')[0] for x in C],o[10])))
