# 八卡 Tree All-Reduce 样片

延续用户认可的中文 +18% 语速与青色归约、橙色结果传播约定。六段约67.33秒，八卡各有初值1–8。开头明确介绍本片主题；保留此前All-Reduce v4归档及Ring版本。

## 逻辑拓扑与计算

GPU0为根，子节点1、2；GPU1子节点3、4；GPU2子节点5、6；GPU3子节点7。

1. 7→3，GPU3内4+8=12。
2. 左右分支同时传递：3、4→1，GPU1内2+12+5=19；5、6→2，GPU2内3+6+7=16。旁白依次解释两个分支，不将讲解时间视为真实同步时序。
3. 1、2→0，GPU0内1+19+16=36。
4. 复制36，依次沿0→{1,2}、1→{3,4}/2→{5,6}、3→7传播。收到后保存，后续镜头保持36，不再做加法。

节点持续存在；数字沿相应连线移动；接收卡内部展示加法；右侧解释当前局部计算。完成结果有橙色和保存标记。

这是示例二叉树，不宣称对应NCCL自动生成的某个具体拓扑，不展示双树，也不据动画耗时比较性能。课程整体为四机八卡，本片是S0八卡局部镜头。未执行训练。

## 证据

经典Tree Reduce + Broadcast依据 [Rabenseifner, ICCS 2004, §2.2](https://fs.hlrs.de/projects/rabenseifner/publ/myreduce_iccs2004_2.pdf)，课程训练/集合通信语义沿用 docs/SOURCES.md 的P02。工程对照固定NCCL commit `3e46c089f4ae4732722a419eb6096aead7e47a30`，`research/ring-reference/all_reduce.h` 的 `runTreeUpDown`：向上接收归约，根保存结果，再向下复制转发。示例树形状与动画事件为教学构造，不声称精确复刻库的线程调度。

## 交付与复现

- Composition `E02-Tree-v1`，源码 `src/episodes/TreeSample.tsx`。
- 口播 `tree-v1-narration.md`，字幕时间/事件 `tree-v1-timeline.json`。
- 成片 `out/E02/tree-v1/Tree.mp4`；独立字幕 `Tree.srt`。
- `node scripts/prepare-tree-sample.mjs` → `node scripts/check-tree-sample.mjs` → `node scripts/render-tree-sample.mjs`。
- 事件检查覆盖发送方数据已就绪、贡献集合无重复、各组局部和、最终每卡均包含八份贡献；检查字幕文本和时间。类型检查已通过。已人工查看分支汇总、根完成和全卡结果关键帧。媒体报告由导出脚本生成，完整实听未完成，教学观感待用户评审。
