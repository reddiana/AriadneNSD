// 공개된 Obsidian 플러그인 main.js를 Obsidian 없이 실행해 .ns.svg 파일을 열어 본다(2026-12-26).
// 쓰는 법: node <이 파일> <저장소> <받은 main.js> <파일.ns.svg | EMPTY>...
// obsidian 모듈은 아래의 테스트 더블, DOM은 happy-dom이다. 파일마다 상태 · 화면의 알림 · 쓰기 횟수를 낸다.
const Module=require('module'),path=require('path'),fs=require('fs');
const [,, repo, mainJs, ...files]=process.argv;
const req=Module.createRequire(path.join(repo,'src/apps/obsidian/package.json'));
const {Window}=req('happy-dom');
const w=new Window({url:'http://localhost/'});
for(const k of Object.getOwnPropertyNames(w)){ if(!(k in globalThis)) try{globalThis[k]=w[k]}catch{} }
for (const k of ['window','document','navigator','self']) Object.defineProperty(globalThis,k,{value:k==='window'||k==='self'?w:w[k],configurable:true,writable:true});
globalThis.activeDocument=w.document; globalThis.activeWindow=w;
w.document.fonts ??= {add(){},delete(){},load:async()=>[],ready:Promise.resolve()};
globalThis.FontFace=w.FontFace=class{load(){return Promise.resolve(this)}};
const notices=[];
class TFile{constructor(p){this.path=p;this.parent={path:''}} get name(){return this.path.split('/').pop()}}
class TFolder{} class MarkdownView{} class PluginSettingTab{} class Setting{}
class WorkspaceLeaf{constructor(app){this.app=app} setViewState(){}}
class FileView{constructor(l){this.leaf=l;this.app=l.app;this.contentEl=w.document.createElement('div');this.contentEl.onWindowMigrated=()=>()=>{};w.document.body.append(this.contentEl);this.file=null}}
class Plugin{constructor(app){this.app=app} async loadData(){return null} async saveData(){} register(){} registerEvent(){} addCommand(){} addSettingTab(){} registerView(t,f){this.factory=f}}
const ob={TFile,TFolder,MarkdownView,PluginSettingTab,Setting,WorkspaceLeaf,FileView,Plugin,Notice:class{constructor(m){notices.push(m)}},getLanguage:()=>'en',normalizePath:p=>p};
const load=Module._load; Module._load=function(r,...a){return r==='obsidian'?ob:load.call(this,r,...a)};
(async()=>{
 const m=require(mainJs); const P=m.default??m;
 for(const f of files){
  const text=f==='EMPTY'?'':fs.readFileSync(f,'utf8'); const writes=[];
  const file=new TFile('d/x.ns.svg');
  const app={vault:{on(){},read:async()=>text,modify:async(_,t)=>{writes.push(t)},getAbstractFileByPath:()=>file},workspace:{on(){},getLeavesOfType:()=>[],iterateAllLeaves(){}}};
  const p=new P(app); await p.onload(); const v=p.factory(new WorkspaceLeaf(app)); v.file=file;
  let err=null; try{await v.onLoadFile(file)}catch(e){err=String(e)}
  await new Promise(r=>setTimeout(r,150));
  const st=v.handle?.status?.(); const shown=v.contentEl.textContent.replace(/\s+/g,' ');
  const i=shown.search(/newer version|damaged|This file/i);
  try{v.handle?.setDocumentSetting?.('headStyle','title')}catch{}
  try{await v.onUnloadFile(file)}catch(e){err=(err??'')+' unload:'+e}
  console.log(JSON.stringify({file:path.basename(f),version:(text.match(/"version": ?(\d+)/)||[])[1],status:st,message:i<0?null:shown.slice(Math.max(0,i-5),i+110),writes:writes.length,err,notices:notices.splice(0)}));
 }
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
