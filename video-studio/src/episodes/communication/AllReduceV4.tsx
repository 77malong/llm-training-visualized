import {GpuCard} from '../../components/GpuCard';
import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig,interpolate} from 'remotion';
import {OptionalAudio} from '../../components/OptionalAudio';
import tl from '../../../content/E02/communication/allreduce-v4-timeline.json';
const ink='#203347',muted='#748394',colors=['#009c9b','#e88936','#8364d4'];
const results=[36,72,8],initial=Array.from({length:8},(_,i)=>[i+1,2*(i+1),1]);
const clip={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const phase=(s:number,a:number,b:number)=>interpolate(s,[a,b],[0,1],clip);
const ease=(x:number)=>x*x*(3-2*x);
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
const card=(i:number)=>({x:85+i%4*455,y:i<4?185:745});
const cell=(i:number,k:number)=>{const p=card(i);return {x:p.x+85+k*96,y:p.y+105};};
function Chip({x,y,value,color,scale=1,opacity=1,tag}:{x:number,y:number,value:number|string,color:string,scale?:number,opacity?:number,tag?:string}){
 return <g transform={`translate(${x},${y}) scale(${scale})`} opacity={opacity}>
 <rect x="-37" y="-35" width="74" height="70" rx="13" fill={color} stroke="white" strokeWidth="3"/>
 <text y="12" textAnchor="middle" fontSize="36" fill="white" fontWeight="800">{value}</text>
 {tag?<text y="59" textAnchor="middle" fontSize="16" fill={muted}>{tag}</text>:null}</g>;
}
function Matrix({sec}:{sec:number}){
 // A short positional example: each input pair travels to the matching output cell.
 const k=Math.min(3,Math.floor(Math.max(0,sec-.5)/.85));
 const t=phase(sec,.5+k*.85,1.2+k*.85),done=sec>4;
 return <g>
 <rect x="120" y="250" width="1680" height="550" rx="32" fill="#ffffff" stroke="#dce4ec" strokeWidth="2"/>
 {[0,1,2].map(j=><g key={j}>
 <text x={355+j*590} y="320" textAnchor="middle" fontSize="26" fill={ink}>{['一张卡','另一张卡','两张卡都得到'][j]}</text>
 {[0,1,2,3].map(n=>{const x=245+j*590+n%2*125,y=410+Math.floor(n/2)*125;const ready=done||n<k||n===k&&t>=1;return <g key={n}>
 <rect x={x-48} y={y-45} width="98" height="90" rx="13" fill={colors[n%3]+'12'} stroke={colors[n%3]} strokeWidth={n===k&&!done?4:1.5}/>
 <text x={x} y={y+14} textAnchor="middle" fontSize="37" fontWeight="700" fill={colors[n%3]}>{j===0?n+1:j===1?10*(n+1):ready?11*(n+1):'·'}</text>
 </g>;})}</g>)}
 {!done&&t>0&&t<1?[0,1].map(j=><Chip key={j} x={mix(245+j*590+k%2*125,1425+k%2*125,ease(t))} y={410+Math.floor(k/2)*125-80*Math.sin(t*Math.PI)} value={(k+1)*(j===0?1:10)} color={colors[k%3]} scale={.7}/>):null}
 <text x="960" y="680" textAnchor="middle" fontSize="32" fill={ink}>形状可以变，位置对应关系不变</text>
 <text x="960" y="740" textAnchor="middle" fontSize="24" fill={muted}>一维数组&#x3000;→&#x3000;二维矩阵&#x3000;→&#x3000;更高维张量</text>
 </g>;
}
function View(){
 const f=useCurrentFrame(),{fps}=useVideoConfig(),s=tl.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??tl.scenes[5];
 const idx=tl.scenes.indexOf(s),sec=(f-s.from)/fps,k=idx-1,working=idx>=1&&idx<=3;
 const anchor=(text:string)=>(s.captions.find(c=>c.text.includes(text))?.startMs??0)/1000;
 const extractStart=idx===1?anchor('取出来'):.45;
 const extractEnd=idx===1?anchor('一到八'):idx===2?anchor('二、四'):1.7;
 const mergeStart=anchor('相加'),mergeEnd=mergeStart+.95;
 const returnStart=anchor('放回')+.12,returnEnd=returnStart+1.1;
 const take=phase(sec,extractStart,extractEnd),merge=phase(sec,mergeStart,mergeEnd),back=phase(sec,returnStart,returnEnd);
 const focusColor=working?colors[k]:colors[0];
 const cap=s.captions.find(c=>sec*1000>=c.startMs&&sec*1000<c.endMs);
 const late=idx===4;
 const completed=idx>3?3:working?k+(sec>=returnEnd+.245?1:0):0;
 const title=idx===0?'八份局部梯度 → 每卡一份完整结果':working?`第 ${idx} 个位置 · ${sec>=returnEnd+.245?'已写入每张卡':merge===1?'结果放回原位置':take===1?'这些数相加':'取出对应元素'}`:idx===4?'换成矩阵和张量，也是对应位置归约':'All-Reduce：归约后，每张卡都有完整结果';
 return <AbsoluteFill style={{background:'#f5f7fb',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}>
 <div style={{position:'absolute',inset:0,background:`radial-gradient(ellipse at 50% 50%, ${focusColor}12, transparent 65%)`}}/>
 <div style={{position:'absolute',left:80,top:35,fontSize:19,color:muted,letterSpacing:2}}>大模型训练 · 通信操作</div>
 <div style={{position:'absolute',left:80,top:82,fontSize:39,fontWeight:800}}>{title}</div>
 <div style={{position:'absolute',right:70,top:35,fontSize:18,color:muted}}>4 台 × 8 卡&#x3000;/&#x3000;放大 S0 内的 8 卡</div>
 <svg width="1920" height="1080">
 <defs><filter id="shadow4" x="-20%" y="-30%" width="150%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#2b3e60" floodOpacity=".09"/></filter></defs>
 <g opacity={late?.12:1}>
 {Array.from({length:8},(_,i)=>{
 const p=card(i),arrival=phase(sec,returnStart+i*.035,returnEnd+i*.035);
 const entry=idx===0?phase(sec,i*.06,.65+i*.06):1;
 return <g key={i} opacity={entry} transform={`translate(0,${(1-ease(entry))*30})`}>
 <GpuCard x={p.x} y={p.y} width={365} height={165} id={i} accent={completed===3?colors[0]:'#d8e1eb'} status={completed===3?'完整结果':completed>0?`${completed}/3 已更新`:'局部梯度'}/>
 {[0,1,2].map(j=>{
 const q=cell(i,j),updated=idx>3||working&&(j<k||j===k&&arrival>=1),selected=working&&j===k;
 const value=updated?results[j]:initial[i][j];
 const lift=selected&&!updated?Math.sin(Math.min(1,sec/.5)*Math.PI)*7:0;
 const fade=selected&&take>0&&!updated?.25:1;
 return <g key={j}>
 <rect x={q.x-40} y={q.y-37} width="80" height="74" rx="12" fill={updated?colors[j]+'15':'#f5f7fb'} stroke={selected||updated?colors[j]:'#dbe3eb'} strokeWidth={selected?3:1.5}/>
 <g opacity={fade} transform={`translate(0,${-lift})`}><text x={q.x} y={q.y+13} textAnchor="middle" fontSize="36" fontWeight="800" fill={selected||updated?colors[j]:ink}>{value}</text></g>
 {updated?<path d={`M${q.x+21} ${q.y-22} l4 4 l7 -8`} fill="none" stroke={colors[j]} strokeWidth="2"/>:null}
 {selected&&arrival>=1&&sec<returnEnd+i*.035+.5?<rect x={q.x-40-15*phase(sec,returnEnd+i*.035,returnEnd+i*.035+.5)} y={q.y-37-15*phase(sec,returnEnd+i*.035,returnEnd+i*.035+.5)} width={80+30*phase(sec,returnEnd+i*.035,returnEnd+i*.035+.5)} height={74+30*phase(sec,returnEnd+i*.035,returnEnd+i*.035+.5)} rx="15" fill="none" stroke={colors[j]} opacity={1-phase(sec,returnEnd+i*.035,returnEnd+i*.035+.5)}/>:null}
 </g>;
 })}</g>;
 })}
 </g>
 {idx===0?<g>
 <text x="960" y="480" textAnchor="middle" fontSize="31" fill={muted}>按对应位置相加，让每张卡都拿到结果</text>
 <g opacity={phase(sec,anchor('全归约'),anchor('全归约')+.5)} transform={`translate(0,${(1-phase(sec,anchor('全归约'),anchor('全归约')+.5))*20})`}>
 <text x="960" y="575" textAnchor="middle" fontSize="65" fontWeight="800" fill={colors[0]}>All-Reduce</text><text x="960" y="625" textAnchor="middle" fontSize="28" fill={ink}>全归约 · 这里选择求和 SUM</text></g>
 </g>:null}
 {working?<g>
 {/* Copies leave their original slots, align in a lane, then merge. */}
 {Array.from({length:8},(_,i)=>{
 const source=cell(i,k),lane={x:355+i*173,y:495};
 const move=ease(take),combine=ease(merge);
 const x=mix(mix(source.x,lane.x,move),960,combine),y=mix(mix(source.y,lane.y,move),565,combine);
 const visible=sec>=extractStart&&merge<1;
 return <g key={i}>
 {take>0&&take<1?<path d={`M${source.x},${source.y} L${lane.x},${lane.y}`} stroke={colors[k]} strokeWidth="2" strokeDasharray="4 7" opacity=".2" fill="none"/>:null}
 {visible?<Chip x={x} y={y} value={initial[i][k]} color={colors[k]} scale={1-.5*combine} opacity={1-combine*.6} tag={take>=1&&merge===0?`GPU ${i}`:undefined}/>:null}
 {take>=1&&merge<1&&i<7?<text x={lane.x+86} y={lane.y+10} textAnchor="middle" fontSize="27" fill={muted} opacity={1-merge}>+</text>:null}
 </g>;
 })}
 {merge>0?<g opacity={phase(merge,.65,1)}>
 <circle cx="960" cy="565" r={57+12*Math.sin(merge*Math.PI)} fill={colors[k]+'15'}/>
 <Chip x={960} y={565} value={results[k]} color={colors[k]} scale={1.2} opacity={back<1?1:.8}/>
 <text x="960" y="645" textAnchor="middle" fontSize="23" fill={colors[k]}>放入第 {idx} 个位置</text>
 </g>:null}
 {Array.from({length:8},(_,i)=>{
 const q=cell(i,k),p=phase(sec,returnStart+i*.035,returnEnd+i*.035),e=ease(p);
 return p>0&&p<1?<g key={'return'+i}>
 <path d={`M960,565 L${q.x},${q.y}`} stroke={colors[k]} opacity=".15" fill="none" strokeWidth="2"/>
 <Chip x={mix(960,q.x,e)} y={mix(565,q.y,e)} value={results[k]} color={colors[k]} scale={1-.1*Math.sin(p*Math.PI)}/>
 </g>:null;
 })}
 {sec>returnEnd+.35?<g opacity={phase(sec,returnEnd+.35,returnEnd+.65)}><text x="960" y="470" textAnchor="middle" fontSize="28" fill={colors[k]}>{idx===3?'八张卡都已拿到 [36, 72, 8]':`第 ${idx} 个位置已更新，其余位置继续处理`}</text></g>:null}
 </g>:null}
 {idx===4?<Matrix sec={sec}/>:null}
 {idx===5?<g>
 {['SUM 求和','MAX 最大值','MIN 最小值','PROD 乘积'].map((label,i)=><g key={i} opacity={phase(sec,i*.35,i*.35+.45)} transform={`translate(0,${20*(1-phase(sec,i*.35,i*.35+.45))})`}>
 <rect x={250+i*370} y="455" width="310" height="85" rx="18" fill={i===0?colors[0]:ink}/><text x={405+i*370} y="508" textAnchor="middle" fontSize="28" fontWeight="700" fill="white">{label}</text>
 </g>)}
 <text x="960" y="625" textAnchor="middle" fontSize="29" fill={ink}>同一位置 ↔ 同一参数的梯度</text>
 </g>:null}
 </svg>
 <div style={{position:'absolute',left:80,bottom:23,fontSize:15,color:muted}}>按位置展开讲解，不表示通信路径或执行顺序；形状、类型与位置含义一致。</div>
 <div style={{position:'absolute',left:80,right:80,bottom:70,textAlign:'center'}}>{cap?<span style={{display:'inline-block',padding:'10px 23px',background:ink,color:'white',fontSize:30,borderRadius:10}}>{cap.text}</span>:null}</div>
 <div style={{position:'absolute',left:0,bottom:0,height:4,width:`${f/tl.frames*100}%`,background:focusColor}}/>
 </AbsoluteFill>;
}
export const AllReduceV4=()=> <AbsoluteFill><View/>{tl.scenes.map(s=><Sequence key={s.id} name={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-AllReduce-v4/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
