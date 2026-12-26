// The Obsidian shell: MUT_WORK=<folder> TARGET=obsidian node gen.mjs && MUT_WORK=<folder> node obsidian.mjs
// Every mutant runs all the shell's tests (they are few); results-0.jsonl as in run.mjs.
// LINES='ns-view.ts:(139|214)$' runs only the mutants on those lines.
import {createRequire} from 'node:module'; import fs from 'node:fs'; import {pathToFileURL} from 'node:url';
import {S,SRC,all,plugin} from './lib.mjs'; import {HERE} from './paths.mjs';
process.env.SHARD='0'; fs.rmSync(S+'/fsc',{recursive:true,force:true}); /* its key ignores the mutants */ const root=SRC+'apps/obsidian'; const active=(i)=>fs.writeFileSync(S+'/active-0',String(i)); active(-1);
const {createVitest}=await import(pathToFileURL(createRequire(root+'/package.json').resolve('vitest/node')).href);
const v=await createVitest('test',{watch:false,reporters:[{}],root,config:root+'/vitest.config.ts',setupFiles:[HERE+'/switch.mjs'],fsModuleCachePath:S+'/fsc'},{plugins:[plugin],cacheDir:S+'/cache-0',server:{fs:{strict:false}}});
await v.standalone();
const once=async()=>{v.state.filesMap.clear();const specs=(await v.globTestSpecifications()).filter(s=>/\/src\//.test(s.moduleId.replaceAll('\\','/')));const r=await v.runTestSpecifications(specs,false);
 const bad=r.testModules.flatMap(m=>m.state()==='failed'?[[...m.children.allTests()].find(t=>t.result().state==='failed')?.name??'MODULE '+m.moduleId]:[]);return {bad:bad[0]??(r.unhandledErrors.length?'unhandled: '+String(r.unhandledErrors[0]?.message).slice(0,80):null),n:r.testModules.flatMap(m=>[...m.children.allTests()]).length};};
const base=await once(); console.log('baseline',base); if(base.bad||!base.n)process.exit(1);
const out=S+'/results-0.jsonl'; fs.writeFileSync(out,'');
const lines=process.env.LINES?new RegExp(process.env.LINES):null; // on `file:line`; ids stay
for(const m of all.slice(0,process.env.LIMIT?+process.env.LIMIT:undefined)){if(lines&&!lines.test(m.file.split('/').pop()+':'+m.line))continue;active(m.id);let r=await once();let res=r.bad?'killed':'survived';active(-1);if(r.bad&&(await once()).bad)res='CONTROL-FAILED';fs.appendFileSync(out,JSON.stringify({id:m.id,res,killer:r.bad,files:1,ms:0,errs:0})+'\n');}
const rs=fs.readFileSync(out,'utf8').trim().split('\n').map(JSON.parse);for(const r of rs)if(r.res!=='killed'){const m=all[r.id];console.log(r.res,m.file.split('/').pop()+':'+m.line,m.op,m.text.slice(0,90));}
console.log('killed',rs.filter(r=>r.res==='killed').length,'of',rs.length); process.exit(0);
