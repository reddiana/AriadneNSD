// usage: node gen.mjs  -> mutants.json in the work folder
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
import {SRC as SRC_,S} from './paths.mjs'; const SRC=SRC_.slice(0,-1);
const ts=createRequire(SRC+'/package.json')('typescript');
const E='packages/editor/src/',W='apps/web/src/';
const KEYS=['onKeyDown','onKeyUp','onKey','onBlur','onPointerDown','onPointer','finish','closeByKey','useCloseMenu','close'];
const F={
 '4B':[[E+'ui/command-ids.ts',['blockIconCommand','canWrap']],[E+'ui/context-menu-model.ts',['heldMode','stripCommandId','stripOf']],[E+'ui/context-menu.tsx',['modeOfCommand']]],
 '3B':[[W+'files/web-document-store.ts'],[W+'shell/opening.ts'],[W+'shell/status.ts'],[W+'shell/share-view.ts'],[E+'ui/menu-bar.tsx']],
 '1B':[[E+'state/editor-state.ts',['withSelection','rememberedBlock','stepHistory','withContent']],[E+'session/key-reader.ts'],[E+'ui/editor-app.tsx',['EditorApp','usePlacesRequest']],
 [E+'create-editor.ts',['ask','pick','save','saveAs','tellWrite','status','emitStatus','open','setReadOnly','dispose','beforeRun']],
 [E+'dom/canvas-input.ts',['onKeyDown','onContextMenu','openContextMenuAtSelection','flashFocus','onPointerDown','onPointerMove','onPointerUp','dispose']],
 [E+'dom/canvas-drag.ts',['startNewBlockDrag','beginDrag','endDrag','startBlocksDrag']],[E+'dom/move-drag.ts',['press','end','handleAt']],[E+'dom/width-drag.ts',['press','end','handleAt','reset']],
 [E+'dom/inline-editor.ts',['listen','commit']],[E+'ui/view-bar.tsx'],
 ...['context-menu','menu-bar','picker-menu','toolbar','command-palette','modals','dropdown','places-modal'].map(x=>E+'ui/'+x+'.tsx').filter(f=>fs.existsSync(SRC+'/'+f)&&true).map(f=>[f,KEYS])],
 '2B':[]};
// TARGET=obsidian: the Obsidian shell instead (obsidian.mjs runs it)
if(process.env.TARGET==='obsidian'){for(const k of Object.keys(F))delete F[k];const O='apps/obsidian/src/';F['3B']=['ns-view.ts','autosave.ts','vault-document-store.ts'].map(f=>[O+f]);F['2B']=[];}
const walk=(d)=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
if(process.env.TARGET!=='obsidian') for(const r of [E,W]) for(const f of walk(SRC+'/'+r.slice(0,-1))) if(/\.tsx?$/.test(f)&&!/\.test\.|test-support|\.d\.ts/.test(f)&&/(notify|notifyMessage|notices\.show|refuse)\(/.test(fs.readFileSync(f,'utf8'))) F['2B'].push([f.slice(SRC.length+1)]);
const out=[];let n=0;
for(const [g,files] of Object.entries(F)) for(const [file,fns] of files){
 const code=fs.readFileSync(SRC+'/'+file,'utf8'); const sf=ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true,file.endsWith('x')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 const add=(node,rep,op,stmt=false)=>{const s=node.getStart(sf),e=node.getEnd();out.push({id:n++,g,file,line:sf.getLineAndCharacterOfPosition(s).line+1,s,e,rep,op,stmt,text:code.slice(s,e).replace(/\s+/g,' ').slice(0,110)});};
 const K=ts.SyntaxKind;
 const isNote=(c)=>ts.isCallExpression(c)&&/(^|\.)(notify|notifyMessage|show|refuse)$/.test(c.expression.getText(sf).replace(/\?/g,''));
 const cond=(c)=>{ if(ts.isBinaryExpression(c)&&(c.operatorToken.kind===K.AmpersandAmpersandToken||c.operatorToken.kind===K.BarBarToken)){const nt=c.operatorToken.kind===K.AmpersandAmpersandToken?'true':'false'; leaf(c,nt);} else {add(c,'true','cond→true');add(c,'false','cond→false');} };
 const leaf=(c,nt)=>{ let x=c; while(ts.isParenthesizedExpression(x))x=x.expression; if(ts.isBinaryExpression(x)&&(x.operatorToken.kind===K.AmpersandAmpersandToken||x.operatorToken.kind===K.BarBarToken)){const t=x.operatorToken.kind===K.AmpersandAmpersandToken?'true':'false';leaf(x.left,t);leaf(x.right,t);} else add(c,nt,'operand→'+nt); };
 const visit=(node,inFn)=>{
  if(out.some(m=>false)||ts.isTypeNode(node)||ts.isImportDeclaration(node)||ts.isTypeAliasDeclaration(node)||ts.isInterfaceDeclaration(node)) return;
  let on=inFn; const nm=(ts.isFunctionDeclaration(node)||ts.isMethodDeclaration(node)||(ts.isVariableDeclaration(node)||ts.isPropertyAssignment(node))&&node.initializer&&(ts.isArrowFunction(node.initializer)||ts.isCallExpression(node.initializer)))&&node.name?.getText(sf); if(fns&&nm&&fns.includes(nm)) on=true;
  if(on){
   if(g==='2B'){ if(isNote(node)){ const lv=node.arguments.find(a=>ts.isStringLiteral(a)&&(a.text==='info'||a.text==='warn')); if(lv) add(lv,lv.text==='info'?"'warn'":"'info'",'level flip'); else if(!/refuse/.test(node.expression.getText(sf))&&node.arguments.length===1){const a=node.arguments[0]; add(a,`(${a.getText(sf)}),'warn'`,'level →warn');} } }
   else {
    if(ts.isIfStatement(node)) cond(node.expression);
    else if(ts.isConditionalExpression(node)) cond(node.condition);
    else if(ts.isBinaryExpression(node)&&[K.AmpersandAmpersandToken,K.BarBarToken].includes(node.operatorToken.kind)&&!(function up(p,c){while(p&&(ts.isBinaryExpression(p)&&[K.AmpersandAmpersandToken,K.BarBarToken].includes(p.operatorToken.kind)||ts.isParenthesizedExpression(p))){c=p;p=p.parent;}return p&&((ts.isIfStatement(p)&&p.expression===c)||(ts.isConditionalExpression(p)&&p.condition===c))||false;})(node.parent,node)&&!(ts.isBinaryExpression(node.parent)&&[K.AmpersandAmpersandToken,K.BarBarToken].includes(node.parent.operatorToken.kind))) cond(node);
    if(ts.isExpressionStatement(node)&&!/^super\(/.test(node.getText(sf))&&!/^(options\.log|log|this\.#host\.log)\(/.test(node.getText(sf))) add(node,';','statement removed',true);
    if(node.kind===K.TrueKeyword&&!ts.isLiteralTypeNode(node.parent)) add(node,'false','true→false');
    if(node.kind===K.FalseKeyword&&!ts.isLiteralTypeNode(node.parent)) add(node,'true','false→true');
    if(g==='4B'&&ts.isStringLiteral(node)&&!ts.isPropertyAssignment(node.parent.parent??node)) add(node,"'x'",'string changed');
   }}
  ts.forEachChild(node,(c)=>visit(c,on));
 };
 visit(sf,!fns);
}
const seenK=new Set();const uniq=out.filter(m=>{const k=[m.file,m.s,m.e,m.rep,m.stmt].join();if(seenK.has(k))return false;seenK.add(k);return true;});uniq.forEach((m,i)=>{m.id=i});out.length=0;out.push(...uniq);
fs.writeFileSync(S+'/mutants.json',JSON.stringify(out));
const c={};for(const m of out)c[m.g+' '+m.file]=(c[m.g+' '+m.file]??0)+1;console.table(c);console.log(out.length);
