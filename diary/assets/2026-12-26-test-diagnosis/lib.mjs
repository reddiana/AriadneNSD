import fs from 'node:fs'; import path from 'node:path';
export {S,SRC} from './paths.mjs'; import {S,SRC,HERE} from './paths.mjs';
export const all=JSON.parse(fs.readFileSync(S+'/mutants.json','utf8'));
// every mutant behind a switch: __mut(id) is true when it is the active one
export const plugin={name:'mutate',enforce:'pre',transform(code,f){
 const file=path.normalize(f.split('?')[0]).replaceAll('\\','/').replace(SRC,''); const ms=all.filter(m=>m.file===file); if(!ms.length)return;
 const g=new Map(); for(const m of ms){const k=m.s+':'+m.e+':'+m.stmt; if(!g.has(k))g.set(k,[]);g.get(k).push(m);}
 const ins=[]; for(const a of g.values()){const m=a[0],len=m.e-m.s; let pre,post;
  if(m.stmt){pre=`{if(!globalThis.__mut(${m.id})){`;post='}}';}
  else if(m.op==='level →warn'){pre='';post=`,globalThis.__mut(${m.id})?'warn':undefined`;}
  else {pre='('+a.map(x=>`globalThis.__mut(${x.id})?${x.rep}:`).join('')+'(';post='))';}
  ins.push({p:m.s,o:0,len,t:pre},{p:m.e,o:1,len,t:post});}
 ins.sort((a,b)=>a.p-b.p||(a.o!==b.o?b.o-a.o:a.o===0?b.len-a.len:a.len-b.len));
 let r='',at=0; for(const i of ins){r+=code.slice(at,i.p)+i.t;at=i.p;} return {code:r+code.slice(at),map:null};}};
export const config=(pkg,extra)=>({root:SRC+pkg,cacheDir:S+'/cache-'+(process.env.SHARD??'h'),plugins:[plugin],server:{fs:{strict:false}},test:{fsModuleCachePath:S+'/fsc',environment:'node',include:pkg==='apps/web'?['src/**/*.test.{ts,tsx}','scripts/*.test.ts']:['src/**/*.test.{ts,tsx}'],exclude:['**/zz-*','**/node_modules/**'],setupFiles:[HERE+'/switch.mjs',SRC+pkg+(pkg==='apps/web'?'/src/test-setup.ts':'/vitest.setup.ts')],...extra}});
