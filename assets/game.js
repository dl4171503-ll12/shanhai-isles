const $=id=>document.getElementById(id),ctx=c.getContext('2d'),N=240,R=Math.random,F=Math.floor,idx=(x,y)=>F(y)*N+F(x),land=document.createElement('canvas'),g=land.getContext('2d')
land.width=land.height=N
let h,objects,mountain,day,stack=[],x0,y0,z,angle,active=false,m=1,item='',radii=[2,2,2,2],sea=false,paused=false,rate=1,keys={},dirty=true
const icons={陆地:'🟩',浅海:'🌊',深海:'🌀',沙滩:'🏝️',高山:'⛰️',雪峰:'🏔️',松树:'🌲',果树:'🌳',花:'🌷',鹿:'🦌',兔:'🐇',羊:'🐑',人:'🧑',房屋:'🏠',火:'🔥',雨:'💧'}
function home(){x0=y0=120;angle=0;z=Math.max(2,Math.min(innerWidth/56,innerHeight/78));y0+=Math.max(0,Math.min(65,innerHeight*.08))/z}
function init(){
home();nations={};events=[];weather="晴朗";future=[];stack=[];objects={};day=1;mountain=R()<.5;let seed=R()*12
h=Array.from({length:N*N},(_,i)=>{let x=i%N-120,y=F(i/N)-120,a=Math.atan2(y,x),d=Math.hypot(x,y*1.15)+2*Math.sin(3*a+seed)+1.4*Math.cos(5*a)+R()
return d>26?-3:d>23?-2:d>21?-1:d>19?0:d>17?1:mountain?Math.min(10,2+F((17-d)*.6)):2})
let cells=h.map((v,i)=>v>=2&&v<=5?i:-1).filter(i=>i>=0)
for(let t of '松树 松树 果树 松树 果树 松树 松树 果树 鹿 兔 羊 兔 鹿'.split(' ')){
let i=cells[F(R()*cells.length)];objects[i]=t;cells=cells.filter(j=>Math.hypot(i%N-j%N,F(i/N)-F(j/N))>3)}
shore=true;recount();dirty=true;active=false;item='';group=-1;m=1;ui()}
function state(){return structuredClone({h,objects,mountain,day,nations,events,weather})}
function remember(){future=[];stack.push(state());if(stack.length>25)stack.shift()}
function load(s){({h,objects,mountain,day,nations={},events=[],weather="晴朗"}=s);shore=true;recount();dirty=true}
function undo(){if(stack.length){future.push(state());load(stack.pop())}}
function save(){try{localStorage.shanhai=JSON.stringify(state());alert('已保存到当前浏览器')}catch{alert('浏览器禁止本地存储')}}
function restore(){if(localStorage.shanhai){remember();load(JSON.parse(localStorage.shanhai));home()}else alert('暂无存档')}
function help(){alert('文明 → 人，点在陆地上即可建国。城堡之间至少相隔 16 格。水生动物只能放在水中。点击生物或国家条目可定位。\nCtrl+Z 撤销，Ctrl+Y 重做，Ctrl+S 保存，F2 截图，Esc 返回移动。\n移动模式可拖动地图。画笔模式单指绘制，双指平移、缩放。\nWASD 平移，方向键旋转，滚轮缩放。\n增加 → 陆地可填海。清除先移除物件，空地再清除会变成海水。\n海平面只改变笔下区域，淹没会移除生物。人会采木建房，火能蔓延，雨可以灭火。')}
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
function nearby(i){let best=16,id;for(let k in nations){let d=dist(i,k);if(d<best&&objects[k]==='城堡'){best=d;id=k}}return id}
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
if(h[j]<=0)continue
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
function showPanel(s){page=page===s?'':s;$('climate').hidden=page!=='气候';$('side').hidden=!page;$('title').textContent=page;refresh()}
function focusAt(i){x0=i%N;y0=F(i/N);z=Math.max(10,z);showPanel(page)}
function refresh(){
if(changed||page==='生物')recount()
$('toast').textContent=performance.now()<fullUntil?'已达容量上限 · 请扩地或清除部分物件':''
let {counts,pops,total,fauna}=census(),y=day-1
$('info').textContent='第 '+(1+F(y/360))+' 年 '+(1+F(y%360/30))+' 月 '+(1+y%30)+' 日 '+['🌱 春','☀️ 夏','🍂 秋','❄️ 冬'][F(y%360/90)]+' · '+weather
$('stats').textContent='人口 '+total+'　国家 '+Object.keys(nations).length+'　动物 '+fauna
$('mini').hidden=!cfg.小地图
let g2=$('mini').getContext('2d');g2.drawImage(land,0,0,132,132);g2.strokeStyle='white';g2.strokeRect(x0*.55-4,y0*.55-4,8,8)
let html=page==='生物'?capacity():''
if(page==='国家'){for(let [k,o] of Object.entries(nations)){let a=pops[k];html+='<article><button onclick="focusAt('+k+')" style="color:'+o.color+'">'+o.name+' ⌖</button> 建国 '+(day-o.born)+' 天<br>人口 '+a.人口+'　建筑 '+a.建筑+'　住宅 '+a.房屋+'<br>农田 '+a.农田+'　粮食 '+o.food+'</article>'}html||='在文明栏放置人类或城堡，建立第一个国家。'}
if(page==='生物'||page==='统计'){for(let t of [...folk,...beasts,...flora,...build])if(counts[t]){let i=Object.keys(objects).find(k=>objects[k]===t);html+='<button onclick="focusAt('+i+')">'+icons[t]+' '+t+' · '+counts[t]+'</button>'}
if(page==='统计')html='<p>陆地 '+h.filter(v=>v>0).length+' 格 · 总计 '+N*N+' 格</p>'+html}
if(page==='日志')html=events.join('<br>')||'世界尚无大事'
if(page==='设置')html=Object.keys(cfg).map(k=>'<button onclick="cfg[this.dataset.k]=!cfg[this.dataset.k];refresh()" data-k="'+k+'">'+k+' '+(cfg[k]?'✓':'关')+'</button>').join('')+'<p>设置在当前游戏期间生效</p>'
if($('details').innerHTML!==html)$('details').innerHTML=html}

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
function zoom(f){z=Math.max(1,Math.min(55,z*f))}
c.onwheel=e=>zoom(Math.exp(-e.deltaY*.001))
c.onpointerdown=e=>{
c.setPointerCapture(e.pointerId);let a=[e.clientX,e.clientY];pts.set(e.pointerId,a)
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
if(e.key==='Escape'){if(page)showPanel(page);$('hand').click()}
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
if(!paused&&!(active&&pts.size)){acc+=dt*rate;while(acc>=700){tick();acc-=700}}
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
if(cfg.国名)for(let [k,o] of Object.entries(nations)){ctx.save();ctx.translate(k%N+.5,F(k/N)-2);ctx.rotate(-angle);ctx.scale(1/z,1/z);ctx.font='bold 14px system-ui';ctx.fillStyle='#132635dc';ctx.fillRect(-31,-16,62,22);ctx.fillStyle=o.color;ctx.fillText(o.name,0,0);ctx.restore()}
ctx.restore()
requestAnimationFrame(draw)}
buttons('menus',['🏰 国家','🐾 生物','📊 统计','🌦️ 气候','📜 日志','⚙️ 设置'],-1,i=>showPanel(['国家','生物','统计','气候','日志','设置'][i]))
init();clockUI();refresh();setInterval(refresh,350);requestAnimationFrame(draw)
