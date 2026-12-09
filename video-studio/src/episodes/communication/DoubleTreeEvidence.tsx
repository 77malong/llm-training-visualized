import {ReferenceScreen,SourceRibbon} from '../../components/CollectiveReferences';
import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {OptionalAudio} from '../../components/OptionalAudio';
import {GpuCard} from '../../components/GpuCard';
import tl from '../../../content/E02/communication/double-tree-timeline.json';
const colors=['#009c9b','#e88936'],ink='#203347',muted='#78889a';
const points=[{x:450,y:260},{x:135,y:785},{x:240,y:610},{x:345,y:785},{x:450,y:435},{x:555,y:785},{x:660,y:610},{x:765,y:785}];
const clamp=(x:number)=>Math.max(0,Math.min(1,x)),ease=(x:number)=>x*x*(3-2*x),lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const initial=(i:number)=>({x:275+(i%4)*450,y:i<4?305:785});
const target=(i:number,col:number)=>({x:points[col?7-i:i].x+col*960,y:points[col?7-i:i].y});
function View(){
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),s=tl.scenes.find(s=>frame>=s.from&&frame<s.from+s.frames)??tl.scenes[7],idx=tl.scenes.indexOf(s),sec=(frame-s.from)/fps;
 const split=idx===0?0:idx===1?ease(clamp((sec-.6)/2.2)):idx===7?1-ease(clamp((sec-.5)/2)):1;
 const values=Array.from({length:8},(_,i)=>[i+1,(i+1)*10]),ready=Array.from({length:8},()=>[false,false]);
 for(const e of tl.events)if(frame>=e.end){values[e.to][e.col]=e.result;if(e.phase==='copy'||e.to===(e.col?7:0))ready[e.to][e.col]=true;}
 const active=tl.events.filter(e=>frame>=e.start&&frame<e.end);
 const titles=['双二叉树：两部分数据，两棵逻辑树','第一列走青色树，第二列走橙色树','同一张卡，在两棵树里分担不同工作','沿两棵树传递，在接收卡内相加','部分和继续向上，再加上接收卡的数','两个根节点，各自得到一个位置的总和','沿各自的树向下，写回对应位置','八张卡，都拿到完整数组 [36, 360]'];
 const cap=s.captions.find(c=>sec*1000>=c.startMs&&sec*1000<c.endMs);
 const geometry=(i:number,c:number)=>{const a=initial(i),b=target(i,c);return {x:lerp(a.x,b.x,split),y:lerp(a.y,b.y,split),w:lerp(330,170,split),h:lerp(150,108,split)};};
 const slot=(i:number,c:number)=>{const q=geometry(i,c);return {x:q.x+q.w*(c===0?-.2:.2),y:q.y+18};};
 if(s.id==='refs')return <ReferenceScreen kind="double" caption={cap?.text}/>;
 return <AbsoluteFill style={{background:'#f5f7fb',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}>
 <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 25% 50%,#009c9b0a,transparent 50%),radial-gradient(ellipse at 75% 50%,#e889360a,transparent 50%)'}}/>
 <div style={{position:'absolute',left:65,top:25,fontSize:20,color:muted}}>大模型训练 · Double Binary Tree All-Reduce</div>
 <div style={{position:'absolute',right:65,top:25,fontSize:17,color:muted}}>4 台 × 8 卡 / 放大 S0 的 8 卡</div>
 <div style={{position:'absolute',left:65,top:72,fontSize:36,fontWeight:800}}>{titles[idx]}</div>
 <svg width="1920" height="1080">
 <defs>{colors.map((color,c)=><marker key={c} id={`dt-arrow-${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={color}/></marker>)}</defs>
 <g opacity={split}>
 <line x1="960" y1="185" x2="960" y2="892" stroke="#d6e0eb" strokeDasharray="6 9"/>
 {[0,1].map(c=><g key={c}>
 <text x={450+c*960} y="165" fontSize="25" textAnchor="middle" fill={colors[c]} fontWeight="800">{c===0?'树 A · 第一个位置':'树 B · 第二个位置'}</text>
 {tl.parents[c].map((parent,child)=>{if(parent<0)return null;const from=idx>=6?parent:child,to=idx>=6?child:parent,a=target(from,c),b=target(to,c),dx=b.x-a.x,dy=b.y-a.y,k=Math.min(85/Math.abs(dx),54/Math.abs(dy));const on=active.some(e=>e.col===c&&e.to===to&&e.sources.includes(from));return <path key={child} d={`M${a.x+dx*k},${a.y+dy*k} L${b.x-dx*k},${b.y-dy*k}`} stroke={colors[c]} strokeWidth={on?5:2.5} opacity={on?1:.4} fill="none" markerEnd={`url(#dt-arrow-${c})`}/>;})}
 </g>)}
 </g>
 {[0,1].map(c=><g key={c} opacity={c===0?1:split}>
 {values.map((v,i)=>{const q=geometry(i,c),e=active.find(e=>e.col===c&&e.to===i),highlight=idx===2&&i===2;return <g key={i}>
 {e||highlight?<rect x={q.x-q.w/2-6} y={q.y-q.h/2-6} width={q.w+12} height={q.h+12} rx="22" fill={colors[c]+'12'} stroke={colors[c]} strokeWidth="2"/>:null}
 <GpuCard x={q.x-q.w/2} y={q.y-q.h/2} width={q.w} height={q.h} id={i} status={split>.9?(c?'B':'A'):''} accent={e||highlight?colors[c]:'#d8e1eb'}/>
 {[0,1].map(k=>{const x=q.x+q.w*(k===0?-.2:.2),y=q.y+18,w=lerp(105,61,split),opacity=k===c||split<.95?1:.25;return <g key={k} opacity={opacity}>
 <rect x={x-w/2} y={y-23} width={w} height="46" rx="9" fill={ready[i][k]?colors[k]+'15':'#f5f7fb'} stroke={colors[k]} strokeWidth={ready[i][k]?2:1}/>
 <text x={x} y={y+10} textAnchor="middle" fontSize={lerp(36,28,split)} fontWeight="800" fill={colors[k]}>{v[k]}</text>
 </g>;})}
 </g>;})}
 </g>)}
 {active.flatMap((e,j)=>e.sources.map((source,n)=>{const p=clamp((frame-e.start)/(e.arrive-e.start)),t=ease(p),a=slot(source,e.col),b=slot(e.to,e.col),x=lerp(a.x,b.x,t)+Math.sin(t*Math.PI)*(n===0?-25:25),y=lerp(a.y,b.y,t);return p<1?<g key={`${j}-${n}`} transform={`translate(${x},${y})`}><rect x="-31" y="-25" width="62" height="50" rx="10" fill={colors[e.col]} stroke="white" strokeWidth="3"/><text y="10" textAnchor="middle" fontSize="28" fill="white" fontWeight="800">{e.values[n]}</text></g>:null;}))}
 {idx>=3&&idx<=5?[0,1].map(c=>{const list=tl.events.filter(e=>e.col===c&&e.phase==='reduce'&&e.start>=s.from&&e.start<s.from+s.frames),e=list[0];if(!e)return null;return <g key={c}><rect x={70+c*960} y="875" width="820" height="66" rx="15" fill="white" stroke={colors[c]}/><text x={480+c*960} y="918" textAnchor="middle" fontSize="27" fill={colors[c]}>{`GPU ${e.to} 内：${e.base} + ${e.values.join(' + ')} = ${frame>=e.end?e.result:frame>=e.arrive?'?':'等待接收'}`}</text></g>;}):null}
 {idx===2?<g><text x="480" y="910" textAnchor="middle" fontSize="25" fill={colors[0]}>GPU 2：接收、相加，再向上转发</text><text x="1440" y="910" textAnchor="middle" fontSize="25" fill={colors[1]}>GPU 2：叶子，向父节点发送本地数</text></g>:null}
 {idx===6?<text x="960" y="915" textAnchor="middle" fontSize="29" fill={ink}>36 → 每卡第 1 格&#x3000;&#x3000;360 → 每卡第 2 格</text>:null}
 {idx===0||idx===7?<g opacity={1-split}><text x="960" y="525" textAnchor="middle" fontSize="42" fontWeight="800" fill={ink}>{idx===0?'每卡一个两元素数组':'[36, 360] × 8 张 GPU'}</text><text x="960" y="580" textAnchor="middle" fontSize="26" fill={muted}>{idx===0?'第一列：1～8　第二列：10～80':'两个位置都已写回，每张卡都有完整结果'}</text></g>:null}
 </svg>
 <div style={{position:'absolute',bottom:104,width:'100%',textAlign:'center',fontSize:19,color:muted,opacity:split}}>同一组 8 张 GPU 的两套逻辑关系 · 淡色格是另一棵树负责的位置</div>
 <div style={{position:'absolute',bottom:42,width:'100%',textAlign:'center',fontSize:29,fontWeight:600}}>{cap?.text??''}</div>
 <SourceRibbon kind="double"/>
 </AbsoluteFill>;
}
export const DoubleTreeEvidence=()=> <AbsoluteFill><View/>{tl.scenes.map(s=><Sequence key={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-DoubleTree-v2/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
