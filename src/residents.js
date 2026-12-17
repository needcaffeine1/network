// Coordinates are percentages of the original 3:2 book spread, measured at the feet.
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const cast = {
  brume: {poses:[0,1,2,1], rest:3, offset:35},
  luna: {poses:[4,5], rest:6, offset:47},
  usher: {rest:7, offset:34},
  postman: {poses:[0,1,2,3], rest:1, offset:50}
}
export function actor(scene, name, x, y, height, facing=1){
  const model=cast[name]
  const body=document.createElement('div')
  body.className='villager '+name
  body.dataset.arrival='0'
  body.setAttribute('aria-hidden','true')
  body.style.cssText='left:'+x+'%;top:'+y+'%;height:'+height+'%;--face:'+facing
  const art=document.createElement('i')
  body.append(art)
  scene.append(body)
  function pose(index,offset=50){
    art.style.backgroundPosition=(index%4)*100/3+'% '+(index>=4?'100%':'0%')
    art.style.left=(50-offset)*facing+'%'
  }
  pose(model.rest,model.offset)
  function walk(tx,ty,ms,delay=0,leave=false){
    const end=()=>{body.classList.remove('isWalking');body.style.left=tx+'%';body.style.top=ty+'%';pose(model.rest,model.offset);if(leave)body.remove()}
    if(reduced()){end();return}
    body.dataset.arrival=String(performance.now()+ms+delay)
    body.classList.add('isWalking')
    const steps=Math.max(2,Math.round(ms/165))
    const start=performance.now()+delay
    function draw(now){
      if(!body.isConnected)return
      const t=Math.max(0,Math.min(1,(now-start)/ms))
      if(t>=1){end();return}
      if(now>=start){
        const frame=Math.floor(t*steps)
        pose(model.poses[frame%model.poses.length])
        body.style.left=x+(tx-x)*t+'%'
        body.style.top=y+(ty-y)*t+'%'
        if(leave)body.style.opacity=Math.min(1,(1-t)*5)
      }
      requestAnimationFrame(draw)
    }
    requestAnimationFrame(draw)
  }
  return {body,walk}
}
export function clearSquare(scene,who){
  const layer=document.createElement('img')
  layer.src='places/after.webp'
  layer.alt=''
  layer.className='quietSquare '+who
  scene.append(layer)
}
function detail(scene,cls,x,y){
  const element=document.createElement('i')
  element.className='detail '+cls
  element.setAttribute('aria-hidden','true')
  element.style.left=x+'%';element.style.top=y+'%'
  scene.append(element)
  return element
}
export function scenery(scene,i){
  if(i===0){
    detail(scene,'ripple',53.5,60)
    detail(scene,'ripple second',43.4,61.5)
  }
  if(i===2){
    for(let n=0;n<6;n++){
      const drop=detail(scene,'water',25.3,67.3)
      drop.style.setProperty('--dx',(n%3+1)*115+'%')
      drop.style.animationDelay=-n*.13+'s'
    }
  }
  if(i===3){
    for(const x of [29.5,31,74,75.5])detail(scene,'steam',x,61).style.animationDelay=-x+'s'
  }
  if(i===5)actor(scene,'usher',19.7,82,31)
}
export function spectator(chair,n){
  const head=document.createElement('span')
  head.className='patron'
  head.style.backgroundPosition=n*100/3+'% 95%'
  chair.append(head)
}
// Name, centre, size and local lines. The people painted into the original
// spreads remain in place, so the same small figures are also touch targets.
const voices=[
 [
  ['Postman',16,71,11,29,'I’ve got a letter for Brume. See the little daisy on the seal?',0],
  ['Luna',67,69,12,27,'Brume! Have you got a minute? I could use a hand.','luna'],
  ['Boat builder',40,58,8,14,'One more puff and my boat will make it to the goose.'],
  ['Flower seller',20,47,9,15,'Just past the roses. Look for the red awning.',1,'florist'],
  ['Projectionist',87,41,8,19,'I’m hanging the last few lights. The first film starts at seven.',5,'theatre']
 ],
 [
  ['Florist',56,47,13,18,'I tied the ribbons this morning. There’s a name on the back of each tag.',0],
  ['Customer',10,64,13,47,'If you stand by my bicycle, you can see the fountain through the door.']
 ],
 [
  ['Gardener',17,68,18,33,'Mind the roses! The charging table’s just across the path.',1],
  ['Reader',28,45,14,15,'The shade reaches this bench just as I open my book.']
 ],
 [
  ['Barista',65,41,10,15,'Two jellies fit in one little bag. Which ones would you like?',3],
  ['The girl',70,66,9,24,'He waits under the table every time I order a biscuit.'],
  ['Newspaper reader',16,64,12,28,'The cinema listings are on the back page.']
 ],
 [
  ['Bookseller',30,66,14,36,'The window desk is free. You’ll find the pencils in a cup by the shutters.',4],
  ['Ginger cat',42,76,8,17,'Prrr…']
 ],
 [
  ['Ticket clerk',13,50,8,17,'Take a look at the seating plan. There are three rows of six.',2],
  ['Usher',20,66,10,31,'Tickets, please. Keep the aisle clear for the latecomers.']
 ],
 [
  ['Étoile',70,52,11,29,'Brume! Come up the steps. Did you find something at the bookshop?',4]
 ]
]
const replies=['Read the letter','Check the chargers','Choose two seats','Order at the counter','Choose a book']
export function neighbours(scene,index,{begin,direct,browse,visit}){
  const host=document.getElementById('framePage')
  let opened=null
  function close(){
    host.querySelector('.conversation')?.remove()
    opened?.setAttribute('aria-expanded','false')
    opened=null
  }
  const talkers=voices[index]
  function speak(person,button){
    if(opened===button){close();return}
    close()
    const [name,x,y,w,h,line,task,location]=person
    opened=button
    button.setAttribute('aria-expanded','true')
    const bubble=document.createElement('aside')
    bubble.className='conversation'
    bubble.setAttribute('aria-label',name)
    bubble.style.left=x<50?'auto':'3%'
    bubble.style.right=x<50?'3%':'auto'
    bubble.style.top=y>57?'6%':'auto'
    bubble.style.bottom=y>57?'auto':'6%'
    const title=document.createElement('b'),words=document.createElement('p')
    title.textContent=name
    words.textContent=line
    bubble.append(title,words)
    function choice(label,fn,cls=''){
      const b=document.createElement('button');b.className=cls;b.textContent=label
      b.onclick=()=>{close();fn()};bubble.append(b)
      return b
    }
    const dismiss=choice('×',()=>button.focus({preventScroll:true}),'dismissLine')
    dismiss.setAttribute('aria-label','Close conversation')
    if(task==='luna'){
      for(const [n,label] of [[1,'A photo'],[2,'Two tickets'],[3,'A snack']])choice(label,()=>begin(n))
    }else if(location)choice(task===1?'Visit the florist':'Visit the cinema',()=>browse(task))
    else if(task!==undefined){
      const label=index===1?'See the bouquets':index===6?'Say hello':replies[task]
      choice(label,()=>index===6?visit():index?direct(task):begin(task))
    }
    host.append(bubble)
    if(name==='Ginger cat'){
      const purr=detail(scene,'purr',44,67)
      if(!reduced())purr.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-110%)',opacity:0}],{duration:1100}).onfinish=()=>purr.remove()
      else purr.remove()
    }
    dismiss.focus({preventScroll:true})
    bubble.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();dismiss.click()}}
  }
  talkers.forEach((person,j)=>{
    const [name,x,y,w,h]=person
    const b=document.createElement('button')
    b.className='neighbour'
    b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
    b.setAttribute('aria-expanded','false')
    b.setAttribute('aria-label','Talk to '+name)
    b.dataset.name=name
    if(j===0||name==='Luna')b.classList.add('inviting')
    b.onclick=()=>speak(person,b)
    scene.append(b)
  })
}

// A transition belongs to its current spread. A page change cancels its callback.
export function passAlong(scene,art,from,to,width,done,delay=0,duration=680){
  if(reduced())return done()
  const item=document.createElement('div')
  item.className='inTransit'
  item.style.width=width+'%'
  if(delay)item.style.opacity='0'
  item.innerHTML=art
  scene.append(item)
  const key=(x,y,rotate)=>({opacity:1,left:x+'%',top:y+'%',transform:'translate(-50%,-50%) rotate('+rotate+'deg)'})
  const path=[key(...from,-8),key((from[0]+to[0])/2,Math.min(from[1],to[1])-5,4),key(...to,10)]
  const motion=item.animate(path,{duration,delay,easing:'ease-in-out',fill:'both'})
  if(delay)motion.effect.updateTiming({fill:'forwards'})
  motion.onfinish=()=>{
    if(!item.isConnected)return
    item.remove();done()
  }
}
export function letterDelivery(scene,open){
  if(reduced())return open()
  clearSquare(scene,'mail')
  actor(scene,'postman',16,87,29,-1).walk(-3,87,1120,0,true)
  passAlong(scene,'<i class="folded"></i>',[22,69],[50,59],9,open,0,1080)
}
