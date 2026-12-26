// World coordinates of the florist's open doorway and the four bouquets.
export const doorX=-3.6, doorZ=-4.4
export const inFlorist=({x,z})=>x>-7.6&&x<.4&&z<doorZ
export const counter={x:-3.35,z:-8.83,y:1.074,w:.91,h:1.19}
export const arrangements=guest=>(guest?[1,2,3,0]:[0,3,2,1]).map((dye,index)=>({
 index,dye,x:counter.x+(index-1.5)*.94
}))
// Floor, shopfront, side shelves and counter, with room to turn around.
export function shopFloor(x,z){
 if(z< -8.27)return false
 if(z> -4.96)return Math.abs(x-doorX)<=.84
 if(z> -5.72)return x>=-7.06&&x<=-.14
 return x>=-5.52&&x<=-1.66
}
export function shopAction(p){
 if(!inFlorist(p))return
 const {x,z,yaw}=p
 if(Math.cos(yaw)<-.4)return {id:'exit',name:'Florist'}
 if(z< -5.33&&Math.cos(yaw)>.33)return {id:'counter',name:'Florist'}
 return {id:'approach',name:'Florist'}
}
