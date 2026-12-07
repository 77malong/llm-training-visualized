import {AbsoluteFill,Sequence,useCurrentFrame,interpolate} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import tl from '../../content/E02/allreduce-v2-timeline.json';
import events from '../../content/E02/allreduce-v2-events.json';
const ink='#20333c',teal='#087e83',orange='#dc7032';
const colors=['#138c9a','#c7782f','#648346','#9359a1','#cc6373','#457ab5','#9b8645','#588f7c'];
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const smooth=(x:number)=>x*x*(3-2*x);
const pos=(i:number)=>({x:80+i%4*480,y:i<4?270:660});
const initial=Array.from({length:8},(_,i)=>({value:i+1,sources:[i]}));
const point=(a:{x:number,y:number},b:{x:number,y:number},c:{x:number,y:number},t:number)=>({x:(1-t)**2*a.x+2*(1-t)*t*b.x+t*t*c.x,y:(1-t)**2*a.y+2*(1-t)*t*b.y+t*t*c.y});
function View(){
 const f=useCurrentFrame(),s=tl.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??tl.scenes[6],idx=tl.scenes.indexOf(s),sec=(f-s.from)/30;
 const cap=s.captions.find(c=>sec*1000>=c.startMs&&sec*1000<c.endMs);
 const anchor=(text:string)=> (s.captions.find(c=>c.text.includes(text))?.startMs??0)/1000;
 const round=idx<=3?0:idx===4?1:2;
 let start=0,end=0,add=1000,finish=1001;
 if(idx===1){start=.8;end=4.65;}
 if(idx===2){start=-10;end=-1;add=anchor('零号卡算');finish=anchor('两边都');}
 if(idx===3){start=.65;end=2.45;add=2.55;finish=3.3;}
 if(idx===4){start=anchor('零号卡和');end=anchor('把三和');add=end;finish=anchor('得到十');}
 if(idx===5){start=anchor('零号卡把');end=anchor('在卡里');add=end;finish=anchor('得到三十六');}
 const active=idx>=1&&idx<=5;
 const t=active?interpolate(sec,[start,end],[0,1],clamp):0;
 const done=idx===6||active&&sec>=finish;
 const focus=idx===0?interpolate(sec,[anchor('先看'),anchor('先看')+1.5],[0,1],clamp):idx<=2?1:idx===3?interpolate(sec,[0,1.4],[1,0],clamp):0;
 const z=smooth(focus);
 const before=idx<=2?initial:idx===3?initial:events.rounds[round].before;
 const after=events.rounds[round].after;
 const isParticipating=(i:number)=>idx===1||idx===2?i<2:idx===3?i>=2:active;
 const rowLabel=idx===0?'输入：每卡一个数':idx<=3?'第一轮 · 两张卡交换并相加':idx===4?'第二轮 · 换伙伴，合并四张卡':idx===5?'第三轮 · 合并全部八张卡':'每张卡都得到 36';
 return <AbsoluteFill style={{background:'#faf8f1',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}>
  <div style={{position:'absolute',inset:0,backgroundImage:'linear-gradient(#536c7810 1px, transparent 1px),linear-gradient(90deg,#536c7810 1px,transparent 1px)',backgroundSize:'44px 44px'}}/>
  <svg width="1920" height="1080" viewBox={`${25*z} ${145*z} ${1920-920*z} ${1080-517.5*z}`} style={{position:'absolute',inset:0}}>
   <defs><marker id="arrow-v2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={teal}/></marker></defs>
   {Array.from({length:8},(_,i)=>{
    if(!active||!isParticipating(i))return null;
    const j=i^(1<<round),a=pos(i),b=pos(j);let p0,p1,p2;
    if(round===2){p0={x:a.x+150+(i<4?-40:40),y:i<4?a.y+185:a.y};p2={x:b.x+150+(i<4?-40:40),y:i<4?b.y:b.y+185};p1={x:p0.x,y:(p0.y+p2.y)/2};}
    else if(round===1){p0={x:a.x+150,y:a.y};p2={x:b.x+150,y:b.y};p1={x:(p0.x+p2.x)/2,y:a.y-100-(i%2)*30-(i<j?0:25)};}
    else {p0={x:i<j?a.x+300:a.x,y:a.y+75+(i<j?-20:30)};p2={x:i<j?b.x:b.x+300,y:b.y+75+(i<j?-20:30)};p1={x:(p0.x+p2.x)/2,y:p0.y};}
    const p=point(p0,p1,p2,smooth(t));const show=sec>=start&&sec<finish+1;
    return <g key={'path'+i} opacity={show?1:0}>
     <path d={`M${p0.x},${p0.y} Q${p1.x},${p1.y} ${p2.x},${p2.y}`} fill="none" stroke={teal} strokeWidth="3" opacity={.65} markerEnd="url(#arrow-v2)"/>
     {t>0&&t<1?<g transform={`translate(${p.x},${p.y})`}><rect x="-35" y="-30" width="70" height="60" rx="9" fill={colors[i]} stroke={ink} strokeWidth="2"/><text y="0" textAnchor="middle" fontSize="28" fontWeight="800" fill="white">{before[i].value}</text><text y="20" textAnchor="middle" fontSize="13" fill="white">来自 G{i}</text></g>:null}
    </g>;
   })}
   {Array.from({length:8},(_,i)=>{
    const p=pos(i),participating=isParticipating(i),partner=i^(1<<round);
    const already=idx===3&&i<2;
    const d=idx===6?events.rounds[2].after[i]:already?events.rounds[0].after[i]:participating&&done?after[i]:before[i];
    const received=participating&&t>=1&&idx!==6;
    const calc=received&&sec>=add;
    const val=before[i].value,other=before[partner].value;
    const localDone=already||done;
    const detailed=idx===1||idx===2;
    const merge=calc?interpolate(sec,[add,finish],[0,1],clamp):0;
    return <g key={i} opacity={i>=2?1-focus:1}>
     {Array.from({length:7},(_,n)=><g key={n} stroke="#7c9297" strokeWidth="4"><path d={`M${p.x+30+n*39},${p.y-9} v9 M${p.x+30+n*39},${p.y+185} v9`}/></g>)}
     <rect x={p.x+5} y={p.y+7} width="300" height="185" rx="16" fill="#d9ded5"/>
     <rect x={p.x} y={p.y} width="300" height="185" rx="16" fill={localDone?'#eaf5ed':'#fffdf8'} stroke={localDone?teal:ink} strokeWidth="3"/>
     <rect x={p.x} y={p.y} width="300" height="38" rx="14" fill={ink}/><rect x={p.x} y={p.y+20} width="300" height="18" fill={ink}/>
     <text x={p.x+18} y={p.y+27} fontSize="20" fontWeight="700" fill="white">GPU {i}</text><text x={p.x+280} y={p.y+26} fontSize="15" textAnchor="end" fill="#d9e3de">初值 {i+1}</text>
     <text x={p.x+20} y={p.y+65} fontSize="15" fill="#61777e">{localDone?'当前合计':'本地数值'}</text>
     <text x={p.x+70} y={p.y+125} fontSize="57" textAnchor="middle" fontWeight="800" fill={localDone?teal:ink}>{d.value}</text>
     <path d={`M${p.x+139},${p.y+54} v78`} stroke="#c5d0c7"/>
     <text x={p.x+162} y={p.y+65} fontSize="15" fill={orange}>{received?`来自 GPU ${partner}`:detailed?'接收区':'接收区'}</text>
     <text x={p.x+219} y={p.y+119} fontSize="42" textAnchor="middle" fill={received?orange:'#c3cec5'} fontWeight="700">{received?other:'—'}</text>
     {calc&&!done?<g opacity={Math.sin(merge*Math.PI)}><circle cx={p.x+219-149*smooth(merge)} cy={p.y+100} r="30" fill="#fff1db" stroke={orange} strokeWidth="2"/><text x={p.x+219-149*smooth(merge)} y={p.y+111} textAnchor="middle" fontSize="28" fontWeight="800" fill={orange}>+{other}</text></g>:null}
     <text x={p.x+150} y={p.y+164} fontSize="23" textAnchor="middle" fontWeight="700" fill={calc?orange:teal}>{calc?`${val} + ${other}${done?' = '+after[i].value:' = ?'}`:localDone?`已合并 ${d.sources.length} 张卡`:idx===0?'准备交换':participating&&t>0&&t<1?'发送副本 →':''}</text>
     <text x={p.x} y={p.y+225} fontSize="14" fill="#687f83">贡献</text>
     {Array.from({length:8},(_,k)=><g key={k}><rect x={p.x+44+k*32} y={p.y+208} width="26" height="26" rx="5" fill={d.sources.includes(k)?colors[k]:'#e4e7df'}/><text x={p.x+57+k*32} y={p.y+226} fontSize="15" textAnchor="middle" fill={d.sources.includes(k)?'white':'#a5b2ac'}>{k+1}</text></g>)}
    </g>;
   })}
  </svg>
  <div style={{position:'absolute',left:80,top:40,fontSize:26,color:teal,fontWeight:700}}>All-Reduce <span style={{color:'#6a7f83',fontSize:20}}> / 递归倍增示例</span></div>
  <div style={{position:'absolute',left:80,top:88,fontSize:39,fontWeight:700}}>{rowLabel}</div>
  <div style={{position:'absolute',right:70,top:35,display:'flex',gap:8}}>{[0,1,2,3].map(i=><div key={i} style={{border:`1px solid ${i===0?teal:'#d3d9d0'}`,padding:'5px 10px',borderRadius:6,background:i===0?'#e8f3ed':'transparent',fontSize:14,color:i===0?teal:'#9da9a2'}}>S{i}<div style={{display:'grid',gridTemplateColumns:'repeat(4,6px)',gap:3,marginTop:5}}>{Array.from({length:8},(_,k)=><span key={k} style={{width:6,height:6,background:i===0?teal:'#c8d0c8'}}/>)}</div></div>)}</div>
  <div style={{position:'absolute',right:70,top:100,fontSize:17,color:'#778b8d'}}>S0 内 8 卡 · 连线为逻辑连接</div>
  {idx===6?<div style={{position:'absolute',left:650,top:530,fontSize:32,fontWeight:700,color:teal}}>1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 = 36</div>:null}
  <div style={{position:'absolute',bottom:65,left:80,right:80,textAlign:'center',height:55}}>{cap?<span style={{display:'inline-block',padding:'10px 24px',fontSize:31,borderRadius:8,background:ink,color:'white'}}>{cap.text}</span>:null}</div>
  <div style={{position:'absolute',bottom:22,left:80,fontSize:15,color:'#839492'}}>教学算法示例；不是 NCCL 唯一实现，也不是实测链路或耗时。</div>
 </AbsoluteFill>;
}
export const AllReduceV2=()=> <AbsoluteFill><View/>{tl.scenes.map(s=><Sequence key={s.id} name={s.id} from={s.from+15} durationInFrames={s.frames-15}><OptionalAudio file={`generated/E02-AllReduce-v2/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
