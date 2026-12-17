import {nearCard} from './atelier.js'
import {route,active,clamp,length,signpost} from './scene.js'
// Project the viewer onto the path only for distance, map and automatic walk.
// Keyboard motion itself is integrated in world coordinates.
export function project(x,z,s){
 let best=Infinity,at=s
 for(let i=1;i<route.length;i++){
  const [a,b,start]=route[i-1],[c,d,end]=route[i]
  if(start>s+4.3||end<s-4.3)continue
  const u=c-a,v=d-b,q=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1))
  const delta=(x-a-u*q)**2+(z-b-v*q)**2
  if(delta<best){best=delta;at=start+(end-start)*q}
 }
 return [at,Math.sqrt(best)]
}
function clear(x,z,s){
 if(nearCard(x,z))return false
 if(active.evening)return project(x,z,s)[1]<.76&&Math.hypot(x-signpost.x,z-signpost.z)>.42&&Math.hypot(x-.4,z-3.25)>2.16&&z> -7.55&&z<6.9
 if(active.id!=='A')return project(x,z,s)[1]<.72
 if(z>11.48||x< -3.73&&z>-.48||x>2.26||z< -7.64)return false
 if(Math.hypot(x-.4,z-3.25)<2.14||Math.hypot(x+2.09,z-9.2)<.59)return false
 if(Math.hypot(x-signpost.x,z-signpost.z)<.4)return false
 if(z< -2.1&&z> -4.85&&Math.abs(x+3.6)>.89)return false
 if(z< -4.85)return x>-5.42&&x< -1.73
 if(z<-.48&&x< -4.35)return false
 if(z<=1.03&&x>-.6)return false
 return true
}
export function step(x,z,s,heading,metres){
 const dx=Math.sin(heading)*metres,dz=-Math.cos(heading)*metres
 const n=Math.max(1,Math.ceil(Math.abs(metres)/.05))
 for(let i=0;i<n;i++){
  if(clear(x+dx/n,z,s))x+=dx/n
  if(clear(x,z+dz/n,s))z+=dz/n
 }
 let [at]=project(x,z,s)
 if(active.evening&&z<5.27&&x>4.86)at=length
 if(!active.evening&&active.id==='A'&&z< -7.28)at=length
 return [x,z,at]
}
