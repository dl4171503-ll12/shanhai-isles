// 16×16 程序贴图。在启动时绘制一次，世界渲染只使用缓存位图。
function texture(t){
 const s=document.createElement('canvas');s.width=s.height=16
 const g=s.getContext('2d'),ink='#282939',white='#fff3cf',wood='#78432d',green='#398747',leaf='#9ed850',gold='#ffb43e',red='#dc4c35',blue='#50bcec'
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function tri(x,y,r,c){for(let i=0;i<=r;i++)box(x-i,y+i,2*i+1,1,c)}
 function rim(){let a=g.getImageData(0,0,16,16).data;for(let i=0;i<256;i++)if(a[4*i+3])for(let j of [i-1,i+1,i-16,i+16])if(!a[j*4+3]&&Math.abs(i%16-j%16)<2)box(j%16,Math.floor(j/16),1,1,ink)}
 if(flora.includes(t)){
 box(7,6,2,9,wood)
 if(t==='松树'){for(let i=0;i<3;i++){tri(8,1+i*2,3+i,'#176248');tri(7,1+i*2,2+i,i?green:leaf)}}
 if(t==='果树'){box(3,4,10,7,green);box(5,2,6,9,green);box(4,3,6,5,leaf);for(let x of [4,7,10])box(x,x===7?4:7,2,2,red)}
 if(t==='花'){box(7,6,2,9,green);box(4,10,3,2,leaf);box(6,2,4,8,'#ff78b2');box(4,4,8,4,'#ff78b2');box(7,5,2,2,gold)}
 if(t==='竹林'||t==='仙人掌'){box(6,2,4,13,green);box(7,2,1,12,leaf);box(3,6,2,4,green);box(4,9,9,2,green);box(11,4,2,6,green);if(t==='竹林')for(let y of [3,7,11])box(5,y,6,1,leaf)}
 if(t==='棕榈'){for(let x=2;x<=13;x++)box(x,3+Math.floor(Math.abs(x-8)/2),1,3,green);box(5,2,6,2,leaf);box(8,6,2,2,wood)}
 if(t==='蘑菇'){box(6,8,4,7,white);box(3,6,10,4,red);box(5,4,6,4,red);box(5,6,2,2,white);box(9,5,1,1,white)}
 }else if(folk.includes(t)){
 let coat=[blue,leaf,gold,red][folk.indexOf(t)]||[blue,green,red,gold,'#c798ff'][people.indexOf(t)%5]
 let skin=({'白人':'#ffdbc4','黄人':'#ebac76','黑人':'#93563c'})[ancestry[t]]||'#ffbd87'
 if(t==='偏白人黄人')skin='#f7cba3'
 box(5,9,6,4,coat);box(5,13,2,2,ink);box(9,13,2,2,ink);box(4,4,8,5,t==='兽人'?leaf:skin);box(4,2,8,3,wood);box(6,6,1,1,ink);box(10,6,1,1,ink)
 if(t.startsWith('超')){box(4,2,8,2,gold);box(5,1,2,2,gold);box(10,1,2,2,gold)}
 if(t==='精明白人'){box(4,6,9,1,ink);box(5,6,2,1,blue);box(9,6,2,1,blue)}
 if(t.startsWith('巨人')){box(3,9,10,2,coat);box(3,3,10,2,'#8798af')}
 if(t.startsWith('精灵')){tri(8,0,4,green);box(2,5,12,1,white)}
 if(t==='矮人'){box(5,8,6,3,white);box(4,2,8,2,red)}
 if(t==='兽人'){box(5,7,1,2,white);box(10,7,1,2,white)}
 }else if(build.includes(t)){
 box(3,7,10,8,t==='城堡'?'#aab7c9':white);box(7,10,3,5,wood);tri(8,2,6,red)
 if(t==='城堡'||t==='哨塔'){for(let x of (t==='城堡'?[2,10]:[6])){box(x,4,4,10,'#939eae');box(x+1,6,2,3,ink);box(x,2,1,3,white);box(x+3,2,1,3,white)}}
 if(t==='农田'){g.clearRect(0,0,16,16);box(2,5,12,9,wood);for(let x=3;x<14;x+=3){box(x,3,2,9,gold);box(x,6,1,6,leaf)}}
 if(t==='矿场'){tri(8,3,6,'#888599');box(6,9,5,6,ink);box(4,7,2,2,gold)}
 if(t==='风车'){for(let i=0;i<7;i++){box(i+1,i+1,2,2,white);box(13-i,i+1,2,2,white)}}
 }else if(t==='火'){tri(8,1,6,red);box(3,8,11,6,red);tri(8,6,4,gold);box(6,10,5,4,gold)}
 else if(water.includes(t)){
 let color=[gold,'#718ea4',blue,green][water.indexOf(t)]
 box(4,6,10,5,color);box(2,5,2,7,color);box(5,10,7,1,white);tri(8,3,2,color);box(11,7,1,1,ink)
 if(t==='海龟'){box(4,5,7,7,green);box(6,6,3,4,leaf);box(4,11,2,2,leaf)}
 }else{
 let col=['be713b','eee4da','fff6dc','fffdfa','785047','a65731','fff1cc','8b98ac','f57926','875138','ff9029','db9541','a0a2b1','dea564','c9b9a8','734439'][beasts.indexOf(t)]
 let fur='#'+(col||'888888')
 box(2,7,9,5,fur);box(3,12,2,3,fur);box(9,12,2,3,fur);box(9,4,5,6,fur);box(1,6,2,3,fur);box(9,3,2,2,fur);box(12,6,1,1,ink);box(13,8,2,1,ink)
 if(t==='兔'){box(8,1,2,6,white);box(11,1,2,4,white);box(1,9,2,2,white)}
 if(['鹿','山羊','牛'].includes(t)){for(let x of [8,13]){box(x,1,1,4,gold);if(t==='鹿')box(x-1,2,3,1,gold)}}
 if(t==='鹿'||t==='牛'||t==='老虎')for(let x of [3,6,9])box(x,7,2,t==='老虎'?4:2,t==='鹿'?white:ink)
 if(t==='马')box(8,3,2,6,wood)
 if(t==='羊'||t==='骆驼')box(3,5,5,3,fur)
 if(t==='野猪')box(13,9,2,2,white)
 if(t==='狐狸'||t==='狼'){box(1,4,3,4,fur);box(1,4,2,2,white)}
 if(t==='大象'){box(13,8,2,6,fur);box(7,4,4,5,'#85859c')}
 if(t==='狮子')box(8,3,3,8,wood)
 if(t==='鸡'||t==='鹰'){box(13,7,2,2,gold);box(9,3,5,2,t==='鸡'?red:white);box(3,5,4,5,t==='鸡'?gold:wood)}
 }
 rim();return s
}
const sprites=new Map()
function sprite(t){if(!sprites.has(t))sprites.set(t,texture(t));return sprites.get(t)}
