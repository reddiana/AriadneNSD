import fs from 'node:fs'; import {all,S} from './lib.mjs';
const r=[0,1,2,'carried'].filter(s=>fs.existsSync(S+`/results-${s}.jsonl`)).flatMap(s=>fs.readFileSync(S+`/results-${s}.jsonl`,'utf8').trim().split('\n').map(JSON.parse));
const by={},tot={}; for(const x of r){const m=all[x.id]; const k=m.g+' '+m.file.split('/').pop(); tot[m.g]??={killed:0,survived:0,'no-cover':0}; tot[m.g][x.res]++; if(x.res!=='killed')continue; const t=(x.killer.match(/T-\d{4}/)||['?'])[0]; (by[k]??={})[t]=(by[k][t]||0)+1;}
console.log(tot); for(const k of Object.keys(by).sort()) console.log(k,Object.entries(by[k]).sort((a,b)=>b[1]-a[1]).map(([t,n])=>t+'×'+n).join(' '));
