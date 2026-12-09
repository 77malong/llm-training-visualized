import type {ReactNode} from 'react';

/** Shared course GPU shell. Coordinates are top-left; children use scene coordinates. */
export function GpuCard({x,y,width,height,id,title,status='',accent='#d8e1eb',children}:{x:number;y:number;width:number;height:number;id:number|string;title?:string;status?:string;accent?:string;children?:ReactNode}){
 const compact=width<150, radius=compact?8:18,header=compact?27:height>150?49:40;
 return <g>
 <rect x={x} y={y} width={width} height={height} rx={radius} fill="white" stroke={accent} strokeWidth="2"/>
 <path d={`M${x+radius},${y} H${x+width-radius} Q${x+width},${y} ${x+width},${y+radius} V${y+header} H${x} V${y+radius} Q${x},${y} ${x+radius},${y}`} fill="#203347"/>
 <text x={x+(compact?7:17)} y={y+(compact?19:header*.65)} fontSize={compact?14:21} fontWeight="800" fill="white">{title??<>GPU {id}</>}</text>
 {status?<text x={x+width-15} y={y+header*.65} textAnchor="end" fontSize="14" fill="#c6d6e5">{status}</text>:null}
 {children}
 </g>;
}

export function ScalarGpuCard({x,y,width=220,height=130,id,status,value,note='',accent='#d8e1eb',valueColor='#203347'}:{x:number;y:number;width?:number;height?:number;id:number;status:string;value:number|string;note?:string;accent?:string;valueColor?:string}){
 const header=height>150?49:40,cy=y+header+(height-header)*(note?.42:.5),cellHeight=note?42:Math.min(64,height-header-20),cellWidth=Math.min(90,width-40);
 return <GpuCard x={x} y={y} width={width} height={height} id={id} status={status} accent={accent}>
 <rect x={x+(width-cellWidth)/2} y={cy-cellHeight/2} width={cellWidth} height={cellHeight} rx="10" fill="#f5f7fb" stroke={accent} strokeWidth="1.5"/>
 <text x={x+width/2} y={cy+12} textAnchor="middle" fontSize="36" fontWeight="800" fill={valueColor}>{value}</text>
 {note?<text x={x+width/2} y={y+height-12} textAnchor="middle" fontSize="17" fill={valueColor}>{note}</text>:null}
 </GpuCard>;
}
