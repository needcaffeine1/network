import {blocks,planters,edge,south,lanes} from './lanes.js'
import {gooseAngle,gooseDepth,signpost} from './scene.js'
import {cutPaper,fold,pageDetails,pageShadows} from './binding.js'
import {props as signs} from './signs.js'
// Each paper cutout has its own depth, not a screen-space offset.
import {rounds} from './neighbours.js'
const atlas={}
let sets=[],obstacles=[]
function make(name,w,h,draw,cut=.45){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d')
 draw(ctx)
 atlas[name]={canvas,ctx,key:'ink-'+name,frame:1,cut}
}
export async function loadArt(){
 const [town,wall,props,park,people,reels,street]=await Promise.all(['panorama','walls','pieces','garden','people','reels','street'].map(async file=>{
  const im=new Image();im.src=file+'.png';await im.decode();return im
 }))
 const tile=(key,s,x,y,w,h)=>make(key,w,h,c=>c.drawImage(s,x,y,w,h,0,0,w,h),s===park?.907:s===street?.9:.45)
 const cast=new Image()
 const charger=new Image()
 charger.src='places/props.png'
 await charger.decode()
 tile('charger',charger,512,512,512,512)
 cast.src='places/cast.png'
 await cast.decode()
 for(let i=0;i<8;i++)tile('resident'+i,cast,i%4*384,i<4?0:512,384,512)
 const [letters,books]=await Promise.all(['keepsakes','errands'].map(async src=>{
  const im=new Image();im.src=src+'.png';await im.decode();return im
 }))
 tile('envelope',letters,52,604,420,302)
 // Use the same striped kiosk as the box-office letter.
 tile('kiosk',books,67,512,387,473)
 tile('timber',books,125,733,38,67)
 cutPaper(atlas.kiosk,4)
 make('slip',120,60,c=>{
  c.fillStyle='#fff0cd';c.fillRect(0,0,120,60);c.strokeStyle='#97532c';c.lineWidth=4;c.strokeRect(4,4,112,52)
  c.fillStyle='#994632';c.font='bold 23px Georgia';c.fillText('7 PM',14,38);c.fillRect(90,4,8,52)
 })
 signs(make)
 for(let k=0;k<4;k++){
  tile('walk'+k,people,k*384,1,384,512)
  tile('seat'+k,people,k*384,542,384,453)
 }
 tile('bistro',street,40,8,440,501)
 tile('books',street,536,24,482,479)
 tile('postbox',street,1168,10,235,490)
 tile('chair',street,122,556,282,448)
 tile('projector',street,622,515,276,493)
 tile('watering',street,1024,548,493,445)
 tile('screen',reels,0,0,reels.width,Math.floor(reels.height/2))
 make('town',1536,941,c=>{
  c.drawImage(town,0,0)
  // A light paper wash keeps the outer hills softer than the near cutouts.
  const wash=c.createLinearGradient(0,0,0,941)
  wash.addColorStop(0,'#fdf9f9');wash.addColorStop(.12,'#fdf9f937')
  wash.addColorStop(1,'#fff6e553')
  c.fillStyle=wash;c.fillRect(0,0,1536,941)
 })
 tile('green',wall,778,372,751,128)
 tile('up',wall,2,1,762,507)
 tile('display',wall,773,4,760,502)
 tile('inside',wall,1,517,764,504)
 tile('house',wall,772,516,760,505)
 tile('owner',props,40,0,476,497)
 tile('sunflowers',props,531,0,452,510)
 tile('roses',props,1028,0,504,504)
 tile('vine',props,0,505,475,519)
 tile('bike',props,474,512,577,510)
 tile('goose',props,1080,511,392,513)
 tile('tree',park,0,0,504,484)
 tile('leaves',park,520,0,501,462)
 tile('bank',park,1030,89,504,344)
 tile('pair',park,25,512,452,504)
 tile('cat',park,539,561,432,386)
 tile('dog',park,1057,656,460,293)
 let seed=776
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 make('stones',1024,1024,c=>{
  c.fillStyle='#eadbc3';c.fillRect(0,0,1024,1024)
  for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
   const x=i*102.4+(j%2)*51.2,y=j*51.2
   c.beginPath();c.roundRect(x+1,y+1,101.4,50.2,3+5*rnd())
   c.fillStyle='rgba(255,250,235,'+(.44+.42*rnd())+')';c.fill()
   c.strokeStyle='rgba(118,90,64,'+(.03+.22*rnd())+')'
   c.beginPath();c.moveTo(x+5,y+48);c.quadraticCurveTo(x+52,y+51,x+97,y+49);c.stroke()
   for(let k=0;k<5;k++){c.fillStyle='#9d774214';c.fillRect(x+rnd()*85,y+6+rnd()*37,3+rnd()*13,1.5)}
  }
  for(let k=0;k<52000;k++){c.fillStyle=k%2?'#91764819':'#ffffff88';c.fillRect(rnd()*1024,rnd()*1024,1.5,1.5)}
 })
 make('stripe',960,192,c=>{
  for(let i=0;i<14;i++){
   const x=i*960/14
   c.fillStyle=i%2?'#c44a38':'#db6048';c.fillRect(x,0,70,192)
   c.strokeStyle='#993f30';c.strokeRect(x,0,69,192)
   c.fillStyle='#f99a704a';c.fillRect(x+2,0,5,192)
  }
  for(let k=0;k<31000;k++){c.fillStyle=k%2?'#fccc8240':'#863a3220';c.fillRect(rnd()*960,rnd()*192,1,2.5)}
 })
 make('edge',1120,56,c=>{
  for(let i=0;i<14;i++){
   c.fillStyle=i%2?'#b5422d':'#ce5139';c.strokeStyle='#86382b';c.lineWidth=2
   c.beginPath();c.moveTo(i*80,0);c.lineTo(i*80+80,0);c.lineTo(i*80+80,26);c.bezierCurveTo(i*80+70,62,i*80+10,62,i*80,26);c.closePath();c.fill();c.stroke()
   c.beginPath();c.moveTo(i*80,19);c.bezierCurveTo(i*80+10,54,i*80+70,54,i*80+80,19);c.strokeStyle='#ffdb9f';c.stroke()
  }
 })
 // Watercolour grain, grain lines and nail marks on the horizontal wooden planes.
 function wood(name,n,base){
  make(name,1024,512,c=>{
   c.fillStyle=base;c.fillRect(0,0,1024,512)
   const step=512/n
   for(let j=0;j<n;j++){
    const y=step*j
    c.fillStyle='rgba(255,248,218,'+(.04+.24*rnd())+')'
    c.fillRect(0,y,1024,step)
    c.strokeStyle='#80552e92';c.lineWidth=1.4
    c.beginPath();c.moveTo(0,y+1);c.quadraticCurveTo(520,y-1,1024,y+1);c.stroke()
    for(let i=0;i<76;i++){
     const x=rnd()*1030-80,h=y+rnd()*step
     c.beginPath();c.moveTo(x,h);c.bezierCurveTo(x+18,h-3,x+68,h+3,x+42+rnd()*130,h)
     c.lineWidth=.3+rnd()*1.4;c.strokeStyle=i%3?'#73432138':'#fff7d891';c.stroke()
    }
   }
   for(let i=0;i<44000;i++){c.fillStyle=i%2?'#86451c20':'#fffdee45';c.fillRect(rnd()*1024,rnd()*512,1.7,1.8)}
  })
 }
 wood('counter',5,'#d9a576')
 wood('floor',20,'#e4bf93')
 wood('roof',16,'#ebd9b4')
 make('stream',160,300,c=>{
  for(let j=0;j<3;j++){
   c.beginPath()
   for(let i=0;i<=60;i++){
    const t=i/60
    c.lineTo(3+t*151,16-43*t+322*t*t+j*4)
   }
   c.lineWidth=3;c.strokeStyle=['#468087','#fffdf5','#7ebac1'][j];c.stroke()
  }
 })
 make('shop',660,94,c=>{
  c.fillStyle='#37594e';c.fillRect(0,0,660,94);c.strokeStyle='#ffe6b7';c.lineWidth=2;c.strokeRect(6,6,648,82)
  c.font='italic 64px Georgia,serif';c.fillStyle='#fff5d9';c.textAlign='center';c.fillText('Azahar',330,68)
  for(let x of [72,588]){for(let i=0;i<6;i++){c.beginPath();c.arc(x+12*Math.cos(i*1.047),47+12*Math.sin(i*1.047),7,0,7);c.fill()}c.fillStyle='#fec763';c.beginPath();c.arc(x,47,7,0,7);c.fill();c.fillStyle='#fff5d9'}
 })
 pageDetails(make)
 for(const k of ['waypost','tree','leaves','bank','sunflowers','roses','vine','bike','cat','dog','pair','goose','owner','bistro','books','postbox','chair','projector','watering','walk0','walk1','walk2','walk3','seat0','seat1','seat2','seat3']){
  cutPaper(atlas[k],k==='waypost'?10:k==='tree'?4:6)
  atlas[k].cut=.42;atlas[k].paper=true
 }
 sets=[buildSet(true)]

 obstacles=sets[0].filter(q=>q.o!==atlas.town&&q.y<2.2&&q.h+q.y>.3&&!q.tilt).map(q=>{
  const c=Math.cos(q.angle),s=Math.sin(q.angle)
  return {x:q.x,z:q.z,c,s,r:Math.abs(q.w)/2}
 })
}
// A capsule around each upright, in the same coordinates used for painting.
export function nearCard(x,z){
 for(const q of obstacles){
  const a=x-q.x,b=z-q.z
  if(Math.abs(a*q.s+b*q.c)<.31&&Math.abs(a*q.c-b*q.s)<q.r+.31)return true
 }
 return false
}
export function paintedSet(people,garden=false){
 if(people===2&&!sets[1])sets[1]=buildSet(false)
 const base=sets[people===2?1:0]
 if(!garden)return base
 const plants=[]
 for(const side of [-1,1]){
  for(const [i,z] of [4.28,3.05,1.85,.64].entries()){
   if(side<0&&(i===1||i===2))continue
   plants.push({o:atlas[i%2?"roses":"bank"],x:-6.13+side*1.54,y:.29,z,w:1.08,h:1.02,angle:-side*.76,still:true})
  }
  plants.push({o:atlas.vine,x:-6.1+side*1.37,y:.52,z:5.12,w:-side*.65,h:2.22,angle:0,still:true})
 }
 for(const side of [-1,1]){
  plants.push({o:atlas.vine,x:-6.14+side*.92,y:.91,z:-.35,w:side*1.95,h:1.82,angle:0,still:true})
  plants.push({o:atlas.roses,x:-6.14+side*1.36,y:.02,z:.18,w:side*1.0,h:1.54,angle:0,still:true})
 }
 return base.filter(q=>q.o!==atlas.bank).concat(plants)
}
// Distant paper scenery surrounds the whole book at a fixed radius.
// Each chord shares its end points with its neighbours. Only the north
// section includes the clock, so it stays a reliable landmark when turning.
function skyline(){
 const list=[],radius=63,span=2*Math.PI/7.25
 const strips=58,step=2*Math.PI/strips,mid=radius*Math.cos(step/2)
 const width=2*radius*Math.sin(step/2),start=.065-span*1065/1536
 for(let j=0;j<strips;j++){
  const a=start+(j+.5)*step
  const part=j<8?j:(j-8)%5
  const reverse=j>=8&&Math.floor((j-8)/5)%2===1
  const col=reverse?4-part:part
  list.push({o:atlas.town,x:mid*Math.sin(a),y:-.12,z:-mid*Math.cos(a),
   angle:-a,w:reverse?-width:width,h:width*8*941/1536,
   u0:col/8,u1:(col+1)/8,still:true})
 }
 return list
}
function buildSet(withPeople){
 const list=skyline(),right=Math.PI/2,shadows=[]
 function add(key,x,y,z,w,h,angle=0,tilt=0){
  list.push({o:atlas[key],x,y,z,w,h,angle,tilt,still:true})
 }
 function stand(key,x,y,z,w,h,angle=0,bend=.12,base=.56){
  const q={o:atlas[key],x,y,z,w,h,angle,still:true}
  if(bend)list.push(...fold(q,bend))
  else list.push(q)
  if(y>.18||!base)return
  shadows.push(q)
  const width=Math.abs(w)*base,d=Math.min(.28,width*.24),height=.028
  add('tab',x+d*Math.sin(angle),height,z+d*Math.cos(angle),width,d,angle,right)
 }
 for(const z of [6.25,2.32,-1.85])stand('bistro',-17.58,-.02,z,2.64,3.06,1.02,.17)
 for(const z of [1.1,4.69,8.32])stand('books',17.76,-.025,z,2.2,2.05,-1.1,.14)
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
  stand('chair',3.6+i*.77,-.008,2.38+j*.85,.63,.98,0,0,.7)
 }
 stand('postbox',-4.85,-.02,11.98,.735,1.52,.85,.16,.84)
 stand('postbox',9.88,.01,-6.14,.71,1.48,.35,0,.84)
 stand('projector',6.77,0,4.08,.94,1.67,-.47)
 for(const dx of [-.33,.33])add('charger',-6.14+dx,.985,.25,.55,.55,0)
 stand('watering',-5.25,.01,.17,.77,.72,-1.14)
 stand('watering',-7.56,.01,-.29,.75,.7,.43)
 add('screen',5,1.02,1.105,4.37,2.56)
 for(let side of [-1,1]){
  add('house',side*edge,0,.63,14.77,7.9,-side*right)
  add('up',side*edge,0,11.6,7.22,6.1,-side*right)
  add('house',side*5.16,0,15.24,10.32,6.52,Math.PI)
  for(const b of blocks.filter(q=>q.side===side)){
   for(const sign of [-1,1]){
    const X=b.x+sign*b.width/2
    add('up',X,0,b.z,b.depth,6.7,sign*right)
    add(sign>0?'up':'house',b.x,0,b.z+sign*b.depth/2,b.width,6.7,sign>0?0:Math.PI)
    for(const dz of [-1,1])add('binding',X+.012*sign,.004,b.z+dz*(b.depth/2+.012),.12,6.71,Math.atan2(sign,dz))
   }
  }
  add('house',side*15.8,0,14,11,7.5,Math.PI)
  add('house',side*16.1,0,side===1?-6.4:-5.55,6.12,6.7)
  for(const z of planters){
   stand('roses',side*13.4,.01,z,1.1,.99,side*right)
   add('vine',side*13.12,2.12,z,2.2,2.45,side*right)
  }
  stand('tree',side*18,.01,11.36,5.5,5.5,-side*.65,.2,.28)
 }
 for(let i=0;i<19;i++)add('roses',2*i-18,.32,south+.08,i%2?-2.11:2.11,1.28+.16*Math.cos(i*4),Math.PI)
 add('house',.74,0,-6.82,.62,6.6)
 add('house',12.83,0,-6.82,.46,6.6)
 add('house',13.05,0,-6.61,.44,6.6,-right)
 add('house',-10.35,0,-5.55,5.42,6.7)
 add('house',6.81,0,-6.82,11.62,6.6)
 for(const [x,z,h,a] of [[-9.98,5,5.9,1.25],[9.86,4.53,4.0,-1.57],[1.14,-6.04,4.86,.32],[-5.9,12.65,6,-.12],[5.7,12.36,6,.12]]){
  stand('tree',x,-.05,z,h,h,a,.14,.27)
 }
 add('leaves',-3.8,3.24,7.8,4.7,4.1)
 add('leaves',4.85,3.28,7.9,-4.8,4.3)
 if(withPeople){
  stand('pair',1.42,0,-2.61,1.46,1.76,.18,.065)
  add('owner',-3.94,.52,-9.94,1.53,1.67)
 }
 stand('kiosk',2.41,0,5.44,2.03,2.76,0,0,.77)
 // Wood behind the cutout gives the booth depth from the side lanes.
 for(const side of [-1,1]){
  for(let k=0;k<5;k++)add('timber',2.41+side*.77,0,4.6+k*.184,.19,1.98,right)
 }
 for(let k=0;k<8;k++)add('timber',1.735+k*.193,0,4.51,.197,1.98)
 stand('waypost',signpost.x,.006,signpost.z,signpost.w,signpost.h,signpost.angle,0,.27)
 stand('cat',-4.035,.012,.51,.77,.66,1.49,.03,.36)
 stand('dog',-4.74,.014,5.61,.94,.6,.76,.065)
 stand('bike',-11.36,-.03,7.74,1.85,1.64,.14,.07,.83)
 // The goose and its water jet are attached to the same fixed pedestal.
 const a=gooseAngle
 for(const side of [-1,1]){
  const off=side*gooseDepth
  add('goose',.4+off*Math.sin(a),.73,3.25+off*Math.cos(a),1.27,1.57,a)
 }
 add('stream',.4+.918*Math.cos(a),.738,3.25-.918*Math.sin(a),.81,1.51,a)

 for(let i=0;i<3;i++){
  stand('bank',-4.32,-.016,1.99+1.73*i,1.74,1.21,right,.19,.8)
  if(i!==1)stand('bank',-7.56,-.016,i?4.32:.68,i?.94:1.25,1.18,right,.18,.8)
 }
 add('up',-3.6,3.05,-4.32,8.01,3.57)
 add('stripe',-3.6,2.84,-2.65,7.86,1.85,0,1.18)
 add('edge',-3.6,2.49,-2.63,7.87,.37)
 add('shop',-3.6,2.36,-4.06,2.52,.37)
 add('shop',-3.6,2.36,-4.68,2.52,.37,Math.PI)
 add('green',-3.6,2.35,-4.35,2.54,.44)
 for(let side of [-1,1]){
  add('house',-3.6+side*4.05,.01,-7.6,6.43,6.61,side*right)
  add('binding',-3.6+side*4.05,.003,-4.37,.14,6.62,side*.76)
  add('display',-3.6+side*2.59,.01,-3.99,2.83,2.79)
  add('vine',-3.6+side*3.54,1.36,-2.58,-side*1.68,1.71)
  add('inside',-3.6+side*3.76,.02,-7.53,6.22,2.99,-side*right)
  add('display',-3.6+side*2.59,.01,-4.58,2.8,2.88,Math.PI)
  for(let i=0;i<3;i++){
   let x=-3.6+side*(1.62+i*.97),z=-3.25+(i%2)*.28
   stand((i+side+1)%3===0?'sunflowers':'roses',x,-.004,z,.97,[1.32,.97,1.6][i],-side*.18,.115)
   stand(i%2?'roses':'sunflowers',-3.6+side*2.86,.87,-6.42-i*1.25,1.11,1.33-i*.14,-side*.92,.095)
  }
 }
 const walls=list.filter(q=>q.y<.1&&[atlas.house,atlas.up,atlas.display].includes(q.o))
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
  const x=i*10,z=4.5+j*10,key='page'+i+','+j+(withPeople?'a':'b')
  const nearby=shadows.filter(q=>Math.abs(q.x-x)<5+Math.abs(q.w)/2+.34*q.h&&Math.abs(q.z-z)<5+Math.abs(q.w)/2+.21*q.h)
  const shared=!withPeople&&!sets[0].some(q=>q.o===atlas.pair&&Math.abs(q.x-x)<8.5&&Math.abs(q.z-z)<8.5)
  if(shared)atlas[key]=atlas['page'+i+','+j+'a']
  else if(!nearby.length&&!walls.some(q=>Math.hypot(q.x-x,q.z-z)<8+q.w/2))atlas[key]=atlas.stones
  else {
   const size=(i===0||Math.abs(i)===1&&j===0)?1024:512
   make(key,size,size,c=>{
    c.scale(size/1024,size/1024)
    c.drawImage(atlas.stones.canvas,0,0)
    c.save()
    c.scale(102.4,102.4);c.translate(5-x,5-z)
    c.lineJoin='round';c.lineCap='round'
    c.beginPath()
    for(const route of lanes)route.forEach(([u,v],k)=>k?c.lineTo(u,v):c.moveTo(u,v))
    for(const [width,tint] of [[1.38,'#99623418'],[1.26,'#fff7d84a'],[1.14,'#bd885512']]){
     c.lineWidth=width;c.strokeStyle=tint;c.stroke()
    }
    c.restore()
    pageShadows(c,x,z,nearby,walls)
   })
  }
  add(key,x,.006,z+5,10,10,0,right)
 }
 for(let j=0;j<=1;j++)add('spine',-1.66,.014,9.5+j*10,.48,10,0,right)
 add('spine',-1.66,.014,-.5,.48,3.7,0,right)
 add('green',-3.35,.027,-8.681,3.94,.93)
 add('floor',-3.6,.019,-4.44,7.58,6.12,0,right)
 add('roof',-3.6,3.008,-4.405,7.6,6.16,0,right)
 add('counter',-3.35,1.078,-8.644,4.124,1.148,0,right)
 add('inside',-3.63,0,-10.54,5,3.03)
 add('display',-1.05,0,-10.51,2.38,3.03)
 add('display',-6.96,0,-10.51,1.69,3.03)


 add('vine',-.89,1.67,-9.98,-1.45,1.47)
 return list
}

export function villagers(time,view){
 if(!atlas.seat0)return null
 const list=[]
 function actor(name,x,z,h,flip=false,y=0,a=1.39){
  const o=atlas[name]
  const q={o,x,y,z,h,w:h*o.canvas.width/o.canvas.height*(flip?-1:1),angle:a}
  if(name.startsWith('walk'))list.push(...fold(q,.15))
  else list.push(q)
 }
 if(view?.lane){
  const [cx,,cz]=view
  const place=(frame,x,z,flip=false)=>{
   if(Math.hypot(cx-x,cz-z)>.68)actor('resident'+frame,x,z,1.76,flip,.018,Math.atan2(cx-x,cz-z))
  }
  const phase=time*.54
  if(!view.free&&view.lane==='D')place([0,1,2,1][Math.floor(time*5)%4],-13.86,3.2+1.5*Math.sin(phase),Math.cos(phase)<0)
  if(view.free){
   for(const person of view.locals||rounds(time)){
    const {id,x,z,frame,flip,prop}=person
    const d=Math.hypot(cx-x,cz-z)
    if(d<.1)continue
    const a=Math.atan2(cx-x,cz-z)
    const reverse=id!=='usher'&&cz<z
    actor(frame,x,z,id==='post'?1.8:1.76,reverse?!flip:flip,.018,a)
    if(prop){
     // Keep each prop on the viewer-facing side of its paper figure.
     const [side,y,h]=id==='post'?[reverse?-.29:.29,.95,.14]:[-.42,1.11,.105]
     actor(prop,x+side*Math.cos(a)+.09*Math.sin(a),z-side*Math.sin(a)+.09*Math.cos(a),h,false,y+.012*Math.sin(time*2),a)
    }
   }
  }else if(view.lane==='E'){
   place(3,14.03,3.19,true)
  }
  if(!view.free&&view.lane==='C')place(7,7.44,5.12,true)
  if(view.companion){
   const [x,z,moving]=view.companion
   place(moving?4+Math.floor(time*5)%2:6,x,z)
  }
 }
 const phase=time*.47,dx=Math.sin(phase)
 const x=5.36+dx*.98,z=8.09+.035*Math.cos(phase)
 const turning=Math.cos(phase)<0
 if(!view?.free)actor('walk'+(Math.floor((dx+1)*6.15)%4),x,z,1.81,turning,.01)
 for(let [k,X,Z] of [[0,3.6,2.15],[1,4.37,3],[2,5.91,3.85],[3,5.14,2.15]]){
  const shift=view?.free?Math.sin(time*.69+k*2.3):0
  actor('seat'+k,X+.025*shift,Z,.89,X>5,.46+.012*shift,.12*shift)
 }
 return list
}
