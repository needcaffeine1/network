import {stageScene,showRoute,connect} from './journey.js'
import {actor,scenery,neighbours,spectator,letterDelivery} from './residents.js'
import {screening} from './friday.js'
import {episodes} from './stories.js'
import {paintPosy} from './posy-art.js'
import {firstClue} from './posy-text.js'
import {$} from './story-ui.js'

const bridge=window.walkBridge
const pages=[
 ['square','The square','Goose Fountain','Talk to the postman or Luna by the fountain, or choose a story.'],
 ['florist','Florist','Under the red awning','Four bouquets are waiting on the counter. Turn one over to read the name on its tag.'],
 ['garden','Garden','The rose garden','Luna needs one last photo. Which of the two batteries is charging?'],
 ['cafe','Café','The café terrace','“Two strawberry jellies and an apple juice, please.” Luna will save you a seat.'],
 ['books','Bookshop','The window desk','Choose a book for Étoile, then make a bookmark at the table by the window.'],
 ['theatre','Cinema','Open-air cinema','The film starts at seven. Stop by the ticket window or find Luna’s bag in the middle row.'],
 ['house','Étoile’s house','Past the clock tower','The red postbox marks the gate. Étoile is waiting at the door.']
]
const $scene=$('scenePage'),margin=$('margin'),tabs=$('tabs'),lens=$('lens')
const body=document.body, reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
let page=0,story=-1,step=null,letter='',places={live:Math.random()<.5?0:1,dock:-1}
let view=[1,0]
const trip={
 get view(){return view}, get clue(){return letter||firstClue},
 setView(t,n){view=[t,n];lens.value=n?t:-1;film.tone();body.style.setProperty('--wash',n?'url(#tint)':'none')},
 useLetter(s){letter=s},cancel(){},reset(){letter=''}
}
const keep=visible=>$('kept').hidden=!visible
places.audience=screen=>{
 if(!screen)return
 const group=document.createElement('div')
 group.className='seatCrowd'
 for(let n=0;n<6;n++){
  const chair=document.createElement('i')
  chair.className='foldChair artCell'
  chair.style.cssText='width:13%;left:'+(21+n*10)+'%;bottom:14%'
  if(n!==1&&n!==5)spectator(chair,[3,1,2,1,0,3][n])
  group.append(chair)
 }
 screen.append(group)
}
const film=screening({trip,places,stop(){expand(false);overlay(true)},still:reduce,keep,
 walk:()=>fork(false),depart:()=>travel('Florist','Bags',film.seats),visit:()=>fork(true),
 restart:()=>begin(0),map:()=>bridge?bridge.toMap():browse(0),garden:()=>begin(1),begin})
lens.onchange=()=>trip.setView(+lens.value<0?1:+lens.value,+lens.value<0?0:100)
trip.setView(1,0)
function overlay(show){
 if(show){$('framePage').querySelector('.conversation')?.remove();window.scrollTo(0,0)}
 if(bridge)$('leaveRoom').hidden=!bridge.atDoor()
 $('stagePage').hidden=!show
 $('spread').hidden=!!bridge||show
 tabs.hidden=!!bridge||show||step!==null
 $('returnPage').hidden=!show&&!step
 $('walkLink').hidden=!!bridge||show||!!step
}
function expand(on){
 body.classList.toggle('fullArt',on);$('enlarge').setAttribute('aria-pressed',on)
 $('enlarge').setAttribute('aria-label',on?'Reduce illustration':'Expand illustration')
}
$('enlarge').onclick=()=>expand(!body.classList.contains('fullArt'))
$('returnPage').onclick=()=>browse(page)
// During a walk only the activity layer is mounted. The album keeps its own navigation.
function promptScene(place,tag,line,button,done,art='',who=''){
 film.show('storyNote','<div class="storyPaint '+place+' toned"></div><article class="letterCard"><small></small><div class="keepsake toned">'+art+'</div><p></p><div class="ends"><button class="solid" id="continueWalk"></button></div></article>')
 const root=$('friday'),card=root.querySelector('article')
 card.querySelector('small').textContent=tag
 card.querySelector('p').textContent=line
 const b=$('continueWalk')
 // The item is shown large, and a labelled button is always present so a
 // scene can be completed even when its artwork is slow or fails to draw.
 const prop=card.querySelector('.keepsake')
 b.textContent=button
 if(!art)prop.remove()
 else if(button!=='Start walking'){
  prop.classList.add('handed')
  prop.onclick=()=>b.click()
  const sack=prop.querySelector('.sack')
  if(sack)sack.style.cssText='display:block;width:100%;aspect-ratio:1;background:url(errands.png) 50% 100%/300% 200% no-repeat'
 }
 b.onclick=done
 if(who&&innerWidth>850){
  const figure=actor(root,who,87,87,42,-1)
  if(who==='luna')figure.walk(83,86,730)
 }
}
function issuedTickets(pair=places.issued){
 return '<span class="issuedPair">'+(pair||[]).map(n=>'<span class="littleStub">FRI · 7 PM　'+'ABC'[Math.floor(n/6)]+(n%6+1)+'</span>').join('')+'</span>'
}
const interiors={

 'Café':['cafe','The café terrace','“Just in time. I’m closing up for the film in a minute.”','Go to the counter',[58,36,34,24]],
 Bookshop:['books','The second-hand bookshop','“Something for Étoile? Try the shelf beside the ladder.”','Browse the shelf',[22,23,32,41]],
 Desk:['books','By the window','“Take your time. There’s a box of pencils on the desk.”','Sit by the window',[59,45,32,29]],
 'Box office':['theatre','The ticket window','“Two for tonight? The green seats are still available.”','Speak to the clerk',[5,29,21,46]]
}
function enterRoom(to,arrive){
 const [id,title,line,action,[x,y,w,h]]=interiors[to]
 film.show('insidePlace',`<article class="roomSpread"><div class="roomArt toned"><img src="places/${id}.webp" alt="${title}"><button class="hit" aria-label="${action}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button></div><div class="roomText"><small>AZAHAR　·　FRIDAY</small><h2>${title}</h2><p>${line}</p><button class="solid">${action}</button></div></article>`)
 const art=$('friday').querySelector('.roomArt')

 if(id==='cafe')scenery(art,3)
 $('friday').querySelectorAll('.roomSpread button').forEach(b=>b.onclick=arrive)
}
function insideWalk(to,arrive){
 body.dataset.place=({'Clock tower':'house',Bookshop:'books',Desk:'books',Garden:'garden',Florist:'florist','Café':'cafe',Shopfront:'cafe',Square:'square'}[to]||'theatre')
 if(to==='Florist')return arrive()
 if(interiors[to])return enterRoom(to,arrive)
 switch(to){
 case 'Square':
  return promptScene('plaza','GOOSE FOUNTAIN','“There you are! Did you get our tickets?”','Hand Luna a ticket',()=>{places.shared=true;arrive()},issuedTickets(),'luna')
 case 'Gate':
  return promptScene('screenDay','AT THE GATE','“Good evening. May I see your tickets?”',places.shared?'Show our tickets':'Show both tickets',arrive,issuedTickets(),'usher')
 case 'Shopfront':
  places.parcel??={art:'<i class="prop sack"></i>',label:'Two jellies and a juice'}
  return promptScene('terrace','AT THE COUNTER','“Here you go. I put both jellies in the same bag.”','Take the bag outside',arrive,places.parcel.art)
 case 'Clock tower':
  return promptScene('tower','AT ÉTOILE’S DOOR','Étoile opens the door. A ribbon is peeking out of your book.','Show her the bookmark',arrive,places.parcel?.art||'')
 case 'Cinema':
  if(story===1||story===3){
   // Coming back after A Little Change, Luna is already seated and the film is on.
   const again=places.seated;places.seated=true
   return promptScene('filmNight','THE AISLE',again?'“You’re back! Come and sit down.”':'“Over here! I saved you a seat.”',story===1?'Give Luna the photo':again?'Sit down with Luna':'Share the bag with Luna',arrive,places.parcel?.art||'','luna')
  }
 }
 arrive()
}
function visitWalk(i){
 if(!i)return
 if(i===6)return promptScene('tower','AT ÉTOILE’S DOOR','“Did you find something at the bookshop? I’d love to see what you drew.”','Walk to the bookshop',()=>{film.close();bridge.go(4)})
 if(i===5)return promptScene('screenDay','OPEN-AIR CINEMA','The ticket window is open. The film starts at seven.','Get two tickets',()=>direct(2))
 direct([0,0,1,3,4][i])
}
function beginWalk(i,where,object,request,destination,arrive){
 if(i===1)places.parcel={art:object,label:'Luna’s camera'}
 promptScene('plaza','ABCDE'[i]+' · FROM LUNA · '+where,request.split('<br>')[0],'Start walking',()=>travel('Square',destination,arrive),object)
}

function browse(i){
 const old=trip.view
 story=-1;step=null;places.parcel=null;places.issued=null;places.shared=false;places.seated=false;film.reset();keep(false);trip.setView(...old)
 if(bridge){
  page=i;body.dataset.place=pages[i][0]
  $('spread').hidden=true
  return visitWalk(i)
 }
 showPage(i)
}
function showPage(i){
 $('framePage').querySelector('.conversation')?.remove()
 expand(false);film.close();overlay(false)
 $scene.classList.remove('busyCast')
 page=i
 $("framePage").classList.remove('closer')
 const [id,,title,description]=pages[i]
 if(!bridge)history.replaceState(null,'','#'+id)
 body.dataset.place=id
 $scene.innerHTML='<img class="painting" src="places/'+id+'.webp" alt="'+title+'">'
 tabs.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',i===j?'page':'false'))
 const h=document.createElement('h1')
 h.textContent=title;h.tabIndex=-1
 margin.replaceChildren()
 const tag=document.createElement('small')
 tag.textContent=step?'STORY '+ 'ABCDE'[story]+'    /    '+step.tag:'FRIDAY    /    0'+(i+1)+'   OF   07'
 const p=document.createElement('p')
 p.textContent=step?step.text:description
 margin.append(tag,h,p)
 const actions=document.createElement('div');actions.className='pageActions';margin.append(actions)
 
 function add(text,fn,area,letter){

  const b=document.createElement('button')
  if(letter){const em=document.createElement('em');em.textContent=letter;b.append(em)}
  b.append(text)
  b.onclick=fn;actions.append(b)
  if(!area)return
  const [x,y,w,d]=area
  const hot=document.createElement('button')
  hot.className='hit'
  Object.assign(hot.style,{left:x+'%',top:y+'%',width:w+'%',height:d+'%'})
  hot.setAttribute('aria-label',text);hot.onclick=fn
  for(const [a,c] of [[b,hot],[hot,b]]){
   a.onpointerenter=a.onfocus=()=>c.classList.add('linked')
   a.onpointerleave=a.onblur=()=>c.classList.remove('linked')
  }
  $scene.append(hot)
 }
 if(i===1)bouquets()
 if(i===2)docks()
 if(i===5)audience()
 if(step){
  stageScene($scene,story,step.id,places)
  showRoute(margin,story,step.id,places)
  add(step.action,()=>connect($scene,margin,story,step,places),step.area)
  if(step.extra)add(...step.extra)
 }else if(!i){
  add('The invitation',()=>begin(0),[10,57,19,31],'A')
  add('One last photo',()=>begin(1),[6,25,19,27],'B')
  add('Two seats together',()=>begin(2),[60,56,19,26],'C')
  add('Something sweet',()=>begin(3),[49,26,17,20],'D')
  add('A little bookmark',()=>begin(4),[81,47,13,21],'E')
 }else if(i===1){
  add('Pick up a bouquet',()=>direct(0),[38,39,42,37],'A')
  add('Look out at the square',()=>lookOut(),[2,50,26,40])
 }else if(i===2){
  add('Choose a battery',()=>direct(1),[55,43,36,27],'B')
  add('Through the arch',()=>bridge?bridge.go(1):browse(1),[36,22,18,36])
 }else if(i===3){
  add('Order at the counter',()=>direct(3),[59,33,32,22],'D')
  add('Walk to the cinema',()=>bridge?bridge.go(5):browse(5),[47,56,17,28])
 }else if(i===4){
  add('Choose a book',()=>direct(4),[22,20,32,39],'E')
  add('Sit at the desk',()=>direct(4,'desk'),[60,53,32,28])
 }else if(i===5){
  add('Get two tickets',()=>direct(2),[3,30,19,44],'C')
  add('Inspect the bags',()=>direct(0,'bags'),[25,61,54,18],'A')
  add('Start the projector',()=>project(0),[82,36,12,38])
 }else{
  add('Visit Étoile',()=>atDoor(),[52,33,26,40],'E')
  add('Go to the bookshop',()=>bridge?bridge.go(4):browse(4),[12,32,25,32])
 }
 scenery($scene,i)
 if(step)h.focus({preventScroll:true})
 if(!step)neighbours($scene,i,{begin,direct,browse:bridge?bridge.go:browse,visit:atDoor})
 if(!reduce())$('framePage').animate([{opacity:.6,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:280})
 window.scrollTo(0,0)
}
function bouquets(target=$scene){
 for(let i=0;i<4;i++){
  const canvas=document.createElement('canvas');canvas.width=420;canvas.height=550;canvas.className='counterPosy'
  canvas.style.left=(39.9+i*9.7)+'%'
  paintPosy(canvas,{index:i,dye:(film.guest?[1,2,3,0]:[0,3,2,1])[i]},0,[1,0]);target.append(canvas)
 }
}
function docks(){
 for(let j=0;j<2;j++){
  const dock=document.createElement('i')
  dock.className='charger artCell'
  dock.style.left=(59+j*14)+'%'
  dock.innerHTML='<span class="bulb '+(j===places.live?'powered':'')+'"></span>'
  $scene.append(dock)
 }
}
function audience(){
 const chairs=document.createElement('div');chairs.className='rows'
 for(let j=0;j<3;j++)for(let k=0;k<6;k++){
  const chair=document.createElement('i'),width=11+j*1.5
  chair.className='foldChair artCell'
  chair.style.cssText='width:'+width+'%;left:'+(53+(k-2.5)*width*.73-width/2)+'%;bottom:'+(30-j*12.6)+'%'
  const numbered=step&&story===2
  if(!numbered&&j===1&&k%2===0)chair.innerHTML='<i class="artCell littleBag bag'+k/2+'"></i>'
  if(j===0&&[0,3,5].includes(k))spectator(chair,[3,0,0,2,0,1][k])
  if(numbered&&step.id==='Cinema'&&places.issued?.includes(j*6+k)){
   const marker=document.createElement('span')
   marker.className='seatNumber';marker.textContent='ABC'[j]+(k+1)
   chair.append(marker)
  }
  chairs.append(chair)
 }
 $scene.append(chairs)
}
function project(n){
 let img=$scene.querySelector('.projected')
 if(!img){img=document.createElement('div');img.className='projected';$scene.append(img)}
 img.style.backgroundPosition=n?'center bottom':'center top'
 margin.querySelector('p').textContent=n?'A Shower of Stars':'Sailing with the Moon'
 const b=margin.querySelector('.pageActions').lastChild
 b.textContent=n?'Switch off':'Next film'
 b.onclick=n?()=>browse(5):()=>project(1)
 const hot=$scene.querySelector('[aria-label="Start the projector"], [aria-label="Next film"], [aria-label="Switch off"]')
 hot.onclick=b.onclick;hot.setAttribute('aria-label',b.textContent)
}
function atDoor(){
 $('framePage').querySelector('.conversation')?.remove()
 margin.querySelector('p').textContent='“Did you find something at the bookshop? I’d love to see what you drew.”'
 const b=margin.querySelector('.pageActions button')
 b.textContent='Make a bookmark';b.onclick=()=>direct(4,'desk')

 $('framePage').classList.add('closer')
}
function lookOut(){
 $('framePage').querySelector('.conversation')?.remove()
 $scene.innerHTML='<img class="painting" src="flowers.png" alt="The fountain seen from the florist’s doorway">'
 margin.querySelector('h1').textContent='At the threshold'
 margin.querySelector('p').textContent='Luna needs a photograph before the film. Take her camera to the garden.'
 const a=margin.querySelector('.pageActions')
 a.innerHTML='<button>Go to the garden</button><button>Turn back</button>'
 a.firstChild.onclick=()=>bridge?bridge.go(2):browse(2);a.lastChild.onclick=()=>browse(1)
}
function stopAt(i,tag,text,action,next,area,extra,id=tag){
 step={tag,text,action,next,area,extra,id};showPage(i)
}
function fork(guest){
 places.parcel=null
 if(bridge)return travel('Square','Florist',guest?film.nextMemory:film.shop)
 const head=()=>travel('Square','Florist',guest?film.nextMemory:film.shop)
 stopAt(0,'THE FORK',trip.clue,'Follow the left arrow',head,[26,65,13,19],['Try the garden path',()=>stopAt(2,'THE ROSE ARCH','You can see the florist’s red awning beyond the roses.','Return to the fork',()=>fork(guest),[33,25,26,29])],'Fork')
}
function travel(from,to,arrive,landed=false){
 if(bridge&&!landed&&!['Desk','Shopfront'].includes(to)&&from!=='Gate'){
   const target=to==='Cinema'&&story===2?'Gate':to
   film.close()
   bridge.walk(from,target,()=>travel(from,target,target!==to?()=>travel('Gate','Cinema',arrive):arrive,true),story,trip.view)
   return
 }
 if(bridge)return insideWalk(to,arrive)
 const routes={
 'Gate':[5,'AT THE GATE','“Good evening. May I see your tickets?” The usher holds out his hand.','Show both tickets',[13,48,18,36]],
 'Garden':[2,'THE TABLE','“Try the table on the right,” says the gardener. “One battery is charging.”','Check the chargers',[56,43,36,28]],
 'Florist':story===1?[1,'THE DOORWAY','“Stand just inside the door. You can see the fountain from here.”','Frame the photo',[3,36,33,51]]:[1,'THE SHOP','“I’ve left all four on the counter. Turn them over to find your name.”','Check the bouquets',[36,39,44,38]],
 'Box office':[5,'TICKET WINDOW','“Two seats together, if you have them.”','Choose seats',[4,29,18,47]],
 'Square':[0,'THE BENCH','Luna is waiting on the bench to the right of the fountain.','Hand Luna a ticket',[59,55,23,28]],
 'Cinema':[5,'THE AISLE',['','Luna is waiting in the back row.','Your tickets say '+(places.issued||[]).map(n=>'ABC'[Math.floor(n/6)]+(n%6+1)).join(' and ')+'. Find both numbers on the chairs.','Luna has saved you a seat.'][story],['','Give Luna the photo','Check our tickets','Share the bag with Luna'][story],story===2?[22,50,62,44]:[76,54,15,37]],
 'Bags':[5,'MIDDLE ROW',film.bagNote,'Inspect the bags',[25,60,50,21]],
 'Café':[3,'THE TERRACE','“What would you like?” The barista sets an empty paper bag beside the jars.','Choose the sweets',[60,33,31,23]],
 'Shopfront':[3,'THE EAST LANE','“Here you go. I put both jellies in the same bag.” The lane past the terrace leads to the cinema.','Take the bag outside',[57,32,23,25]],
 'Bookshop':[4,'THE SHELVES','“Have a look on the left,” says the bookseller. “I’ve saved three for you.”','Choose a book',[24,19,30,39]],
 'Desk':[4,'THE WINDOW','The pencils and a blank bookmark are on the desk.','Sit by the window',[58,47,33,33]],
 'Clock tower':[6,'THE LANE','Past the clock tower, a red postbox marks Étoile’s gate.','Go through the gate',[28,56,42,35]]
 }
 const [i,tag,desc,action,area]=routes[to]
 const next=to==='Clock tower'?()=>{stopAt(6,'ON THE STEPS','Étoile opens the door. A ribbon is still peeking out of your book.','Show her the bookmark',arrive,[51,32,27,43],null,'Door');$('framePage').classList.add('closer')}:arrive
 if(to==='Cinema'&&story===2&&from!=='Gate')return travel('Square','Gate',()=>travel('Gate','Cinema',arrive))
 if(to==='Cinema'&&story===2)places.parcel=null
 if(to==='Bags')places.parcel={art:'<span class="littleStub">ADMIT ONE</span>',label:'Friday’s ticket'}
 stopAt(i,tag,desc,action,next,area,null,to)
}
function intro(i,where,object,request,destination,arrive){
 if(shortcut){
  if(shortcut==='desk')return places.desk()
  return arrive()
 }
 if(bridge)return beginWalk(i,where,object,request,destination,arrive)
 stopAt(0,i===4?'THE EAST PATH':'LUNA’S BENCH',request.split('<br>')[0],i===1?'Take the camera to the garden':'Go to the '+destination.toLowerCase(),()=>travel('Square',destination,arrive),i===4?[80,44,14,26]:[59,55,23,28],null,'Start')
}
let shortcut=false
function direct(i,mode=true){begin(i,mode)}
function begin(i,mode=false){
 if($scene.classList.contains('busyCast')&&!$('spread').hidden)return
 const chosenView=trip.view
 film.reset();keep(false);trip.setView(...chosenView)
 story=i;shortcut=mode;step=null
 places.parcel=null;places.issued=null;places.shared=false;places.seated=false;places.dock=-1
 places.meet=next=>{
   stopAt(0,'LUNA’S BENCH','“There you are! Let’s go before the lights go down.”','Walk together',next,[57,54,23,30],null,'Together')
   actor($scene,'brume',55,84,30)
 }
 places.gate=next=>stopAt(3,'THE TERRACE','The tables are still full. Take the path between them and turn right at the clock tower.','Walk to the cinema',next,[42,50,18,35],null,'Terrace')
 places.readTogether=next=>{film.close();travel('Florist','Bags',()=>{places.parcel=null;next()})}
 if(bridge){
  places.meet=next=>promptScene('plaza','LUNA’S BENCH','“Let’s go before the lights go down.”','Walk together',next,'','luna')
  places.gate=next=>next()
 }
 if(i===0){
  if(mode==='opening'||(bridge&&!mode)){film.delivery();$('receive').click();return}
  if(mode==='bags')return film.seats()
  if(mode)return film.shop()
  const open=()=>{film.delivery();$('receive').click()}
  if(page||$('spread').hidden)showPage(0)
  $scene.classList.add('busyCast')
  letterDelivery($scene,open)
 }else{
  episodes({places,film,trip,travel,intro,home:()=>bridge?bridge.toIntro():browse(0),map:()=>bridge?bridge.toMap():browse(0),begin})[i]()
 }
}
pages.forEach(([id,name],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<img src="places/'+id+'.webp" alt=""><span>'+name+'</span>'
 b.onclick=()=>browse(i);tabs.append(b)
})
document.addEventListener('keydown',e=>{
 if(bridge&&!body.classList.contains('album'))return
 if(bridge&&e.key==='Escape'&&!$('ticketBox').open&&!body.classList.contains('fullArt')&&!document.querySelector('.dismissLine')){bridge.exit();return}
 if(bridge&&['ArrowRight','ArrowLeft'].includes(e.key))return
 if(e.key==='Escape'&&document.querySelector('.dismissLine')){document.querySelector('.dismissLine').click();return}
 if(e.key==='Escape'&&!$('ticketBox').open){
  if(body.classList.contains('fullArt'))expand(false)
  else if(step||film.busy)browse(page)
 }
 if(!step&&!film.busy&&e.target.tagName!=='SELECT'&&['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();browse((page+(e.key==='ArrowRight'?1:6))%7)
 }
})
if(bridge){
 places.walkTo=travel
 bridge.inventory=()=>({parcel:places.parcel,shared:places.shared,tickets:places.issued?issuedTickets(places.shared?places.issued.slice(0,1):places.issued):null})
 $('spread').hidden=true
 $('leaveRoom').onclick=bridge.exit
 $('returnPage').onclick=()=>{browse(0);bridge.home()}
 Object.assign(bridge,{isGuest:()=>film.guest,signClue:()=>film.signNote,flowerClue:()=>film.flowerNote,bagClue:()=>film.bagNote,opening:film.delivery,visit:browse,start:begin,trip,playing:()=>!!step||film.busy,locked:()=>$scene.classList.contains('busyCast')&&!$('spread').hidden})
}else showPage(Math.max(0,pages.findIndex(p=>p[0]===location.hash.slice(1))))
