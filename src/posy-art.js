// Orthographic turntable. Each flower grows at its own point in space.
// Only the painted petal and leaf sprites are cached, never the whole turn.
import {matrix} from './vision.js'
import {applyVision} from './optics.js'
const tau=Math.PI*2,ink='#654630',seeded=n=>()=>((n=n*16807%2147483647)-1)/2147483646
const petals=new Map()
function pen(c){
 const line=(d,fill,stroke=ink,w=1.2)=>{
  const p=typeof d==='string'?new Path2D(d):d
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
 }
 const dot=(x,y,r,fill,edge,w)=>{const d=new Path2D();d.arc(x,y,r,0,tau);line(d,fill,edge||null,w)}
 return [line,dot]
}
const floral=[
 ['#eca58e','#f27860','#b94a35','#fff1d3'],
 ['#f8d7ba','#ffaf81','#dc7952','#fff8e0'],
 ['#f4cd68','#efad3e','#c98826','#fff4a0'],
 ['#fffdf0','#fff9de','#ffeac1','#fffefa'],
 ['#f4abac','#ee877f','#c85b53','#ffe5d4']
]
function sprite(kind,k){
 const key=kind+'-'+k
 if(petals.has(key))return petals.get(key)
 const el=document.createElement('canvas')
 el.width=el.height=192
 const c=el.getContext('2d'),rnd=seeded(7287+k*777+kind*255),[line,dot]=pen(c)
 c.translate(96,96);c.scale(2,2);c.lineCap='round';c.lineJoin='round'
 if(kind===5){
  const greens=['#8b9b58','#687d45','#98ae7f','#b2b567','#486945']
  line('M0 42Q-4 3 0 -43Q-38 -14 0 42',greens[k%5],'#415328',1.4)
  line('M0 42Q28 2 0 -43L-1 24Z',greens[(k+1)%5],'#3e5427',1.3)
  line('M1 45Q-4 7 0 -41M-1 13L-11 -4M-1 7L10 -12M-1 -10L-10 -24M-1 -13L6 -26',null,'#e2e098',1.1)
 }else{
  const col=floral[kind]
  c.rotate(rnd()*tau)
  const rose=kind===0||kind===4
  const rings=rose?[8,7,6,5,3]:[13,10]
  for(const [j,count] of rings.entries()){
   c.save()
   c.rotate(.7*j)
   const r=1-j*(rose?.175:.19)
   c.scale(r,r)
   for(let i=0;i<count;i++){
    c.rotate(tau/count)
    c.save();c.scale(.9+.16*rnd(),.88+.14*rnd())
    const p=rose?'M-6 -7C-10 -16 -27 -31 -12 -38Q-5 -44 2 -40C12 -44 25 -32 15 -22Q8 -7 -6 -7Z':'M-4 -5Q-16 -33 -6 -41Q-3 -44 0 -40C11 -51 13 -24 3 -6Z'
    line(p,col[i%4===1?0:1],'#7c4f37',1.04/r)
    line(rose?'M-7 -9L-15 -29Q3 -20 15 -29Q10 -12 -7 -9':'M-3 -8L-6 -30L1 -18L5 -33L3 -8',col[2]+'a3',null)
    line(rose?'M-14 -33Q-11 -40 -2 -37M3 -37L10 -35':'M-4 -36L-2 -22',null,col[3],2/r)
    c.restore()
   }
   c.restore()
  }
  if(rose){
   dot(0,0,6,col[2],ink,1)
   line('M-5 0Q-3 -6 2 -3Q6 -1 1 2L0 0',null,col[3],1.6)
  }else{
   dot(0,0,12,'#dda129','#81552b',1)
   for(let n=0;n<42;n++){
    const a=n*2.4,r=Math.sqrt(rnd())*11
    dot(Math.sin(a)*r,Math.cos(a)*r,1+rnd(),['#a35c26','#ffd760','#fff095'][n%3])
   }
  }
 }
 c.globalCompositeOperation='source-atop'
 for(let n=0;n<1100;n++){
  c.fillStyle=n%2?'#fff7ce46':'#572e211d';c.fillRect(88*rnd()-44,88*rnd()-44,rnd()*2.4,.5+rnd())
 }
 petals.set(key,el)
 return el
}
function cluster(variant){
 const rnd=seeded(369+variant*1549),garden=[]
 for(let i=0;i<98;i++){
  const a=i*2.39996+variant*.41
  const r=Math.sqrt(rnd()),leaf=i<35,small=i>=35&&i<65
  const rad=leaf?118+rnd()*47:small?38+r*126:r*128
  const height=leaf?125+rnd()*105:small?48+rnd()*130:65+rad*rad*.005+30*rnd()
  const kind=leaf?5:small?3:[0,3,4,2,1,3,0,3,1,4,3][i%11]
  garden.push({a,rad,height,kind,k:i%5,size:leaf?40+rnd()*21:small?7+rnd()*9:25+rnd()*16,lean:rnd()-.5})
 }
 return garden
}
const garden=Array.from({length:4},(_,i)=>cluster(i))
export const dyes=[[122,86,205],[31,136,121],[38,112,204],[215,96,139]]
export function paintPosy(canvas,{index,dye,name,own},angle=0,view=[1,80]){
 const c=canvas.getContext('2d',{willReadFrequently:true}),[line,dot]=pen(c)
 const rnd=seeded(581)
 c.setTransform(canvas.width/420,0,0,canvas.height/550,0,0);c.clearRect(0,0,420,550)
 c.translate(210,0);c.lineCap='round';c.lineJoin='round'
 const cos=Math.cos(angle),sin=Math.sin(angle),front=cos>0
 const bow='rgb('+dyes[dye].join(',')+')',green='rgb(84,113,53)'
 // Folded paper at the back, stems, leaves and flower heads in depth order.
 line('M-47 355L-165 178L-109 143L-77 107L-18 145L56 122L86 156L149 133L147 191L184 208L44 361Z','#e6c18c',ink,1.7)
 const heads=garden[index].map(p=>{
  const x=Math.sin(p.a+angle)*p.rad,z=Math.cos(p.a+angle)*p.rad
  return {...p,x,z,y:p.height+z*.14}
 }).sort((a,b)=>a.z-b.z)
 for(let i=0;i<heads.length;i++){
  const {x,y}=heads[i]
  line('M'+x+' '+y+'Q'+x*.65+' '+(y+68)+' '+x*.26+' 342',null,i%3?green:'#697537',i%5?2:4)
 }
 for(const p of heads){
  const {x,y,z,kind,size}=p
  c.save();c.translate(x,y)
  c.rotate(kind===5?x/146+p.lean*.8:p.lean)
  c.scale(1,kind===5?1:.94-Math.abs(z)/820)
  c.drawImage(sprite(kind,p.k),-size,-size,2*size,2*size)
  c.restore()
 }
 // The centre tie and the flared base have different turning radii.
 for(let i=0;i<17;i++){
  let a=angle+i*2.4
  const x=42*Math.sin(a),end=497+Math.sin(i*4.3)*19+Math.cos(a)*5
  line('M'+(x*.53)+' 417L'+x+' '+end,null,'#55592c',7)
  line('M'+(x*.53)+' 417L'+x+' '+end,null,i%3?green:'#b1ac58',4.6)
 }
 line('M-127 232L-53 369L-85 479Q-3 496 89 470L53 369L130 224Z','#edcd98',ink,1.6)
 const fold=(x,y,z,a)=>[x*Math.cos(a)+z*Math.sin(a),y]
 const papers=[]
 for(let i=0;i<8;i++){
  const a=angle+i*Math.PI/4,vis=Math.cos(a)
  if(vis<-.03)continue
  const shift=7*Math.sin(6*i+2),tip=181+Math.sin(i*3.4)*22
  const pts=[[-44,475,62],[-22,367,47],[-70,244,112],[-55+shift,tip,121],[79,241,111],[25,366,45],[52,467,61]].map(p=>fold(...p,a))
  papers.push({vis,pts,i,a})
 }
 for(const {pts,i,a} of papers.sort((a,b)=>a.vis-b.vis)){
  const p=pts.map(v=>v.join(' '))
  line('M'+p.join('L')+'Z',['#f3d9ae','#fff0ca','#ffedc6','#f6dbac'][i%4],ink,1.3)
  line('M'+p[3]+'L'+p[4]+'L'+p[5]+'Z','#fff9e993','#ad8051',.8)
  line('M'+p[0]+'L'+p[1]+'L'+p[6]+'Z','#c2975c24',null)
  for(let k=0;k<6;k++){
   const d=-29+k*11+rnd()*4
   line('M'+fold(d,454,61,a).join(' ')+'L'+fold(d*.5,366,48,a).join(' ')+'L'+fold(d*1.7,262,115,a).join(' '),null,k%2?'#a9713449':'#fffdfa91',1.17)
  }
 }
 c.save();c.globalCompositeOperation='source-atop'
 for(let i=0;i<2500;i++){
  c.fillStyle=i%3?'#fffbdf56':'#a459352a';c.fillRect(rnd()*320-160,204+rnd()*283,1+rnd()*2,1)
 }
 c.restore()
 line('M-58 345Q0 355 58 344L56 377Q9 388 -56 379Z',bow,ink,1.9)
 line('M-55 349Q0 360 55 348M-50 375Q7 382 51 374',null,'#fff9ef90',1.6)
 if(front){
  c.save();c.translate(56*sin,363);c.scale(Math.max(.035,cos),1)
  for(let s of [-1,1]){
   c.save();c.scale(s,1)
   line('M3 3Q25 59 58 109L69 82L105 85Q55 43 15 -3Z',bow,ink,2)
   line('M13 15Q43 69 60 99M25 17L90 78',null,'#fff9eaa1',1.6)
   line('M6 0Q80 -81 112 -54Q136 -42 129 0C129 37 121 57 94 51Q55 44 6 13Z',bow,ink,2.1)
   line('M15 8Q72 -21 111 -10Q82 -31 28 -4M19 15Q107 50 126 20Q120 87 19 15','#271b3f4a','#2f24395c',1)
   line('M19 -3Q85 -68 111 -50M119 -45L124 -33M19 15Q88 52 114 44',null,'#fff4e499',2.2)
   c.restore()
  }
  line('M-18 -14Q-6 -24 17 -16L22 14Q3 21 -20 17Z',bow,ink,2)
  line('M-15 -11Q0 -16 12 -11M-14 2L-14 13',null,'#fff6ca99',2.1)
  c.restore()
 }else{
  c.save();c.translate(-56*sin,364);c.scale(-cos,1)
  line('M-24 -6Q6 -18 23 -4M-14 -7Q-64 -42 -26 26Q-10 38 -2 23',null,'#61482d',3.4)
  line('M-24 -6Q6 -18 23 -4M-14 -7Q-64 -42 -26 26Q-10 38 -2 23',null,'#ffefd6',1.4)
  c.rotate(.069)
  c.shadowColor='#593c2259';c.shadowBlur=8;c.shadowOffsetY=4
  line('M-104 61L-73 18L104 18L103 103L-75 103Z','#fff9e5','#765233',1.8)
  c.shadowColor='transparent';line('M-95 61L-69 25H97V96H-70Z',null,'#bf8050',1)
  dot(-73,60,7,'#b68645',ink,1);dot(-73,60,4,'#5c4c31')
  line('M-74 60Q-93 14 -34 -2',null,'#69482d',3)
  line('M-74 60Q-93 14 -34 -2',null,'#fbe3b6',1.3)
  c.textAlign='center';c.fillStyle='#81452b';c.font='bold 13px Georgia';c.fillText('A Z A H A R',15,46)
  c.fillStyle='#2b3f32';c.font='bold 32px Batang, serif';c.fillText(name,14,83,143)
  c.restore()
 }
 // Composite the unmodified paint first, including the paper, shadows
 // and highlights. Apply exactly one transform to this fresh sRGB frame.
 if(view[1]){
  const frame=c.getImageData(0,0,canvas.width,canvas.height)
  applyVision(new Uint32Array(frame.data.buffer),matrix(...view))
  c.putImageData(frame,0,0)
 }
}
