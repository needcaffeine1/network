import {$,button,prop,backdrop} from './story-ui.js'
import {matrix,color} from './vision.js'

const books=['The Little Sailboat','A Moon for Friday','The Bird Who Came Home']
const covers=['boatbook','moonbook','birdbook']
const parts=['Sky','Moon','Hills','Water','Sail','Boat']
const paints=[[49,113,183],[132,85,176],[208,68,66],[235,151,53],[225,195,79],[87,141,78],[38,144,142],[213,111,152],[134,81,54]]
const blank=[250,239,207]
const viewName=([t,n])=>n?['Protan','Deutan','Tritan'][t]+' '+n:'Original'
function tint(id,view){
 const m=matrix(...view)
 const flat=[0,3,6].map(i=>m.slice(i,i+3).join(' ')+' 0 0').join(' ')+' 0 0 0 1 0'
 return `<filter id="${id}" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="${flat}"/></filter>`
}
function skyName(rgb,view){
 const [r,g,b]=color(rgb,...view).match(/\d+/g).map(Number)
 const top=Math.max(r,g,b),d=top-Math.min(r,g,b)
 if(d<24)return 'grey'
 const h=((top===r?(g-b)/d:top===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360
 return h<16||h>=345?'red':h<41?'amber':h<72?'golden':h<158?'green':h<190?'teal':h<255?'blue':h<299?'violet':'pink'
}
function paper(inks,edit=false,view=null,id='mark'){
 const region=(i,d)=>`<path data-region="${i}" ${edit?`role="button" tabindex="0" aria-label="Colour ${parts[i].toLowerCase()}"`:''} d="${d}" fill="rgb(${paints[inks[i]]||blank})"/>`
 return `<svg viewBox="0 0 164 366" class="bookMark" ${edit?'role="group"':'role="img"'} aria-label="A sailboat under the moon">
 <defs>${view?tint(id,view):''}
 <pattern id="grain${id}" width="144" height="312" patternUnits="userSpaceOnUse"><image href="square.png" x="-1090" y="0" width="3000" height="2000"/></pattern></defs>
 <g ${view?'filter="url(#'+id+')"':''} stroke="#654328" stroke-width="1.3">
 <path d="M8 45L29 26H136L155 45V360L82 336L8 360Z" fill="#fff4d7"/>
 <circle cx="82" cy="41" r="6" fill="#af773a"/><path d="M81 39Q68 8 93 3Q116 2 84 39M80 38Q46 7 65 6Q75 6 84 38" stroke="#b55139" stroke-width="4"/>
 ${region(0,'M17 54H146V212H17Z')}
 ${region(1,'M107 68A28 28 0 1 0 129 108Q87 113 107 68Z')}
 <g fill="#fffbe4" stroke-width=".65" pointer-events="none">${[[44,90],[127,68],[62,150],[120,151],[32,131],[64,69],[103,169]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0 -6L1 -1L5 0L1 1L0 6L-1 1L-5 0L-1 -1Z"/>`).join('')}</g>
 ${region(2,'M17 182Q36 157 75 188Q96 193 116 175T146 168V221H17Z')}
 ${region(3,'M17 211Q38 215 58 211T97 211T146 211V312H17Z')}
 <g pointer-events="none" stroke-width=".9"><path d="M20 199Q37 194 65 209M95 194Q125 192 146 176M80 264V178L100 181L80 188" fill="#e9b550"/>
 <path d="M23 232l12 1m78-10h24M24 281q23 4 40-1m24 0q16 2 49-2M33 298l20 1m24-10l21 1m13 9h17M27 244h9m87 5h13" stroke="#fdf5df" stroke-width="2.2"/></g>
 ${region(4,'M77 195Q57 220 39 252L77 248ZM84 201V248L121 253Q110 225 84 201Z')}
 ${region(5,'M31 258Q75 263 130 257L113 274Q77 280 49 274Z')}
 <path d="M46 265Q82 269 118 263M52 270L60 274M58 270L65 275M65 271L72 276M25 327L82 319L138 327" fill="none" pointer-events="none"/>
 <path d="M17 54H146V312H17Z" fill="url(#grain${id})" opacity=".08" pointer-events="none"/>
 </g></svg>`
}
export function bookshop({intro,film,travel,trip,note,end,places}){
 let book=1,pencil=0,inks=Array(6).fill(-1),history=[],mine,guest
 const cover=()=>prop(covers[book])
 if(places){
   places.desk=studio
   places.parcel={art:cover(),label:books[book]}
 }
 intro(4,'THE BOOKSHOP',cover(),'Étoile’s train arrives this afternoon. Choose a story for her and tuck a hand-coloured bookmark between its pages.','Bookshop',shelf)
 function shelf(){
  film.show('tableScene',backdrop('tower')+`<article class="letterCard bookPage"><small>${places?"THE SECOND-HAND BOOKSHOP":"THE SECOND-HAND BOOKSTALL"}</small><h2>Which story would Étoile like?</h2>
   <p>“The brown one is about the moon,” says the bookseller. “Open any of them.”</p>
   <div class="bookRow">${covers.map((c,i)=>`<button aria-label="Open book ${i+1}" id="book${i}"><span class="toned">${prop(c)}</span></button>`).join('')}</div>
   <p class="fineprint">Choose a cover to read the title.</p></article>`,true)
  books.forEach((name,i)=>$('book'+i).onclick=()=>{
   book=i
   if(places)places.parcel={art:cover(),label:books[book]}
   note('tower','ON THE FIRST PAGE',name,`<div class="keepsake toned">${cover()}</div><p>“${['A boat no bigger than a leaf set off to find the sea.','The moon was still asleep when the first stars came out.','Every autumn the white bird found the same window open.'][i]}”</p>`,
   [['Other books',shelf],['Make a bookmark',places?()=>travel('Bookshop','Desk',studio):studio]],true)
  })
 }
 function studio(){
  film.show('tableScene',backdrop('tower')+`<article class="letterCard studioPage"><div class="markHolder toned">${paper(inks,true)}</div>
   <div class="pencilCase"><small>FOR ÉTOILE　·　${books[book]}</small><h2>Colour the bookmark</h2>
   <p>Pick a pencil, then touch the sky, moon, hills, water, sail or boat.</p>
   <div class="pencils">${paints.map((rgb,i)=>`<button aria-label="Pencil ${i+1}" id="pen${i}"><span class="toned" style="--lead:rgb(${rgb})"></span></button>`).join('')}</div>
   <div class="parts">${parts.map((part,i)=>`<button id="part${i}">${part}</button>`).join('')}</div>
   <p id="pencilNote" role="status" class="fineprint"></p><div class="ends">${button('undo','Undo',true)}${button('finishMark','Tuck it into the book')}</div></div></article>`,true)
  function update(){
   paints.forEach((_,i)=>$('pen'+i).setAttribute('aria-pressed',String(i===pencil)))
   document.querySelectorAll('[data-region]').forEach((part,i)=>part.setAttribute('fill','rgb('+(paints[inks[i]]||blank)+')'))
   $('undo').disabled=!history.length
   $('finishMark').disabled=!inks.some(i=>i>=0)
   $('pencilNote').textContent='Pencil '+(pencil+1)+'　·　'+(inks[0]===-1?'Try the sky first.':'Leave as much paper showing as you like.')
  }
  paints.forEach((_,i)=>$('pen'+i).onclick=()=>{pencil=i;update()})
  document.querySelectorAll('[data-region]').forEach((p,i)=>{
   p.onclick=()=>{if(inks[i]===pencil)return;history.push(inks.slice());inks[i]=pencil;update()}
   $('part'+i).onclick=()=>p.onclick()
   p.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();p.onclick()}}
  })
  $('undo').onclick=()=>{inks=history.pop();update()}
  $('finishMark').onclick=()=>{
   if(places)places.parcel={art:'<span class="giftBook">'+cover()+paper(inks)+'</span>',label:books[book]+' · bookmarked'}
   mine=trip.view;guest=mine[0]===2&&mine[1]?[1,100]:[2,95]
   note('tower',places?'THE WINDOW DESK':'ON THE WAY TO THE CLOCK TOWER',books[book],`<div class="tuckedGift toned">${cover()}${paper(inks)}</div><p>The ribbon peeks out above the pages. ${places?'Étoile is waiting at her front door, just past the clock tower.':'Étoile will be waiting by the clock.'}</p>`,[['Keep colouring',studio],['Walk to Étoile',()=>travel('Bookshop','Clock tower',meet)]])
  }
  update()
 }
 function meet(){
  const part=inks.findIndex(i=>i>=0),name=skyName(paints[inks[part]],guest)
  const subject=parts[part].toLowerCase()
  const words=part===2?'look':'looks'
  note('tower',places?'ÉTOILE　·　AT THE DOOR':'ÉTOILE　·　AT THE CLOCK TOWER',`“The ${subject} ${words} ${name} to me.”`,
   `<div class="singleMark">${paper(inks,false,guest,'firstLook')}</div><p>“What does it look like to you?”</p>`,[['Compare our views',compare]])
 }
 function compare(){
  film.show('tableScene',backdrop('tower')+`<article class="letterCard compareBook"><small>ONE BOOKMARK　·　TWO VIEWS</small><h2>“We’re looking at the same drawing.”</h2>
   <div class="sideBySide">${[mine,guest].map((v,i)=>`<div><b>${i?'Étoile':'Brume'}</b>${paper(inks,false,v,'look'+i)}<span>${viewName(v)}</span></div>`).join('')}</div>
   <p class="fineprint">Two simulated views of the same pencil marks. Individual experiences vary.</p>
   <div class="ends">${button('giveBook',places?'Leave the book with Étoile':'Give Étoile the book')}</div></article>`)
  $('giveBook').onclick=()=>end(4,places?'“I’ll start it tonight.”':'“I’ll start it on the train home.”',`<div class="tuckedGift toned">${cover()}${paper(inks)}</div><p>Étoile slips your bookmark into the first chapter of <i>${books[book]}</i>.</p>`,[['Compare again',compare]])
 }
}
