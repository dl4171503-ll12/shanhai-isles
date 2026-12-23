const modStore=new Map(),enabledMods=new Set(),extraItems=[],extraFood=['苹果','胡萝卜','浆果','玉米','海藻']
const modURL='https://raw.githubusercontent.com/dl4171503-ll12/shanhai-isles-mods/main/catalog.json'
let modTab,shape='圆形',stamp=false,meals=0,shapeGrid=Array.from({length:81},(_,i)=>i%9===4||Math.floor(i/9)===4)
function validMod(x){
 const text=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n
 if(!x||typeof x.id!=='string'||!/^[a-z0-9-]{1,40}$/.test(x.id)||['shapes','food'].includes(x.id)||!text(x.name,40)||!text(x.description,180)||!text(x.version,16))return false
 if(!x.species&&!x.rule)return false
 if(x.species!==undefined&&(!text(x.species,12)||!/^[一-鿿a-zA-Z0-9]+$/.test(x.species)||x.species in Object.prototype||['划定新国','设立聚落'].includes(x.species)))return false
 if(x.rule!==undefined){let r=x.rule
 if(!r||!['food','ore','gold'].includes(r.resource)||!Number.isInteger(r.every)||r.every<10||r.every>3600||!Number.isInteger(r.amount)||r.amount<1||r.amount>20)return false}
 if(x.art!==undefined&&(!Array.isArray(x.palette)||!x.palette.length||x.palette.length>10||!x.palette.every(v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v))||!Array.isArray(x.art)||x.art.length!==8||!x.art.every(row=>typeof row==='string'&&row.length===8&&[...row].every(v=>v==='.'||(/^[0-9]$/.test(v)&&+v<x.palette.length)))))return false
 return true
}
function pixelIcon(rows,palette){
 const icon=document.createElement('canvas');icon.width=icon.height=8
 const pen=icon.getContext('2d')
 rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.'){pen.fillStyle=palette[+v];pen.fillRect(x,y,1,1)}}))
 return icon
}
function addCatalog(list){
 if(!Array.isArray(list))throw Error()
 for(let x of list){
  if(!validMod(x))continue
  let prev=modStore.get(x.id)
  if(x.species&&(x.species in icons&&prev?.species!==x.species))continue
  if(prev&&prev.species!==x.species)continue
  modStore.set(x.id,x)
  if(x.species){
   icons[x.species]='🐦';types.set(x.species,1)
   sprites.set(x.species,x.art?pixelIcon(x.art,x.palette):sprite('鹿'))
  }
 }
}
function applyMods(){
 extraItems.length=0
 if(enabledMods.has('food'))extraItems.push(...extraFood)
 if(!enabledMods.has('shapes')){shape='圆形';stamp=false}
 for(let mod of modStore.values())if(mod.species){
  let n=beasts.indexOf(mod.species)
  if(enabledMods.has(mod.id)){extraItems.push(mod.species);if(n<0)beasts.push(mod.species)}
  else if(n>=0)beasts.splice(n,1)
 }
 if(group===modTab&&!extraItems.includes(item))item=extraItems[0]||''
 if(item&&!Object.values(groups).flat().includes(item)&&!['划定新国','设立聚落'].includes(item))item=''
 try{localStorage.isleEnabled=JSON.stringify([...enabledMods])}catch{}
}
function modCards(){
 const root=$('cards');root.replaceChildren()
 for(const [id,x] of modStore){
  const row=document.createElement('article'),info=document.createElement('div'),title=document.createElement('strong'),description=document.createElement('p'),btn=document.createElement('button')
  const graphic=x.art?pixelIcon(x.art,x.palette):document.createElement('i')
  if(!x.art)graphic.textContent='🧩'
  title.textContent=x.name+' · '+x.version
  description.textContent=x.description
  info.append(title,description)
  const on=enabledMods.has(id)
  btn.textContent=on?'卸载':'装载';btn.className=on?'':'on'
  btn.onclick=()=>{
   if(on)enabledMods.delete(id);else enabledMods.add(id)
   applyMods();ui();modCards()
  }
  row.append(graphic,info,btn);root.append(row)
 }
}
async function syncMods(){
 const status=$('modStatus')
 status.textContent='正在同步 GitHub…'
 let ac=new AbortController(),timer=setTimeout(()=>ac.abort(),9000)
 try{
  let r=await fetch(modURL,{signal:ac.signal,cache:'no-store',credentials:'omit'})
  if(!r.ok)throw Error()
  let text=await r.text();if(text.length>524288)throw Error()
  const rows=JSON.parse(text)
  if(!Array.isArray(rows)||!rows.every(validMod))throw Error()
  for(const [id,x] of modStore)if(!['food','shapes'].includes(id)&&!rows.some(y=>y.id===id)){
   if(x.species){let n=beasts.indexOf(x.species);if(n>=0)beasts.splice(n,1);delete icons[x.species]}
   enabledMods.delete(id);modStore.delete(id)
  }
  addCatalog(rows);applyMods()
  try{localStorage.isleCatalog=text}catch{}
  status.textContent='已同步 · '+modStore.size+' 个可用模组'
  ui();modCards()
 }catch{status.textContent='未能连接仓库 · 使用本地模组与缓存'}finally{clearTimeout(timer)}
}
function startMods(){
 document.addEventListener('click',event=>{
  if(modalOpen()&&!event.target.closest('#library,#pattern,#entry')){
   event.preventDefault();event.stopImmediatePropagation()
  }
 },true)
 modTab=tabs.length;tabs.push('扩展');groups.push(extraItems)
 const style=document.createElement('style')
 style.textContent=`#library,#pattern{z-index:70;left:50%;top:50%;transform:translate(-50%,-50%);width:min(590px,85vw);max-height:74vh;overflow:auto;padding:17px;background:#102c40;white-space:normal}
 #library article{display:grid;grid-template-columns:58px 1fr auto;gap:13px;align-items:center;padding:17px 0}
 #library p{margin:5px 0;color:#b1cfd8;line-height:1.6}
 #library canvas{position:static;width:56px;height:56px;image-rendering:pixelated}
 #library strong{font-size:16px;color:#ffe09c}
 #pattern{text-align:center;width:265px}#grid{display:grid;grid-template-columns:repeat(9,1fr);margin:10px auto}#grid button{padding:0;height:24px;margin:1px;border-radius:4px}
 #shapes{overflow-x:auto;max-width:100%}#shapes button{padding:5px 7px;font-size:12px}
 #library[hidden],#pattern[hidden]{display:none}#modButton{color:#9fffe5}
 @media(max-width:700px){#library article{grid-template-columns:38px 1fr auto;gap:8px}#library canvas{width:36px;height:36px}#library{font-size:12px}#library strong{font-size:14px}}`
 document.head.append(style)
 document.body.insertAdjacentHTML('beforeend','<section hidden id="library"><button style="float:right" onclick="this.parentNode.hidden=true">关闭 ×</button><b>模组仓库</b> <button onclick="syncMods()">刷新</button><p id="modStatus"></p><div id="cards"></div><p>装载状态自动保存在本机。新生物和食物在「扩展」栏。卸载后地图上的已有内容暂停生效。</p></section><section hidden id="pattern"><b>绘制地块模板</b><div id="grid"></div><button id="emptyMask">清空</button><button id="applyMask" class="on">应用模板</button></section>')
 $('tools').insertAdjacentHTML('afterbegin','<button id="modButton">🧩 模组</button>')
 $('modButton').onclick=()=>{$('library').hidden=false;modCards();syncMods()}
 $('panel').insertAdjacentHTML('afterend','<div id="shapes"></div>')
 modStore.set('food',{name:'更多的食物',version:'内置',description:'苹果、胡萝卜、浆果、玉米和水生海藻。动物会走向食物，进食后有机会繁殖。',art:['....1...','....122.','..33.33.','.3433333','.3433333','.3333333','..33333.','..33.33.'],palette:['#222222','#9a592a','#89de69','#f75545','#ffdd94']})
 modStore.set('shapes',{name:'一键创建多种形状的地块',version:'内置',description:'选择画笔形状，或启用一键造岛，在目标位置放置整块陆地。支持 9 × 9 自定义模板。',art:['..1111..','.122221.','12233221','12333321','12333321','12233221','.122221.','..1111..'],palette:['#ffffff','#36b9d7','#ffe19b','#82c84d']})
 extraFood.forEach((name,i)=>{
  icons[name]=['🍎','🥕','🫐','🌽','🌿'][i];types.set(name,i===4?4:0)
  let patterns=[modStore.get('food').art,['....22..','...22.2.','..3333..','..3433..','..333...','..33....','.33.....','.3......'],['...22...','..2222..','..33.33.','.343343.','.333333.','...343..','...33...','........'],['...33...','..3433..','..3333..','..3433..','.233332.','..2322..','..222...','...1....'],['...2....','.2.2..2.','.323.32.','..3232..','..232...','..232...','...3....','..333...']]
  sprites.set(name,pixelIcon(patterns[i],['#ffffff','#976846','#56b647',['#fc4935','#f88722','#7546c8','#ffd13b','#158066'][i],'#fff5bb']))
 })
 try{addCatalog(JSON.parse(localStorage.isleCatalog||'[]'))}catch{}
 try{for(let id of JSON.parse(localStorage.isleEnabled||'["food","shapes"]'))enabledMods.add(id)
  let mask=JSON.parse(localStorage.isleMask||'null');if(Array.isArray(mask)&&mask.length===81)shapeGrid=mask
 }catch{enabledMods.add('food');enabledMods.add('shapes')}
 applyMods()
}
function modalOpen(){return !$('library').hidden||!$('pattern').hidden}
function showShapes(){
 const bar=$('shapes');bar.hidden=!active||!enabledMods.has('shapes')
 if(bar.hidden)return
 let options=['圆形','方形','菱形','三角','星形','心形','自绘']
 buttons('shapes',options,options.indexOf(shape),i=>{
  shape=options[i]
  if(shape==='自绘'){
   if(radii[m]<5){radii[m]=5;$('size').value=5;$('num').textContent='5'}
   $('pattern').hidden=false
   function renderGrid(){buttons('grid',shapeGrid.map(()=>''),-1,j=>{shapeGrid[j]=!shapeGrid[j];renderGrid()});[...$('grid').children].forEach((b,j)=>b.className=shapeGrid[j]?'on':'')}
   renderGrid()
   $('emptyMask').onclick=()=>{shapeGrid.fill(false);renderGrid()}
   $('applyMask').onclick=()=>{if(!shapeGrid.some(Boolean))shape='圆形';$('pattern').hidden=true;try{localStorage.isleMask=JSON.stringify(shapeGrid)}catch{}ui()}
  }
  showShapes()
 })
 let b=document.createElement('button');b.textContent=stamp?'✓ 单击造岛 · 返回画笔':'一键造岛';b.className=stamp?'on':''
 b.onclick=()=>{stamp=!stamp;if(stamp){pick(0);radii[1]=Math.max(12,radii[1]);stamp=true}ui()}
 bar.append(b)
}
function inBrush(x,y,r){
 if(!r)return true
 if(shape==='方形')return true
 if(shape==='菱形')return Math.abs(x)+Math.abs(y)<=r
 if(shape==='三角')return Math.abs(x)*2<=y+r
 if(shape==='自绘')return shapeGrid[F((y+r)*9/(r*2+1))*9+F((x+r)*9/(r*2+1))]
 if(shape==='心形'){let a=1.17*x/r,b=.16-1.1*y/r;return (a*a+b*b-1)**3<=a*a*b**3}
 if(shape==='星形'){let a=Math.atan2(x,-y);return Math.hypot(x,y)<=r*(.69+.31*Math.cos(a*5))+.25}
 return Math.hypot(x,y)<=r+.25
}
function modTick(){
 for(let id of enabledMods){
  let r=modStore.get(id)?.rule
  if(r&&day%r.every===0)for(let n of Object.values(nations)){initFunds(n);n[r.resource]=Math.min(9999,n[r.resource]+r.amount)}
 }
}
function seekFood(i,t,j){
 if(!enabledMods.has('food'))return j
 const aquatic=water.includes(t)
 for(let d of [1,-1,N,-N]){
  if(Math.abs(i%N-(i+d)%N)>1)continue
  for(let n=1;n<=4;n++){
   const q=i+d*n
   if(q<0||q>=h.length||(Math.abs(d)===1&&F(q/N)!==F(i/N))||(h[q]<=0)!==aquatic)break
   if(extraFood.includes(objects[q]))return i+d
   if(objects[q])break
  }
 }
 return j
}
