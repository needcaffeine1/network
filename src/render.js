import {applyVision,glTone,toneUniforms} from './optics.js'
import {flats} from './paper.js'
// Both drawings use the same near and far planes (0.06 to 120 metres).
const clipZ='1.0010005*z-.12006'

// Horizontal axis of an upright paper flat, textured in world space.
function corners({x,y,z,w,h,angle,tilt=0,u0=0,u1=1}){
 const a=.5*w*Math.cos(angle),b=-.5*w*Math.sin(angle)
 const X=x-h*Math.sin(tilt)*Math.sin(angle),Y=y+h*Math.cos(tilt),Z=z-h*Math.sin(tilt)*Math.cos(angle)
 return [[X-a,Y,Z-b,u0,0],[X+a,Y,Z+b,u1,0],[x-a,y,z-b,u0,1],[x+a,y,z+b,u1,1]]
}
function paperGL(gl){
 const program=gl.createProgram(),textures=new Map(),buffer=gl.createBuffer()
 for(const [type,src] of [[gl.VERTEX_SHADER,`attribute vec3 pos;attribute vec2 tex;uniform vec4 r,t,d;varying vec2 uv;
 void main(){vec4 w=vec4(pos,1.);float z=dot(d,w);uv=tex;gl_Position=vec4(dot(r,w),dot(t,w),${clipZ},z);}`],
 [gl.FRAGMENT_SHADER,`precision highp float;
${glTone}
uniform sampler2D art;uniform float cut;varying vec2 uv;
 void main(){vec4 col=texture2D(art,uv);if(col.a<cut)discard;gl_FragColor=vec4(tone(min(col.rgb/col.a,vec3(1.))),1.);}`]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 const uniforms=['r','t','d'].map(n=>gl.getUniformLocation(program,n)),attrs=['pos','tex'].map(n=>gl.getAttribLocation(program,n))
 const cut=gl.getUniformLocation(program,'cut')
 const tone=toneUniforms(gl,program)
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic')
 const samples=aniso?Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1
 const draw=(m,sheets,rgb)=>{
  gl.useProgram(program);tone(rgb)
  for(let i=0;i<3;i++)gl.uniform4fv(uniforms[i],m[i])
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  attrs.forEach((a,j)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,j?2:3,gl.FLOAT,false,20,j*12)})
  for(const q of sheets){
   // Cull whole cutouts before uploading their textures or drawing.
   const vertices=corners(q)
   let outside=31
   for(const [x,y,z] of vertices){
    const project=axis=>axis[0]*x+axis[1]*y+axis[2]*z+axis[3]
    const u=project(m[0]),v=project(m[1]),d=project(m[2])
    outside &= (u< -d?1:0)|(u>d?2:0)|(v< -d?4:0)|(v>d?8:0)|(d<.06?16:0)
   }
   if(outside)continue
   gl.uniform1f(cut,q.o.cut??.45)
   let tex=textures.get(q.o.key)
   if(!tex){
    tex={id:gl.createTexture()};textures.set(q.o.key,tex)
    gl.bindTexture(gl.TEXTURE_2D,tex.id)
    for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
   }else gl.bindTexture(gl.TEXTURE_2D,tex.id)
   if(tex.frame!==q.o.frame){
    const {canvas}=q.o
    // WebGL 1 needs power-of-two textures for mipmapped minification.
    const pow2=n=>Math.min(2048,2**Math.ceil(Math.log2(n)))
    const mip=q.o.key.startsWith('ink-')||q.still||q.o.frame===0&&['stage','sky','sea','ship'].includes(q.o.key)
    let source=canvas
    if(mip&&(pow2(canvas.width)!==canvas.width||pow2(canvas.height)!==canvas.height)){
     source=document.createElement('canvas')
     source.width=pow2(canvas.width);source.height=pow2(canvas.height)
     source.getContext('2d').drawImage(canvas,0,0,source.width,source.height)
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);tex.frame=q.o.frame
    if(mip){
     gl.generateMipmap(gl.TEXTURE_2D)
     if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,samples)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    }
   }
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices.flat()),gl.STREAM_DRAW)
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  }
 }
 draw.dispose=()=>{for(let t of textures.values())gl.deleteTexture(t.id);gl.deleteBuffer(buffer);gl.deleteProgram(program)}
 return draw
}
// Scan only the projected trapezoid, clipped at the near plane.
// Reciprocal depth and both texture coordinates divided by depth are affine.
function pyramid(o){
 if(o.levels&&o.levelFrame===o.frame)return o.levels
 const levels=[]
 let im=o.canvas,ctx=o.ctx
 while(true){
  const w=im.width,h=im.height
  const pixels=new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer)
  // Transparent samples around the cut edge carry the colour of the stock.
  if(o.paper)for(let i=0;i<pixels.length;i++)if(!pixels[i])pixels[i]=0xe5f8ff
  levels.push({w,h,pixels})
  if(Math.min(w,h)<40||!o.key.startsWith('ink-')&&o.frame!==0)break
  const next=document.createElement('canvas')
  next.width=Math.max(1,w>>1);next.height=Math.max(1,h>>1)
  ctx=next.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(im,0,0,next.width,next.height)
  im=next
 }
 o.levelFrame=o.frame
 return o.levels=levels
}
function paintFlats(sheets,p,m,w,h,pixels,depth){
 const [X,Y,Z]=p,[R,T,D]=m
 const unit=v=>{const f=v[0]**2+v[1]**2+v[2]**2;return v.map(k=>k/f)}
 const u=unit(R),v=unit(T)
 const dist=q=>(q.x-X)**2+(q.z-Z)**2
 sheets.sort((l,r)=>dist(l)-dist(r))
 for(const q of sheets){
  let flags=15
  const pts=corners(q).map(([x,y,z])=>{
   const dot=row=>x*row[0]+y*row[1]+z*row[2]+row[3]
   const a=dot(R),b=dot(T),d=dot(D)
   flags&=(a< -d?1:0)|(a>d?2:0)|(b< -d?4:0)|(b>d?8:0)
   return [a,b,d]
  })
  if(flags)continue
  const edges=[]
  let low=h,high=0
  for(const [j,l] of [[0,1],[1,3],[3,2],[2,0]]){
   const A=pts[j],B=pts[l]
   if(A[2]>=.06)edges.push(A)
   if((A[2]>=.06)!==(B[2]>=.06)){
    const t=(.06-A[2])/(B[2]-A[2])
    edges.push([A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1]),.06])
   }
  }
  for(const a of edges){
   a[0]=w*.5*(1+a[0]/a[2])-.5;a[1]=h*.5*(1-a[1]/a[2])-.5
   if(a[1]<low)low=a[1];if(a[1]>high)high=a[1]
  }
  low=Math.max(0,Math.ceil(low));high=Math.min(h,Math.ceil(high))
  if(low>=high)continue
  const levels=pyramid(q.o)
  const W=q.o.canvas.width*((q.u1??1)-(q.u0??0)),H=q.o.canvas.height
  const C=Math.cos(q.angle),S=Math.sin(q.angle),U=Math.cos(q.tilt||0),V=Math.sin(q.tilt||0),a0=(q.x-X)*S+(q.z-Z)*C,d=a0*U+(q.y-Y)*V,cut=255*(q.o.cut??.45)
  if(Math.abs(d)<.001)continue
  const tx=(X-q.x)*C-(Z-q.z)*S,by=(Y-q.y)*U+a0*V
  const coeff=(dx,dy,dz)=>{
   const ax=dx*S+dz*C,k=(ax*U+dy*V)/d
   return [k,(.5*k+(tx*k+dx*C-dz*S)/q.w)*W,(k-(by*k+dy*U-ax*V)/q.h)*H]
  }
  const [dk,da,db]=coeff(2*u[0]/w,0,2*u[2]/w)
  const [ek,ea,eb]=coeff(v[0],v[1],v[2])
  const [ck,ca,cb]=coeff(D[0]-u[0],D[1],D[2]-u[2])
  for(let j=low;j<high;j++){
   let left=w,right=0
   for(let f=0,g=edges.length-1;f<edges.length;g=f++){
    const a=edges[g],b=edges[f]
    if((a[1]>j)===(b[1]>j))continue
    const x=a[0]+(j-a[1])*(b[0]-a[0])/(b[1]-a[1])
    if(x<left)left=x;if(x>right)right=x
   }
   left=Math.max(0,Math.ceil(left));right=Math.min(w,Math.ceil(right))
   const t=1-(j+.5)*2/h,f=left+.5
   let k=ck+dk*f+ek*t,A=ca+da*f+ea*t,B=cb+db*f+eb*t
   // Choose a prefiltered level per scanline. In particular this keeps
   // the pen strokes on the street and distant facades from shimmering.
   const half=(right-left)*.5,K=k+dk*half,ua=(A+da*half)/K,ub=(B+db*half)/K
   const across=Math.hypot(da-ua*dk,db-ub*dk)/K
   const along=Math.hypot(ea-ua*ek,eb-ub*ek)*2/(h*K)
   const footprint=Math.min(Math.max(across,along),Math.min(across,along)*1.7)
   const level=levels[Math.min(levels.length-1,Math.max(0,Math.floor(Math.log2(footprint)+.25)||0))]
   const tex=level.pixels,tw=level.w,th=level.h,us=tw/q.o.canvas.width,vs=th/H,offset=(q.u0??0)*tw
   for(let i=j*w+left,end=j*w+right;i<end;i++,k+=dk,A+=da,B+=db){
    if(k<depth[i]||k<=0||k>16.66)continue
    const sc=1/k
    let x=A*sc*us+offset-.5,y=B*sc*vs-.5
    if(x<0)x=0;else if(x>=tw-1)x=tw-1.001
    if(y<0)y=0;else if(y>=th-1)y=th-1.001
    const ix=x|0,iy=y|0,j0=iy*tw+ix
    const c0=tex[j0],c1=tex[j0+1],c2=tex[j0+tw],c3=tex[j0+tw+1]
    // Four fractional bits keep red and blue in independent 16-bit lanes.
    const a=(x-ix)*16|0,b=(y-iy)*16|0
    const w3=a*b,w1=(a<<4)-w3,w2=(b<<4)-w3,w0=256-w1-w2-w3
    if(((c0>>>24)*w0+(c1>>>24)*w1+(c2>>>24)*w2+(c3>>>24)*w3)<=256*cut)continue
    const rb=(c0&0xff00ff)*w0+(c1&0xff00ff)*w1+(c2&0xff00ff)*w2+(c3&0xff00ff)*w3
    const g=(c0&0xff00)*w0+(c1&0xff00)*w1+(c2&0xff00)*w2+(c3&0xff00)*w3
    pixels[i]=0xff000000|(rb>>>8&0xff00ff)|(g>>>8&0xff00);depth[i]=k
   }
  }
 }
}
import {mesh,clamp} from './scene.js'
export function camera(p,aspect){
 const [x,y,z,t,a]=p,s=Math.sin(t),c=Math.cos(t),u=Math.sin(a),v=Math.cos(a),fy=Math.max(1.10,Math.min(1.76,aspect*1.02)),fx=fy/aspect
 return [[c*fx,0,s*fx,-(x*c+z*s)*fx],[-u*s*fy,v*fy,u*c*fy,fy*(u*(s*x-c*z)-y*v)],[s*v,u,-c*v,-s*v*x-u*y+c*v*z]]
}
export const vShader=`attribute vec3 p;attribute vec3 col;uniform vec4 r,t,d;varying vec3 v;void main(){vec4 w=vec4(p,1.);float z=dot(d,w);v=mix(col,vec3(.91,.929,.92),smoothstep(6.,36.,z)*.52);gl_Position=vec4(dot(r,w),dot(t,w),${clipZ},z);}`
export const fShader=`precision highp float;
${glTone}
varying vec3 v;void main(){gl_FragColor=vec4(tone(v),1.);}`
export function renderer(canvas,inked=false){
 const data=mesh(inked)
 const gl=canvas.getContext('webgl',{antialias:true,alpha:false,depth:true})||canvas.getContext('experimental-webgl')
 if(!gl)return raster(canvas,data,inked)
 const prog=gl.createProgram()
 for(let [type,src] of [[gl.VERTEX_SHADER,vShader],[gl.FRAGMENT_SHADER,fShader]]){
  let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(prog,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog)
 const bufs=data.map(a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return b})
 const uniforms=['r','t','d'].map(n=>gl.getUniformLocation(prog,n)),attrs=['p','col'].map(n=>gl.getAttribLocation(prog,n))
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(...(inked?[.992,.976,.976,1]:[.835,.898,.929,1]))
 const tone=toneUniforms(gl,prog)
 const paper=paperGL(gl)
 const draw=(p,moving=false,time=0,people=0,castTime=time,rgb=null)=>{
  gl.useProgram(prog)
  tone(rgb)
  let scale=Math.min(2,devicePixelRatio,Math.sqrt(2560000/Math.max(1,canvas.clientWidth*canvas.clientHeight)))
  let w=Math.floor(canvas.clientWidth*scale),h=Math.floor(canvas.clientHeight*scale)
  if(!w||!h)return
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  let m=camera(p,w/h)
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  for(let i=0;i<3;i++)gl.uniform4fv(uniforms[i],m[i])
  for(let i=0;i<2;i++){
   gl.bindBuffer(gl.ARRAY_BUFFER,bufs[i])
   attrs.forEach((a,j)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,j*12)})
   if(!i){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1)}else gl.disable(gl.POLYGON_OFFSET_FILL)
   gl.drawArrays(i?gl.LINES:gl.TRIANGLES,0,data[i].length/6)
  }
  paper(m,flats(p,time,people,castTime,inked),rgb)
 }
 draw.dispose=()=>{paper.dispose();bufs.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(prog)}
 return draw
}
// A small software depth buffer keeps the walk usable on systems without WebGL.
export function raster(canvas,data,inked=false){
 const ctx=canvas.getContext('2d',{alpha:false})
 let out,pixels,depth,w,h,cacheKey,baseColor,baseDepth
 function tri(x,y,z,X,Y,Z,U,V,W,color){
  const l=Math.max(0,Math.ceil(Math.min(x,X,U))),r=Math.min(w-1,Math.floor(Math.max(x,X,U))),b=Math.max(0,Math.ceil(Math.min(y,Y,V))),e=Math.min(h-1,Math.floor(Math.max(y,Y,V)))
  if(l>r||b>e)return
  const q=(Y-V)*(x-U)+(U-X)*(y-V);if(Math.abs(q)<.0001)return
  const ai=(Y-V)/q,aj=(U-X)/q,bi=(V-y)/q,bj=(x-U)/q
  for(let j=b;j<=e;j++){
   let a=(l-U)*ai+(j-V)*aj,d=(l-U)*bi+(j-V)*bj,off=j*w+l
   for(let i=l;i<=r;i++,a+=ai,d+=bi,off++){
    if(a<-.000001||d<-.000001||a+d>1.000001)continue
    const k=W+a*(z-W)+d*(Z-W)
    if(k>=depth[off]){depth[off]=k;pixels[off]=color}
   }
  }
 }
 const A=new Float64Array(12),B=new Float64Array(15)
 return (p,moving=false,time=0,people=0,castTime=time,rgb=null)=>{
  let cw=canvas.clientWidth,ch=canvas.clientHeight
  if(!cw||!ch)return
  // The pixel grid stays the same when a walk starts or stops.
  let scale=Math.min(1.6,devicePixelRatio,Math.sqrt(1120000/(cw*ch))),W=Math.round(cw*scale),H=Math.round(ch*scale)
  if(W!==w||H!==h){w=canvas.width=W;h=canvas.height=H;out=ctx.createImageData(w,h);pixels=new Uint32Array(out.data.buffer);depth=new Float32Array(w*h)
  }
  const [R,T,D]=camera(p,w/h)
  const key=[w,h,people,...p].join(',')
  if(key===cacheKey){
   pixels.set(baseColor);depth.set(baseDepth)
   paintFlats(flats(p,time,people,castTime,inked).filter(q=>!q.still),p,[R,T,D],w,h,pixels,depth)
   applyVision(pixels,rgb);ctx.putImageData(out,0,0)
   return
  }
  depth.fill(0);pixels.fill(inked?0xfff9f9fd:0xffede5d5)
  for(let batch=0;batch<2;batch++){
   const buf=data[batch],N=batch?6:9
   for(let k=0;k<buf.length;k+=2*N){
    let count=0,far=0,flags=15
    for(let j=0;j<N;j+=3){
     let ix=k+j*2,x=buf[ix],y=buf[ix+1],z=buf[ix+2],d=x*D[0]+y*D[1]+z*D[2]+D[3],u=x*R[0]+y*R[1]+z*R[2]+R[3],v=x*T[0]+y*T[1]+z*T[2]+T[3]
     flags &= (u< -d?1:0)|(u>d?2:0)|(v< -d?4:0)|(v>d?8:0)
     A[j]=u;A[j+1]=v;A[j+2]=d
     if(d>=.06)count++;far+=d
    }
    if(!count||flags)continue
    let n=0
    if(count*3===N){n=N;B.set(A)}
    else for(let a=0;a<N;a+=3){
     const b=(a+3)%N,da=A[a+2],db=A[b+2]
     if(da>=.06){B[n++]=A[a];B[n++]=A[a+1];B[n++]=da}
     if((da>=.06)!=(db>=.06)&&(!batch||a===0)){
      const t=(.06-da)/(db-da);B[n++]=A[a]+(A[b]-A[a])*t;B[n++]=A[a+1]+(A[b+1]-A[a+1])*t;B[n++]=.06
     }
    }
    for(let j=0;j<n;j+=3){let q=1/B[j+2];B[j]=(1+B[j]*q)*w*.5-.5;B[j+1]=(1-B[j+1]*q)*h*.5-.5;B[j+2]=q}
    let t=clamp((far*3/N-6)/30);t=t*t*(3-2*t)*.52
    const c=0xff000000|((buf[k+3]*(1-t)+.91*t)*255)|((buf[k+4]*(1-t)+.929*t)*255)<<8|((buf[k+5]*(1-t)+.92*t)*255)<<16
    if(!batch){
     for(let j=6;j<n;j+=3)tri(B[0],B[1],B[2],B[j-3],B[j-2],B[j-1],B[j],B[j+1],B[j+2],c)
    }else{
     let dx=B[3]-B[0],dy=B[4]-B[1],m=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)))
     for(let b=0;b<m;b++){let u=b/m,x=Math.round(B[0]+dx*u),y=Math.round(B[1]+dy*u),ix=y*w+x
      if(x>=0&&y>=0&&x<w&&y<h&&(B[2]+(B[5]-B[2])*u)*1.005>=depth[ix])pixels[ix]=c
     }
    }
   }
  }
  const layers=flats(p,time,people,castTime,inked)
  paintFlats(layers.filter(q=>q.still),p,[R,T,D],w,h,pixels,depth)
  if(!moving){
   cacheKey=key;baseColor=pixels.slice();baseDepth=depth.slice()
  }
  paintFlats(layers.filter(q=>!q.still),p,[R,T,D],w,h,pixels,depth)
  applyVision(pixels,rgb);ctx.putImageData(out,0,0)
 }
}
