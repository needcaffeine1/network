import {loadArt} from './atelier.js'
import {renderer} from './render.js'
import {selectWay,pos,pose,active,clamp,length,stops} from './scene.js'
import {journey} from './vision.js'
import {makePlan,miniPlan,unit,updateTracks} from './plan.js'


const $=id=>document.getElementById(id),body=document.body,canvas=$('scene')
selectWay(1)
const gate=active.route[200][2],door=stops[2]-.68
const paths={
 street:[[0,'Square'],[gate,'Garden'],[door,'Florist']],
 garden:[[gate,'Gate'],[stops[1],'Flower beds'],[active.route[300][2],'Watering cans']],
 florist:[[door,'Door'],[length,'Counter']]
}
let room='street',s=0,yaw=0,tilt=0,outside=null,goal=null,drag=null,draw
let last=0,painted=0,dirty=true,clock=0,still=matchMedia('(prefers-reduced-motion: reduce)').matches
const held=new Set(),route=()=>paths[room],min=()=>route()[0][0],max=()=>route().at(-1)[0]
const inside=()=>room!=='street'
const near=()=>leg?Math.abs(s-leg.end)<1.45?leg.to:null:inside()?null:Math.abs(s-gate)<1.65?'garden':s>door-1.55?'florist':null
const station=()=>inside()&&s>max()-1.2
const circle=a=>Math.atan2(Math.sin(a),Math.cos(a))
function stop(){goal=null;held.clear();drag=null;dirty=true}
body.classList.remove('planning')
body.classList.add('stroll')
canvas.hidden=false
$('blueprint').hidden=$('mail').hidden=$('show').hidden=true
$('home').onclick=reset
$('layout').onclick=()=>location.href='?stories#map'
$('view').setAttribute('aria-pressed','true')
$('view').onclick=()=>{stop();yaw=tilt=0}
$('layout').setAttribute('aria-pressed','false')
$('planbox').innerHTML=makePlan()
$('mini').innerHTML=miniPlan()+'<span>Stories & map</span>'
$('mini').onclick=$('layout').onclick
updateTracks([0,door])
$('hint').remove()
$('loading').hidden=false
canvas.insertAdjacentHTML('afterend','<div id="threshold"><button id="exitRoom" hidden>← Back outside</button><button id="doorAction" hidden></button><span id="walkTip"></span></div>')
$('instructions').innerHTML='<small>THROUGH MANY EYES</small><h2>A walk through the village</h2><p>Hold ↑ or W to follow the lane. Use ↓ or S to walk back. Drag to look around, or turn with ← and →.</p><p>At the flower beds or the red awning, press E to enter. Walk further inside to explore. Press Esc to return to the same spot.</p><p>Use the stops below to walk to a destination. Step mode skips the motion.</p><a href="?stories">Play the original stories</a>'
$('how').onclick=()=>{stop();$('sheet').showModal()}
const vision=journey({stop,refresh:()=>{dirty=true},resume:stop,showNote:()=>{}})
vision.setView(1,0);vision.setup(true)
function reset(){
 if(leg||paused){bridge.visit(0);return home()}
 stop();room='street';outside=null;s=yaw=tilt=0;layout()
}
function layout(){
 body.dataset.room=room
 $('exitRoom').hidden=!inside()&&!paused
 $('exitRoom').textContent=paused?'Resume':'← Back outside'
 $('seek').min=min();$('seek').max=max()
 $('stage').replaceChildren()
 for(const [at,name] of route()){
  const b=document.createElement('button'),part=(at-min())/(max()-min())
  b.textContent=name;b.style.cssText='--pos:'+part*100+'%;--part:'+part
  b.onclick=()=>aim(at);$('stage').append(b)
 }
 updateTracks([min(),max()])
 dirty=true;ui()
}
const facing=()=>Math.cos(yaw)<0?-1:1
function ui(){
 const fraction=(s-min())/(max()-min()),place=near()
 $('seek').value=s
 $('track').style.setProperty('--ratio',fraction*100+'%')
 const title=leg?leg.label:inside()?(room==='garden'?'Rose garden':'Flower shop'):place==='garden'?'Garden gate':place==='florist'?'Red awning':s<3?'Square':s<gate?'Postbox lane':'Garden path'
 $('place').textContent=title
 $('distance').textContent=(s-min()).toFixed(1)+' m'
 $('seek').setAttribute('aria-valuetext',title+' '+$('distance').textContent)
 const label=paused?'':leg?.to==='East lane'&&place?'Continue to the cinema':leg?(place?'Enter · '+leg.to:''):place?'Enter the '+place:station()?(room==='garden'?'Check the chargers':'Pick up a bouquet'):''
 $('doorAction').hidden=!label
 $('doorAction').textContent=label
 $('walkTip').hidden=!!label
 $('walkTip').textContent=paused?'Return to the scene':leg?'Walk to '+leg.to:inside()?(room==='garden'?'Walk to the watering cans':'Walk up to the counter'):s<.1?'↑ Walk · Drag to look around':s<gate?'Past the postbox to the garden':'Follow the red awning'
 const next=leg&&Math.abs(s-leg.end)>.03?[leg.end,leg.to]:route().find(([at])=>at>s+.03)
 $('auto').querySelector('span').textContent=goal!==null?'Pause':next?'To '+next[1].toLowerCase():'Walk back'
 $('auto').querySelector('use').setAttribute('href',goal===null?'#play':'#pause')
 $('back').disabled=facing()>0?s<=min()+.001:s>=max()-.001
 $('forth').disabled=facing()>0?s>=max()-.001:s<=min()+.001
 ;[...$('stage').children].forEach((b,i)=>b.classList.toggle('active',i===route().findLastIndex(([at])=>s>=at-.04)))
 $('motion').setAttribute('aria-pressed',String(still))
}
function aim(at){
 stop()
 if(Math.abs(at-s)<.001)return
 yaw=at<s?Math.PI:0;tilt=0
 if(still)s=at
 else goal=at
 ui()
}
$('auto').onclick=()=>goal!==null?stop():aim(leg&&Math.abs(s-leg.end)>.03?leg.end:route().find(([at])=>at>s+.03)?.[0]??min())
$('seek').oninput=e=>{stop();s=Number(e.target.value);ui()}
$('start').onclick=reset
$('motion').onclick=()=>{stop();still=!still;ui()}
$('rotate').onclick=()=>{stop();yaw=Math.abs(circle(yaw))>Math.PI/2?0:Math.PI;tilt=0}
$('full').onclick=()=>{const expanded=body.classList.toggle('expanded');$('full').setAttribute('aria-label',expanded?'Exit expanded view':'Expand');dirty=true}
$('crowd').onchange=()=>dirty=true
function transition(){
 layout()
 if(!still)canvas.animate([{opacity:.42},{opacity:1}],{duration:390})
 canvas.focus({preventScroll:true})
}
function exit(){
 if(paused)return resume()
 if(!outside)return
 stop();({s,yaw,tilt}=outside);outside=null;room='street';transition()
}
$('exitRoom').onclick=exit
$('doorAction').onclick=()=>{
 stop();vision.cancel()
 if(paused)return resume()
 if(leg&&near())return arrive()
 if(station())return openRoom(room==='garden'?2:1)
 const destination=near()
 if(!destination)return
 outside={s,yaw,tilt};room=destination;yaw=tilt=0
 s=min()+.08
 transition()
 aim(room==='garden'?stops[1]:max())
}
function advance(d){
 goal=null;s=clamp(s+d*facing(),min(),max());dirty=true
}
for(const [id,key] of [['back','s'],['forth','w']]){
 const b=$(id)
 b.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault();b.setPointerCapture(e.pointerId);stop()
  advance((key==='s'?-1:1)*(still?.55:.09))
  if(!still)held.add(key)
 }
 b.onlostpointercapture=()=>held.delete(key)
 b.onclick=e=>{if(!e.detail)advance(key==='s'?-.55:.55)}
}
canvas.onpointerdown=e=>{
 stop();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,tilt]
}
canvas.onpointermove=e=>{
 if(!drag)return
 yaw=drag[2]+(e.clientX-drag[0])*2.6/canvas.clientWidth
 tilt=clamp(drag[3]+(drag[1]-e.clientY)/canvas.clientHeight,-.59,.44);dirty=true
}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{if(!e.ctrlKey){e.preventDefault();advance(clamp(e.deltaY*.004,-.55,.55))}}
window.addEventListener('keydown',e=>{
 if(body.classList.contains('album')||$('routes').open||e.ctrlKey||e.metaKey||e.altKey||$('sheet').open||(!paused&&!$('friday').hidden))return
 const k=e.key.toLowerCase()
 if(k==='escape'){if(!$('visionOptions').hidden)vision.cancel();else if(inside())exit();else if(body.classList.contains('expanded'))$('full').click();return}
 if(k==='e'&&paused&&!e.repeat)return resume()
 if(k==='e'&&!e.repeat&&!$('doorAction').hidden){$('doorAction').click();return}
 if(e.target.matches('input,select')&&k.startsWith('arrow'))return
 if(!['w','s','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return
 e.preventDefault();if(e.repeat)return
 const key=({arrowup:'w',arrowdown:'s'})[k]||k
 goal=null;dirty=true
 if(key==='w'||key==='s')advance((key==='w'?1:-1)*(still?.55:.055))
 else yaw+=(key==='arrowleft'?-1:1)*(still?.24:.04)
 if(!still)held.add(key)
})
window.addEventListener('keyup',e=>held.delete(({arrowup:'w',arrowdown:'s'})[e.key.toLowerCase()]||e.key.toLowerCase()))
window.addEventListener('blur',stop)
new ResizeObserver(()=>dirty=true).observe(canvas)
function tick(now){
 const dt=Math.min(.25,(now-last)/1000);last=now
 if(body.classList.contains('album')){requestAnimationFrame(tick);return}
 if(held.size){
  const d=Number(held.has('w'))-Number(held.has('s'))
  yaw+=(Number(held.has('arrowright'))-Number(held.has('arrowleft')))*dt*1.3
  advance(d*dt*1.85)
 }
 if(goal!==null){
  const delta=goal-s
  if(Math.abs(delta)<=dt*2){s=goal;goal=null}
  else s+=Math.sign(delta)*dt*2
  dirty=true
 }
 const people=Number($('crowd').value)
 if(!still&&people===0)clock+=dt
 if(dirty||(!still&&!people&&now-painted>120)){
  const p=pose(s,yaw,tilt)
  p.lane=active.evening?'Cinema':active.id
  if(leg?.to==='Gate'){
   const [x,z]=pos(Math.min(length,s+2.9)),[a,b]=pos(Math.min(length,s+3))
   const d=Math.hypot(a-x,b-z)||1
   p.companion=[x+(b-z)*1.09/d,z-(a-x)*1.09/d,goal!==null||held.has('w')||held.has('s')]
  }
  if(room==='garden'||(active.id==='B'&&s>gate-2&&s<gate+6)){
   if(room==='garden'){p[1]=1.55
   p[3]+=clamp((s-stops[1])/2.5)*.56
   p[4]-=.08}
   p.garden=true
  }
  draw(p,!!held.size||goal!==null,clock,people,clock,vision.transform)
  $('smallLayer').querySelector('[data-eye]').setAttribute('transform','translate('+p[0]*unit+' '+p[2]*unit+') rotate('+p[3]*180/Math.PI+')')
  if(dirty)ui()
  dirty=false;painted=now
 }
 requestAnimationFrame(tick)
}
body.insertAdjacentHTML('beforeend','<div id="rooms"><div class="bookbar">  <a class="brand" href="index.html"><svg><use href="#sprig"/></svg>Through Many Eyes</a>  <div class="booktools">  <button id="leaveRoom">← Walk</button>  <label class="vision"><svg><use href="#eyes"/></svg><select id="lens" aria-label="Colour view"><option value="-1">Original</option><option value="0">Protan</option><option value="1">Deutan</option><option value="2">Tritan</option></select></label>  <button id="returnPage" hidden>End story</button>  <a id="walkLink" href="index.html">New walk</a>  </div> </div> <div id="spread">  <div id="framePage">   <div id="scenePage"></div>   <button id="enlarge" aria-label="Expand illustration" aria-pressed="false"><svg><use href="#zoom"/></svg></button>  </div>  <div id="margin"></div> </div> <nav id="tabs" aria-label="Village places"></nav> <div id="stagePage" hidden></div> </div>')
$('stagePage').append($('friday'))
document.querySelector('.booktools').prepend($('kept'))
let leg=null,paused=false
const original=paths.street
const destinations=['Square','Florist','Garden','Café','Bookshop','Cinema','Étoile’s house']
const bridge=window.walkBridge={walk,exit:leave,home,go:i=>walk(destinations[current],destinations[i],()=>openRoom(i))}
let current=0
function showRoom(on){
 stop();vision.cancel()
 body.classList.toggle('album',on)
 body.classList.toggle('stroll',!on)
 if(on){
  bridge.trip.setView(...vision.view)
  window.scrollTo(0,0)
 }else{
  vision.setView(...bridge.trip.view)
  canvas.focus({preventScroll:true})
 }
}
function home(){
 paused=false;leg=null;selectWay(1);paths.street=original
 body.classList.remove('fullArt','inStory','canTune','suspended')
 showRoom(false);reset()
}
function openRoom(i){
 current=i;showRoom(true);bridge.visit(i)
}
function leave(){
 if(bridge.locked())return
 body.classList.remove('fullArt')
 paused=bridge.playing();showRoom(false)
 body.classList.toggle('suspended',body.classList.contains('inStory'))
 body.classList.remove('inStory')
 layout()
}
function resume(){
 paused=false;body.classList.toggle('inStory',body.classList.contains('suspended'))
 body.classList.remove('suspended');showRoom(true)
}
function walk(from,to,done,story=-1){
 paused=false
 showRoom(false)
 room='street';outside=null
 const cinema=['Cinema','Gate','Bags','Box office'].includes(to)
 if(cinema&&['Shopfront','Café'].includes(from)){
  return walk('Café','East lane',()=>walk('Crossing',to,done,story),story)
 }
 const evening=cinema&&['Florist','Crossing'].includes(from)
 const index=evening?5:cinema||to==='Square'?2:['Café','East lane'].includes(to)?3:['Bookshop','Clock tower','Étoile’s house'].includes(to)?4:to==='Florist'&&story===0?0:1
 selectWay(index)
 const end=to==='East lane'?active.join:evening?length:to==='Square'?0:to==='Florist'?doorAt():to==='Garden'?gate:['Clock tower','Étoile’s house'].includes(to)?active.route[550][2]:stops[1]
 const start=from==='Café'?stops[1]:from==='Box office'?stops[1]:from==='Garden'&&index===1?gate:from==='Bookshop'&&index===4?stops[1]:from==='Crossing'?eveningStart():0
 const label=(story<0?'':('ABCDE'[story]+' · '))+to
 leg={end,done,to,label}
 paths.street=[[start,from],[end,to]].sort((a,b)=>a[0]-b[0])
 s=start;yaw=start>end?Math.PI:0;tilt=0
 layout();canvas.focus()
 if(still)aim(end)
}
function eveningStart(){return active.route[150][2]}
function doorAt(){return stops[2]-.68}
function arrive(){
 const next=leg.done
 if(leg.to!=='East lane')showRoom(true);next()
}
const titles=['The invitation','One last photo','Two seats together','Something sweet','A little bookmark']
const pick=document.createElement('dialog')
pick.id='routes'
pick.innerHTML='<form method="dialog"><button class="x" aria-label="Close">×</button></form><h2>Friday in the square</h2><p>Start a story from the fountain or follow a path on your own.</p><div class="walkStories"></div><h3>Village walks</h3><div class="walks"></div>'
body.append(pick)
function choice(container,label,select){
 const b=document.createElement('button');b.textContent=label
 b.onclick=()=>{
  pick.close();bridge.visit(0);home();select()
 }
 pick.querySelector(container).append(b)
}
titles.forEach((title,i)=>choice('.walkStories','ABCDE'[i]+'　'+title,()=>{openRoom(0);bridge.start(i)}))
destinations.forEach((name,i)=>choice('.walks',name,()=>{
 if(!i)return openRoom(0)
 if(i<3)return aim(i===1?door:gate)
 walk('Square',name,()=>openRoom(i))
}))
function menu(){stop();pick.showModal()}
$('mini').onclick=$('layout').onclick=menu
$('mini').setAttribute('aria-label','Stories and walks')
$('mini').querySelector('span').textContent='Stories & walks'
const link=document.querySelector('.placesLink')
link.textContent='Stories A–E';link.href='#'
link.onclick=e=>{e.preventDefault();menu()}
$('instructions').querySelector('a').replaceWith('Choose Stories A–E to start a story or walk to another part of the village. Starting a new route ends the current story.')
$('exitRoom').onclick=exit
await import('./places.js')

layout()
loadArt().then(()=>{
 draw=renderer(canvas,true);$('loading').hidden=true;requestAnimationFrame(tick)
}).catch(err=>{$('loading').textContent='Could not load the artwork. Reload to try again.';console.error(err)})
