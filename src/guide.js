import {clear,move} from './ground.js'
export const stops={
 counter:[-3.5,-6.5,'the flower counter'],exit:[-3.5,-3,'the shop door'],sign:[0,8.5,'the signpost'],shop:[-3.5,-2,'the florist'],desk:[-6.25,2,'the charging table'],
 tickets:[2.5,7,'the ticket window'],luna:[1.25,7.5,'Luna by the fountain'],cinema:[5,5.75,'the cinema'],
 cafe:[-15.75,-3.75,'the café'],books:[16,-4.5,'the bookshop'],house:[10.75,-5,'Étoile’s door'],
 north:[8.5,-1.5,'Clock lane'],east:[8.5,7.5,'the east lane'],west:[-3.25,7.75,'the west path']
}
export const tasks={
 counter:'The florist is behind the counter.',exit:'Back through the door to the square.',sign:'Luna left directions at the fountain.',shop:'My bouquet is waiting at the florist.',
 desk:'I’ll need a battery for Luna’s camera.',tickets:'Two seats together, if I can.',
 luna:'Luna’s waiting for her ticket.',cafe:'Two strawberry jellies and an apple juice.',
 books:'A book for Étoile. I’ll try the second-hand shop.',house:'Étoile lives next to the little postbox.',
 north:'The lane behind the screen leads to the florist.',east:'I’ll take the lane past the cinema.',west:'I’ll go round the fountain.'
}
export const films=['Luna saved a seat in the middle row.','I’ll show Luna the photo.','We’re going to the cinema together.','I’ll bring our treats to the cinema.']
const dirs=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
// A quarter-metre walking grid. Reserve room for shoulders and give corners a wide berth.
const safeGrid=new Map()
function spacious(x,z){
 const k=x*256+z
 if(!safeGrid.has(k)){
  const u=x/4,v=z/4
  safeGrid.set(k,clear(u,v)&&clear(u+.16,v)&&clear(u-.16,v)&&clear(u,v+.16)&&clear(u,v-.16))
 }
 return safeGrid.get(k)
}
// The café is reached along the west lane, past its terrace, and not through the lanes behind it.
const via={cafeSouth:[-15.25,8],cafeMid:[-15.25,2.5]}
function approach(p,id){
 if(id!=='cafe'||p.x< -13.4)return null
 return p.z>5?'cafeSouth':'cafeMid'
}
export function routeTo(p,id,people=[]){
 const mid=approach(p,id)
 if(mid){
  const first=pathTo(p,mid,people)
  if(first.length){
   const [x,z]=via[mid],rest=pathTo({x,z},id,people)
   if(rest.length)return [...first,...rest.slice(1)]
  }
 }
 return pathTo(p,id,people)
}
export function pathTo(p,id,people=[],wide=true){
 const end=stops[id]||via[id]
 if(!end)return []
 const origin=[p.x,p.z],key=(x,z)=>x*256+z
 const free=(x,z)=>clear(x,z)&&people.every(q=>Math.hypot(q.x-x,q.z-z)>.63)
 function visible([x,z],[a,b]){
  const walker={x,z}
  move(walker,a-x,b-z)
  if(Math.hypot(walker.x-a,walker.z-b)>.001)return false
  const n=Math.ceil(Math.hypot(a-x,b-z)*16)
  for(let i=1;i<=n;i++){
   const u=x+(a-x)*i/n,v=z+(b-z)*i/n
   if(!free(u,v))return false
   if(i>3&&i<n-3&&(!clear(u+.14,v)||!clear(u-.14,v)||!clear(u,v+.14)||!clear(u,v-.14)))return false
  }
  return true
 }
 const queue=[],seen=new Set()
 for(let r=0;r<4&&!queue.length;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
  const x=Math.round(p.x*4)+i,z=Math.round(p.z*4)+j
  if(visible(origin,[x/4,z/4])){queue.push([x,z,null]);seen.add(key(x,z))}
 }
 for(const item of queue){
  const [x,z]=item
  if(x===end[0]*4&&z===end[1]*4){
   const points=[]
   for(let a=item;a;a=a[2])points.unshift([a[0]/4,a[1]/4])
   const route=[origin]
   for(let i=0;i<points.length;i++){
    while(i+1<points.length&&visible(route.at(-1),points[i+1]))i++
    route.push(points[i])
   }
   return route
  }
  for(const [dx,dz] of dirs){
   const u=x+dx,v=z+dz,k=key(u,v)
   if(seen.has(k)||wide&&!spacious(u,v)||!free(u/4,v/4)||dx&&dz&&(!free(x/4,v/4)||!free(u/4,z/4)))continue
   seen.add(k);queue.push([u,v,item])
  }
 }
 return wide?pathTo(p,id,people,false):people.length?pathTo(p,id):[]
}
export function drawGuide(p,id,people){
 const g=document.querySelector('#townLayer [data-track]')
 g.replaceChildren()
 if(!id)return
 const pts=routeTo(p,id,people).map(([x,z])=>[x*30,z*30].join(',')).join(' ')
 if(!pts)return
 const [x,z]=stops[id]
 g.innerHTML='<polyline points="'+pts+'" fill="none" stroke="#fffaed" stroke-width="9" stroke-linejoin="round"/><polyline points="'+pts+'" fill="none" stroke="#714631" stroke-dasharray="6 9" stroke-linecap="round" stroke-width="4.6"/><circle cx="'+x*30+'" cy="'+z*30+'" r="10" fill="#fff8e7" stroke="#714631" stroke-width="4"/><circle cx="'+x*30+'" cy="'+z*30+'" r="4" fill="#714631"/>'
}
