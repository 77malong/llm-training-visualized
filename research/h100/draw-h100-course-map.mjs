import {mkdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const out = new URL('./course-map/', import.meta.url);
mkdirSync(out, {recursive: true});

const p = {
  ink: '#21364a', muted: '#486076', rule: '#c6d6e2', paper: '#fff', background: '#f2f7fb',
  blue: ['#e8f1fc', '#bad4ef', '#245787'], purple: ['#f1ebfa', '#d7c7e8', '#64448e'],
  teal: ['#def2e9', '#acd7c8', '#146855'], orange: ['#fff0df', '#efcda5', '#8c4e16'],
  gray: ['#eff4f8', '#d6e1eb', '#466276'], rose: ['#f9ebf2', '#eacadc', '#84476d'],
};
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const rect = (x, y, w, h, fill, border = p.rule, r = 15) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${border}" stroke-width="1.6"/>`;
const text = (x, y, s, size = 23, color = p.ink, weight = 600, anchor = 'start') =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(s)}</text>`;
const path = (d, color = '#90a9bc', dash = '', width = 2.5) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const box = (x, y, w, h, theme, r = 13) => rect(x, y, w, h, p[theme][0], p[theme][1], r);
const tag = (x, y, w, h, label, theme, fontSize = 19) => box(x, y, w, h, theme, 9) +
  text(x + w/2, y + h/2 + fontSize*.34, label, fontSize, p[theme][2], 750, 'middle');
const rule = (x, y, w) => path(`M${x} ${y} h${w}`, '#e0e9f0', '', 1.5);
const dot = (x, y, n) => `<circle cx="${x}" cy="${y}" r="17" fill="#234569"/>` + text(x, y+6, n, 16, '#fff', 800, 'middle');
const section = (x, y, w, h, n, title, detail) => rect(x, y, w, h, '#fff', '#c9d9e6', 20) +
  dot(x+34, y+35, n) + text(x+62, y+45, title, 29, p.ink, 800) + text(x+23, y+81, detail, 18, p.muted, 500);
const arrow = (x, y, width, color) => path(`M${x} ${y} h${width} m-8 -6 l8 6 -8 6`, color, '', 2.5);

let a = rect(0, 0, 1920, 1430, p.background, p.background, 0);
a += rect(48, 35, 1824, 101, '#203347', '#203347', 19);
a += text(75, 81, '一张 H100 怎样存数据、做计算和通信', 39, '#fff', 800);
a += text(77, 112, 'NVIDIA Hopper · H100 SXM5 80 GB · 用于大模型训练课程', 19, '#c9dfef', 500);
a += tag(1436, 64, 403, 43, '封装 / GPU 芯片 / SM 三个视角', 'blue', 19);

a += section(48, 161, 922, 699, '01', '整卡和 GPU 芯片', 'HBM 堆栈与 GPU 裸片同封装，蓝色边界框出 GPU 芯片。');
a += rect(71, 262, 875, 529, '#f8fbfd', '#b5c9d9', 17);
a += text(90, 297, 'H100 SXM5 封装（简化）', 19, p.muted, 700);
a += rect(286, 311, 634, 450, '#eff6fd', '#a4c3e3', 16);
a += text(310, 347, 'GH100 GPU 芯片', 24, p.blue[2], 800);
a += text(435, 385, '8 GPC · 66 TPC · 132 SM', 20, p.blue[2], 800);
a += box(432, 399, 461, 125, 'blue');
a += text(452, 430, 'GPC → TPC → SM', 21, p.blue[2], 800);
a += text(452, 457, '一个 TPC 含 2 个 SM。这里画两个作示例。', 15, p.muted, 500);
a += tag(452, 470, 168, 39, 'SM 0', 'blue', 19);
a += tag(645, 470, 168, 39, 'SM 1 → 见图 02', 'orange', 17);
a += text(855, 497, '···', 26, p.blue[2], 800, 'middle');
a += path('M537 510 V542 M729 510 V542');
a += tag(432, 542, 461, 43, '片上互连', 'gray', 18);
a += path('M662 585 V601');
a += box(432, 601, 461, 87, 'purple');
a += text(451, 637, 'L2 缓存 · 50 MB', 23, p.purple[2], 800);
a += text(451, 666, '多个 SM 可访问，保留部分数据供复用。', 17, p.muted, 500);
a += text(104, 357, 'HBM3 显存', 25, p.teal[2], 800);
a += text(104, 385, '5 个堆栈 · 共 80 GB', 17, p.teal[2], 650);
for (let i = 0; i < 5; i++) {
  const y = 410 + 58*i;
  a += rect(104, y, 111, 45, p.teal[0], p.teal[1], 8);
  a += path(`M114 ${y+9} h91`, p.teal[1], '', 1.5);
  a += text(160, y+32, `HBM ${i+1}`, 17, p.teal[2], 800, 'middle');
  a += path(`M215 ${y+22} H253`, '#659e8c', '5 5', 2);
}
a += path('M253 432 V664 M253 555 H309 M409 643 H432', '#659e8c', '6 5');
a += box(309, 400, 100, 288, 'teal');
a += text(359, 480, '显存', 21, p.teal[2], 800, 'middle') + text(359, 511, '控制器', 21, p.teal[2], 800, 'middle');
a += text(359, 569, '10 个', 20, p.teal[2], 700, 'middle') + text(359, 597, '每个 512 位', 15, p.teal[2], 600, 'middle');
a += tag(309, 706, 267, 38, 'NVLink 4 · 连接 GPU 互连', 'orange', 16);
a += tag(596, 706, 297, 38, 'PCIe 5.0 · 连接主机和设备', 'rose', 16);
a += text(87, 827, 'HBM 常存放输入、参数、训练激活、梯度和优化器状态。', 19, p.teal[2], 700);

a += section(994, 161, 878, 699, '02', '放大一个 SM', '每个 SM 有 4 个处理分区。指令缓存与用于张量的 L1 数据缓存分开。');
a += rect(1018, 262, 830, 529, '#f8fbfe', '#bacfdf', 17);
a += tag(1035, 281, 796, 42, 'L1 指令缓存 · 暂存要执行的指令', 'blue', 19);
const rows = [
  ['L0 指令缓存 · 每分区', 'gray'], ['Warp 调度器 / 指令分发', 'blue'],
  ['寄存器组 · 16,384 × 32 位', 'purple'], ['数值通路 · FP32 / INT32 / FP64', 'orange'],
  ['第 4 代 Tensor Core × 1', 'teal'], ['加载 / 存储单元 · SFU', 'gray'],
];
for (let i = 0; i < 4; i++) {
  const x = 1035+i*202;
  a += rect(x, 342, 190, 283, '#fff', '#d1e1ec', 11);
  a += text(x+11, 371, `处理分区 ${i+1}`, 18, p.ink, 800);
  rows.forEach(([s, theme], row) => { a += tag(x+7, 385+37*row, 176, 29, s, theme, row===3?11.8:13); });
}
a += tag(1035, 640, 796, 39, 'TMA · 异步搬运张量块', 'gray', 18);
a += box(1035, 692, 796, 81, 'purple');
a += text(1050, 719, '256 KB / SM · 组合片上存储资源', 18, p.purple[2], 800);
a += tag(1050, 731, 335, 29, 'L1 数据 / 纹理缓存 · 硬件管理', 'purple', 15);
a += tag(1400, 731, 411, 29, '共享内存 · 程序安排，最多配置 228 KB / SM', 'teal', 15);
a += text(1036, 827, '每 SM 共 128 个 FP32 CUDA Core、4 个 Tensor Core、65,536 个 32 位寄存器。', 17, p.muted, 650);

a += section(48, 883, 1110, 394, '03', '同一份数据怎么取两次', '示例假设 A 在本卡 HBM，读取允许使用 L1，并且返回的副本会暂时保留。');
a += rect(71, 982, 1064, 114, '#f8fbfd', '#d7e4ee', 13);
a += text(89, 1015, '第一次 · SM 0 发出读取请求', 20, p.ink, 800);
const x1 = [89, 270, 470, 666, 901];
const w1 = [132, 150, 142, 181, 207];
const t1 = ['SM 0', '自己的 L1 未命中', 'L2 未命中', '显存控制器', 'HBM 中的 A'];
const themes = ['blue', 'purple', 'purple', 'teal', 'teal'];
for (let i = 0; i < x1.length; i++) {
  a += tag(x1[i], 1035, w1[i], 40, t1[i], themes[i], 17);
  if (i < x1.length-1) a += arrow(x1[i]+w1[i]+8, 1055, x1[i+1]-x1[i]-w1[i]-16, p.orange[2]);
}
a += text(88, 1127, '数据沿路径返回，SM 0 获得 A。本例在 L2 和 SM 0 的 L1 保留副本。', 19, p.teal[2], 700);
a += rule(88, 1148, 1019);
a += text(89, 1178, '第二次 · SM 1 读取同一个 A', 20, p.ink, 800);
a += tag(89, 1192, 132, 36, 'SM 1', 'blue', 17);
a += arrow(229, 1210, 35, p.orange[2]);
a += tag(270, 1192, 150, 36, '自己的 L1 未命中', 'purple', 16);
a += arrow(428, 1210, 34, p.orange[2]);
a += tag(470, 1192, 142, 36, 'L2 命中', 'purple', 17);
a += arrow(620, 1210, 35, p.teal[2]);
a += tag(666, 1192, 181, 36, 'A 返回 SM 1', 'teal', 17);
a += text(89, 1255, '控制器和 HBM 无需参与，L2 里的 A 仍可复用。', 17, p.muted, 550);

a += section(1181, 883, 691, 394, '04', 'GPU 怎样连接到外部', '先看一台 HGX H100，再看两台服务器之间。');
a += text(1206, 1005, '机内示例 · 8 张 H100 接入 4 颗 NVSwitch', 19, p.ink, 750);
a += tag(1206, 1020, 104, 42, 'GPU 0', 'blue');
a += tag(1446, 1020, 156, 42, 'NVSwitch', 'orange');
a += tag(1737, 1020, 108, 42, 'GPU 1', 'blue');
for (const x of [1318, 1611]) {
  a += text(x+55, 1039, 'NVLink', 14, p.orange[2], 700, 'middle');
  a += arrow(x+5, 1052, 109, p.orange[2]);
}
a += rule(1206, 1081, 639);
a += text(1206, 1116, '跨机示例 · 网卡连到服务器网络', 19, p.ink, 750);
a += tag(1206, 1132, 93, 41, '源 GPU', 'blue', 16);
a += tag(1363, 1132, 74, 41, '网卡', 'rose', 16);
a += tag(1467, 1132, 119, 41, '服务器网络', 'gray', 16);
a += tag(1617, 1132, 74, 41, '网卡', 'rose', 16);
a += tag(1757, 1132, 88, 41, '目标 GPU', 'blue', 15);
a += text(1330, 1148, 'PCIe', 13.5, p.rose[2], 700, 'middle');
a += text(1724, 1148, 'PCIe', 13.5, p.rose[2], 700, 'middle');
a += arrow(1306, 1162, 50, p.rose[2]) + arrow(1443, 1152, 18, p.gray[2]) + arrow(1592, 1152, 18, p.gray[2]) + arrow(1698, 1162, 52, p.rose[2]);
a += text(1206, 1211, 'PCIe 也用于 GPU 与主机之间传输。', 17, p.muted, 550);
a += text(1206, 1237, '图中跨机路线以支持 GPU 直访的配置为例。', 17, p.muted, 550);

a += path('M49 1308 H1871', p.rule, '', 1.6);
a += text(50, 1346, '功能示意图。模块位置、尺寸和连线经过简化。I/O 路径取决于服务器配置。', 19, p.muted, 600);
a += text(50, 1383, '依据：NVIDIA Hopper 架构介绍图 3/4、Hopper Tuning Guide、Nsight Compute Profiling Guide、Fabric Manager User Guide', 18, p.muted, 500);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1430" viewBox="0 0 1920 1430" role="img" aria-labelledby="title desc"><title id="title">H100 SXM5 显卡结构教学图</title><desc id="desc">H100 GPU 与 HBM、四分区 SM、读缓存及八卡互连四部分组成的功能示意。</desc><g font-family="Microsoft YaHei, Noto Sans CJK SC, sans-serif">${a}</g></svg>`;
writeFileSync(new URL('H100-SXM5-course-map.svg', out), svg);
console.log(fileURLToPath(out));
