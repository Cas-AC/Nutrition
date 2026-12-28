{
// ---------- foods and nutrients ----------
const F=self.FOODS.map(f=>({id:f[0],n:f[1],al:f[2]?f[2].split(','):[],nevo:f[3].split('/'),u:f[4],p:f[5],pl:f[6],g:f[7],s:f[8],d:f[9],v:f[10],est:f[11]||[],com:!!f[2]}));
// name, unit, kind (x energy, m macro, i information only, v vitamin, n mineral or omega-3), target, upper limit
const N=[['Calories','kcal','x',2450],['Protein','g','m',195],['Carbs','g','m',215],['Fat','g','m',80],['Fibre','g','m',42],['Sugars','g','i'],['Saturated fat','g','i'],
['Vitamin A','µg','v',800,3000],['Vitamin C','mg','v',75],['Vitamin E','mg','v',13,300],['Vitamin D','µg','v',10,100],['Vitamin K1','µg','v',70],['Thiamin B1','mg','v',1.1],['Riboflavin B2','mg','v',1.6],['Niacin B3','mg','v',17],['Vitamin B5','mg','v',5],['Vitamin B6','mg','v',1.5,12],['Folate B11','µg','v',300,1000],['Vitamin B12','µg','v',2.8],['Choline','mg','v',400],
['Calcium','mg','n',1000,2500],['Iron','mg','n',11,40],['Magnesium','mg','n',350],['Phosphorus','mg','n',550],['Potassium','mg','n',3500],['Zinc','mg','n',9,25],['Copper','mg','n',.9,5],['Manganese','mg','n',3],['Selenium','µg','n',70,255],['Iodine','µg','n',150,600],['Sodium','mg','n',3000],['Omega-3 EPA+DHA','mg','n',500]];
const FOLIC=32,RETINOL=33,SODIUM=30,NV=34;
const limitSrc={7:RETINOL,17:FOLIC}; // these limits apply to one form of the vitamin only
const MC={1:'--prot',2:'--carb',3:'--fat',4:'--fat'},COL={x:'--ink',v:'--vit',n:'--min',i:'--dim'};
const HEX={'--ink':'#f7f6ec','--carb':'#ffcb3d','--prot':'#ff8a5f','--fat':'#b9dc4f','--water':'#62caf3','--vit':'#f79ccb','--min':'#6fe0bd'};
const cv=i=>MC[i]||COL[N[i][2]],col=i=>`var(${cv(i)})`;
const MEALS=['Breakfast','Lunch','Dinner','Snacks'],PMIN=30,PMAX=50,SUPS='Supplements';
const micros=N.map((_,i)=>i).filter(i=>(i===4||N[i][2]==='v'||N[i][2]==='n')&&i!==SODIUM);
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=x=>x>=100?Math.round(x).toLocaleString('en-US'):x>=10?String(Math.round(x)):String(+x.toFixed(1));
const uid=()=>Math.random().toString(36).slice(2,10);
const I=p=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC={home:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',list:'<path d="M4 7h16M4 12h11M4 17h7"/>',plus:'<path d="M12 5v14M5 12h14"/>',idea:'<path d="M12 8c-5-4-9 0-8 5 .8 4.500 4 8 8 6.500 4 1.500 7.200-2 8-6.500 1-5-3-9-8-5zM12 8c0-3 1-4.500 3.500-5"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',set:'<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',l:'<path d="M15 5l-7 7 7 7"/>',r:'<path d="M9 5l7 7-7 7"/>'};

// ---------- dates and saved state ----------
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const ago=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return key(d)};
const date=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
const nice=(k,o={weekday:'long',day:'numeric',month:'long'})=>date(k).toLocaleDateString('en-GB',o);
const NATIVE=!!self.BOOT,KEY='nutrient-proto-4';
const blank=()=>({log:{},t:{},water:3250,no:[],own:[],mem:{},draft:'',lang:'nl-NL',sup:[{id:'creatine',n:'Creatine',dose:5,u:'g'},{id:'d3',n:'Vitamin D3',dose:10,u:'µg',nut:10}]});
let st;
if(NATIVE)st={...blank(),...self.BOOT.state};
else try{st=JSON.parse(localStorage.getItem(KEY))}catch{}
const fresh=!st?.log;st=fresh?blank():{...blank(),...st};
const ownFood=o=>({id:o.id,n:o.n,al:[o.n],nevo:[],u:'',p:o.p,pl:'1 portion',g:'own',s:0,d:o.d,v:o.v,est:o.v.map((_,i)=>i).filter(i=>i>6&&i!==SODIUM),com:true});
st.own.forEach(o=>F.push(ownFood(o)));
const byId=id=>F.findIndex(f=>String(f.id)===String(id));
const tgt=i=>st.t[i]??N[i][3];
const day=k=>st.log[k]||[],waterT=()=>st.water;

// ---------- matching words to foods ----------
const SAME={blikje:'blik',canned:'blik',can:'blik',tin:'blik',cooked:'gekookt',boiled:'gekookt',bereid:'gekookt',prepared:'gekookt',steamed:'gestoomd',baked:'gebakken',fried:'gebakken',grilled:'gegrild',gegrilde:'gegrild',gerookte:'gerookt',smoked:'gerookt',raw:'rauw',rauwe:'rauw',dry:'rauw',dried:'gedroogd',gedroogde:'gedroogd',droog:'rauw',uncooked:'rauw',ongekookt:'rauw',ongekookte:'rauw',onbereid:'rauw',unprepared:'rauw',gekookte:'gekookt',gebakken:'gebakken'};
const STOP=new Set('of the in a an some fresh verse vers organic biologische biologisch bio ah albert heijn jumbo lidl aldi plus gem av m w z wo v g vet fat van de het naturel natural uit from tinned my small large big medium kleine grote'.split(' '));
const COOK=new Set(['gekookt','gestoomd','gebakken','gegrild']),STATE=new Set([...COOK,'rauw','gedroogd']);
const stem=w=>{if(w in SAME)return SAME[w];if(w.length>3&&!/ss$|us$/.test(w))w=w.replace(/ies$/,'y').replace(/s$/,'');
 if(w.length>4&&!/^(chicken|oven|golden|green)$/.test(w))w=w.replace(/en$/,'');
 return w.replace(/([aeou])\1/g,'$1').replace(/([b-df-hj-np-tv-z])\1$/,'$1').replace(/f$/,'v').replace(/oe$/,'o')};
const toks=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f']/g,'').replace(/[^a-z0-9+-]+/g,' ').trim().split(' ').filter(Boolean);
const words=s=>{const a=toks(s.replace(/-(?=\w)/g,' ')).map(w=>w.replace(/-+$/,'')).filter(w=>w&&!/^\d+$/.test(w)),b=a.filter(w=>!STOP.has(w));return(b.length?b:a).map(stem)};
// NEVO writes "Kool bloem-" for bloemkool, so also index the joined word
const forms=f=>[...f.al.map(words),...f.nevo.flatMap(s=>{const t=toks(s),j=t.filter(x=>/-$/.test(x)&&t[0]!==x).map(x=>x.slice(0,-1)+t[0].replace(/-$/,''));return[words(s),...(j.length?[words(j.join(' ')+' '+t.slice(1).filter(x=>!/-$/.test(x)).join(' '))]:[])]})].filter(x=>x.length);
const IX=F.map(forms);
// is this entry weighed raw or cooked?
const RAW=F.map(f=>/rauw|onbereid|gedroogd/.test(f.nevo[0]||'')||String(f.id)[0]==='u'),CKD=F.map(f=>/gekookt|bereid|gestoomd|gebakken|gegrild/.test((f.nevo[0]||'').replace(/onbereid/g,'')));
const score=(W,i)=>{const wt=w=>COOK.has(w)?.4:1,size=a=>a.reduce((x,w)=>x+wt(w),0),T=size(W);let b=0;for(const c of IX[i]){let m=0;for(const w of W)if(c.includes(w))m+=wt(w);if(!m)continue;const v=m/T*3+m/size(c);if(v>b)b=v}if(!b)return 0;const cook=W.some(w=>COOK.has(w));return b+(F[i].com?.5:0)-(cook&&RAW[i]?1:0)-(!cook&&CKD[i]&&!F[i].com?.5:0)};
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
const seenQ=new Map;
const find=t=>{const W=words(t),k=W.join(' ');if(!W.length)return{i:-1};
 if(k in st.mem){const i=byId(st.mem[k]);if(i>=0)return{i}}
 if(seenQ.has(k))return seenQ.get(k);
 let best=-1,b=0;for(let i=0;i<F.length;i++){const s=score(W,i);if(s>b){b=s;best=i}}
 let r={i:-1};
 if(best>=0){const all=new Set(IX[best].flat()),core=W.filter(w=>!STATE.has(w)),hit=core.filter(w=>all.has(w)).length;
  if(hit&&hit/core.length>=.5)r={i:best,unsure:hit<core.length}}
 if(r.i<0)for(const w of W)if(w.length>4)for(let i=0;i<F.length&&r.i<0;i++)if(F[i].com)for(const c of IX[i])if(c.length===1&&lev(c[0],w)<=(w.length>7?2:1)){r={i,unsure:true};break}
 seenQ.set(k,r);return r};
const search=q=>{const W=words(q);if(!W.length)return[];const raw=toks(q);
 return F.map((f,i)=>{let s=score(W,i);const txt=(f.n+' '+f.al.join(' ')+' '+f.nevo.join(' ')).toLowerCase();if(raw.every(w=>txt.includes(w)))s+=2;return[s,i]}).filter(x=>x[0]>1.2).sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1])};

// ---------- reading a sentence ----------
const NUM={thousand:1000,duizend:1000,eighty:80,sixty:60,seventy:70,ninety:90,thirteen:13,fourteen:14,sixteen:16,veertig:40,zestig:60,zeventig:70,tachtig:80,negentig:90,elf:11,dertien:13,veertien:14,vijftien:15,zestien:16,zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50,hundred:100,een:1,twee:2,drie:3,vier:4,vijf:5,zes:6,zeven:7,acht:8,negen:9,tien:10,twaalf:12,twintig:20,dertig:30,vijftig:50,honderd:100};
// Dutch writes numbers as one word: tweehonderdvijftig, vijfentwintig
const num=w=>{if(Object.hasOwn(NUM,w))return NUM[w];let m=w.match(/^(.*?)honderd(?:en)?(.*)$/);if(m){const a=m[1]?num(m[1]):1,b=m[2]?num(m[2]):0;return a==null||b==null?null:a*100+b}
 m=w.match(/^(een|twee|drie|vier|vijf|zes|zeven|acht|negen)en(\w+tig)$/);return m&&NUM[m[2]]?NUM[m[1]]+NUM[m[2]]:null};
// Words that tell the story around the food. BREAK also ends a phrase, SOFT just disappears.
const alt=s=>s.trim().split(/\s+/).join('|').replace(/_/g,' ');
const BREAK=new RegExp(`\\b(?:${alt("did does do it i i'd i've i'm we he she they it's that which who this these was were is are am been had have having has ate eaten eat eating drank drinking drunk drink_(?:a|some) got took made make grabbed bought finished started decided wanted went go going gone came because when while after afterwards before then later so but until during today yesterday morning afternoon evening night noon at to for on onto along followed_by first next finally ik we wij heb hebben had hadden heeft gaan gingen kreeg kregen kijken kijk trek zin_in daar gisteravond gistermiddag gisterochtend overgeslagen opgegeten gegeten gedronken gehad genomen gemaakt gepakt gedaan gekocht begonnen begon eten drinken aten eet dronk drink_ik nam neem maakte pakte ging gegaan ben was waren is zijn er die dat deze dit toen daarna vervolgens later eerst als omdat want terwijl na voor tijdens bij naar thuis dus om op vandaag gisteren vanmiddag vannacht ochtend middag avond maar tot")})(?![\\w'])`,'g');
const SOFT=new RegExp(`\\b(?:${alt("al wel nou net zeg hele heel erg druk zowel both whole(?!_(?:grain|wheat|milk|wholegrain)) some about around roughly approximately maybe probably think guess just also too really very nice delicious tasty lovely yummy good great quick simple another again only well actually basically my his her our your me us uh uhm um hmm eh ehm leftover homemade huge little bit side total not extra_large couple the wat ongeveer zo'n circa ca misschien denk geloof gewoon ook nog even lekkere? heerlijke? goede? beetje mijn onze zelfgemaakte? snelle? simpele? flinke? natuurlijk eigenlijk toch erbij ernaast erop erin eroverheen daarbij daarnaast verder niet extra_grote? of_zo ofzo het")})(?![\\w'])`,'g');
const MEAL=[['Snacks',"(?:between|tussen) (?:the |de |het )?(?:breakfast|lunch|ontbijt) (?:and|en) (?:the |de |het )?(?:lunch|dinner|avondeten|diner)|(?:(?:as|for|als?|voor) )?(?:an? |1 |the |my |mijn )?(?:snacks?|tussendoortjes?)(?! ?(?:bar|reep|pack|tomat|tomaat|paprika|komkommer|wortel))|tussendoor"],['Breakfast',"(?:for|voor|als|bij|at|with|as) (?:my |mijn |het |the |an? |1 )?(?:breakfast|brunch|ontbijt)|breakfast(?! cereal| drink)|ontbijt|(?:this|in the|early) morning|vanochtend|vanmorgen|in de ochtend|'?s ?(?:ochtends|morgens)"],['Lunch',"(?:for|voor|als|bij|tijdens|at|during|as) (?:my |mijn |het |de |the )?(?:lunch(?:time)?|middageten)|lunch(?! meat)|middageten"],['Dinner',"(?:for|voor|als|bij|tijdens|at|during|as) (?:my |mijn |het |de |the )?(?:dinner|supper|avondeten|diner)|dinner|supper|avondeten|diner|vanavond|tonight|this evening|'?s ?avonds"]].map(([m,x])=>[m[0],new RegExp(`(?<![\\w'])(?:${x})(?![\\w'])`,'g')]);
const MEALOF={B:'Breakfast',L:'Lunch',D:'Dinner',S:'Snacks'};
const story=t=>{
 t=t.replace(/\ban? (?=[a-z])/g,'1 ').replace(/\b(?:as well as|along with|together with|in addition to|on top of that|on the side|samen met|evenals|and also|en ook|or so|kind of|sort of|a lot of|lots of|a little bit of|a bit of|an? (?:big|large|small) amount of|klein beetje|heel veel|een hoop)\b/g,m=>/as well|along|together|samen|evenals|also|ook/.test(m)?' , ':' ')
 .replace(/\b(?:1 )?(scrambled eggs?|omelett?e?|roerei(?:eren)?|gebakken ei(?:eren)?|fried eggs?) (?:from|of|van|met|with|made with|made from) (\d+) (?:eggs?|ei|eieren)\b/g,'$2 $1')
 // times and distances
 .replace(/\b(?:(?:at|om|rond|around|about|tegen|by|half|past|quarter|kwart|over|to) )*\d+(?:[:.]\d\d)? ?(?:uur|uurtjes?|uren|o'?clock|am|pm|a\.m\.|p\.m\.|hours?|minutes?|mins?|minuten|minuut|km|kilometers?|kilometres?|miles?|dagen|days?|people|personen)\b(?: (?:later|ago|geleden|daarna))?/g,' , ')
 .replace(/\b(?:at|om|rond|around|by|tegen) \d{1,2}:\d\d\b/g,' , ').replace(/\b(?:om|rond|tegen) (?:half |kwart (?:voor|over) |0\.5 )\d+\b(?! ?(?:g|gr|gram|ml))/g,' , ')
 .replace(/\b(?:at|om|rond|around) \d{1,2} (?=(?:i|ik|we|had|heb|at)\b)/g,' , ')
 // sugar-free drinks, then things that were not eaten
 .replace(/\b(cola|coke|fris\w*|soda|sinas|ice ?tea|limonade|lemonade) (?:zonder|without|no|with no) (?:suiker|sugar)\b/g,'$1 light')
 .replace(/\b(?:zonder|without) (melk|suiker|milk|sugar|room|cream|boter|butter|zout|salt|kaas|cheese|saus|sauce) (?:and|or|en|of) (melk|suiker|milk|sugar|room|cream|boter|butter|zout|salt|kaas|cheese|saus|sauce)\b/g,' , ¬ $1 $2')
 .replace(/\b(?:nothing else|niks anders|niets anders|no idea|geen idee|not sure|weet (?:ik )?niet(?: precies| zeker)?|don't know|zonder problemen)\b/g,' , ')
 .replace(/\b(?:didn't|did not|haven't|have not|don't|do not|never|wasn't|couldn't)(?: (?:eat|have|had|drink|eaten|take|finish|any|really|get|want|like|feel))*\b/g,' , ¬ ')
 .replace(/\b(?:(?:heb|had) (?:ik|we) )?(?:niet|nooit) (?:gegeten|gehad|genomen|gedronken|opgegeten|gepakt)\b/g,' , ~ , ')
 .replace(/\b(?:without|zonder|geen|no|with no|skipped|skip|instead of|in plaats van|niks|nothing)\b/g,' , ¬ ')
 .replace(/(?<![\w'])(?:after|na) (?:my |mijn |het |de |the )?(?:breakfast|lunch|dinner|ontbijt|avondeten|diner)\b/g,' , ');
 t=t.replace(/(?<!\w)(?:¬|skipped|skip|geen|no) +(?:the |my |mijn |het |1 )?(?:breakfast|lunch|dinner|ontbijt|avondeten|diner)\b|\b(?:breakfast|lunch|dinner|ontbijt|avondeten|diner)(?: (?:heb|had) (?:ik|we))? overgeslagen\b/g,' , ');
 for(const[k,re]of MEAL)t=t.replace(re,` , #${k.toLowerCase()} , `);
 return t.replace(/\b(?:of (?:them|those|that|it)|daarvan|ervan|them|those)\b/g,' stuks ').replace(new RegExp(`\\b${SPORT}\\b`,'g'),' , ').replace(/:/g,' , ').replace(BREAK,' , ').replace(SOFT,' ').replace(/[?!"“”()]/g,' , ')};
// exact food names inside a longer phrase, so "rijst kip broccoli" becomes three foods
let TILE=null;const tileMap=()=>{if(TILE)return TILE;TILE=new Map;F.forEach((f,i)=>{if(f.com&&IX[i].length)for(const x of f.al){const k=words(x).join(' ');if(k&&!TILE.has(k))TILE.set(k,i)}});for(const k in st.mem){const i=byId(st.mem[k]);if(i>=0)TILE.set(k,i)}return TILE};
const tiles=s=>{const M=tileMap(),w=s.split(/\s+/).filter(Boolean),out=[],left=[];for(let a=0;a<w.length;){let hit=0;for(let n=Math.min(5,w.length-a);n&&!hit;n--){const x=w.slice(a,a+n);if(STOP.has(x[0])||STOP.has(x[n-1])&&n>1)continue;const k=words(x.join(' ')).join(' ');if(M.has(k)){out.push({i:M.get(k),t:x.join(' '),a,b:a+n});hit=n}}
  if(!hit&&!STOP.has(w[a]))left.push([w[a],a]);a+=hit||1}
 for(const o of out)for(const j of[o.a-1,o.b]){const l=left.findIndex(x=>x[1]===j&&(STATE.has(stem(x[0]))));if(l>=0){const f=find(j<o.a?left[l][0]+' '+o.t:o.t+' '+left[l][0]);if(f.i>=0&&!f.unsure){o.i=f.i;left.splice(l,1)}}}
 return{out,left:left.map(x=>x[0])}};
const U={};for(const[k,l]of Object.entries({g:'g gr gram grams',kg:'kg kilo kilos',ml:'ml milliliter milliliters millilitre millilitres',cl:'cl centiliter',dl:'dl deciliter',l:'l liter liters litre litres',ons:'ons',pond:'pond',tbsp:'tbsp tablespoon tablespoons eetlepel eetlepels el lepel lepels',tsp:'tsp teaspoon teaspoons theelepel theelepels tl',cup:'cup cups kop kopje koppen kopjes',glass:'glass glasses glas glazen glaasje',slice:'slice slices snee sneetje sneetjes sneeen plak plakken plakje plakjes',piece:'piece pieces fillet fillets filet clove cloves stuk stuks stukje stukjes teen teentje teentjes',handful:'handful handfuls handje handvol handjes',bowl:'bowl bowls plate plates portion portions serving servings tin tins can cans tub kom kommetje blik blikje portie porties bord borden bakje bak schaaltje'}))for(const w of l.split(' '))U[w]=k;
const unitG=(f,u)=>{if(st.por?.[f.id]&&/bowl|piece|slice/.test(u))return st.por[f.id];const m={};for(const p of f.u.split(','))if(p)m[p[0]]=+p.slice(1);const t=m.t||(m.c?m.c/16:15),c=m.c||t*16;
 return{g:1,kg:1000,ml:f.d||!m.c?1:c/240,cl:f.d?10:c/24,dl:f.d?100:c/2.4,l:1000,ons:100,pond:500,tbsp:t,tsp:t/3,cup:c,glass:f.g==='Alcoholic beverages'?f.p:200,slice:m.s||m.e||(f.g==='Cheese'?20:f.g==='Bread'?35:f.g==='Cold meat cuts'?15:f.p),piece:m.e||m.s||f.p,handful:f.g==='nut'?25:30,bowl:f.p,small:(m.e||f.p)*.75,large:(m.e||f.p)*1.25}[u]};
const SPORT='(?:getraind|gesport|train\\w*|gym|work ?outs?|worked out|sport\\w*|fitness\\w*|exercis\\w*|run|ran|running|hardlopen|hardgelopen|cycling|cycled|fietsen|gefietst|krachttraining|lifting)';
const HR='(hours?|hrs?|h|uur|uren|minutes?|mins?|minuten|minuut)';
const parse=text=>{
 const ZW='\\b(?:een )?hal(?:f|ve)\\b(?! fat| vet)(?: of)?(?: (?:an?|the|een)\\b)? ?';
 let t=' '+text.toLowerCase().replace(/[’‘`]/g,"'").normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ëe/g,'ee').replace(/(\d),(\d)/g,'$1.$2').replace(/½/g,' 0.5').replace(/¼/g,' 0.25').replace(/¾/g,' 0.75').replace(/(\d+)\s*\/\s*(\d+)/g,(m,a,b)=>+b?+(a/b).toFixed(3):a)+' ';
 t=t.replace(/\b(?:om|rond|tegen|at|around|about) (?:half past|quarter past|quarter to|kwart voor|kwart over|half) (?:een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})\b/g,' , ');
 t=t.replace(/\b(?:an?|one|een) (hour|uur) (?:and a half|en een half)\b/g,'1.5 $1').replace(/\b(\w+) (?:and a half|en een half|en een halve)\b/g,(m,a)=>{const n=a==='a'||a==='an'?1:/^\d+$/.test(a)?+a:num(a);return n==null?m:String(n+.5)}).replace(/\banderhal(f|ve)\b/g,'1.5').replace(new RegExp(ZW,'g'),'0.5 ').replace(/\ba (quarter|third)( of)?( an?)?\b/g,(m,q)=>q==='third'?'0.33':'0.25').replace(/\b(a couple( of)?|een paar)\b/g,'2').replace(/\ba few\b/g,'3').replace(/\ban? (?=hour|minute)/g,'1 ');
 t=t.replace(/[a-z]+/g,w=>num(w)??w).replace(/\b(\d0)-(\d)\b/g,(m,a,b)=>+a+ +b).replace(/\b(\d+) (100|1000)\b/g,(m,a,b)=>a*b).replace(/\b(\d+00) (?:and |en )?(\d{1,2})(?= ?(?:g|gr|gram|grams|ml|milliliter)\b)/g,(m,a,b)=>+a+ +b).replace(/\b(\d+) (0\.\d+)\b/g,(m,a,b)=>+a+ +b).replace(/(\d)([a-z])/g,'$1 $2');
 const out=[],sport=()=>' , ';
 t=t.replace(/(?:(\d*\.?\d+) ?(mg|g|gr|gram|grams|µg|ug|mcg|micrograms?|microgrammen|ie|iu|units?|eenheden)?\b ?(?:of |scoops? |schep(?:jes?)? |pil(?:len|letjes?)? |tablet(?:ten|s)? |capsules? |druppels? )*)?\b(creatine?|creatin|(?:vitamine?|vit) ?d ?3?|d ?3)\b(?: ?(?:supplement|pil|tablet|capsule|druppels|poeder|powder|monohydrate|monohydraat))*(?: ?(?:van )?(\d*\.?\d+) ?(mg|g|gram|µg|ug|mcg|micrograms?|ie|iu)\b(?! ?(?!(?:en|and|with|met|plus)\b)[a-z]))?/g,(m,q,un,w,q2,un2)=>{if(q2&&!(q&&un)){q=q2;un=un2}const s=st.sup.find(x=>x.id===(/^creat/.test(w)?'creatine':'d3'));if(!s)return m;let dose=s.dose;if(q&&un){const v=+q;if(s.u==='g')dose=/^m/.test(un)&&un!=='mcg'?v/1000:v;else dose=/^(ie|iu|unit|een)/.test(un)?v/40:un==='mg'?v*1000:/^g/.test(un)?s.dose:v}out.push({sup:s.id,dose});return' , '});
 t=t.replace(new RegExp(`(?:i |had |did |ik |heb )*(\\d*\\.?\\d+) ?${HR}\\b(?: of| at the| long| in the| in de)? ${SPORT}\\b`,'g'),sport).replace(new RegExp(`(?:i |ik |heb )*${SPORT}\\b(?: for| voor| at the gym for)? (\\d*\\.?\\d+) ?${HR}\\b(?: getraind| gesport)?`,'g'),sport);
 const plain=t.replace(/\s+/g,' ');t=story(t);const told=t.replace(/\s+/g,' ')!==plain,left=[],rowsOut=[];
 t=t.replace(/([a-z]) +(?=\d)/g,'$1, ').replace(/\b(and|with|plus|then|also|en|met)\b|[+&;\n]|\.(?!\d)/g,',');
 let cur=null,pend=null,free=[],tok=false;const S=t.split(',').map(s=>s.trim()).filter(Boolean);
 const push=(r,q)=>{if(cur)r.m=cur;else free.push(r);tok=false;if(told&&q&&!pend){const x=rowsOut.find(x=>x.i>=0&&x.i===r.i&&!x.given&&x.m===r.m);if(x){x.q=r.q;x.u=r.u;x.given=true;free=free.filter(y=>y!==r);return}}if(pend&&!q){r.q=pend.q;r.u=pend.u;pend=null}rowsOut.push(r)};
 S.forEach((raw,at)=>{
  if(raw[0]==='#'){const m=MEALOF[raw[1].toUpperCase()],more=S.slice(at+1).find(x=>/[a-z]/.test(x)),L=rowsOut.at(-1);
   if(free.length){for(const r of free)r.m=m;free=[];cur=null;S.last=m}else if(!more&&L&&!tok)L.m=m;else cur=m;tok=true;return}
  if(raw==='~'){const x=rowsOut.pop();if(x){left.push(x.raw);free=free.filter(r=>r!==x)}return}
  if(raw[0]==='¬'){const s=raw.slice(1).trim();if(s)left.push('no '+s.replace(/^\d+ /,''));return}
  let s=raw,q=null,u=null;
  s=s.replace(/^(\d*\.?\d+)\s*/,(m,a)=>{q=+a;return''}).replace(/^an? /,()=>{q??=1;return''}).trim();
  s=s.replace(/^(small|large|big|medium|kleine?|grote?|groot)(\s+|$)/,(m,a)=>{u=/^(small|klein)/.test(a)?'small':a==='medium'?null:'large';return''});
  const w=s.split(/\s+/),w0=w[0];let tin=false;if(U[w0]){u=U[w0];tin=/^(tin|can|blik)/.test(w0);w.shift();s=w.join(' ').replace(/^(of|van|met) /,'')}
  s=s.replace(/^(?:(?:of|van|de|the|an?) )+/,'').trim();
  const bare=!s||s.split(' ').every(x=>U[x]||STOP.has(x));
  if(bare){if(q==null||!u)return;const L=rowsOut.at(-1);if(L&&!L.given){L.q=q;L.u=u==='piece'&&!/e/.test(F[L.i]?.u||'')?'bowl':u;L.given=true}else pend={q,u};return}
  if(!/[a-z]/.test(s))return;
  const strong=q!=null&&(q!==1||!!u),W=words(s);let f=find(s);
  if(tin){const x=find(s+' blik');if(x.i>=0&&!x.unsure&&IX[x.i].flat().includes('blik'))f=x}
  const mk=(i,name,unsure,first)=>{const hq=first&&q!=null;const L=rowsOut.at(-1),dash=!hq&&i>=0&&L&&/^(Coffee|Tea|Espresso)/i.test(F[L.i]?.n||'')?(/milk/i.test(F[i].n)?30:/^sugar/i.test(F[i].n)?5:0):0;if(!hq&&i>=0&&String(F[i].id)==='1634'&&/bread|cracker|crispbread|rusk/i.test(F[L?.i]?.n||'')){const d=F.findIndex(f=>/^Kipfilet.*vleeswaar/.test(f.nevo[0]||''));if(d>=0)return push({raw:name,i:d,unsure,q:30,u:'g',given:false},false)}if(dash)return push({raw:name,i,unsure,q:dash,u:F[i].d?'ml':'g',given:false},false);push({raw:name,i,unsure,q:hq?q:1,u:(first&&u)||(i>=0&&hq&&/e/.test(F[i].u)?'piece':'bowl'),given:hq},hq)};
  const whole=f.i>=0&&IX[f.i].some(c=>c.every(x=>W.includes(x))),sure=f.i>=0&&!f.unsure&&(strong||!told||whole||W.length>1);
  const T=W.length>1||!sure?tiles(s):{out:[],left:[]};
  if(sure&&!(T.out.length>2&&!T.left.length))return mk(f.i,s,false,true);
  if(T.out.length){const one=T.out.length===1;T.out.forEach((o,n)=>mk(o.i,one?s:o.t,one&&T.left.length>0,n===0));if(!one)left.push(...T.left.filter(x=>!STATE.has(stem(x))));return}
  if(f.i>=0&&(strong||!told))return mk(f.i,s,true,true);
  if(strong||!told)return mk(-1,s,true,true);
  left.push(s)});
 if(free.length&&S.last)for(const r of free)r.m=S.last;
 const all=rowsOut.concat(out);all.left=[...new Set(left)];all.past=/\b(gister\w*|yesterday|last night|eergisteren)\b/.test(plain);return all};
const grams=r=>r.i<0||r.sup?0:r.g??r.q*unitG(F[r.i],r.u);
const label=r=>{if(r.g!=null||/^(k?g|[mcd]?l)$/.test(r.u))return'';const q=+(+r.q).toFixed(2),f=F[r.i];if(r.u==='bowl'){const pl=f.pl||(f.d?'1 glass':'1 portion');return q===1?pl:q+' × '+pl}if(r.u==='piece')return q+(q===1?' piece':' pieces');if(r.u==='small'||r.u==='large')return q+' '+r.u;return q+' '+r.u+(q>1&&/slice|cup|handful/.test(r.u)?'s':q>1&&r.u==='glass'?'es':'')};
const r4=x=>x==null?null:+x.toPrecision(4);
const entry=(r,meal)=>{const f=F[r.i],g=grams(r);return{id:uid(),f:f.id,name:f.n,g:Math.round(g*10)/10,label:label(r),meal,drink:f.d,n:f.v.map(v=>v==null?null:r4(v*g/100))}};

const supEntry=(s,dose=s.dose)=>{const n=Array(NV).fill(0);if(s.nut!=null)n[s.nut]=dose;return{id:uid(),f:'sup-'+s.id,name:s.n,g:0,label:fmt(dose)+' '+s.u,meal:SUPS,drink:0,n}};
const amount=e=>e.meal===SUPS?e.label:fmt(e.g)+(e.drink?' ml':' g');

// ---------- sums ----------
const sum=L=>{const n=Array(NV).fill(0),kc=L.reduce((a,e)=>a+(e.n[0]||0),0)||1;n.miss=Array(NV).fill(0);n.water=0;for(const e of L){if(e.drink)n.water+=e.g;for(let i=0;i<NV;i++)if(e.n[i]==null)n.miss[i]+=(e.n[0]||0)/kc;else n[i]+=e.n[i]}return n};
const weekDays=()=>[1,2,3,4,5,6,7].map(ago).filter(k=>day(k).length);
const week=()=>{const s=weekDays().map(k=>sum(day(k))),d=s.length||1,n=Array(NV).fill(0).map((_,i)=>s.reduce((a,x)=>a+x[i],0)/d);n.miss=n.map((_,i)=>s.reduce((a,x)=>a+x.miss[i],0)/d);n.days=s.length;return n};
// a nutrient counts as a gap only when most of what was eaten has data for it
const gaps=n=>micros.map(i=>[i,n[i]/tgt(i)]).filter(x=>x[1]<1&&n.miss[x[0]]<.35).sort((a,b)=>a[1]-b[1]);
const met=n=>micros.filter(i=>n[i]>=tgt(i)).length;
const over=n=>N.map((x,i)=>[i,x[4],n[limitSrc[i]??i]]).filter(x=>x[1]&&x[2]>x[1]);

// ---------- sample diary (prototype only) ----------
const sample=()=>{const B=['2 eggs, 1 tablespoon of olive oil, 2 slices of whole grain bread, 1 mandarijn','80 g havermout, 300 ml halfvolle melk, 1 banaan, 100 g blauwe bessen, 1 eetlepel chiazaad','250 g kwark, 150 g aardbeien, 1 handje amandelen','3 eggs, 2 sneetjes roggebrood, half an avocado'],
 L=['2 wraps, 150 g kipfilet, half an avocado, 1 paprika, 50 g veldsla','1 blikje tonijn in water, 4 rijstwafels, 100 g komkommer, 170 g tomaat','4 slices of whole grain bread, 100 g beenham, 40 g kaas, 1 appel','75 g linzen, 150 g rode biet, 60 g feta, 50 g veldsla, 1 el olijfolie'],
 D=['200 g kipfilet, 80 g rijst, 200 g broccoli, 1 el olijfolie','250 g ribeye, 300 g aardappelen, 200 g bloemkool','150 g makreel, 75 g couscous, 1 courgette, 1 paprika','200 g rundergehakt, 250 g gnocchi, 170 g tomaat, 15 g parmezaan','180 g steak, 250 g zoete aardappel, 150 g wortel, 1 el olijfolie','200 g kipfilet, 75 g boekweit, 1 blik kikkererwten, 1 paprika'],
 S=['250 g kwark, 2 medjool dadels, 2 koffie','1 grapefruit, 25 g amandelen, 250 g kwark, 1 koffie','2 pruimen, 250 g watermeloen, 200 g skyr, 2 koffie'];
 const put=(k,t,m)=>{(st.log[k]??=[]).push(...parse(t).filter(r=>r.sup||r.i>=0).map(r=>r.sup?supEntry(st.sup.find(s=>s.id===r.sup),r.dose):entry(r,m)))};
 for(let n=34;n>0;n--){if(n===12||n===20)continue;const k=ago(n);put(k,B[n%4],'Breakfast');put(k,L[(n+(n>>2))%4],'Lunch');put(k,D[n%6],'Dinner');put(k,S[n%3],'Snacks');put(k,(10+n%4)*250+' ml water, creatine, vitamine D3','Snacks')}
 const k=ago(0);put(k,B[0],'Breakfast');put(k,L[0],'Lunch');put(k,'1250 ml water, creatine','Snacks');st.demo=true};

// ---------- saving ----------
const sentLogs={};
const months=()=>{const m={};for(const k in st.log)(m[k.slice(0,7)]??={})[k]=st.log[k];return m};
const save=()=>{
 if(!NATIVE){try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}return}
 const{log,...set}=st,logs={},m=months();for(const k of new Set([...Object.keys(m),...Object.keys(sentLogs)])){const s=JSON.stringify(m[k]||{});if(sentLogs[k]!==s){logs[k]=m[k]||{};sentLogs[k]=s}}
 self.OUT.push({type:'save',set,logs,widget:widgetData()})};
const widgetData=()=>{const k=ago(0),n=sum(day(k));return{date:k,has:day(k).length>0,kcal:[n[0],tgt(0)],rings:[['Carbs g',n[2],tgt(2),HEX['--carb']],['Protein g',n[1],tgt(1),HEX['--prot']],['Fat g',n[3],tgt(3),HEX['--fat']],['Water ml',n.water,waterT(),HEX['--water']]],waterBase:st.water,gaps:gaps(n).slice(0,3).map(([i,p])=>[N[i][0].replace(/ B\d+$| EPA.*/,''),p,HEX[cv(i)]]),lang:st.lang}};
if(NATIVE)for(const[k,v]of Object.entries(months()))sentLogs[k]=JSON.stringify(v);
else if(fresh){sample();save()}
if(!fresh){const M=new Map(F.map(f=>[String(f.id),f]));for(const k in st.log)for(const e of st.log[k]){const f=M.get(String(e.f));if(f)e.n.forEach((v,i)=>{if(v==null&&f.v[i]!=null)e.n[i]=r4(f.v[i]*e.g/100)})}}

let tab='today',span='day',open=-1,cur=ago(NATIVE?0:14),calM=0,q='',ideaSpan='week',rows=[],meal='',toastT,undo,typed=true;

// ---------- drawing ----------
const ring=(p,c,w,inner,cls='')=>{const r=50-w/2,L=2*Math.PI*r,v=Math.max(0,Math.min(1,p));return`<div class="ring ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" stroke="${c}" stroke-opacity=".22" stroke-width="${w}"/>${v>0?`<circle cx="50" cy="50" r="${r}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-v)}"/>`:''}</svg><div>${inner}</div></div>`};
const bar=(p,c,cls='')=>`<div class="${cls}"><div class="bar" style="--c:${c}"><i style="width:${Math.max(0,Math.min(100,p*100))}%"></i></div></div>`;
const quad=(n,w)=>[[2,'Carbs'],[1,'Protein'],[3,'Fat'],['w','Water']].map(([i,l])=>{const W=i==='w',h=W?n.water:n[i],t=W?waterT():tgt(i),d=t-h,c=W?'var(--water)':col(i),u=W?'ml':'g';
 return`<div>${ring(h/t,c,w,`<b>${fmt(Math.abs(d))}</b>`)}${w>11?`<small>${l} ${u}</small>`:`<p>${l}</p><small>${u} ${d<0?'over':'left'}</small>`}</div>`}).join('');
const widget=()=>{const n=sum(day(ago(0))),d=tgt(0)-n[0];return`<div class="widget"><div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:800"><span>${fmt(Math.abs(d))} kcal ${d<0?'over':'left'}</span><span style="width:18px;height:18px;display:grid">${I(IC.mic).replace('class="i"','class="i" style="width:18px;height:18px"')}</span></div><div class="four">${quad(n,12)}</div><div class="gs">${gaps(n).slice(0,3).map(([i,p])=>`<div><span>${N[i][0].replace(/ B\d+$| EPA.*/,'')}<em style="font-style:normal">${Math.round(p*100)}%</em></span>${bar(p,col(i))}</div>`).join('')}</div></div>`};
// a picture for every food: first by name, then by food group
const PIC=[['💧',/^water\b|mineral water/],['☕',/coffee|espresso|cappuc|latte/],['🍵',/\btea\b/],['🍺',/beer/],['🍷',/wine/],['🧃',/juice/],['🍫',/chocolate (?!milk)|chocolate$/],['🥤',/\bcola\b|soft drink|lemonade|iced? tea/],['🥛',/milk$|milk\b(?!.*(choc|cheese|yogh?urt|quark))|soy drink|oat drink|almond drink|buttermilk/],
['🥣',/oats|porridge|muesli|cereal|yogh?urt|quark|skyr|custard|soup/],['🍳',/fried egg|omelette/],['🥚',/^egg/],['🫒',/olive/],['🧈',/(?<!peanut )butter(?!milk|nut)|margarine/],['🥜',/peanut|almond|walnut|cashew|hazelnut|nuts?\b/],['🌻',/seeds|linseed/],
['🥐',/croissant/],['🌯',/wrap|tortilla/],['🥪',/sandwich/],['🍕',/pizza/],['🍟',/fries|crisps|chips/],['🍘',/rice cake/],['🥞',/pancake/],['🍝',/pasta|spaghetti|macaroni|gnocchi|noodle/],['🍚',/rice|couscous|bulgur|quinoa|buckwheat|barley/],['🍞',/bread|toast|rusk|cracker|roll\b/],
['🍠',/sweet potato/],['🥔',/potato/],['🥦',/broccoli|cauliflower|sprouts/],['🥒',/cucumber|zucchini|courgette|gherkin/],['🫜',/beetroot|radish/],['🥕',/carrot/],['🌶️',/sambal|chilli/],['🫑',/pepper(?!mint)/],['🍅',/tomato|ketchup/],['🍆',/aubergine/],['🌽',/corn/],['🍄',/mushroom/],['🧅',/onion|leek/],['🧄',/garlic/],['🎃',/pumpkin/],['🫛',/(?<!chick)peas\b|green bean/],['🥬',/lettuce|rocket|spinach|kale|cabbage|sauerkraut|endive|asparagus/],
['🥑',/avocado/],['🍌',/banana/],['🥧',/pie\b/],['🍍',/pineapple/],['🍎',/apple/],['🍊',/orange|mandarin|grapefruit/],['🍑',/peach|nectarine|apricot|plum|prune/],['🍉',/watermelon/],['🍈',/melon/],['🍓',/strawberr/],['🫐',/blueberr/],['🍇',/raspberr|grapes|raisin|blackberr/],['🥝',/kiwi/],['🥭',/mango/],['🍐',/pear/],['🌴',/dates/],['🍒',/cherr|pomegranate/],['🍋',/lemon|lime/],
['🧆',/hummus|falafel/],['🫘',/bean|lentil|chickpea|tofu|tempeh/],['🍗',/chicken|turkey|duck/],['🥓',/bacon/],['🍖',/ham\b|pork|sausage/],['🥩',/beef|steak|ribeye|mince|veal|lamb(?!')/],['🍣',/smoked salmon/],['🦐',/prawn|shrimp/],['🦪',/mussel|oyster/],['🐟',/mackerel|tuna|salmon|sardine|herring|cod\b|fish/],['🧀',/cheese|gouda|feta|parmesan|mozzarella/],
['🍯',/honey|syrup/],['🍓',/jam/],['🧇',/waffle|stroopwafel/],['🍫',/chocolate/],['🍪',/biscuit|cookie/],['🍨',/ice cream/],['🍰',/cake|pastry/],['🧂',/salt|sugar|mayonnaise|sauce/]],
 GRP=[['🥬',/veg/i],['🍎',/fruit/i],['🥩',/meat/i],['🐟',/fish/i],['🥛',/dairy|milk/i],['🧀',/cheese/i],['🍞',/grain|bread|cereal/i],['🥜',/nut/i],['🫘',/legume/i],['🥤',/drink|beverage/i],['🍪',/sweet|sugar|pastry|biscuit/i],['🍲',/soup|mixed|meal/i],['🫒',/fat/i],['🥔',/potato/i],['🥚',/egg/i]];
const pic=e=>{const n=e.name.toLowerCase(),g=F[byId(e.f)]?.g||'';return(PIC.find(x=>x[1].test(n))||GRP.find(x=>x[1].test(g))||['🍽️'])[0]};
const rowOf=(e,k,icon,line)=>`<button class="item" data-a="edit" data-k="${k}" data-id="${esc(e.id)}"><span class="pic" aria-hidden="true">${icon}</span><span class="what"><b>${esc(e.name)}</b><small>${line}</small></span><span class="go" aria-hidden="true">›</span></button>`;
const amt=e=>{const g=fmt(e.g)+(e.drink?' ml':' g');return e.label&&!/^\d+ ?(g|ml)$/.test(e.label)?`${g} <i>(${esc(e.label)})</i>`:g};
const card=(m,right,rows)=>`<section class="eaten"><div class="meal"><h3>${m}</h3><span>${right}</span></div><div class="box">${rows}</div></section>`;
const items=(L,k)=>MEALS.map(m=>{const x=L.filter(e=>e.meal===m),kc=x.length?sum(x)[0]:0;return x.length?card(m,`<b>${fmt(kc)} kcal</b> · ${Math.round(kc/tgt(0)*100)}% of your day`,x.map(e=>rowOf(e,k,pic(e),e.n[0]>=.5||!e.drink?`<em>${fmt(Math.round(e.n[0]||0))} kcal</em> • ${amt(e)}`:amt(e))).join('')):''}).join('')+
 (L.some(e=>e.meal===SUPS)?card(SUPS,'',L.filter(e=>e.meal===SUPS).map(e=>rowOf(e,k,'💊',esc(e.label))).join('')):'');
const top=(t,s='')=>`<div class="top"><div><h1>${t}</h1>${s?`<small>${s}</small>`:''}</div><button class="ico" data-a="settings" aria-label="Targets and settings">${I(IC.set)}</button></div>`;
const seg=(k,v,o)=>`<div class="seg">${o.map(([a,l])=>`<button data-a="seg" data-k="${k}" data-v="${a}" aria-pressed="${v===a}">${l}</button>`).join('')}</div>`;
const protein=L=>MEALS.map(m=>{const p=sum(L.filter(e=>e.meal===m))[1];return`<div class="gap" style="min-height:40px"><b>${m}</b>${bar(p/PMAX,'var(--prot)','prot')}<span>${fmt(p)} g${p>=PMIN&&p<=PMAX?' ✓':p>PMAX?' (50+)':''}</span></div>`}).join('');
const V={
today(){const k=ago(0),L=day(k),n=sum(L),d=tgt(0)-n[0],ov=over(n);return top('Today',nice(k)+(st.demo?' · sample food log':''))+
 `<div class="say"><button data-a="log">What did you eat?<small>Tap here to type, or the mic to talk</small></button><button class="ico mic" data-a="mic" data-hold="main" aria-label="Talk">${I(IC.mic)}</button></div>
 <div class="hero">${ring(n[0]/tgt(0),'var(--ink)',9,`<b>${fmt(Math.abs(d))}</b><small>kcal ${d<0?'over':'left'}</small>`,'big')}
 <ul><li><span class="dim">Eaten</span><b>${fmt(n[0])}</b></li><li><span class="dim">Target</span><b>${fmt(tgt(0))}</b></li><li><span class="dim">Micros met</span><b>${met(n)} of ${micros.length}</b></li></ul></div>
 <div class="four">${quad(n,10)}</div>
 ${ov.map(([i,u,v])=>`<p class="note"><b>${i===17?'Folic acid':N[i][0]} is above your upper limit:</b> ${fmt(v)} of ${fmt(u)} ${N[i][1]}.</p>`).join('')}
 <h2>Protein per meal</h2>${protein(L)}<small>The line marks 30 g, your minimum. A full bar is 50 g.</small>
 ${st.sup.length?`<h2>Daily supplements</h2><div class="two" style="margin-top:0">${st.sup.map(s=>{const on=L.some(e=>e.f==='sup-'+s.id);return`<button data-a="sup" data-id="${s.id}" aria-pressed="${on}" class="sup"><b>${on?'✓ ':''}${esc(s.n)}</b><small>${fmt(s.dose)} ${s.u}${on?' taken':''}</small></button>`}).join('')}</div>`:''}
 <h2>Lowest so far today</h2>${gaps(n).slice(0,5).map(([i,p])=>`<button class="gap" data-a="nut" data-i="${i}"><b>${N[i][0].replace(/ EPA.*/,'')}</b>${bar(p,col(i))}<span>${fmt(tgt(i)-n[i])} ${N[i][1]} left</span></button>`).join('')||'<p>Every vitamin and mineral target is met.</p>'}
 <button class="pill wide" style="margin-top:14px" data-a="tab" data-v="ideas">See foods that fill these</button>
 <h2 class="big2">Eaten today</h2>${items(L,k)||'<p class="dim">Nothing yet. Tap “What did you eat?” to start.</p>'}`},
nutrients(){const L=day(ago(0)),wd=weekDays(),n=span==='day'?sum(L):week(),D=span==='day'?1:wd.length||1;
 const src=i=>{const by={},all=span==='day'?L:wd.flatMap(day);all.forEach(e=>by[e.name]=(by[e.name]||0)+(e.n[i]||0)/D);const a=Object.entries(by).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5),miss=[...new Set(all.filter(e=>e.n[i]==null&&e.n[0]>5).map(e=>e.name))],guess=[...new Set(all.filter(e=>e.n[i]>0&&F[byId(e.f)]?.est.includes(i)).map(e=>e.name))];
  return`<div class="src">${a.map(x=>`<div><span>${esc(x[0])}</span><b>${fmt(x[1])} ${N[i][1]}</b></div>`).join('')||'No sources logged.'}${miss.length?`<p class="dim" style="margin-top:6px">No data for ${esc(miss.slice(0,4).join(', '))}${miss.length>4?` and ${miss.length-4} more`:''}, so the real total may be higher.</p>`:''}${guess.length?`<p class="dim" style="margin-top:6px">Estimated from similar foods for ${esc(guess.slice(0,4).join(', '))}${guess.length>4?` and ${guess.length-4} more`:''}.</p>`:''}${N[i][4]?`<p class="dim" style="margin-top:6px">Upper limit ${fmt(N[i][4])} ${N[i][1]}${i===7?', counted on retinol from animal foods only':i===17?', counted on added folic acid only':''}.</p>`:''}</div>`};
 const grp=(t,ks)=>`<h2>${t}</h2>`+N.map((x,i)=>ks.includes(x[2])?`<button class="nut" data-a="open" data-i="${i}" aria-expanded="${open===i}"><span><b>${x[0]}</b><span style="margin:0">${fmt(n[i])}${tgt(i)?' / '+fmt(tgt(i)):''} ${x[1]}</span></span>${tgt(i)?bar(n[i]/tgt(i),over(n).some(o=>o[0]===i)?'var(--warn)':col(i)):''}</button>${open===i?src(i):''}`:'').join('');
 return top('Nutrients','Tap one to see where it came from')+seg('span',span,[['day','Today'],['week','7-day average']])+grp('Energy and macros',['x','m','i'])+grp('Vitamins',['v'])+grp('Minerals and omega-3',['n'])},
ideas(){const T=sum(day(ago(0))),n=ideaSpan==='day'||!weekDays().length?T:week(),left=ideaSpan==='day'?Math.max(150,tgt(0)-T[0]):600,s=suggest(n,left,T),g=gaps(n);
 return top('Eat next','Whole foods that fill your gaps')+seg('ideaSpan',ideaSpan,[['week','7-day gaps'],['day','Today’s gaps']])+
 (g.length?`<p style="margin-top:12px">${ideaSpan==='week'&&weekDays().length?'On average you fall short on':'Still low today:'} <b>${g.slice(0,4).map(x=>N[x[0]][0].replace(/ EPA.*/,'')).join(', ')}</b>.</p>`:'<p style="margin-top:12px">No gaps to fill.</p>')+
 s.map(x=>`<section class="idea"><header><div><h3>${esc(F[x.i].n)}</h3><small>${esc(F[x.i].pl)}, ${fmt(F[x.i].p)} g · ${fmt(x.kcal)} kcal${F[x.i].s===2?' · one of your regulars':''}</small></div><button class="pill" data-a="eat" data-i="${x.i}" aria-label="Add ${esc(F[x.i].n)}">Add</button></header>${x.why.map(([j,a])=>{const p=n[j]/tgt(j)*100;return`<div class="gap"><span>${N[j][0].replace(/ EPA.*/,'')}</span><div class="bar duo" style="--c:${col(j)}"><i style="width:${Math.min(100,p)}%"></i><i style="width:${Math.max(0,Math.min(100-p,a*100))}%"></i></div><span>+${Math.round(a*100)}%</span></div>`}).join('')}</section>`).join('')+
 (g.some(x=>x[0]===10)?'<p class="dim" style="margin-top:16px;font-size:15px">Vitamin D is hard to reach through food alone. Oily fish and eggs help most, and your D3 supplement counts once you log it.</p>':'')},
history(){const t=ago(0),b=new Date();b.setHours(12,0,0,0);b.setDate(1);b.setMonth(b.getMonth()-calM);const y=b.getFullYear(),m=b.getMonth(),len=new Date(y,m+1,0).getDate(),pad=(b.getDay()+6)%7,L=day(cur),n=sum(L);
 const hit=q.trim()?Object.keys(st.log).sort().reverse().flatMap(k=>day(k).filter(e=>{const f=F[byId(e.f)];return(e.name+' '+(f?f.al.join(' '):'')).toLowerCase().includes(q.trim().toLowerCase())}).map(e=>[k,e])).slice(0,30):null;
 return top('History')+`<input class="field" id="hq" type="search" placeholder="When did I last eat…" value="${esc(q)}" aria-label="Search your food history">${hit?`<h2>${hit.length?'Found in your diary':'No matches'}</h2>`+hit.map(([k,e])=>`<button class="item" data-a="day" data-v="${k}"><span><b>${esc(e.name)}</b><small>${nice(k)}, ${e.meal.toLowerCase()}</small></span><span class="r">${esc(amount(e))}</span></button>`).join(''):
 `<div class="mon"><button class="ico" data-a="mon" data-v="1" aria-label="Previous month">${I(IC.l)}</button><h2>${b.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h2><button class="ico" data-a="mon" data-v="-1" aria-label="Next month" ${calM?'':'disabled style="opacity:.3"'}>${I(IC.r)}</button></div><div class="cal">${'MTWTFSS'.split('').map(d=>`<small>${d}</small>`).join('')}${'<span></span>'.repeat(pad)}${Array.from({length:len},(_,j)=>{const k=key(new Date(y,m,j+1,12)),x=day(k),p=sum(x)[0]/tgt(0);return`<button class="day" data-a="day" data-v="${k}" aria-pressed="${k===cur}" aria-label="${nice(k)}" ${x.length||k===t?'':'disabled'}><i style="height:${Math.min(100,p*100)}%"></i><span>${j+1}</span></button>`}).join('')}</div><small style="display:block;margin-top:8px">Fill shows calories against your target.</small>
 <h2>${cur===t?'Today':nice(cur)}</h2><div class="tot" style="margin:0"><div><b>${fmt(n[0])}</b>kcal</div><div><b style="color:var(--carb)">${fmt(n[2])} g</b>carbs</div><div><b style="color:var(--prot)">${fmt(n[1])} g</b>protein</div><div><b style="color:var(--fat)">${fmt(n[3])} g</b>fat</div></div>
 <p style="margin-top:10px">Water ${fmt(n.water)} of ${fmt(waterT(cur))} ml. ${gaps(n).length?'Lowest: '+gaps(n).slice(0,3).map(x=>N[x[0]][0].replace(/ EPA.*/,'')+' '+Math.round(x[1]*100)+'%').join(', ')+'.':''}</p>${items(L,cur)}${cur!==t&&L.length?`<button class="pill wide" style="margin-top:16px" data-a="copy">Copy this day to today</button>`:''}`}`}
};
const suggest=(n,left,T)=>{const have=[...n],out=[],used=new Set,today=[...T];
 for(let r=0;r<6;r++){let b=null;F.forEach((f,i)=>{if(!f.s||used.has(i)||st.no.includes(f.g))return;const p=f.p/100,kcal=f.v[0]*p;if(kcal>left)return;
  if(N.some((x,j)=>x[4]&&today[limitSrc[j]??j]+(f.v[limitSrc[j]??j]||0)*p>x[4]))return;let s=0;const why=[];
  for(const j of micros){const t=tgt(j),g=1-have[j]/t;if(g<=.02||n.miss[j]>=.35)continue;const a=(f.v[j]||0)*p/t;s+=Math.min(a,g)*(.4+g);if(a>.04)why.push([j,a])}
  s=s/(1+kcal/350)*(f.s===2?1.25:1);if(why.length&&(!b||s>b.s))b={i,s,kcal,why:why.sort((x,y)=>y[1]-x[1]).slice(0,3)}});
  if(!b||b.s<.03)break;used.add(b.i);out.push(b);F[b.i].v.forEach((v,j)=>have[j]+=(v||0)*F[b.i].p/100)}
 return out};
const draw=keep=>{const v=$('view'),y=v.scrollTop;v.innerHTML=V[tab]();v.scrollTop=keep?y:0;$('wside').innerHTML=widget();
 $('nav').innerHTML=[['today','Today','home'],['nutrients','Nutrients','list'],0,['ideas','Eat next','idea'],['history','History','cal']].map(x=>x?`<button data-a="tab" data-v="${x[0]}" ${tab===x[0]?'aria-current="page"':''}>${I(IC[x[2]])}${x[1]}</button>`:`<button class="add" data-a="log" aria-label="Log food">${I(IC.plus)}</button>`).join('')};
const toast=(m,u)=>{undo=u;$('toast').innerHTML=`<span>${esc(m)}</span>${u?'<button data-a="undo">Undo</button>':''}`;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,m.length>45?10000:6000)};
const change=(m,fn)=>{const old=JSON.stringify([st.log]);fn();save();draw(true);toast(m,()=>{[st.log]=JSON.parse(old);save();draw(true)})};
const add=L=>{const k=ago(0),re=new Set(L.filter(e=>e.meal===SUPS).map(e=>e.f));st.log[k]=[...day(k).filter(e=>!re.has(e.f)),...L]}; // a supplement counts once a day
const autoMeal=()=>{const h=new Date().getHours();return h<11?'Breakfast':h<15?'Lunch':h<17?'Snacks':h<22?'Dinner':'Snacks'};

// ---------- sheets ----------
let back;const show=(h,l)=>{if($('shade').hidden)back=document.activeElement;$('sheet').innerHTML=h;$('sheet').setAttribute('aria-label',l);$('shade').hidden=false;$('toast').hidden=true;$('sheet').scrollTop=0};
const hide=()=>{$('shade').hidden=true;$('sheet').innerHTML='';if(back?.isConnected)back.focus()};
const head=t=>`<div class="top" style="margin-bottom:12px"><h1 style="font-size:26px">${t}</h1><button class="ico" data-a="close" aria-label="Close">${I(IC.x)}</button></div>`;
let rec=[];
const recents=()=>{const s=new Map;for(let i=1;i<15&&s.size<6;i++)for(const m of['Breakfast','Lunch','Dinner']){const L=day(ago(i)).filter(e=>e.meal===m&&byId(e.f)>=0),t=L.map(e=>e.name.replace(/, (cooked|canned|dry|raw|uncooked)$/,'')).join(', ');if(L.length&&!s.has(t))s.set(t,L)}return[...s].slice(0,6)};
const logSheet=()=>{meal=autoMeal();rec=recents();show(head('Log food')+`<textarea id="say" aria-label="What did you eat?" placeholder="For lunch I had 2 eggs with 100 grams of bread and a glass of milk">${esc(st.draft)}</textarea>
 <div style="display:flex;align-items:center;gap:12px;margin-top:10px"><button class="ico mic" data-a="mic" data-hold="sheet" aria-label="Talk">${I(IC.mic)}</button><small id="hint" style="flex:1">Just tell it what you ate, in Dutch or English. Weigh meat raw and grains dry, or add “cooked”.</small></div>
 <div id="rows"></div>`,'Log food');rows=parse(st.draft);typed=true;setMeal();drawRows();$('say').focus()};
const hits=(i,v)=>search(v).map(j=>`<button class="hit" data-a="pick" data-i="${i}" data-v="${j}"><b>${esc(F[j].n)}</b><small>${esc(F[j].nevo[0]||'Your own food')} · ${fmt(F[j].v[0]||0)} kcal per 100 g</small></button>`).join('')||'<small>No match yet.</small>';
// meals named in the sentence ("for lunch I had ...")
const setMeal=()=>{const m=[...new Set(rows.filter(r=>r.i>=0&&!r.sup).map(r=>r.m||meal))];if(m.length===1)meal=m[0]};
const mealOf=r=>r.m||meal,named=()=>[...new Set(rows.filter(r=>r.i>=0&&!r.sup).map(mealOf))];
const leftOut=()=>(typed&&rows.left?.length?`<p class="dim" style="font-size:14px;margin-top:12px">Left out: ${esc(rows.left.join(', '))}</p>`:'')+(typed&&rows.past?'<p class="dim" style="font-size:14px;margin-top:12px">This will be added to today, not yesterday.</p>':'');
const drawRows=()=>{const box=$('rows');if(!box)return;const many=named().length>1;
 if(!rows.length){box.innerHTML=leftOut()+(rec.length?`<h2>Eat something again</h2>${rec.map((t,i)=>`<button class="item" data-a="recent" data-i="${i}"><span>${esc(t[0])}</span></button>`).join('')}`:'');return}
 const ok=rows.filter(r=>r.sup||r.i>=0),n=sum(ok.filter(r=>!r.sup).map(r=>entry(r,meal))),bad=rows.length-ok.length;
 box.innerHTML=rows.map((r,i)=>r.sup?`<div class="row"><div><span class="name">${esc(st.sup.find(s=>s.id===r.sup).n)}<small class="dim">${fmt(r.dose)} ${st.sup.find(s=>s.id===r.sup).u}, daily supplement</small></span><button class="ico" style="background:none" data-a="drop" data-i="${i}" aria-label="Remove">${I(IC.x)}</button></div></div>`:
 `<div class="row ${r.i<0?'bad':''}"><div><button class="name" data-a="find" data-i="${i}">${r.i<0?`Couldn’t find “${esc(r.raw)}”<small class="dim">Tap to choose a food</small>`:esc(F[r.i].n)+`<small class="dim">${r.unsure?`Is this “${esc(r.raw)}”? Tap to change`:'Tap to change'}${many?' · '+mealOf(r):''}</small>`}</button><button class="ico" style="background:none" data-a="drop" data-i="${i}" aria-label="Remove">${I(IC.x)}</button></div>
 ${r.find?`<div style="display:block"><input class="field" id="find${i}" data-find="${i}" type="search" value="${esc(r.fq??r.raw??'')}" aria-label="Search all foods"><div id="hits${i}">${hits(i,r.fq??r.raw??'')}</div><button class="hit" data-a="new" data-i="${i}"><b>+ Add as my own food</b><small>Type in the values from the label</small></button></div>`:
 r.i>=0?`<div style="justify-content:space-between"><div class="step"><button data-a="step" data-i="${i}" data-v="-1" aria-label="Less">−</button><span>${esc(label(r)||'by weight')}</span><button data-a="step" data-i="${i}" data-v="1" aria-label="More">+</button></div><label style="white-space:nowrap">${r.g==null&&!/^(k?g|[mcd]?l|ons|pond)$/.test(r.u)?'≈ ':''}<input class="g" type="number" inputmode="decimal" min="0" id="g${i}" data-g="${i}" value="${Math.round(grams(r)*10)/10}" aria-label="Amount"> ${F[r.i].d?'ml':'g'}</label></div>`:''}</div>`).join('')+leftOut()+
 `<div class="tot"><div><b>${fmt(n[0])}</b>kcal</div><div><b style="color:var(--carb)">${fmt(n[2])} g</b>carbs</div><div><b style="color:var(--prot)">${fmt(n[1])} g</b>protein</div><div><b style="color:var(--fat)">${fmt(n[3])} g</b>fat</div></div>
 <div class="seg">${MEALS.map(m=>`<button data-a="meal" data-v="${m}" aria-pressed="${!many&&m===meal}" style="font-size:14px">${m}</button>`).join('')}</div>
 <button class="pill wide" data-a="save" ${ok.length?'':'disabled'}>${bad?`Add ${ok.length}, skip ${bad} unknown`:ok.every(r=>r.sup)?'Add supplements':many?'Add to '+named().map(m=>m.toLowerCase()).join(' and '):`Add to ${meal.toLowerCase()}`}</button>`};
const inp=(id,l,v,a='')=>`<label class="set">${l}<input class="field" type="number" inputmode="decimal" min="0" step="any" id="${id}" value="${v}" ${a}></label>`;
const setSheet=()=>show(head('Your targets')+[0,1,2,3,4].map(i=>inp('t-'+i,`${N[i][0]} (${N[i][1]})`,tgt(i),`data-t="${i}"`)).join('')+inp('t-water','Water (ml)',st.water,'data-w="water"')+
 `<details><summary>Vitamins and minerals</summary>${N.map((x,i)=>i>6?inp('t-'+i,`${x[0]} (${x[1]})`,tgt(i),`data-t="${i}"`):'').join('')}</details>
 <h2>Daily supplements</h2>${st.sup.map(s=>inp('s-'+s.id,`${s.n} (${s.u})`,s.dose,`data-s="${s.id}"`)).join('')}<small>Dose per day, from the label. For vitamin D3, 1000 IU is 25 µg.</small>
 <h2>Leave out of suggestions</h2>${[['meat','Meat'],['fish','Fish and seafood'],['dairy','Dairy'],['egg','Eggs'],['nut','Nuts and seeds']].map(([k,l])=>`<label class="set" style="min-height:44px">${l}<input type="checkbox" id="no-${k}" data-no="${k}" ${st.no.includes(k)?'checked':''}></label>`).join('')}
 ${NATIVE?`${st.holdNote?`<p class="dim" style="font-size:14px;margin-top:18px">Listening in the app was not available last time: ${esc(st.holdNote)}.</p>`:''}<h2>Dictation language</h2><div class="seg">${[['nl-NL','Nederlands'],['en-GB','English']].map(([a,l])=>`<button data-a="lang" data-v="${a}" aria-pressed="${st.lang===a}">${l}</button>`).join('')}</div>`:`<h2>Medium widget</h2>${widget()}`}
 <h2>My own foods</h2>${st.own.map(o=>`<div class="set"><span>${esc(o.n)}</span><button data-a="delown" data-id="${esc(o.id)}" style="color:var(--warn);font-weight:800">Remove</button></div>`).join('')}<div class="two" style="margin-top:4px"><button data-a="new">+ Add a food from its label</button></div>
 ${NATIVE?`<h2>Updates</h2><label class="set">GitHub repository<input class="field" id="repo" style="max-width:58%" data-repo="1" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="name/nutrients" value="${esc(self.BOOT.update?.repo||'')}"></label><small id="upd">${self.BOOT.update?.repo?`Version ${esc(self.BOOT.update.version||'installed by hand')}. New versions install by themselves when you open the app.`:'Fill this in once and the app keeps itself up to date.'}</small><div class="two" style="margin-top:10px"><button data-a="update">Check for a new version</button></div>`:''}
 <h2>Where the numbers come from</h2><p class="dim" style="font-size:15px">Dutch Food Composition Database, NEVO-online version 2025/9.0, National Institute for Public Health and the Environment (RIVM). Licence: <a href="https://creativecommons.org/licenses/by/4.0/" style="color:inherit">CC BY 4.0</a>. NEVO has no vitamin B5, choline or manganese, so those come from the USDA National Nutrient Database, release 28. Other gaps are estimated from similar foods. Tap a nutrient to see which.</p>
 ${NATIVE?'':'<div class="two"><button data-a="clear">Clear and start mine</button><button data-a="reset">Restore samples</button></div>'}`,'Your targets');
let base=-1,from=null;
const ownSheet=r=>{from=r;base=-1;show(head('My own food')+`<label class="set">Name<input class="field" id="o-name" style="max-width:62%" value="${esc(r?.raw||'')}"></label>${inp('o-p','Usual portion (g)',100)}
 <h2>Per 100 g, from the label</h2>${[['0','Calories (kcal)'],['3','Fat (g)'],['6','Saturated fat (g)'],['2','Carbs (g)'],['5','Sugars (g)'],['4','Fibre (g)'],['1','Protein (g)'],['salt','Salt (g)']].map(([i,l])=>inp('o-'+i,l,'')).join('')}
 <h2>Closest basic food</h2><p class="dim" style="font-size:15px;margin-bottom:8px">Labels rarely list vitamins and minerals, so they’re estimated from a similar food. You can leave this empty.</p><input class="field" id="o-q" type="search" placeholder="For example volkorenbrood" value="${esc(r?.raw||'')}" aria-label="Closest basic food"><div id="o-hits">${r?.raw?baseHits(r.raw):''}</div>
 <p id="o-err" style="color:var(--warn);font-weight:800;margin-top:10px" role="alert"></p><button class="pill wide" style="margin-top:8px" data-a="saveown">Save food</button>`,'My own food')};
const baseHits=v=>search(v).slice(0,5).map(j=>`<button class="hit" data-a="base" data-v="${j}"><b>${base===j?'✓ ':''}${esc(F[j].n)}</b><small>${esc(F[j].nevo[0]||'')}</small></button>`).join('');
let ed;
const editSheet=(k,id)=>{ed={k,id};const e=day(k).find(x=>x.id===id);if(e.meal===SUPS)return show(head(esc(e.name))+`<p>${esc(e.label)} taken on ${nice(k)}.</p><button style="width:100%;text-align:center;color:var(--warn);font-weight:800;margin-top:12px" data-a="del">Delete</button>`,e.name);show(head(esc(e.name))+inp('eg',`Amount (${e.drink?'ml':'g'})`,e.g)+`
 <h2>What it gave you</h2>${N.map((x,i)=>[i,tgt(i)?(e.n[i]||0)/tgt(i):0]).filter(x=>x[1]>.03&&x[0]!==SODIUM).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([i,p])=>`<div class="gap" style="padding:6px 0"><span>${N[i][0].replace(/ EPA.*/,'')}</span>${bar(p,col(i))}<span>${fmt(e.n[i])} ${N[i][1]}</span></div>`).join('')||'<p class="dim">Nothing above 3% of a target.</p>'}
 <button class="pill wide" style="margin-top:18px" data-a="saveedit">Save amount</button><button style="width:100%;text-align:center;color:var(--warn);font-weight:800;margin-top:8px" data-a="del">Delete</button>`,'Edit '+e.name)};
const rebuild=()=>{seenQ.clear();TILE=null};

const A={
tab(d){tab=d.v;open=-1;draw()},log:logSheet,settings:setSheet,close:hide,
seg(d){if(d.k==='span')span=d.v;else ideaSpan=d.v;draw(true)},
nut(d){tab='nutrients';span='day';open=+d.i;draw();document.querySelector('.nut[aria-expanded=true]')?.scrollIntoView({block:'center'})},
open(d){open=open===+d.i?-1:+d.i;draw(true)},
eat(d){change(`Added ${F[d.i].n}`,()=>add([entry({i:+d.i,q:1,u:'bowl'},autoMeal())]))},
day(d){cur=d.v;const s=q;q='';if(s){const a=date(cur),b=new Date();calM=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()}draw(!s)},
mon(d){calM=Math.max(0,calM+ +d.v);draw(true)},
copy(){change('Copied to today',()=>add(day(cur).map(e=>({...e,id:uid()}))))},
sup(d){const s=st.sup.find(x=>x.id===d.id),k=ago(0),f='sup-'+s.id,on=day(k).some(e=>e.f===f);change(on?s.n+' removed':s.n+' taken',()=>{if(on)st.log[k]=day(k).filter(e=>e.f!==f);else add([supEntry(s)])})},
edit(d){editSheet(d.k,d.id)},
saveedit(){const g=+$('eg').value;if(!(g>0))return;hide();change('Amount saved',()=>{const e=day(ed.k).find(x=>x.id===ed.id);if(e.g!==g){e.n=e.n.map(v=>v==null?null:r4(v*g/e.g));e.g=g;e.label=''}})},
del(){hide();change('Deleted',()=>st.log[ed.k]=day(ed.k).filter(x=>x.id!==ed.id))},
mic(d){if(H)return stopTalk();if(Speech&&!noHold)return startTalk(d.hold);dictate(d.hold)},
talkdone(){stopTalk()},
update(){const v=$('repo').value.trim().replace(/^https?:\/\/github\.com\//,'').replace(/(\.git)?\/?$/,'');if(!/^[\w.-]+\/[\w.-]+$/.test(v))return $('upd').textContent='Enter it as name/repository.';$('repo').value=v;(self.BOOT.update??={}).repo=v;save();self.OUT.push({type:'update',repo:v});$('upd').textContent='Checking…'},
talkcancel(){endHold();toast('Nothing was saved.')},
recent(d){rows=rec[d.i][1].map(e=>({raw:e.name,i:byId(e.f),q:1,u:'g',g:e.g}));typed=false;drawRows();$('sheet').scrollTop=0},
drop(d){rows.splice(d.i,1);drawRows()},
find(d){const r=rows[d.i];r.find=!r.find;drawRows();if(r.find)$('find'+d.i).focus()},
pick(d){const r=rows[d.i],k=words(r.raw||'').join(' ');r.i=+d.v;r.find=false;r.unsure=false;if(k&&typed){st.mem[k]=F[r.i].id;rebuild();save()}drawRows()},
step(d){const r=rows[d.i];if(/^(g|ml|cl|dl|l|kg|ons|pond)$/.test(r.u)||r.g!=null)r.g=Math.max(5,Math.round(grams(r)+d.v*(F[r.i].d?50:10)));else{const s=r.u==='cup'||r.q<1||(r.q===1&&+d.v<0)?.5:1;r.q=Math.max(.5,r.q+d.v*s)}drawRows()},
meal(d){meal=d.v;for(const r of rows)delete r.m;drawRows()},
save(d){const L=rows.filter(r=>!r.sup&&r.i>=0&&grams(r)>0).map(r=>entry(r,mealOf(r))),P=rows.filter(r=>r.sup).map(r=>supEntry(st.sup.find(s=>s.id===r.sup),r.dose));if(!L.length&&!P.length)return;for(const r of rows)if(r.g>0&&r.q>0&&!r.sup&&r.i>=0&&!F[r.i].u&&/bowl|piece|slice/.test(r.u))(st.por??={})[F[r.i].id]=r4(r.g/r.q);st.draft='';rows=[];hide();tab='today';draw();change(d?.said?(d.cut?'iPhone stopped listening. ':'')+said(L,P,d.left):L.length?`Added ${L.length} food${L.length>1?'s':''} to ${[...new Set(L.map(e=>e.meal.toLowerCase()))].join(' and ')}`:'Supplements added',()=>add([...L,...P]))},
new(d){ownSheet(d.i!=null?rows[d.i]:null)},
base(d){base=+d.v;$('o-hits').innerHTML=baseHits($('o-q').value)},
saveown(){const n=$('o-name').value.trim(),val=i=>$('o-'+i).value===''?null:+$('o-'+i).value;
 if(!n||val(0)==null){$('o-err').textContent='Fill in at least a name and the calories.';return}
 const v=base>=0?[...F[base].v]:Array(NV).fill(null);for(let i=0;i<7;i++)if(val(i)!=null)v[i]=val(i);if(val('salt')!=null)v[SODIUM]=val('salt')*400;
 const o={id:'own-'+uid(),n,p:val('p')||100,d:base>=0?F[base].d:0,v};st.own.push(o);F.push(ownFood(o));IX.push(forms(F.at(-1)));RAW.push(false);CKD.push(false);st.mem[words(n).join(' ')]=o.id;if(from?.raw)st.mem[words(from.raw).join(' ')]=o.id;rebuild();save();
 if(from)logSheet();else setSheet()},
delown(d){st.own=st.own.filter(o=>o.id!==d.id);const i=byId(d.id);if(i>=0)IX[i]=[];for(const k in st.mem)if(st.mem[k]===d.id)delete st.mem[k];rebuild();save();setSheet()},
lang(d){st.lang=d.v;save();setSheet()},
clear(){st.log={};st.demo=false;save();cur=ago(0);calM=0;hide();tab='today';draw()},
reset(){st.log={};sample();save();hide();tab='today';draw()},
undo(){const u=undo;$('toast').hidden=true;u?.()}
};
// ---------- tap to talk, tap again to save ----------
// iOS only gives a page sound for its first recording. So that one stays open between foods, and what is said
// while the button is off is ignored. It closes after two minutes without use, or when you leave the app.
const Speech=self.SpeechRecognition||self.webkitSpeechRecognition,IDLE=120000;let noHold=false,H=null,ear=null,spent=false,idleT;
// what the microphone did and when, without the words, in case it needs fixing
const trace=[],born=Date.now(),note=x=>{trace.push(((Date.now()-born)/1000).toFixed(1)+' '+x);if(trace.length>80)trace.shift()};
const sendNote=()=>{if(NATIVE)self.OUT.push({type:'mic',text:trace.splice(0).join('\n')})};
// Scriptable's own dictation screen, for when the page isn't allowed to listen
let direct=false;const dictate=where=>{direct=where==='main';const hint=m=>{if($('hint'))$('hint').textContent=m};if(NATIVE){self.OUT.push({type:'dictate',lang:st.lang});hint('If nothing opens, use the microphone key on your keyboard.')}else{if(!$('say'))logSheet();$('say').focus();hint('This browser can’t listen here. Use the microphone key on your keyboard.')}};
const said=(L,P,left)=>'Added '+[...L.map(e=>e.name.replace(/, (raw|dry)$/,'')+' '+fmt(e.g)+(e.drink?' ml':' g')),...P.map(e=>e.name+' '+e.label)].join(', ')+(L.length?' to '+[...new Set(L.map(e=>e.meal.toLowerCase()))].join(' and '):'')+(left?.length?'. Left out: '+left.join(', '):'');
const bubble=()=>{const b=$('live');b.hidden=!H;if(H){if(!b.firstChild)b.innerHTML='<b></b><span></span><div><button data-a="talkcancel">Cancel</button><button data-a="talkdone">Save</button></div>';b.children[0].textContent=H.up?'One moment…':H.on?'Listening':'Starting…';b.children[1].textContent=H.now||(H.on?'Tell me what you ate, then tap again to save':'Wait a second before you talk');b.children[1].scrollTop=9999}
 document.querySelectorAll('.mic').forEach(b=>{b.classList.toggle('on',!!H);b.setAttribute('aria-label',H?'Stop and save':'Talk');b.innerHTML=H?'<i></i>':I(IC.mic)})};
const bare=w=>w.toLowerCase().replace(/[^\p{L}\d]/gu,'');
// iOS keeps adding to one long text and may still correct it: return what came after the earlier part
const tail=(cur,base)=>{const c=cur.split(/\s+/).filter(Boolean),b=base.split(/\s+/).filter(Boolean),n=b.length;if(!n)return cur;let k=n;
 if(!b.every((w,i)=>bare(w)===bare(c[i]||'')))for(const d of[0,-1,1,-2,2])if(n+d>0&&bare(c[n+d-1]||'')===bare(b[n-1])){k=n+d;break}
 return c.slice(k).join(' ')};
const words2=()=>ear?(ear.acc+' '+tail(ear.cur,ear.base)).trim():'';
const closeEar=()=>{clearTimeout(idleT);if(!ear)return;const e=ear;ear=null;spent=true;note('closed');try{e.rec.stop()}catch{}};
const endHold=()=>{const h=H;if(!h)return;H=null;clearTimeout(h.t);clearInterval(h.dog);bubble();clearTimeout(idleT);idleT=setTimeout(closeEar,IDLE);return h};
const refuse=why=>{const h=endHold();closeEar();noHold=true;st.holdNote=why;save();note('refused: '+why);sendNote();dictate(h?.where);toast(`Listening in the app isn’t available (${why}). Using the dictation screen.`)};
// a completely new page gets sound again
const freshPage=where=>{endHold();closeEar();if(!NATIVE){spent=false;return startTalk(where)}note('new page');sendNote();save();self.OUT.push({type:'refresh',talk:where});toast('Starting the microphone…')};
const finish=()=>{const h=endHold();if(!h)return;const t=h.now.trim(),any=ear?.any||h.heard;note(t?'text received':'no text');sendNote();
 if(!t){
  if(h.on&&!any&&(h.upAt||Date.now())-h.t0>1500&&NATIVE){if(self.BOOT.retry){H=h;return refuse('no sound')}return freshPage(h.where)}
  return toast(h.on?'I didn’t hear anything. Tap the microphone and try again.':'Tap the microphone, wait for Listening, then talk.')}
 if(NATIVE)self.BOOT.retry=0;if(st.holdNote){delete st.holdNote;save()}
 if(h.where==='sheet')self.heard(t);else commit(t,h.cut)};
// spoken on the main screen
const commit=(t,cut)=>{meal=autoMeal();rows=parse(t);typed=true;setMeal();
 // sure about everything: save straight away. Otherwise show it first.
 if(rows.length&&!rows.past&&rows.every(x=>x.sup||x.i>=0&&!x.unsure))A.save({said:true,left:rows.left,cut});else{st.draft=t;save();logSheet()}};
const openEar=()=>{const rec=new Speech,e=ear={rec,acc:'',cur:'',base:'',on:false,any:false,changed:Date.now()};rec.lang=st.lang;rec.continuous=true;rec.interimResults=true;note('start');
 const mine=()=>ear===e;
 rec.onstart=rec.onaudiostart=x=>{note(x?.type||'started');if(!mine())return;e.on=true;if(H){H.on=true;bubble()}};
 rec.onresult=x=>{if(!mine())return;const t=[...x.results].map(y=>y[0].transcript.trim()).join(' ').trim();if(!t)return;if(!e.any)note('first words');
  // after a long pause iOS sometimes starts its text from zero: keep what was there
  if(e.cur&&t.length<e.cur.length*.6&&bare(t.split(' ')[0])!==bare(e.cur.split(' ')[0])){e.acc=words2()+' ';e.base='';note('text restarted')}
  e.cur=t;e.any=e.on=true;e.changed=Date.now();
  if(H){const n=words2();H.on=true;if(n!==H.now){H.now=n;H.heard=true;H.last=Date.now()}bubble()}};
 rec.onerror=x=>{note('error '+x.error);if(mine()&&/not-allowed|service|language|audio-capture/.test(x.error)){if(H)refuse(x.error);else closeEar()}};
 rec.onend=()=>{note('end');if(!mine())return;ear=null;spent=true;const h=H;if(!h)return;if(h.now||h.up){h.cut=!h.up;h.upAt??=Date.now();return finish()}if(NATIVE&&self.BOOT.retry)refuse('stopped');else freshPage(h.where)};
 try{rec.start()}catch(x){refuse(x.name||'error')}};
const startTalk=where=>{if(spent&&!ear)return freshPage(where);$('toast').hidden=true;clearTimeout(idleT);
 const h=H={where,now:'',on:!!ear?.on,up:false,heard:false,t0:Date.now(),last:Date.now()};note('tap');
 if(ear){ear.acc='';ear.base=ear.cur}
 // long enough to answer the permission question
 h.t=setTimeout(()=>{if(H===h&&!h.on&&!h.up)refuse('no response')},20000);
 h.dog=setInterval(()=>{if(H!==h)return;const now=Date.now();
  // after the second tap, wait until the last words are in
  if(h.up){if(now-h.upAt>2500||now-h.upAt>1200&&h.heard&&now-ear?.changed>900)finish()}
  else if(h.on&&now-h.last>60000)stopTalk()},100); // forgotten: a minute without a word
 bubble();if(!ear)openEar()};
const stopTalk=()=>{const h=H;if(!h||h.up||Date.now()-h.t0<400)return;h.up=true;h.upAt=Date.now();note('tap to save');if(!h.on)return finish();bubble()};
// leaving the app or locking the phone keeps what was already said and closes the microphone
document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;if(H){if(H.now){H.upAt=Date.now();finish()}else endHold()}closeEar()});
document.addEventListener('click',e=>{setTimeout(()=>{if(H)bubble()});if(e.target===$('shade'))return hide();const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset)});
document.addEventListener('keydown',e=>{if($('shade').hidden)return;if(e.key==='Escape')hide();
 if(e.key==='Tab'){const f=[...$('sheet').querySelectorAll('button:not(:disabled),input,textarea,summary,a')],a=f[0],z=f.at(-1);if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
let draftT;
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
 if(t.id==='say'){st.draft=t.value;rows=parse(t.value);typed=true;setMeal();drawRows();clearTimeout(draftT);draftT=setTimeout(save,800)}
 if(t.id==='hq'){q=t.value;draw(true);const h=$('hq');h.focus();h.setSelectionRange(q.length,q.length)}
 if(t.id==='o-q')$('o-hits').innerHTML=baseHits(t.value);
 if(d.find!=null){rows[d.find].fq=t.value;$('hits'+d.find).innerHTML=hits(+d.find,t.value)}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.g!=null){rows[d.g].g=Math.max(0,+t.value||0);drawRows()}
 if(d.t!=null){if(+t.value>0)st.t[d.t]=+t.value;else t.value=tgt(+d.t);save();draw(true)}
 if(d.w){if(t.value!==''&&+t.value>=0)st[d.w]=+t.value;else t.value=st[d.w];save();draw(true)}
 if(d.s){const s=st.sup.find(x=>x.id===d.s);if(+t.value>0)s.dose=+t.value;else t.value=s.dose;save();draw(true)}
 if(d.no){st.no=t.checked?[...st.no,d.no]:st.no.filter(x=>x!==d.no);save();draw(true)}});
let seen=ago(0);const newDay=()=>{if(seen!==ago(0)){seen=ago(0);draw();save()}};document.addEventListener('visibilitychange',()=>{if(!document.hidden)newDay()});setInterval(newDay,60000);
// text dictated in Scriptable or sent by a Shortcut
self.heard=t=>{if(!t)return;if(direct){direct=false;return commit(t)}st.draft=(st.draft?st.draft.replace(/[,\s]*$/,', '):'')+t;save();logSheet()};
draw();
if(NATIVE){save();if(self.BOOT.talk){if(self.BOOT.talk==='sheet')logSheet();setTimeout(()=>startTalk(self.BOOT.talk),300)}else if(self.BOOT.text)self.heard(self.BOOT.text);else if(self.BOOT.log)logSheet()}
// messages from the script about updates
self.updated=(m,quiet)=>{if($('upd'))$('upd').textContent=m;else if(!quiet)toast(m)};
self.__t={parse,F,grams,pic};
self.FRAMES=0;const beat=()=>{if(++self.FRAMES<5)requestAnimationFrame(beat)};requestAnimationFrame(beat);
}
