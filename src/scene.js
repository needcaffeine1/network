import {south} from "./lanes.js"
// Floor plan in metres. The same samples drive both cameras, the path and its distance.
export const eye=2.36,door=-4.4,cx=-3.6,F=[.4,3.25]
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),mix=(a,b,t)=>a+(b-a)*t
export const gooseAngle=-.56,gooseDepth=.062
export const signpost={x:-.34,z:6.44,w:1.78,h:2.13,angle:.16}
export function signTargets(){
 const {x,z,w,h,angle}=signpost
 return [[.30,.83],[.70,.62]].map(([u,v])=>{
  const d=w*(u-.5)
  return [x+d*Math.cos(angle),h*v,z-d*Math.sin(angle)]
 })
}
const start=[[.65,10.8],[.58,9.05]],end=[[-3.6,-1.7],[cx,-3.05],[cx,door],[-3.86,-5.85],[-4.35,-7.31]]
const ways=[
 {id:'A',title:'Fountain',stop:'Goose Fountain',hint:'The invitation · Story',note:'Look for the red awning beyond the goose.',mid:4,path:[[-1.04,7.46],[-2.29,5.82],[-2.62,3.22],[-2.56,1.1],[-3.16,-.42]]},
 {id:'B',title:'Garden',stop:'Garden',hint:'One last photo · Story',note:'Follow the path past the postbox and between the flower beds.',mid:5,path:[[-1.56,8.08],[-4.62,7.96],[-6.17,6.68],[-6.14,3.65],[-6.05,1.02],[-4.91,-.48]]},
 {id:'C',title:'Cinema',stop:'Open-air cinema',hint:'Two seats together · Story',note:'Follow the path behind the screen to the flower shop.',mid:3,path:[[2.77,7.59],[5.31,6.84],[7.38,5.8],[8.13,3.35],[8.04,.15],[6.67,-1.22],[3.31,-1.63],[.32,-1.52],[-1.84,-1.42]]},
 {id:'D',title:'Café',stop:'Café',hint:'Something sweet · Story',mid:7,path:[[-.62,9.72],[-2.38,10.55],[-6,9.92],[-11.84,9.64],[-14.8,7.46],[-15.08,4.28],[-14.68,.7],[-13.89,-2.92],[-10.37,-3.58],[-8.52,-2.31],[-7.38,-1.42],[-5.53,-1.35]]},
 {id:'E',title:'Bookshop',stop:'Bookshop',hint:'A little bookmark · Story',mid:7,path:[[2.79,9.12],[5.26,9.17],[9.48,10.26],[13.56,8.85],[15.09,6.52],[15.57,3.68],[15.16,.69],[13.72,-3.17],[9.45,-4.68],[6.61,-4.89],[3.4,-3.48],[1.51,-1.83],[.12,-1.36],[-1.57,-1.36]]}
]
function sample(way){
 const P=way.points||[...start,...way.path,...end],route=[]
 let len=0
 for(let i=0;i<P.length-1;i++)for(let j=0;j<=50;j++){
  if(i&&j===0)continue
  const t=j/50,p=[0,1].map(k=>{
   let [a,b,c,d]=[-1,0,1,2].map(n=>P[clamp(n+i,0,P.length-1)][k])
   if(i===0)d=c
   if(i===P.length-end.length)a=b
   return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
  })
  if(route.length){let prev=route.at(-1);len+=Math.hypot(prev[0]-p[0],prev[1]-p[1])}
  route.push([...p,len])
 }
 const at=n=>route[n*50][2]
 return {...way,route,length:len,fork:at(1),join:at(P.length-end.length),stops:[0,at(way.mid),at(P.length-3),len],names:['Square',way.stop,'Doorstep','Shop']}
}
export const paths=ways.map(sample)
// The café is on the west side of the block. Leave by the terrace and
// cross the south side of the square, between the sign and the postbox.
export let gardenExit
export const garden={x:-6.14,arch:5.05,table:.25,gateIndex:200,deskIndex:276}
export function useCafeWalk(){
 const green=paths[1]=sample({...ways[1],points:[...start,[-1.43,8.02],[-4.15,8.6],[-6.13,8.59],[-6.14,4.83],[-6.14,1.1],[-5,-.4],...end]})
 const desk=green.route[garden.deskIndex]
 gardenExit=sample({...ways[1],mid:4,points:[desk.slice(0,2),[-6.14,5.1],[-6.1,6.94],[-4.63,7.89],[-2.89,7.95],[-1,7.62],[.96,7.55],[2.74,6.6],[4.42,6],[4.98,5.24]]})
 gardenExit.join=gardenExit.length+10
 gardenExit.look=[[0,Math.PI],[3,Math.PI],[5.8,1.74],[9,1.5],[12,1.15],[gardenExit.length,0]]
 green.look=[[0,-.31],[1.55,-.31],[4.6,-1.32],[6,-1.32],[green.route[200][2],0],[desk[2],0]]

 const way=ways[3]
 const points=[...start,...way.path.slice(0,5),[-15.4,-.25],[-16.02,1.9],[-16.04,6.65],
  [-14.23,9.25],[-11.6,9.95],[-7.4,9.64],[-4.32,8.12],
  [-1.92,7.72],[.9,7.63],[3.1,6.42],[4.68,5.96],[4.98,5.24]]
 const lane=sample({...way,points})
 const at=i=>lane.route[i*50][2]
 lane.join=lane.length+10
 lane.stops=[0,at(7),at(14),lane.length]
 lane.names=['Square','Café','Fountain','Cinema']
 lane.look=[[0,-.31],[1,-.31],[5.1,-1.57],[13,-1.57],[at(6),-.14],
  [at(7),-.08],[at(8),-2.99],[at(9),-3.64],[at(10),-4.39],
  [at(11),-4.71],[at(12),-5.02],[at(14),-4.76],[at(15),-5.13],
  [at(16),-5.05],[at(17),-5.92],[at(18),-6.283]]
 paths[3]=lane
 // Ticket window and gate are separate stops on the approach to the screen.
 const cinema=sample({...ways[2],points:[...start,[2.65,7.4],[4.04,6.65],[4.62,5.98],[4.98,5.24]]})
 cinema.stops=[0,cinema.route[100][2],cinema.route[200][2],cinema.length]
 cinema.join=cinema.length+10
 cinema.look=[[0,-.31],[1,0],[2.6,.58],[4.4,-.12],[6.38,.63],[cinema.length,0]]
 paths[2]=cinema
 const east=sample({...ways[4],points:[...start,...ways[4].path.slice(0,5),[15.57,-.81],[14.94,-2.76],[13.72,-3.28],[10.91,-3.3]]})
 paths[4]=east
 east.stops=[0,east.route[350][2],east.route[450][2],east.length]
 east.join=east.length+10
 east.look=[...headings.E.filter(([s])=>s<18),[19,.09],[east.stops[1],.09],[east.stops[2],-1.27],[east.length,-.23]]
 // Use the same point on the pavement for both sides of the florist visit.
 paths[0].entry=paths[0].route[350][2]
 const firstOutside=200
 const [,,offset]=evening.route[firstOutside]
 evening.outside=offset
 for(const [i,path] of paths.entries()){
  let points=path.route
  if(i===1)points=[...points.slice(0,garden.deskIndex),...gardenExit.route]
  if(i===0)points=[...points.filter(([,,s])=>s<path.entry),...evening.route.slice(firstOutside)]
  if(i===2){
   const first=points.slice(0,101)
   points=[...first,...first.slice(0,-1).reverse(),...points.slice(1)]
  }
  let distance=0
  const route=points.map(([x,z],j)=>{
   if(j)distance+=Math.hypot(x-points[j-1][0],z-points[j-1][1])
   return [x,z,distance]
  })
  path.preview={...path,route,length:distance}
 }
}
// From the counter, through the shop door, around the goose and up the centre aisle.
const evening=sample({id:'A',evening:true,mid:5,stop:'Fountain',points:[
 [-4.35,-7.31],[-3.76,-5.76],[-3.6,-4.4],[-3.6,-2.64],[-3.6,-1.7],[-2.65,.85],
 [-2.41,3.39],[-1.93,4.95],[-.77,5.48],[.61,5.65],[1.91,6.34],[3.12,6.39],[4.23,5.85],[4.98,5.24]
]})
evening.names=['Shop','Goose Fountain','Aisle','Cinema']
evening.stops=[0,evening.route[300][2],evening.route[515][2],evening.length]
export let active,route,length,stops,names
export function selectWay(i){active=i===6?gardenExit:i===5?evening:paths[i];({route,length,stops,names}=active)}
selectWay(0)
export function pos(s){
 let lo=0,hi=route.length-1;s=clamp(s,0,length)
 while(hi-lo>1){let m=(lo+hi)>>1;if(route[m][2]<s)lo=m;else hi=m}
 let a=route[lo],b=route[hi],t=(s-a[2])/(b[2]-a[2])
 return [mix(a[0],b[0],t),mix(a[1],b[1],t)]
}
// The book stays level between corners. Only the large turns of a street
// change the viewing direction. A drag always adds the same angle.
const headings={
 A:[[0,-.31],[3.7,-.31],[8.3,-.145],[10.8,-.145],[13.8,0]],
 B:[[0,-.31],[1.55,-.31],[4.6,-1.32],[5.6,-1.32],[10.25,0],[12.6,0],[16.3,.58],[18.7,0]],
 C:[[0,-.31],[1,-.31],[4.8,.74],[7.4,.74],[11.6,0],[13.2,0],[18.5,-1.54],[24,-1.54],[27.6,0]],
 D:[[0,-.31],[1,-.31],[5.1,-1.57],[13,-1.57],[19,-.30],[22.8,-.30],[27,.32],[31,1.63],[37.4,1.63],[40.24,0]],
 E:[[0,-.31],[1,-.31],[5.1,1.57],[12,1.57],[18.5,.26],[22,.26],[26,-.4],[31,-1.47],[37,-1.47],[42,-1.17],[46.59,0]],
 evening:[[0,2.96],[6,2.96],[9,2.62],[13.8,1.59],[16.5,1.59],[19.94,.06]]
}
const ease=t=>clamp(t)**2*(3-2*clamp(t))
export function pose(s,turn=0,tilt=0){
 const [x,z]=pos(s)
 const keys=active.look||headings[active.evening?'evening':active.id]
 let yaw=keys[0][1]
 for(let i=1;i<keys.length;i++){
  const [start,a]=keys[i-1],[end,b]=keys[i]
  yaw=mix(a,b,ease((s-start)/(end-start)))
  if(s<=end)break
 }
 const indoors=active.evening?1-ease((s-2.75)/3.8):ease((s-active.join+1.15)/3.8)
 const counter=active.evening||active.look?0:ease((s-stops[2])/(length-stops[2]))
 const height=mix(eye,1.72,indoors)
 const pitch=mix(-.156,-.102,indoors)-.066*counter
 return [x,height,z,yaw+.365*counter+turn,pitch+tilt]
}
export function mesh(inked=false){
 const tris=[],lines=[],pal=new Map()
 let seed=792,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const ink='525955',cream='fff7e4',chalk='fffaf0',wall='f4ead9',stone='e5d8c4',shadow='cfc4b1',roof='c68a6f',green='60887c',glass='a2bcb8',dark='385951',red='ce5845',brass='ba8848',taupe='a99174',wood='bf9169',tau='d6c1a6',sky='cbdfe6'
 function color(c,f=1){
  const key=c+'_'+Math.round(f*1000)
  if(!pal.has(key))pal.set(key,c.match(/../g).map(x=>clamp(parseInt(x,16)*f/255)))
  return pal.get(key)
 }
 function line(a,b,c=ink,k=1){let col=color(c,k);lines.push(...a,...col,...b,...col)}
 function poly(v,c,f=1,border=false){
  let col=color(c,f)
  for(let i=2;i<v.length;i++)tris.push(...v[0],...col,...v[i-1],...col,...v[i],...col)
  if(border)for(let i=0;i<v.length;i++)line(v[i],v[(i+1)%v.length],border===true?ink:border)
 }
 function floor(x,z,w,d,c,y=.003,f=1,b=false){poly([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],c,f,b)}
 function wallXY(x,y,z,w,h,c,f=1,b=false){poly([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],c,f,b)}
 function box(x,y,z,w,h,d,c,b=false){
  let l=x-w/2,r=x+w/2,k=z-d/2,q=z+d/2
  floor(x,z,w,d,c,y+h,1.04,b);floor(x,z,w,d,c,y,.68)
  wallXY(x,y,q,w,h,c,.97,b);wallXY(x,y,k,w,h,c,.88,b)
  for(let a of [l,r])poly([[a,y,k],[a,y,q],[a,y+h,q],[a,y+h,k]],c,a==l?.82:.92,b)
 }
 const tr=(x,y,z,r,a,d=r)=>[x+Math.sin(a)*r,y,z+Math.cos(a)*d]
 function disc(x,y,z,r,d,c,n=24){poly(Array.from({length:n},(_,i)=>tr(x,y,z,r,2*Math.PI*i/n,d)),c)}
 function cyl(x,y,z,r,h,c,n=16,r2=r,b=false){
  const ring=(Y,R)=>Array.from({length:n},(_,i)=>tr(x,Y,z,R,2*Math.PI*i/n))
  let a=ring(y,r),d=ring(y+h,r2)
  poly(d,c,1.035,b)
  for(let i=0;i<n;i++){
   let j=(i+1)%n;poly([a[i],a[j],d[j],d[i]],c,.88+.12*Math.cos((i+.5)*2*Math.PI/n-.7))
   if(b)line(a[i],a[j],b===true?ink:b)
  }
 }
 function ball(x,y,z,w,h,d,c,n=8){
  function pt(i,j){let t=(j/4-.5)*Math.PI;return tr(x,y+h*Math.sin(t),z,w*Math.cos(t),i*2*Math.PI/n,d*Math.cos(t))}
  for(let j=0;j<4;j++)for(let i=0;i<n;i++)poly([pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],c,.74+.09*j+.075*Math.cos(i*6.28/n))
 }
 function disk(x,y,z,r,c,n=20,b=true){poly(Array.from({length:n},(_,i)=>[x+r*Math.sin(6.283*i/n),y+r*Math.cos(6.283*i/n),z]),c,1,b)}
 function beam(a,b,r,c,n=6){
  let [x,y,z]=b.map((q,i)=>q-a[i]),L=Math.hypot(x,y,z),u=Math.hypot(x,z)
  if(u<.0001){cyl(a[0],Math.min(a[1],b[1]),a[2],r,L,c,n);return}
  function p(k,o){let sa=Math.sin(k*6.283185/n)*r,ca=Math.cos(k*6.283185/n)*r;return [o[0]+ca*z/u+sa*x*y/u/L,o[1]-sa*u/L,o[2]-ca*x/u+sa*z*y/u/L]}
  for(let i=0;i<n;i++)poly([p(i,a),p(i+1,a),p(i+1,b),p(i,b)],c,.91-.1*Math.sin(i*6.28/n))
 }
 function flower(x,y,z,r,c){
  for(let j=0;j<7;j++){let a=j*6.283/7;disk(x+r*.56*Math.sin(a),y+r*.56*Math.cos(a),z,r*.39,c,6,false)}
  disk(x,y,z+.005,r*.36,'a07240',9,false)
 }
 function bouquet(x,y,z,h,r,pot,clr,N=8){
  cyl(x,y,z,r*.67,h*.46,pot,10,r,'766453');cyl(x,y+h*.41,z,r*1.055,h*.056,pot,10,r*1.055,true)
  disc(x,y+h*.47,z,r*.96,r*.96,'685e4f',10)
  for(let i=0;i<N;i++){
   let a=i*2.4,rr=r*(.4+rand()*1.16),X=x+rr*Math.cos(a),Z=z+rr*Math.sin(a),Y=y+h*(.72+.47*rand())
   let p=[x,y+h*.45,z],q=[X,Y,Z];beam(p,q,.009,'4a7052',3)
   for(let k of [-1,1]){
    let xx=mix(x,X,.63),yy=mix(p[1],Y,.63),zz=mix(z,Z,.63)
    poly([[xx,yy,zz],[xx+k*r*.55,yy+r*.69,zz-.04],[xx+k*r,yy+r*.89,zz],[xx+k*.55*r,yy+r*.17,zz+.04]],k==1?'718c61':'567953')
   }
   if(clr)flower(X,Y,Z, r*(.31+rand()*.25),clr[i%clr.length])
  }
 }
 const sunny=['eab039','f7c750','efb23f'],pink=['ce6455','fff4da','e99d89'],blue=['9589b9','b8a6c1','efdeca']
 // Paving, a subtle metre grid, and cut stone borders.
 // The ground continues under the outer row of houses to the horizon.
 floor(0,0,180,180,inked?'f1e6cf':'e6e1d7',-.02)
 if(!inked)for(let j=-9;j<24;j++){
  for(let k=-13;k<14;k++){
   let x=k*1.6+(j%2)*.8,z=j*.72
   floor(x,z,1.587,.707,'eee7da',0,.972+rand()*.035)
  }
 }
 if(!inked)for(let x of [-7,7.6])for(let j=0;j<21;j++)floor(x,j*.8-3,1,.79,stone,.004)
 function windows(x,y,z,w,h,c=green,sh=true){
  wallXY(x,y,z,w,h,glass,1,true)
  for(let i of [-1,1]){
   box(x+i*(w/2+.043),y-.06,z,.085,h+.12,.16,cream)
   if(sh){
    box(x+i*(w*.69+.11),y,z,w*.36,h,.12,c,true)
    for(let j=1;j<9;j++)line([x+i*(w*.53+.11),y+j*h/9,z+.062],[x+i*(w*.84+.11),y+j*h/9,z+.062],dark)
   }
  }
  box(x,y-.09,z,w+.36,.12,.4,cream,true);box(x,y,z+.026,.05,h,.05,cream)
  for(let i of [.46,.75])box(x,y+h*i,z+.03,w,.045,.05,cream)
  box(x,y+h,z,w+.28,.12,.23,cream)
 }
 function house(x,z,w,h,c,shutters=green){
  box(x,0,z-2.4,w,h,4.8,c,true)
  for(let y=1.02;y<h-1.8;y+=3.12){
   for(let X=x-w/2+1.36;X<x+w/2-.88;X+=w/Math.max(1,Math.floor(w/2.45)))windows(X,y,z+.014,1,1.63,shutters)
  }
  roofline(x,z,w,h)
 }
 function roofline(x,z,w,h){
  box(x,h-.17,z-2.4,w+.32,.2,5.25,cream,true)
  let a=x-w/2-.26,b=x+w/2+.26
  for(let side of [-1,1]){
   let q=z-2.4+side*2.8
   poly([[a,h,q],[b,h,q],[b,h+1.43,z-2.4],[a,h+1.43,z-2.4]],roof,1,true)
   for(let i=1;i<9;i++)line([a,h+i*1.43/9,q-side*i*2.8/9],[b,h+i*1.43/9,q-side*i*2.8/9],'a16f5b')
  }
  for(let X of [a,b])poly([[X,h,z+.4],[X,h,z-5.2],[X,h+1.43,z-2.4]],stone,1,true)
  box(x+w*.31,h+.48,z-2,.52,1.7,.64,stone,true);box(x+w*.31,h+2.15,z-2,.7,.17,.78,roof,true)
 }
 if(!inked){
 house(4.9,-6.65,5.6,6.48,'f4e6c9','759094');house(10.4,-7.55,5.3,8.9,'e4d5c1')
 house(-11,-5.6,6.5,7.7,'efdbbf','7a9394');house(-5,18.8,8.7,6.8,'ede6d5');house(4,19.8,8.8,6.4,'eee4cf')
 // Street-facing windows on the way back.
 for(let [x,z] of [[-5,14],[4,15]])for(let j=-1;j<=1;j++){
   let X=x+j*2.65
   for(let y of [.78,3.97]){
    box(X,y,z-.035,1.24,1.66,.1,glass,true)
    box(X,y,z-.115,.058,1.66,.08,cream)
    box(X,y+.88,z-.109,1.24,.065,.09,cream)
    box(X,y-.14,z-.10,1.59,.15,.32,cream,true)
    for(let side of [-1,1])box(X+side*.91,y,z-.11,.43,1.7,.15,green,true)
   }
 }
 // The two detached buildings make room for the side streets.
 for(const side of [-1,1]){
  house(11.1*side,7.35,3.79,6.42,'f3e2c9')
  house(11.1*side,2.56,3.79,7.14,'f8eed6','84989a')
  house(14.3*side,18.8,10,6.8,'eee3cd')
  for(let j=-1;j<3;j++){
   let x=side*21.2,z=j*6.75+1,h=6.86+(j%2)*.46
   box(x,0,z,4,h,6.73,['f7eace','ead1b1','f4ebd5','ecddbe'][j+1],true)
   box(x,h,z,4.6,.27,6.74,roof,true)
  }
  for(const [x,z1,z2] of [[side*9.2,-2.24,7.35],[side*13,-2.24,7.35],[side*19.2,-9.5,15]]){
   let dir=(Math.abs(x)===13?1:-1)*side
   for(let z=z1+1.36;z<z2;z+=2.45)for(let y of [.96,3.75]){
    box(x,y,z,.12,1.49,1.14,glass,true)
    box(x+dir*.09,y,z,.09,1.49,.07,cream)
    box(x+dir*.09,y+.89,z,.09,.075,1.16,cream)
    box(x+dir*.075,y-.11,z,.27,.11,1.41,cream,true)
    for(let k of [-1,1])box(x+dir*.085,y,z+k*.835,.15,1.48,.42,green,true)
   }
  }
 }
 house(-16.72,-5.6,4.98,6.12,'f4e5c5')
 house(16.16,-6.4,6.2,7.15,'f5dec1')
 }
 function canopy(x,z,w,c,d){
   const tip=z+(inked?1.27:1.91)
   const n=12
   for(let i=0;i<n;i++){
    const a=x-w/2+i*w/n,b=a+w/n,shade=i%2?c:d
    poly([[a,3.24,z],[b,3.24,z],[b,2.84,tip],[a,2.84,tip]],shade,1,true)
    wallXY((a+b)/2,2.64,tip,b-a,.21,shade,.93)
    disk((a+b)/2,2.64,tip,(b-a)*.5,shade,14,false)
   }
 }
 if(!inked)canopy(4.9,-6.22,5,'648869','819c63')
 canopy(-15.68,-5.19,6.3,'497c63','81a06a')
 canopy(16.25,-5.96,5.72,'ce714d','fff0cc')
 if(!inked){
 // Bistro tables and striped parasols.
 for(const z of [6.25,2.32,-1.85]){
  const x=-17.63
  disc(x,.008,z,1.24,.92,'d4c7ad')
  cyl(x,0,z,.09,.79,dark);cyl(x,.79,z,.68,.075,'faf0d2',24,.68,true)
  for(const q of [-1,1]){
   const Z=z+q*.96
   cyl(x,0,Z,.065,.46,dark);cyl(x,.46,Z,.31,.06,wood,12,.31,true)
   box(x,.76,Z+q*.28,.52,.26,.055,wood,true)
   for(const k of [-1,1])box(x+.22*k,.49,Z+q*.28,.045,.4,.043,dark)
   cyl(x+.23,.87,z+.31*q,.09,.11,cream,12,.12,true)
   cyl(x+.23,.982,z+.31*q,.096,.007,'744532')
  }
  cyl(x,0,z,.034,3.04,wood)
  for(let j=0;j<16;j++){
   const b=tr(x,2.46,z,1.56,j*Math.PI/8),c=tr(x,2.46,z,1.56,(j+1)*Math.PI/8)
   poly([[x,3,z],b,c],j%2?'f7edcd':'779e78',1,true)
  }
 }
 // Used book carts and a reading seat.
 for(const z of [1.1,4.69,8.32]){
  const x=17.76
  box(x,0,z,1,.76,2.51,wood,true)
  box(x,.76,z,1.15,.09,2.65,cream,true)
  for(let row=0;row<3;row++){
   box(x+.25,.86+row*.4,z,.46,.041,2.52,'925c43',true)
   for(let j=0;j<20;j++){
    let h=.21+rand()*.15,k=z-1.15+j*.12
    box(x+.24,.91+row*.4,k,.36,h,.106,['677d94','b75744','6d8a6a','edbb6a','b88b66'][Math.trunc(rand()*5)],true)
    box(x+.05,1.025+row*.4,k,.03,.02,.096,'ffebbd')
   }
  }
 }
 for(let [x,z] of [[-14.57,11.81],[13.41,12.16],[17.6,6.44],[17.83,2.86],[-17.7,10.18]]){
  cyl(x,0,z,.2,3.98,wood,8,.14,true)
  for(let k=0;k<6;k++)ball(x+Math.sin(k*2.4)*1.27,4.29+Math.sin(k*2)*.67,z+Math.cos(k*2.4)*1.37,1.56,1.43,1.76,['8ca889','a6b984','c0c887'][k%3],8)
 }
 box(0,0,-22,48,4,1,'d3d9cb')
 // The clock and weather vane.
 box(1.77,0,-12.9,2.9,11,3.1,wall,true)
 for(let y of [7.5,10.55])box(1.77,y,-12.9,3.23,.22,3.43,cream,true)
 cyl(1.77,10.93,-12.9,2.46,2.95,'6d8391',8,.1,true)
 cyl(1.77,13.86,-12.9,.05,.85,ink)
 ball(1.77,13.95,-12.9,.15,.18,.15,brass)
 disk(1.77,9.14,-11.32,1.01,cream,40);disk(1.77,9.14,-11.30,.92,cream,40)
 for(let j=0;j<12;j++){
  let a=j*Math.PI/6;beam([1.77+.74*Math.sin(a),9.14+.74*Math.cos(a),-11.26],[1.77+.86*Math.sin(a),9.14+.86*Math.cos(a),-11.26],.024,ink)
 }
 for(let [x,y] of [[1.27,9.48],[2.15,9.83]])beam([1.77,9.14,-11.23],[x,y,-11.23],.036,ink)
 }
 // Open, continuous shop. A clear opening 2.4 m wide.
 box(cx,3.02,-7.59,8,3.64,6.38,wall,true)
 roofline(cx,-4.4,8,6.67)
 if(!inked){
 for(let x of [-6.1,-3.6,-1.1])windows(x,4.13,-4.384,1,1.65,green)
 }
 box(cx,0,-10.68,8,3.03,.21,'e9dfcb',true)
 floor(cx,-7.55,7.96,6.26,'daba92',.012)
 if(!inked)for(let i=0;i<23;i++)line([-7.55+i*.35,.014,-10.6],[-7.55+i*.35,.014,-4.43],'ac8c6d')
 for(let side of [-1,1]){
  box(cx+side*3.9,0,-7.55,.20,3.12,6.3,'e5d9c3',true)
  let x=cx+side*2.58
  box(x,0,door,2.85,.69,.21,green,true)
  for(let q of [1.2,3.9])box(cx+side*q,0,door,.19,3.1,.29,green,true)
  for(let q of [1.93,2.62,3.28])box(cx+side*q,.65,door,.065,2.26,.12,green,true)
  for(let y of [.67,2.27,2.84])box(x,y,door,2.72,.1,.22,green,true)
  box(x,.64,door,2.72,.09,.4,cream,true)
  // doors folded out against the outer frame
  for(let q of [1.26,2.22])box(cx+side*q,0,door+.24,.092,2.69,.14,'7fa394',true)
  for(let y of [.66,2.13,2.63])box(cx+side*1.74,y,door+.24,1.02,.09,.14,'7fa394',true)
  box(cx+side*1.74,.02,door+.24,.91,.62,.1,green,true)
  ball(cx+side*2.18,1.12,door+.37,.07,.07,.07,brass)
 }
 box(cx,2.78,door,8,.34,.38,green,true)
 // Scalloped canvas shade and painted frame
 if(!inked){
 for(let i=0;i<14;i++){
  let a=cx-3.92+.56*i,b=a+.56,q=door+1.73,c=i%2?'d4664d':red
  poly([[a,3.54,door+.05],[b,3.54,door+.05],[b,2.84,q],[a,2.84,q]],c,1,'a84f3f')
  let arr=[[a,2.84,q],[b,2.84,q]]
  for(let j=0;j<=8;j++)arr.push([a+.28+.28*Math.cos(j*Math.PI/8),2.68-.14*Math.sin(j*Math.PI/8),q])
  poly(arr,c,.97,'984735')
 }
 }
 for(let x of [-7.45,.25])beam([x,2,door],[x,2.83,door+1.72],.035,ink)
 // Show windows, buckets, crates and stock.
 if(!inked){
 for(let s of [-1,1]){
  for(let k=0;k<4;k++){
   let X=cx+s*(1.57+.58*k),h=.18+(k%3)*.12
   box(X,0,-3.63,.55,h,.58,wood,true)
   bouquet(X,h,-3.63,k%2?1.34:.94,.215,k%2?'9ba59b':'c78260',[sunny,pink,blue,sunny][k])
   bouquet(X,.72,-4.44,.72,.145,'c1866d',pink,5)
  }
 }
 }
 // Hanging florist sign, a cream flower motif repeated inside.
 if(!inked){
 beam([-.03,3.94,door],[-.03,3.94,-2.1],.038,dark)
 line([-.03,3.94,-2.2],[-.03,3.6,-2.2])
 disk(-.03,3.13,-2.2,.50,dark,28);disk(-.03,3.13,-2.19,.43,cream,28)
 flower(-.03,3.13,-2.18,.33,sunny[0])
 }
 for(let x of [-6.5,-.7]){
  box(x,0,-8.04,1.3,.78,3.98,green,true);box(x,.78,-8.04,1.36,.11,4.03,wood,true)
 if(!inked){
  for(let j=0;j<5;j++)bouquet(x,.89,-6.4-j*.74,j%2?.95:1.34,.24,'bd795c',[pink,blue,sunny][j%3],5)
 }
 }
 box(-3.35,0,-9.22,3.94,.96,.98,green,true)
 if(!inked)for(let j=0;j<13;j++)box(-5.14+j*.3,.07,-8.716,.267,.81,.045,'7d9d8e')
 box(-3.35,.96,-9.22,4.13,.115,1.15,wood,true)
 if(!inked){
 box(cx,.73,-10.36,6.92,.076,.43,wood,true)
 for(let j=1;j<3;j++){
  box(-5.61,.73+j*.88,-10.36,2.92,.076,.43,wood,true)
  box(-1.17,.73+j*.88,-10.36,1.92,.076,.43,wood,true)
 }
 for(let j=0;j<2;j++)for(let i=0;i<7;i++){
  let X=-6.48+i*.94
  if(i===3||i===4)continue
  if((j+i)%3)bouquet(X,.81+j*.88,-10.33,.55,.157,'ad8267',j?blue:pink,4)
  else cyl(X,.81+j*.88,-10.33,.155,.36,taupe,10,.19,true)
 }
 box(-3.1,1.28,-10.25,1.78,1.34,.13,dark,true)
 box(-3.1,1.36,-10.17,1.60,1.18,.04,cream)
 flower(-3.1,1.94,-10.13,.47,red)
 bouquet(-4.65,1.075,-9.11,1.03,.27,'a1b4ab',sunny,10)
 bouquet(-1.94,1.075,-9.14,.67,.195,'c48266',pink)
 }
 for(let i=0;i<3;i++){
  let x=-5.92+i*2.38;line([x,3.01,-8],[x,2.54,-8]);cyl(x,2.34,-8,.34,.23,'9b8662',14,.07,true);ball(x,2.32,-8,.112,.112,.112,cream)
 }
 // The plaza carries its scale in the height of the basin and the shopfront.
 const [x,z]=F
 disc(x-.14,.017,z+.13,2.03,1.99,'ddcbb2',40)
 cyl(x,.012,z,1.84,.14,stone,40,1.84,true)
 cyl(x,.152,z,1.72,.44,'d0bda3',40,1.72,true)
 cyl(x,.592,z,1.825,.13,'ebddc6',40,1.825,true)
 disc(x,.73,z,1.565,1.565,'83babc',40)
 for(let j=0;j<32;j++){
  let a=j*Math.PI/16;line(tr(x,.16,z,1.722,a),tr(x,.59,z,1.722,a),'a08e77');line(tr(x,.725,z,1.57,a),tr(x,.725,z,1.82,a),'a08e77')
 }
 for(let j=0;j<16;j++){
  let a=rand()*6.28,r=.49+rand()*.94;line(tr(x,.737,z,r,a),tr(x,.737,z,r,a+.22),cream)
 }
 if(inked){
  // Folded return between the two printed faces. The cross sections
  // follow the beak, neck, breast, tail and foot of the original cutout.
  const c=Math.cos(gooseAngle),s=Math.sin(gooseAngle)
  const profile=[[.78,-.22,.22],[.84,-.32,.29],[1.06,-.28,.27],[1.15,-.2,.2],[1.2,-.1,.06],[1.32,-.1,.05],[1.4,-.31,.14],[1.49,-.48,.23],[1.54,-.52,.26],[1.57,-.49,.28],[1.61,-.28,.29],[1.73,.05,.29],[1.79,.11,.27],[1.97,.11,.2],[2.1,.11,.22],[2.16,.13,.46],[2.19,.15,.35],[2.23,.19,.31],[2.25,.24,.28]]
  const rim=profile.map(([y,l,r])=>[y,l]).concat(profile.map(([y,l,r])=>[y,r]).reverse())
  const pt=([y,u],v)=>[x+c*u+s*v,y,z-s*u+c*v]
  for(let i=0;i<rim.length;i++){
   const p=rim[i],q=rim[(i+1)%rim.length]
   for(let j=-3;j<3;j++){
    const v=gooseDepth*j/3,u=v+gooseDepth/3
    poly([pt(p,v),pt(q,v),pt(q,u),pt(p,u)],p[0]<1.2?'dfc4a0':'e0ac5d',j%2?.89:1.04)
   }
  }
  cyl(x,.733,z,.41,.06,'d7c1a4',28,.37,'a28266')
  for(const r of [.51,.75,1.41])for(let j=0;j<36;j++){
   const a=j*Math.PI/18,b=a+.17455
   if((j+Math.round(r*10))%7<4)poly([tr(x,.742,z,r,a),tr(x,.742,z,r,b),tr(x,.742,z,r+.018,b),tr(x,.742,z,r+.018,a)],'cce7db')
  }
 }
 if(!inked){
 cyl(x,.732,z,.41,.52,stone,16,.31,true);cyl(x,1.25,z,.43,.085,taupe,16,.43,true)
 for(let k of [-1,1])cyl(x,1.33,z+.09*k,.035,.22,brass)
 ball(x,1.66,z,.38,.223,.211,'b28e54',12)
 ball(x-.07,1.65,z+.15,.272,.13,.093,'c8a169')
 beam([x+.21,1.68,z],[x+.31,2.12,z],.081,brass,9)
 ball(x+.36,2.144,z,.123,.11,.109,'c29a5c',12)
 beam([x+.43,2.14,z],[x+.61,2.13,z],.041,brass)
 ball(x+.39,2.173,z+.106,.018,.018,.02,ink)
 for(let j=0;j<20;j++){
  let drop=a=>[x+.6+a*.72,2.12-.12*a-1.26*a*a,z]
  beam(drop(j/20),drop((j+1)/20),.016,'95c9d2',4)
 }
 }
 // Trees, a postbox and the screen on the east of the plaza
 if(!inked){
 for(let [a,k] of [[6.9,3.5],[7,-3.3],[-7.9,4.9],[5.6,11],[-6,12],[1.1,-9.1]]){

  cyl(a,0,k,.22,3.65,wood,8,.122,true)
  for(let i=0;i<7;i++){
   let A=i*2.41,R=.81+rand()*.85,Y=3.89+rand()*1.43,X=a+Math.cos(A)*R,Z=k+Math.sin(A)*R
   beam([a,2.1,k],[X,Y,Z],.083,wood)
   ball(X,Y,Z,1.42,1.24,1.53,['a9b595','96ac96','bfc59a'][i%3],7)
  }
 }
 }
 box(5,1,1,4.4,2.6,.14,cream,true)
 for(let s of [-1,1])box(5+2.26*s,0,.98,.098,3.89,.1,wood)
 if(!inked)for(let j=0;j<3;j++)for(let i=0;i<4;i++){
  let X=3.6+i*.77,Z=2.15+j*.85
  box(X,.44,Z,.59,.06,.55,wood,true);box(X,.68,Z+.25,.59,.24,.07,wood,true)
  for(let dx of [-.24,.24])beam([X+dx,0,Z-.28],[X+dx,.89,Z+.25],.026,taupe)
 }
 if(!inked){
 cyl(-2.09,0,9.2,.37,.19,dark,16);cyl(-2.09,.19,9.2,.3,1.15,red,16,.3,true)
 cyl(-2.09,1.34,9.2,.39,.16,red,16,.19,true);box(-2.09,1.01,9.49,.32,.09,.05,ink)
 }
 for(let i=0;i<32;i++){
  const pt=t=>[-7.4+17*t,6.75-2.8*4*t*(1-t),-3.4+6*t]
  let t=i/32,q=pt(t);line(q,pt(t+1/32));if(i%2==1){cyl(q[0],q[1]-.125,q[2],.025,.125,ink,5);ball(q[0],q[1]-.18,q[2],.07,.091,.07,'ffe4a0',6)}
 }
 // Ground shadows trace the recesses only.
 if(!inked)floor(cx,door+.88,7.84,1.73,'dbcfbd',.004)
 if(inked){
  // Low capped stone wall at the south promenade.
  for(let i=-19;i<=19;i++){
   box(i,0,south,1,.68,.34,'d4b998',true)
   box(i,.68,south,1,.12,.43,'eedbb9',true)
  }
  // Walk-through pergola, open aisle and potting bench, all in village coordinates.
  const {x,arch:z,table:t}=garden
  for(const [bx,bz,w,d] of beds){
   box(bx,.01,bz,w,.21,d,'ce9777',true)
   box(bx,.22,bz,w+.06,.075,d+.05,'efc7a2',true)
   box(bx,.295,bz,w-.05,.01,d-.11,'886353')
  }
  for(const side of [-1,1]){
   const X=x+side*1.29
   for(const Z of [z,z-.8]){
    box(X,0,Z,.115,2.42,.115,green,true)
    box(X,0,Z,.23,.27,.23,cream,true)
    for(let j=0;j<8;j++)beam([X,.26+j*.25,Z],[X+side*.35,.51+j*.25,Z],.022,green)
   }
   for(let j=0;j<6;j++)beam([X,.36+j*.36,z],[X,.36+j*.36,z-.8],.022,green)
  }
  for(const Z of [z,z-.8]){
   const pt=i=>[x+1.29*Math.cos(i*Math.PI/20),2.42+1.18*Math.sin(i*Math.PI/20),Z]
   for(let i=0;i<20;i++){
    const a=pt(i)
    beam(a,pt(i+1),.068,green)
    if(Z===z&&i%2===0)beam(a,[a[0],a[1],z-.8],.032,green)
    if(Z===z){
     ball(a[0],a[1],Z,.17,.13,.105,i%2?'72864b':'91a364',5)
     flower(a[0],a[1],Z+.13+i*.001,.09+.04*(i%3),['da7870','fce1be','c05863'][i%3])
    }
   }
  }
  // Trellis behind the bench separates the garden from the shop lane.
  for(let i=-8;i<=8;i++){
   box(x+i*.235,0,t-.91,.222,1.83+.11*Math.cos(i*.75),.07,'e9dbb8',true)
   if(i%4===0)box(x+i*.235,0,t-.81,.092,2.57,.095,green,true)
  }
  for(const h of [.23,1.51,2.44])box(x,h,t-.78,3.96,.082,.08,green,true)
  for(let j=0;j<15;j++){
   const a=x+(j-7)*.25
   ball(a,2.28+.14*Math.sin(j),t-.84,.24,.28,.23,j%2?'839452':'a1a95e',5)
   flower(a,2.22+.19*Math.cos(j),t-.54+j*.001,.127,pink[j%3])
  }
  for(const dx of [-.73,.73])for(const dz of [-.24,.24])box(x+dx,0,t+dz,.08,.92,.08,wood)
  box(x,.92,t,1.8,.11,.72,'bf8961',true)
  for(const dx of [-.33,.33]){
   box(x+dx,1.03,t,.43,.1,.36,green,true)
   box(x+dx,1.13,t,.24,.08,.26,cream,true)
  }
  // Ticket kiosk beside the aisle. Keep the open east edge clear for the audience.
  // Inset front doors, steps, trim and handles at the three destination facades.
  for(const [X,Z,c] of [[-15.73,-5.43,green],[16.03,-6.23,red],[10.76,-6.61,'547e85']]){
   box(X,.01,Z+.29,1.92,.14,.66,stone,true)
   box(X,.15,Z,1.66,2.79,.15,cream,true)
   box(X,.15,Z+.1,1.4,2.61,.12,c,true)
   for(let j=0;j<3;j++)for(let h=0;h<2;h++)box(X+(j-1)*.4,1.49+h*.53,Z+.171,.35,.46,.02,'5a6863',true)
   for(let j of [-1,1])box(X+j*.31,.34,Z+.18,.49,.87,.035,c,true)
   for(const i of [-1,0,1]){
    for(let j=0;j<2;j++){
     const px=X+i*.4,py=1.5+j*.53
     wallXY(px,py,Z+.187,.32,.43,j?'8a9d90':'75857d')
     poly([[px-.155,py+.2,Z+.19],[px+.02,py+.42,Z+.19],[px+.105,py+.42,Z+.19],[px-.155,py+.09,Z+.19]],'abb8a7')
    }
   }
   for(const side of [-1,1]){
    box(X+side*.73,.16,Z+.13,.075,2.65,.12,'c9b797',true)
    for(let j=0;j<4;j++)line([X+side*.31+(j-1.5)*.098,.38,Z+.2],[X+side*.31+(j-1.5)*.098,1.17,Z+.2],c,.83)
    bouquet(X+side*1.11,.01,Z+.41,.85,.21,'c27a57',pink,6)
   }
   box(X,1.31,Z+.22,.32,.068,.045,brass,true)
   ball(X+.51,1.25,Z+.225,.074,.074,.076,brass)
  }
 }
 // The west bed leaves a side entrance. Their footprints match the plan.
 if(!inked){
 for(let [bx,bz,w,d] of beds){
  box(bx,.02,bz,w,.29,d,'c99675',true)
  box(bx,.31,bz,w+.09,.085,d+.09,'dcb698',true)
  box(bx,.395,bz,w-.09,.01,d-.09,'876954')
  for(let i=0;i<Math.floor(d*3);i++){
   let X=bx+(rand()-.5)*w*.5,Z=bz-d/2+.22+i*.33
   ball(X,.54,Z,w*.32,.25,.28,i%2?'789270':'8a9d78',6)
   for(let k=0;k<3;k++){
    let a=X+(rand()-.5)*w*.57,h=.73+rand()*.46
    beam([X,.48,Z],[a,h,Z+.09],.014,dark,4)
    flower(a,h,Z+.09,.10+rand()*.047,(k===0?pink:sunny)[i%3])
   }
  }
 }
 }
 // Timber proscenium, apron and backstage braces.
 box(5,.58,1,4.38,.48,.17,'67393a',true)
 for(let j=-3;j<=3;j++)disk(5+.52*j,.79,1.093,.05,brass,10,false)
 box(5,.16,1,4.73,.35,.88,'8f6246',true)
 box(5,.51,1,4.79,.083,.91,'d6a467',true)
 box(5,3.64,1,4.79,.16,.32,'ab543e',true)
 for(let side of [-1,1]){
  const x=5+side*2.2
  beam([x,.03,.22],[x,2.62,.96],.044,wood)
  beam([x,.88,.91],[5,3.54,.91],.066,wood)
  ball(x,3.92,.98,.133,.15,.133,brass)
 }
 if(!inked){
 for(let t=0;t<length;t+=.36){
  let [X,Z]=pos(t),r=t<stops[2]?.039:.031
  disc(X,.024,Z,r,r,'9a664e',7)
 }
 }
 return [new Float32Array(tris),new Float32Array(lines)]
}
export const beds=[[-7.68,.68,.94,1.18],[-7.68,4.32,.94,.86],[-4.6,2.42,.94,4.66]]
