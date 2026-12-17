// Prepare a die-cut silhouette once, before either renderer makes mipmaps.
// The feathered white outside some scans must never enter the colour average.
export function cutPaper({canvas,ctx,cut},radius){
 const {width:w,height:h}=canvas
 const img=ctx.getImageData(0,0,w,h),a=img.data
 const edge=Math.round(cut*255),mask=new Uint8Array(w*h),rows=new Uint8Array(w*h)
 for(let i=0;i<mask.length;i++)mask[i]=a[i*4+3]>=edge?1:0
 const r=radius
 for(let y=0;y<h;y++){
  const line=y*w
  let count=0
  for(let x=-r;x<w;x++){
   if(x+r<w)count+=mask[line+x+r]
   if(x>r)count-=mask[line+x-r-1]
   if(x>=0)rows[line+x]=count?1:0
  }
 }
 for(let x=0;x<w;x++){
  let count=0
  for(let y=-r;y<h;y++){
   if(y+r<h)count+=rows[(y+r)*w+x]
   if(y>r)count-=rows[(y-r-1)*w+x]
   if(y<0)continue
   const i=y*w+x,j=4*i
   if(mask[i])a[j+3]=255
   else{
    a[j]=255;a[j+1]=248;a[j+2]=229;a[j+3]=count?255:0
   }
  }
 }
 ctx.putImageData(img,0,0)
}

// Hinge about a fixed vertical crease. UVs meet along that crease, sharing
// one texture even when one leaf of the fold is seen edge-on.
export function fold(q,angle){
 const halves=[]
 for(const side of [-1,1]){
  const a=q.angle+side*angle*Math.sign(q.w),dx=side*q.w/4
  halves.push({...q,angle:a,x:q.x+dx*Math.cos(a),z:q.z-dx*Math.sin(a),
   w:q.w/2,u0:side<0?0:.5,u1:side<0?.5:1})
 }
 return halves
}
export function pageDetails(make){
 make('spine',128,1024,c=>{
  let g=c.createLinearGradient(0,0,128,0)
  for(const [p,v] of [[0,'#f1e5cd'],[.09,'#fff9e8'],[.31,'#f8e9c9'],[.465,'#b8946c'],[.49,'#876346'],[.51,'#75583a'],[.54,'#c5a780'],[.7,'#edddbe'],[.94,'#fff8e4'],[1,'#efe5ce']])g.addColorStop(p,v)
  c.fillStyle=g;c.fillRect(0,0,128,1024)
  for(let x of [9,118]){
   c.fillStyle='#b59260';c.fillRect(x,0,1.5,1024)
   for(let y=28;y<1024;y+=64){
    c.fillStyle='#96704f';c.beginPath();c.ellipse(x,y,2,4,0,0,Math.PI*2);c.fill()
    c.fillStyle='#fff6d9';c.fillRect(x-1,y,2,36)
   }
  }
 })
 make('tab',384,104,c=>{
  c.beginPath();c.moveTo(2,2);c.lineTo(382,2);c.lineTo(347,99);c.lineTo(37,99);c.closePath()
  const g=c.createLinearGradient(0,0,0,96)
  for(const [t,k] of [[0,'#ae865e'],[.08,'#e3d0af'],[.38,'#fff8e2'],[1,'#f6e9cc']])g.addColorStop(t,k)
  c.fillStyle=g;c.fill();c.strokeStyle='#947758';c.lineWidth=3;c.stroke()
  c.strokeStyle='#c69764';c.setLineDash([10,8]);c.beginPath();c.moveTo(12,17);c.lineTo(372,17);c.stroke()
 })
 make('binding',64,512,c=>{
  const g=c.createLinearGradient(0,0,64,0)
  for(const [t,k] of [[0,'#b78c63'],[.14,'#faf0d6'],[.45,'#fff9eb'],[.65,'#ebd7b8'],[1,'#ae896a']])g.addColorStop(t,k)
  c.fillStyle=g;c.fillRect(0,0,64,512)
 })
}

// Bake silhouettes onto the paving, so neighbouring shadows never compete
// for depth and cannot obscure a foot, plant or wheel.
export function pageShadows(ctx,x,z,items,walls){
 ctx.save()
 ctx.scale(102.4,102.4);ctx.translate(5-x,5-z)
 // Ground the folded façades on both sides of the crease.
 for(const q of walls){
  ctx.save()
  ctx.translate(q.x,q.z);ctx.rotate(-q.angle)
  const g=ctx.createLinearGradient(0,-.58,0,.58)
  for(const [t,k] of [[0,'#74543700'],[.41,'#74543729'],[.5,'#63452d72'],[.59,'#74543729'],[1,'#74543700']])g.addColorStop(t,k)
  ctx.fillStyle=g;ctx.fillRect(-q.w/2,-.58,q.w,1.16)
  ctx.restore()
 }
 for(const q of items){
  if(Math.abs(q.x-x)>8||Math.abs(q.z-z)>8)continue
  const c=Math.cos(q.angle),s=Math.sin(q.angle)
  ctx.save()
  ctx.translate(q.x,q.z)
  ctx.globalCompositeOperation='multiply'
  ctx.globalAlpha=.18
  ctx.transform(c,-s,-.34,-.21,0,0)
  ctx.drawImage(q.o.canvas,-q.w/2,-q.h,q.w,q.h)
  ctx.restore()
  ctx.save()
  ctx.translate(q.x,q.z);ctx.rotate(-q.angle)
  ctx.scale(Math.abs(q.w)*.56,Math.min(.42,q.h*.18))
  let g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'#74533a69');g.addColorStop(.57,'#87644139');g.addColorStop(1,'#896e4e00')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
  ctx.restore()
 }
 ctx.restore()
}
