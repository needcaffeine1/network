import "./ambience.js"
import {doorX,inFlorist,counter,arrangements} from './florist.js'
import {paintPosy} from './posy-art.js'
import {pathTo,routeTo,drawGuide,stops,tasks,films} from './guide.js'
import {district} from './lanes.js'
import {listener,chat,rounds} from './neighbours.js'
import {openBag} from './satchel.js'
import {signpost} from './scene.js'
import {loadArt} from './atelier.js'
import {camera,renderer} from './render.js'
import {journey} from './vision.js'
import {makePlan,unit} from './plan.js'
import {sites,rooms,nearby,clear,move,luna} from './ground.js'
const $=id=>document.getElementById(id),body=document.body,canvas=$('scene'),popup=$('visit')
const titles=['The invitation','One last photo','Two seats together','Something sweet','A little bookmark']
const notes=['','“The roses have finally bloomed. Could you take a photo before the film? My camera’s nearly flat. At the table inside the arch, take the battery with the green light.”','“Last time we sat three rows apart! Could you get us two seats together? The green ones are free. I’ll wait for you in the square.”','“Could you bring me two strawberry jellies and an apple juice? The red ones are strawberry and the green ones are apple. I’ll bring the biscuits.”','“Étoile’s coming home today. Could you find her a book and make her a bookmark? She loves the boats in the harbour. How about green hills and a pink sail?”']
const targets={Florist:'shop',Garden:'desk',Cinema:'cinema',Bags:'cinema',Gate:'cinema',Square:'luna','Box office':'tickets','Café':'cafe',Bookshop:'books','Clock tower':'house'}
const player={x:.65,z:10.8,yaw:0,tilt:0}
let mailTime=0,readerTime=0,locals=rounds(0)
function updateLocals(dt){
 const near=({x,z})=>Math.hypot(x-player.x,z-player.z)<1.02
 const next=rounds(mailTime+dt,readerTime+dt)
 const mailWait=near(next[0]),readerWait=near(next[1])
 if(!mailWait)mailTime+=dt
 if(!readerWait)readerTime+=dt
 locals=rounds(mailTime,readerTime)
 if(mailWait)locals[0].frame='walk1'
 if(readerWait)locals[1].frame='resident1'
}
let buddy={...luna},trail=[]
let draw,clock=0,dirty=true,last=0,painted=0,story=-1,pending=null,saved=false,opening=false,mapping=false,drag=null,companion=false
const held=new Map()
let hour=4
let branch=null
let forkChoice=null,choosing=false,wheelUntil=0

// Let the tail of a two-finger gesture finish before accepting a fresh scroll.
window.addEventListener('wheel',()=>{
 if(choosing||performance.now()<wheelUntil)wheelUntil=performance.now()+170
},{capture:true,passive:true})
let reading=false,metFriends=false,flowersReady=false
let passing=0,noticeKey=""
function stop(){cancelAnimationFrame(passing);passing=0;held.clear();drag=null;dirty=true}
const vision=journey({stop,refresh:()=>dirty=true,resume:stop,showNote:()=>{}})
const initialLens=1
vision.setView(initialLens,100);vision.setup(true)
body.classList.remove('planning')
body.classList.add('stroll')
canvas.hidden=false
$('blueprint').hidden=$('mail').hidden=$('show').hidden=true
$('hint').remove()
$('loading').hidden=false
$('planbox').innerHTML=makePlan()
$('mini').textContent='Map'
$('mini').setAttribute('aria-label','Village map')
canvas.insertAdjacentHTML('afterend','<div id="threshold"><button id="doorAction"></button><span id="walkTip">Hold ↑ to walk · Drag to look around</span></div>')
body.insertAdjacentHTML('beforeend','<div id="rooms"><div class="bookbar">  <a class="brand" href="index.html"><svg><use href="#sprig"/></svg>Do We See the Same?</a>  <div class="booktools">  <button id="leaveRoom">← Walk</button>  <label class="vision"><svg><use href="#eyes"/></svg><select id="lens" aria-label="Colour view"><option value="-1">Original</option><option value="0">Protan</option><option value="1">Deutan</option><option value="2">Tritan</option></select></label>  <button id="returnPage" hidden>End story</button>  <a id="walkLink" href="index.html">New walk</a>  </div> </div> <div id="spread">  <div id="framePage">   <div id="scenePage"></div>   <button id="enlarge" aria-label="Expand illustration" aria-pressed="false"><svg><use href="#zoom"/></svg></button>  </div>  <div id="margin"></div> </div> <nav id="tabs" aria-label="Village places"></nav> <div id="stagePage" hidden></div> </div>')
$('stagePage').append($('friday'))
document.querySelector('.booktools').prepend($('kept'))
const bridge=window.walkBridge={atDoor:()=>!!pending,toIntro:intro,toMap:()=>{intro();map(true)},walk,exit:leave,home:intro}
await import('./places.js')
bridge.trip.setView(initialLens,100)
function outside(){
 stop();vision.cancel();vision.setView(...bridge.trip.view)
 body.classList.remove('album','inStory','canTune','fullArt','expanded','guest')
 body.classList.add('stroll')
 previous='';ui();canvas.focus({preventScroll:true})
}
function indoors(){
 stop();vision.cancel();body.classList.remove('stroll','expanded');body.classList.add('album')
 bridge.trip.setView(...vision.view);window.scrollTo(0,0)
}
function leave(){
 if(!pending||bridge.locked()||body.dataset.chapter==='reel')return
 saved=true;outside()
}
function startAtSquare(){
 flowersReady=false;noticeKey="";closeFork();hour=4;branch=null;forkChoice=null;wheelUntil=0
 Object.assign(player,{x:.65,z:10.8,yaw:0,tilt:0})
 buddy={...luna};trail=[];saved=false;companion=false;pending=null
}
function walk(from,to,done,index){
 if(from==='Square'&&(to!=='Gate'||story!==2))startAtSquare()
 story=index;companion=index===2&&to==='Gate'
 if(companion&&from==='Box office'){buddy={x:player.x,z:player.z+1.15};trail=[]}
 hour=Math.max(hour,to==='Cinema'||to==='Gate'||to==='Bags'?6:from==='Square'?4:5)
 if(inFlorist(player)&&from==="Florist"){flowersReady=false;player.yaw=Math.PI;player.tilt=0}
 pending={id:targets[to],done,from,to}
 saved=false;outside()
}
function intro(){
 if(reading)picture(false)
 if(!opening&&body.classList.contains('stroll'))bridge.trip.setView(...vision.view)
 stop();map(false);startAtSquare();story=-1
 bridge.visit(0);outside();opening=true
 document.querySelector('.viewport').append($('friday'))
 bridge.opening();$('threshold').hidden=true
 const label=document.createElement('label')
 label.className='openingView'
 label.textContent='Colour view'
 const picker=$('lens').cloneNode(true)
 picker.id='openingLens'
 picker.value=$('lens').value
 picker.onchange=()=>{
  const type=Number(picker.value)
  bridge.trip.setView(type<0?1:type,type<0?0:100)
  vision.setView(...bridge.trip.view)
 }
 label.append(picker)
 const settings=document.createElement('div')
 settings.className='openingActions'
 settings.append(label)
 $('friday').querySelector('.deliveryText').append(settings)
 const root=$('friday'),menu=root.querySelector('.deliveryText')
 settings.insertAdjacentHTML('beforeend','<button class="bare" id="meetAgain">Meet the friends</button>')
 root.insertAdjacentHTML('beforeend',`<div id="friends"><article>
 <small>AZAHAR　·　FRIDAY AFTERNOON</small>
 <h2 tabindex="-1">An evening in the square</h2>
 <p>You’re Brume. Tonight you’re meeting Luna for a film at seven. There’s still time for a walk through the village.</p>
 <div class="portraits">
 <figure><i></i><figcaption>Brume<span>You</span></figcaption></figure>
 <figure><i></i><figcaption>Luna<span>Your friend at the cinema</span></figcaption></figure>
 <figure><i></i><figcaption>Étoile<span>A friend new to the village</span></figcaption></figure>
 </div>
 <button id="chooseLetter" class="solid">Choose a story →</button>
 </article></div>`)
 function cast(show){
  $('friends').hidden=!show;menu.hidden=$('receive').hidden=show
  root.scrollTop=0
  ;(show?$('friends'):menu).querySelector('h2').focus({preventScroll:true})
 }
 $('chooseLetter').onclick=()=>{metFriends=true;cast(false)}
 $('meetAgain').onclick=()=>cast(true)
 cast(!metFriends)
 $('view').style.display='flex'
 $('receive').onclick=()=>begin(0)
 ;['letterPath','cameraPath','boxPath','cafePath','booksPath'].forEach((id,i)=>$(id).onclick=()=>begin(i))
}
function closeIntro(){
 if(!opening)return
 opening=false;$('stagePage').append($('friday'));$('threshold').hidden=false
 $('view').style.display='';bridge.visit(0);outside()
}
function begin(i){
 if(!opening&&body.classList.contains('stroll'))bridge.trip.setView(...vision.view)
 map(false);closeIntro();startAtSquare();story=i
 bridge.visit(0);indoors();bridge.start(i,i===0?'opening':false)
}
function card(tag,title,message,choices=[],image='',back='Close'){
 stop();vision.cancel()
 const art=$('visitArt')
 art.hidden=!image;art.style.backgroundImage=image?'url(places/'+image+'.webp)':''
 popup.querySelector('small').textContent=tag
 popup.querySelector('h2').textContent=title
 const line=popup.querySelector('p');line.textContent=message
 const list=$('visitChoices');list.replaceChildren()
 // A question the story is waiting on: the answer leads, not the way out.
 list.classList.toggle('lead',back==='Not yet')
 for(const [name,action] of (back?[...choices,[back,()=>{}]]:choices)){
  const b=document.createElement('button');b.textContent=name
  b.onclick=()=>{if(typeof action==='string'){line.textContent=action;return}popup.close();action()}
  list.append(b)
 }
 if(!popup.open)popup.showModal()
}
const letter=()=>story===0?(pending?.id==='cinema'?bridge.bagClue():bridge.trip.clue):notes[story]
 $('walkGuide').onclick=()=>map(true)
$('noteBtn').onclick=()=>story<0?menu():card('FRIDAY · '+('ABCDE'[story]),titles[story],letter())
$('bagBtn').onclick=()=>{
 stop();vision.cancel()
 openBag(bridge.inventory(),story,story>=0?letter():'',vision.view)
}
function menu(){
 card('FRIDAY IN THE SQUARE','Stories A–E',story<0?'Choose a letter or take a walk.':'Starting another story replaces this walk.',titles.map((s,i)=>['ABCDE'[i]+' · '+s,()=>begin(i)]),'',opening?'Close':'Keep walking')
}
const link=document.querySelector('.placesLink')
link.textContent='Stories A–E';link.href='#'
link.onclick=e=>{e.preventDefault();menu()}
$('home').onclick=()=>story<0?intro():card('THROUGH MANY EYES','Start over?','This will end the current walk.',[['Start over',intro]],'','Keep walking')
$('how').onclick=()=>{stop();$('sheet').showModal()}
$('rotate').onclick=()=>{stop();player.yaw+=Math.PI;player.tilt=0}
$('full').onclick=()=>{const on=body.classList.toggle('expanded');$('full').setAttribute('aria-pressed',String(on));dirty=true}
$('crowd').onchange=()=>dirty=true
function destination(){
 if(inFlorist(player))return pending?.id==='shop'?'counter':'exit'
 if(needsSign())return 'sign'
 if(branch&&pending?.id==='shop'){
  const [a,b]=stops[branch]
  if(player.x < -1 && player.z < 6.3)branch=null
  else if(branch==='east'&&(player.x>7.55||player.z<6.3))branch='north'
  else if(Math.hypot(player.x-a,player.z-b)<1.35||branch==='north'&&player.z<.1)branch=null
  if(branch)return branch
 }
 return pending?.id
}
function marker(){
 const {x,z,yaw}=player
 document.querySelector('#townLayer [data-eye]').setAttribute('transform','translate('+x*unit+' '+z*unit+') rotate('+yaw*180/Math.PI+')')
}
const bookFrame=$('pictureFrame')
function picture(show){
 reading=show
 stop();vision.cancel()
 document.querySelector('main').hidden=show
 bookFrame.hidden=!show
 $('pictureMode').setAttribute('aria-pressed',String(show))
 if(show){
  if(!bookFrame.hasAttribute('src'))bookFrame.src='illustrations.html?v=183'
  bridge.trip.setView(...vision.view)
  bookFrame.style.filter=vision.view[1]?'url(#tint)':'none'
  $('layout').setAttribute('aria-pressed','false')
  $('view').setAttribute('aria-pressed','false')
 }else{
  $('layout').setAttribute('aria-pressed',String(mapping))
  $('view').setAttribute('aria-pressed',String(!mapping))
 }
}
$('pictureMode').onclick=()=>{if(!reading)picture(true)}
document.querySelector('#sheet a[href="illustrations.html"]').onclick=e=>{
 e.preventDefault();$('sheet').close();picture(true)
}
function map(show){
 if(reading)picture(false)
 stop();vision.cancel();mapping=show
 body.classList.toggle('planning',show)
 $('layout').setAttribute('aria-pressed',String(show))
 $('view').setAttribute('aria-pressed',String(!show))
 $('blueprint').hidden=!show;canvas.hidden=show
 $('threshold').hidden=show||opening;$('sight').hidden=show
 if(opening)$('friday').hidden=show
 if(show){marker()
 const goal=destination()
 drawGuide(player,goal,+$('crowd').value===2?[]:[...locals,{x:1.42,z:-2.61}])
 document.querySelector('.mapkey').textContent=goal?'▲ You   ·   Route to '+stops[goal][2]:'▲ You are here'
 requestAnimationFrame(centreMap);body.classList.remove('expanded');$('returnWalk').textContent=opening?'Back to letters':'Back to village'}
}
$('mini').onclick=()=>map(!mapping)
$('layout').onclick=()=>map(true)
$('returnWalk').onclick=()=>map(false)
$('view').onclick=()=>{if(reading||mapping){map(false);$('view').focus()}else closeIntro()}
$('zoomMap').onclick=()=>{
 const pan=$('pan'),on=pan.classList.toggle('enlarged')
 $('zoomMap').setAttribute('aria-pressed',String(on));$('zoomMap').textContent=on?'−':'＋'
 requestAnimationFrame(centreMap)
}
function captureGarden(){
 // Render the lens views from the actual bench position before the scene is hidden.
 const {x,z}=player
 const shot=document.createElement('canvas')
 shot.width=720;shot.height=480
 const ctx=shot.getContext('2d')
 bridge.photos=[[Math.PI,.04],[-1.32,-.51],[1.31,-.46],[0,-.24]].map(([angle,tilt])=>{
  const p=[x,1.58,z,angle,tilt];p.showFlowers=flowersReady;p.guestFlowers=bridge.isGuest();p.garden=true;p.free=true;p.locals=locals;p.lane='B'
  draw(p,false,clock,Number($('crowd').value),clock,null)
  const w=canvas.width,h=canvas.height,sw=Math.min(w,h*1.5),sh=sw/1.5
  ctx.drawImage(canvas,(w-sw)/2,(h-sh)/2,sw,sh,0,0,720,480)
  return shot.toDataURL('image/jpeg',.91)
 })
 document.body.style.setProperty('--bench-view','url('+bridge.photos[3]+')')
 // Let the camera scene frame any direction from the same spot.
 bridge.snap=(angle,tilt)=>{
  const p=[x,1.58,z,angle,tilt];p.showFlowers=flowersReady;p.guestFlowers=bridge.isGuest();p.garden=true;p.free=true;p.locals=locals;p.lane='B'
  // Indoors the scene is not laid out, so give it a size for this one frame.
  const main=document.querySelector('main'),was=canvas.style.cssText
  main.style.setProperty('display','block','important');main.style.visibility='hidden'
  canvas.style.cssText=was+';position:fixed;left:0;top:0;width:720px;height:480px;display:block'
  try{
   draw(p,false,clock,Number($('crowd').value),clock,null)
   const w=canvas.width,h=canvas.height,sw=Math.min(w,h*1.5),sh=sw/1.5
   if(w&&h)ctx.drawImage(canvas,(w-sw)/2,(h-sh)/2,sw,sh,0,0,720,480)
  }finally{
   canvas.style.cssText=was
   main.style.removeProperty('display');main.style.visibility=''
   dirty=true
  }
  return shot.toDataURL('image/jpeg',.88)
 }
 dirty=true
}
function face(angle){stop();player.yaw=angle;player.tilt=0;dirty=true}
// Only the two painted arrow silhouettes receive clicks. No second sign or colour labels.
const forkLayer=document.createElement('div')
forkLayer.id='forkLayer'
forkLayer.hidden=true
forkLayer.innerHTML='<button aria-label="Left arrow"></button><button aria-label="Right arrow"></button><span>Choose an arrow on the sign.</span>'
canvas.after(forkLayer)
function closeFork(){
 choosing=false
 forkLayer.hidden=true
 body.classList.remove('atFork')
 dirty=true
}
function askFork(){
 if(choosing)return
 stop();vision.cancel()
 forkLayer.querySelector('span').textContent=needsSign()?(bridge.isGuest()?bridge.signClue():bridge.trip.clue.split(/(?<=\.) /)[0]):'Choose an arrow on the sign.'
 $('guideArrival').hidden=true
 choosing=true
 body.classList.add('atFork')
 canvas.focus({preventScroll:true})
}
for(const [i,button] of [...forkLayer.querySelectorAll('button')].entries()){
 button.onclick=()=>{
  if(!choosing||mapping||opening||document.querySelector('dialog[open]'))return
  forkChoice=i?'right':'left';branch=i?'east':'west'
  closeFork()
  wheelUntil=performance.now()+240
  const x=i?8.55:-3.15
  face(Math.atan2(x-player.x,player.z-(i?7.55:7.73)))
  canvas.focus({preventScroll:true})
 }
}
// Frame the original 3D paper sign without moving the walker. Use its real camera
// projection for both renderers, including portrait and fullscreen layouts.
function signView(){
 const {x,z,w,h,angle}=signpost
 const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight)
 const sin=Math.sin(angle),cos=Math.cos(angle)
 const [r,v]=camera([0,0,0,0,0],aspect)
 const dist=Math.max(w*r[0]/1.46,.97*v[1]/1.04)
 const p=[x+dist*sin,1.53,z+dist*cos,-angle,0]
 const m=camera(p,aspect)
 const shape=[[6,87],[110,5],[110,32],[383,29],[381,143],[110,141],[109,166]]
 for(let i=0;i<2;i++){
  const pts=shape.map(([u,t])=>{
   const offset=(((i?675-u:5+u)/680)-.5)*w
   const y=.006+(1-((i?206:39)+t)/760)*h
   const [a,b,d]=m.map(row=>row[0]*(x+offset*cos)+row[1]*y+row[2]*(z-offset*sin)+row[3])
   return [50*(1+a/d),50*(1-b/d)]
  })
  const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1])
  const l=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-l,height=Math.max(...ys)-top
  const path=pts.map(([u,v])=>100*(u-l)/width+'% '+100*(v-top)/height+'%').join(',')
  Object.assign(forkLayer.children[i].style,{left:l+'%',top:top+'%',width:width+'%',height:height+'%',clipPath:'polygon('+path+')'})
 }
 forkLayer.hidden=false
 return p
}
// A short click on a visible shop door also works. A drag continues to turn the camera.
canvas.addEventListener('pointerup',e=>{
 if(!drag||!walking()||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>6)return
 const site=nearby(player,pending?.id==='luna',pending?.id)
 if(site?.id==='counter'&&flowersReady){
  const r=canvas.getBoundingClientRect(),m=camera([player.x,1.81,player.z,player.yaw,-.125+player.tilt],r.width/r.height)
  const u=2*(e.clientX-r.left)/r.width-1,v=1-2*(e.clientY-r.top)/r.height
  const [a,b]=[u,v].map((q,i)=>m[i].map((n,j)=>n-q*m[2][j]))
  const det=a[0]*b[1]-a[1]*b[0],A=-a[2]*counter.z-a[3],B=-b[2]*counter.z-b[3]
  const x=(A*b[1]-B*a[1])/det,y=(B*a[0]-A*b[0])/det
  const item=arrangements(bridge.isGuest()).find(it=>Math.abs(x-it.x)<=counter.w/2)
  if(item&&y>=counter.y&&y<=counter.y+counter.h)interact(item.index)
  return
 }
 if(!['shop','books','cafe','house','tickets'].includes(site?.id))return
 const [,,x,z]=sites.find(q=>q[0]===site.id),r=canvas.getBoundingClientRect()
 const m=camera([player.x,1.81,player.z,player.yaw,-.125+player.tilt],r.width/r.height)
 const quad=[]
 for(const [dx,y] of [[-.82,0],[.82,0],[.82,2.65],[-.82,2.65]]){
  const [a,b,d]=m.map(v=>v[0]*(x+dx)+v[1]*y+v[2]*z+v[3])
  if(d<=0)return
  quad.push([r.left+r.width*(1+a/d)/2,r.top+r.height*(1-b/d)/2])
 }
 const signs=quad.map(([x,y],i)=>{const [u,v]=quad[(i+1)%4];return (u-x)*(e.clientY-y)-(v-y)*(e.clientX-x)})
 if(signs.every(a=>a>=0)||signs.every(a=>a<=0))interact()
})
const needsSign=()=>story===0&&pending?.id==='shop'&&!forkChoice
function crossDoor(out){
 const start={...player},end=out?-2.45:-6.28
 const delta=(out?Math.PI:0)-start.yaw,turn=Math.atan2(Math.sin(delta),Math.cos(delta))
 let t0
 function step(now){
  t0??=now
  const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-t0)/950)
  const u=Math.min(1,t*3),v=Math.max(0,(t-.33)/.67)
  player.yaw=start.yaw+turn*u;player.tilt=start.tilt*(1-u)
  move(player,start.x+(doorX-start.x)*u-player.x,0)
  move(player,0,start.z+(end-start.z)*v-player.z)
  dirty=true
  passing=t<1?requestAnimationFrame(step):0
  if(!passing){previous='';canvas.focus({preventScroll:true})}
 }
 passing=requestAnimationFrame(step)
}
function browseFlowers(index){
 card('FLORIST','On the counter','Turn a bouquet over to read its tag.',[],'','Back to the counter')
 const list=$('visitChoices')
 const row=document.createElement('div');row.className='browseRow';list.prepend(row)
 for(const item of arrangements(false)){
  const b=document.createElement('button'),c=document.createElement('canvas')
  c.width=420;c.height=550;b.append(c);row.append(b)
  item.name=['Querencia','Luna','Brume','Étoile'][item.dye]
  b.setAttribute('aria-label','Bouquet '+(item.index+1));let flipped=false
  const draw=()=>paintPosy(c,item,flipped?Math.PI:0,vision.view)
  b.onclick=()=>{flipped=!flipped;draw();popup.querySelector('p').textContent=flipped?item.name:'Turn a bouquet over to read its tag.'}
  if(item.index===index)b.click();else draw()
 }
}
function interact(selection){
 const site=nearby(player,pending?.id==='luna',pending?.id)
 if(!site||!walking())return
 stop()
 if(site.turn)face(site.angle)
 if(site.id==='sign')return askFork()
 if(site.id==='arch'){
  card('ROSE GARDEN','At the arch','A narrow path runs between the flower beds.',[
   ['Face the garden path',()=>face(Math.atan2(-6.14-player.x,player.z-4.48))],
   ['Read the notice','Please stay on the stone path. The charging table is open to everyone.']
  ],'','Keep exploring')
  return
 }
 if(['shop','approach','exit'].includes(site.id))return crossDoor(site.id==='exit')
 if(site.id==='counter'&&!flowersReady){
  const collecting=pending?.id==='shop'
  const name=bridge.isGuest()?'Étoile':'Brume'
  const greeting=collecting?'“Hello, '+name+'! '+(bridge.isGuest()?'Brume':'Luna')+' stopped by this morning. Are you here to pick up your flowers?”':'“Hello! Would you like to see the bouquets?”'
  return card('FLOWER SHOP','The florist',greeting,[[collecting?'Yes, I’m here for my flowers':'Have a look',()=>{
   flowersReady=true;previous='';noticeKey='';dirty=true;canvas.focus({preventScroll:true})
  }]],'','Not yet')
 }
 if(site.id==='counter'&&pending?.id!=='shop')return browseFlowers(selection)
 if(pending?.id===site.id||site.id==='counter'){
  if(!saved&&site.id==='desk')captureGarden()
  indoors()
  if(saved){saved=false;body.classList.add('inStory');$('leaveRoom').hidden=false;return}
  bridge.selection=Number.isInteger(selection)?selection:-1
  try{pending.done()}finally{bridge.selection=-1}
  return
 }
 const [art,title,line,reply,look,detail]=rooms[site.id]
 card(site.name.toUpperCase(),title,line,[ [look,detail],['Ask a neighbour',reply],...(story<0?[]:[['Read my letter',letter()]]) ],art,'Back outside')
}
$('doorAction').onclick=interact
const actions={counter:'Choose a bouquet',approach:'Walk to the counter',exit:'Back outside',sign:'Read the signpost',square:'Look around the fountain',arch:'Inspect the arch',desk:'Check the chargers',tickets:'Visit the ticket window',cinema:'Enter the cinema',cafe:'Enter the café',books:'Enter the bookshop',house:'Knock on the door',shop:'Enter the florist'}
const talk=document.createElement('button')
talk.id='talkLocal';talk.hidden=true
$('threshold').append(talk)
function neighbour(){
 if(+$('crowd').value===2||choosing||!walking())return
 const a=listener(player,locals)
 if(!a)return
 for(let t=.1;t<.94;t+=.1)if(!clear(player.x+(a.x-player.x)*t,player.z+(a.z-player.z)*t))return
 return a
}
talk.onclick=()=>{
 const local=neighbour()
 if(!local||!walking())return
 const [who,title,line,more]=chat(local.id)
 const follow={
 post:['The last collection is just before seven.','I’ve got one letter left for Étoile.','I’ll see you at the film, then.'],
 reader:['I borrowed this one from the bookshop.','Étoile lives a few doors west of it, beside a postbox.','I might lend her my copy when I finish.'],
 usher:['I’m checking tickets here until seven.','The ticket window is next to the front aisle.','I’ll dim the lights once everyone is in.']
 }
 const lines=[line,more,...follow[local.id]]
 function say(i){
  const goal=destination()
  const buttons=[]
  if(i<lines.length-1)buttons.push(['Tell me more',()=>say(i+1)])
  else buttons.push(['Say that again',()=>say(0)])
  if(goal)buttons.push(['Where is '+stops[goal][2]+'?',()=>map(true)])
  card(who.toUpperCase(),title,lines[i],buttons,'','Keep walking')
 }
 say(0)
}
let previous=''
function announce(key,message,target){
 if(key===noticeKey||passing||choosing||opening||mapping)return
 noticeKey=key
 const el=$('guideArrival')
 el.getAnimations().forEach(a=>a.cancel())
 el.hidden=!message
 if(!message)return
 el.textContent=message
 const a=el.getBoundingClientRect(),b=target.getBoundingClientRect()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const anim=el.animate([{translate:'0 0',opacity:1},{translate:reduced?'0 0':'0 '+(b.top-a.top)+'px',opacity:0}],{delay:3200,duration:reduced?100:650,easing:'ease-in-out'})
 anim.onfinish=()=>{if(key===noticeKey)el.hidden=true}
}
function ui(){
 const goal=destination()
 const site=nearby(player,pending?.id==='luna',pending?.id),id=site?.id
 const label=id==='counter'&&!flowersReady?'Talk to the florist':site?(pending?.id===id&&saved?'Resume · '+site.name:id==='luna'?'Talk to Luna':actions[id]):''
 const {x,z,yaw}=player
 const here=site?.name||district(x,z)
 const compass=['N','NE','E','SE','S','SW','W','NW'][(Math.round(yaw*4/Math.PI)%8+8)%8]
 const local=!label&&neighbour()
 const key=label+here+compass+story+goal+choosing+(local?.id||'')
 if(key===previous)return
 previous=key
 body.dataset.hour=hour
 const hint=goal==='sign'&&bridge.isGuest()?'Brume left directions at the fountain.':goal==='counter'&&flowersReady?(pending?.id==='shop'?bridge.flowerClue():'Pick up a bouquet.'):
  goal==='cinema'&&story===0?bridge.bagClue():
  goal==='cafe'&&pending.from==='Cinema'?'I’ll check the order with the café owner.':
  goal==='tickets'&&pending.from==='Cinema'?'Maybe the clerk can change our seats.':
  goal==='cinema'?films[story]:tasks[goal]
 $('walkGuide').textContent=goal?hour+' pm   ·   '+hint+'   ·   Map → '+stops[goal][2]:'Scroll to walk · Drag to look around · Arrow keys to walk and turn'
 $('walkGuide').classList.toggle('hasRoute',!!goal)
 $('doorAction').classList.toggle('incidental',!!goal&&id!==goal)
 
 $('place').textContent=here
 $('distance').textContent=compass
 $('noteBtn').textContent=story<0?'Stories':story===0&&bridge.isGuest()?'Étoile · A':'Letter · '+'ABCDE'[story]
 $('doorAction').hidden=!label;$('doorAction').textContent=label
 const arrival=label&&(id===goal||id==='shop'&&goal==='shop'||inFlorist(player))
 const message=arrival?(id==='counter'&&flowersReady?hint:label):goal?hint:''
 announce([story,goal,arrival?label:'',pending?.from].join('/'),message,$(arrival?'doorAction':'walkGuide'))
 talk.hidden=!local
 if(local)talk.textContent='Talk to the '+({reader:'reader',post:'postman',usher:'usher'})[local.id]
 $('walkTip').hidden=!!local||!!label||Math.hypot(x-.65,z-10.8)>1.45
}
function walking(){return !reading&&!passing&&!choosing&&!!draw&&!opening&&!mapping&&!body.classList.contains('album')&&!document.querySelector('dialog[open]')&&$('visionOptions').hidden}
const keys={arrowup:'w',arrowdown:'s',arrowleft:'left',arrowright:'right',w:'w',a:'a',s:'s',d:'d'}
// Integrate real held time on render AND release. A slow frame must not swallow a short step.
let movedAt=0
function integrate(now){
 if(!held.size)return
 const seconds=k=>held.has(k)?Math.max(0,Math.min(8,(now-Math.max(movedAt,held.get(k)))/1000)):0
 player.yaw+=(seconds('right')-seconds('left'))*1.34
 const f=seconds('w')-seconds('s'),r=seconds('d')-seconds('a')
 advance(f,r,2.8/(f&&r?Math.SQRT2:1))
 movedAt=now;dirty=true
}
function release(k){
 if(!held.has(k))return
 const now=performance.now(),t=(now-held.get(k))/1000
 integrate(now);held.delete(k)
 // Movement starts on the first frame of a hold. A quick tap is topped up to one clear step.
 if(!walking())return
 if(k==='left'||k==='right'){
  const rest=.04-t*1.34
  if(rest>0){player.yaw+=(k==='left'?-1:1)*rest;dirty=true}
 }else{
  const rest=.24-t*2.8
  if(rest>0){advance(k==='w'?1:k==='s'?-1:0,k==='a'?-1:k==='d'?1:0,rest);dirty=true}
 }
}
function press(k){
 if(!walking()||held.has(k))return
 const now=performance.now();integrate(now);if(choosing)return
 movedAt=now;held.set(k,now)
 dirty=true
}
function advance(f,r,d){
 const s=Math.sin(player.yaw),c=Math.cos(player.yaw)
 const dx=(s*f+c*r)*d,dz=(-c*f+s*r)*d
 const n=Math.ceil(Math.hypot(dx,dz)/.09)
 for(let i=0;i<n;i++){
  const old={...player}
  move(player,dx/n,dz/n)
  // Slide around people just as we slide along walls. Allow walking away.
  if(+$('crowd').value!==2){
   for(const person of [...locals,{x:1.42,z:-2.61}]){
    const {x,z}=person
    const distance=Math.hypot(player.x-x,player.z-z)
    if(distance>=.57||distance>=Math.hypot(old.x-x,old.z-z))continue
    const norm=Math.hypot(old.x-x,old.z-z)||1,nx=(old.x-x)/norm,nz=(old.z-z)/norm
    const dot=(player.x-old.x)*nx+(player.z-old.z)*nz
    const tx=player.x-old.x-dot*nx,tz=player.z-old.z-dot*nz
    Object.assign(player,old);move(player,tx,tz)
    if(Math.hypot(player.x-x,player.z-z)<.57)Object.assign(player,old)
   }
  }
  // Only the outward florist journey requires a choice.
  const sx=player.x-signpost.x,sz=player.z-signpost.z
  if(inFlorist(player)&&old.z> -6.35&&player.z<=-6.35){stop();wheelUntil=performance.now()+190;break}
  if(needsSign()&&((sz>.18&&Math.abs(sx)<1.6&&Math.hypot(sx,sz)<=2.97)||(old.z>=8.42&&player.z<8.42))){
   askFork()
   break
  }
  if(pending?.id==='luna'&&Math.hypot(player.x-luna.x,player.z-luna.z)<.84){Object.assign(player,old);break}
  if(companion){
   if(Math.hypot(player.x-buddy.x,player.z-buddy.z)<.8&&Math.hypot(old.x-buddy.x,old.z-buddy.z)>.8){Object.assign(player,old);break}
   // Follow the same walkable points around corners instead of cutting through a flowerbed.
   if(!trail.length)trail.push({x:old.x,z:old.z})
   const tail=trail.at(-1)
   if(Math.hypot(player.x-tail.x,player.z-tail.z)>.075)trail.push({x:player.x,z:player.z})
   if(trail.length>14){
    const next=trail[0],dist=Math.hypot(next.x-buddy.x,next.z-buddy.z)
    if(dist<.19){buddy=trail.shift()}
    else move(buddy,(next.x-buddy.x)*.17/dist,(next.z-buddy.z)*.17/dist)
   }
  }
 }
}
for(const b of document.querySelectorAll('[data-key]')){
 const k=b.dataset.key
 b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);press(k)}
 b.onlostpointercapture=()=>release(k)
 b.onclick=e=>{if(!e.detail){press(k);release(k)}}
 b.oncontextmenu=e=>e.preventDefault()
}
canvas.onpointerdown=e=>{if(!walking()||e.button!==0)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,player.yaw,player.tilt]}
canvas.onpointermove=e=>{
 if(!drag)return
 player.yaw=drag[2]+(e.clientX-drag[0])*2.6/canvas.clientWidth
 player.tilt=Math.max(-.59,Math.min(.44,drag[3]+(drag[1]-e.clientY)/canvas.clientHeight));dirty=true
}
canvas.onlostpointercapture=()=>drag=null
// Use the same collision checks as the keyboard, including at a doorway.
canvas.closest('.viewport').addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return
 if(choosing&&!mapping){e.preventDefault();return}
 if(!walking())return
 e.preventDefault()
 if(performance.now()<wheelUntil)return
 const scale=e.deltaMode===1?40:e.deltaMode===2?canvas.clientHeight:1
 const x=e.deltaX*scale,y=e.deltaY*scale
 const step=v=>Math.max(-.55,Math.min(.55,v*.004))
 if(Math.abs(x)>Math.abs(y))advance(0,step(x),1)
 else advance(step(y),0,1)
 dirty=true
},{passive:false})
canvas.ondblclick=()=>{player.tilt=0;dirty=true}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||body.classList.contains('album')||e.target.matches('input,select'))return
 const k=e.key.toLowerCase()
 if(choosing&&keys[k]){e.preventDefault();return}
 if(!e.repeat&&k==='m')return map(reading||!mapping)
 if(k==='escape'){if(reading||mapping)map(false);else vision.cancel();return}
 if(!walking())return
 if(k==='e'&&!e.repeat)return talk.hidden?interact():talk.click()
 if(keys[k]){e.preventDefault();if(!e.repeat)press(keys[k])}
})
window.addEventListener('keyup',e=>release(keys[e.key.toLowerCase()]))
window.addEventListener('blur',stop)
document.addEventListener('visibilitychange',stop)
new ResizeObserver(()=>dirty=true).observe(canvas)
let footRoute=null
$('trailEnabled').onchange=()=>{footRoute=null;dirty=true}
function footprints(){
 if(!$('trailEnabled').checked||choosing||passing||!pending)return []
 const goal=destination()
 if(!goal)return []
 const site=nearby(player,pending.id==='luna',pending.id)
 if(site?.id===goal&&goal!=='sign')return []
 // Place prints at fixed intervals from the destination so they stay on the stones.
 const {x,z}=player
 // Finding a route is slow, so keep it while the walker stays near it. Recomputing
 // every few steps made holding an arrow key stutter.
 let [off,at]=footRoute&&footRoute.goal===goal&&footRoute.path.length>1?alongRoute(footRoute.path,x,z):[Infinity,0]
 if(off>1.7&&!(footRoute&&footRoute.goal===goal&&footRoute.path.length<2&&Math.hypot(x-footRoute.x,z-footRoute.z)<1.25)){
  at=0
  const path=routeTo(player,goal,+$('crowd').value===2?[]:[...locals,{x:1.42,z:-2.61}])
  if(goal==="sign"&&path.length)path.push([signpost.x,signpost.z+.7])
  const marks=[]
  let gap=.16,side=1,done=0,total=0
  for(let i=1;i<path.length;i++)total+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
  for(let i=path.length-1;i>0;i--){
   const [a,b]=path[i],[u,v]=path[i-1],len=Math.hypot(a-u,b-v)
   if(!len)continue
   const dx=(a-u)/len,dz=(b-v)/len
   for(;gap<len;gap+=.49){
    const px=a-dx*gap+dz*side*.093,pz=b-dz*gap-dx*side*.093
    if(clear(px,pz))marks.push({x:px,z:pz,angle:Math.atan2(-dx,-dz),side,s:total-done-gap})
    side=-side
   }
   gap-=len;done+=len
  }
  footRoute={x,z,goal,marks,path}
 }
 // Prints already walked over are dropped.
 return footRoute.marks.filter(q=>q.s>at-.2&&Math.hypot(q.x-x,q.z-z)<6.6)
}
function alongRoute(path,x,z){
 let best=Infinity,at=0,run=0
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,v]=path[i],dx=u-a,dz=v-b,len=Math.hypot(dx,dz)||1e-6
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(len*len))),d=Math.hypot(a+dx*t-x,b+dz*t-z)
  if(d<best){best=d;at=run+len*t}
  run+=len
 }
 return [best,at]
}
function tick(now){
 const dt=Math.min(.17,(now-last)/1000);last=now
 if(!reading&&!opening&&!mapping&&!body.classList.contains('album')){
  if(held.size)integrate(performance.now())
  const people=Number($('crowd').value)
  const animate=!people&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.querySelector('dialog[open]')&&!choosing
  if(animate){clock+=dt;updateLocals(dt)}
  if(dirty||(animate&&now-painted>125)){
   const {x,z,yaw,tilt}=player
   const p=choosing?signView():[x,1.81,z,yaw,-.125+tilt]
   p.prints=footprints()
   p.lane=x< -12?'D':x>12?'E':'C';p.showFlowers=flowersReady;p.guestFlowers=bridge.isGuest();p.garden=true;p.free=true;p.locals=locals
   if(companion||pending?.id==='luna')p.companion=[buddy.x,buddy.z,companion&&held.size>0]
   draw(p,held.size>0||!!drag,clock,people,clock,vision.transform)
   ui();dirty=false;painted=now
  }
 }
 requestAnimationFrame(tick)
}
intro()
if(location.hash==='#picture-book'){picture(true);history.replaceState(null,'',location.pathname+location.search)}
loadArt().then(()=>{
 draw=renderer(canvas,true);$('loading').hidden=true;requestAnimationFrame(tick)
}).catch(err=>{$('loading').textContent='Could not load the artwork. Reload to try again.';console.error(err)})
function centreMap(){
 const pan=$('pan'),eye=document.querySelector('#townLayer [data-eye]')
 const m=eye.getScreenCTM(),r=pan.getBoundingClientRect()
 if(!m)return
 pan.scrollBy(m.e-r.left-r.width/2,m.f-r.top-r.height/2)
 $('scale').style.setProperty('--m',3*unit*Math.hypot(m.a,m.b)+'px')
 $('zoomMap').setAttribute('aria-label',pan.classList.contains('enlarged')?'Zoom out':'Zoom in')
}
window.addEventListener('resize',()=>{if(mapping)requestAnimationFrame(centreMap)})
