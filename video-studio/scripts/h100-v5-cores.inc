function Cores({f,scene}:{f:number;scene:string}){
 const isTensor=scene==='tensor',v=event(isTensor?'tensor':'cuda',f),p=v.p;
 const tile=(x:number,y:number,values:number[],color:string,highlight=-1)=> <g>{values.map((n,i)=><g key={i}><rect x={x+i*62} y={y} width="54" height="54" rx="8" fill={highlight===i?'#ffdfb4':'white'} stroke={color} strokeWidth={highlight===i?3:1.5}/><text x={x+i*62+27} y={y+36} textAnchor="middle" fontSize="24" fontWeight="800" fill={color}>{n}</text></g>)}</g>;
 const matrix=(x:number,y:number,values:number[],color:string)=> <g>{values.map((n,i)=><g key={i}><rect x={x+(i%2)*61} y={y+Math.floor(i/2)*61} width="54" height="54" rx="8" fill="white" stroke={color} strokeWidth="2"/><text x={x+(i%2)*61+27} y={y+Math.floor(i/2)*61+36} textAnchor="middle" fontSize="23" fontWeight="800" fill={color}>{n}</text></g>)}</g>;
 const index=Math.min(2,Math.floor(p*3));
 return <Shell title="SM 里的两种计算单元" subtitle="都参与计算 · 图中数字仅作示意">
 <rect x="135" y="220" width="1645" height="610" rx="22" fill="#eef4fa" stroke="#cddfeb" strokeWidth="2"/>
 <rect x="165" y="270" width="750" height="485" rx="18" fill="#fff7f1" stroke={isTensor?orange:'#e9d2c5'} strokeWidth={isTensor?4:2} opacity={isTensor?1:.62}/>
 <text x="200" y="320" fontSize="30" fontWeight="800" fill={orange}>Tensor Core</text><text x="200" y="354" fontSize="20" fill={muted}>矩阵乘加</text>
 <text x="220" y="415" fontSize="19" fill={teal}>输入块</text><text x="435" y="415" fontSize="19" fill={orange}>参数块</text><text x="678" y="415" fontSize="19" fill={purple}>结果块</text>
 {matrix(220,440,[1,2,3,4],teal)}{matrix(435,440,[2,0,0,2],orange)}
 <text x="390" y="512" fontSize="30" fill={muted}>×</text><text x="610" y="512" fontSize="30" fill={muted}>→</text>
 {v.done&&isTensor?matrix(678,440,[2,4,6,8],purple):<rect x="678" y="440" width="115" height="115" rx="8" fill="none" stroke="#cbb9df" strokeWidth="2" strokeDasharray="7 6"/>}
 {isTensor&&v.active&&<Token x={between(360,610,p)} y={600} label="矩阵块计算" color={orange}/>}
 <rect x="955" y="270" width="790" height="485" rx="18" fill="#f1f6ff" stroke={!isTensor?blue:'#c9d9ee'} strokeWidth={!isTensor?4:2} opacity={!isTensor?1:.62}/>
 <text x="990" y="320" fontSize="30" fontWeight="800" fill={blue}>CUDA Core</text><text x="990" y="354" fontSize="20" fill={muted}>通用数值运算：对应位置相加</text>
 <text x="1020" y="418" fontSize="18" fill={teal}>数组 A</text><text x="1260" y="418" fontSize="18" fill={blue}>数组 B</text><text x="1520" y="418" fontSize="18" fill={purple}>结果</text>
 {tile(1020,450,[1,2,3],teal,!isTensor&&v.active?index:-1)}{tile(1260,450,[4,5,6],blue,!isTensor&&v.active?index:-1)}
 <text x="1213" y="488" fontSize="28" fill={muted}>+</text><text x="1454" y="488" fontSize="28" fill={muted}>→</text>
 {[5,7,9].map((n,i)=><g key={i}><rect x={1520+i*62} y="450" width="54" height="54" rx="8" fill="white" stroke={purple} strokeWidth="1.5"/><text x={1547+i*62} y="486" textAnchor="middle" fontSize="24" fontWeight="800" fill={purple} opacity={!isTensor&&(v.done||v.active&&p>=(i+1)/3)?1:0}>{n}</text></g>)}
 {!isTensor&&v.active&&<Token x={between(1150,1510,p)} y={600} label={`第 ${index+1} 个位置`} color={blue}/>}
 <text x="175" y="800" fontSize="20" fill={muted}>示例为常见用法；具体由算子、数据类型和实现决定。</text>
 </Shell>;
}
