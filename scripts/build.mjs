import { cpSync, rmSync, readdirSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const files = readdirSync('src', {recursive:true}).filter(f => statSync(join('src',f)).isFile())
for (const f of files) {
  if (f.endsWith('.js')) execFileSync(process.execPath,['--check',join('src',f)],{stdio:'inherit'})
}
if (!files.includes('index.html')) throw Error('Missing src/index.html')
rmSync('dist',{recursive:true,force:true})
cpSync('src','dist',{recursive:true})
console.log('Built '+files.length+' files in dist/')
