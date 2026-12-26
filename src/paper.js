import {paintPosy} from './posy-art.js'
import {counter,arrangements} from './florist.js'
import {paintedSet,villagers} from './atelier.js'
// Each flat has a physical width and a place on the set. The same art is
// sampled by the GL renderer and by its software fallback.
const cache=new Map()
const ink='#373932',paper='#fff8e6',sand='#efc67e',rose='#bb5039',navy='#2a4860'
const sin=Math.sin,cos=Math.cos,pi=Math.PI
let c
function sheet(key,w,h,frame,fn){
 let o=cache.get(key)
 if(!o){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  o={canvas,ctx:canvas.getContext('2d'),key}
  cache.set(key,o)
 }
 if(o.frame!==frame){
  c=o.ctx;c.clearRect(0,0,w,h);c.save()
  c.lineCap='round';c.lineJoin='round';c.strokeStyle=ink
  fn();c.restore();o.frame=frame;o.pixels=null
 }
 return o
}
function path(d,f,s=ink,w=1.5){
 const a=new Path2D(d)
 if(f){c.fillStyle=f;c.fill(a)}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(a)}
}
function oval(x,y,a,b,f,s=ink,w=1.5,r=0){
 c.beginPath();c.ellipse(x,y,a,b,r,0,2*pi)
 if(f){c.fillStyle=f;c.fill()}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function ray(x,y,b,a,f,s=ink){
 c.save();c.translate(x,y);c.rotate(a)
 let d='M0 '+(-b)
 for(let i=1;i<=10;i++){let r=b*(i%2?.43:1);d+='L'+r*sin(i*.628319)+' '+(-r*cos(i*.628319))}
 path(d+'Z',f,s,1.2);c.restore()
}
function grain(w,h,n){
 let seed=32,R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 c.save();c.globalCompositeOperation='source-atop'
 for(let i=0;i<n;i++){c.globalAlpha=R()*.22;rect(R()*w,R()*h,R()*3+1,1+R(),i%2?'#502d16':'white')}
 c.restore()
}
function sky(){
 let grad=c.createLinearGradient(0,0,0,510)
 grad.addColorStop(0,'#1c344b');grad.addColorStop(.45,'#37657c');grad.addColorStop(1,'#9bc5ba')
 rect(0,0,880,520,grad)
 for(let j=0;j<105;j++)oval(5+(j*53)%863,12+(j*219)%290,1+j%3*.45,1+j%3*.45,paper,null)
 for(let j=0;j<18;j++)ray(40+(j*257)%812,14+(j*33)%217,5+j%6,j*.4,'#ffe6a0',null)
 path('M625 46C488 45 510 257 677 194C607 190 575 101 625 46Z','#ffe09b','#f9eace',3)
 path('M549 132q13 15 27 -1m-15 6 -3 6m10 -7 3 5m-4 22q11 4 16 -3',null,'#9b6547',2)
 oval(555,153,8,4,'#eb9777',null)
 for(let [x,y,k] of [[205,166,1],[410,94,.5],[714,222,.67],[50,280,.8]]){
  c.save();c.translate(x,y);c.scale(k,k)
  path('M-85 9Q-84 -9 -50 -9C-44 -44 -3 -54 12 -18C31 -30 50 -28 56 -9Q95 -7 86 6Z','#c3dad2','#294853',2)
  path('M-66 16H32M44 16H63M-27 23H21',null,'#f9e8c0',2);c.restore()
 }
 path('M0 342Q112 224 217 295T406 315Q480 281 560 335Q705 248 880 293V520H0Z','#57868b')
 path('M0 297L145 326 238 361 307 351 398 379 526 332 591 338 778 282 880 335V520H0Z','#2b5363')
 for(let i=0;i<5;i++){let x=133+42*i,y=326+10*i
  rect(x,y-48,36,52,i%2?'#f4c18b':paper)
  path('M'+(x-4)+' '+(y-48)+'l22 -24 23 24Z',rose);rect(x+12,y-36,8,15,navy);rect(x+8,y-12,8,18,navy)
 }
 path('M130 331L140 187H167L177 331Z',paper)
 path('M134 212L169 204L171 235L133 245Z M132 278L172 265L174 292L131 303Z',rose)
 path('M135 191H172V159H135Z','#ffdc77')
 path('M127 159L153 133L179 159Z',rose);path('M153 134V115M130 191H177M142 160V190M165 160V190',null,paper,3)
 for(let j=0;j<4;j++)path('M180 '+(158+j*10)+'l'+(50-j*6)+' '+(-18+12*j),null,'#f1d69e',2)
 rect(0,370,880,150,'#386978')
 for(let i=0;i<60;i++)rect((i*121)%880,374+i*2.4,12+i%10*3,1.5,i%3?'#aacac1':sand)
 grain(880,520,37000)
}
function ship(){
 path('M20 149Q130 171 244 140L218 181Q139 191 51 183Z',rose,ink,3)
 path('M31 159Q131 180 233 152M119 162L117 12',null,paper,4)
 path('M127 34Q144 102 125 146L224 135Z','#fff2c5',ink,3)
 path('M110 34Q56 67 41 137Q77 123 110 147Z',paper,ink,3)
 path('M79 70L74 127M94 58L91 132',null,'#dbc198',1.2)
 path('M117 12Q93 17 66 7L79 19L61 28L117 31Z','#e48555')
 for(let i=0;i<6;i++)oval(82+i*22,176-i*.5,3,3,sand)
}
function sea(){
 for(let j=0;j<3;j++){
  let d='M-20 150'
  for(let i=0;i<13;i++)d+=' L'+(i*76-40-j*10)+' '+(34+j*42)+'q22 22 57 -16q-5 24 19 16'
  path(d+'V160H-20Z',['#659b99','#3f848c','#1c485c'][j],'#f6e5b6',3)
 }
}
function stage(){
 for(const side of [0,1]){
  c.save();if(side){c.translate(960,0);c.scale(-1,1)}
  path('M6 9H204Q191 180 86 293Q135 372 141 596L9 590Z','#af4837')
  path('M32 3L170 18Q167 167 64 290Q103 383 107 583L24 595Z','#d86746')
  path('M18 0L96 4Q88 221 36 295Q55 383 49 594H15Z','#853b36')
  for(let i=0;i<6;i++)path('M'+(23+i*24)+' 68 Q'+(21+i*21)+' 170 '+(24+i*11)+' 296Q'+(26+i*14)+' 400 '+(34+i*20)+' 579',null,'#64392c',2)
  path('M6 278L91 296L84 315L6 300Z',sand);path('M64 307Q115 307 102 358',null,sand,5)
  ray(103,360,18,.12,sand)
  c.restore()
 }
 for(let i=0;i<8;i++){
  c.save();c.translate(i*119,0)
  path('M3 5H129V35Q60 104 3 36Z','#c35a41')
  path('M9 34Q63 88 121 33',null,'#ffcf72',5);c.restore()
 }
 for(const [x,y] of [[210,129],[286,86],[766,140],[828,100],[510,111]]){
  path('M'+x+' 45V'+y,null,paper,1.5);ray(x,y,19,.35,sand)
 }
 grain(960,600,20000)
}
function limb(points,w,f){
 for(let [color,r] of [[ink,w+2.6],[f,w]]){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
  c.strokeStyle=color;c.lineWidth=r;c.stroke()
 }
}
function puppet(role,t,phase){
 // Jointed paper figures. Local units are measured from ground contact.
 const walker=role==='post',reader=role==='book',child=role==='audience',florist=role==='flowers',guest=role==='tea',viewer=role==='viewer'
 if(viewer){
  c.save();c.translate(128,355)
  limb([[-26,-129],[-28,-28]],20,navy);limb([[26,-129],[29,-28]],20,navy)
  c.rotate(sin(t*1.4)*.034)
  path('M-34 -204Q-68 -199 -57 -117L-47 -72L55 -72L61 -144Q65 -208 27 -210Z','#508489')
  for(let y=-178;y<-86;y+=16)path('M-52 '+y+'q53 7 105 0',null,paper,5)
  oval(0,-213,42,46,'#663f30')
  for(let i=0;i<8;i++)oval(-32+i*9,-189+9*sin(i*.48),9,10,'#663f30',null)
  oval(0,-249,76,13,'#edc77d');path('M-47 -251Q-52 -303 0 -298Q50 -297 46 -251Q4 -240 -47 -251Z','#e3b66c')
  path('M-47 -266Q0 -254 46 -266L46 -251Q-1 -239 -47 -251Z',navy)
  c.restore();return
 }
 let skin=reader?'#c8845c':'#f4c59f',coat=walker?'#6386a0':florist?'#5e8876':child?'#cf6946':reader?'#c69551':'#477367',hair=guest?'#7b5546':reader?'#353534':'#6b4132'
 const step=walker?sin(phase):0,shift=walker?3*Math.abs(cos(phase)):0
 c.translate(128,355)
 for(const k of [-1,1]){
  let dx=k*step*46,up=walker?Math.max(0,k*cos(phase))*15:0
  let x=k*13+dx,y=-12-up
  limb([[k*14,-145-shift],[k*15+dx*.42+up,-84-up*.42],[x,y]],16,walker?'#394e60':'#594e40')
  oval(x+6,y+4,17,6,ink,ink,1,.01)
 }
 c.translate(0,-shift)
 const swing=Math.sin(t*1.5)*.06
 c.rotate(walker?.04:swing*.26)
 limb([[-19,-223],[-24-step*29,-173],[-18-step*54,-132]],17,coat)
 oval(-18-step*54,-125,8,11,skin)
 path('M-21 -247 Q-9 -253 16 -241L30 -211L24 -184L37 -126Q-2 -116 -42 -126L-30 -195Q-38 -228 -21 -247Z',coat,ink,2.4)
 if(florist||guest)path('M-13 -235L14 -236L24 -191L55 -89Q0 -75 -55 -90L-25 -183Z','#f5deaa',ink,2)
 if(walker){
  path('M24 -237L-30 -154',null,'#804a32',7)
  path('M-55 -179L-4 -167L-14 -123L-64 -131Z','#ac6039',ink,2)
  path('M-55 -179L-36 -153 -4 -167',null,ink,2);oval(-35,-151,3,3,sand)
 }
 c.save();c.translate(0,-243);c.rotate(reader?.27+.04*sin(t):florist?.14+swing:swing)
 oval(-4,-30,33,35,hair)
 path('M-13 -45 Q18 -63 24 -31 L34 -21 L27 -17 Q25 5 7 2 L4 12 L-12 10Z',skin,ink,2)
 path('M-28 -12Q-38 -48 -20 -55Q-5 -68 29 -53Q29 -41 -6 -36L-16 -15Z',hair,ink,2)
 oval(-10,-22,6,8,skin);oval(12,-18,7,4,'#e69374',null)
 if(sin(t*1.8)<.985)oval(16,-29,2,3,ink,null)
 else path('M13 -29h6',null,ink)
 path('M14 -9q3 3 8 -1 M10 -36q5 -3 10 0',null,ink,1.7)
 if(walker||reader){
  path('M-37 -48Q-33 -79 6 -73Q31 -72 31 -51Z',walker?navy:rose,ink,2)
  oval(16,-50,29,4,walker?'#355674':rose);oval(-6,-59,5,5,sand)
 }else if(child){
  oval(-4,-45,39,31,'#cf7147');oval(-2,-33,58,9,'#e88859')
 }else{
  oval(-29,-49,17,16,hair);path('M-32 -65Q0 -77 12 -48',null,rose,5)
 }
 if(child)oval(-3,-25,28,25,hair)
 c.restore()
 path('M-28 -247L15 -239L12 -227L-31 -235Z',walker?rose:paper)
 let a=walker?step*46:0,b=sin(t*2.35)*4
 if(reader){
  path('M21 -190L53 -200L85 -221L89 -168L57 -144L25 -145Z','#903e33')
  path('M20 -197L54 -204L83 -228L86 -220L54 -197L19 -189Z',paper)
  path('M55 -196L57 -148',null,'#ffcc77',3)
 }else if(florist){
  for(let i=0;i<5;i++){
   let x=39+i*11+b,y=-207-22*sin(i*.7)
   path('M39 -139L'+x+' '+y,null,'#477349',3)
   for(let j=0;j<6;j++)oval(x+7*cos(j),y+7*sin(j),5,5,i%2?rose:paper,ink,1)
   oval(x,y,4,4,sand)
  }
 }else if(guest){
  oval(73,-179+b,9,9,paper);rect(38,-193+b,30,19,paper)
 }
 let hx=walker?-5+a:child?28:reader?49:49+b,hy=walker?-133:child?-155:reader?-156:-171+b
 limb([[-23,-219],[-16+a*.45,-166],[hx-3,hy]],18,coat)
 oval(hx,hy,9,8,skin)
 path('M-23 -227L-24 -217M-24 -175L-11 -179',null,'#ffffff8c',2.5)

}
function bookSign(word,shade,symbol){
 rect(0,0,512,116,shade)
 c.strokeStyle=paper;c.lineWidth=3;c.strokeRect(7,7,498,102)
 c.fillStyle=paper;c.font='italic bold 65px Georgia,serif';c.textAlign='center';c.fillText(word,256,80)
 for(let x of [39,473])ray(x,58,14,.12,sand,null)
 grain(512,116,3800)
}
export function flats(p,time,people,castTime=time,inked=false){
 const list=[],frame=Math.floor(time*12),t=frame/12
 function add(o,x,y,z,w,h,angle=0){
  list.push({o,x,y,z,w,h,angle})
 }
 if(!inked){
 add(sheet('sky',880,520,0,sky),5,1.02,1.09,4.4,2.57)
 add(sheet('ship',264,198,0,ship),5.04+.47*sin(t*.48),1.45+.03*cos(t*1.7),1.164,1.26,.95)
 add(sheet('sea',880,160,0,sea),5,1,1.205,4.4,.73)
 add(sheet('stage',960,600,0,stage),5,.59,1.32,4.67,3.23)
 }
 if(inked)add(sheet('box-office',512,116,0,()=>bookSign('Box office','#346251')),2.41,1.53,5.455,1,.23,0)
 if(inked&&p[2]>5.05)add(sheet('rose-gate',512,116,0,()=>bookSign('Rose Garden','#486651')),-6.14,2.91,5.16,1.86,.42)
 add(sheet('cafe',512,116,0,()=>bookSign('Café','#346251')),-15.73,3.29,-5.23,2.78,.63)
 add(sheet('book-sign',512,116,0,()=>bookSign('Bookshop','#884431')),16.03,3.26,-5.92,3.2,.73)
 if(p.free){
  for(const mark of p.prints||[]){
   const o=sheet('ink-boot'+mark.side,88,172,0,()=>{
    if(mark.side<0){c.translate(88,0);c.scale(-1,1)}
    path('M23 102C18 84 5 68 8 42C10 14 30 3 52 7C81 12 84 48 76 69L64 100Z M24 118L62 115L64 148Q60 166 43 165Q22 163 23 146Z','#96785a','#fff6dc',5)
   })
   list.push({o,x:mark.x,y:.026,z:mark.z,w:.162,h:.32,angle:mark.angle,tilt:Math.PI/2})
  }
  if(p.showFlowers&&p[2]<1&&p[0]>-8&&p[0]<1){
   for(const item of arrangements(p.guestFlowers)){
    const art=sheet('posy-'+item.index+'-'+item.dye,420,550,0,()=>paintPosy(c.canvas,item,0,[1,0]))
    add(art,item.x,counter.y,counter.z,counter.w,counter.h)
   }
  }
  // A second, eye-level plaque remains visible beneath the awning at close range.
  for(const [label,x,z,colour] of [['Café',-15.73,-5.43,'#346251'],['Bookshop',16.03,-6.23,'#884431'],['Étoile',10.76,-6.61,'#456471']]){
   add(sheet('door-'+label,512,116,0,()=>bookSign(label,colour)),x,1.59,z+.212,.78,.177)
  }
  add(sheet('house-sign',512,116,0,()=>bookSign('Étoile','#456471')),10.76,3.13,-6.29,2.26,.51)
  add(sheet('cinema-sign',512,116,0,()=>bookSign('Cinema','#884431')),5,3.69,1.12,2.27,.515)
 }
 if(inked)list.unshift(...paintedSet(people,p.garden))
 if(people===2)return list
 function actor(id,x,z,h,flip=false,y=.02,phase=0){
  let d=Math.hypot(x-p[0],z-p[2])
  if(d>23||d<.55)return
  const T=Math.floor(castTime*12)/12
  add(sheet(id,256,364,T,()=>puppet(id,T,phase)),x,y,z,(flip?-1:1)*h*256/364,h,Math.atan2(p[0]-x,p[2]-z))
 }
 // The post carrier follows an ellipse beside the square, clear of the fountain.
 const f=castTime*.38,px=4.84+1.87*sin(f),pz=8.22+.13*cos(f)
 const residents=villagers(castTime,p)
 if(residents)list.push(...residents)
 else actor('post',px,pz,1.8,cos(f)*cos(p[3])<0,.017,13*sin(f))
 if(!inked)actor('flowers',-3.82,-9.87,1.91,false)
 if(!inked)actor('book',16.83,1.72,1.86,true)
 if(!inked)actor('tea',-16.86,.68,1.78)
 if(!residents)actor('audience',4.35,2.93,1.49,false,-.085)
 if(!residents)actor('viewer',5.91,3.81,1.63,false,-.014)
 return list
}
