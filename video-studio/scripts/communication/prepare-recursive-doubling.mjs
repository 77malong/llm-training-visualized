import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {root,run,findPython,probe} from '../lib.mjs';
const id='E02-RecursiveDoubling-v1',dir=path.join(root,'public/generated',id),out=path.join(root,'out/E02/recursive-doubling-v1');
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(out,{recursive:true});
const scenes=[
 {id:'intro',title:'递归加倍 All-Reduce',narration:'这段视频讲递归加倍全归约。还是八张卡，每卡两个数。我们看它怎样通过三轮交换，让每张卡都拿到两个位置的总和。'},
 {id:'why',title:'每轮换一个伙伴，合并双方已有的结果',narration:'每张卡先找一个伙伴，互换数组，再各自在卡内相加。下一轮，换一个伙伴，把已经算出的部分和继续交换。这样，每张卡汇总的数据来源，就从一张变成两张、四张，最后八张。'},
 {id:'r1',title:'第 1 轮 · 0↔1　2↔3　4↔5　6↔7',narration:'第一轮，零号和一号配对，二号和三号配对，另外四张卡也两两配对。画面把伙伴放在上下两排，表示逻辑通信关系。双方互相发送自己的两个数。零号卡内，第一格，一加二，得到三；第二格，十加二十，得到三十。一号卡也在自己卡内相加，得到同样的结果。其他三对同时完成。'},
 {id:'r2',title:'第 2 轮 · 0↔2　1↔3　4↔6　5↔7',narration:'第二轮，零号换成和二号交换，一号找三号，四号找六号，五号找七号。双方互相发送上一轮的部分和。零号卡内，第一格，三加七，得到十；第二格，三十加七十，得到一百。两边分别包含零、一号和二、三号的数据，来源没有重复。现在，每张卡都有四张卡的部分和。'},
 {id:'r3',title:'第 3 轮 · 0↔4　1↔5　2↔6　3↔7',narration:'第三轮，零号和四号交换，一号和五号，二号和六号，三号和七号。双方互相发送四张卡的部分和。零号卡内，第一格，十加二十六，得到三十六；第二格，一百加二百六十，得到三百六十。伙伴也在本地完成相加，八张卡都拿到了完整数组。'},
 {id:'result',title:'三轮之后：八张卡都拿到 [36, 360]',narration:'所以，这里不需要再单独广播。每轮双方都接收、都相加，三轮之后结果就齐了。递归加倍，翻倍的是每张卡覆盖的数据来源，传的数组始终只有两个数。'},
 {id:'cost',title:'少轮次的代价：每轮都传整个数组、各卡都计算',narration:'算一下这次的开销。每轮八张卡各发送一次，三轮共二十四次发送，传了四十八个数。每张卡每轮做两次加法，全体一共四十八次。轮次少，但每轮都要传完整数组，因此不能只看轮数，就说它一定更快。'},
 {id:'refs',title:'参考论文与固定代码',narration:'算法依据来自这篇集体通信论文，配对和本地相加对照屏幕上的固定版本代码。这里演示八个逻辑参与者，没有运行实际训练或性能测试。'}
];
fs.writeFileSync(path.join(dir,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
run(findPython(),[path.join(root,'scripts/tts.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){
 const {words}=JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json')));assert.equal(norm(words.map(w=>w.text).join('')),norm(s.narration));
 const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));
 let offset=0;s.captions=[];
 for(const clause of s.narration.match(/[^，。！？；：]+[，。！？；：]?/g))for(const text of clause.match(/.{1,22}/gu)){
  const len=[...norm(text)].length;if(!len)continue;s.captions.push({text,startMs:200+chars[offset].start,endMs:200+chars[offset+len-1].end,timestampMs:null,confidence:null});offset+=len;
 }
 s.from=from;s.frames=Math.ceil((Number(probe(path.join(dir,s.id+'.mp3')).format.duration)+.8)*30);from+=s.frames;
}
const cue=(s,text,end=false)=>{const c=s.captions.find(c=>c.text.includes(text));assert.ok(c,'Missing cue '+text);return s.from+Math.round((end?c.endMs:c.startMs)*.03);};
let state=Array.from({length:8},(_,i)=>[i+1,(i+1)*10]),groups=state.map((_,i)=>[i]);const rounds=[];
for(let r=0;r<3;r++){
 const s=scenes.find(s=>s.id==='r'+(r+1)),mask=1<<r,before=structuredClone(state),oldGroups=structuredClone(groups);
 const after=before.map((v,i)=>v.map((n,k)=>n+before[i^mask][k]));
 groups=oldGroups.map((g,i)=>{assert.equal(g.filter(n=>oldGroups[i^mask].includes(n)).length,0);return [...g,...oldGroups[i^mask]].sort((a,b)=>a-b);});
 const send=cue(s,'双方互相发送'),arrive=cue(s,'零号卡内'),sum0=cue(s,['得到三；','得到十；','得到三十六；'][r],true),sum1=cue(s,['得到三十。','得到一百。','得到三百六十。'][r],true);
 assert.ok(send<arrive&&arrive<sum0&&sum0<sum1&&sum1<s.from+s.frames);
 rounds.push({round:r+1,mask,from:s.from,morphEnd:s.from+54,send,arrive,sum0,sum1,before,after,groups,oldGroups,pairs:Array.from({length:8},(_,i)=>i).filter(i=>i<(i^mask)).map(i=>[i,i^mask])});state=after;
}
assert.deepEqual(state,Array.from({length:8},()=>[36,360]));assert.ok(groups.every(g=>g.length===8));
const timeline={fps:30,frames:from,scenes,rounds};
fs.writeFileSync(path.join(root,'content/E02/communication/recursive-doubling-v1-timeline.json'),JSON.stringify(timeline,null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};
const caps=scenes.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));
fs.writeFileSync(path.join(out,'RecursiveDoubling.srt'),caps.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));
fs.writeFileSync(path.join(root,'content/E02/communication/recursive-doubling-v1-narration.md'),'# 递归加倍全归约\n\n'+scenes.map(s=>`## ${s.title}\n\n${s.narration}`).join('\n\n'));
fs.writeFileSync(path.join(out,'static-check.json'),JSON.stringify({source:'MPICH 5335f4b8fc88962ed38a6d933832b7e8e96e5306',rounds:3,inputs:8,elementsPerCard:2,allResults:state,disjointContributions:true,scalarAdds:48,directedSends:24,sentElements:48,captionTextMatchesTTS:true,trainingExecuted:false},null,2));
console.log(`Prepared ${from} frames / ${from/30}s`);
