// After the code changed: which mutants need a new run. OLD = the work folder of the earlier run, BASE = its commit.
// A mutant on an unchanged line that a test already caught is carried over; all others go to todo.json.
import {execFileSync} from 'node:child_process'; import fs from 'node:fs'; import {S,SRC} from './paths.mjs';
const {OLD,BASE,ONLY}=process.env; const read=(d,f)=>fs.readFileSync(d+'/'+f,'utf8');
const old=JSON.parse(read(OLD,'mutants.json')), now=JSON.parse(read(S,'mutants.json'));
const res=new Map([0,1,2,'carried'].filter(s=>fs.existsSync(OLD+`/results-${s}.jsonl`)).flatMap(s=>read(OLD,`results-${s}.jsonl`).trim().split('\n').map(JSON.parse)).map(x=>[x.id,x]));
const src={}; const line=(m,isOld)=>(src[m.file+isOld]??=(isOld?execFileSync('git',['show',BASE+':src/'+m.file],{cwd:SRC,encoding:'utf8',maxBuffer:1e8}):fs.readFileSync(SRC+m.file,'utf8')).split(/\r?\n/));
const keyed=(list,isOld)=>{const n=new Map();return list.map(m=>{const l=line(m,isOld);const k=[m.g,m.file,m.op,m.rep,m.text,(l[m.line-2]??'').trim(),l[m.line-1].trim(),(l[m.line]??'').trim()].join('|');const i=n.get(k)??0;n.set(k,i+1);return [k+'#'+i,m];});};
const was=new Map(keyed(old,true).map(([k,m])=>[k,res.get(m.id)])); const todo=[],kept=[]; const c={};
for(const [k,m] of keyed(now,false)){ const w=was.get(k); const why=!w?'new or changed line':w.res==='killed'?'caught before':'not caught before'; c[why]=(c[why]??0)+1; if(why==='caught before')kept.push({id:m.id,res:'killed',killer:w.killer,files:w.files,ms:0,errs:0,carried:true}); else if(!ONLY||new RegExp(ONLY).test(m.g+' '+m.file)) todo.push(m.id); else if(w)kept.push({...w,id:m.id,ms:0,carried:true}); }
fs.writeFileSync(S+'/todo.json',JSON.stringify(todo)); fs.writeFileSync(S+'/results-carried.jsonl',kept.map(x=>JSON.stringify(x)).join('\n')+'\n'); console.log(c,'to run:',todo.length,'of',now.length);
