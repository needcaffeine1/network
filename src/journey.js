import {actor,clearSquare,passAlong} from './residents.js'
import {prop} from './story-ui.js'

const routes=[
 ['Square','Florist','Cinema'],
 ['Square','Garden','Florist','Cinema'],
 ['Square','Box office','Bench','Cinema'],
 ['Square','Café','Cinema'],
 ['Square','Bookshop','Window desk','Étoile’s house']
]
const tickets='<span class="littleStub">ADMIT ONE</span>'
const bag=prop('sack')
export function showRoute(margin,story,id,places){
  const list=document.createElement('ol')
  list.className='itinerary'
  list.setAttribute('aria-label','Story route')
  const stages=routes[story]
  const index=({Garden:1,Florist:story===1?2:1,'Box office':1,Square:2,Together:2,Café:1,Shopfront:1,Terrace:1,Bookshop:1,Desk:2,'Clock tower':3,Door:3,Cinema:stages.length-1,Bags:2,Gate:stages.length-1})[id]??0
  stages.forEach((name,i)=>{
    const li=document.createElement('li')
    if(i===index)li.setAttribute('aria-current','step')
    li.textContent=name;list.append(li)
  })
  margin.append(list)
  const item=id==='Start'?null:places.parcel
  if(item){
    const pocket=document.createElement('div')
    pocket.className='carrying'
    const icon=document.createElement('div')
    icon.className='parcel'
    icon.innerHTML=item.art
    const label=document.createElement('span')
    label.textContent=item.label
    pocket.append(icon,label)
    margin.querySelector('.pageActions').before(pocket)
  }
}
export function stageScene(scene,story,id,places){
  const brume=(x,y,h,facing=1)=>actor(scene,'brume',x,y,h,facing)
  if(id==='Fork')clearSquare(scene,'mail')
  if(id==='Square')brume(35,88,30).walk(55,84,1150)
  if(id==='Cinema'&&(story===1||story===3))actor(scene,'luna',84,89,31)
  if(id==='Gate'){
    actor(scene,'luna',44,89,30,-1).walk(33,88,790)
    brume(35,93,32,-1).walk(27,90,780)
  }
  if(id==='Clock tower'||id==='Door'){
    const lane=id==='Clock tower'
    const visitor=lane?brume(20,89,33):brume(44,85,31)
    const book=document.createElement('div')
    book.className='handBook'
    book.innerHTML=places.parcel.art
    visitor.body.append(book)
    visitor.body.classList.add('bearingGift')
    if(lane)visitor.walk(44,85,1360)
    else visitor.walk(58,68,1100)
  }
  if(id==='Shopfront'){
    const sack=document.createElement('i')
    sack.className='prop sack counterBag'
    scene.append(sack)
  }
  if(id==='Desk'){
    const book=document.createElement('div')
    book.className='chosenBook'
    book.innerHTML=places.parcel.art
    scene.append(book)
  }
}
// Keep the interaction in its original room while the objects change hands.
export function exchange(scene,margin,art,from,to,width,done){
  if(scene.classList.contains('busyCast'))return
  scene.classList.add('busyCast')
  margin.querySelectorAll('button').forEach(b=>b.disabled=true)
  const walker=scene.querySelector('.brume')
  const delay=walker?Math.max(0,Number(walker.dataset.arrival)-performance.now()):0
  if(walker?.classList.contains('bearingGift')){
    const release=()=>walker.querySelector('.handBook')?.remove()
    if(delay)setTimeout(release,delay)
    else release()
  }
  passAlong(scene,art,from,to,width,done,delay)
}
export function walkTogether(scene,margin,done){
  if(scene.classList.contains('busyCast'))return
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return done()
  scene.classList.add('busyCast')
  margin.querySelectorAll('button').forEach(b=>b.disabled=true)
  scene.querySelector('.brume')?.remove()
  clearSquare(scene,'bench')
  actor(scene,'luna',65,84,28).walk(93,86,1710,0,true)
  const companion=actor(scene,'brume',55,86,31)
  companion.walk(86,88,1740,80,true)
  const marker=document.createElement('span')
  scene.append(marker)
  setTimeout(()=>{if(marker.isConnected)done()},1820)
}
export function connect(scene,margin,story,step,places){
  const {id,next}=step
  const give=(art,start,end,size)=>exchange(scene,margin,art,start,end,size,next)
  switch(id){
    case 'Square':return give(tickets,[60,65],[66,69],6)
    case 'Together':return walkTogether(scene,margin,next)
    case 'Gate':return give(tickets+tickets,[24,70],[22,62],6)
    case 'Shopfront':
      scene.querySelector('.counterBag')?.remove()
      places.parcel={art:bag,label:'Two jellies and a juice'}
      return give(bag,[68,46],[51,76],8)
    case 'Cinema':
      if(story===1||story===3)return give(places.parcel.art,[52,84],[80,66],story===1?12:9)
      break
    case 'Door':return give(places.parcel.art,[64,48],[68,46],6)
    case 'Start':
      if(story===1){
        places.parcel={art:'<i class="cameraArt"></i>',label:'Luna’s camera'}
        return give(places.parcel.art,[65,69],[44,82],9)
      }
      break
  }
  next()
}
