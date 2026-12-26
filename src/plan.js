import {blocks,planters,edge,south,fronts,lanes} from './lanes.js'
import {sites} from './ground.js'
import {paths,beds,active,garden} from './scene.js'
export const unit=30
const n=x=>+(x*unit).toFixed(2)
const line=(x,y,X,Y,attr='')=>`<path d="M${n(x)} ${n(y)}L${n(X)} ${n(Y)}" ${attr}/>`
const box=(x,y,w,h,fill='none',r=0,attr='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" ${attr}/>`
const circ=(x,y,r,fill='none',attr='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${attr}/>`
const text=(x,y,t,cl='')=>`<text class="maptext ${cl}" x="${n(x)}" y="${n(y)}">${t}</text>`
const at=(x,y,v)=>`<g transform="translate(${n(x)} ${n(y)})">${v}</g>`
const rep=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('')
const paper='#fcf8e9',green='#406456',ink='#304f45',rust='#c14d2e',stone='#dcd7c1',pot='#c78162'
const paperDefs=`<defs>
<pattern id="tiles" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M0 0H42V42H0ZM0 21H42M21 21V42" stroke="#aaa88b" opacity=".32" stroke-width=".8"/></pattern>
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0V6" stroke="#758171" stroke-width="1" opacity=".63"/></pattern>
<pattern id="shingle" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0 0H10V8H0ZM5 0V8" stroke="#928c76" stroke-width=".65" opacity=".6"/></pattern>
<pattern id="board" width="9" height="10" patternUnits="userSpaceOnUse"><path d="M0 0V10" stroke="#b19d7a" opacity=".6"/></pattern>
<g id="plant">${rep(6,i=>circ(.14*Math.cos(i*1.047),.14*Math.sin(i*1.047),.098,'currentColor'))}${circ(0,0,.084,'#e6b854')}</g>
</defs>`
function blossoms(x,y,q=6){
 return rep(q,i=>at(x+Math.cos(4*i)*.22,y+Math.sin(4*i)*.22,`<use href="#plant" transform="scale(.81)" color="${[paper,'#edb753','#dc8469'][i%3]}"/>`))
}
function tree(x,y,r=1){
 const loop=(rad,phase)=>'M'+Array.from({length:70},(_,i)=>{
  let a=i*2*Math.PI/70,b=rad*(.95+Math.cos(a*10+phase)*.045+Math.sin(a*7+phase)*.052+Math.sin(a*3)*.048)
  return [b*Math.sin(a),b*Math.cos(a)].map(t=>t.toFixed(1)).join(' ')
 }).join('L')+'Z'
 return at(x,y,`<g transform="scale(${r}) rotate(${x*32})"><path d="${loop(34,0)}" fill="#b8c9a4"/><path d="${loop(31,1)}" fill="url(#hatch)" opacity=".75"/><path d="${loop(26,0)}" fill="#d5dfbf" stroke-width=".68"/>${rep(9,i=>`<path d="M0 0Q${i%2?3:-2} -10 0 ${-17-i%4}m0 7 -5 -4m5 3 5 -5" stroke-width=".84" stroke="#768d70" transform="rotate(${i*40})"/>`)}${circ(0,0,.085,green)}</g>`)
}
function roof(x,y,w,h){
 return at(x,y,box(.27,.32,w,h,'#40493623',0,'stroke="none"')+box(0,0,w,h,'#e5dfce')+box(.13,.13,w-.26,h-.26,'url(#shingle)')+
 `<path d="M4 4L${n(w)-4} 4L${n(w)-38} ${n(h/2)}H38Z" fill="#fbf7e78a"/>`+line(0,h,w,h,'stroke-width="2"')+line(1.27,h/2,w-1.27,h/2)+line(0,h,1.27,h/2)+line(w,h,w-1.27,h/2)+box(w-.95,.6,.5,.62,stone)+box(w-1,.54,.6,.25,paper))
}
function planArt(){
 let art=box(-48,-52,96,104,'url(#tiles)')+
 box(-edge,-7,edge*2,south+7,'#fff9e692')+
 box(-edge,south-.22,edge*2,.44,'#dac298')
 const streets=lanes.map(route=>route.map(([x,z],i)=>(i?'L':'M')+n(x)+' '+n(z)).join('')).join('')
 art+='<path d="'+streets+'" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="#c9b38a" stroke-width="44" opacity=".78"/><path d="'+streets+'" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="#fff4d7" stroke-width="40"/>'
 for(const b of blocks)art+=roof(b.x-b.width/2,b.top,b.width,b.depth)
 for(const side of [-1,1]){
  for(let j=-1;j<3;j++)art+=roof(side===1?edge:-edge-6.65,j*6.76-2.32,6.65,6.75)
  for(const z of planters)art+=blossoms(side*13.4,z,5)
  art+=roof(side===1?0:-edge,14,edge,5)
 }
 for(const [a,b,z] of fronts)art+=roof(a,-12,b-a,z+12)
 for(const [x,z,w,c,c2] of [[-15.68,-5.19,6.3,'#649074','#9db790'],[16.25,-5.96,5.72,'#ce714d','#fff0cc']]){
   art+=rep(12,i=>box(x-w/2+i*w/12,z,w/12,1.22,i%2?c:c2,3))
 }
 for(const z of [6.25,2.32,-1.85]){
  art+=at(-17.63,z,rep(16,i=>'<path d="M0 0L0 -44L16.84 -40.65Z" transform="rotate('+i*22.5+')" fill="'+(i%2?'#88a582':paper)+'"/>')+circ(0,0,.12,green))
 }
 for(const z of [1.1,4.69,8.32])art+=box(17.16,z-1.32,1.2,2.64,'#c18b67')+rep(12,i=>box(17.37,z-1.17+.2*i,.83,.182,['#b45745','#889bac','#e5bd7d','#799883'][i%4]))
 // Show the open entrance and the actual counter on the same floor as the walker.
 art+=box(-7.55,-10.55,7.9,6.14,'#f5e8ce')+box(-7.55,-10.55,7.9,6.14,'url(#board)')
 for(const x of [-6.5,-.7])art+=box(x-.66,-10.05,1.32,4,'#92a685',3)+rep(3,j=>blossoms(x,-9.33+j*1.2,4))
 art+=box(-5.42,-9.8,4.14,1.15,'#bf8961',3)+rep(4,i=>blossoms(-4.76+.94*i,-9.1,4))
 art+=box(-4.54,-4.55,1.88,1.7,'#fff4d7',0,'stroke="none"')
 art+=rep(16,i=>i>5&&i<10?'':box(-7.52+i*.49,-4.28,.49,1.31,i%2?'#f9ead0':'#dd9474',3,'stroke-width=".76"'))
 art+=box(-12.28,7.61,1.84,.28,green,3)
 art+=box(2.48,.72,5.04,3.98,'#e3ddc64a',4,'stroke-dasharray="4 4"')+box(2.7,.77,4.6,.51,'#a95641')+rep(3,i=>circ(3.32+i*1.64,1.028,.108,'#efcd74'))+box(2.66,.82,.2,.4,stone)+box(7.18,.82,.2,.4,stone)
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   let X=3.6+i*.77,Z=2.15+j*.85
   art+=box(X-.28,Z-.26,.56,.51,'#ebc99c',3)+box(X-.29,Z+.17,.58,.12,'#c68d60',1)
 }
 // Stone rim, water, radial joints and goose weather vane.
 art+=circ(.4,3.25,2.16,'#eae4cf')+circ(.4,3.25,2.05,'url(#hatch)')+circ(.4,3.25,1.84,'#f4ecd7','stroke-width="2"')+
 rep(28,i=>line(.4+1.56*Math.sin(i*.2244),3.25+1.56*Math.cos(i*.2244),.4+1.84*Math.sin(i*.2244),3.25+1.84*Math.cos(i*.2244)))+
 circ(.4,3.25,1.56,'#a4ceca')+circ(.4,3.25,1.33,'none','stroke="#f9f5de" stroke-width="2" stroke-dasharray="14 4 3 6"')+circ(.4,3.25,1.13,'none','stroke="#678f8f" stroke-dasharray="20 8"')+
 circ(.4,3.25,.83,paper)+at(.4,3.25,'<path d="M-16 -2Q-6 -1 0 -3C3 -10 -1 -17 8 -17Q14 -17 14 -12L19 -10L12 -9Q8 -12 8 -6C14 4 9 11 -1 11Q-12 11 -16 -2Z" fill="#d8a74f" stroke-width="1.6"/><path d="M-11 1Q-3 8 3 2M-3 11V15M3 11V15M10 -14h1" stroke-width="1.5"/>')
 for(const [x,z,w,h] of beds)art+=box(x-w/2,z-h/2,w,h,'#99ac80',5)+rep(Math.floor(h*1.68),i=>blossoms(x,z-h/2+.37+i*.59,4))
 const mailIcon='<path d="M-10 -8Q-10 -17 0 -17Q10 -17 10 -8L11 11H-11Z" fill="#ca684b"/><path d="M-12 -7H12M-12 10H12V14H-12Z" fill="#596d5f"/><path d="M-6 -2H6" stroke-width="3"/><rect x="-6" y="2" width="12" height="5" fill="#fff8da"/>'
 art+=at(-4.85,11.98,mailIcon)+at(9.88,-6.14,mailIcon)
 for(const [x,z,r] of [[9.86,4.53,.68],[-9.98,5,.79],[5.7,12.36,1.36],[-5.9,12.65,1.45],[1.14,-6.04,.76],[-18,11.36,1.34],[18,11.36,1.25]])art+=tree(x,z,r)
 art+=[-1,1].map(s=>box(garden.x+s*1.29-.13,garden.arch-.8,.26,.91,'#789567',4)).join('')+box(garden.x-.9,garden.table-.36,1.8,.72,'#b98658',3)+box(1.6,4.47,1.62,1.09,'#527966',4)
 // Mark actual entrances, leaving the paths and arch open.
 art+=box(garden.x-2,-.74,4,.19,green)+box(-.96,6.32,1.24,.21,pot)+box(6.30,3.77,.94,.62,green,3)
 for(const [id,,x,z] of sites){
  if(['square','sign','arch'].includes(id))continue
  art+=at(x,z+.18,'<path d="M-10 6V-3H10V6" stroke="#fff9e8" stroke-width="7"/><path d="M-10 6V-3H10V6" stroke="#386152" stroke-width="3" fill="none"/>')
 }
 return art
}
const points=p=>(paths.includes(p)&&p.preview?p.preview:p).route.filter((_,j,a)=>j%3===0||j===a.length-1).map(([x,z])=>n(x)+','+n(z)).join(' ')
const path=(p,stroke,w,attr='')=>`<polyline points="${points(p)}" stroke="${stroke}" stroke-width="${w}" ${attr}/>`
const badges=[[-2.62,3.22],[-6.14,3.65],[2.65,7.4],[-15.4,-.25],[15.57,-.81]]
const labelPositions=[[.4,4.95,'Goose Fountain'],[-6.14,2.18,'Rose Garden'],[5,2.4,'Cinema'],[-15.73,-6.72,'Café'],[16.03,-7.38,'Bookshop'],[2.41,6.47,'Box office']]
const pin=(i,sel)=>at(...badges[i],circ(0,0,.61,paper,'stroke="none"')+circ(0,0,.52,sel?rust:paper,`stroke="${sel?rust:green}" stroke-width="2.2"`)+`<text y="1" class="code" fill="${sel?'white':ink}">${paths[i].id}</text>`)
function labels(){
 return [[10.45,-8.1,'Étoile’s house'],[-3.6,-5.64,'Florist'],[.65,11.92,'Square'],[-4.85,12.88,'Postbox'],[.4,4.19,'Goose Fountain'],[-6.14,.12,'Rose Garden'],[5,2.43,'Cinema'],[-15.73,-6.68,'Café'],[16.03,-7.67,'Bookshop'],[3.01,5.54,'Box office'],[-.34,7.18,'Signpost']].map(([x,z,t])=>text(x,z,t,t==='Postbox'||t==='Signpost'?'':'destination')).join('')+
 [[-11.35,2.56,'West passage'],[11.35,2.56,'East passage'],[.32,-1.72,'Clock lane']].map(([x,z,t])=>text(x,z,t,'lane')).join('')+
 [-1,1].map(s=>at(s*15.27,4.4,'<g transform="rotate(-90)">'+text(0,0,s<0?'West lane':'East lane','lane')+'</g>')).join('')
}
const layer=(id,mini=false)=>`<g id="${id}"><g data-track></g>${mini?'':labels()}<g data-eye><path fill="${rust}" opacity=".22" stroke="none" d="M0 0L-22 -35Q0 -47 22 -35Z"/><circle r="${mini?23:13}" fill="${ink}" stroke="white" stroke-width="3"/><path d="M-6 4L0 -7 6 4 0 2Z" fill="white" stroke="none" ${mini?'transform="scale(2)"':''}/></g></g>`
export function makePlan(){
 return `<svg id="town" viewBox="-608 -336 1216 833" aria-label="Village map and current position" xmlns="http://www.w3.org/2000/svg">${paperDefs}<g stroke="#657666" stroke-width="1.12">${planArt()}</g>${layer('townLayer')}</svg>`
}
export function miniPlan(){
 return `<svg viewBox="-560 -350 1120 765" stroke="${green}" stroke-width="5">${box(-7.6,-10.8,8,6.4,'#dee6d7')+circ(.4,3.25,1.84,'#aed0c9')+circ(.4,3.25,.61,paper)+box(2.68,.84,4.65,.3,green)+rep(3,i=>rep(4,j=>box(3.3+.77*j,1.89+i*.85,.57,.52,stone)))+beds.map(([x,z,w,d])=>box(x-w/2,z-d/2,w,d,'#b2c399')).join('')}${layer('smallLayer',true)}</svg>`
}
export function updateTracks(span){
 let others=paths.filter(p=>p!==active)
 document.querySelector('#townLayer [data-track]').innerHTML=others.map(p=>path(p,paper,8)+path(p,'#526f63',3.6,'stroke-dasharray="5 8"')).join('')+
 path(active,paper,11)+path(active,rust,5.8)+circ(.58,9.05,.225,paper,'stroke="#42594a" stroke-width="2.4"')+circ(-3.6,-1.7,.225,paper,'stroke="#42594a" stroke-width="2.4"')+
 [active.route[0],(active.preview||active).route.at(-1)].map(([x,z])=>circ(x,z,.34,rust,'stroke="white" stroke-width="3"')).join('')+
 paths.map((p,i)=>`<g data-choice="${i}">${pin(i,p===active)}${path(p,'transparent',27,'pointer-events="stroke"')}</g>`).join('')
 document.querySelector('#smallLayer [data-track]').innerHTML=others.map(p=>path(p,'#6e847a',7,'stroke-dasharray="9 16"')).join('')+path(span?{...active,route:active.route.filter(p=>p[2]>=span[0]&&p[2]<=span[1])}:active,rust,12)
}
