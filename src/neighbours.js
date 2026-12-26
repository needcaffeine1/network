// Positions are in the same x,z plane as the walking collision map.
const lines={
 post:['Postman','The last collection','I collect the letters here before the film.','One envelope today had a pressed daisy inside.','I still have a few houses to visit.'],
 reader:['Reader','By the book stalls','I come out here for a chapter while the kettle boils.','I keep losing my page. A folded corner never stays put.','The bookseller lets me read out here until dusk.'],
 usher:['Usher','Outside the cinema','I count the tickets before we dim the lights.','I rewind each reel by hand after the show.','I always stay for the last name in the credits.']
}
const visits=new Map()
export function chat(id){
 const [who,title,...words]=lines[id],n=visits.get(id)||0
 visits.set(id,n+2)
 return [who,title,words[n%words.length],words[(n+1)%words.length]]
}
// Independent clocks let a pedestrian yield without freezing the whole square.
export function rounds(t,readerTime=t){
 const postTime=t
 t=readerTime
 const step=[0,1,2,1][Math.floor(t*5)%4]
 const phase=t%21
 const reader=phase<3?0:phase<7?(phase-3)/4:phase<17?1:(21-phase)/4
 const waiting=reader===0||reader===1
 t=postTime
 const mail=t%26
 const route=mail<5?0:mail<14?(mail-5)/9:mail<17?1:(26-mail)/9
 const m=route>0&&route<1
 const check=t%13<4
 return [
  {id:'post',x:-3.1-2.2*route,z:9.55+.12*Math.sin(route*Math.PI),frame:'walk'+(m?Math.floor(t*5)%4:1),flip:mail>=5&&mail<17,prop:route===0?'envelope':null},
  {id:'reader',x:14.64+1.68*reader,z:4.69,frame:'resident'+(waiting?1:step),flip:phase>=17,prop:null},
  {id:'usher',x:6.86,z:5.05,frame:'resident7',flip:true,prop:check?'slip':null}
 ]
}
export function listener(p,people){
 return people.find(({x,z})=>{
  const d=Math.hypot(x-p.x,z-p.z)
  return d>.39&&d<1.68&&Math.cos(p.yaw-Math.atan2(x-p.x,p.z-z))>.84
 })
}
