import fs from 'node:fs';
const scenes=[
{id:'intro',narration:'八张卡，每张卡上都有一个数组。我们想把这些数组按对应位置相加，再让每张卡都拿到完整的结果。这就是求和的全归约。'},
{id:'first',narration:'先看第一个位置。把八张卡上这个位置的数相加，一加二，一直加到八，得到三十六。这个结果放在结果数组的第一个位置。'},
{id:'rest',narration:'第二个位置也是一样，得到七十二。第三个位置得到八。三个位置分别算，结果数组就是三十六、七十二、八。'},
{id:'result',narration:'操作完成后，八张卡都拿到这个完整的结果数组，数组的形状保持不变。'},
{id:'tensor',narration:'换成二维矩阵，或者更高维的张量，规则也一样：都是把各张卡上对应位置的元素做归约。这里，各卡的数据形状和类型保持一致。'},
{id:'uses',narration:'除了求和，也可以取最大值、最小值，或者计算乘积。数据并行训练中，就可以用全归约汇总各张卡的梯度，同一个位置对应同一个参数的梯度。'}
];
let prep=fs.readFileSync('scripts/prepare-allreduce-v2.mjs','utf8').replaceAll('allreduce-v2','allreduce-v3').replaceAll('AllReduce-v2','AllReduce-v3');
prep=prep.replace(/const scenes=\[[\s\S]*?\n\];/,'const scenes='+JSON.stringify(scenes,null,2)+';');
fs.writeFileSync('scripts/prepare-allreduce-v3.mjs',prep);
fs.writeFileSync('scripts/render-allreduce-v3.mjs',fs.readFileSync('scripts/render-allreduce-v2.mjs','utf8').replaceAll('allreduce-v2','allreduce-v3').replaceAll('AllReduce-v2','AllReduce-v3'));
fs.writeFileSync('content/E02/allreduce-v3-narration.md','# All-Reduce：数组版讲稿\n\n'+scenes.map(s=>s.narration).join('\n\n')+'\n');
