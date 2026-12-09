import {mkdirSync, writeFileSync} from 'node:fs';

const output = new URL('../out/E02/h100-opening-plan-v3/', import.meta.url);
mkdirSync(output, {recursive: true});

const ink = '#1b3449';
const muted = '#52697d';
const blue = '#2a6292';
const teal = '#1b7566';
const purple = '#61458a';
const orange = '#985224';
const page = '#f3f7fb';
const hierarchy = {
  gpc: {fill: '#eaf3fc', border: '#a6c8e5', accent: blue},
  tpc: {fill: '#f0ebfa', border: '#cec0e6', accent: purple},
  sm: {fill: '#ffe4c8', border: '#edc49a', accent: orange},
};
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const rect = (x,y,w,h,fill,stroke='none',radius=16,weight=1.6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
const label = (x,y,value,size=24,color=ink,weight=600,anchor='start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${escape(value)}</text>`;
const line = (d,color,width=2.5,dash='') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const middle = (x,y,value,size=24,color=ink,weight=700) => label(x,y,value,size,color,weight,'middle');
const dot = (x,y,color,r=5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;

function frame(title,sub) {
  return rect(0,0,1920,1080,page,'none',0) +
    label(90,97,title,55,ink,800) + label(93,144,sub,23,muted,500) +
    rect(78,186,1764,727,'#ffffff','#c7d9e7',26) +
    `<path d="M104 186 H1816 Q1842 186 1842 212 V242 H78 V212 Q78 186 104 186" fill="#203347"/>` +
    label(107,222,'H100 训练显卡',22,'#fff',800) +
    label(1807,222,'芯片与显存 · 功能示意',18,'#c7d9e7',500,'end') +
    line('M1254 265 V880','#dae5ee',2) +
    label(90,1037,'H100 SXM5 80 GB · 模块位置和比例为教学示意',17,muted,500);
}

function gpcThumbnail(x,y,selected,expanded) {
  const {gpc,tpc,sm} = hierarchy;
  let art = rect(x,y,162,117,gpc.fill,selected?gpc.accent:gpc.border,12,selected?3:1.6);
  if(selected) art += label(x+14,y+18,'GPC',14,gpc.accent,800);
  for(let i=0;i<2;i++) {
    const tpcX=x+13+i*62;
    art += rect(tpcX,y+24,55,70,tpc.fill,tpc.border,7,1.7);
    for(let j=0;j<2;j++) {
      art += rect(tpcX+8,y+33+j*26,39,18,sm.fill,sm.border,4,1.4);
    }
  }
  art += middle(x+143,y+65,'···',17,tpc.accent);
  return `<g opacity="${expanded && !selected ? .55 : 1}">${art}</g>`;
}

function hierarchyLegend() {
  return Object.entries(hierarchy).map(([key,color],i)=>{
    const x=850+i*94;
    return rect(x,367,22,17,color.fill,color.border,5) + label(x+30,382,key.toUpperCase(),17,color.accent,750);
  }).join('') + label(850,414,'省略号表示同组的其他 TPC。',16,muted,550);
}

function hierarchyRoles() {
  const roles = [
    ['gpc','GPC · 组织协作范围','把多个 TPC 归在同一区域','支持成组的线程块协作'],
    ['tpc','TPC · 将单元分组','每组包含两个 SM','用来组织芯片里的执行单元'],
    ['sm','SM · 执行线程块','接手分配来的线程块','执行其中的计算和读写指令'],
  ];
  return roles.map(([key,title,firstLine,secondLine],i)=>{
    const x=443+i*242;
    const {fill,border,accent}=hierarchy[key];
    return rect(x,730,224,85,fill,border,10) + label(x+13,754,title,18,accent,800) +
      label(x+13,778,firstLine,15,ink,550) + label(x+13,799,secondLine,15,ink,550);
  }).join('');
}

function packageView(expanded) {
  let s = rect(106,271,1124,606,'#f1f7fb','#c4d7e6',22) +
    label(133,315,'先看封装上的两部分',26,ink,750) +
    rect(132,347,247,487,'#e8f6f0','#b7ddcc',20) +
    label(154,392,'高带宽显存',28,teal,800) +
    rect(300,368,61,29,'#d5efe5','#a8d2c3',7) + middle(330.5,388,'HBM',15,teal,800) +
    label(154,423,'HBM3 · 保存训练数据',18,teal,600);
  for(let i=0;i<5;i++) {
    const y=450+i*54;
    s += rect(155,y,200,40,'#d5efe5','#a8d2c3',9) +
      middle(255,y+29,`堆栈 ${i+1}`,16,teal);
  }
  s += middle(255,781,'五组显存 · 共 80 GB',20,teal,750);
  s += rect(411,347,791,487,'#dfeefd','#a7c6e6',21) +
    label(442,392,'图形处理器芯片',32,blue,800) +
    label(442,423,expanded?'多个计算组分担工作，展开其中一个。':'执行训练中的计算',18,blue,600);
  for(let i=0;i<8;i++) {
    const x=443+(i%4)*182, y=460+Math.floor(i/4)*136;
    s += gpcThumbnail(x,y,expanded&&i===3,expanded);
  }
  if(expanded) {
    s += hierarchyLegend() + hierarchyRoles();
  } else {
    s += label(443,782,'同一块芯片里有很多可以并行工作的单元。',19,blue,650);
  }
  if(expanded) s += line('M1151 460 L1285 378 M1151 577 L1285 806','#3d79aa',3,'10 7');
  return s;
}

function openingPanel() {
  return label(1292,324,'训练先要解决两件事',30,ink,800) +
    rect(1288,359,523,176,'#e7f6ef','#b9dece',18) + dot(1323,400,teal,8) +
    label(1346,410,'数据放在哪里？',30,teal,800) +
    label(1322,464,'输入、模型权重和训练产生的中间值',21,ink,550) +
    label(1322,499,'会用到这张卡的显存。',21,ink,550) +
    rect(1288,556,523,176,'#e8f2fd','#b8d2ec',18) + dot(1323,597,blue,8) +
    label(1346,607,'这些数据由谁处理？',30,blue,800) +
    label(1322,661,'芯片里有许多计算单元，',21,ink,550) +
    label(1322,696,'可以同时处理不同的计算任务。',21,ink,550);
}

function detailPanel() {
  return label(1292,324,'展开选中的计算组',30,ink,800) +
    rect(1288,358,523,490,hierarchy.gpc.fill,hierarchy.gpc.border,18) +
    label(1314,400,'GPU 处理集群（GPC）',27,blue,800) +
    label(1314,429,'GPU Processing Cluster',16,blue,550) +
    label(1314,461,'组织相邻的计算资源，组内可协作。',20,ink,600) +
    rect(1313,483,473,281,hierarchy.tpc.fill,hierarchy.tpc.border,15) +
    label(1333,522,'纹理处理集群（TPC）',25,purple,800) +
    label(1333,548,'Texture Processing Cluster',16,purple,550) +
    label(1333,578,'把两个计算单元组成一个硬件分组。',18,ink,550) +
    label(1333,619,'流式多处理器（SM）',21,orange,800) +
    label(1333,643,'Streaming Multiprocessor',15,orange,550) +
    rect(1333,659,208,76,hierarchy.sm.fill,hierarchy.sm.border,9) + middle(1437,690,'流式多处理器 1',17,orange) + middle(1437,716,'执行线程块',14,orange,550) +
    rect(1556,659,208,76,hierarchy.sm.fill,hierarchy.sm.border,9) + middle(1660,690,'流式多处理器 2',17,orange) + middle(1660,716,'执行线程块',14,orange,550) +
    rect(1313,782,473,44,hierarchy.tpc.fill,hierarchy.tpc.border,10,1.4) +
    label(1333,811,'同一处理集群里的其他纹理处理集群',16,purple,550) +
    middle(1752,808,'···',22,purple);
}

const scenes = [
  {file:'01-opening', title:'训练时，一张显卡在做什么？', sub:'用一张 H100 看看数据如何存放、计算如何执行', expanded:false,
    caption:'你手上的这张显卡，训练时既要存数据，也要用这些数据做计算。'},
  {file:'02-hardware-hierarchy', title:'芯片里的计算单元怎么分组？', sub:'从刚才选中的位置展开，依次认识执行单元和两层硬件分组', expanded:true,
    caption:'程序可以让需要协作的线程块，在同一个处理集群里一起运行。'},
];

for(const scene of scenes) {
  const art = frame(scene.title,scene.sub) + packageView(scene.expanded) +
    (scene.expanded ? detailPanel() : openingPanel()) +
    middle(960,973,scene.caption,29,ink,750);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" role="img"><title>${escape(scene.title)}</title><g font-family="Microsoft YaHei, Noto Sans CJK SC, sans-serif">${art}</g></svg>`;
  writeFileSync(new URL(`${scene.file}.svg`,output),svg);
}

console.log(output.pathname);
