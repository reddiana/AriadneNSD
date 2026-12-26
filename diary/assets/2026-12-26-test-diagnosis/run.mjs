// SHARD=n OF=k node run.mjs  : results-n.jsonl
import {createRequire} from 'node:module'; import fs from 'node:fs'; import {pathToFileURL} from 'node:url';
import {S,SRC,all,config} from './lib.mjs';
const {SHARD,OF,LIMIT}=process.env; process.env.SKIP_TIMING='1';
const hits=fs.readFileSync(S+'/hits.jsonl','utf8').trim().split('\n').map(JSON.parse).filter(h=>!/zz-/.test(h.f));
const by=new Map(); const reach=new Map(); for(const h of hits){const p=h.f.replace(SRC,''); reach.set(p,h.ids.length); for(const i of h.ids){if(!by.has(i))by.set(i,[]);by.get(i).push(p);}}
// ids that share a span are only recorded for the first evaluated switch: copy hits over the span
const span=new Map(); for(const m of all){const k=m.file+m.s+':'+m.e+m.stmt; const l=span.get(k)??[]; l.push(m.id); span.set(k,l);} for(const l of span.values()){const u=[...new Set(l.flatMap(i=>by.get(i)??[]))]; for(const i of l)by.set(i,u);}
const out=S+`/results-${SHARD}.jsonl`; const order=['4B','2B','3B','1B'];
const done=new Set(fs.existsSync(out)?fs.readFileSync(out,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l).id):[]);
const todo=fs.existsSync(S+'/todo.json')?new Set(JSON.parse(fs.readFileSync(S+'/todo.json','utf8'))):null;
const mine=all.filter(m=>!todo||todo.has(m.id)).sort((a,b)=>order.indexOf(a.g)-order.indexOf(b.g)||((a.id*7919)%10007)-((b.id*7919)%10007)).filter((m,i)=>i%OF==SHARD&&!done.has(m.id)).slice(0,LIMIT?+LIMIT:undefined);
fs.writeFileSync(S+'/active-'+SHARD,'-1');
const good=new Map(); const vt={}; const runFresh=async(v,specs)=>{v.state.filesMap.clear();const r=await v.runTestSpecifications(specs,false);const want=new Set(specs.map(s=>s.moduleId));const mods=r.testModules.filter(m=>want.has(m.moduleId));if(mods.length!==want.size||r.testModules.length!==want.size)throw new Error('module count '+mods.length+'/'+r.testModules.length+'/'+want.size);return {testModules:mods,unhandledErrors:r.unhandledErrors};}; for(const pkg of ['packages/editor','apps/web']){const {createVitest}=await import(pathToFileURL(createRequire(SRC+pkg+'/package.json').resolve('vitest/node')).href); vt[pkg]=await createVitest('test',{watch:false,config:false,reporters:[{}]},config(pkg,{maxWorkers:2,reporters:[{}],testTimeout:15000}));  await (vt[pkg].standalone??vt[pkg].init).call(vt[pkg]);}
for(const m of mine){ const files=(by.get(m.id)??[]).sort((a,b)=>((good.get(m.file+b)??0)-(good.get(m.file+a)??0))||reach.get(a)-reach.get(b)); const t0=Date.now(); let killFile=null;let res=files.length?'survived':'no-cover',killer=null,errs=0;
 if(files.length){fs.writeFileSync(S+'/active-'+SHARD,String(m.id));
  // most specific test files first
  outer: for(const batch of [files.slice(0,1),files.slice(1,5),files.slice(5)]) for(const pkg of Object.keys(vt)){ const fl=batch.filter(f=>f.startsWith(pkg)); if(!fl.length)continue; const v=vt[pkg];
   const specs=(await v.globTestSpecifications()).filter(s=>fl.some(f=>s.moduleId.replaceAll('\\','/').endsWith(f))); const r=await runFresh(v,specs);
   if(specs.length!==fl.length) errs++;
   for(const mod of r.testModules){ if(mod.state()==='failed'){res='killed';{const kf=mod.moduleId.replaceAll('\\','/').replace(SRC,'');killFile=kf;good.set(m.file+kf,(good.get(m.file+kf)??0)+1);}const c=[...mod.children.allTests()].find(t=>t.result().state==='failed');if(!c)killer='MODULE '+JSON.stringify(mod.errors().map(e=>String(e.message).slice(0,200)))+[...mod.children.allTests()].length; else killer=(mod.moduleId.replaceAll('\\','/').split('/').pop())+' › '+(c?.name??'(module error)');} }
   if(r.unhandledErrors.length&&res!=='killed'){res='killed';killer='unhandled: '+String(r.unhandledErrors[0]?.message).slice(0,80);}
   if(res==='killed')break outer; }
 if(res==='killed'&&killFile){fs.writeFileSync(S+'/active-'+SHARD,'-1');const v=vt[killFile.startsWith('apps/web')?'apps/web':'packages/editor'];const sp=(await v.globTestSpecifications()).filter(s=>s.moduleId.replaceAll('\\','/').endsWith(killFile));const r=await runFresh(v,sp);if(r.testModules.some(m=>m.state()!=='passed')||r.testModules.length!==1){res='CONTROL-FAILED';}}}
 fs.appendFileSync(out,JSON.stringify({id:m.id,res,killer,files:files.length,ms:Date.now()-t0,errs})+'\n'); }
process.exit(0);
