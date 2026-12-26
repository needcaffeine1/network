import {arrangements} from './florist.js'
import {firstName,pickup} from './posy-text.js'
import {paintPosy} from './posy-art.js'
import {envelope} from './friday-art.js'
const $=id=>document.getElementById(id)
const pi=Math.PI
const paperCanvas='<canvas class="posyArt" width="630" height="825" aria-hidden="true"></canvas>'
const surface='<div class="atelierBack toned"></div><div class="counterTop toned" aria-hidden="true"></div>'
const ordinals=['First','Second','Third','Fourth']
export function flowers({show,guest,clue,take,still,view,selection=-1}){
 const recipient=guest?'Étoile':firstName
 const names=['Querencia','Luna',recipient,guest?firstName:'Étoile']
 const list=arrangements(guest).map(({dye,index})=>({index,dye,name:names[dye],own:dye===2,checked:false}))
 let current=null,redraw=()=>{},raf=0,active=false
 function clear(){cancelAnimationFrame(raf);active=false;redraw=()=>{}}
 function shelf(focus=-1){
  clear();current=null
  show('flowers',surface+`
   <div class="flowerLead"><small>AZAHAR　·　${recipient}’s bouquet</small>
    <h2 id="flowerClue"></h2><p>Pick up a bouquet.</p></div>
   <div class="posies">${list.map((p,i)=>`<button class="bunch" aria-label="${ordinals[i]} bouquet${p.checked?', '+p.name:''}">
    ${paperCanvas}${p.checked?'<span class="remembered">'+p.name+'</span>':''}</button>`).join('')}</div>`,true)
  $('flowerClue').textContent=guest?clue:pickup
  const choices=[...document.querySelectorAll('.posies button')]
  redraw=()=>choices.forEach((b,i)=>paintPosy(b.querySelector('canvas'),list[i],0,view()))
  redraw()
  choices.forEach((b,i)=>b.onclick=()=>lift(i))
  if(focus>=0)choices[focus].focus({preventScroll:true})
 }
 function lift(i){
  clear()
  current=list[i]
  let angle=0,drag=null
  show('inspect',surface+`
   <div class="focusWrap">
    <div class="turnSpace">
     <div class="rotor" id="rotor" tabindex="0" role="group" aria-label="Turn the bouquet with the left or right key." aria-describedby="turnHint">
      ${paperCanvas}
      ${current.own?`<button id="pluck" hidden aria-label="Take the invitation and ticket"><span class="ticketEdge">CINÉMA</span>${envelope}</button>`:''}
     </div>
    </div>
    <div class="readingTag">
     <small>AZAHAR　·　${recipient}’s bouquet</small>
     <div aria-live="polite"><h2 id="turnTitle"></h2><p id="turnHint"></p></div>
     <div class="turnActions"><button class="solid" id="turn"></button><button class="bare" id="lower">Put down</button></div>
    </div>
   </div>`,true)
  active=true
  const rotor=$('rotor'),canvas=rotor.querySelector('canvas'),button=$('turn'),letter=$('pluck')
  canvas.width=840;canvas.height=1100
  const isBack=()=>Math.cos(angle)<-.82
  function describe(){
   const back=isBack()
   if(back)current.checked=true
   $('turnTitle').textContent=back?current.name+'’s bouquet':current.checked?'Here’s the ribbon.':'Whose bouquet is this?'
   $('turnHint').textContent=back?(current.own?'Take the envelope from the flowers.' : 'Put the bouquet back when you’re ready.'):'Drag sideways or turn it over to read the tag.'
   button.textContent=back?'Show front':'Turn over'

  }
  redraw=()=>{
   paintPosy(canvas,current,angle,view())
   const cs=-Math.cos(angle)
   if(letter){
    letter.hidden=cs<=.06
    letter.style.transform='translateX('+(-Math.sin(angle)*51)+'%) scaleX('+Math.max(.02,cs)+') rotate(-9deg)'
    letter.disabled=!isBack()||!!drag
    letter.style.pointerEvents=letter.disabled?'none':'auto'
   }
  }
  function settle(to){
   cancelAnimationFrame(raf)
   const from=angle,started=performance.now()
   function tick(now){
    if(!active)return
    const t=still()?1:Math.min(1,(now-started)/Math.max(110,Math.abs(to-from)*155))
    angle=from+(to-from)*(.5-.5*Math.cos(t*pi))
    redraw()
    if(t<1)raf=requestAnimationFrame(tick)
    else{angle=to%(pi*2);describe()}
   }
   tick(started)
  }
  function flip(direction=1){
   if(drag)return
   settle((Math.round(angle/pi)+direction)*pi)
  }
  function lower(){shelf(i)}
  button.onclick=()=>flip()
  $('lower').onclick=lower
  rotor.onkeydown=e=>{
   if(e.target!==rotor||e.repeat)return
   if(e.key==='Escape'){lower();return}
   if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){e.preventDefault();flip(e.key==='ArrowLeft'?-1:1)}
  }
  rotor.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary||e.target.closest('button'))return
   cancelAnimationFrame(raf)
   rotor.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,a:angle,w:rotor.clientWidth,moved:false}
   rotor.classList.add('held')
  }
  rotor.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x
   if(Math.abs(dx)<4&&!drag.moved)return
   drag.moved=true;angle=drag.a+dx/(drag.w*.64)*pi
   cancelAnimationFrame(raf);raf=requestAnimationFrame(redraw)
  }
  const release=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const {a,moved}=drag
   drag=null;rotor.classList.remove('held')
   if(!moved&&e.type==='pointerup'){flip();return}
   const diff=(angle-a)/pi
   let dest=Math.round(angle/pi)
   if(Math.abs(diff)>.22&&Math.abs(diff)<.5)dest=Math.round(a/pi)+Math.sign(diff)
   settle(dest*pi)
  }
  rotor.onpointerup=rotor.onpointercancel=rotor.onlostpointercapture=release
  if(letter)letter.onclick=()=>{
   if(!isBack()||!current.checked||drag)return
   clear();take()
  }
  describe();redraw();rotor.focus({preventScroll:true})
 }
 if(selection>=0)lift(selection);else shelf()
 return {clear,redraw:()=>redraw()}
}
