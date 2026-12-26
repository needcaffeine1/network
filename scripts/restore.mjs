import {mkdir,cp,readFile,rm,writeFile} from 'node:fs/promises'
const v=process.argv[2]
if(!['v13','v13.1','v13.2','v14','v15','v16','v17','v18','v18.1'].includes(v))throw Error('Specify v13, v13.1, v13.2, v14, v15, v16, v17, v18 or v18.1')
const dest='restored-'+v
await mkdir(dest)
for(const f of ['src','scripts/build.mjs','scripts/serve.mjs','vercel.json','.gitignore','package.json'])await cp(f,dest+'/'+f,{recursive:true})
await cp('versions/'+v,dest+'/src',{recursive:true,filter:p=>!p.endsWith('omit.json')})
for(const f of JSON.parse(await readFile('versions/'+v+'/omit.json','utf8')))await rm(dest+'/src/'+f)
const meta=JSON.parse(await readFile('package.json','utf8'))
meta.version=(v.substring(1)+'.0.0').split('.').slice(0,3).join('.')
await writeFile(dest+'/package.json',JSON.stringify(meta,null,2))
console.log(dest)
