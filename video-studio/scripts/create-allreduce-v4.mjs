import fs from 'node:fs';
const scenes=[
 {id:'intro',narration:'八张卡各算出一份梯度，接下来要把它们加起来，而且每张卡都要拿到结果。这个操作就是全归约，也叫 All Reduce。我们用八个小数组来看。'},
 {id:'first',narration:'先看第一个位置。把这八个数取出来，一到八，相加得到三十六。再把三十六放回每张卡的第一个位置。'},
 {id:'second',narration:'接着取第二个位置。二、四，一直到十六，相加得到七十二，放回每张卡的第二个位置。'},
 {id:'third',narration:'最后取第三个位置。八个一相加得到八，放回第三个位置。现在，八张卡都拿到了完整数组。'},
 {id:'tensor',narration:'二维矩阵、更高维的张量，也都是按对应位置归约，结果形状不变。各卡的数据形状、类型和位置含义要一致。'},
 {id:'ops',narration:'除了求和，还可以取最大值、最小值或计算乘积。汇总梯度时，同一个位置对应同一个参数的梯度。'}
];
let prep=fs.readFileSync('scripts/prepare-allreduce-v3.mjs','utf8').replaceAll('allreduce-v3','allreduce-v4').replaceAll('AllReduce-v3','AllReduce-v4');
prep=prep.replace(/const scenes=\[[\s\S]*?\n\];/,'const scenes='+JSON.stringify(scenes,null,2)+';').replace("rate:'-5%'","rate:'+18%'").replace('500+chars','200+chars').replace('(seconds+1.5)','(seconds+.55)');
prep+="\nrun(process.execPath,[path.join(root,'scripts/fix-caption-boundaries-v4.mjs')],{stdio:'inherit'});\n";
fs.writeFileSync('scripts/prepare-allreduce-v4.mjs',prep);
let render=fs.readFileSync('scripts/render-allreduce-v3.mjs','utf8').replaceAll('allreduce-v3','allreduce-v4').replaceAll('AllReduce-v3','AllReduce-v4').replace('[.35,.78]','[.27,.55,.92]');
fs.writeFileSync('scripts/render-allreduce-v4.mjs',render);
fs.writeFileSync('content/E02/allreduce-v4-narration.md','# All-Reduce：连续动作版\n\n'+scenes.map(s=>s.narration).join('\n\n')+'\n');
