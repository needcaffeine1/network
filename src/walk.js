import {episodes} from './stories.js'
import {firstName} from './posy-text.js'
import {screening} from './friday.js'
import {journey} from './vision.js'
import {step} from './move.js'
import {loadArt} from './atelier.js'
import {pos,pose,route,clamp,length,stops,names,paths,active,selectWay,signTargets} from './scene.js'
import {renderer,camera} from './render.js'
import {makePlan,miniPlan,updateTracks,unit} from './plan.js'
const $=id=>document.getElementById(id),canvas=$('scene')
let draw,rendered,returning=false,steps=[],dist=0,last=0,move=0,walk=0,target=null,dir=1,yaw=0,pitch=0,face=null,down=null,plan=true,dirty=true,frameID=0,moving=false,previous='',indicator='',hold=0,clock=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),held=new Set()
let still=reduced.matches,scrollDebt=0
try{const pref=localStorage.getItem('stillWalk');if(pref!==null)still=pref==='yes'}catch{}
function motionLabel(){
 $('motion').setAttribute('aria-pressed',String(still))
 document.body.classList.toggle('stepOnly',still)
 $('motion').textContent='Step mode'
 $('motion').title=still?'Switch to continuous walking':'Jump between scenes'
 indicator=''
}
motionLabel()
$('motion').onclick=()=>{
 stop();face=null;still=!still;motionLabel()
 try{localStorage.setItem('stillWalk',still?'yes':'no')}catch{}
 request()
}
let people=reduced.matches?1:0,animTime=0,castTime=0,clockLast=0,lastPaint=-200
$('crowd').value=people
$('crowd').onchange=e=>{people=Number(e.target.value);request()}
const request=()=>{dirty=true;if(!frameID)frameID=requestAnimationFrame(tick)}
const hide=()=>{$('hint').style.opacity=0}
const turnAngle=t=>Math.atan2(Math.sin(t),Math.cos(t))
const icons=[
 '<ellipse cx="28" cy="42" rx="24" ry="8" fill="#efd7b3"/><ellipse cx="28" cy="38" rx="24" ry="8" fill="#a8d3d0"/><path fill="#fbf0d7" d="M22 23H33L37 38H18Z"/><path fill="#deb05d" d="M10 14Q22 19 27 12Q28 1 36 4Q40 4 41 9L48 11H38Q32 8 34 16C38 29 17 30 10 14Z"/><path d="M17 18Q22 23 28 17M35 8h1M23 26V29M31 26V29M48 12Q54 21 48 35M12 37h3M40 40h4"/>',
 '<path d="M4 47H52M14 45V25M42 45V23M29 40V14M28 35Q21 26 20 34L28 39M43 41Q52 28 52 38Z" fill="#9db590"/><g fill="#e8b850"><path d="M25 8C18 -1 37 -1 33 8C43 5 42 19 34 15C37 24 23 24 25 15C14 18 16 5 25 8Z"/><circle cx="29" cy="12" r="3" fill="#fffbde"/></g><g fill="#db876a"><circle cx="13" cy="24" r="7"/><circle cx="44" cy="22" r="6"/></g><path d="M10 23L14 27 16 22M42 19L44 23 46 20M6 39Q0 30 7 33L15 42Q26 35 29 45L37 40Q38 45 50 41L47 50H8Z" fill="#acc499"/>',
 '<path d="M8 34V7H48V34M4 34H52" fill="#f4e5c6"/><path fill="#d69244" d="M25 16L28 10 31 16 38 17 33 22 34 29 28 25 22 29 23 22 18 17Z"/><path fill="#cc8166" d="M3 47V39Q10 35 17 39V47ZM21 47V39Q28 35 35 39V47ZM39 47V39Q46 35 53 39V47Z"/><path d="M5 47V52M15 47V52M23 47V52M33 47V52M41 47V52M51 47V52"/>',
 '<ellipse cx="27" cy="45" rx="24" ry="5" fill="#9eb29b"/><path d="M41 24C58 17 55 39 40 36" fill="none" stroke-width="3"/><path d="M7 21H44Q45 49 23 45Q6 43 7 21" fill="#f5e4c3"/><ellipse cx="25.5" cy="21" rx="18.5" ry="5" fill="#8c553b"/><path d="M15 14Q10 11 15 7M25 12Q31 7 25 2M36 14Q31 11 36 7"/><path d="M26 31Q33 23 35 30Q36 33 26 39Q13 32 18 29Q21 26 26 31Z" fill="#c86249"/>',
 '<path d="M4 34L41 28 52 39 17 47 4 42Z" fill="#759b8a"/><path d="M17 40L52 33 52 39 17 46Z" fill="#fff1d9"/><path d="M4 34L38 27 52 33 17 40Z" fill="#759b8a"/><path d="M8 21L41 16 49 30 15 36 8 29Z" fill="#bc604a"/><path d="M15 30L49 24 49 30 15 36Z" fill="#fff1d9"/><path d="M8 21L41 16 49 24 15 30Z" fill="#bc604a"/><path d="M9 15L34 6 48 15 47 22 20 30 9 22Z" fill="#dbc27a"/><path d="M9 15L35 6 48 15 20 23Z" fill="#d9a749"/><path d="M21 23L48 15 47 21 20 29Z" fill="#fff1d9"/>'
]
$('ways').innerHTML=paths.map((p,i)=>`<button class="way" aria-pressed="false"><svg viewBox="0 0 56 56" aria-hidden="true">${icons[i]}</svg><b><i>${p.id}</i>${p.title}</b><strong>${p.length.toFixed(1)} m</strong><span>${p.hint}</span></button>`).join('')
const board=$('planbox')
board.innerHTML=makePlan()
$('mini').innerHTML=miniPlan()+'<span>Change route</span>'
const eyes=[...document.querySelectorAll('[data-eye]')]
let dx=0,dz=0
// Each errand owns a piece of the original path. The same endpoint handles
// dragging, free movement, automatic walking and reduced-motion steps.
let episode=0,leg=null,cinemaPreview=false
function leaveEpisode(){
 episode=0;leg=null;cinemaPreview=false;document.body.classList.remove('errand')
}
function beginEpisode(i){
 episode=i;document.body.classList.add('errand')
 leg=null;stop();trip.cancel();openMail(false)
 dist=0;dx=dz=pitch=yaw=0;face=null;dir=1
 episodes({film,trip,travel,home:()=>startStory(0),map:()=>setMode(true),begin:startStory})[i]()
}
function travel(from,to,arrive){
 film.close();stop();trip.cancel();openMail(false)
 if(from==='Florist'||from==='Shopfront'){
  // The café lane meets the cinema path outside the florist.
  const corner=from==='Shopfront'&&!still?view():null
  reposition(5,from==='Florist'?0:5.64)
  if(corner){
   // Keep the last framing until the walking camera turns into the aisle.
   const [x,,z,h,a]=pose(dist)
   dx=corner[0]-x;dz=corner[2]-z
   yaw=turnAngle(corner[3]-h);pitch=corner[4]-a
  }
 }
 const end=to==='Square'?0:to==='Clock tower'?paths[4].route[550][2]:
   to==='Shopfront'?active.join:to==='Florist'||active.evening?length:stops[1]
 const start=dist
 leg={start,end,from,to,arrive}
 dir=end<start?-1:1
 const labels=[from,to]
 $('stage').replaceChildren()
 steps=labels.map((name,k)=>{
  const b=document.createElement('button')
  b.style.setProperty('--part',k);b.style.setProperty('--pos',k*100+'%')
  b.textContent=name;b.onclick=()=>aim(k?end:start)
  $('stage').append(b);return b
 })
 $('seek').min=0;$('seek').max=Math.abs(end-start)
 updateTracks([Math.min(start,end),Math.max(start,end)])
 aim(end)
 if(leg)sync()
}
function arriveAtStop(){
 const {end,arrive}=leg
 leg=null;stop();dist=end;dx=dz=0;face=null;openMail(false)
 arrive()
}
function view(){
 const p=pose(dist,yaw,pitch)
 p[0]+=dx;p[2]+=dz
 return p
}
function advance(m){
 const [x,,z,h]=view(),prev=dist
 const [X,Z,S]=step(x,z,dist,h,m)
 const [a,b]=pos(S)
 dx=X-a;dz=Z-b;dist=S
 yaw=turnAngle(h-pose(S)[3])
 if(S>=length-.1)dir=-1
 else if(S<=.03)dir=1
 else if(Math.abs(S-prev)>.00001)dir=S>prev?1:-1
 checkpoint(prev,false)
 dirty=true
}
function checkpoint(prev,auto){
 if(episode){
  if(leg){
   const {start,end}=leg
   dist=clamp(dist,Math.min(start,end),Math.max(start,end))
   if(Math.abs(dist-end)<.065)arriveAtStop()
  }
  return
 }
 if(film.visiting||active.evening||plan||!ready||!ink||returning)return
 if(active.id!=='A'||!received)return
 const mark=trip.intercept(prev,dist)
 if(mark!==null){
  if(auto){dist=mark;dx=dz=0;face=0}
  else face=null
  stop();hide();openMail(false);dir=1
 }
}
function choose(i,home=false){
 dx=dz=0;trip.cancel()

 stop()
 const common=dist<=active.fork?dist:dist>=active.join?dist-length:dist<(active.fork+active.join)/2?active.fork:active.join-length
 const wasEnd=dist===length,same=active===paths[i]
 if(!same&&!active.evening&&i!==5){
  film.reset();leaveEpisode();received=found=false;page=0;wasThere=false;ink=true;signature=''
 }
 selectWay(i)
 if(home)dist=returning?length:0
 else if(!same)dist=wasEnd?length:common<0?length+common:common
 dist=clamp(dist,0,length)
 dir=returning?-1:1
 face=null;pitch=0;yaw=returning?reverseYaw(dist):0
 document.querySelectorAll('.way span').forEach((el,j)=>el.textContent=returning?['Pass the fountain on your right','Pass the flowers and the postbox','Pass the screen and the seats','Past the café awning','From the stalls to the big tree'][j]:paths[j].hint)
 $('heading').innerHTML=returning?'Florist <em>→</em> Square':'Village map'
 document.querySelector('.maptitle p').textContent=returning?'Walk from the florist to the square.':'Preview the village paths or start a story.'
 document.querySelectorAll('.way').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 updateTracks()
 $('seek').min=0;$('seek').max=length
 $('stage').replaceChildren()
 steps=names.map((name,k)=>{
  const b=document.createElement('button');b.style.setProperty('--part',stops[k]/length);b.style.setProperty('--pos',100*stops[k]/length+'%');b.textContent=name;b.onclick=()=>aim(stops[k]);$('stage').appendChild(b);return b
 })
 sync();request()
}
document.querySelectorAll('.way').forEach((b,i)=>b.onclick=()=>choose(i))
function swap(){
 returning=!returning;choose(paths.indexOf(active),true)
}
$('swap').onclick=swap
function returnMap(){
 returning=true;choose(paths.indexOf(active),true);setMode(true)
}
$('chooseReturn').onclick=()=>{openMail(false);returnMap()}
$('returnways').onclick=returnMap
function playPlan(){
 if(target!==null){stop();return}
 const end=returning?0:length
 if(Math.abs(dist-end)<.02)dist=returning?length:0
 aim(end)
}
$('preview').onclick=playPlan
$('progress').oninput=e=>{
 const f=Number(e.target.value)/1000
 setDist(length*(returning?1-f:f));yaw=returning?reverseYaw(dist):0;face=null
}
function sync(){
 const text=trip.paused?'Goose Fountain':active.evening?(dist<3?'Shop':dist<7?'Shopfront':dist<14?'Goose Fountain':'Open-air cinema'):dist<active.fork+.15?'Square':dist>=stops[2]?'Shop':dist>=active.join?'Under the awning':dist>active.join-2?'Shopfront':active.id==='C'&&dist>stops[1]+7?'Backstage':active.id==='D'&&dist<13?'West lane':active.id==='E'&&dist<13?'East lane':active.id==='E'&&dist>stops[1]+11?'Clock tower':active.id==='B'&&dist<6?'Postbox':active.stop
 if(text!==previous){$('place').textContent=text;previous=text}
 const [x,,z,t]=view()
 const m='translate('+x*unit+' '+z*unit+') rotate('+(t*180/Math.PI)+')'
 eyes.forEach(e=>e.setAttribute('transform',m))
 $('distance').textContent=dist.toFixed(1)+' m'
 $('track').style.setProperty('--ratio',100*dist/length+'%')
 $('seek').value=dist;$('seek').setAttribute('aria-valuetext',text+' '+dist.toFixed(1)+' metres')
 steps.forEach((q,i)=>q.classList.toggle('active',dist>=stops[i]-.02))
 $('back').disabled=$('forth').disabled=false
 let label=still&&!plan?(dir<0?'To the square':dist<.01?'First clue':'Next scene') :target!==null?'Pause':dir<0?'To the square':dist<.01?'Walk to the shop':'Keep walking'

 if(active.evening&&dir>0&&target===null)label=still?'To the seats':'To the cinema'
 if(leg){
  const {start,end,to}=leg
  const progress=clamp((dist-start)/(end-start))
  $('track').style.setProperty('--ratio',100*progress+'%')
  $('seek').value=progress*Math.abs(end-start)
  $('seek').setAttribute('aria-valuetext',Math.round(progress*100)+'% to '+to)
  $('distance').textContent=Math.abs(end-dist).toFixed(1)+' m to '+to
  $('place').textContent=to;previous=''
  steps[0].classList.add('active');steps[1].classList.toggle('active',progress>.999)
  if(target===null)label='To '+to
 }
 if(indicator!==label){
  $('auto').querySelector('span').textContent=label
  for(const id of ['auto','preview'])$(id).querySelector('use').setAttribute('href',target!==null?'#pause':'#play')
  $('preview').querySelector('span').textContent=target!==null?'Pause':'Preview walk'
  indicator=label
 }
 const metres=returning?length-dist:dist
 $('metres').textContent=metres.toFixed(1)+' m'
 $('progress').value=1000*metres/length
 $('progress').setAttribute('aria-valuetext',text+' '+metres.toFixed(1)+' metres')
 $('here').querySelector('span').textContent=metres<.02||metres>length-.02?'Walk this route':'Walk from here'
 const painted=!plan&&ink&&ready
 const onA=painted&&active.id==='A'&&!returning
 trip.setup(painted)
 if(painted&&!cinemaPreview&&!returning&&!episode&&active.id!=='A'&&!film.busy)beginEpisode(paths.indexOf(active))
 if(episode){
  $('returnways').hidden=true
  $('rotate').querySelector('span').textContent=Math.abs(turnAngle(yaw))>1.1?'Face forward':'Turn around'
  $('loading').hidden=true;$('auto').disabled=false
  return
 }
 if(plan&&!returning&&active.id!=='A'&&ink)$('here').querySelector('span').textContent='Start story '+active.id
 const arrived=!plan&&dist>=length-.065
 if(arrived&&!wasThere&&!returning&&(ready||failed)){
  if(onA&&!film.busy){stop();trip.cancel();openMail(false);if(active.evening)film.seats();else film.shop()}
  else if(!onA&&!film.busy){found=true;page=1;stop();openMail(true)}
 }
 if(onA&&!active.evening&&!received&&!arrived&&!film.busy){stop();film.delivery()}
 wasThere=arrived&&(ready||failed)
 updateMail()
 $('returnways').hidden=active.evening||!arrived||target!==null||Math.abs(turnAngle(yaw))<1.1
 $('rotate').querySelector('span').textContent=Math.abs(turnAngle(yaw))>1.1?'Face forward':'Turn around'
}
function reverseYaw(s){
 if(active.evening)return Math.PI
 const f=clamp((s-stops[2])/(length-stops[2]))
 return Math.PI-.56*f*f*(3-2*f)
}
function tick(t){
 frameID=0;const dt=Math.min(plan?.12:moving?(leg&&target!==null?.18:.085):.025,Math.max(0,(t-last)/1000));last=t
 const keyDir=+((held.has('w')||held.has('arrowup')))-+((held.has('s')||held.has('arrowdown')))
 let manual=move||keyDir,turnKey=+held.has('arrowright')-+held.has('arrowleft')
 if(turnKey){target=null;walk=scrollDebt=0;yaw+=turnKey*dt*1.03;face=null;dirty=true}
 let speed=0
 if(manual){target=null;face=null;walk=0;advance(manual*1.25*dt)}
 else if(target!==null){
  const mark=(!active.evening&&!plan&&active.id==='A'&&ink&&ready&&target>dist)?trip.upcoming.find(x=>x>dist&&x<target):null
  const goal=mark??target,remaining=Math.abs(goal-dist)
  const turning=face!==null&&Math.abs(turnAngle(face-yaw))>.10
  speed=turning?0:Math.sign(target-dist)*Math.min(plan?1.66:1.68,Math.sqrt(3.2*remaining))
 }
 if(scrollDebt){
  let prev=dist,amt=clamp(scrollDebt*(1-Math.exp(-dt*9)),-dt*2.1,dt*2.1)
  scrollDebt-=amt
  if(Math.abs(scrollDebt)<.004)scrollDebt=0
  const reversed=Math.abs(turnAngle(yaw-reverseYaw(dist)))<.04
  dist=clamp(dist+amt,0,length)
  if(dist<.01)dist=0
  if(dist>length-.01)dist=length
  if(reversed)yaw=reverseYaw(dist)
  dir=dist===length?-1:dist===0?1:reversed?-1:1
  checkpoint(prev,true);dirty=true
  if(trip.paused)wheelLock=performance.now()+680
 }
 if(walk!==0||speed!==0){
  if(plan)speed*=2.3
  walk+=(speed-walk)*(1-Math.exp(-dt*6.5))
  if(!speed&&Math.abs(walk)<.035)walk=0
  let prev=dist;dist=clamp(dist+walk*dt,0,length)
  const offset=Math.hypot(dx,dz)
  const fade=offset?Math.max(0,1-dt*Math.min(2.6,1.02/offset)):0
  dx*=fade;dz*=fade
  if(Math.abs(dx)+Math.abs(dz)<.001)dx=dz=0
  // A stop may switch paths. Never compare the new target with the
  // previous road's distance (café lane to cinema aisle).
  const walkingLeg=leg
  checkpoint(prev,true)
  if(walkingLeg!==leg){request();return}
  if(target!==null&&dir<0&&face!==null&&face!==0)face=reverseYaw(dist)
  if(face===null&&!turnKey&&!down&&Math.abs(turnAngle(yaw-reverseYaw(prev)))<.01)yaw=reverseYaw(dist)
  if(target!==null&&((target-prev)*(target-dist)<=0||Math.abs(target-dist)<.006)){dist=target;target=null;walk=0;if(dist===0)face=null}
  if(dist<=0&&walk<0||dist>=length&&walk>0)walk=0
  if(dist>=length)dir=-1;else if(dist<=0||manual>0)dir=1;else if(manual<0)dir=-1
  dirty=true
 }
 if(face!==null){
  let delta=turnAngle(face-yaw),rate=still?1:1-Math.exp(-dt*4.6)
  yaw+=still?delta:clamp(delta*rate,-1.24*dt,1.24*dt)
  pitch*=1-rate;dirty=true
  if(Math.abs(delta)<.004&&Math.abs(pitch)<.003||still){yaw=face;face=null;pitch=0}
 }
 const running=!!(scrollDebt||manual||walk||turnKey||face!==null||target!==null||down||t<hold)
 const live=ready&&!film.busy&&!plan&&!document.hidden&&!still&&(people===0||(!reduced.matches&&active.id==='C'))
 if(live){
  const elapsed=Math.min(.12,(t-clockLast)/1000)
  if(!reduced.matches)animTime+=elapsed
  if(people===0)castTime+=elapsed
  if(t-lastPaint>(trip.paused?240:95))dirty=true
 }
 clockLast=t
 if(dirty||running!==moving){
  if(!plan&&!film.busy&&(ready||failed)){
   const using=ink&&ready
   const set=using?'painted':active.id+'-model'
   if(rendered!==set){draw?.dispose?.();draw=renderer(canvas,using);rendered=set}
   trip.setup(using)
   draw(view(),running,animTime,people,castTime,trip.transform);lastPaint=t
  }
  sync();moving=running;dirty=false
 }
 if(!frameID&&(running||live))frameID=requestAnimationFrame(tick)
}
function stop(){scrollDebt=0;target=null;move=walk=0;held.clear();request()}
function aim(s){
 if(film.busy)return
 if(trip.paused)trip.cancel()
 hide();stop();if(Math.abs(s-dist)<.001)return
 dir=s>dist?1:-1
 if(still&&!plan&&ready){
  const prev=dist,reverse=dir<0
  dx=dz=pitch=0;dist=s;face=null;yaw=reverse?reverseYaw(dist):0
  checkpoint(prev,true)
  if(dist===length)dir=-1
  if(dist===0){dir=1;yaw=0}
 }else{
  target=s;face=dir<0?reverseYaw(dist):0
 }
 request()
}
function autoplay(){
 if(film.visiting){film.nextMemory();return}
 if(target!==null){stop();return}
 if(leg){aim(leg.end);return}
 if(!active.evening&&dir>0&&dist<.001&&(page===1||returning)){restart();if(active.id!=='A'&&active.id!=='B')aim(length);return}
 aim(dir===1?length:0)
}
function setDist(s){
 dx=dz=0;trip.cancel()
 const reverse=Math.abs(turnAngle(yaw-reverseYaw(dist)))<.04
 stop();dist=clamp(s,0,length);if(dist>length-.095)dist=length
 if(reverse)yaw=reverseYaw(dist)
 dir=dist===length?-1:dist===0?1:reverse?-1:1;hide();hold=performance.now()+95;request()
}
function setMode(usePlan){
 if(usePlan)cinemaPreview=false
 if(usePlan&&episode){
  const i=episode;leaveEpisode();plan=true;returning=false
  film.reset();found=received=wasThere=false;page=0;signature='';choose(i,true)
 }
 if(usePlan&&(film.busy||film.guest)){
  film.reset();found=received=false;page=0;signature='';wasThere=false;returning=false
  if(['A','B'].includes(active.id)){dist=0;dx=dz=yaw=pitch=0;face=null;dir=1}
 }
 if(usePlan&&active.evening){plan=true;returning=false;choose(0,true)}
 if(!usePlan&&plan){wasThere=false;if(returning){received=found=false;page=0}}
 if(usePlan){trip.cancel();openMail(false)}
 stop()
 plan=usePlan
 document.body.classList.toggle('planning',plan);if(plan){document.body.classList.remove('expanded');$('full').setAttribute('aria-label','Expand')}
 $('layout').setAttribute('aria-pressed',String(plan));$('view').setAttribute('aria-pressed',String(!plan))
 $('blueprint').hidden=!plan;canvas.hidden=plan
 if(plan&&dist>0&&dist<length&&returning!==(dir<0)){
  returning=dir<0;choose(paths.indexOf(active))
 }
 if(plan&&dist>=length-.01&&!returning){returning=true;choose(paths.indexOf(active))}
 if(plan&&dist===0&&returning){returning=false;choose(paths.indexOf(active))}
 request()
}
$('layout').onclick=$('mini').onclick=()=>setMode(true)
$('view').onclick=()=>setMode(false)
$('here').onclick=()=>{
 const dest=returning?0:length
 if(Math.abs(dist-dest)<.02)dist=returning?length:0
 setMode(false);yaw=returning?reverseYaw(dist):0;pitch=0
 if(!returning&&ink&&(!received||active.id!=='A'))return
 aim(dest)
}
function restart(){
 if(episode){startStory(episode);return}
 const i=active.evening?0:paths.indexOf(active)
 leaveEpisode();film.reset();found=received=false;wasThere=false;returning=false;ink=true;choose(i,true)
 face=null;pitch=yaw=0;page=0;signature='';openMail(false);trip.reset();setDist(0)
}
$('start').onclick=restart
$('seek').oninput=e=>{
 const n=Number(e.target.value),prev=dist
 if(!leg){setDist(n);return}
 setDist(leg.start+Math.sign(leg.end-leg.start)*n);checkpoint(prev,true)
}
$('auto').onclick=autoplay
function turnAround(){
 stop();hide();face=Math.abs(turnAngle(yaw))>1.1?0:reverseYaw(dist)
 request()
}
$('rotate').onclick=turnAround
$('full').onclick=()=>{let big=document.body.classList.toggle('expanded');$('full').setAttribute('aria-label',big?'Exit expanded view':'Expand');request()}
let ready=false,ink=true,failed=false,found=false,page=0,wasThere=false,signature=''
let received=false
function reloadArt(){
 $('show').disabled=true
 failed=false;request()
 loadArt().then(()=>{ready=true;$('show').disabled=false;if(location.hash==='#azahar')atShop();request()}).catch(()=>{failed=true;request()})
}
function updateMail(){
 const key=[active.id,active.evening,returning,plan,page,found,received,film.guest,ready,ink,failed,wasThere,trip.clue].join('-')
 if(signature===key)return
 signature=key
 $('loading').hidden=ready||failed||plan
 $('inkMode').hidden=active.evening||plan||active.id==='B'&&!failed
 $('inkMode').disabled=!ready&&!failed
 $('auto').disabled=!ready&&!failed
 $('inkMode').textContent=failed?'Retry artwork':!ready?'Loading artwork':ink?'Model':'Illustration'
 const guiding=active.id==='A'&&ink&&!failed&&!returning
 $('notesExtra').hidden=!guiding||plan
 $('foldNote').hidden=!!page
 $('foldNote').open=false
 $('extraNote').textContent=trip.hint()
 $('kept').hidden=!found||!guiding||plan
 $('read').hidden=plan||guiding&&!received||active.id==='B'&&!returning&&!failed
 const clue=guiding?trip.clue:active.id==='A'?'Go left of Goose Fountain. Look for the red awning.':active.note||(active.id==='D'?'Pass the café and look for the red awning.':'Walk past the book stalls toward the clock tower.')
 $('invite').hidden=!found
 $('first').setAttribute('aria-pressed',String(page===0))
 $('invite').setAttribute('aria-pressed',String(page===1))
 $('mailTitle').textContent=film.guest?'Étoile’s letter':page?'Friday’s invitation':'Luna’s letter'
 $('subject').textContent=film.guest?'Dear Étoile,':page?'Meet me at dusk.':guiding?'Dear '+firstName+',':'Are you at the square?'
 $('previewText').textContent=page?film.bagNote:clue
 $('message').textContent=page?film.note:clue+'\n'+(guiding?trip.details:'I’ll meet you inside the flower shop.')
 if(!guiding){
  $('first').textContent='Route'
  $('invite').textContent='At the shop'
  $('mailTitle').textContent=page?'At the florist':active.title+' walk'
  $('subject').textContent=page?'You made it.':returning?'Back to the square':'To the florist'
  $('message').textContent=$('previewText').textContent=page?'Luna is arranging the flowers. Take a look outside, or pick a path back to the square.':returning?'Follow the path back to the entrance.':clue
 }else $('first').textContent='First letter'
 $('after').hidden=guiding||!page||!wasThere
}
function openMail(open){
 document.body.classList.toggle('reading',open)
 $('read').setAttribute('aria-expanded',String(open))
 $('paper').hidden=!open
 $('fold').textContent=open?'Close':'Open'
}
$('read').onclick=()=>openMail($('paper').hidden)
$('first').onclick=()=>{page=0;updateMail()}
$('invite').onclick=()=>{page=1;updateMail()}
$('closePaper').onclick=()=>openMail(false)
$('inkMode').onclick=()=>{if(failed){reloadArt();return}ink=!ink;request()}
$('how').onclick=()=>{stop();$('sheet').showModal()}
$('outside').onclick=()=>{openMail(false);face=reverseYaw(dist);request()}
for(let id of ['back','forth']){
 const b=$(id),v=id==='back'?-1:1
 b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);stop();trip.cancel();face=null
 if(still){advance(v*.4);return}move=v;clock=performance.now();hide();request()}
 b.onlostpointercapture=()=>{if(move===v){if(performance.now()-clock<90){advance(v*.065)}move=0;request()}}
 b.onclick=e=>{if(e.detail===0){trip.cancel();stop();advance(v*.38);request()}}
}
canvas.onpointerdown=e=>{if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);stop();downAt=down=[e.clientX,e.clientY,yaw,pitch];face=null;hide();request()}
canvas.onpointermove=e=>{if(!down)return;yaw=down[2]+(e.clientX-down[0])*2.55/canvas.clientWidth;pitch=clamp(down[3]+(down[1]-e.clientY)*1.05/canvas.clientHeight,-.56,.49);request()}
canvas.onlostpointercapture=()=>{down=null;request()}
canvas.onclick=e=>{
 if(!$('paper').hidden||!trip.openChoice||!downAt||Math.hypot(downAt[0]-e.clientX,downAt[1]-e.clientY)>9)return
 const rect=canvas.getBoundingClientRect(),m=camera(view(),rect.width/rect.height)
 function screen(x,y,z){
  const [a,b,d]=m.map(r=>x*r[0]+y*r[1]+z*r[2]+r[3])
  if(d<.05)return [Infinity,Infinity]
  return [rect.left+(1+a/d)*rect.width*.5,rect.top+(1-b/d)*rect.height*.5]
 }
 const spots=signTargets()
 const scores=spots.map(p=>{
  const [x,y]=screen(...p)
  const h=Math.abs(screen(p[0],p[1]+1,p[2])[1]-y)
  return Math.hypot((e.clientX-x)/Math.max(25,h*.62),(e.clientY-y)/Math.max(25,h*.25))
 })
 if(Math.min(...scores)<1.2)trip.choose(scores[0]<scores[1]?0:1)
}
let downAt
canvas.ondblclick=()=>{face=0;request()}
function wheel(e){
 if(e.ctrlKey)return
 e.preventDefault()
 if(film.visiting)return
 if(trip.paused&&performance.now()<wheelLock)return
 const delta=clamp(e.deltaY*(e.deltaMode? .15:.0035),-.75,.75)
 if(still){
  if(performance.now()<wheelLock)return
  wheelLock=performance.now()+350
  const prev=dist
  setDist(dist+Math.sign(delta)*.55);checkpoint(prev,true)
  return
 }
 const queued=scrollDebt
 stop();trip.cancel();hide();face=null
 scrollDebt=clamp(queued+delta,-1.1,1.1);request()
}
let wheelLock=0
canvas.addEventListener('wheel',wheel,{passive:false})
function locate(e,drag=false,click=false){
 const svg=$('town'),v=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 let min=Infinity,best=0,index=paths.indexOf(active)
 for(const p of [active,...(drag?[]:paths.filter(t=>t!==active))]){
  for(const [x,z,s] of p.route){
   const d=(x*unit-v.x)**2+(z*unit-v.y)**2
   if(d<min-.01){min=d;best=s;index=paths.indexOf(p)}
  }
 }
 if(!drag){
  const el=e.target.closest('[data-choice]')
  if(el&&e.target.tagName!=='polyline'){choose(Number(el.dataset.choice));return}
  if(min>1300)return
  if(paths[index]!==active){choose(index);return}
  if(!click)board.setPointerCapture(e.pointerId)
 }
 setDist(stops.find(q=>Math.abs(q-best)<.25)??best)
 face=null;yaw=returning?reverseYaw(dist):0
}
$('zoomMap').onclick=()=>{
 const pan=$('pan'),on=pan.classList.toggle('enlarged')
 $('zoomMap').setAttribute('aria-pressed',String(on))
 $('zoomMap').setAttribute('aria-label',on?'Zoom out':'Zoom in')
 $('zoomMap').textContent=on?'−':'＋'
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  pan.scrollTo({left:(pan.scrollWidth-pan.clientWidth)/2,top:(pan.scrollHeight-pan.clientHeight)/2,behavior:"instant"})
 }))
}
board.onpointerdown=e=>{if(!$('pan').classList.contains('enlarged'))locate(e)}
board.onclick=e=>{if($('pan').classList.contains('enlarged'))locate(e,false,true)}
board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId))locate(e,true)}
window.addEventListener('keydown',e=>{
 if(film.busy&&e.key==='Escape'&&!$('paper').hidden){openMail(false);return}
 if(film.busy||$('ticketBox').open||$('sheet').open||e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.toLowerCase()
 if(k==='escape'&&!$('paper').hidden){openMail(false);return}
 if(film.visiting&&(['w','s','arrowup','arrowdown'].includes(k)||(k===' '&&e.target.tagName!=='BUTTON'))){e.preventDefault();return}
 if(e.target.tagName==='SELECT'||e.target.id==='amount')return
 if(plan){if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)playPlan()}return}
 if(k==='escape'){if(document.body.classList.contains('expanded'))$('full').click();else setMode(false);return}
 if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)autoplay();return}
 if(!['w','s','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return
 if(e.target.id==='seek'&&e.target.matches(':focus-visible')&&e.target.dataset.tabbed==='1')return
 e.preventDefault();hide();scrollDebt=0
 if(still){
  if(e.repeat)return
  stop();face=null
  if(k==='arrowleft'||k==='arrowright')yaw+=k==='arrowright'?.20:-.20
  else{trip.cancel();advance((k==='w'||k==='arrowup')?.40:-.40)}
  request();return
 }
 if((k==='w'||k==='s'||k==='arrowup'||k==='arrowdown')&&!held.has(k)){target=null;walk=0}
 if(!e.repeat&&['w','s','arrowup','arrowdown'].includes(k)){
  trip.cancel();face=null;advance((k==='w'||k==='arrowup')?.035:-.035)
  if(trip.paused)return
 }
 if(e.repeat&&!held.has(k))return
 if(!e.repeat&&(k==='arrowleft'||k==='arrowright')){target=null;walk=0;yaw+=k==='arrowright'?.022:-.022;face=null}
 held.add(k);request()
})
window.addEventListener('keyup',e=>{held.delete(e.key.toLowerCase());request()})
window.addEventListener('blur',()=>{down=null;stop()})
window.addEventListener('resize',request);new ResizeObserver(request).observe(canvas)
request()

new ResizeObserver(()=>{
 $('town').setAttribute('viewBox','-588 -362 1176 796')
 const m=$('town').getScreenCTM()
 if(m)$('scale').style.setProperty('--m',m.a*90+'px')
}).observe(board)
const trip=journey({resume:()=>film.visiting?film.nextMemory():aim(length),refresh:()=>{request();film?.tone()},showNote:openMail,stop})
function reposition(i,s=0){
 stop();trip.cancel();openMail(false);returning=false;ink=true
 wasThere=false;face=null;pitch=yaw=dx=dz=0
 choose(i,true);dist=s;dir=1;signature='';request()
}
function startStory(i,open=false){
 plan=true
 leaveEpisode();film.reset();received=found=false;page=0;signature='';openMail(false)
 reposition(i);setMode(false);trip.setup(ready)
 if(i>0&&ready)beginEpisode(i)
 else if(open){film.delivery();$('receive').click()}
}
$('home').onclick=()=>startStory(0)
const film=screening({
 begin:startStory,garden:()=>startStory(1),
 trip, stop, still:()=>still,
 keep(second){received=true;found=second;page=+second;signature='';updateMail()},
 walk(){const from=dist;reposition(0,from);aim(length)},
 depart(){reposition(5);aim(length)},
 visit(i){
  reposition(0,1.65);trip.revisit(i);sync()
 },
 restart, map:()=>setMode(true)
})
$('seek').onfocus=()=>{$('seek').dataset.tabbed=$('seek').matches(':focus-visible')?'1':'0'}
$('seek').onpointerdown=()=>{$('seek').dataset.tabbed='0'}
choose(0,true)

function showTheatre(){
 if(!ready||failed){return}
 leaveEpisode();film.reset();received=found=true;page=1;signature='';setMode(false);reposition(5);dist=length;request()
}
function modelTheatre(){
 returning=false;choose(2,true);cinemaPreview=true;setMode(false)
 setDist(stops[1]+.38)
 const [x,,z,a,b]=pose(dist)
 yaw=Math.atan2(5-x,z-1.1)-a;pitch=.094-b
 $('hint').style.opacity=0;request()
}
$('show').onclick=showTheatre
document.addEventListener('visibilitychange',request)
function atShop(){
 leaveEpisode();film.reset();received=true;found=false;page=0;signature=''
 plan=true;reposition(0);received=true;setMode(false);dist=length;request()
}
function enter(){
 plan=true;returning=false;leaveEpisode();film.reset();received=found=false;page=0;signature='';ink=true;wasThere=false
 if(location.hash==='#azahar'&&ready)atShop()
 else if(location.hash==='#theatre')modelTheatre()
 else if(['#garden','#cinema','#cafe','#bookshop'].includes(location.hash))startStory(['','#garden','#cinema','#cafe','#bookshop'].indexOf(location.hash))
 else if(location.hash==='#map'){choose(0,true);setMode(true)}
 else {returning=false;choose(0,true);setMode(false)}
}
window.addEventListener('hashchange',enter)
enter()
reloadArt()
