import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

// Public-architecture teaching diagrams; connections express functions, not metal traces.
const out = resolve(dirname(fileURLToPath(import.meta.url)), 'architecture-sxm5');
mkdirSync(out, {recursive:true});
const ink='#19354b', muted='#607889', blue='#256696', purple='#6b55a1', teal='#218b7c', orange='#b97829';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const rect=(x,y,w,h,fill,stroke='#d4e2e9',r=16,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2" ${extra}/>`;
const txt=(x,y,s,size=22,color=ink,weight=500,anchor='start')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(s)}</text>`;
const line=(x1,y1,x2,y2,color='#92a8b4',dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="3" ${dash?'stroke-dasharray="9 7"':''}/>`;
const head=(title,sub,tag)=>`${rect(0,0,1920,1200,'#f5f9fb','#f5f9fb',0)}${txt(70,80,title,43,ink,800)}${txt(72,123,sub,21,muted)}${rect(1540,45,310,56,'#e5f0f5','#e5f0f5',28)}${txt(1695,81,tag,21,blue,700,'middle')}`;
const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1200" viewBox="0 0 1920 1200"><g font-family="Microsoft YaHei, Noto Sans CJK SC, sans-serif">${body}</g></svg>`;

let a=head('H100 SXM5 · GPU 与显存结构','依据 NVIDIA 公布的架构整理：用数量与功能关系理解 GPU 内部','01 / GPU 整体');
a+=rect(60,155,1800,720,'#ffffff','#dbe7ed',25);
a+=txt(95,205,'GPU 芯片（GH100）',28,ink,800)+txt(95,238,'8 GPC  ·  66 TPC  ·  132 SM',21,muted,600);
// The GPC symbols illustrate groups, not the placement or SM distribution of individual GPCs.
for(let i=0;i<8;i++){
  const x=120+(i%4)*370,y=270+Math.floor(i/4)*145;
  a+=rect(x,y,335,118,'#eaf3fb','#c0d7e9',15)+txt(x+18,y+31,`GPC ${i+1}`,19,blue,800)+txt(x+18,y+57,'计算集群 · 包含多个 TPC',16,muted);
  a+=rect(x+18,y+70,132,30,'#ffffff','#b8d0e1',7)+txt(x+84,y+91,'TPC：2 个 SM',15,blue,700,'middle');
  a+=rect(x+162,y+70,154,30,'#ffffff','#b8d0e1',7)+txt(x+239,y+91,'其余 TPC 省略',15,muted,600,'middle');
}
a+=txt(1623,345,'每个 TPC',18,muted,600,'middle')+txt(1623,385,'2 个 SM',28,blue,800,'middle')+txt(1623,417,'单个 SM 见图 02',17,muted,600,'middle');
a+=line(900,535,900,558,'#84a8bc',true);
a+=rect(120,558,1640,65,'#e9f2f5','#bfd4dc',12)+txt(940,598,'片上互连  ·  功能连接示意',21,'#46697b',700,'middle');
a+=line(900,623,900,644,'#84a8bc',true);
a+=rect(120,644,1640,104,'#f0eafb','#d2c4e8',16)+txt(150,684,'L2 缓存',27,purple,800)+txt(150,718,'多个 SM 可访问 · 总容量 50 MB',19,muted,500);
for(let i=0;i<6;i++)a+=rect(800+i*145,672,120,44,'#ffffff','#c9b9df',8)+txt(860+i*145,700,'缓存分区',16,purple,700,'middle');
a+=txt(150,773,'缓存分区数量与摆放仅为示意',16,muted);
a+=line(900,754,900,785,'#84a8bc',true);
a+=rect(120,785,1640,76,'#e8f5ef','#b5dbcb',14)+txt(150,833,'HBM 显存控制器  ·  10 个，单个接口宽度 512 bit',23,teal,800);
for(let i=0;i<10;i++)a+=rect(1050+i*62,804,50,35,'#ffffff','#a9d5c5',6);
a+=txt(95,915,'HBM3 显存堆栈',26,teal,800)+txt(95,946,'与 GPU 芯片是不同芯片，位于同一封装内',18,muted);
for(let i=0;i<5;i++){let x=650+i*228;a+=line(x+90,861,x+90,890,'#96beb1',true)+rect(x,890,180,80,'#eaf8f4','#b5ddcf',12)+txt(x+90,923,`HBM ${i+1}`,20,teal,800,'middle')+txt(x+90,950,'16 GB',17,muted,600,'middle');}
a+=txt(95,1014,'其他对外接口',20,ink,800)+rect(270,984,340,54,'#edf3fc','#c7d7ef',12)+txt(440,1018,'PCIe 5.0 · 主机 / I/O',19,blue,700,'middle')+rect(630,984,340,54,'#fff3e7','#efd5b5',12)+txt(800,1018,'NVLink 4 · GPU 高速互连',19,orange,700,'middle');
a+=txt(95,1129,'示意说明：GPC / TPC 和缓存分区的位置、数量排布及连线不代表实际物理布局；未画出全部芯片功能。',18,muted);

let b=head('H100 · 一个 SM 的内部','依据 GH100 SM 架构图整理：4 个处理分区 + SM 内共享资源','02 / 单个 SM');
b+=rect(60,150,1800,930,'#ffffff','#dbe7ed',25);
b+=rect(100,180,1720,65,'#e5eef9','#c4d8eb',12)+txt(960,222,'L1 指令缓存  ·  为指令获取提供缓存',23,blue,800,'middle');
const labels=['处理分区 1','处理分区 2','处理分区 3','处理分区 4'];
for(let i=0;i<4;i++){
 const x=100+i*435,y=270,w=410;
 b+=rect(x,y,w,465,'#f7fafd','#cbdce8',16)+txt(x+22,y+34,labels[i],21,ink,800);
 b+=rect(x+18,y+52,w-36,47,'#e9eff9','#cbd8e9',8)+txt(x+w/2,y+82,'L0 指令缓存',18,blue,700,'middle');
 b+=rect(x+18,y+110,181,58,'#e2edf7','#c5d9e9',8)+txt(x+108,y+146,'Warp 调度器',17,blue,700,'middle');
 b+=rect(x+211,y+110,181,58,'#e2edf7','#c5d9e9',8)+txt(x+301,y+146,'指令分发单元',17,blue,700,'middle');
 b+=rect(x+18,y+180,w-36,58,'#f1eafa','#d4c4e8',8)+txt(x+w/2,y+216,'寄存器组 · 16,384 × 32 位',17,purple,700,'middle');
 b+=rect(x+18,y+250,w-36,60,'#fff2e5','#edd0ae',8)+txt(x+w/2,y+287,'FP32 / INT32 / FP64 运算单元',17,orange,700,'middle');
 b+=rect(x+18,y+322,w-36,52,'#e3f4ec','#bce0cc',8)+txt(x+w/2,y+354,'第 4 代 Tensor Core × 1',18,teal,800,'middle');
 b+=rect(x+18,y+385,181,51,'#ebf1f6','#cfdee7',8)+txt(x+108,y+417,'加载 / 存储单元',16,ink,700,'middle');
 b+=rect(x+211,y+385,181,51,'#ebf1f6','#cfdee7',8)+txt(x+301,y+417,'特殊功能单元',16,ink,700,'middle');
}
b+=rect(100,754,1720,58,'#e3f4ec','#bce0cc',11)+txt(960,791,'Tensor Memory Accelerator（TMA） · 支持全局内存与共享内存间的异步数据搬运',20,teal,800,'middle');
b+=rect(100,826,1720,100,'#f1eafa','#d5c7e6',13)+txt(960,862,'组合存储资源：L1 数据缓存 / 纹理缓存 / 共享内存',24,purple,800,'middle')+txt(960,898,'总计 256 KB / SM；共享内存最多可配置 228 KB / SM',18,muted,600,'middle');
b+=rect(100,942,1720,66,'#eaf3fb','#c0d7e9',11)+txt(960,983,'纹理单元 Tex × 4   ·   与纹理访问相关',20,blue,700,'middle');
b+=txt(95,1045,'SM 合计：4 个 Tensor Core  ·  128 个 FP32 CUDA Core  ·  64K 个 32 位寄存器',19,ink,700);
b+=txt(95,1129,'示意说明：分区内容依据公开架构归类；位置与尺寸为教学布局，未绘制芯片物理走线。',18,muted);
writeFileSync(resolve(out,'01-gpu-overview.svg'),svg(a));
writeFileSync(resolve(out,'02-sm-detail.svg'),svg(b));
console.log(out);
