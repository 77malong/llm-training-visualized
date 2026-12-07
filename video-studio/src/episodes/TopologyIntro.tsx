import {ScalarGpuCard} from '../components/GpuCard';
import {AbsoluteFill} from 'remotion';

const ink='#203347', teal='#009c9b', muted='#78889a';
const tree=[{x:760,y:225},{x:420,y:425},{x:1100,y:425},{x:230,y:635},{x:610,y:635},{x:910,y:635},{x:1290,y:635},{x:230,y:850}];
const ring=(i:number)=>({x:960+675*Math.cos(-Math.PI/2+i*Math.PI/4),y:540+330*Math.sin(-Math.PI/2+i*Math.PI/4)});
const clamp=(p:number)=>Math.max(0,Math.min(1,p));
export function TopologyIntro({kind,seconds,narrationCaptions}:{kind:'ring'|'tree';seconds:number;narrationCaptions:{text:string;startMs:number;endMs:number}[]}){
 const cue=narrationCaptions.find(c=>c.text.includes(kind==='ring'?'按通信顺序':'按汇总和分发关系'));
 const start=(cue?.startMs??6500)/1000-.3;
 const p=clamp((seconds-start)/2.4),t=p*p*(3-2*p),lines=clamp((p-.72)/.28);
 const mix=(a:number,b:number)=>a+(b-a)*t;
 const shrink=clamp(p*3),size=(a:number,b:number)=>a+(b-a)*shrink;
 const targets=Array.from({length:8},(_,i)=>kind==='ring'?ring(i):tree[i]);
 const cap=narrationCaptions.find(c=>seconds*1000>=c.startMs&&seconds*1000<c.endMs);
 return <AbsoluteFill style={{background:'#f5f7fb',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}>
 <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at center,#009c9b10,transparent 65%)'}}/>
 <div style={{position:'absolute',left:70,top:28,fontSize:21,color:muted}}>大模型训练 · {kind==='ring'?'Ring':'Tree'} All-Reduce</div>
 <div style={{position:'absolute',left:70,top:76,fontSize:37,fontWeight:800}}>{kind==='ring'?'环形全归约：先建立逻辑环':'树形全归约：先建立逻辑树'}</div>
 <div style={{position:'absolute',right:65,top:30,fontSize:17,color:muted}}>4 台 × 8 卡　/　本段放大 S0 的 8 卡</div>
 <svg width="1920" height="1080">
 <defs><marker id="topo-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={teal}/></marker></defs>
 <g opacity={lines}>
 {kind==='ring'?targets.map((a,i)=>{const b=targets[(i+1)%8],angle=-Math.PI/2+(i+.55)*Math.PI/4,x=960+675*Math.cos(angle),y=540+330*Math.sin(angle),dx=-675*Math.sin(angle),dy=330*Math.cos(angle),len=Math.hypot(dx,dy);return <g key={i}><path d={`M${a.x},${a.y} A675,330 0 0 1 ${b.x},${b.y}`} stroke="#c3d1df" strokeWidth="3" fill="none"/><path d={`M${x-dx/len*14},${y-dy/len*14} l${dx/len*28},${dy/len*28}`} stroke={teal} strokeWidth="3" markerEnd="url(#topo-arrow)"/></g>;}):[[7,3],[3,1],[4,1],[5,2],[6,2],[1,0],[2,0]].map(([c,parent])=>{const a=targets[c],b=targets[parent],dx=b.x-a.x,dy=b.y-a.y,k=Math.min(100/Math.abs(dx),61/Math.abs(dy));return <path key={c} d={`M${a.x+dx*k},${a.y+dy*k} L${b.x-dx*k},${b.y-dy*k}`} stroke="#c3d1df" strokeWidth="3" fill="none" markerEnd="url(#topo-arrow)"/>;})}
 </g>
 <g opacity={1-clamp(p*3)}><text x="960" y="490" textAnchor="middle" fontSize="42" fontWeight="800" fill={ink}>同一组 GPU，八份本地输入</text><text x="960" y="545" textAnchor="middle" fontSize="26" fill={muted}>先看每张卡上的数</text></g>
 {targets.map((q,i)=>{const x=mix(267.5+((kind==='ring'&&i>=4)?7-i:i%4)*455,q.x),y=mix(i<4?267.5:827.5,q.y),w=size(365,kind==='ring'?220:204),h=size(165,kind==='ring'?130:128);return <g key={i} transform={`translate(${x},${y})`}>
 <ScalarGpuCard x={-w/2} y={-h/2} width={w} height={h} id={i} status="本地输入" value={i+1} note={p>0?`原始输入 ${i+1}`:''}/>
 </g>;})}
 <g opacity={lines}>
 <text x={kind==='ring'?960:1650} y={kind==='ring'?500:400} textAnchor="middle" fontSize="40" fontWeight="800" fill={teal}>{kind==='ring'?'逻辑环':'逻辑树'}</text>
 <text x={kind==='ring'?960:1650} y={kind==='ring'?552:454} textAnchor="middle" fontSize="23" fill={ink}>{kind==='ring'?'箭头表示数据传递顺序':'连线表示汇总与分发关系'}</text>
 </g>
 </svg>
 <div style={{position:'absolute',bottom:102,width:'100%',textAlign:'center',fontSize:18,color:muted}}>环和树表示逻辑通信关系，实际路径由互连拓扑决定</div>
 <div style={{position:'absolute',bottom:38,width:'100%',textAlign:'center',fontSize:30,fontWeight:600}}>{cap?.text??''}</div>
 </AbsoluteFill>;
}
