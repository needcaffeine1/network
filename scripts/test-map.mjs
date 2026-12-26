import {move,clear,nearby,sites} from '../src/ground.js'
import {lanes,blocks} from '../src/lanes.js'
import assert from 'node:assert/strict'
for(const route of lanes){
 const p={x:route[0][0],z:route[0][1]}
 for(const [x,z] of route.slice(1)){
 move(p,x-p.x,z-p.z)
 assert(Math.hypot(x-p.x,z-p.z)<.01,"Blocked path to "+x+","+z)
 }
}
const seen=new Set(),queue=[[6,108]],found=new Set()
for(const [i,j] of queue){
 const k=i*1000+j
 if(seen.has(k))continue
 seen.add(k)
 if(!clear(i/10,j/10))continue
 const site=nearby({x:i/10,z:j/10,yaw:0})
 if(site)found.add(site.id)
 queue.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])
}
let orphan=0
for(let i=-190;i<=190;i++)for(let j=-70;j<=135;j++)if(!seen.has(i*1000+j)&&clear(i/10,j/10)){if(orphan++<4)console.log('isolated',i,j)}
assert.equal(orphan,0)
console.log("Connected sites",found)
for(const [id] of sites)assert(found.has(id),id)
const p={x:-3.6,z:-2.4,yaw:0}
assert.equal(nearby(p).id,"shop")
move(p,0,-4)
assert.equal(nearby(p).id,"counter")
p.yaw=Math.PI
assert.equal(nearby(p).id,"exit")
move(p,0,4)
assert(Math.abs(p.z+2.4)<.01)
assert(!clear(-5,-4.4))
for(const {x,z} of blocks)assert(!clear(x,z))
import {pathTo,stops} from '../src/guide.js'
import {rounds,listener} from '../src/neighbours.js'
const crowd=[...rounds(8),{x:1.42,z:-2.61}]
const start={x:.65,z:10.8}
for(const target of Object.keys(stops)){
 const route=pathTo(start,target,crowd)
 assert(route.length,target)
 let pos={...start}
 for(const [x,z] of route.slice(1)){
   move(pos,x-pos.x,z-pos.z)
   assert(Math.hypot(pos.x-x,pos.z-z)<.01,target)
 }
}
for(const [x,z,dx,dz] of [[7.55,6.28,0,-1.31],[1.985,-1.95,-1,0],[-3.52,7.16,1.3,0],[-2.57,8.73,2,0],[-3.6,-1.45,0,9],[-3.68,10.8,0,-12.9],[.65,9.18,7.9,-1.63]]){
 const p={x,z};move(p,dx,dz)
 assert(Math.hypot(x+dx-p.x,z+dz-p.z)<.01,JSON.stringify([x,z,p]))
}
assert(!listener({x:6.86,z:7.1,yaw:0},crowd))
assert.equal(listener({x:6.86,z:6.25,yaw:0},crowd)?.id,'usher')
assert(!listener({x:6.86,z:6.25,yaw:Math.PI},crowd))
console.log('Navigation and interaction checks passed')
