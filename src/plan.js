import {paths,beds,active} from './scene.js'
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
 box(-8.84,-4,17.8,17.5,'#fbf7e7a3',19)+box(-8.55,-3.71,17.23,16.93,'url(#tiles)',13,'stroke-width=".7"')+
 box(-8.28,-3.46,16.67,16.41,'none',10,'stroke-width=".7"')+
 box(-12,-13,26,8,'url(#hatch)',0,'stroke="none" opacity=".4"')
 for(const side of [-1,1]){
  for(let j=-1;j<3;j++){
   art+=roof(side===1?19.25:-25.9,j*6.76-2.32,6.65,6.75)
  }
  const x=side===1?9.2:-13
  for(let j=0;j<2;j++)art+=roof(x,-2.24+j*4.8,3.8,4.8)
  for(let z=-1;z<7;z+=2.4)for(let dx of [-.18,3.66])art+=box(x+dx,z-.6,.33,1.2,paper)
  art+=roof(side===1?8.55:-18.95,14,10.4,5)
 }
 art+=roof(-19.2,-10.4,5,4.8)+roof(13.03,-11.2,6.2,4.8)
 for(const [x,z,w,c,c2] of [[-15.68,-5.19,6.3,'#649074','#9db790'],[16.25,-5.96,5.72,'#ce714d','#fff0cc'],[4.9,-6.22,5,'#648869','#9eb889']]){
   art+=rep(12,i=>box(x-w/2+i*w/12,z,w/12,1.76,i%2?c:c2,3))
 }
 for(const z of [6.25,2.32,-1.85]){
  art+=at(-17.63,z,rep(16,i=>'<path d="M0 0L0 -44L16.84 -40.65Z" transform="rotate('+i*22.5+')" fill="'+(i%2?'#88a582':paper)+'"/>')+circ(0,0,.12,green))
 }
 for(const z of [1.1,4.69,8.32])art+=box(17.16,z-1.32,1.2,2.64,'#c18b67')+rep(12,i=>box(17.37,z-1.17+.2*i,.83,.182,['#b45745','#889bac','#e5bd7d','#799883'][i%4]))
 art+=roof(-14.25,-11,6.5,5.35)+roof(2.1,-12.1,5.44,5.46)+roof(7.76,-13.2,7.1,5.66)+roof(-9.35,14,8.7,5)+roof(-.47,14.85,9,5)
 // Cutaway of the florist, including the threshold and working surface.
 art+=box(-7.6,-10.8,8,6.4,'#f4e5c9')+box(-7.58,-10.76,7.96,6.3,'url(#board)')+
 `<path d="M-144 -132H-228V-324H12V-132H-72" stroke-width="6" stroke="${green}" stroke-linejoin="miter"/>`+
 box(-5.4,-9.76,4.12,1.11,'#d6b993',2)+box(-7.14,-10,1.32,3.9,'#c3cbb3')+box(-1.36,-10,1.32,3.9,'#c3cbb3')+
 rep(2,i=>rep(3,j=>blossoms(-6.55+5.88*i,-9.45+j*1.3,5)))+
 rep(2,k=>box(-7.2+5.08*k,-4.45,2.14,.2,paper)+rep(4,j=>blossoms(-7.03+k*5.09+j*.58,-4.94,3)))+
 line(-4.8,-4.4,-4.8,-5.56)+line(-2.4,-4.4,-2.4,-5.56)+
 '<path d="M-144 -167Q-110 -167 -108 -132Q-106 -167 -72 -167" stroke-dasharray="3 3"/>'+
 rep(16,i=>box(-7.52+i*.49,-4.28,.49,1.31,i%2?'#f9ead0':'#dd9474',3,'stroke-width=".76"'))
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
 art+=at(-2.09,9.2,'<path d="M-10 -8Q-10 -17 0 -17Q10 -17 10 -8L11 11H-11Z" fill="#ca684b"/><path d="M-12 -7H12M-12 10H12V14H-12Z" fill="#596d5f"/><path d="M-6 -2H6" stroke-width="3"/><rect x="-6" y="2" width="12" height="5" fill="#fff8da"/>')
 for(const [x,z,r] of [[6.9,3.5,.68],[7,-3.3,1.16],[-7.9,4.9,.79],[5.6,11,1.36],[-6,12,1.45],[1.1,-9.1,.88],[-14.57,11.81,1.34],[13.41,12.16,1.25],[17.6,6.44,.8],[17.83,2.86,.86],[-17.7,10.18,1.1]])art+=tree(x,z,r)
 return art
}
const points=p=>p.route.filter((_,j)=>j%3===0||j===p.route.length-1).map(([x,z])=>n(x)+','+n(z)).join(' ')
const path=(p,stroke,w,attr='')=>`<polyline points="${points(p)}" stroke="${stroke}" stroke-width="${w}" ${attr}/>`
const badges=[[-2.62,3.22],[-6.14,3.65],[8.13,3.35],[-15.08,4.28],[15.57,3.68]]
const labelPositions=[[.47,6.12,'Goose Fountain'],[-6.83,-.46,'Garden'],[4.99,5.24,'Open-air cinema'],[-16.12,-3.92,'Café'],[16.1,-2.82,'Bookshop']]
const pin=(i,sel)=>at(...badges[i],circ(0,0,.61,paper,'stroke="none"')+circ(0,0,.52,sel?rust:paper,`stroke="${sel?rust:green}" stroke-width="2.2"`)+`<text y="1" class="code" fill="${sel?'white':ink}">${paths[i].id}</text>`)
function labels(){
 return text(-2.74,-6.53,'Florist','destination')+text(.65,12.02,'Square','destination')+text(-2.76,11.51,'Postbox')+labelPositions.map(([x,z,t],i)=>`<g data-choice="${i}">${text(x,z,t)}</g>`).join('')
}
const layer=(id,mini=false)=>`<g id="${id}"><g data-track></g>${mini?'':labels()}<g data-eye><path fill="${rust}" opacity=".22" stroke="none" d="M0 0L-22 -35Q0 -47 22 -35Z"/><circle r="${mini?23:13}" fill="${ink}" stroke="white" stroke-width="3"/><path d="M-6 4L0 -7 6 4 0 2Z" fill="white" stroke="none" ${mini?'transform="scale(2)"':''}/></g></g>`
export function makePlan(){
 return `<svg id="town" viewBox="-588 -362 1176 796" aria-label="Five village walks from the square" xmlns="http://www.w3.org/2000/svg">${paperDefs}<g stroke="#657666" stroke-width="1.12">${planArt()}</g>${layer('townLayer')}</svg>`
}
export function miniPlan(){
 return `<svg viewBox="-560 -350 1120 765" stroke="${green}" stroke-width="5">${box(-7.6,-10.8,8,6.4,'#dee6d7')+circ(.4,3.25,1.84,'#aed0c9')+circ(.4,3.25,.61,paper)+box(2.68,.84,4.65,.3,green)+rep(3,i=>rep(4,j=>box(3.3+.77*j,1.89+i*.85,.57,.52,stone)))+beds.map(([x,z,w,d])=>box(x-w/2,z-d/2,w,d,'#b2c399')).join('')}${layer('smallLayer',true)}</svg>`
}
export function updateTracks(span){
 let others=paths.filter(p=>p!==active)
 document.querySelector('#townLayer [data-track]').innerHTML=others.map(p=>path(p,paper,8)+path(p,'#526f63',3.6,'stroke-dasharray="5 8"')).join('')+
 path(active,paper,11)+path(active,rust,5.8)+circ(.58,9.05,.225,paper,'stroke="#42594a" stroke-width="2.4"')+circ(-3.6,-1.7,.225,paper,'stroke="#42594a" stroke-width="2.4"')+
 [active.route[0],active.route.at(-1)].map(([x,z])=>circ(x,z,.34,rust,'stroke="white" stroke-width="3"')).join('')+
 paths.map((p,i)=>`<g data-choice="${i}">${pin(i,p===active)}${path(p,'transparent',27,'pointer-events="stroke"')}</g>`).join('')
 document.querySelector('#smallLayer [data-track]').innerHTML=others.map(p=>path(p,'#6e847a',7,'stroke-dasharray="9 16"')).join('')+path(span?{...active,route:active.route.filter(p=>p[2]>=span[0]&&p[2]<=span[1])}:active,rust,12)
}
