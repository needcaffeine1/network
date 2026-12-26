// Short, locally recorded-in-code paper, latch and projector noises. No music.
let enabled=true
const paper=new Audio('paper.wav'),latch=new Audio('latch.wav'),reel=new Audio('projector.wav')
reel.loop=true
for(const sound of [paper,latch,reel])sound.volume=.22
function play(sound){
 if(!enabled||document.hidden)return
 sound.currentTime=0
 sound.play().catch(()=>{})
}
const control=document.createElement('button')
control.id='foley';control.type='button';control.textContent='Sound on';control.setAttribute('aria-pressed','true')
document.querySelector('#sheet').append(control)
control.onclick=()=>{
 enabled=!enabled;control.textContent=enabled?'Sound on':'Sound off'
 control.setAttribute('aria-pressed',String(enabled));sync()
}
function sync(){
 if(enabled&&!document.hidden&&document.querySelector('#friday.reel .projection'))play(reel)
 else reel.pause()
}
document.addEventListener('visibilitychange',sync)
new MutationObserver(sync).observe(document.querySelector('#friday'),{childList:true})
document.addEventListener('click',event=>{
 const b=event.target.closest('button')
 if(!b)return
 if(b.id==='doorAction'||b.id==='leaveRoom')play(latch)
 else if(b.matches('#send,#noteBtn,#receive,#goShop,#inviteFriend,#unfold,#lower,#continueWalk,#turn,#giveBook,.deliveryText button'))play(paper)
})
