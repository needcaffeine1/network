import {$,button,label} from './story-ui.js'
const view='<div class="gardenView toned"></div>'
const charger=(i,live)=>`<button class="dock" id="dock${i}" aria-label="${i?'Right':'Left'} charger"><span class="dockArt toned"></span><span class="light toned ${live?'live':''}"></span><span class="status" hidden>${live?'<svg class="bolt" viewBox="0 0 16 22" aria-hidden="true"><path d="M8 1H14L9 9H15L3 21L6 12H1Z" fill="currentColor"/></svg>':'×'}</span></button>`
const frames=[
 ['Goose Fountain','The fountain, framed by the shop door.','63% 44%','240%'],
 ['The florist','A fresh bouquet for tonight.','6% 38%','190%'],
 ['The messenger','Look who brought the mail.','61% 81%','280%']
]
export function gardenStory({intro,film,note,travel,end,places}){
 const live=places?.live??(Math.random()<.5?0:1)
 let dock=places?.dock??-1,shot=-1,labels=false,charged=false,print=''
 const walking=!!places?.walkTo
 const back=walking?button('backGarden','Back to garden',true):''
 function bindBack(){
  if(walking)$('backGarden').onclick=()=>window.walkBridge.exit()
 }
 const subjects=walking?[
  ['Rose arch','Looking back through the rose arch.','center','cover'],
  ['West bed','The west bed in bloom.','center','cover'],
  ['East bed','The flowers beside the path.','center','cover']]:places?[
  ['Goose Fountain','The little boat at Goose Fountain.','47% 57%','270%'],
  ['The florist','Under the red awning.','57% 46%','265%'],
  ['The postman','A letter for you.','6% 78%','330%']]:frames
 const camera='<span class="cameraArt"></span>'
 intro(1,'THE GARDEN',camera,walking?'“The roses have finally bloomed. Could you take a photo before the film? My camera’s nearly flat. At the table inside the arch, take the battery with the green light.”<br><i>Luna</i>':'“Brume, could you take a photo from the flower shop before the film? My camera’s nearly flat. There’s a charging table in the garden.”<br><i>Luna</i>','Garden',()=>station(false))
 function station(review){
  film.show('charging',`<div class="gardenBack toned"></div><div class="counterTop toned"></div>
   <div class="stationTop"><small>${review?label:'THE GARDEN　·　BATTERY 8%'}</small>
   <h2>${review?'Look back at the charging table':'Which battery will you take?'}</h2>
   <p>${review?'Have another look at the lights.':'“Just take the one with the green light.”'}</p></div>
   <div class="dockRow">${charger(0,live===0)}${charger(1,live===1)}</div>
   <div class="stationBottom"><p id="feedback" role="status"></p><div class="ends">${back}
   ${review?button('labels','Add symbols',true):''}${button('waitCharge',review?(print?'Back to the print':'Charge and try again'):'Take the battery')}</div></div>`,true)
  bindBack()
  function paint(){
   document.querySelectorAll('.dock').forEach((el,i)=>{
    el.classList.toggle('picked',i===dock)
    el.querySelector('.status').hidden=!labels
    el.setAttribute('aria-label',(i?'Right':'Left')+' charger'+(labels?(i===live?', lightning symbol':', cross symbol'):''))
    el.setAttribute('aria-pressed',String(i===dock))
   })
   $('feedback').textContent=dock<0?'Choose a charger to continue.':(dock?'Right':'Left')+' charger selected.'
   if(review){
    $('labels').textContent=labels?'Hide symbols':'Add symbols'
    $('labels').setAttribute('aria-pressed',String(labels))
   }
   $('waitCharge').disabled=dock<0
  }
  if(review)$('labels').onclick=()=>{labels=!labels;paint()}
  for(let i=0;i<2;i++)$('dock'+i).onclick=()=>{dock=i;paint()}
  $('waitCharge').onclick=()=>{
   if(print)return preview()
   if(review&&dock!==live){$('feedback').textContent='The battery is still empty.';return}
   charged=dock===live
   if(places){
    places.dock=dock
    places.parcel={art:camera,label:'Camera · '+(dock?'right':'left')+' battery'}
   }
   if(review&&walking)return compose()
   if(review&&places)return travel('Garden','Florist',compose)
   if(review)return note('flowers','BACK AT THE FLORIST','Ready for another shot.',camera+'<p class="battery">100%　·　Ready</p>',[['Frame the photo',compose]])
   note(places?'gardenTable':'plaza','A LITTLE LATER','The afternoon slips by.',camera+'<p>You take the battery from the '+(dock?'right':'left')+' charger and slide it into Luna’s camera.</p>',[walking?['Frame the photo',compose]:['Walk to the florist',()=>travel('Garden','Florist',compose)]])
  }
  paint()
 }
 function compose(){
  film.show('cameraScene',view+`<div class="viewfinder"><small>AZAHAR　·　THROUGH THE LENS</small><h2>Choose a view, then take a photo.</h2>
   <div class="print toned" role="img" id="frame"></div>
   <div class="subjects">${subjects.map(([t],i)=>`<button id="subject${i}" aria-label="${t}"><span class="miniPrint toned"></span><span>${t}</span></button>`).join('')}</div>
   <div class="photoButtons">${back}<button id="shutter" class="solid"><span class="cameraArt toned" aria-hidden="true"></span>Take photo</button></div></div>`,true)
  bindBack()
  const pictures=walking&&window.walkBridge.photos
  if(pictures)document.querySelector('.gardenView').style.background='url('+pictures[0]+') center/cover'
  function select(i){
   shot=i
   $('frame').textContent=''
   $('frame').classList.remove('emptyFrame');$('shutter').disabled=false
   const [name,,position,size]=subjects[i]
   if(pictures)$('frame').style.backgroundImage='url('+pictures[i]+')'
   else if(places)$('frame').className='print toned '+['fountain','shopkeeper','postman'][i]
   $('frame').style.backgroundPosition=position;$('frame').style.backgroundSize=size
   $('frame').setAttribute('aria-label',name)
   subjects.forEach((f,k)=>$('subject'+k).setAttribute('aria-pressed',String(k===i)))
  }
  subjects.forEach(([,,position,size],i)=>{
   const thumb=$('subject'+i).firstElementChild
   thumb.style.backgroundImage=pictures?'url('+pictures[i]+')':places?'url(places/square.webp)':'url(flowers.png)'
   thumb.style.backgroundPosition=position
   thumb.style.backgroundSize=size
   $('subject'+i).onclick=()=>select(i)
  })
  if(shot>=0)select(shot)
  else{
   $('frame').style.backgroundImage='none'
   $('frame').classList.add('emptyFrame')
   $('frame').textContent='Choose a view below'
   $('frame').setAttribute('aria-label','Choose a photograph')
   $('shutter').disabled=true
  }
  $('shutter').onclick=()=>{
   if(!charged)return note(walking?'gardenTable':'flowers',walking?'ROSE GARDEN':'AT THE FLOWER SHOP','“Oh… I thought it was charging.”',camera+'<p class="battery">0%　·　Battery empty</p><p>The screen goes dark before the shutter clicks.</p>',[['A Little Change',()=>station(true)]])
   const [,caption,position,size]=subjects[shot]
   print=`<figure class="snapshot"><div class="print toned ${places?['fountain','shopkeeper','postman'][shot]:''}" style="${pictures?'background-image:url('+pictures[shot]+');':''}background-position:${position};background-size:${size}"></div><figcaption>${caption}</figcaption></figure>`
   preview()
  }
 }
 function preview(){
  if(places)places.parcel={art:print,label:subjects[shot][0]+' · one print'}
  note(walking?'gardenTable':'flowers',walking?'ROSE GARDEN':'AT THE FLOWER SHOP','A print for Luna',print,[['Retake',compose],['A Little Change',()=>station(true)],['Take it to Luna',()=>travel(walking?'Garden':'Florist','Cinema',()=>end(1,'“I’ll keep this one.”',print+'<p>Luna slips your photo into her bag just as the lights go down.</p>'))]],true)
 }
}
