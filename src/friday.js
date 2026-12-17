import {flowers} from './posy.js'
import {firstName,firstDetail,guestClue,guestDetail} from './posy-text.js'
import {color,matrix} from './vision.js'
import {bag,envelope,picture} from './friday-art.js'
const $=id=>document.getElementById(id)
const bagNote='I left my red bag in the middle row. Sit next to it.'
const note='Meet me at Goose Fountain on Friday at seven. '+bagNote
const extra=['Take the left path with the crescent moon.',guestDetail,'Look for the dog patch.','Stay for a second short film.']
const base=['Follow the red arrow.',guestClue,'Sit next to the red bag in the middle row.','The film starts at seven on Friday.']
const titles=['Fountain','Florist','Seats','Ticket']
const types=['Protan','Deutan','Tritan']
const ticket=(id='mine')=>`<div class="stub" data-ticket="${id}"><div><small>OPEN-AIR CINEMA</small><b>Goose Fountain</b><span>FRI &nbsp; · &nbsp; 7 PM &nbsp; · &nbsp; ADMIT ONE</span></div><div class="punch" aria-label="Two films"><i>2</i></div></div>`
const action=(id,text,secondary=false)=>`<button id="${id}" class="${secondary?'bare':'solid'}">${text}</button>`
const stamp='<svg class="stamp" viewBox="0 0 32 32"><use href="#sprig"/></svg>'
const paper=(tag,title,body,buttons)=>`<article class="letterCard">${stamp}<small>${tag}</small><h2>${title}</h2>${body}<div class="ends">${buttons}</div></article>`
const caption=text=>`<div class="lineBox" role="status">${text}</div>`
const label=v=>v[1]?types[v[0]]+' · '+v[1]:'Original'
const row=()=>`<div class="seats">${['sparrow','dog','clover'].map((mark,i)=>`<button aria-label="${['Left','Middle','Right'][i]} seat, ${mark} patch" id="bag${i}">${bag(i)}</button>`).join('')}</div>`
const photo=(content='')=>`<div class="cinemaPage toned">${content}</div>`
export function screening({trip,places,stop,still,keep,walk,depart,visit,restart,map,garden,begin}){
 const root=$('friday'),body=document.body
 document.querySelector('svg defs').insertAdjacentHTML('beforeend','<filter id="tint" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" id="tintValues"/></filter>')
 body.insertAdjacentHTML('beforeend','<dialog id="ticketBox" aria-label="My ticket"><form method="dialog"><button aria-label="Close ticket" class="x">×</button></form><small>Friday’s invitation</small>'+ticket()+'<p>Keep this ticket until the lights come back on.</p></dialog>')
 $('kept').onclick=()=>{if(!places)stop();tone();$('ticketBox').showModal()}
 let shopView=null
 let timer,stage='',receivedView=[1,100],guestView=[1,100],memory=-1,lines=base.slice(),message=''
 const on=(id,fn)=>{$(id).onclick=fn}
 const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(fn,ms)}
 function tone(){
  shopView?.redraw()
  const v=trip.view
  const vals=matrix(...v)
  $('tintValues').setAttribute('values',[0,3,6].map(j=>vals.slice(j,j+3).join(' ')+' 0 0').join(' ')+' 0 0 0 1 0')
  root.style.setProperty('--tint',v[1]?'url(#tint)':'none')
  document.querySelectorAll('[data-ticket]').forEach(t=>{
   const tv=t.dataset.ticket==='original'?[1,0]:t.dataset.ticket==='received'?receivedView:v
   t.style.setProperty('--field',color([40,166,139],...tv))
   t.style.setProperty('--print',color([224,79,144],...tv))
  })
  if(stage==='compare'){
   $('simValue').textContent=label(v)
   $('strength').value=v[1]
   root.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.example===v[0])))
   $('remark').textContent=v[0]===1&&v[1]===100?'At this setting, the 2 blends into the background.':'How easy is it to spot the 2 on the right?'
  }
 }
 function close(){
  shopView?.clear();shopView=null
  clearTimeout(timer)
  stage='';root.hidden=true;root.replaceChildren()
  body.classList.remove('inStory','canTune')
  delete body.dataset.chapter
 }
 function show(name,html,tunable=false){
  clearTimeout(timer);stop()
  if(!$('paper').hidden)$('closePaper').click()
  if(!$('visionOptions').hidden)$('hideOptions').click()
  body.classList.add('inStory')
  body.classList.toggle('canTune',tunable)
  body.dataset.chapter=stage=name
  root.className=name;root.innerHTML=html;root.hidden=false;root.scrollTop=0
  if(places&&name==='reel')places.audience(root.querySelector('.cinemaPage'))
  tone()
  root.querySelectorAll('h2').forEach(h=>h.style.outline='none')
  const title=root.querySelector('h2, .lineBox')
  if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
 }
 function reset(){
  close();memory=-1;message='';lines=base.slice()
  body.classList.remove('guest')
  receivedView=[1,100];trip.useLetter('');trip.reset();trip.setView(1,100)
 }
 function delivery(){
  show('delivery',`<div class="deliveryText"><small>FRIDAY AFTERNOON &nbsp; · &nbsp; THE SQUARE</small>
   <h2>“A letter for you!”</h2><p>The film starts at seven. How will you spend the afternoon?</p>
   <div class="storyChoices">${['The invitation','One last photo','Two seats together','Something sweet','A little bookmark'].map((title,i)=>
    `<button id="${['letterPath','cameraPath','boxPath','cafePath','booksPath'][i]}"><i aria-hidden="true" class="${['folded','cameraArt','prop booth','prop sack','prop moonbook'][i]}"></i><span><small>${'ABCDE'[i]} &nbsp; / &nbsp; ${['FOUNTAIN','GARDEN','CINEMA','CAFÉ','BOOKSHOP'][i]}</small>${title}</span></button>`).join('')}</div></div>
   <button id="receive" aria-label="Take the letter from the postman"><span class="carrier"></span>${envelope}</button>`)
  ;['boxPath','cafePath','booksPath'].forEach((id,i)=>on(id,()=>begin(i+2)))
  on('letterPath',()=>$('receive').click())
  on('cameraPath',garden)
  on('receive',()=>{
   keep(false)
   show('readingNote','<div class="villageSquare toned"></div>'+paper('AZAHAR　·　A LETTER FROM THE FLORIST','Dear '+firstName+',',`<p>${trip.clue}</p><p>${firstDetail}</p><p class="sign">Luna</p>`,action('goShop','Start walking')))
   on('goShop',()=>{close();walk()})
  })
 }
 function shop(){
  const guest=memory===1
  shopView=flowers({show,guest,clue:lines[1],still,view:()=>trip.view,take:()=>{
   shopView=null
   if(!guest)receivedView=trip.view
   const letter=guest?'Dear Étoile,':'Movie night, Brume?'
   const sender=guest?'NEXT FRIDAY · ÉTOILE’S INVITATION':'LUNA　·　Friday’s invitation'
   show('readingNote','<div class="florist toned"></div>'+paper(sender,letter,`
    <p id="inviteLine"></p>
    <button class="tucked" id="getStub" aria-label="Take the ticket">${ticket()}</button>
    <p id="stubHelp" class="fineprint">Take the ticket tucked inside.</p>`,''))
   $('inviteLine').textContent=guest?lines[2]+' '+lines[3]:'Meet me by Goose Fountain at seven.\nI’ll be there early. '+bagNote
   on('getStub',()=>{
    keep(true)
    $('getStub').replaceWith($('getStub').firstElementChild)
    $('stubHelp').textContent=places?'Use Ticket at the top to look again.':'You can reopen your letter and ticket below.'
    root.querySelector('.ends').innerHTML=action('goMovie',guest?'Find Étoile’s seat':'Head to the cinema')
    on('goMovie',()=>{if(guest){if(places)places.readTogether(nextMemory);else nextMemory()}else{close();depart()}})
    $('goMovie').focus({preventScroll:true})
    $('goMovie').scrollIntoView({block:'nearest',behavior:'instant'})
   })
  }})
 }
 function seats(){
  const guest=memory===2
  const clue=guest?lines[2]:bagNote
  show('bags',photo()+`<div class="seekBag"><small>${guest?'ÉTOILE’S LETTER':'OPEN-AIR CINEMA · MIDDLE ROW'}</small><h2 id="bagLine"></h2><span id="whisper" role="status">Choose a bag.</span></div>`+row()+`<button id="helpBag" class="bare">Look around</button>`,true)
  $('bagLine').textContent=clue
  function wave(){
   $('whisper').textContent='“Over here! Look for the dog patch.”'
   if(!$('bag1').classList.contains('wave')){
    $('bag1').classList.add('wave')
    $('bag1').insertAdjacentHTML('afterbegin','<span class="callout">Over here!</span>')
   }
   $('helpBag').textContent='Sit with Luna'
   on('helpBag',sit)
  }
  function sit(){
   if(guest){finish();return}
   show('reel',photo()+caption('“You made it! It’s about to start.”')+action('watch','Watch the film'))
   on('watch',()=>movie(false))
  }
  on('helpBag',wave)
  for(let i=0;i<3;i++)on('bag'+i,()=>{
   if(i===1){sit();return}
   clearTimeout(timer)
   $('whisper').textContent=i?'“The one with the clover is mine.”':'“The sparrow bag is mine.”'
   later(wave,1400)
  })
  later(wave,14000)
 }
 function movie(second){
  show('reel',photo(picture(second))+caption(second?'A Shower of Stars':'Sailing with the Moon')+action('skip',still()?'Next scene':'Skip to the end',true))
  const end=()=>second?handover():credits()
  on('skip',end)
  if(!still())later(end,6300)
 }
 function credits(){
  show('reel',photo('<div class="theEnd">Fin</div>')+'<div class="leaving toned"><i></i><i></i></div>'+caption('The lights come on. A few people stay in their seats.')+`<div class="choices">${action('leave','Stand up')}${action('stay','Look around')}</div>`)
  on('leave',()=>surprise('“Leaving already? There’s one more film.”'))
  on('stay',()=>surprise('“They’re waiting for the next film. Can I see your ticket?”'))
 }
 function surprise(quote){
  show('findTicket',photo()+`<div class="seekBag"><small>LUNA</small><h2>${quote}</h2><span>Take the ticket out of your pocket.</span></div><button id="unfold" aria-label="Unfold your ticket">${ticket('received')}</button>`)
  on('unfold',compare)
 }
 function compare(){
  trip.setView(...receivedView)
  show('compare',photo()+paper('GOOSE FOUNTAIN · DOUBLE FEATURE','“See that little 2? We get two films tonight.”',`
   <div class="twins"><div>Original print${ticket('original')}</div><div><span id="simValue"></span>${ticket()}</div></div>
   <p id="remark" aria-live="polite"></p>
   <div class="samples">${types.map((t,i)=>`<button data-example="${i}">${t}</button>`).join('')}</div>
   <div class="scale"><label for="strength">Original</label><input id="strength" type="range" min="0" max="100" aria-label="Simulation strength"><span>Full</span></div>
   <p class="fineprint">Both tickets use the same ink. Try changing the view or moving the slider.</p>`,action('stronger','Deutan 100',true)+action('myView','As received',true)+action('second','Watch the second film')))
  $('strength').oninput=e=>trip.setView(trip.view[0],+e.target.value)
  root.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>trip.setView(+b.dataset.example,trip.view[1]||80))
  on('stronger',()=>trip.setView(1,100))
  on('myView',()=>trip.setView(...receivedView))
  on('second',()=>{trip.setView(...receivedView);movie(true)})
 }
 function handover(){
  show('handOver',photo()+paper('AFTER THE SECOND FILM','“Will you invite Étoile next Friday?”','<p>Luna hands you a pencil and a sheet of paper.<br>It’ll be Étoile’s first time in the square.</p>',action('inviteFriend','Write a letter')))
  on('inviteFriend',compose)
 }
 function compose(){
  show('write',photo()+paper('NEXT FRIDAY · INVITATION','Dear Étoile,',`
   <p>Edit the directions or add a clue to each line.</p>
   ${titles.map((s,i)=>`<label class="writeRow"><b>${s}</b><textarea rows="2" maxlength="130" id="note${i}" aria-label="${s} directions"></textarea><button type="button" id="add${i}">Add clue</button></label>`).join('')}
   <p class="fineprint">Your letter stays in this story.</p>`,action('send','Seal the envelope')))
  lines.forEach((s,i)=>{
   const field=$('note'+i)
   field.value=s
   field.oninput=()=>{lines[i]=field.value;mark()}
   function mark(){
    const has=field.value.includes(extra[i])
    $('add'+i).setAttribute('aria-pressed',String(has))
    $('add'+i).textContent=has?'Remove clue':['Add shape','Add name','Add patch','Add film'][i]
   }
   mark()
   on('add'+i,e=>{
    e.preventDefault()
    field.value=field.value.includes(extra[i])?field.value.replace(extra[i],'').trim():[field.value.trim(),extra[i]].filter(Boolean).join(' ')
    field.oninput()
   })
  })
  on('send',()=>{
   lines=lines.map((v,i)=>v.trim()||base[i]);message=lines.join(' ')
   guestView=receivedView[0]===2?[1,100]:[2,95]
   trip.setView(...guestView)
   show('sent',photo()+paper('ÉTOILE’S VIEW · '+label(guestView),'Étoile opens your letter.',`<p id="copy"></p>`,action('redo','Edit',true)+action('receiveAgain','Follow your directions')))
   $('copy').textContent=message
   on('redo',()=>{trip.setView(...receivedView);compose()});on('receiveAgain',()=>{memory=-1;nextMemory()})
  })
 }
 function nextMemory(){
  close();memory++;trip.cancel()
  body.classList.add('guest')
  if(memory===0){
   trip.useLetter(lines[0]);keep(false);visit(0)
  }else if(memory===1){
   trip.useLetter(lines[0]+' '+lines[1]);keep(false);shop()
  }else{
   trip.useLetter(lines[0]+' '+lines[1]);keep(true);seats()
  }
 }
 function finish(){
  memory=3;body.classList.remove('guest')
  show('finish',photo()+paper('NEXT FRIDAY · A NOTE FROM ÉTOILE','“I found our seats!”',`<p id="lastNote"></p>${ticket()}<p id="lastLine"></p>`,action('editAgain','Rewrite',true)+action('backMap',places?'Village':'Map',true)+action('again','Start over',true)+action('nextB','B · One last photo')))
  $('lastNote').textContent='You wrote, “'+lines[2]+'”'
  $('lastLine').textContent=lines[3]
  on('editAgain',()=>{memory=-1;trip.setView(...receivedView);compose()});on('again',restart);on('backMap',map);on('nextB',garden)
 }
 return {get busy(){return !!stage},get guest(){return memory>=0},get visiting(){return memory===0},
  get bagNote(){return memory>=0?lines[2]:bagNote},get note(){return memory>=0?message:note},
  delivery,shop,seats,close,reset,tone,nextMemory,show}
}
