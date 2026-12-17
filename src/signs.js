// Hand-lettered arrows for the fountain.
export function props(make){
 let seed=301
 const rnd=()=> (seed=16807*seed%2147483647)/2147483647
 function grain(c,w,h){
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<w*h*.16;i++){
   c.fillStyle=rnd()<.52?'#fff5c631':'#43211520';c.fillRect(rnd()*w,rnd()*h,rnd()*3+1,1+rnd())
  }
 }
 function paint(c,d,color,line='#49382d',width=4){
  c.fillStyle=color;c.lineWidth=width;c.strokeStyle=line;c.lineJoin='round'
  let path=new Path2D(d);c.fill(path);c.stroke(path)
 }
 make('waypost',680,760,c=>{
  paint(c,'M317 748L323 36Q338 12 359 35L365 747Z','#bd8e5d')
  for(let i=0;i<20;i++){
   let x=325+rnd()*27,y=rnd()*560+30
   paint(c,'M'+x+' '+y+'l2 120','transparent','#6c432871',1.5)
  }
  const arrow=(x,y,flip,color)=>{
   c.save();c.translate(x,y);c.scale(flip,1)
   paint(c,'M6 87L110 5L110 32L383 29L381 143L110 141L109 166Z',color)
   paint(c,'M24 87L99 27L100 44L371 41L369 130L99 129L98 145Z','transparent','#ffebc5',3)
   if(flip===1)paint(c,'M204 49A38 38 0 1 0 232 105Q182 107 204 49Z','#fffae0','#4b3219',2)
   else paint(c,'M192 47L205 73L235 76L212 97L216 125L191 111L165 126L170 96L148 76L179 72Z','#fffae0','#4b3219',2)
   for(let i=0;i<18;i++){
    const l=240+rnd()*87
    paint(c,'M'+l+' '+(48+rnd()*75)+'l32 -1','transparent','#ffe9c73d',1)
   }
   paint(c,'M338 80a7 7 0 1 0 1 0Z','#dfca8f')
   c.restore()
  }
  arrow(5,39,1,'#ca3e2f');arrow(675,206,-1,'#348c20')
  grain(c,680,760)
 })
}
