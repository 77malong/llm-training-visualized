import {AbsoluteFill, Sequence,  useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import tl from '../../content/E02/allreduce-v3-timeline.json';
const ink='#20333c',colors=['#087e83','#cd7135','#7660a7'];
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const result=[36,72,8];
function ArrayCells({values,x,y,active=-1}:{values:(number|string)[],x:number,y:number,active?:number}){
 return <g>{values.map((v,k)=><g key={k} opacity={active<0||k===active?1:.28}>
 <rect x={x+k*85} y={y} width="74" height="66" rx="9" fill={colors[k]+'15'} stroke={colors[k]} strokeWidth={active===k?4:2}/>
 <text x={x+k*85+37} y={y+45} textAnchor="middle" fill={colors[k]} fontSize="36" fontWeight="700">{v}</text>
 </g>)}</g>;
}
function View(){
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 const s=tl.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??tl.scenes[5];
 const idx=tl.scenes.indexOf(s),sec=(f-s.from)/fps;
 const anchor=(str:string)=>(s.captions.find(c=>c.text.includes(str))?.startMs??0)/1000;
 const cap=s.captions.find(c=>sec*1000>=c.startMs&&sec*1000<c.endMs);
 const second=idx===2&&sec<anchor('第三个');
 const active=idx===1?0:idx===2?(second?1:sec<anchor('三个位置')?2:-1):-1;
 const headings=['八张卡 · 每张卡一个数组','第一个位置，与第一个位置相加','每个位置，分别归约','每张卡，拿到完整的结果数组','矩阵和高维张量：仍然按对应位置','同一规则，也可以换一种运算'];
 const returned=idx===3?interpolate(sec,[.4,2],[0,1],clamp):idx>3?1:0;
 return <AbsoluteFill style={{background:'#faf8f1',color:ink,fontFamily:'Microsoft YaHei, sans-serif'}}>
 <div style={{position:'absolute',left:80,top:40,fontSize:25,color:colors[0],fontWeight:700}}>All-Reduce / 全归约</div>
 <div style={{position:'absolute',left:80,top:94,fontSize:42,fontWeight:700}}>{headings[idx]}</div>
 <div style={{position:'absolute',right:80,top:40,fontSize:19,color:'#78878a'}}>4 台服务器 × 8 卡　｜　本段放大 S0 的 8 卡</div>
 <svg width="1920" height="1080">
 {idx!==4? <>
 {Array.from({length:8},(_,i)=>{
 const x=80+i%4*465,y=i<4?230:705;
 const a=[i+1,(i+1)*2,1];
 return <g key={i}>
 <rect x={x} y={y} width="350" height="180" rx="20" fill="white" stroke={ink} strokeWidth="3"/>
 <text x={x+25} y={y+38} fontSize="24" fontWeight="700" fill={ink}>GPU {i}</text>
 <text x={x+325} y={y+38} textAnchor="end" fontSize="18" fill="#7b8987">{returned>=1?'结果':'输入'}</text>
 <g opacity={1-returned}><ArrayCells x={x+53} y={y+75} values={a} active={active}/></g>
 <g opacity={returned}><ArrayCells x={x+53} y={y+75} values={result}/></g>
 </g>;
 })}
 {idx===0?<g><text x="960" y="535" textAnchor="middle" fontSize="37" fill={ink}>对应位置相加</text><text x="960" y="603" textAnchor="middle" fontSize="30" fill={colors[0]}>每张卡都拿到完整结果</text></g>:null}
 {idx===1||idx===2?<g>
 <text x="960" y="465" textAnchor="middle" fontSize="19" fill="#7b8987">对应位置的算式 · 不表示实际通信路径</text>
 {[0,1,2].map(k=>{
 const show=k===0||idx===2&&(k===1||sec>=anchor('第三个'));
 const y=520+k*58;
 const nums=Array.from({length:8},(_,i)=>k===0?i+1:k===1?2*(i+1):1);
 const ready=k===0?idx===2||sec>=anchor('得到三十六'):k===1?sec>=anchor('得到七十二'):sec>=anchor('第三个')+1.8;
 return show?<g key={k} opacity={active<0||active===k?1:.4}>
 <text x="370" y={y} fontSize="25" fill={colors[k]}>位置 {k+1}</text>
 <text x="560" y={y} fontSize="32" fill={colors[k]} fontWeight="700">{nums.join(' + ')} = {ready?result[k]:'?'}</text>
 </g>:null;
 })}</g>:null}
 {idx===3?<g><text x="960" y="515" textAnchor="middle" fontSize="35" fill={ink}>All-Reduce（SUM）</text><ArrayCells x={838} y={550} values={result}/></g>:null}
 {idx===5?<g><text x="960" y="510" textAnchor="middle" fontSize="32" fill={ink}>求和 SUM　·　最大值 MAX　·　最小值 MIN　·　乘积 PROD</text><text x="960" y="600" textAnchor="middle" fontSize="30" fill={colors[0]}>训练中的用途：汇总同一个参数在各卡上的梯度</text></g>:null}
 </>:<g>
 <text x="170" y="280" fontSize="28" fill={ink}>二维矩阵举例（放大两张卡）</text>
 {[0,1,2].map(j=>{
 const x=190+j*550;
 const vals=j===0?[[1,2],[3,4]]:j===1?[[10,20],[30,40]]:[[11,22],[33,44]];
 return <g key={j}><text x={x+135} y="350" textAnchor="middle" fontSize="26" fill={ink}>{['GPU 0','GPU 1','两张卡都得到'][j]}</text>
 {vals.map((row,r)=>row.map((v,c)=><g key={r*2+c}><rect x={x+c*140} y={385+r*120} width="120" height="100" rx="12" fill={['#087e8315','#cd713515','#7660a715','#c2597315'][r*2+c]} stroke={r===0?colors[c]:'#7c728b'} strokeWidth="2"/><text x={x+c*140+60} y={450+r*120} textAnchor="middle" fontSize="44" fill={ink}>{v}</text></g>))}
 </g>;
 })}
 <text x="610" y="510" fontSize="46" fill={ink}>+</text><text x="1150" y="510" fontSize="46" fill={ink}>=</text>
 <text x="960" y="750" textAnchor="middle" fontSize="33" fill={colors[0]}>一维数组 → 二维矩阵 → 更高维张量</text>
 <text x="960" y="815" textAnchor="middle" fontSize="28" fill={ink}>对应位置做归约，输出形状不变</text>
 </g>}
 </svg>
 <div style={{position:'absolute',bottom:60,left:60,right:60,textAlign:'center'}}>{cap?<span style={{background:ink,color:'white',fontSize:31,padding:'10px 24px',borderRadius:8}}>{cap.text}</span>:null}</div>
 <div style={{position:'absolute',bottom:20,left:80,fontSize:16,color:'#7b8987'}}>操作语义示意 · 各卡数据形状、类型和位置含义一致 · 具体通信算法另讲</div>
 </AbsoluteFill>;
}
export const AllReduceV3=()=> <AbsoluteFill><View/>{tl.scenes.map(s=><Sequence key={s.id} name={s.id} from={s.from+15} durationInFrames={s.frames-15}><OptionalAudio file={`generated/E02-AllReduce-v3/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
