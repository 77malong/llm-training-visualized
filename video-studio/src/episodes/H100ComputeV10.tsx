import {AbsoluteFill} from 'remotion';
import {GpuCard} from '../components/GpuCard';

const ink='#203347', muted='#627a8e', teal='#087f80', orange='#c65f32', blue='#326c9c', purple='#7358ad';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
type State={active:boolean;done:boolean;p:number};
const Cell=({x,y,n,color,lit=false}:{x:number;y:number;n?:number;color:string;lit?:boolean})=><g><rect x={x} y={y} width="68" height="68" rx="12" fill={lit?'#fff1d8':'white'} stroke={color} strokeWidth={lit?3:1.6}/>{n!==undefined&&<text x={x+34} y={y+46} textAnchor="middle" fontSize="30" fontWeight="800" fill={color}>{n}</text>}</g>;
const Flying=({x,y,n,color}:{x:number;y:number;n:number;color:string})=><g><circle cx={x} cy={y+3} r="26" fill="#b5c7d6" opacity=".23"/><circle cx={x} cy={y} r="25" fill="white" stroke={color} strokeWidth="3"/><text x={x} y={y+9} textAnchor="middle" fontSize="25" fontWeight="800" fill={color}>{n}</text></g>;

export function H100ComputeV10({scene,state}:{scene:string;state:State}){
 const isTensor=scene==='tensor',p=state.done?1:state.p;
 const fly=ease((p-.06)/.42),calc=ease((p-.49)/.13),first=ease((p-.67)/.13),rest=ease((p-.86)/.12);
 const matrix=(x:number,y:number,values:number[],color:string,highlight:(i:number)=>boolean,visible:(i:number)=>boolean=()=>true)=>values.map((n,i)=><Cell key={i} x={x+(i%2)*78} y={y+Math.floor(i/2)*78} n={visible(i)?n:undefined} color={color} lit={highlight(i)}/>);
 return <AbsoluteFill style={{background:'#f7f9fc',fontFamily:'Microsoft YaHei, sans-serif'}}><svg width="1920" height="1080" viewBox="0 0 1920 1080">
  <text x="90" y="70" fontSize="40" fontWeight="800" fill={ink}>{isTensor?'Tensor Core：矩阵乘加':'CUDA Core：通用数值运算'}</text>
  <text x="90" y="106" fontSize="19" fill={muted}>{isTensor?'从一个结果位置看输入与权重怎样参与计算':'用两个数组对应位置相加，观察数据和结果的位置'}</text>
  <GpuCard x={80} y={135} width={1760} height={822} id="0" status="H100 · 放大一个 SM" accent="#ccd9e4">
  {isTensor?<>
   <text x="235" y="320" fontSize="25" fontWeight="800" fill={teal}>输入矩阵</text><text x="505" y="320" fontSize="25" fontWeight="800" fill={orange}>权重矩阵</text><text x="1450" y="320" fontSize="25" fontWeight="800" fill={purple}>结果矩阵</text>
   {matrix(235,365,[1,2,3,4],teal,i=>i<2&&p>.03&&p<.7)}
   {matrix(505,365,[2,1,1,3],orange,i=>i%2===0&&p>.03&&p<.7)}
   <text x="429" y="448" fontSize="36" fill={muted}>×</text>
   <rect x="805" y="340" width="480" height="260" rx="30" fill="#fff4e8" stroke="#e5b999" strokeWidth="2"/>
   <rect x="825" y="360" width="440" height="220" rx="21" fill="#fffaf6" stroke="#f0d8c6" strokeWidth="2"/>
   <text x="1045" y="406" textAnchor="middle" fontSize="26" fontWeight="800" fill={orange}>Tensor Core</text>
   <text x="1045" y="443" textAnchor="middle" fontSize="18" fill={muted}>矩阵乘加 · 计算过程示意</text>
   {state.active&&p<.55&&[...[1,2].map((n,i)=>({n,x:269+i*78,y:399,dx:955+i*74,dy:493,color:teal})),...[2,1].map((n,i)=>({n,x:539,y:399+i*78,dx:1100+i*74,dy:493,color:orange}))].map((a,i)=><Flying key={i} n={a.n} x={mix(a.x,a.dx,fly)} y={mix(a.y,a.dy,fly)} color={a.color}/>)}
   <g opacity={calc}><text x="1045" y="520" textAnchor="middle" fontSize="30" fontWeight="800" fill={ink}>1 × 2 + 2 × 1 = 4</text></g>
   <path d="M 1300 447 H 1412" stroke="#b2c3d1" strokeWidth="3" strokeDasharray="7 7"/><path d="M 1402 438 L 1412 447 L 1402 456" fill="none" stroke="#b2c3d1" strokeWidth="3"/>
   {matrix(1450,365,[4,7,10,15],purple,i=>i===0&&first>0&&rest<1,i=>i===0?first>.5:rest>.5)}
   {p>.65&&p<.82&&<Flying n={4} x={mix(1250,1484,first)} y={mix(515,399,first)} color={purple}/>}
   <text x="235" y="675" fontSize="21" fill={muted}>先看输入矩阵的第一行和权重矩阵的第一列</text>
   <text x="235" y="711" fontSize="20" fill={muted}>算出结果的左上角；其余位置按矩阵乘法得到。</text>
   <text x="235" y="789" fontSize="19" fill={muted}>二维小矩阵用于说明计算，实际运算规模和底层实现不同。</text>
  </>:<>
   <text x="240" y="320" fontSize="25" fontWeight="800" fill={teal}>数组 A</text><text x="500" y="320" fontSize="25" fontWeight="800" fill={blue}>数组 B</text><text x="1450" y="320" fontSize="25" fontWeight="800" fill={purple}>结果数组</text>
   <rect x="825" y="338" width="405" height="340" rx="30" fill="#edf5ff" stroke="#b0cbe7" strokeWidth="2"/><text x="1027" y="380" textAnchor="middle" fontSize="26" fontWeight="800" fill={blue}>CUDA Core 计算</text><text x="1027" y="410" textAnchor="middle" fontSize="18" fill={muted}>对应位置的数值相加 · 示意</text>
   {[0,1,2].map(i=>{const y=435+i*88;return <g key={i}>
    <text x="195" y={y+44} fontSize="19" fill={muted}>位置 {i+1}</text><Cell x={260} y={y} n={i+1} color={teal} lit={p>.02&&p<.65}/><Cell x={520} y={y} n={i+4} color={blue} lit={p>.02&&p<.65}/><text x="408" y={y+46} textAnchor="middle" fontSize="30" fill={muted}>+</text>
    <path d={`M 620 ${y+34} H 802`} stroke="#bed0df" strokeWidth="2" strokeDasharray="7 8"/><path d={`M 1240 ${y+34} H 1420`} stroke="#bed0df" strokeWidth="2" strokeDasharray="7 8"/>
    {p>.02&&p<.61&&<><Flying x={mix(294,965,fly)} y={y+34} n={i+1} color={teal}/><Flying x={mix(554,1090,fly)} y={y+34} n={i+4} color={blue}/></>}
    <g opacity={calc}><text x="1027" y={y+44} textAnchor="middle" fontSize="24" fontWeight="800" fill={ink}>{i+1} + {i+4} = {2*i+5}</text></g>
    <Cell x={1450} y={y} n={p>.83?2*i+5:undefined} color={purple}/>
    {p>.66&&p<.83&&<Flying x={mix(1200,1484,first)} y={y+34} n={2*i+5} color={purple}/>}
   </g>})}
   <text x="240" y="790" fontSize="19" fill={muted}>三个位置可各自计算；实际线程和计算单元的映射取决于实现。</text>
  </>}
  </GpuCard>
 </svg></AbsoluteFill>;
}
