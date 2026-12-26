import {postcard} from './postcards.js'
import {gardenStory} from './garden.js'
import {sweetShop} from './sweets.js'
import {bookshop} from './bookmark.js'

import {$,button,prop,backdrop} from './story-ui.js'
const title=['','One last photo','Two seats together','Something sweet','A little bookmark']
export function episodes(context){
 const {film,travel,begin,home,map,places}=context
 function note(place,tag,heading,content,actions,tune=false){
  film.show('storyNote',backdrop(place)+`<article class="letterCard"><small>${tag}</small><h2>${heading}</h2>${content}<div class="ends">${actions.map(([name],i)=>button('act'+i,name,i<actions.length-1)).join('')}</div></article>`,tune)
  actions.forEach(([,fn],i)=>$('act'+i).onclick=fn)
 }
 function intro(i,where,object,request,destination,arrive){
  note('plaza','ABCDE'[i]+'　·　'+where,title[i],`<div class="keepsake toned">${object}</div><p>${request}</p>`,[['Walk to the '+destination.toLowerCase(),()=>travel('Square',destination,arrive)]])
 }
 function end(i,heading,content,more=[]){
  const conclude=()=>afterFilm(i,heading,content,more)
  if(i===2)return film.doubleBill(()=>note('filmNight','AFTER THE SECOND FILM','“Same seats next Friday?”',
   tickets(places?.issued||[])+ '<p>Luna slips the two tickets into her bag. “I’m glad we got to sit together this time.”</p>',
   [['Read Luna’s letter',conclude]]))
  if(i===4||!places?.walkTo)return conclude()
  note('filmNight','SEVEN O’CLOCK · THE SQUARE',heading,content,[['Watch with Luna',()=>film.doubleBill(conclude)]])
 }
 function afterFilm(i,heading,content,more){
  const sample=i===1?'<span class="light live"></span> <span class="light"></span>':i===2?'<span class="seatKey"><i class="ink0"></i><i class="ink1"></i></span>':i===3?'<span class="dish">'+[0,50,100].map(v=>'<i class="delight" style="--col:'+v+'%"></i>').join('')+'</span>':''
  note(i===4?'tower':'filmNight','SATURDAY MORNING · A LETTER','A note from '+(i===4?'Étoile':'Luna'),(i===4?content:'')+postcard(i,sample),
    [...more,[places?'Village':'Map',map],['Play again',()=>begin(i)],i===4?['All stories',home]:['ABCDE'[i+1]+' · '+title[i+1],()=>begin(i+1)]])
 }
 const shared={...context,note,intro:context.intro||intro,end}
 return [null,()=>gardenStory(shared),()=>cinema(shared),()=>sweetShop(shared),()=>bookshop(shared)]
}

const sold=new Set([0,3,5,7,10,13,14,17])
const seat=i=>'ABC'[Math.floor(i/6)]+(i%6+1)
const neighbours=pair=>Math.abs(pair[0]-pair[1])===1&&Math.floor(pair[0]/6)===Math.floor(pair[1]/6)
function allocate(requested){
 // Honour every free seat first. A sold seat can only be replaced by a
 // spare in its row and never displaces the other requested seat.
 const taken=new Set([...sold,...requested])
 return requested.map(i=>{
  if(!sold.has(i))return i
  const row=6*Math.floor(i/6)
  const next=Array.from({length:6},(_,j)=>row+j).filter(j=>!taken.has(j)).sort((a,b)=>Math.abs(a-i)-Math.abs(b-i))[0]
  taken.add(next);return next
 })
}
const tickets=pair=>`<div class="pair">${pair.map(i=>`<div class="stub"><div><small>OPEN-AIR CINEMA</small><b>Goose Fountain</b><span>FRI　·　7 PM</span></div><strong>${seat(i)}</strong></div>`).join('')}</div>`
function cinema({intro,film,note,travel,end,places}){
 let chosen=[],issued=[],marks=false
 intro(2,'THE BOX OFFICE',prop('booth'),'“Last time we sat three rows apart! Could you get us two seats together? The green ones are free. I’ll wait for you in the square.”<br><i>Luna</i>','Box office',()=>office(false))
 function office(review){
  film.show('tableScene',backdrop('screenDay')+`<article class="letterCard boothPage">
    <small>${review?'BACK AT THE TICKET WINDOW':'TICKET WINDOW　·　FRIDAY AT SEVEN'}</small>
    <h2>${review?'Try the seating plan again':'Pick two seats for the film'}</h2>
    <div class="seatKey"></div>
    <div class="screenLine">SCREEN</div>
    <div class="seatPlan">${Array.from({length:18},(_,i)=>`<button class="chair" data-chair="${i}"><i class="toned"></i><span>${seat(i)}</span></button>`).join('')}</div>
    <p id="requested" role="status"></p>
    <p class="fineprint">If a seat is taken, the clerk will give you the nearest free seat in that row.</p>
    <div class="ends">${review?button('showMarks','Add symbols',true):''}${button('clearSeats','Clear',true)}${button('reserve',review?'Check seats':'Collect tickets')}</div></article>`,true)
  function paint(){
   const symbols=['○','×','✓']
   const text=['Available','Reserved','Selected']
   document.querySelector('.seatKey').innerHTML=marks?text.map((t,i)=>`<span><i class="ink${i} toned">${marks?symbols[i]:''}</i>${t}</span>`).join(''):'“The green seats are free. The red ones are taken.”'
   document.querySelectorAll('[data-chair]').forEach((b,i)=>{
    const status=chosen.includes(i)?2:sold.has(i)?1:0
    b.firstChild.className='toned ink'+status
    b.firstChild.textContent=marks?symbols[status]:''
    b.setAttribute('aria-label','Seat '+seat(i)+(marks?', '+['circle','cross','tick'][status]:''))
    b.setAttribute('aria-pressed',String(status===2))
   })
   $('requested').textContent=chosen.length?'Your request　'+chosen.map(seat).join('  ·  '):'Choose two places side by side.'
   $('reserve').disabled=chosen.length!==2
   $('clearSeats').disabled=!chosen.length
   if(review){
    $('showMarks').textContent=marks?'Hide symbols':'Add symbols'
    $('showMarks').setAttribute('aria-pressed',String(marks))
   }
  }
  document.querySelectorAll('[data-chair]').forEach((b,i)=>b.onclick=()=>{
   if(chosen.includes(i))chosen=chosen.filter(x=>x!==i)
   else {if(chosen.length===2)chosen.shift();chosen.push(i)}
   paint()
  })
  $('clearSeats').onclick=()=>{chosen=[];paint()}
  if(review)$('showMarks').onclick=()=>{marks=!marks;paint()}
  $('reserve').onclick=()=>{
   issued=allocate(chosen)
   if(review){
    if(neighbours(issued)){
     if(!places?.walkTo)return sit()
     places.issued=issued.slice()
     return travel('Box office','Gate',sit)
    }
    $('requested').textContent=issued.map(seat).join(' and ')+' are apart.'
    return
   }
   if(places){
    places.issued=issued.slice()
    places.parcel={art:'<span class="littleStub">ADMIT TWO</span>',label:'Two cinema tickets'}
    return travel('Box office','Square',meet)
   }
   note('screenDay','FRIDAY　·　ADMIT TWO','Two tickets, please.','<div class="ticketWallet toned"><i class="folded"></i></div><p>“Luna said she’d wait by the entrance to the square.”</p>',[['Go to Luna',()=>travel('Box office','Square',meet)]])
  }
  paint()
 }
 function meet(){
  if(places)return places.meet(()=>travel('Square','Cinema',discover))
  note('plaza','BACK IN THE SQUARE','“There you are!”','<div class="walkers toned"></div><p>Luna takes one of the tickets. “Let’s get there before the lights go down.”</p>',[['Walk together',()=>travel('Square','Cinema',discover)]])
 }
 function discover(){
  const together=neighbours(issued),changed=issued.some((n,i)=>n!==chosen[i])
  const detail=changed?'You asked for '+chosen.map(seat).join(' and ')+'. The clerk replaced '+(chosen.filter(i=>sold.has(i)).length===2?'both reserved seats.':'one reserved seat.'):'These are the two seats you picked.'
  const ask=()=>{
   chosen=issued.slice()
   if(!places?.walkTo)return office(true)
   travel('Cinema','Box office',()=>office(true))
  }
  if(together)return note('filmNight','IN THE AISLE','“Here we are, side by side.”',tickets(issued)+'<p>'+detail+'</p>',[['Take our seats',sit],['Look at the seating plan again',ask]])
  // Apart: Luna asks, you answer, the tickets explain, and then you go back to the clerk.
  note('filmNight','IN THE AISLE','“Wait… aren’t we sitting together?”',tickets(issued)+'<p>Luna holds the two tickets side by side.</p>',[['“Didn’t I pick two seats together?”',()=>
   note('filmNight','IN THE AISLE','“These say '+issued.map(seat).join(' and ')+'.”',tickets(issued)+'<p>'+detail+'</p><p>“Oh… I thought '+(changed?'those seats were free':'they were next to each other')+'.”</p>',[['Ask the clerk to change our seats',ask]])]])
 }
 function sit(){
  const seated=new Set()
  film.show('tableScene',backdrop('filmNight')+`<article class="letterCard boothPage"><small>OPEN-AIR CINEMA</small><h2>Find your seats</h2>
   <div class="seatKey">${issued.map(i=>'<span class="littleStub">'+seat(i)+'</span>').join('')}</div>
   <div class="screenLine">SCREEN</div><div class="seatPlan">${Array.from({length:18},(_,i)=>`<button class="chair" data-seat-index="${i}" aria-label="Seat ${seat(i)}" aria-pressed="false"><i class="toned"></i><span>${seat(i)}</span></button>`).join('')}</div>
   <p id="seatCheck" role="status">Tap the chairs shown on your tickets.</p></article>`,true)
  $('friday').querySelectorAll('button[data-seat-index]').forEach(b=>b.onclick=()=>{
   const i=Number(b.dataset.seatIndex)
   if(!issued.includes(i)){$('seatCheck').textContent='“Someone’s sitting here.”';return}
   seated.add(i);b.setAttribute('aria-pressed','true')
   if(seated.size===2){if(places)places.issued=issued.slice();return finish()}
   $('seatCheck').textContent='One seat left to find.'
  })
 }
 function finish(){
  end(2,'“Here come the opening credits!”',tickets(issued)+'<p>Brume and Luna settle into neighbouring seats as the first film begins.</p>')
 }
}
