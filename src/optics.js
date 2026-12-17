// Both renderers apply the same linear RGB transform, independently of CSS filters.
export const identity=[1,0,0,0,1,0,0,0,1]
export const glTone=`
uniform mat3 vision;
uniform bool simulate;
vec3 tone(vec3 c) {
 if(!simulate) return c;
 vec3 lin=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));
 vec3 v=clamp(vision*lin,0.,1.);
 return mix(12.92*v,1.055*pow(v,vec3(1./2.4))-.055,step(vec3(.0031308),v));
}`
export function toneUniforms(gl,program){
 const sim=gl.getUniformLocation(program,'simulate'),matrix=gl.getUniformLocation(program,'vision')
 return m=>{
  gl.uniform1i(sim,m?1:0)
  if(m)gl.uniformMatrix3fv(matrix,false,[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]])
 }
}
// sRGB conversion in linear light. The 8-bit output boundaries avoid
// rounding a second time at the table index, particularly in dark blues.
const decode=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4
const unit=8192
const linear=Float64Array.from({length:256},(_,i)=>unit*decode(i/255))
const threshold=Float64Array.from({length:256},(_,i)=>unit*decode((i+.5)/255))
const gamma=Uint8Array.from({length:unit+1},(_,i)=>{
 const v=i/unit
 return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))
})
function encode(v){
 if(v<=0)return 0
 if(v>=unit)return 255
 const n=gamma[v|0]
 return n+(v>=threshold[n]?1:0)
}
let last,tables
export function applyVision(dst,m){
 if(!m)return
 if(m!==last){
  tables=m.map(a=>linear.map(v=>v*a));last=m
 }
 const [a,b,c,d,e,f,g,h,k]=tables
 for(let i=0;i<dst.length;i++){
  const x=dst[i]
  if(!(x>>>24))continue
  const r=x&255,v=(x>>8)&255,z=(x>>16)&255
  const R=a[r]+b[v]+c[z],G=d[r]+e[v]+f[z],B=g[r]+h[v]+k[z]
  dst[i]=(x&0xff000000)|encode(R)|(encode(G)<<8)|(encode(B)<<16)
 }
}
