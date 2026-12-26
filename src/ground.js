import {shopFloor,shopAction} from './florist.js'
import {blocks,planters,edge,south,fronts} from './lanes.js'
// All coordinates use the same metre grid as the drawn village.
import {beds,garden,signpost} from './scene.js'
export const sites=[
 ['sign','Signpost',signpost.x,signpost.z,3.32],
 ['square','Goose Fountain',.4,3.25,3.6],
 ['shop','Florist',-3.6,-4.12,2.75],
 ['arch','Rose garden',garden.x,garden.arch,3.1],
 ['desk','Charging table',garden.x,garden.table,2.82],
 ['tickets','Box office',2.41,5.45,2.45],
 ['cinema','Open-air cinema',5,4.28,2.28],
 ['cafe','Café',-15.73,-5.36,2.8],
 ['books','Bookshop',16.03,-6.16,2.8],
 ['house','Étoile’s house',10.76,-6.57,2.95]
]
const solid=[
 [-4.035,.51,.15,.76],...beds,[-6.14,.49,2,1.4],[-6.14,-.64,4.2,.26],
 [5,2.54,4.88,3.68],[2.41,5,1.6,1.08],
 ...blocks.map(b=>[b.x,b.z,b.width,b.depth]),
 [-11.36,7.74,1.83,.5], [6.77,4.08,.92,.62],
 ...[-1,1].flatMap(s=>planters.map(z=>[s*13.4,z,.45,1.08])),
 ...[-1,1].map(s=>[s*18,11.36,1.2,1.2]),[-6.12,-3.23,2.86,1.1],[-1.08,-3.23,2.86,1.1],[9.88,-6.14,.8,.68],
 ...[6.25,2.32,-1.85].map(z=>[-17.7,z,2.12,2.5]),
 ...[1.1,4.69,8.32].map(z=>[17.75,z,1.4,2.1]),
 ...[-1,1].map(side=>[garden.x+side*1.29,4.65,.19,1.04])
]
const round=[[.4,3.25,2.21],[signpost.x,signpost.z,.26],[-4.85,11.98,.29],[-9.98,5,.44],[9.86,4.53,.36],[-5.9,12.65,.5],[5.7,12.36,.5],[1.14,-6.04,.6],[-4.74,5.61,.21]]
export function clear(x,z){
 if(Math.abs(x)>edge-.35||z>south-.52)return false
 if(x>=-7.65&&x<=.45&&z< -3.71)return shopFloor(x,z)
 if(fronts.some(([lo,hi,wall])=>x>lo-.3&&x<hi+.3&&z<wall+.39))return false
 for(const [, ,a,b] of sites.slice(-3))if(Math.abs(x-a)<1.59&&z<b+.86)return false
 if(solid.some(([a,b,w,h])=>Math.abs(x-a)<w/2+.25&&Math.abs(z-b)<h/2+.25))return false
 return !round.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+.25)
}
export function move(p,dx,dz){
 const n=Math.ceil(Math.hypot(dx,dz)/.1)
 for(let i=0;i<n;i++){
  if(clear(p.x+dx/n,p.z))p.x+=dx/n
  if(clear(p.x,p.z+dz/n))p.z+=dz/n
 }
}
export const luna={x:1.14,z:5.98}
const doorstep={tickets:[1.3,.9],cinema:[1.25,.9],cafe:[2.2,1.1],books:[2.2,1.1],house:[1.8,1.1],desk:[1.6,.5]}
export function nearby({x,z,yaw},meeting=false,goal=''){
 const room=shopAction({x,z,yaw})
 if(room)return room
 if(Math.abs(x+3.6)<.95&&z>=-4.4&&z< -3.55&&Math.cos(yaw)>.45)return {id:'shop',name:'Florist'}
 const options=[]
 if(meeting){
  const dx=luna.x-x,dz=luna.z-z,angle=Math.atan2(dx,-dz)
  if(Math.hypot(dx,dz)<2.18&&z>5.49&&Math.cos(yaw-angle)>.46)return {id:'luna',name:'Luna',angle}
 }
 for(const [id,name,a,b,r] of sites){
  const dx=a-x,dz=b-z,d=Math.hypot(dx,dz),angle=Math.atan2(dx,-dz)
  if(id===goal&&doorstep[id]&&d<=r+doorstep[id][1]&&Math.abs(dx)<=doorstep[id][0]&&z>=(id==='desk'?.8:b+.2))return {id,name,angle,turn:true}
  if(d>r)continue
  if(id==='desk'&&(z<.8||Math.abs(dx)>1.07))continue
  if(id==='arch'&&(Math.abs(dx)>1.25||z<b+.12))continue
  if(!['square','sign','desk','arch'].includes(id)&&(z<b+.32||Math.abs(dx)>(id==='tickets'?1.12:id==='cinema'?1.29:1.16)))continue
  // The projector stands beside the back row, outside the entry aisle.
  if(id==='cinema'&&Math.abs(dx)>.96)continue
  if(['shop','house','books','cafe'].includes(id)&&Math.abs(dx)>.94)continue
  if(id==='sign'&&z<b+.15)continue
  if(id==='square'&&(z>6.55||meeting))continue
  const facing=Math.cos(yaw-angle)
  if(facing<.72||(['shop','house','books','cafe','desk','cinema','tickets'].includes(id)&&Math.cos(yaw)<.55))continue
  options.push({id,name,angle,score:d/r-facing*.6})
 }
 return options.sort((a,b)=>a.score-b.score)[0]
}
export const rooms={
 shop:['florist','Four ribbons','A bouquet waits under the awning.','Turn a tag over to find the name. A ribbon alone can be easy to mix up.','Look at the ribbons','Ribbons curl around the stems. Each bouquet has a handwritten tag.'],
 desk:['garden','The charging table','Two batteries rest beside a watering can.','The batteries fit either charger.','Read the garden diary','The west bed bloomed first. The rose arch is best seen looking back from this table.'],
 tickets:['theatre','The ticket window','The clerk slides a seating plan across the counter.','The seats are numbered from the left. A pair in the same row can still be far apart.','Check the programme','Friday’s screening starts at seven.'],
 cinema:['theatre','The open-air cinema','Bags mark a few of the empty chairs.','Look for a patch sewn onto a bag. The fabric can be hard to tell apart in the evening.','Look down the row','A sparrow, a dog and a clover are stitched onto three bags.'],
 cafe:['cafe','At the counter','A tray of jelly sweets sits on the counter.','You can ask for fruit stamps on the sweets and sleeves on the drinks.','Read the menu','Strawberry, orange and apple. Each flavour comes as a jelly or a juice.'],
 books:['books','The window desk','A row of old books sits next to a tin of pencils.','There is a little desk here for anyone who wants to make a bookmark.','Browse the shelf','A small sailboat, a moon and a line of hills appear on the cover of a worn book.'],
 house:['house','At the postbox','A folded note is tucked into the gate.','Étoile sometimes reads here after the postman leaves.','Read the note','“If you find a story you love, save a page for me.” — Étoile'],
 square:['square','Goose Fountain','A boat drifts around the brass goose.','The postman leaves a letter here on Friday afternoons.','Listen to the square','Someone is setting out chairs. You can hear the click of a projector behind the fountain.']
}
