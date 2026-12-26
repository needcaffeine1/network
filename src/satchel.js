import {matrix} from './vision.js'
const bag=document.createElement('dialog')
bag.id='satchelView'
bag.setAttribute('aria-labelledby','bagTitle')
document.body.append(bag)
const get=id=>bag.querySelector('#'+id)
export function openBag({parcel,tickets,shared},story,letter,view){
 const ink=matrix(...view)
 const values=[0,3,6].map(i=>ink.slice(i,i+3).join(' ')+' 0 0').join(' ')+' 0 0 0 1 0'
 const items=[]
 if(story>=0)items.push({label:'Letter · '+'ABCDE'[story],art:'<i class="folded"></i>',note:letter})
 if(tickets)items.push({label:shared?'My cinema ticket':'Cinema tickets',art:tickets,note:shared?'Luna has the other ticket.':''})
 else if(parcel)items.push(parcel)
 if(story===0&&!document.getElementById('kept').hidden)
  items.push({label:'Cinema ticket',art:'<span class="littleStub">FRI · 7 PM</span>',ticket:true})
 bag.innerHTML=`<svg width="0" height="0" style="position:absolute"><defs><filter id="bagInk" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="${values}"/></filter></defs></svg>
 <form method="dialog"><button aria-label="Close bag">×</button></form>
 <header><i class="bagPainting"></i><div><small>FRIDAY IN THE SQUARE</small><h2 id="bagTitle">In my bag</h2></div></header>
 <div id="bagShelf"></div><div id="study" hidden><div id="largeItem"></div><p id="itemNote"></p><button id="putBack">Back to bag</button></div>`
 const shelf=get('bagShelf'),study=get('study')
 if(!items.length)shelf.textContent='There is room for something small.'
 for(const item of items){
  const button=document.createElement('button')
  button.innerHTML='<span class="bagObject" aria-hidden="true">'+item.art+'</span><span></span>'
  button.lastElementChild.textContent=item.label
  button.onclick=()=>{
   if(item.ticket){document.getElementById('kept').click();return}
   shelf.hidden=true;study.hidden=false
   get('largeItem').innerHTML=item.contents?'<span class="receipt">'+item.contents+'</span>':item.art
   get('itemNote').textContent=item.note||item.label
   get('putBack').onclick=()=>{study.hidden=true;shelf.hidden=false;get('largeItem').replaceChildren();button.focus()}
   get('putBack').focus()
  }
  shelf.append(button)
 }
 bag.onclose=()=>bag.replaceChildren()
 bag.showModal()
}
