import {clear,sites} from './ground.js'
export const stops={
 sign:[0,8.5,'the signpost'],shop:[-3.5,-2,'the florist'],desk:[-6.25,2,'the charging table'],
 tickets:[2.5,7,'the ticket window'],luna:[1.25,7.5,'Luna by the fountain'],cinema:[5,5.75,'the cinema'],
 cafe:[-15.75,-3.75,'the café'],books:[16,-4.5,'the bookshop'],house:[10.75,-5,'Étoile’s door'],
 east:[8.5,7.5,'the east lane'],west:[-3.25,7.75,'the west path']
}
export const tasks={
 sign:'Luna left directions at the fountain.',shop:'My bouquet is waiting at the florist.',
 desk:'I’ll need a battery for Luna’s camera.',tickets:'Two seats together, if I can.',
 luna:'Luna’s waiting for her ticket.',cafe:'Two strawberry jellies and an apple juice.',
 books:'A book for Étoile. I’ll try the second-hand shop.',house:'Étoile lives next to the little postbox.',
 east:'I’ll take the lane past the cinema.',west:'I’ll go round the fountain.'
}
export const films=['Luna saved a seat in the middle row.','I’ll show Luna the photo.','We’re going to the cinema together.','I’ll bring our treats to the cinema.']
const dirs=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
// A quarter-metre walking grid. Reserve room for shoulders and give corners a wide berth.
export function pathTo(p,id,people=[]){
 const end=stops[id]
 if(!end)return []
 const origin=[p.x,p.z],key=(x,z)=>x*256+z
 const free=(x,z)=>clear(x,z)&&people.every(q=>Math.hypot(q.x-x,q.z-z)>.63)
 function visible([x,z],[a,b]){
  const n=Math.ceil(Math.hypot(a-x,b-z)*12)
  for(let i=1;i<=n;i++)if(!free(x+(a-x)*i/n,z+(b-z)*i/n))return false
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
   if(seen.has(k)||!free(u/4,v/4)||dx&&dz&&(!free(x/4,v/4)||!free(u/4,z/4)))continue
   seen.add(k);queue.push([u,v,item])
  }
 }
 return people.length?pathTo(p,id):[]
}
export function drawGuide(p,id,people){
 const g=document.querySelector('#townLayer [data-track]')
 g.replaceChildren()
 if(!id)return
 const pts=pathTo(p,id,people).map(([x,z])=>[x*30,z*30].join(',')).join(' ')
 if(!pts)return
 const [x,z]=stops[id]
 g.innerHTML='<polyline points="'+pts+'" fill="none" stroke="#fffaed" stroke-width="9" stroke-linejoin="round"/><polyline points="'+pts+'" fill="none" stroke="#714631" stroke-dasharray="6 9" stroke-linecap="round" stroke-width="4.6"/><circle cx="'+x*30+'" cy="'+z*30+'" r="10" fill="#fff8e7" stroke="#714631" stroke-width="4"/><circle cx="'+x*30+'" cy="'+z*30+'" r="4" fill="#714631"/>'
}
