const $=id=>document.getElementById(id),ctx=c.getContext('2d'),N=480,R=Math.random,F=Math.floor,idx=(x,y)=>F(y)*N+F(x),land=document.createElement('canvas'),g=land.getContext('2d')
land.width=land.height=N
let h,objects,mountain,day,stack=[],x0,y0,z,angle,active=false,m=1,item='',radii=[2,2,2,2],sea=false,paused=false,rate=1,keys={},dirty=true
const icons={陆地:'🟩',浅海:'🌊',深海:'🌀',沙滩:'🏝️',高山:'⛰️',雪峰:'🏔️',松树:'🌲',果树:'🌳',花:'🌷',鹿:'🦌',兔:'🐇',羊:'🐑',人:'🧑',房屋:'🏠',火:'🔥',雨:'💧'}
function home(){x0=y0=N/2;angle=0;z=Math.max(2,Math.min(innerWidth/56,innerHeight/78));y0+=Math.max(0,Math.min(65,innerHeight*.08))/z}
function init(){
home();nations={};events=[];weather="晴朗";future=[];stack=[];objects={};day=1;mountain=R()<.5;let seed=R()*12
h=Array.from({length:N*N},(_,i)=>{let x=i%N-N/2,y=F(i/N)-N/2,a=Math.atan2(y,x),d=Math.hypot(x,y*1.15)+2*Math.sin(3*a+seed)+1.4*Math.cos(5*a)+R()
return d>26?-3:d>23?-2:d>21?-1:d>19?0:d>17?1:mountain?Math.min(10,2+F((17-d)*.6)):2})
let cells=h.map((v,i)=>v>=2&&v<=5?i:-1).filter(i=>i>=0)
for(let t of '松树 松树 果树 松树 果树 松树 松树 果树 鹿 兔 羊 兔 鹿'.split(' ')){
let i=cells[F(R()*cells.length)];objects[i]=t;cells=cells.filter(j=>Math.hypot(i%N-j%N,F(i/N)-F(j/N))>3)}
h=new Int8Array(h);shore=true;recount();dirty=true;active=false;item='';group=-1;m=1;ui()}
function state(){return {h:new Int8Array(h),objects:{...objects},mountain,day,nations:JSON.parse(JSON.stringify(nations)),events:events.slice(),weather}}
function remember(){future=[];stack.push(state());if(stack.length>25)stack.shift()}
function load(s){
 const width=Math.sqrt(s.h.length)
 if(width!==N){
  const offset=F((N-width)/2),map=i=>idx(i%width+offset,F(i/width)+offset)
  const copy=new Int8Array(N*N).fill(-3)
  for(let i=0;i<s.h.length;i++)copy[map(i)]=s.h[i]
  s.h=copy
  for(let name of ['objects','nations']){
   let next={}
   for(let i in s[name]){next[map(i)]=s[name][i];if(name==='nations')delete s[name][i].cities}
   s[name]=next
  }
 }
 ({h,objects,mountain,day,nations={},events=[],weather="晴朗"}=s);shore=true;recount();dirty=true}
function undo(){if(stack.length){future.push(state());load(stack.pop())}}
let noticeUntil=0,noticeText=''
function notice(text){noticeText=text;noticeUntil=performance.now()+2200;$('toast').textContent=text}
function askReset(){showPanel('重建岛屿')}
function save(){try{localStorage.shanhai=JSON.stringify({...state(),h:Array.from(h)});notice('已保存到本机')}catch{notice('无法访问本地存储')}}
function restore(){if(localStorage.shanhai){remember();load(JSON.parse(localStorage.shanhai));home()}else notice('暂无存档')}
function help(){showPanel('操作帮助')}
const helpText=('文明 → 人，点在陆地上即可建国。城堡之间至少相隔 16 格。水生动物只能放在水中。点击生物或国家条目可定位。\nCtrl+Z 撤销，Ctrl+Y 重做，Ctrl+S 保存，F2 截图，Esc 释放指针并暂停。\n移动模式可拖动地图。画笔模式单指绘制，双指平移、缩放。\nWASD 平移，方向键旋转，滚轮缩放。\n增加 → 陆地可填海。清除先移除物件，空地再清除会变成海水。\n海平面只改变笔下区域，淹没会移除生物。人会采木建房，火能蔓延，雨可以灭火。')
function buttons(id,list,sel,fn){let el=$(id);el.replaceChildren();list.forEach((s,i)=>{let b=document.createElement('button');b.innerHTML=s;b.className=i===sel?'on':'';b.onclick=()=>fn(i);el.append(b)})}
let group=-1
function pick(n){active=true;m=1;group=n;item=n===1?'深海':groups[n][0];ui()}
function ui(){
$('panel').hidden=!active;$('items').hidden=!active||m!==1;$('hand').className=active?'':'on';$('brush').className=active?'on':''
buttons('modes',['🧹清除','➕增加','🔺抬升','🔻降低'],m,i=>{m=i;group=-1;ui()})
$('size').value=radii[m];$('num').textContent=radii[m];$('target').hidden=m<2
buttons('target',['陆地','海平面'],+sea,i=>{sea=!!i;ui()})
buttons('cats',tabs.map((v,i)=>['🏔️','🌊','🌱','🦊','🏰','⚡'][i]+v),active&&m===1?group:-1,pick)
let names=groups[group]||Object.keys(icons)
buttons('items',names.map(n=>'<i>'+icons[n]+'</i>'+n),names.indexOf(item),i=>{item=names[i];ui()})
$('tip').textContent=!active?'拖动探索 · 选择画笔开始造岛':m===1?item?'已绑定 · '+item:'请先在下方选择物件或陆地':m===0?'清除物件或空地':(m===2?'抬升':'降低')+(sea?'局部海平面':'陆地')}
$('size').oninput=e=>$('num').textContent=radii[m]=+e.target.value
$('brush').onclick=()=>{active=true;group=-1;ui()};$('hand').onclick=()=>{active=false;ui()}
$('pause').onclick=e=>e.target.textContent=(paused=!paused)?'继续':'暂停'
$('pause').onclick=()=>{paused=!paused;clockUI()}
const beasts='鹿 兔 羊 牛 野猪 马 鸡 狼 狐狸 熊 老虎 狮子 大象 骆驼 山羊 鹰 鱼 鲨鱼 海豚 海龟'.split(' '),water=beasts.slice(-4),flora=['松树','果树','花','仙人掌','棕榈','竹林','蘑菇'],folk=['人','精灵','矮人','兽人'],build=['城堡','房屋','农田','风车','矿场','哨塔']
Object.assign(icons,{牛:'🐄',野猪:'🐗',马:'🐎',鸡:'🐓',狼:'🐺',狐狸:'🦊',熊:'🐻',老虎:'🐅',狮子:'🦁',大象:'🐘',骆驼:'🐪',山羊:'🐐',鹰:'🦅',鱼:'🐟',鲨鱼:'🦈',海豚:'🐬',海龟:'🐢',仙人掌:'🌵',棕榈:'🌴',竹林:'🎋',蘑菇:'🍄',精灵:'🧝',矮人:'🧔',兽人:'👹',城堡:'🏰',农田:'🌾',风车:'🏭',矿场:'⛏️',哨塔:'🗼',陨石:'☄️',雷击:'⚡',瘟疫:'🦠',造林:'🌱',平整:'🟫',平滑:'〰️',浅滩:'🪸',排水:'🏜️'})
const tabs=['陆地','海洋','植物','动物','文明','自然力'],groups=[['陆地','沙滩','高山','雪峰','平整','平滑'],['浅滩','浅海','深海','排水',...water],flora,beasts,[...folk,...build],['雨','火','陨石','雷击','瘟疫','造林']]
let nations={},events=[],future=[],page='',cfg={繁殖:true,捕食:true,建国:true,火势蔓延:true,领土:true,国名:true,小地图:true,自然天气:true},weather='晴朗'
function log(s){events.unshift('第 '+day+' 天　'+s);events.length=Math.min(40,events.length)}
function dist(i,j){return Math.hypot(i%N-j%N,F(i/N)-F(j/N))}
function nearby(i){let best=16,id;for(let k in nations){let d=dist(i,k);if(d<best&&objects[k]==='城堡'&&zone[k]===zone[i]){best=d;id=k}}return id}
function found(i){
if(nations[i]||!space(i,'城堡'))return
let n=Object.keys(nations).length
nations[i]={name:('岚溪 云泽 赤岩 苍松 玄月 金沙 碧海 星野'.split(' ')[n%8])+'国'+(n>=8?n:''),color:'hsl('+n*137+' 85% 70%)',born:day,food:25}
objects[i]='城堡';log(nations[i].name+' 建国')}
function census(){
let counts={},pops={},total=0,fauna=0
for(let k in nations){if(objects[k]!=='城堡'){log(nations[k].name+' 灭亡');delete nations[k]}else pops[k]={人口:0,房屋:0,农田:0,建筑:0}}
for(let [i,v] of Object.entries(objects)){
counts[v]=(counts[v]||0)+1
if(beasts.includes(v))fauna++
if(folk.includes(v))total++
if(folk.includes(v)||build.includes(v)){let a=pops[nearby(i)];if(a){if(folk.includes(v))a.人口++;else{a.建筑++;if(v==='农田'||v==='房屋')a[v]++}}}}
return {counts,pops,total,fauna}}
// 四邻域连通分量。只有海岸线改变才需要重新划分岛屿。
const zone=new Int32Array(N*N),queue=new Int32Array(N*N)
let islands=[],shore=true,changed=true,fullUntil=0
const types=new Map([flora,beasts,folk,build,water].flatMap((xs,k)=>xs.map(t=>[t,k])))
function divide(){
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
 if(shore)divide()
 for(let a of islands)a.used=[0,0,0,0,0]
 totalUsed=0
 for(let i in objects){
  let t=objects[i],k=types.get(t),a=islands[zone[i]]
  if(k===undefined)continue
  if(a.used[k]>=a.max[k]||totalUsed>=1200){delete objects[i];fullUntil=performance.now()+1800;continue}
  a.used[k]++;totalUsed++
 }
 changed=false
}
function space(i,t){
 const a=islands[zone[i]],k=types.get(t)
 if(!a||totalUsed>=1200||a.used[k]>=a.max[k])return false
 a.used[k]++;totalUsed++;return true
}
function place(i,t){
 if(types.get(objects[i])===types.get(t)||space(i,t)){objects[i]=t;return true}
 fullUntil=performance.now()+1800;return false
}
function capacity(){
 const rows=islands.slice(1).map((a,i)=>[a,i+1]).sort((a,b)=>b[0].area-a[0].area)
 return '<p>🐟 水生 '+islands[0].used[4]+' / '+islands[0].max[4]+'　🌐 总量 '+totalUsed+' / 1200</p>'+rows.slice(0,40).map(([a,i])=>'<article><button onclick="focusAt('+zone.indexOf(i)+')">🏝️ 岛 '+i+'</button> '+a.area+' 格<br>'+['🌲 植物','🐾 动物','👤 居民','🏠 建筑'].map((v,k)=>v+' '+a.used[k]+'/'+a.max[k]).join('　')+'</article>').join('')
}

// Resolve the crossing in one turn. A person never occupies a water tile.
function crossWater(i,step){
 if(objects[i]!=='人'||h[i]<=0||![1,-1,N,-N].includes(step))return false
 for(let d=1;d<=3;d++){
  const j=i+d*step
  if(j<0||j>=h.length||(Math.abs(step)===1&&F(j/N)!==F(i/N)))return false
  if(h[j]<=0)continue
  if(d===1||objects[j])return false
  if(zone[i]!==zone[j]){
   const dest=islands[zone[j]]
   if(!dest||dest.used[2]>=dest.max[2])return false
   islands[zone[i]].used[2]--
   dest.used[2]++
  }
  objects[j]='人'
  delete objects[i]
  return true
 }
 return false
}
function tick(){
recount()
day++
if(day%15===0)weather=cfg.自然天气&&R()<rain/100?'降雨':'晴朗'
let list=Object.entries(objects),grow=cfg.繁殖&&totalUsed<1200
for(let [key,t] of list){
let i=+key;if(objects[i]!==t)continue
let j=i+[1,-1,N,-N][F(R()*4)]
if(j<0||j>=N*N||Math.abs(j%N-i%N)>1)continue
let v=objects[j]
if(t==='火'){if(weather==='降雨'||R()<.28-heat*.012)delete objects[i];else if(cfg.火势蔓延&&v&&h[j]>0)objects[j]='火';continue}
if(beasts.includes(t)){
if((h[j]<=0)!==water.includes(t))continue
if(cfg.捕食&&['狼','狐狸','熊','老虎','狮子','鲨鱼','鹰'].includes(t)&&beasts.includes(v)&&t!==v)delete objects[j]
if(!objects[j]){objects[j]=t;if(!grow||R()>.002||!space(j,t))delete objects[i]}
continue}
if(h[j]<=0){if(t==='人')crossWater(i,j-i);continue}
if(flora.includes(t)&&!v&&grow&&R()<(1+heat/25)*(weather==='降雨'?.009:.001)&&space(j,t))objects[j]=t
if(folk.includes(t)){
let k=nearby(i)
if(!k&&cfg.建国&&!v&&Object.keys(nations).length<24){found(j);continue}
if(k&&dist(j,k)>12)continue
if(k&&(!v||flora.includes(v))&&R()<.055&&nations[k].food>=4&&space(j,'房屋')){objects[j]=R()<.55?'农田':'房屋';nations[k].food-=4;continue}
if(!v){objects[j]=t;delete objects[i]}}
}
if(day%10===0){let {pops}=census()
for(let k in nations){let a=pops[k],o=nations[k];o.food=Math.min(999,Math.max(0,o.food+3+a.农田*3-a.人口))
if(grow&&o.food>=5&&a.人口<3+a.房屋*3){let i=+k+F(R()*7)-3+N*(F(R()*7)-3);if(h[i]>0&&!objects[i]&&dist(i,k)<6&&zone[i]===zone[k]&&space(i,'人')){objects[i]='人';o.food-=5}}}}}
function redo(){if(future.length){stack.push(state());load(future.pop())}}
function time(n){rate=n;paused=false;clockUI()}
function clockUI(){$('pause').textContent=paused?'▶ 继续':'Ⅱ 暂停';buttons('rates',[1,2,5,10,50].map(n=>n+'×'),paused?-1:[1,2,5,10,50].indexOf(rate),i=>time([1,2,5,10,50][i]))}
let selected='',editing=null,previousDetails=''
function safe(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function cityData(k){
 const country=nations[k],cities=country.cities??={}
 cities[k]??={name:country.name+'都',born:country.born}
 const local=Object.keys(objects).filter(i=>(folk.includes(objects[i])||build.includes(objects[i]))&&nearby(i)===k)
 for(const id of Object.keys(cities)){
  if(id!==k&&(!local.includes(id)||objects[id]!=='房屋'))delete cities[id]
 }
 const centers=Object.keys(cities)
 for(const id of local){
  if(centers.length>=8)break
  if(objects[id]==='房屋'&&centers.every(p=>dist(id,p)>=5)){
   country.serial=(country.serial||0)+1
   cities[id]={name:'新城'+country.serial,born:day};centers.push(id)
  }
 }
 const data=centers.map(id=>({id,name:cities[id].name,pop:0,houses:0,farms:0,buildings:0}))
 for(let i of local){
  let a=data.reduce((a,b)=>dist(i,b.id)<dist(i,a.id)?b:a)
  if(folk.includes(objects[i]))a.pop++
  else {a.buildings++;if(objects[i]==='房屋')a.houses++;if(objects[i]==='农田')a.farms++}
 }
 return data.sort((a,b)=>Number(b.id===k)-Number(a.id===k))
}
function chooseNation(k){selected=String(k||'');editing=null;refresh();$('side').scrollTop=0}
function editName(id){
 const n=nations[selected]
 if(!n)return
 editing={id};keys={}
 $('editName').hidden=false
 const field=$('newName')
 field.value=id?n.cities[id].name:n.name
 $('nameLabel').textContent=id?'修改城邦名称':'修改国家名称'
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
 if(!nations[selected])selected=''
 if(!selected)return Object.keys(nations).map(k=>{
  const n=nations[k],a=pops[k],towns=cityData(k)
  return '<article><button onclick="chooseNation('+k+')">🏰 '+safe(n.name)+'　›</button> '+towns.length+' 城邦<br>人口 '+a.人口+'　建筑 '+a.建筑+'　粮食 '+n.food+'</article>'
 }).join('')||'<p>暂无国家。选择「文明」放置人类或城堡。</p>'
 const k=selected,n=nations[k],a=pops[k]
 return '<button onclick="chooseNation(0)">‹ 全部国家</button><article><b>'+safe(n.name)+'</b> <button onclick="editName(0)">✎ 改国名</button><br>建国 '+(day-n.born)+' 天　人口 '+a.人口+'　粮食 '+n.food+'<br>建筑 '+a.建筑+'　住宅 '+a.房屋+'　农田 '+a.农田+'</article>'+
 cityData(k).map(t=>'<article><button onclick="focusAt('+t.id+')">⌖ '+safe(t.name)+'</button>'+(t.id===k?' 首都 ':'')+'<button onclick="editName('+t.id+')">✎ 改名</button><br>居民 '+t.pop+'　住宅 '+t.houses+'　农田 '+t.farms+'　建筑 '+t.buildings+'</article>').join('')+'<small>相距至少 5 格的住宅可形成新城邦，每国最多 8 座。点击城名可定位。</small>'
}

function showPanel(s){closeName();selected='';page=page===s?'':s;$('climate').hidden=page!=='气候';$('side').hidden=!page;$('title').textContent=page;refresh()}
function focusAt(i){x0=i%N;y0=F(i/N);z=Math.max(10,z);showPanel(page)}
function refresh(){
if(changed||page==='生物')recount()
$('toast').textContent=performance.now()<noticeUntil?noticeText:performance.now()<fullUntil?'已达容量上限 · 请扩地或清除部分物件':''
let {counts,pops,total,fauna}=census(),y=day-1
$('info').textContent='第 '+(1+F(y/360))+' 年 '+(1+F(y%360/30))+' 月 '+(1+y%30)+' 日 '+['🌱 春','☀️ 夏','🍂 秋','❄️ 冬'][F(y%360/90)]+' · '+weather
$('stats').textContent='人口 '+total+'　国家 '+Object.keys(nations).length+'　动物 '+fauna
$('mini').hidden=!cfg.小地图
let g2=$('mini').getContext('2d');g2.drawImage(land,0,0,132,132);g2.strokeStyle='white';g2.strokeRect(x0*132/N-4,y0*132/N-4,8,8)
let html=page==='生物'?capacity():''
if(page==='国家'||page==='统计')html=countryPanel(pops)
if(page==='生物'||(page==='统计'&&!selected)){for(let t of [...folk,...beasts,...flora,...build])if(counts[t]){let i=Object.keys(objects).find(k=>objects[k]===t);html+='<button onclick="focusAt('+i+')">'+icons[t]+' '+t+' · '+counts[t]+'</button>'}
if(page==='统计')html='<p>陆地 '+h.filter(v=>v>0).length+' 格 · 总计 '+N*N+' 格</p>'+html}
if(page==='操作帮助')html='<p style="white-space:pre-line">'+helpText+'</p>'
if(page==='重建岛屿')html='<p>重新生成小岛？未保存的进度会丢失。</p><button onclick="showPanel(page)">取消</button><button class=on onclick="showPanel(page);init()">确认新岛</button>'
if(page==='日志')html=events.map(safe).join('<br>')||'世界尚无大事'
if(page==='设置')html=Object.keys(cfg).map(k=>'<button onclick="cfg[this.dataset.k]=!cfg[this.dataset.k];refresh()" data-k="'+k+'">'+k+' '+(cfg[k]?'✓':'关')+'</button>').join('')+'<p>设置在当前游戏期间生效</p>'
if(!editing&&previousDetails!==html){previousDetails=html;$('details').innerHTML=html}}

let heat=0,rain=35
function shot(){let a=document.createElement('a');a.download='山海绘境-'+day+'.png';a.href=c.toDataURL();a.click()}
let seen=new Set(),pts=new Map(),prev,hover,blocked=false
function paint([x,y]){
if(m===1&&!item)return
let r=radii[m]-1
for(let a=F(x)-r;a<=F(x)+r;a++)for(let b=F(y)-r;b<=F(y)+r;b++){
if(a<0||b<0||a>=N||b>=N||Math.hypot(a-F(x),b-F(y))>r+.25)continue
let i=idx(a,b);if(seen.has(i))continue;seen.add(i);let old=h[i];changed=true
if(m===0){if(objects[i])delete objects[i];else h[i]=-3}
else if(m===1){if(item==='浅滩'||item==='陨石'){h[i]=item==='浅滩'?0:-2;delete objects[i]}
else if(item==='雷击'){if(h[i]>0)objects[i]='火'}
else if(item==='瘟疫'){if(folk.includes(objects[i])||beasts.includes(objects[i]))delete objects[i]}
else if(item==='平滑'){h[i]=Math.round([i,i+1,i-1,i+N,i-N].reduce((s,k)=>s+(h[k]??h[i]),0)/5);if(h[i]<=0)delete objects[i]}
else if(item==='排水'||item==='平整'){if(item==='平整'||h[i]<=0)h[i]=2;if(water.includes(objects[i]))delete objects[i]}
else if(item==='造林'){if(!objects[i]&&h[i]>0&&R()<.33)place(i,'松树')}
else if(water.includes(item)){if(h[i]<=0)place(i,item)}
else if(item==='城堡'){if(h[i]>0&&!nearby(i)&&Object.keys(nations).length<24)found(i)}
else if(item==='陆地'){if(h[i]<=0){h[i]=2;delete objects[i]}}
else if(['浅海','深海','沙滩','高山','雪峰'].includes(item)){h[i]=({浅海:-1,深海:-3,沙滩:1,高山:7,雪峰:10})[item];if(h[i]<1)delete objects[i]}
else if(item==='雨'){if(objects[i]==='火')delete objects[i]}
else if(h[i]>0&&(r===0||a===F(x)&&b===F(y)||a%3===0&&b%3===0))place(i,item)}
else h[i]=Math.min(10,Math.max(-3,h[i]+(m===2?1:-1)*(sea?-1:1)))
if(objects[i]&&(h[i]<=0)!==water.includes(objects[i]))delete objects[i]
if(old!==h[i])dirty=true;if((old>0)!==(h[i]>0))shore=true
}}
function delta(x,y){return [(x*Math.cos(angle)+y*Math.sin(angle))/z,(y*Math.cos(angle)-x*Math.sin(angle))/z]}
function world([x,y]){let [u,v]=delta(x-innerWidth/2,y-innerHeight/2);return [x0+u,y0+v]}
function pan(x,y){let [u,v]=delta(x,y);x0=Math.max(0,Math.min(N,x0-u));y0=Math.max(0,Math.min(N,y0-v))}
function zoom(f){z=Math.max(Math.min(innerWidth,innerHeight)*.85/N,Math.min(72,z*f))}

c.onpointerdown=e=>{
if(e.pointerId!==-1)c.setPointerCapture(e.pointerId);let a=[e.clientX,e.clientY];pts.set(e.pointerId,a)
if(pts.size>1){if(!blocked&&active&&seen.size)undo();blocked=true;return}
if(active){recount();seen.clear();prev=world(a);if(m!==1||item)remember();paint(prev)}}
c.onpointermove=e=>{
let a=hover=[e.clientX,e.clientY],b=pts.get(e.pointerId);if(!b)return
pts.set(e.pointerId,a)
if(pts.size===2){let q=[...pts.values()].find(v=>v!==a),dist=v=>Math.hypot(v[0]-q[0],v[1]-q[1]);pan((a[0]-b[0])/2,(a[1]-b[1])/2);zoom(dist(a)/Math.max(1,dist(b)));return}
if(blocked)return
if(!active)return pan(a[0]-b[0],a[1]-b[1])
let w=world(a),dx=w[0]-prev[0],dy=w[1]-prev[1],n=Math.ceil(Math.hypot(dx,dy)*2)
for(let i=1;i<=n;i++)paint([prev[0]+dx*i/n,prev[1]+dy*i/n]);prev=w}
c.onpointercancel=c.onpointerup=e=>{pts.delete(e.pointerId);if(!pts.size){blocked=false;if(changed)recount()};if(e.pointerType==='touch')hover=null}
onkeydown=e=>{if(e.ctrlKey&&['z','y','s'].includes(e.key)){e.preventDefault();({z:undo,y:redo,s:save})[e.key]();return}
if(e.key==='F2'){e.preventDefault();shot()}
if(e.key==='Escape'&&!desktop){if(page)showPanel(page);$('hand').click()}
keys[e.key.toLowerCase()]=1;if(e.key.startsWith('Arrow'))e.preventDefault()}
onkeyup=e=>delete keys[e.key.toLowerCase()]
onblur=()=>keys={}
const colors=['106897','1388ad','21afc1','78ded2','f9da92','91ca58','71ba51','53a454','398665','636c65','83877a','a5a995','d4dae0','fffefa'].map(v=>parseInt(v,16)),bitmap=g.createImageData(N,N)
function terrain(){
const d=bitmap.data
for(let i=0;i<h.length;i++){
let v=h[i],rgb=colors[v+3],p=i*4,l=((Math.imul(i,2654435761)>>>27)-15)*(v>0?.75:.24)+(v>h[i-N]?10:0)-(v>h[i+N]?15:0)
d[p]=(rgb>>16)+l;d[p+1]=((rgb>>8)&255)+l;d[p+2]=(rgb&255)+l;d[p+3]=255}
g.putImageData(bitmap,0,0);dirty=false}
let last=0,acc=0
function draw(t){
if(t-last<15){requestAnimationFrame(draw);return}
let dt=Math.min(60,t-last);last=t
if(!editing&&gate.hidden&&!paused&&!(active&&pts.size)){acc+=dt*rate;while(acc>=700){tick();acc-=700}}
let k=s=>keys[s]||0
pan((k('a')-k('d'))*dt*.4,(k('w')-k('s'))*dt*.4)
angle+=(k('arrowright')+k('arrowdown')-k('arrowleft')-k('arrowup'))*dt*.002
if(dirty)terrain()
if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
ctx.clearRect(0,0,c.width,c.height);ctx.save();ctx.translate(c.width/2,c.height/2);ctx.rotate(angle);ctx.scale(z,z);ctx.translate(-x0,-y0);ctx.imageSmoothingEnabled=false;ctx.drawImage(land,0,0)
ctx.fillStyle='#cfffff65'
for(let i=0;i<240;i++){let x=(i*79.32+t*.00035)%N,y=(i*46.73)%N;if(h[idx(x,y)]<0)ctx.fillRect(x,y,1+.6*Math.sin(i+t*.002),.12)}
ctx.textAlign='center'
if(cfg.领土)for(let [k,o] of Object.entries(nations)){ctx.beginPath();ctx.arc(k%N+.5,F(k/N)+.5,15,0,7);ctx.strokeStyle=o.color;ctx.lineWidth=1.6/z;ctx.stroke()}

for(let [i,v] of Object.entries(objects)){if(Math.abs(i%N-x0)+Math.abs(F(i/N)-y0)>(c.width+c.height)/z+4)continue
let x=i%N+.5,y=F(i/N)+.5
ctx.save();ctx.translate(x,y);ctx.rotate(-angle);ctx.fillStyle='#17352b55';ctx.fillRect(-.8,0,1.6,.4);ctx.drawImage(sprite(v),-1,-1.58,2,2);ctx.restore()}
if(active&&hover&&!blocked){let [x,y]=world(hover);ctx.beginPath();ctx.arc(F(x)+.5,F(y)+.5,radii[m]-.5,0,7);ctx.strokeStyle='white';ctx.lineWidth=2/z;ctx.stroke()}
if(cfg.国名)for(let [k,o] of Object.entries(nations)){ctx.save();ctx.translate(k%N+.5,F(k/N)-2);ctx.rotate(-angle);ctx.scale(1/z,1/z);ctx.font='bold 14px system-ui';ctx.fillStyle='#132635dc';let len=ctx.measureText(o.name).width+16;ctx.fillRect(-len/2,-16,len,22);ctx.fillStyle=o.color;ctx.fillText(o.name,0,0);ctx.restore()}
ctx.restore()
requestAnimationFrame(draw)}
buttons('menus',['🏰 国家','🐾 生物','📊 统计','🌦️ 气候','📜 日志','⚙️ 设置'],-1,i=>showPanel(['国家','生物','统计','气候','日志','设置'][i]))
// Pointer Lock only on mouse desktops. Dispatch virtual coordinates to the same game controls.
const gate=document.createElement('div'),cursor=document.createElement('div')
gate.id='entry';cursor.id='quill'
gate.innerHTML='<section><b>山海绘境</b><p>480 × 480 格 · 岛屿沙盒</p><p>滚轮缩放　左键绘制　右键平移<br>WASD 移动　方向键旋转<br>Esc 释放指针并暂停</p><button class="on">锁定指针并进入</button><p id="lockTip"></p></section>'
cursor.innerHTML='<svg width="29" height="33" viewBox="0 0 29 33"><path fill="#092032" stroke="#fff" stroke-width="1.6" d="M2 2L25 17L16 19L21 28L15 31L10 21L3 27Z"/><path fill="#66ffe3" d="M5 7L18 16L11 16L6 21Z"/><path fill="#ffc55c" d="M12 19L15 18L19 27L16 28Z"/></svg>'
const style=document.createElement('style')
style.textContent='html,body{overscroll-behavior:none}#entry{position:fixed;inset:0;background:#09203799;z-index:90;display:grid;place-items:center;text-align:center;line-height:1.8}#entry[hidden],#quill[hidden]{display:none}#entry section{padding:25px 36px;position:static}#quill{position:fixed;top:-2px;left:-2px;pointer-events:none;z-index:100;filter:drop-shadow(1px 2px 2px #092037aa)}#quill.pressed svg{scale:.83;transform-origin:top left}.aimed{outline:2px solid #66ffe3!important}#lockTip{max-width:280px;font-size:12px}'
document.head.append(style);document.body.append(gate,cursor)
const desktop=matchMedia('(any-pointer:fine)').matches&&!/Android|iPhone|iPad/.test(navigator.userAgent)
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
 else if(!editing&&(drag===c||target===c))c.onpointermove(point())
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
 else if(drag===c&&!editing)c.onpointerdown(point())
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
let pinch=1
for(let name of ['gesturestart','gesturechange','gestureend'])addEventListener(name,e=>{
 e.preventDefault();if(name==='gesturestart')pinch=1
 if(name==='gesturechange'&&pts.size<2&&e.scale){zoom(e.scale/pinch);pinch=e.scale}
},{passive:false})

init();clockUI();refresh();setInterval(refresh,350);requestAnimationFrame(draw)
