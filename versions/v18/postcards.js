import {bag} from './friday-art.js'
const letters=[
 'I kept looking for green bags until I remembered the bird on mine. I should’ve mentioned it in my note. Same seats next Friday?',
 'I put your photo on the fridge. And I’ve stuck a little lightning bolt on the charger. Now I can tell which light means it’s charging.',
 'The clerk’s marking the reserved seats with a cross now. Shall we try the front row next Friday?',
 'I asked the café to leave the fruit stamps on the jars. Could you bring the biscuits next week? I’ll get the jellies.',
 'Your bookmark is still tucked inside the first chapter. I wonder what the colours looked like when you drew that little boat.'
]
export function postcard(i,example=''){
 const writer=i===4?'Étoile':'Luna'
 const item=i===0?'<span class="seats">'+bag(0)+'</span>':example
 return '<div class="postscript"><p>Dear Brume,</p><p>'+letters[i]+'</p><p class="sign">'+writer+'</p></div>'+
 (item?'<details class="revisit"><summary>Look again</summary><div class="versions"><div><small>Your view</small><div class="toned">'+item+'</div></div><div><small>Original</small><div>'+item+'</div></div></div><p>These are simulated views. Colour vision varies from person to person.</p></details>':'')
}
