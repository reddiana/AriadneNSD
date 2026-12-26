import fs from 'node:fs'; import {afterAll,expect} from 'vitest';
import {S} from './paths.mjs';
if(process.env.HITS){const set=new Set();globalThis.__mut=(i)=>{set.add(i);return false};afterAll(()=>{fs.appendFileSync(S+'/hits.jsonl',JSON.stringify({f:expect.getState().testPath.replaceAll('\\','/'),ids:[...set]})+'\n')});}
else {const id=+fs.readFileSync(S+'/active-'+process.env.SHARD,'utf8');globalThis.__mut=(i)=>i===id;}
