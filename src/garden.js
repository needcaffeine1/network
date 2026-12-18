import {$,button,label} from './story-ui.js'
const view='<div class="gardenView toned"></div>'
const charger=(i,live)=>`<button class="dock" id="dock${i}" aria-label="${i?'Right':'Left'} charger"><span class="dockArt toned"></span><span class="light toned ${live?'live':''}"></span><span class="status" hidden>${live?'<svg class="bolt" viewBox="0 0 16 22" aria-hidden="true"><path d="M8 1H14L9 9H15L3 21L6 12H1Z" fill="currentColor"/></svg>Charging':'× No power'}</span></button>`
const frames=[
 ['Goose Fountain','The fountain, framed by the shop door.','63% 44%','240%'],
 ['The florist','A fresh bouquet for tonight.','6% 38%','190%'],
 ['The messenger','Look who brought the mail.','61% 81%','280%']
]
export function gardenStory({intro,film,note,travel,end,places}){
 const live=places?.live??(Math.random()<.5?0:1)
 let dock=places?.dock??-1,shot=0,labels=false,charged=false,print=''
 const subjects=places?[
  ['Goose Fountain','The little boat at Goose Fountain.','47% 57%','270%'],
  ['The florist','Under the red awning.','57% 46%','265%'],
  ['The postman','A letter for you.','6% 78%','330%']]:frames
 const camera='<span class="cameraArt"></span>'
 intro(1,'THE GARDEN',camera,'“Brume, could you take a photo from the flower shop before the film? My camera’s nearly flat. There’s a charging table in the garden.”<br><i>Luna</i>','Garden',()=>station(false))
 function station(review){
  film.show('charging',`<div class="gardenBack toned"></div><div class="counterTop toned"></div>
   <div class="stationTop"><small>${review?label:'THE GARDEN　·　BATTERY 8%'}</small>
   <h2>${review?'Look back at the charging table':'Which battery will you take?'}</h2>
   <p>Green means charging. Red means no power.</p></div>
   <div class="dockRow">${charger(0,live===0)}${charger(1,live===1)}</div>
   <div class="stationBottom"><p id="feedback" role="status"></p><div class="ends">
   ${review?button('labels','Add labels',true):''}${button('waitCharge',review?(print?'Back to the print':'Charge and try again'):'Wait, then take the battery')}</div></div>`,true)
  function paint(){
   document.querySelectorAll('.dock').forEach((el,i)=>{
    el.classList.toggle('picked',i===dock)
    el.querySelector('.status').hidden=!labels
    el.setAttribute('aria-label',(i?'Right':'Left')+' charger'+(labels?(i===live?', charging':', no power'):''))
    el.setAttribute('aria-pressed',String(i===dock))
   })
   $('feedback').textContent=dock<0?'Choose a charger.':(dock?'Right':'Left')+' charger selected.'
   if(review){
    $('labels').textContent=labels?'Hide labels':'Add labels'
    $('labels').setAttribute('aria-pressed',String(labels))
   }
   $('waitCharge').disabled=dock<0
  }
  if(review)$('labels').onclick=()=>{labels=!labels;paint()}
  for(let i=0;i<2;i++)$('dock'+i).onclick=()=>{dock=i;paint()}
  $('waitCharge').onclick=()=>{
   if(print)return places?.walkTo?travel('Garden','Florist',preview):preview()
   if(review&&dock!==live){$('feedback').textContent='No power here. Try the other charger.';return}
   charged=dock===live
   if(places){
    places.dock=dock
    places.parcel={art:camera,label:'Camera · '+(dock?'right':'left')+' battery'}
   }
   if(review&&places)return travel('Garden','Florist',compose)
   if(review)return note('flowers','BACK AT THE FLORIST','Ready for another shot.',camera+'<p class="battery">100%　·　Ready</p>',[['Frame the photo',compose]])
   note(places?'gardenTable':'plaza','A LITTLE LATER','The afternoon slips by.',camera+'<p>You take the battery from the '+(dock?'right':'left')+' charger and slide it into Luna’s camera.</p>',[['Walk to the florist',()=>travel('Garden','Florist',compose)]])
  }
  paint()
 }
 function compose(){
  film.show('cameraScene',view+`<div class="viewfinder"><small>AZAHAR　·　THROUGH THE LENS</small><h2>Pick a view for Luna.</h2>
   <div class="print toned" role="img" id="frame"></div>
   <div class="subjects">${subjects.map(([t],i)=>`<button id="subject${i}">${t}</button>`).join('')}</div>
   ${button('shutter','Take the photo')}</div>`,true)
  function select(i){
   shot=i
   const [name,,position,size]=subjects[i]
   if(places)$('frame').className='print toned '+['fountain','shopkeeper','postman'][i]
   $('frame').style.backgroundPosition=position;$('frame').style.backgroundSize=size
   $('frame').setAttribute('aria-label',name)
   subjects.forEach((f,k)=>$('subject'+k).setAttribute('aria-pressed',String(k===i)))
  }
  frames.forEach((f,i)=>$('subject'+i).onclick=()=>select(i))
  select(shot)
  $('shutter').onclick=()=>{
   if(!charged)return note('flowers','AT THE FLOWER SHOP','“Oh… I thought it was charging.”',camera+'<p class="battery">0%　·　Battery empty</p><p>The screen goes dark before the shutter clicks.</p>',[['A Little Change',()=>places?.walkTo?travel('Florist','Garden',()=>station(true)):station(true)]])
   const [,caption,position,size]=subjects[shot]
   print=`<figure class="snapshot"><div class="print toned ${places?['fountain','shopkeeper','postman'][shot]:''}" style="background-position:${position};background-size:${size}"></div><figcaption>${caption}</figcaption></figure>`
   preview()
  }
 }
 function preview(){
  if(places)places.parcel={art:print,label:subjects[shot][0]+' · one print'}
  note('flowers','AT THE FLOWER SHOP','A print for Luna',print,[['Retake',compose],['A Little Change',()=>places?.walkTo?travel('Florist','Garden',()=>station(true)):station(true)],['Take it to Luna',()=>travel('Florist','Cinema',()=>end(1,'“I’ll keep this one.”',print+'<p>Luna slips your photo into her bag just as the lights go down.</p>'))]],true)
 }
}
