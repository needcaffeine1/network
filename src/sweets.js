import {$,button,backdrop,prop} from './story-ui.js'
import {picture} from './friday-art.js'
const flavour=['Strawberry','Apple','Orange']
const fruit=[
 '<path d="M5 11Q15 6 25 11Q29 16 16 28Q2 18 5 11Z"/><path d="M15 10L9 4L15 6L21 3L19 9M10 15h1m5 5h1m2-6h1"/>',
 '<path d="M16 11C-1 3 3 28 13 27L16 26Q25 31 27 16Q27 6 16 11ZM16 10Q16 2 24 3Q23 9 16 9ZM16 9L12 4"/>',
 '<circle cx="16" cy="16" r="12"/><path d="M16 4V28M4 16H28M8 8L24 24M24 8L8 24"/>'
]
function item(k,cup=false,marks=false){
 return `<span class="treat"><i class="delight toned ${cup?'juice':''}" style="--col:${k*50}%"></i>${marks?(`<svg aria-hidden="true" viewBox="0 0 32 32">${fruit[k]}</svg>`):''}</span>`
}
function shuffled(items){
 for(let i=items.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]
 }
 return items
}
export function sweetShop({intro,film,note,travel,end,places}){
 const tray=shuffled([0,0,0,1,1,1,2,2,2]),drinks=shuffled([0,1,2])
 let picked=[],drink=-1,stamps=false,sleeves=false
 const order=()=>picked.map(i=>item(tray[i],false,stamps)).join('')+(drink>=0?item(drinks[drink],true,sleeves):'')
 const right=()=>picked.every(i=>tray[i]===0)&&drinks[drink]===1
 intro(3,'THE CAFÉ',prop('sack'),'“Could you bring me two strawberry jellies and an apple juice? The red ones are strawberry and the green ones are apple. I’ll bring the biscuits.”<br><i>Luna</i>','Café',()=>shop(false))
 function shop(review){
  film.show('tableScene',backdrop('terrace')+`<article class="letterCard sweetPage"><small>${review?'BACK AT THE CAFÉ':'CAFÉ　·　LUNA’S ORDER'}</small>
   <h2>Two jellies and a juice</h2>
   <p class="fineprint">Two strawberry jellies and an apple juice. <br>“Red for strawberry, green for apple, orange for orange.”</p>
   ${review?'<div class="ends aids">'+button('stamps','Fruit stamps',true)+button('sleeves','Cup sleeves',true)+'</div>':''}
   <div class="shopTray">
    <div class="candyGrid">${tray.map((_,i)=>`<button data-sweet="${i}"></button>`).join('')}</div>
    <div class="cupTray"><div class="cupRow">${drinks.map((_,i)=>`<button data-drink="${i}"></button>`).join('')}</div>
    <div class="packed"><button id="pack" aria-label="${review?'Check the order':'Pack the bag'}"><i class="prop sack toned"></i></button><div id="order"></div></div></div>
    <i class="prop tongs toned" id="tongs"></i>
   </div><p class="fineprint" role="status" id="orderLine"></p>
   <div class="ends">${button('empty','Start again',true)}</div></article>`,true)
  const sweet=[...document.querySelectorAll('[data-sweet]')],cups=[...document.querySelectorAll('[data-drink]')]
  function paint(){
   sweet.forEach((b,i)=>{
    b.innerHTML=item(tray[i],false,stamps)
    b.setAttribute('aria-label','Jelly '+(i+1)+(stamps?', '+flavour[tray[i]]:''))
    b.setAttribute('aria-pressed',String(picked.includes(i)))
   })
   cups.forEach((b,i)=>{
    b.innerHTML=item(drinks[i],true,sleeves)
    b.setAttribute('aria-label','Drink '+(i+1)+(sleeves?', '+flavour[drinks[i]]:''))
    b.setAttribute('aria-pressed',String(drink===i))
   })
   if(review)for(const [id,value] of Object.entries({stamps,sleeves}))$(id).setAttribute('aria-pressed',String(value))
   $('order').innerHTML=order()
   $('orderLine').textContent=picked.length+' of 2 jellies　·　'+(drink<0?'Choose a drink':picked.length===2?'Tap the bag to pack.':'1 drink selected')
   $('pack').disabled=picked.length!==2||drink<0
  }
  if(review){
   $('stamps').onclick=()=>{stamps=!stamps;paint()}
   $('sleeves').onclick=()=>{sleeves=!sleeves;paint()}
  }
  sweet.forEach((b,i)=>b.onclick=()=>{
   if(picked.includes(i))picked=picked.filter(n=>n!==i)
   else{
    if(picked.length===2)picked.shift()
    picked.push(i)
    const a=b.getBoundingClientRect(),z=$('order').getBoundingClientRect(),t=$('tongs').getBoundingClientRect()
    if(!document.body.classList.contains('stepOnly')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
     $('tongs').animate([{translate:'0 0'},{translate:(a.left+a.width/2-t.left-t.width*.23)+'px '+(a.top+a.height/2-t.top-t.height*.79)+'px',offset:.4},{translate:(z.left-t.left)+'px '+(z.top-t.top-t.height*.75)+'px',offset:.8},{translate:'0 0'}],{duration:540})
   }
   paint()
  })
  cups.forEach((b,i)=>b.onclick=()=>{drink=drink===i?-1:i;paint()})
  $('empty').onclick=()=>{picked=[];drink=-1;paint()}
  $('pack').onclick=()=>{
   if(places?.walkTo&&(!review||right()))places.parcel={art:prop('sack'),contents:order(),label:'Two jellies and a juice'}
   if(review){
    if(right())return places?.walkTo?travel('Café','Cinema',finish):finish()
    $('orderLine').textContent='The order doesn’t match yet.'
    return
   }
   if(places)return travel('Café','Shopfront',()=>places.gate(()=>travel('Shopfront','Cinema',screening)))
   note('terrace','AT THE CAFÉ','All packed.',`<div class="receipt">${order()}</div><p>You tuck the bag under your arm and ${places?'leave the terrace by the clock tower.':'take the lane past the flower shop.'}</p>`,[['Walk to the cinema',()=>travel('Café','Shopfront',()=>travel('Shopfront','Cinema',screening))]])
  }
  paint()
 }
 function screening(){
  film.show('reel','<div class="cinemaPage toned">'+picture(false)+'</div><div class="lineBox">The film begins. Luna reaches into the bag.</div>'+`<button class="shareTreats" id="taste" aria-label="Share the sweets">${order()}<span class="wordy">Share the sweets</span></button>`)
  $('taste').onclick=()=>{
   const flavours=picked.map(i=>tray[i]),other=flavours.find(k=>k!==0)
   const quote=other!==undefined?'“Oh, is this '+flavour[other].toLowerCase()+'?”':drinks[drink]!==1?'“Is this '+flavour[drinks[drink]].toLowerCase()+' juice?”':'“Strawberry! My favourite.”'
   const list=`<div class="receipt">${order()}</div>`,mix=`<p>${flavours[0]===flavours[1]?'Two '+flavour[flavours[0]].toLowerCase():flavours.map(n=>flavour[n]).join(' and ').toLowerCase().replace(/^./,s=>s.toUpperCase())} jellies. ${flavour[drinks[drink]]} juice.</p>`
   if(right())return note('filmNight','DURING THE FILM',quote,list+mix,[['Keep watching',finish],['Swap a jelly for a biscuit',()=>end(3,'“Half each?”','<p>Luna breaks a biscuit in two. You pass her a jelly as the first stars appear on screen.</p>')]])
   // A wrong flavour: Luna asks, you answer, she says what it is, and you choose to eat it or go back.
   const jelly=other!==undefined,got=jelly?flavour[other].toLowerCase():flavour[drinks[drink]].toLowerCase()+' juice',asked=jelly?'strawberry':'apple juice'
   note('filmNight','DURING THE FILM',quote,list+'<p>Luna holds '+(jelly?'the jelly':'the cup')+' up to the light of the screen.</p>',[[jelly?'“Isn’t it strawberry?”':'“Isn’t it apple?”',()=>
    note('filmNight','DURING THE FILM','“I think this '+(jelly?'one’s ':'is ')+got+'.'+(jelly&&drinks[drink]!==1?' The juice tastes different, too.':'')+'”',list+mix+'<p>“Oh… I thought I picked '+(jelly?'strawberry':'apple')+'.”</p>',[[jelly?'Eat them anyway':'Drink it anyway',()=>end(3,'“It’s fine. I like '+got+' too.”',list+'<p>Luna laughs and passes you a jelly as the little boat sails across the screen.</p>')],['Go back to the café',()=>places?.walkTo?travel('Cinema','Café',()=>shop(true)):shop(true)]])]])
  }
 }
 function finish(){end(3,'“Here, you have one.”','<div class="receipt">'+order()+'</div><p>Luna passes you a jelly as the little boat sails across the screen.</p>')}
}
