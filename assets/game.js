const $=id=>document.getElementById(id),ctx=c.getContext('2d'),N=2048,R=Math.random,F=Math.floor,idx=(x,y)=>F(y)*N+F(x),land=document.createElement('canvas'),g=land.getContext('2d')
land.width=land.height=N
let h,objects,mountain,day,stack=[],x0,y0,z,angle,active=false,m=1,item='',radii=[2,2,2,2],sea=false,paused=false,rate=1,keys={},dirty=true
const icons={陆地:'🟩',浅海:'🌊',深海:'🌀',沙滩:'🏝️',高山:'⛰️',雪峰:'🏔️',松树:'🌲',果树:'🌳',花:'🌷',鹿:'🦌',兔:'🐇',羊:'🐑',人:'🧑',房屋:'🏠',火:'🔥',雨:'💧'}
function home(){x0=y0=N/2;angle=0;z=Math.max(2,Math.min(innerWidth/56,innerHeight/78));y0+=Math.max(0,Math.min(65,innerHeight*.08))/z}
function init(){
home();roaming={};realmRanks={};lots={};urbanDirty=true;citizenship={};nations={};relations={};sites={};events=[];weather="晴朗";future=[];stack=[];objects={};day=1;mountain=R()<.5;let seed=R()*12
h=new Int8Array(N*N).fill(-3)
let cells=[]
for(let x=-31;x<=31;x++)for(let y=-31;y<=31;y++){
let i=idx(x+N/2,y+N/2),a=Math.atan2(y,x),d=Math.hypot(x,y*1.15)+2*Math.sin(3*a+seed)+1.4*Math.cos(5*a)+R()
h[i]=d>26?-3:d>23?-2:d>21?-1:d>19?0:d>17?1:mountain?Math.min(10,2+F((17-d)*.6)):2
if(h[i]>=2&&h[i]<=5)cells.push(i)}

for(let t of '松树 松树 果树 松树 果树 松树 松树 果树 鹿 兔 羊 兔 鹿'.split(' ')){
let i=cells[F(R()*cells.length)];objects[i]=t;cells=cells.filter(j=>Math.hypot(i%N-j%N,F(i/N)-F(j/N))>3)}
shore=true;recount();hx=-1;dirty=true;active=false;item='';group=-1;m=1;ui()}
function state(){return {terrainRuns:packTerrain(),objects:{...objects},citizenship:{...citizenship},roaming:{...roaming},mountain,day,nations:JSON.parse(JSON.stringify(nations)),events:events.slice(),relations:JSON.parse(JSON.stringify(relations)),sites:JSON.parse(JSON.stringify(sites)),weather}}
function remember(){future=[];stack.push(state());if(stack.length>25)stack.shift()}
function load(s){
 realmRanks={};lots={};urbanDirty=true;
 if(s.terrainRuns)s.h=unpackTerrain(s.terrainRuns)
 const width=Math.sqrt(s.h.length)
 if(width!==N){
  const offset=F((N-width)/2),map=i=>idx(i%width+offset,F(i/width)+offset)
  const copy=new Int8Array(N*N).fill(-3)
  for(let i=0;i<s.h.length;i++)copy[map(i)]=s.h[i]
  s.h=copy;s.relations={}
  if(s.citizenship)s.citizenship=Object.fromEntries(Object.entries(s.citizenship).map(([i,k])=>[map(i),String(map(k))]))
  for(let name of ['objects','nations','sites']){
   let next={}
   for(let i in s[name]){next[map(i)]=s[name][i];if(name==='nations'&&s[name][i].cities){let cap=s[name][i].cities[i];s[name][i].cities=cap?{[map(i)]:cap}:{}}
    if(name==='sites'&&s[name][i].owner)s[name][i].owner=String(map(s[name][i].owner))}
   s[name]=next
  }
 }
 ({h,objects,citizenship={},roaming={},mountain,day,nations={},relations={},sites={},events=[],weather="晴朗"}=s);shore=true;recount();hx=-1;dirty=true}
function undo(){if(stack.length){future.push(state());load(stack.pop())}}
let noticeUntil=0,noticeText=''
function notice(text){noticeText=text;noticeUntil=performance.now()+2200;$('toast').textContent=text}
function askReset(){showPanel('重建岛屿')}
function save(){try{localStorage.shanhai=JSON.stringify(state());notice('已保存到本机')}catch{notice('无法访问本地存储')}}
function restore(){if(localStorage.shanhai){remember();load(JSON.parse(localStorage.shanhai));home()}else notice('暂无存档')}
function help(){showPanel('操作帮助')}
const helpText=('手动投放居民不限数量。住房不足或人口密集时停止自然增长。橙色标记是流浪者。可在国家面板直接选择盖房。\n国家详情可设立聚落。间距超过 1000 格才独立，500 格内为辖区。人口满 20 且有至少 15 格可用地的聚落升为城市。一座城市是城邦，两座才建国，国土超过 5000 格的国家自动划省。每 10 年建筑升级。\n人群栏可选择 13 种外观。相同大类默认归入同一国家，国家面板可画选居民另立新国。同类国家每 360 天最多判定一次资源冲突，开战概率为 2%。\n资源栏放置矿脉、野麦田或栖息地。相距不超过 60 格的同岛国家每 10 天结算贸易与战斗。外交面板可定位交战区域和贸易点。\n文明 → 人，点在陆地上建立聚落。城堡之间至少相隔 16 格。水生动物只能放在水中。点击生物或国家条目可定位。\nCtrl+Z 撤销，Ctrl+Y 重做，Ctrl+S 保存，F2 截图，Esc 释放指针并暂停。\n移动模式可拖动地图。画笔模式单指绘制，双指平移、捏合缩放或扭转视角。\nWASD 平移，方向键旋转，滚轮缩放。\n增加 → 陆地可填海。清除先移除物件，空地再清除会变成海水。\n海平面只改变笔下区域，淹没会移除生物。人会采木建房，火能蔓延，雨可以灭火。')
function buttons(id,list,sel,fn){let el=$(id);el.replaceChildren();list.forEach((s,i)=>{let b=document.createElement('button');b.innerHTML=s;b.className=i===sel?'on':'';b.onclick=()=>fn(i);el.append(b)})}
let group=-1
function houseTool(){active=true;m=1;group=4;item='房屋';ui()}
function pick(n){stamp=false;if(n===modTab&&!extraItems.length){$('modButton').click();return}active=true;m=1;group=n;item=n===1?'深海':groups[n][0];ui()}
function ui(){
if(m!==1||item!=='陆地'||!active)stamp=false;showShapes()
$('panel').hidden=!active;$('items').hidden=!active||m!==1;$('hand').className=active?'':'on';$('brush').className=active?'on':''
buttons('modes',['🧹清除','➕增加','🔺抬升','🔻降低'],m,i=>{m=i;group=-1;ui()})
$('size').value=radii[m];$('num').textContent=radii[m];$('target').hidden=m<2
buttons('target',['陆地','海平面'],+sea,i=>{sea=!!i;ui()})
buttons('cats',tabs.map((v,i)=>['🏔️','🌊','🌱','🦊','🏰','⚡','👥','💎','🧩'][i]+v),active&&m===1?group:-1,pick)
let names=['设立聚落','划定新国'].includes(item)?[]:groups[group]||Object.keys(icons).filter(n=>!extraFood.includes(n)&&types.get(n)!==1||extraItems.includes(n)||beasts.includes(n))
buttons('items',names.map(n=>'<i>'+icons[n]+'</i>'+n),names.indexOf(item),i=>{item=names[i];ui()})
$('tip').textContent=!active?'单指拖动 · 双指缩放、旋转':m===1?item?'已绑定 · '+item:'请先在下方选择物件或陆地':m===0?'清除物件或空地':(m===2?'抬升':'降低')+(sea?'局部海平面':'陆地')}
$('size').oninput=e=>$('num').textContent=radii[m]=+e.target.value
$('brush').onclick=()=>{active=true;group=-1;ui()};$('hand').onclick=()=>{active=false;ui()}
$('pause').onclick=e=>e.target.textContent=(paused=!paused)?'继续':'暂停'
$('pause').onclick=()=>{paused=!paused;clockUI()}
const beasts='鹿 兔 羊 牛 野猪 马 鸡 狼 狐狸 熊 老虎 狮子 大象 骆驼 山羊 鹰 鱼 鲨鱼 海豚 海龟'.split(' '),water=beasts.slice(-4),flora=['松树','果树','花','仙人掌','棕榈','竹林','蘑菇'],folk=['人','精灵','矮人','兽人'],build=['城堡','房屋','农田','风车','矿场','哨塔']
Object.assign(icons,{牛:'🐄',野猪:'🐗',马:'🐎',鸡:'🐓',狼:'🐺',狐狸:'🦊',熊:'🐻',老虎:'🐅',狮子:'🦁',大象:'🐘',骆驼:'🐪',山羊:'🐐',鹰:'🦅',鱼:'🐟',鲨鱼:'🦈',海豚:'🐬',海龟:'🐢',仙人掌:'🌵',棕榈:'🌴',竹林:'🎋',蘑菇:'🍄',精灵:'🧝',矮人:'🧔',兽人:'👹',城堡:'🏰',农田:'🌾',风车:'🏭',矿场:'⛏️',哨塔:'🗼',陨石:'☄️',雷击:'⚡',瘟疫:'🦠',造林:'🌱',平整:'🟫',平滑:'〰️',浅滩:'🪸',排水:'🏜️'})
const tabs=['陆地','海洋','植物','动物','文明','自然力'],groups=[['陆地','沙滩','高山','雪峰','平整','平滑'],['浅滩','浅海','深海','排水',...water],flora,beasts,[...folk,...build],['雨','火','陨石','雷击','瘟疫','造林']]
let nations={},events=[],future=[],page='',cfg={战争:true,贸易:true,繁殖:true,捕食:true,建国:true,火势蔓延:true,领土:true,国名:true,小地图:true,自然天气:true},weather='晴朗'
const populations={
 白人:['超白人','普通白人','精明白人','巨人白人'],
 黄人:['超黄人','普通黄人','偏白人黄人','精灵黄人','巨人黄人'],
 黑人:['黑人','超黑人','精灵黑人','巨人黑人']
}
const people=Object.values(populations).flat()
const ancestry=Object.fromEntries(Object.entries(populations).flatMap(([group,names])=>names.map(t=>[t,group])))
const isPerson=t=>t==='人'||people.includes(t)
let citizenship={}
folk.push(...people)
for(let t of people)icons[t]=t.startsWith('精灵')?'🧝':t.startsWith('巨人')?'🛡️':t.startsWith('超')?'⭐':t==='精明白人'?'👓':'👤'
tabs.push('人群');groups.push(people)
function sameCommunity(A,B){return !!A.community&&A.community===B.community}
function homeCountry(i){
 const t=objects[i],k=citizenship[i]
 if(!folk.includes(t))return t==='城堡'?String(i):nearby(i)
 if(k&&nations[k]&&objects[k]==='城堡')return k
 if(!ancestry[t])return nearby(i)
 let closest,best=Infinity
 for(let id in nations){
  if(objects[id]!=='城堡'||nations[id].community!==ancestry[t])continue
  let d=dist(i,id)
  if(d<best){best=d;closest=id}
 }
 if(closest)citizenship[i]=closest
 return closest
}
function moveResident(i,j,k){
 delete roaming[j];if(roaming[i])roaming[j]=roaming[i];delete roaming[i];objects[j]=objects[i];delete objects[i];delete citizenship[i];delete citizenship[j]
 if(k)citizenship[j]=String(k)
}
function splitBrush(){
 showPanel(page);active=true;group=-1;m=1;item='划定新国';ui()
}
function splitNation(){
 const residents=[...seen].filter(i=>folk.includes(objects[i]))
 if(!residents.length)return notice('请用画笔划过要分国的居民')
 if(Object.keys(nations).length>=24)return notice('聚落数量已达上限')
 let base=residents[0],where
 for(let d=1;d<=7&&where===undefined;d++)for(let x=-d;x<=d;x++)for(let y=-d;y<=d;y++){
  let i=+base+x+y*N
  if(!objects[i]&&h[i]>0&&zone[i]===zone[base]&&dist(base,i)<=d){where=i;break}
 }
 if(where===undefined||!found(where,objects[base]))return notice('附近需要空地和建筑容量')
 for(let i of residents)citizenship[i]=String(where)
 notice(residents.length+' 名居民建立了'+nations[where].name)
}
function communityInfo(k){
 const n=nations[k],counts={}
 for(let i in objects)if(folk.includes(objects[i])&&homeCountry(i)===k)counts[objects[i]]=(counts[objects[i]]||0)+1
 return '<article>创始人群 · '+(n.community||n.founder||'未指定')+'<br>'+Object.entries(counts).map(([t,c])=>safe(t)+' '+c).join('　')+'</article>'
}

function log(s){events.unshift('第 '+day+' 天　'+s);events.length=Math.min(40,events.length)}
function dist(i,j){return Math.hypot(i%N-j%N,F(i/N)-F(j/N))}
function nearby(i){let best=16,id;for(let k in nations)for(let q in nations[k].posts){if(objects[q]!=='房屋'||zone[i]!==zone[q])continue;let d=dist(q,i);if(d<best){id=k;best=d}}for(let k in nations){let d=dist(i,k);if(d<best&&objects[k]==='城堡'&&zone[k]===zone[i]){best=d;id=k}}return id}
function found(i,founder='人'){
if(nations[i]||!space(i,'城堡'))return
let n=Object.keys(nations).length
nations[i]={founder,community:ancestry[founder]||'',name:('岚溪 云泽 赤岩 苍松 玄月 金沙 碧海 星野'.split(' ')[n%8])+(n>=8?n:''),color:'hsl('+n*137+' 85% 70%)',born:day,food:25}
objects[i]='城堡';urbanDirty=true;log(nations[i].name+' 建立聚落');return true}
function census(){
let counts={},pops={},total=0,fauna=0
for(let k in nations){if(objects[k]!=='城堡'){log(nations[k].name+' 灭亡');delete nations[k]}else pops[k]={人口:0,房屋:0,农田:0,建筑:0}}
for(let [i,v] of Object.entries(objects)){
counts[v]=(counts[v]||0)+1
if(beasts.includes(v))fauna++
if(folk.includes(v))total++
if(folk.includes(v)||build.includes(v)){let a=pops[homeCountry(i)];if(a){if(folk.includes(v))a.人口++;else{a.建筑++;if(v==='农田'||v==='房屋')a[v]++}}}}
return {counts,pops,total,fauna}}
// 四邻域连通分量。只有海岸线改变才需要重新划分岛屿。
const zone=new Int32Array(N*N),queue=new Int32Array(N*N)
let islands=[],shore=true,changed=true,fullUntil=0
const types=new Map([flora,beasts,folk,build,water].flatMap((xs,k)=>xs.map(t=>[t,k])))
function divide(){
 territoryVersion++;
 zone.fill(0); islands=[{area:0,max:[0,0,0,0,0]}]
 for(let start=0;start<h.length;start++){
  if(h[start]<=0){islands[0].area++;continue}
  if(zone[start])continue
  const id=islands.length
  let n=1;queue[0]=start;zone[start]=id
  for(let ptr=0;ptr<n;ptr++){
   let p=queue[ptr]
   for(let j of [p-1,p+1,p-N,p+N]){
    if(h[j]>0&&!zone[j]&&Math.abs(j%N-p%N)<2){zone[j]=id;queue[n++]=j}
   }
  }
  islands.push({area:n,max:[Math.min(210,F(n/16)),Math.min(100,F(n/40)),Math.min(140,F(n/24)),Math.min(150,F(n/20)),0]})
 }
 islands[0].max[4]=Math.min(120,F(islands[0].area/80));shore=false
}
let totalUsed=0
function recount(){
 for(let i in roaming)if(!folk.includes(objects[i]))delete roaming[i]
 for(let i in citizenship)if(!folk.includes(objects[i])||!nations[citizenship[i]])delete citizenship[i]
 if(shore)divide()
 for(let a of islands)a.used=[0,0,0,0,0]
 totalUsed=0
 for(let i in objects){
  let t=objects[i],k=types.get(t),a=islands[zone[i]]
  if(k===undefined)continue
  if(k===2){a.used[k]++;continue}
  if(a.used[k]>=a.max[k]||totalUsed>=1200){delete objects[i];continue}
  a.used[k]++;totalUsed++
 }
 changed=false
}
function space(i,t){
 const a=islands[zone[i]],k=types.get(t)
 if(k===2&&a&&h[i]>0){a.used[2]++;return true}
 if(!a||totalUsed>=1200||a.used[k]>=a.max[k])return false
 a.used[k]++;totalUsed++;return true
}
function place(i,t){
 if(folk.includes(t)&&objects[i]&&!flora.includes(objects[i]))return false
 if(types.get(objects[i])===types.get(t)||space(i,t)){delete roaming[i];delete citizenship[i];objects[i]=t;return true}
 fullUntil=performance.now()+1800;return false
}
function capacity(){
 const rows=islands.slice(1).map((a,i)=>[a,i+1]).sort((a,b)=>b[0].area-a[0].area)
 return '<p>🐟 水生 '+islands[0].used[4]+' / '+islands[0].max[4]+'　🌐 非居民 '+totalUsed+' / 1200</p>'+rows.slice(0,40).map(([a,i])=>'<article><button onclick="focusAt('+zone.indexOf(i)+')">🏝️ 岛 '+i+'</button> '+a.area+' 格<br>'+['🌲 植物','🐾 动物','👤 居民','🏠 建筑'].map((v,k)=>v+' '+a.used[k]+(k===2?' · 不限':'/'+a.max[k])).join('　')+'</article>').join('')
}

// Resolve the crossing in one turn. A person never occupies a water tile.
function crossWater(i,step){
 if(!isPerson(objects[i])||h[i]<=0||![1,-1,N,-N].includes(step))return false
 for(let d=1;d<=3;d++){
  const j=i+d*step
  if(j<0||j>=h.length||(Math.abs(step)===1&&F(j/N)!==F(i/N)))return false
  if(h[j]<=0)continue
  if(d===1||objects[j])return false
  if(zone[i]!==zone[j]){
   const dest=islands[zone[j]]
   if(!dest)return false
   islands[zone[i]].used[2]--
   dest.used[2]++
  }
  moveResident(i,j,ancestry[objects[i]]||citizenship[i]?homeCountry(i):null)
  return true
 }
 return false
}
// Resource sites are separate from occupants, so a moving animal cannot erase ownership.
let relations={},sites={}
const resources=['矿脉','野麦田','栖息地']
Object.assign(icons,{矿脉:'💎',野麦田:'🌾',栖息地:'🐾'})
tabs.push('资源');groups.push(resources)
function initFunds(n){n.gold??=36;n.ore??=0;n.hired??=0}
function addSite(i,kind,automatic=false){
 if(h[i]<=0||sites[i]||Object.keys(sites).length>=96)return
 if(Object.keys(sites).some(k=>dist(k,i)<5))return
 sites[i]={kind,owner:'',automatic}
}
function locateSites(){
 for(let [k,s] of Object.entries(sites)){
  if(h[k]<=0){delete sites[k];continue}
  if(!nations[s.owner]||zone[s.owner]!==zone[k])s.owner=''
 }
 let herds=[],crops=[]
 for(let [i,t] of Object.entries(objects)){
  if(t==='矿场')addSite(+i,'矿脉',true)
  if(beasts.includes(t)&&!water.includes(t))herds.push(+i)
  if(t==='农田'||t==='花')crops.push(+i)
 }
 for(const [kind,list] of [['栖息地',herds],['野麦田',crops]]){
  const bins=new Map()
  for(let i of list){
   let bucket=zone[i]+'-'+F(i%N/10)+'-'+F(i/N/10)
   if(!bins.has(bucket))bins.set(bucket,[])
   bins.get(bucket).push(i)
  }
  for(let points of bins.values())if(points.length>=5)addSite(points[F(points.length/2)],kind,true)
 }
}
function middle(a,b,f=.5){
 return idx(Math.round((a%N)*(1-f)+(b%N)*f),Math.round(F(a/N)*(1-f)+F(b/N)*f))
}
function migrate(from,to){
 let source=Object.keys(objects).find(i=>isPerson(objects[i])&&homeCountry(i)===from)
 if(!source)return false
 for(let r=1;r<=5;r++)for(let off of [r,-r,r*N,-r*N]){
  let j=+to+off
  if(h[j]>0&&!objects[j]&&nearby(j)===to&&dist(j,to)<=5){
   moveResident(source,j,to);return true
  }
 }
 return false
}
function exchange(link,pops){
 const {a,b}=link
 for(let [src,dst] of [[a,b],[b,a]]){
  let seller=nations[src],buyer=nations[dst],message=''
  const foodDiff=seller.food-buyer.food
  if(foodDiff>=10&&seller.food>=12&&(buyer.gold>=4||buyer.ore>=2)){
   seller.food-=6;buyer.food+=6
   if(buyer.ore>=2&&seller.ore<buyer.ore){buyer.ore-=2;seller.ore+=2;message='6 粮换 2 矿'}
   else if(buyer.gold>=4){buyer.gold-=4;seller.gold+=4;message='6 粮换 4 金'}
   else{buyer.ore-=2;seller.ore+=2;message='6 粮换 2 矿'}
  }else if(seller.ore>=buyer.ore+4&&buyer.gold>=6){
   seller.ore-=2;buyer.ore+=2;buyer.gold-=6;seller.gold+=6;message='2 矿换 6 金'
  }else if(pops[src].人口>pops[dst].人口+2&&buyer.gold>=8&&buyer.food>=8&&pops[dst].人口<3+pops[dst].房屋*3&&migrate(src,dst)){
   buyer.gold-=8;seller.gold+=8;buyer.hired++;message='1 名居民迁居受雇，支付 8 金'
  }
  if(message){
   link.last=day;link.count++;link.note=seller.name+' → '+buyer.name+' · '+message
   log(link.note);return true
  }
 }
 return false
}
function diplomacy(pops){
 locateSites()
 const ids=Object.keys(nations)
 for(let k of ids){
  let n=nations[k];initFunds(n)
  n.gold=Math.min(9999,n.gold+1+F(pops[k].人口/6))
  for(let s of Object.values(sites))if(s.owner===k){
   if(s.kind==='矿脉')n.ore=Math.min(999,n.ore+3)
   else n.food=Math.min(999,n.food+(s.kind==='野麦田'?6:4))
  }
 }
 for(let [key,r] of Object.entries(relations)){
  if(!nations[r.a]||!nations[r.b]||zone[r.a]!==zone[r.b]||(r.mode==='war'&&!sites[r.point]))delete relations[key]
 }
 const busy=new Set(Object.values(relations).filter(r=>r.mode==='war').map(r=>r.point))
 for(let x=0;x<ids.length;x++)for(let y=x+1;y<ids.length;y++){
  let a=ids[x],b=ids[y],A=nations[a],B=nations[b],key=a+'-'+b,L=dist(a,b)
  if(zone[a]!==zone[b]||L>60)continue
  let r=relations[key]??={a,b,mode:'peace',count:0,until:0,point:middle(a,b)}
  const demand=(k,s)=>s.kind==='矿脉'?nations[k].ore<12+pops[k].人口:nations[k].food<35+pops[k].人口*2
  if(r.mode!=='war'&&day>=r.until&&cfg.战争&&pops[a].人口&&pops[b].人口){
   const target=Object.keys(sites).find(i=>!sites[i].owner&&!busy.has(+i)&&zone[i]===zone[a]&&dist(i,a)<L&&dist(i,b)<L&&dist(i,a)+dist(i,b)<=L+8&&demand(a,sites[i])&&demand(b,sites[i]))
   let allowed=target!==undefined
   if(allowed&&sameCommunity(A,B)){
    if(day<(r.nextDispute||0))allowed=false
    else{r.nextDispute=day+360;allowed=R()<.02}
   }
   if(allowed){
    Object.assign(r,{point:+target,mode:'war',score:0,round:0,raid:false,note:'双方抵达争夺区'})
    busy.add(+target);log(A.name+' 与 '+B.name+' 争夺'+sites[target].kind)
   }
  }
  if(r.mode==='war'){
   if(!cfg.战争)continue
   const power=(n,k)=>Math.sqrt(pops[k].人口)*3+Math.min(n.ore,15)*.4+Math.min(n.food,30)*.1+R()*9
   const advantage=power(A,a)-power(B,b)
   r.score+=Math.sign(advantage)*(Math.abs(advantage)>5?2:1);r.round++
   for(let n of [A,B]){n.food=Math.max(0,n.food-2);n.ore=Math.max(0,n.ore-1)}
   const win=r.score>=0?a:b,lose=win===a?b:a,W=nations[win],D=nations[lose]
   if(!r.raid&&Math.abs(r.score)>=4&&R()<.65){
    r.raid=win;r.front=middle(r.point,lose,.72)
    const loot=[]
    for(let [item,label] of [['food','粮'],['ore','矿'],['gold','金']]){
     let amount=F(D[item]*.35);D[item]-=amount;W[item]+=amount;loot.push(amount+label)
    }
    r.note=W.name+' 突入 '+D.name+'，夺得 '+loot.join(' ');log(r.note)
   }
   if(Math.abs(r.score)>=8||r.round>=12){
    let site=sites[r.point]
    site.owner=r.score===0?(R()<.5?a:b):win
    r.mode='truce';r.until=day+50;r.note=nations[site.owner].name+' 获得'+site.kind;log(r.note)
   }
  }else if(day>=r.until){
   r.point=middle(a,b)
   if(cfg.贸易&&exchange(r,pops))r.mode='trade'
   else if(!cfg.贸易||!r.last||day-r.last>=40)r.mode='peace'
  }
 }
 for(let [i,s] of Object.entries(sites)){
  if(s.owner||busy.has(+i))continue
  const near=ids.filter(k=>zone[k]===zone[i]&&dist(k,i)<=14)
  if(near.length===1&&!ids.some(k=>k!==near[0]&&zone[k]===zone[i]&&dist(k,i)<25))s.owner=near[0]
 }
}
function diplomacyPanel(){
 let rows=[]
 for(let r of Object.values(relations)){
  if(!nations[r.a]||!nations[r.b])continue
  if(r.mode==='peace'){
   if(sameCommunity(nations[r.a],nations[r.b]))rows.push('<article>友好 · '+safe(nations[r.a].name)+' / '+safe(nations[r.b].name)+'</article>')
   continue
  }
  const war=r.mode==='war'
  let heading=war?'⚔ 争夺'+(sites[r.point]?.kind||'资源'):r.mode==='trade'?'🏷 贸易点':'🕊 休战'
  rows.push('<article><button onclick="focusAt('+r.point+')">'+heading+' ⌖</button><br>'+safe(nations[r.a].name)+' / '+safe(nations[r.b].name)+'<br>'+(war?'第 '+r.round+' 回合 · 战线 '+r.score+'（正值为前者领先）':r.mode==='trade'?'累计 '+r.count+' 笔':'至第 '+r.until+' 天')+'<br>'+safe(r.note||'')+'</article>')
 }
 return (rows.join('')||'<p>在同一座岛放置两国和居民。两国都缺同一种资源时会争夺中间的产地，物资互补时自动通商。</p>')+'<strong>资源归属</strong><br>'+Object.entries(sites).map(([i,s])=>'<button onclick="focusAt('+i+')">'+icons[s.kind]+s.kind+' · '+safe(nations[s.owner]?.name||'无主')+'</button>').join('')
}
function drawEconomy(){
 for(let [i,s] of Object.entries(sites)){
  if(h[i]<=0)continue
  let x=i%N+.5,y=F(i/N)+.5
  ctx.save();ctx.translate(x,y);ctx.rotate(-angle)
  ctx.strokeStyle=nations[s.owner]?.color||'#fff4cd';ctx.lineWidth=1.5/z
  ctx.beginPath();ctx.arc(0,0,1.8,0,Math.PI*2);ctx.stroke()
  ctx.drawImage(sprite(s.kind==='矿脉'?'矿场':s.kind==='野麦田'?'农田':'鹿'),-1.35,-1.35,2.7,2.7)
  ctx.restore()
 }
 for(let r of Object.values(relations)){
  if(!nations[r.a]||!nations[r.b]||!['war','trade'].includes(r.mode))continue
  const war=r.mode==='war',p=war&&r.raid?r.front:r.point
  for(let k of [r.a,r.b]){
   ctx.save();ctx.strokeStyle=war?'#ff664a':'#ffdd68';ctx.lineWidth=2/z
   ctx.setLineDash([4/z,4/z]);ctx.beginPath();ctx.moveTo(k%N+.5,F(k/N)+.5);ctx.lineTo(p%N+.5,F(p/N)+.5);ctx.stroke()
   let f=war?.83:((day%10)/10),x=(k%N)*(1-f)+p%N*f+.5,y=F(k/N)*(1-f)+F(p/N)*f+.5
   ctx.translate(x,y);ctx.rotate(-angle);ctx.fillStyle=nations[k].color;ctx.fillRect(-1,-2,2,.4);ctx.drawImage(sprite('人'),-1,-1.6,2,2);ctx.restore()
  }
  ctx.save();ctx.translate(p%N+.5,F(p/N)+.5);ctx.rotate(-angle);ctx.scale(1/z,1/z)
  ctx.fillStyle=war?'#aa3034':'#006359';ctx.fillRect(-29,-30,58,20);ctx.font='bold 12px system-ui';ctx.fillStyle='white';ctx.fillText(war?(r.raid?'突袭':'交战'):'贸易点',0,-16);ctx.restore()
 }
}

let roaming={},districts={},realmRanks={},cityCache={},roads=[],lots={},levels={},urbanDirty=true
const styleNames=['木屋','砖瓦楼','石砌街楼','公寓楼','商务楼','玻璃大厦']
function levelOf(born){return 1+F(Math.max(0,day-born)/3600)}
function nearestHub(k,i){
 let hub=+k,d=dist(k,i)
 for(let p in nations[k]?.posts)if(objects[p]==='房屋'&&dist(p,i)<d){hub=+p;d=dist(p,i)}
 return hub
}
function layout(k){
 let cache=lots[k]
 if(cache&&cache.rev===territoryVersion)return cache
 let cells=[],streets=[],parcels=[]
 const centerX=k%N,centerY=F(k/N)
 for(let dx=-15;dx<=15;dx++)for(let dy=-15;dy<=15;dy++){
  let x=centerX+dx,y=centerY+dy,i=idx(x,y)
  if(x<0||y<0||x>=N||y>=N||dx*dx+dy*dy>225||h[i]<=0||zone[i]!==zone[k])continue
  cells.push(i)
  if(dx%6===0||dy%6===0)streets.push(i)
  else if(Math.abs(dx)%3===2&&Math.abs(dy)%3===2)parcels.push(i)
 }
 return lots[k]={cells,streets,parcels,rev:territoryVersion}
}
function urbanStats(){
 const prev=realmRanks;realmRanks={};cityCache={};levels={};roads=[];districts={}
 for(let k in nations){
  const list=cityData(k)
  let qualified=list.filter(t=>t.rank==='城市').length
  realmRanks[k]=qualified>=2?'国家':qualified===1?'城邦':'县城'
  if(prev[k]&&prev[k]!==realmRanks[k])log(nations[k].name+' · '+realmRanks[k])
  cityCache[k]=list
  for(let town of list){
   const plan=layout(+town.id)
   districts[town.id]={...town,residents:[],plan,k}
   roads.push({plan,color:nations[k].color,center:town.id})
  }
 }
 for(let i in objects){
  const t=objects[i]
  if(!folk.includes(t)&&t!=='房屋'&&t!=='城堡')continue
  const k=homeCountry(i),list=cityCache[k];if(!list)continue
  const town=list.reduce((a,b)=>dist(i,a.id)<dist(i,b.id)?a:b)
  if(folk.includes(t))districts[town.id].residents.push(+i)
  else levels[i]=town.level
 }
 urbanDirty=false
}
function chooseFree(list,k){
 if(!list.length)return
 const j=F(R()*list.length)
 for(let n=0;n<list.length;n++){
  const i=list[(j+n)%list.length]
  if(!objects[i]&&!sites[i]&&(!k||nearby(i)===k))return i
 }
}
function develop(){
 urbanStats()
 for(let town of Object.values(districts)){
  const {k,plan,residents,pop,houses,farms,id}=town,o=nations[k],city=o.cities[id]
  const beds=4+houses*4,limit=Math.min(48,Math.max(1,F(plan.cells.length/7)),beds)
  const crowded=pop>=limit
  city.stress=crowded?(city.stress||0)+10:0
  if(!crowded)for(let i of residents)delete roaming[i]
  if(pop&&o.food>=3&&(houses<Math.min(14,3+F(pop/4))||farms<Math.ceil((pop+4)/3))){
   let where=chooseFree(plan.parcels,k)
   if(where!==undefined&&space(where,'房屋')){
    const field=farms<Math.ceil((pop+4)/3)&&(houses>0||farms===0)
    objects[where]=field?'农田':'房屋';o.food-=3
   }
  }
  if(cfg.繁殖&&!crowded&&o.food>=5&&pop<48){
   const where=chooseFree(plan.cells,k)
   if(where!==undefined){objects[where]=o.founder||'人';citizenship[where]=k;o.food-=5}
  }
  if(city.stress>=40&&pop>1){
   const away=residents.filter(i=>roaming[i])
   if(away.length<Math.max(1,pop-limit+1)){
    const person=residents.find(i=>!roaming[i])
    if(person!==undefined)roaming[person]=day
   }
   if(away.length&&city.stress>=80){
    let dest=Object.values(districts).find(q=>q.k===k&&q.id!==id&&q.pop<4+4*q.houses)
    if(dest){
     const j=chooseFree(dest.plan.cells,k)
     if(j!==undefined){moveResident(away[0],j,k);delete roaming[j];log(o.name+' 居民迁往 '+dest.name);continue}
    }
    if(!cfg.建国||day%40!==0)continue
    // Look for a vacant, connected site beyond all existing city centers.
    for(let n=0;n<400;n++){
     const j=F(R()*h.length)
     if(h[j]<=0||zone[j]!==zone[id]||objects[j]||nearby(j)||cityCache[k].some(t=>dist(t.id,j)<=1000))continue
     let landing=[j+1,j-1,j+N,j-N].find(i=>h[i]>0&&!objects[i]&&dist(j,i)===1)
     if(landing===undefined||layout(j).cells.length<15||!space(j,'房屋'))continue
     o.posts??={};o.posts[j]=true;objects[j]='房屋'
     moveResident(away[0],landing,k);delete roaming[landing];log(o.name+' 的外迁居民建立新县城');break
    }
   }
  }
 }
}
function urbanName(k){
 return realmRanks[k]==='国家'&&regions[k]?.area>5000?'巨型国家':realmRanks[k]||'县城'
}
function drawStreets(){
 if(z<1.6)return
 for(let {plan,center,color} of roads){
  if(!objects[center]||Math.abs(center%N-x0)+Math.abs(F(center/N)-y0)>(c.width+c.height)/z+32)continue
  ctx.fillStyle='#ddc895ae'
  for(let i of plan.streets)if(h[i]>0)ctx.fillRect(i%N+.08,F(i/N)+.08,.84,.84)
  ctx.fillStyle=color;ctx.globalAlpha=.12
  for(let i of plan.cells)if(h[i]>0)ctx.fillRect(i%N,F(i/N),1,1)
  ctx.globalAlpha=1
 }
}
const buildings=new Map()
function tower(level){
 if(buildings.has(level))return buildings.get(level)
 const s=document.createElement('canvas'),floors=Math.min(16,level+1)
 s.width=20;s.height=8+floors*4
 const g=s.getContext('2d'),l=Math.min(level,6)
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 const body=['','','#b97556','#b9aa88','#d1dbdf','#6685a6','#4fa7c7'][l]
 const dark='#25374c'
 rect(1,5,18,s.height-5,dark);rect(2,5,13,s.height-6,body);rect(15,5,3,s.height-6,'#425978')
 for(let y=7;y<s.height-3;y+=4){
  rect(2,y-1,16,1,'#37526a')
  for(let x=3;x<15;x+=4)rect(x,y,l>=5?3:2,3,l>=5?(x===7?'#d5fbff':'#87def8'):(x===3?'#ffdc72':'#36547d'))
  rect(16,y,1,3,'#65a1b0')
 }
 if(l<4){for(let i=0;i<5;i++)rect(8-i*2,i+1,4+i*4,1,l===2?'#ab3b2b':'#465563')}
 else{rect(1,4,18,2,dark);rect(4,2,9,2,body);rect(12,0,1,4,dark);rect(12,0,1,1,'#ff6767')}
 rect(7,s.height-4,4,4,dark);rect(8,s.height-3,2,3,'#ffd278')
 buildings.set(level,s);return s
}

function tick(){
recount()
day++
modTick()
if(day%15===0)weather=cfg.自然天气&&R()<rain/100?'降雨':'晴朗'
let list=Object.entries(objects),grow=cfg.繁殖&&totalUsed<1200
for(let [key,t] of list){
let i=+key;if(objects[i]!==t)continue
let j=i+[1,-1,N,-N][F(R()*4)]
if(j<0||j>=N*N||Math.abs(j%N-i%N)>1)continue
let v=objects[j]
if(t==='火'){if(weather==='降雨'||R()<.28-heat*.012)delete objects[i];else if(cfg.火势蔓延&&v&&h[j]>0)objects[j]='火';continue}
if(beasts.includes(t)){
j=seekFood(i,t,j);v=objects[j]
if((h[j]<=0)!==water.includes(t))continue
let fed=enabledMods.has('food')&&extraFood.includes(v)
if(fed){delete objects[j];meals++}
if(cfg.捕食&&['狼','狐狸','熊','老虎','狮子','鲨鱼','鹰'].includes(t)&&beasts.includes(v)&&t!==v)delete objects[j]
if(!objects[j]){objects[j]=t;if(!grow||R()>(fed?.32:.002)||!space(j,t))delete objects[i]}
continue}
if(h[j]<=0){if(isPerson(t)&&(!citizenship[i]||roaming[i]||R()<.08))crossWater(i,j-i);continue}
if(flora.includes(t)&&!v&&grow&&R()<(1+heat/25)*(weather==='降雨'?.009:.001)&&space(j,t))objects[j]=t
if(folk.includes(t)){
let k=homeCountry(i)
if(!k&&cfg.建国&&!v&&Object.keys(nations).length<24){if(found(j,t))citizenship[i]=String(j);continue}
if(k&&!roaming[i]){
 const hub=nearestHub(k,i)
 if(dist(j,hub)>15&&dist(j,hub)>dist(i,hub))continue
 if(R()<.68)continue
}

if(!v)moveResident(i,j,k)}
}
if(day%10===0){let {pops}=census()
for(let k in nations){let a=pops[k],o=nations[k];o.food=Math.min(999,Math.max(0,o.food+3+a.农田*3-a.人口))
}
develop()
diplomacy(pops)}}
function redo(){if(future.length){stack.push(state());load(future.pop())}}
function time(n){rate=n;paused=false;clockUI()}
function clockUI(){$('pause').textContent=paused?'▶ 继续':'Ⅱ 暂停';buttons('rates',[1,2,5,10,50].map(n=>n+'×'),paused?-1:[1,2,5,10,50].indexOf(rate),i=>time([1,2,5,10,50][i]))}
let selected='',editing=null,previousDetails=''
function safe(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
// Row-major terrain runs keep saves small even when most of the world is sea.
function packTerrain(){
 const runs=[]
 let start=0
 for(let i=1;i<=h.length;i++)if(h[i]!==h[start]){
  runs.push((i-start)*16+h[start]+3);start=i
 }
 return runs
}
function unpackTerrain(runs){
 const map=new Int8Array(N*N);let p=0
 for(let n of runs){let length=F(n/16);map.fill(n%16-3,p,p+length);p+=length}
 if(p!==N*N)throw Error('地图尺寸错误')
 return map
}
let territoryVersion=0,territoryKey='',regions={},posting=''
const owner=new Uint8Array(N*N)
function claimLand(){
 const ids=Object.keys(nations),seeds=[]
 ids.forEach((k,index)=>{
  seeds.push([+k,index+1])
  for(let p in nations[k].posts){
   if(objects[p]!=='房屋'){delete nations[k].posts[p];continue}
   seeds.push([+p,index+1])
  }
 })
 const stamp=territoryVersion+'|'+JSON.stringify(seeds)+'|'+ids.map(k=>realmRanks[k]).join(',')
 if(stamp===territoryKey)return
 territoryKey=stamp;owner.fill(0);regions={}
 for(let k of ids)regions[k]={area:0,seats:[+k],parts:[],border:new Path2D()}
 let length=0
 for(let [i,c] of seeds)if(!owner[i]&&h[i]>0){owner[i]=c;queue[length++]=i}
 for(let ptr=0;ptr<length;ptr++){
  const p=queue[ptr],c=owner[p]
  regions[ids[c-1]].area++
  for(let j of [p-1,p+1,p-N,p+N])if(h[j]>0&&!owner[j]&&Math.abs(j%N-p%N)<2){
   owner[j]=c;queue[length++]=j
  }
 }
 for(let k of ids){
  const a=regions[k];if(a.area<=5000||realmRanks[k]!=='国家')continue
  const count=Math.min(8,Math.ceil(a.area/5000))
  for(let p in nations[k].posts)if(a.seats.length<count&&a.seats.every(j=>dist(j,p)>1000))a.seats.push(+p)
  const c=ids.indexOf(k)+1
  while(a.seats.length<count){
   let pick=-1,best=-1
   for(let j=0;j<length;j+=Math.max(1,F(length/30000))){
    let p=queue[j];if(owner[p]!==c)continue
    let d=Infinity
    for(let i of a.seats)d=Math.min(d,dist(i,p))
    if(d>best){best=d;pick=p}
   }
   if(best<=0)break
   a.seats.push(pick)
  }
  a.parts=a.seats.map((seat,i)=>({seat,name:['京畿','海岚','青松','苍山','锦河','白石','云川','南星'][i]+'省',area:0}))
 }
 for(let i=0;i<length;i++){
  let p=queue[i],r=regions[ids[owner[p]-1]]
  if(r.parts.length)nearestPart(r,p).area++
  const x=p%N,y=F(p/N),c=owner[p],path=r.border
  if(owner[p-1]!==c||x===0){path.moveTo(x,y);path.lineTo(x,y+1)}
  if(owner[p+1]!==c||x===N-1){path.moveTo(x+1,y);path.lineTo(x+1,y+1)}
  if(owner[p-N]!==c){path.moveTo(x,y);path.lineTo(x+1,y)}
  if(owner[p+N]!==c){path.moveTo(x,y+1);path.lineTo(x+1,y+1)}
 }
}
function nearestPart(r,i){return r.parts.reduce((a,b)=>dist(i,b.seat)<dist(i,a.seat)?b:a)}
function startPost(){
 posting=selected;showPanel(page);active=true;group=-1;m=1;item='设立聚落';ui()
}
function establish(i){
 const n=nations[posting]
 if(!n||h[i]<=0||objects[i])return notice('请点选无物件的陆地')
 if(!space(i,'房屋'))return notice('该岛建筑容量不足')
 n.posts??={};n.posts[i]=true;objects[i]='房屋'
 const t=cityData(posting).find(t=>t.id===String(i))
 notice(t?'建立新县城':'距最近中心未超过 1,000 格，已归入辖区')
}
function cityData(k){
 const country=nations[k],cities=country.cities??={}
 cities[k]??={name:country.name+'镇',born:country.born}
 const local=Object.keys(objects).filter(i=>(folk.includes(objects[i])||build.includes(objects[i]))&&homeCountry(i)===k)
 const centers=[String(k)]
 for(const id of [...Object.keys(cities),...Object.keys(country.posts||{}),...local]){
  if(centers.includes(id)||objects[id]!=='房屋'||!local.includes(id))continue
  if(centers.every(p=>dist(id,p)>1000)){
   if(!cities[id]){
    country.serial=(country.serial||0)+1
    cities[id]={name:'新镇'+country.serial,born:day}
   }
   centers.push(id)
  }else delete cities[id]
 }
 for(let id of Object.keys(cities))if(!centers.includes(id))delete cities[id]
 const data=centers.map(id=>({id,name:cities[id].name,pop:0,houses:0,farms:0,buildings:0,inner:0,outer:0}))
 for(let i of local){
  let a=data.reduce((a,b)=>dist(i,b.id)<dist(i,a.id)?b:a)
  if(folk.includes(objects[i]))a.pop++
  else {a.buildings++;if(objects[i]==='房屋'){a.houses++;if(i!==a.id){if(dist(i,a.id)<=500)a.inner++;else a.outer++}}if(objects[i]==='农田')a.farms++}
 }
 for(let t of data){
  t.footprint=layout(+t.id).cells.length
  t.rank=t.pop>=20&&t.footprint>=15?'城市':'县城'
  t.level=levelOf(cities[t.id].born)
  t.next=3600-(day-cities[t.id].born)%3600
 }
 return data
}
function townRow(t,k){
 return '<article><button onclick="focusAt('+t.id+')">⌖ '+safe(t.name)+'</button>'+t.rank+(t.id===k?(realmRanks[k]==='国家'?' · 首都 ':' · 中心 '):'')+'<button onclick="editName('+t.id+')">改名</button><br>居民 '+t.pop+'　住宅 '+t.houses+'　农田 '+t.farms+'<br>等级 '+t.level+' · '+styleNames[Math.min(5,t.level-1)]+' · '+t.footprint+' 格<br>下一级还有 '+t.next+' 天'+'<br>辖区住宅 '+t.inner+'　外围住宅 '+t.outer+'</article>'
}
function administrativePanel(k){
 const r=regions[k],towns=cityData(k)
 let text='<br>国土 '+r.area.toLocaleString()+' 格 · '+urbanName(k)+'<br><button onclick="startPost()">🏘 设立聚落</button>'
 if(!r.parts.length)return text+towns.map(t=>townRow(t,k)).join('')
 for(let p of r.parts){
  const local=towns.filter(t=>nearestPart(r,+t.id)===p)
  const capital=local.sort((a,b)=>dist(a.id,p.seat)-dist(b.id,p.seat))[0]
  text+='<article><b>'+p.name+'</b> · '+p.area+' 格<br><button onclick="focusAt('+(capital?.id??p.seat)+')">省会 · '+(capital?safe(capital.name):p.name+'府')+'</button></article>'
  text+=local.map(t=>townRow(t,k)).join('')||'<small>省府驻地 · 暂无独立城镇</small>'
 }
 return text
}

function chooseNation(k){selected=String(k||'');editing=null;refresh();$('side').scrollTop=0}
function editName(id){
 const n=nations[selected]
 if(!n)return
 editing={id};keys={}
 $('editName').hidden=false
 const field=$('newName')
 field.value=id?n.cities[id].name:n.name
 $('nameLabel').textContent=id?'修改城镇名称':'修改名称'
 field.focus();field.select()
}
function closeName(){
 editing=null;$('editName').hidden=true;$('newName').blur()
}
function commitName(){
 if(!editing)return
 const name=$('newName').value.trim(),n=nations[selected]
 if(!name){$('nameLabel').textContent='请输入名称';return}
 const target=editing.id?n?.cities?.[editing.id]:n
 if(target&&target.name!==name){
  remember();log(target.name+' 更名为 '+name);target.name=name
 }
 closeName();refresh()
}
function countryPanel(pops){
 claimLand()
 if(!nations[selected])selected=''
 if(!selected)return '<small>流浪者 '+Object.keys(roaming).length+' · 2 座城市才能建国</small><br>'+ (Object.keys(nations).map(k=>{
  const n=nations[k],a=pops[k],towns=cityData(k)
  return '<article><button onclick="chooseNation('+k+')">🏰 '+safe(n.name)+'　›</button> '+urbanName(k)+' · '+regions[k].area+' 格<br>'+towns.filter(t=>t.rank==='城市').length+' 城市　'+towns.filter(t=>t.rank==='县城').length+' 县城<br>人口 '+a.人口+'　建筑 '+a.建筑+'　粮食 '+n.food+'<br>金币 '+(n.gold??36)+'　矿石 '+(n.ore??0)+'</article>'
 }).join('')||'<p>暂无聚落。选择「文明」放置人类或城堡。</p>')
 const k=selected,n=nations[k],a=pops[k]
 return '<button onclick="chooseNation(0)">‹ 全部聚落</button><article><b>'+safe(n.name)+'</b> <button onclick="editName(0)">✎ 改名</button><br>建立 '+(day-n.born)+' 天　人口 '+a.人口+'　粮食 '+n.food+'<br>金币 '+(n.gold??36)+'　矿石 '+(n.ore??0)+'　累计雇员 '+(n.hired||0)+'<br>建筑 '+a.建筑+'　住宅 '+a.房屋+'　农田 '+a.农田+'</article>'+
 administrativePanel(k)
}

function showPanel(s){closeName();selected='';page=page===s?'':s;$('climate').hidden=page!=='气候';$('side').hidden=!page;$('title').textContent=page;refresh()}
function focusAt(i){x0=i%N;y0=F(i/N);z=Math.max(10,z);showPanel(page)}
function refresh(){
if(!pts.size&&(changed||page==='生物'))recount()
$('toast').textContent=performance.now()<noticeUntil?noticeText:performance.now()<fullUntil?'已达容量上限 · 请扩地或清除部分物件':''
let {counts,pops,total,fauna}=census(),y=day-1
if(!pts.size||!Object.keys(cityCache).length)urbanStats()
$('info').textContent='第 '+(1+F(y/360))+' 年 '+(1+F(y%360/30))+' 月 '+(1+y%30)+' 日 '+['🌱 春','☀️ 夏','🍂 秋','❄️ 冬'][F(y%360/90)]+' · '+weather
$('stats').textContent='人口 '+total+'　国家 '+Object.values(realmRanks).filter(v=>v==='国家').length+'　城邦 '+Object.values(realmRanks).filter(v=>v==='城邦').length+'　动物 '+fauna
$('mini').hidden=!cfg.小地图
let g2=$('mini').getContext('2d');g2.drawImage(land,0,0,132,132);g2.strokeStyle='white';g2.strokeRect(x0*132/N-4,y0*132/N-4,8,8)
let html=page==='生物'?capacity():''
if(page==='国家'||page==='统计'){
 html='<button onclick="splitBrush()">🚩 画选分治</button><button onclick="showPanel(page);houseTool()">🏠 盖房</button>'+countryPanel(pops)
 if(selected)html+=communityInfo(selected)
}
if(page==='生物'&&enabledMods.has('food'))html+='<p>动物进食 · 本次运行 '+meals+' 次</p>'
if(page==='生物'||(page==='统计'&&!selected)){for(let t of [...folk,...beasts,...flora,...build])if(counts[t]){let i=Object.keys(objects).find(k=>objects[k]===t);html+='<button onclick="focusAt('+i+')">'+icons[t]+' '+t+' · '+counts[t]+'</button>'}
if(page==='统计')html='<p>陆地 '+(N*N-islands[0].area)+' 格 · 总计 '+N*N+' 格</p>'+html}
if(page==='操作帮助')html='<p style="white-space:pre-line">'+helpText+'</p>'
if(page==='重建岛屿')html='<p>重新生成小岛？未保存的进度会丢失。</p><button onclick="showPanel(page)">取消</button><button class=on onclick="showPanel(page);init()">确认新岛</button>'
if(page==='外交')html=diplomacyPanel()
if(page==='日志')html=events.map(safe).join('<br>')||'世界尚无大事'
if(page==='设置')html=Object.keys(cfg).map(k=>'<button onclick="cfg[this.dataset.k]=!cfg[this.dataset.k];refresh()" data-k="'+k+'">'+k+' '+(cfg[k]?'✓':'关')+'</button>').join('')+'<p>设置在当前游戏期间生效</p>'
if(!editing&&previousDetails!==html){previousDetails=html;$('details').innerHTML=html}}

let heat=0,rain=35
function shot(){let a=document.createElement('a');a.download='山海绘境-'+day+'.png';a.href=c.toDataURL();a.click()}
let seen=new Set(),pts=new Map(),prev,hover,blocked=false
function paint([x,y]){
urbanDirty=true
if(m===1&&!item||stamp&&seen.size)return
if(item==='房屋'&&m===1){
 if(x>=0&&y>=0&&x<N&&y<N){
  let i=idx(x,y)
  if(!seen.has(i)&&h[i]>0&&!objects[i]){seen.add(i);changed=true;place(i,'房屋')}
 }
 return
}
if(item==='设立聚落'&&m===1){
 if(!seen.size&&x>=0&&x<N&&y>=0&&y<N){let i=idx(x,y);seen.add(i);establish(i)}
 return
}
let r=radii[m]-1
for(let a=F(x)-r;a<=F(x)+r;a++)for(let b=F(y)-r;b<=F(y)+r;b++){
if(a<0||b<0||a>=N||b>=N||!inBrush(a-F(x),b-F(y),r))continue
let i=idx(a,b);if(seen.has(i))continue;seen.add(i);let old=h[i];changed=true
if(item==='划定新国'&&m===1)continue
if(m===0){if(sites[i])delete sites[i];else if(objects[i])delete objects[i];else h[i]=-3}
else if(m===1){if(resources.includes(item)){if(a===F(x)&&b===F(y))addSite(i,item)}else if(item==='浅滩'||item==='陨石'){h[i]=item==='浅滩'?0:-2;delete objects[i]}
else if(item==='雷击'){if(h[i]>0)objects[i]='火'}
else if(item==='瘟疫'){if(folk.includes(objects[i])||beasts.includes(objects[i]))delete objects[i]}
else if(item==='平滑'){h[i]=Math.round([i,i+1,i-1,i+N,i-N].reduce((s,k)=>s+(h[k]??h[i]),0)/5);if(h[i]<=0)delete objects[i]}
else if(item==='排水'||item==='平整'){if(item==='平整'||h[i]<=0)h[i]=2;if(water.includes(objects[i]))delete objects[i]}
else if(item==='造林'){if(!objects[i]&&h[i]>0&&R()<.33)place(i,'松树')}
else if(extraFood.includes(item)){if(!objects[i]&&(h[i]<=0)===(item==='海藻')&&(r===0||a===F(x)&&b===F(y)||a%3===0&&b%3===0))place(i,item)}
else if(water.includes(item)){if(h[i]<=0)place(i,item)}
else if(item==='城堡'){if(h[i]>0&&!nearby(i)&&Object.keys(nations).length<24)found(i)}
else if(item==='陆地'){if(h[i]<=0){h[i]=2;delete objects[i]}}
else if(['浅海','深海','沙滩','高山','雪峰'].includes(item)){h[i]=({浅海:-1,深海:-3,沙滩:1,高山:7,雪峰:10})[item];if(h[i]<1)delete objects[i]}
else if(item==='雨'){if(objects[i]==='火')delete objects[i]}
else if(h[i]>0&&(r===0||a===F(x)&&b===F(y)||a%3===0&&b%3===0))place(i,item)}
else h[i]=Math.min(10,Math.max(-3,h[i]+(m===2?1:-1)*(sea?-1:1)))
if(objects[i]&&(h[i]<=0)!==(water.includes(objects[i])||objects[i]==='海藻'))delete objects[i]
if(h[i]<=0)delete sites[i];if(old!==h[i]){dirty=true;lx=Math.min(lx,a);hx=Math.max(hx,a);ly=Math.min(ly,b-1);hy=Math.max(hy,b+1)}if((old>0)!==(h[i]>0))shore=true
}}
function delta(x,y){return [(x*Math.cos(angle)+y*Math.sin(angle))/z,(y*Math.cos(angle)-x*Math.sin(angle))/z]}
function world([x,y]){let [u,v]=delta(x-innerWidth/2,y-innerHeight/2);return [x0+u,y0+v]}
function pan(x,y){let [u,v]=delta(x,y);x0=Math.max(0,Math.min(N,x0-u));y0=Math.max(0,Math.min(N,y0-v))}
function zoom(f){z=Math.max(Math.min(innerWidth,innerHeight)*.85/N,Math.min(72,z*f))}

let pendingTouch=null,strokeHistory=null
function startStroke(a){
 recount();seen.clear();prev=world(a)
 if(m!==1||item){strokeHistory={stack:stack.slice(),future};remember();paint(prev)}
}
function cancelTouchStroke(){
 pendingTouch=null
 if(strokeHistory){
  const snapshot=stack.at(-1)
  stack=strokeHistory.stack;future=strokeHistory.future
  if(snapshot)load(snapshot)
 }
 strokeHistory=null;seen.clear();blocked=true;hover=null
}
function transformPair(before,after,other){
 const ax=before[0]-other[0],ay=before[1]-other[1],bx=after[0]-other[0],by=after[1]-other[1]
 const d0=Math.hypot(ax,ay),d1=Math.hypot(bx,by)
 const anchor=world([(before[0]+other[0])/2,(before[1]+other[1])/2])
 if(Math.min(d0,d1)>8){
  angle+=Math.atan2(ax*by-ay*bx,ax*bx+ay*by)
  zoom(d1/d0)
 }
 const next=world([(after[0]+other[0])/2,(after[1]+other[1])/2])
 x0+=anchor[0]-next[0];y0+=anchor[1]-next[1];pan(0,0)
}
c.onpointerdown=e=>{
 if(modalOpen())return
 if(e.pointerId!==-1)c.setPointerCapture(e.pointerId)
 let a=[e.clientX,e.clientY];pts.set(e.pointerId,a)
 if(pts.size>1){if(!blocked)cancelTouchStroke();return}
 pendingTouch=null;strokeHistory=null;blocked=false
 if(active){seen.clear();if(e.pointerType==='touch')pendingTouch=a;else startStroke(a)}
}
c.onpointermove=e=>{
 let a=hover=[e.clientX,e.clientY],b=pts.get(e.pointerId);if(!b)return
 pts.set(e.pointerId,a)
 if(pts.size===2){transformPair(b,a,[...pts.values()].find(v=>v!==a));return}
 if(pendingTouch&&!blocked){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<5&&Math.hypot(a[0]-pendingTouch[0],a[1]-pendingTouch[1])<5)return
  startStroke(pendingTouch);pendingTouch=null
 }
if(blocked)return
if(!active)return pan(a[0]-b[0],a[1]-b[1])
let w=world(a),dx=w[0]-prev[0],dy=w[1]-prev[1],n=Math.ceil(Math.hypot(dx,dy)/Math.max(.5,(radii[m]-1)*.3))
for(let i=1;i<=n;i++)paint([prev[0]+dx*i/n,prev[1]+dy*i/n]);prev=w}
c.onpointercancel=c.onpointerup=e=>{
 if(!pts.has(e.pointerId))return
 if(e.type==='pointercancel')cancelTouchStroke()
 if(!blocked&&pendingTouch&&active)startStroke(pendingTouch)
 pendingTouch=null;strokeHistory=null;pts.delete(e.pointerId);if(!pts.size){if(item==='设立聚落'&&m===1&&!blocked){active=false;item='';ui()}if(!blocked&&active&&m===1&&item==='划定新国'&&e.type!=='pointercancel'){splitNation();active=false;item='';ui()}blocked=false;if(changed)recount()};if(e.pointerType==='touch')hover=null}
onkeydown=e=>{if(e.ctrlKey&&['z','y','s'].includes(e.key)){e.preventDefault();({z:undo,y:redo,s:save})[e.key]();return}
if(e.key==='F2'){e.preventDefault();shot()}
if(e.key==='Escape'&&!desktop){if(page)showPanel(page);$('hand').click()}
keys[e.key.toLowerCase()]=1;if(e.key.startsWith('Arrow'))e.preventDefault()}
onkeyup=e=>delete keys[e.key.toLowerCase()]
onblur=()=>keys={}
const colors=['106897','1388ad','21afc1','78ded2','f9da92','91ca58','71ba51','53a454','398665','636c65','83877a','a5a995','d4dae0','fffefa'].map(v=>parseInt(v,16)),bitmap=g.createImageData(N,N)
let lx=N,hx=-1,ly=N,hy=-1
function terrain(){
if(hx<0){lx=ly=0;hx=hy=N-1}ly=Math.max(0,ly);hy=Math.min(N-1,hy)
const d=bitmap.data
for(let y=ly;y<=hy;y++)for(let i=y*N+lx;i<=y*N+hx;i++){
let v=h[i],rgb=colors[v+3],p=i*4,l=((Math.imul(i,2654435761)>>>27)-15)*(v>0?.75:.24)+(v>h[i-N]?10:0)-(v>h[i+N]?15:0)
d[p]=(rgb>>16)+l;d[p+1]=((rgb>>8)&255)+l;d[p+2]=(rgb&255)+l;d[p+3]=255}
g.putImageData(bitmap,0,0,lx,ly,hx-lx+1,hy-ly+1);lx=ly=N;hx=hy=-1;dirty=false}
let last=0,acc=0
function draw(t){
if(t-last<15){requestAnimationFrame(draw);return}
let dt=Math.min(60,t-last);last=t
if(!modalOpen()&&!editing&&gate.hidden&&!paused&&!(active&&pts.size)){acc+=dt*rate;while(acc>=700){tick();acc-=700}}
let k=s=>keys[s]||0
pan((k('a')-k('d'))*dt*.4,(k('w')-k('s'))*dt*.4)
angle+=(k('arrowright')+k('arrowdown')-k('arrowleft')-k('arrowup'))*dt*.002
if(dirty)terrain()
if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
ctx.clearRect(0,0,c.width,c.height);ctx.save();ctx.translate(c.width/2,c.height/2);ctx.rotate(angle);ctx.scale(z,z);ctx.translate(-x0,-y0);ctx.imageSmoothingEnabled=false;ctx.drawImage(land,0,0)
ctx.fillStyle='#cfffff65'
for(let i=0;i<240;i++){let x=(i*79.32+t*.00035)%N,y=(i*46.73)%N;if(h[idx(x,y)]<0)ctx.fillRect(x,y,1+.6*Math.sin(i+t*.002),.12)}
ctx.textAlign='center'
drawStreets()
if(cfg.领土){
 claimLand()
 for(let [k,o] of Object.entries(nations)){
  ctx.strokeStyle=o.color;ctx.lineWidth=1.6/z;ctx.stroke(regions[k].border)
  if(z<3){ctx.fillStyle=o.color;ctx.fillRect(k%N-3/z,F(k/N)-3/z,7/z,7/z)}
  for(let p of regions[k].parts){
   ctx.save();ctx.translate(p.seat%N+.5,F(p.seat/N)+.5);ctx.rotate(-angle);ctx.scale(1/z,1/z)
   ctx.fillStyle='#203544db';ctx.fillRect(-29,10,58,18);ctx.fillStyle=o.color;ctx.font='12px system-ui';ctx.fillText(p.name,0,23);ctx.restore()
  }
 }
}

for(let [i,v] of Object.entries(objects)){if(Math.abs(i%N-x0)+Math.abs(F(i/N)-y0)>(c.width+c.height)/z+4)continue
let x=i%N+.5,y=F(i/N)+.5
ctx.save();ctx.translate(x,y);ctx.rotate(-angle);ctx.fillStyle='#17352b55';ctx.fillRect(-.8,0,1.6,.4);let size=v.startsWith('巨人')?2.9:2;if((v==='房屋'||v==='城堡')&&levels[i]>1){
 const model=tower(levels[i]),w=v==='城堡'?3:2.6,H=w*model.height/model.width
 ctx.drawImage(model,-w/2,.5-H,w,H)
}else ctx.drawImage(sprite(v),-size/2,-.79*size,size,size)
if(roaming[i]){ctx.fillStyle='#ff9933';ctx.fillRect(-.45,-2,.9,.35)}
if(citizenship[i]&&nations[citizenship[i]]){ctx.fillStyle=nations[citizenship[i]].color;ctx.fillRect(-.7,.35,1.4,.23)}ctx.restore()}
if(active&&item==='划定新国'&&pts.size){ctx.fillStyle='#ffdc5266';for(let i of seen)ctx.fillRect(i%N,F(i/N),1,1)}
if(active&&hover&&!blocked&&!modalOpen()){let [x,y]=world(hover);
if(item==='设立聚落'&&nations[posting]&&x>=0&&y>=0&&x<N&&y<N){
 const centers=Object.keys(nations[posting].cities||{[posting]:1})
 const distance=Math.min(...centers.map(i=>dist(i,idx(x,y))))
 const hint='距最近中心 '+distance.toFixed(1)+' 格 · '+(distance>1000?'独立聚落':distance<=500?'辖区':'外围')
 if($('tip').textContent!==hint)$('tip').textContent=hint
}
if(shape!=='圆形'&&!['设立聚落','房屋'].includes(item)){
 let r=radii[m]-1;ctx.fillStyle='#fff5'
 for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)if(inBrush(u,v,r))ctx.fillRect(F(x)+u,F(y)+v,1,1)
}else{ctx.beginPath();ctx.arc(F(x)+.5,F(y)+.5,['设立聚落','房屋'].includes(item)?.5:radii[m]-.5,0,7);ctx.strokeStyle='white';ctx.lineWidth=2/z;ctx.stroke()}}
drawEconomy()
if(cfg.国名)for(let [k,o] of Object.entries(nations)){ctx.save();ctx.translate(k%N+.5,F(k/N)-2);ctx.rotate(-angle);ctx.scale(1/z,1/z);ctx.font='bold 14px system-ui';ctx.fillStyle='#132635dc';let label=o.name+' · '+urbanName(k),len=ctx.measureText(label).width+16;ctx.fillRect(-len/2,-16,len,22);ctx.fillStyle=o.color;ctx.fillText(label,0,0);ctx.restore()}
ctx.restore()
requestAnimationFrame(draw)}
buttons('menus',['🏰 国家','⚔ 外交','🐾 生物','📊 统计','🌦️ 气候','📜 日志','⚙️ 设置'],-1,i=>showPanel(['国家','外交','生物','统计','气候','日志','设置'][i]))
// Pointer Lock only on mouse desktops. Dispatch virtual coordinates to the same game controls.
const gate=document.createElement('div'),cursor=document.createElement('div')
gate.id='entry';cursor.id='quill'
gate.innerHTML='<section><b>山海绘境</b><p>2048 × 2048 格 · 岛屿沙盒</p><p>滚轮缩放　左键绘制　右键平移<br>WASD 移动　方向键旋转<br>Esc 释放指针并暂停</p><button class="on">锁定指针并进入</button><p id="lockTip"></p></section>'
cursor.innerHTML='<svg width="29" height="33" viewBox="0 0 29 33"><path fill="#092032" stroke="#fff" stroke-width="1.6" d="M2 2L25 17L16 19L21 28L15 31L10 21L3 27Z"/><path fill="#66ffe3" d="M5 7L18 16L11 16L6 21Z"/><path fill="#ffc55c" d="M12 19L15 18L19 27L16 28Z"/></svg>'
const style=document.createElement('style')
style.textContent='html,body{overscroll-behavior:none}#entry{position:fixed;inset:0;background:#09203799;z-index:90;display:grid;place-items:center;text-align:center;line-height:1.8}#entry[hidden],#quill[hidden]{display:none}#entry section{padding:25px 36px;position:static}#quill{position:fixed;top:-2px;left:-2px;pointer-events:none;z-index:100;filter:drop-shadow(1px 2px 2px #092037aa)}#quill.pressed svg{scale:.83;transform-origin:top left}.aimed{outline:2px solid #66ffe3!important}#lockTip{max-width:280px;font-size:12px}'
document.head.append(style);document.body.append(gate,cursor)
const desktop=navigator.maxTouchPoints===0&&matchMedia('(any-pointer:fine)').matches&&!/Android|iPhone|iPad/.test(navigator.userAgent)
let locked=false,px=innerWidth/2,py=innerHeight/2,drag=null,aim=null,right=false
gate.hidden=!desktop;cursor.hidden=true
function failed(){
 if(locked)return
 $('lockTip').innerHTML='浏览器未允许锁定。可重试或使用兼容模式。<br><button>使用普通指针</button>'
 $('lockTip').querySelector('button').onclick=()=>gate.hidden=true
}
gate.querySelector('button').onclick=async()=>{try{await document.documentElement.requestPointerLock()}catch{failed()}}
document.addEventListener('pointerlockerror',failed)
document.addEventListener('pointerlockchange',()=>{
 locked=document.pointerLockElement===document.documentElement
 gate.hidden=locked;cursor.hidden=!locked;keys={};drag=null;right=false;pts.clear();blocked=false;hover=null
 aim?.classList.remove('aimed');aim=null;moveCursor(0,0)
})
function point(){return {pointerId:-1,clientX:px,clientY:py,pointerType:'mouse'}}
function slide(el){
 let r=el.getBoundingClientRect(),low=Number(el.min||0),high=Number(el.max||100)
 el.value=low+(high-low)*(px-r.left)/r.width
 el.dispatchEvent(new Event('input',{bubbles:true}))
}
function moveCursor(dx,dy){
 if(!locked)return
 px=Math.max(0,Math.min(innerWidth-1,px+dx));py=Math.max(0,Math.min(innerHeight-1,py+dy))
 cursor.style.transform='translate3d('+px+'px,'+py+'px,0)'
 const target=document.elementFromPoint(px,py),btn=target?.closest('button')
 if(aim!==btn){aim?.classList.remove('aimed');aim=btn;aim?.classList.add('aimed')}
 if(right)pan(dx,dy)
 else if(drag?.type==='range')slide(drag)
 else if(!modalOpen()&&!editing&&(drag===c||target===c))c.onpointermove(point())
 else hover=null
}
addEventListener('mousemove',e=>{if(locked)moveCursor(e.movementX,e.movementY)})
addEventListener('mousedown',e=>{
 if(!locked)return
 e.preventDefault();cursor.classList.add('pressed')
 let el=document.elementFromPoint(px,py)
 if(e.button===2){right=true;return}
 if(e.button!==0)return
 drag=el?.closest('button,input,canvas');if(editing&&!el?.closest('#editName')){drag=null;return}
 if(drag===$('newName')){drag.focus();drag.select()}
 else if(drag===c&&!editing&&!modalOpen())c.onpointerdown(point())
 else if(drag?.type==='range')slide(drag)
 else if(drag===$('mini')){let r=drag.getBoundingClientRect();x0=N*(px-r.left)/r.width;y0=N*(py-r.top)/r.height}
})
addEventListener('mouseup',e=>{
 if(!locked)return
 cursor.classList.remove('pressed')
 if(e.button===2){right=false;return}
 let el=drag;drag=null
 if(el===c)c.onpointerup(point())
 else if(el&&el===document.elementFromPoint(px,py)?.closest('button'))el.click()
 moveCursor(0,0)
})
addEventListener('contextmenu',e=>{if(locked)e.preventDefault()})
function focusZoom(f,x,y){
 const a=world([x,y]);zoom(f);let b=world([x,y])
 x0+=a[0]-b[0];y0+=a[1]-b[1];pan(0,0)
}
addEventListener('wheel',e=>{
 let x=locked?px:e.clientX,y=locked?py:e.clientY,el=document.elementFromPoint(x,y)
 if(!gate.hidden||editing){e.preventDefault();return}
 if(!e.ctrlKey&&!e.metaKey&&el!==c){
  if(!locked)return
  e.preventDefault()
  let row=el?.closest('#items,#tools,#cats')
  if(row)row.scrollLeft+=e.deltaX||e.deltaY
  else el?.closest('section')?.scrollBy(0,e.deltaY)
  return
 }
 e.preventDefault();focusZoom(Math.exp(-Math.max(-2,Math.min(2,e.deltaY*(e.deltaMode?0.045:e.ctrlKey?.009:.0015)))),x,y)
},{capture:true,passive:false})
addEventListener('keydown',e=>{
 if(editing){
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();commitName()}
  if(e.key==='Escape')closeName()
  e.stopImmediatePropagation();return
 }
 if((e.ctrlKey||e.metaKey)&&['+','=','-','0','Add','Subtract'].includes(e.key)){
  e.preventDefault();e.stopImmediatePropagation()
  if(gate.hidden){if(e.key==='0')home();else focusZoom(['-','Subtract'].includes(e.key)?.82:1/.82,locked?px:innerWidth/2,locked?py:innerHeight/2)}
 }else if(!gate.hidden)e.stopImmediatePropagation()
},true)
let pinch=1,previousRotation=0
for(let name of ['gesturestart','gesturechange','gestureend'])addEventListener(name,e=>{
 e.preventDefault();if(name==='gesturestart'){pinch=1;previousRotation=0}
 if(name==='gesturechange'&&!pts.size&&e.scale&&gate.hidden&&!modalOpen()){zoom(e.scale/pinch);pinch=e.scale;const rotation=e.rotation||0;angle+=(rotation-previousRotation)*Math.PI/180;previousRotation=rotation}
},{passive:false})

startMods();init();clockUI();refresh();setInterval(refresh,350);requestAnimationFrame(draw)
