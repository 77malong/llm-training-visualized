# 八卡 Ring All-Reduce 单块样片

用户要求：八卡、每卡一个数，说明沿环传递、接收卡内相加，以及完整结果如何到达每张卡。沿用已认可 v4 的 Yunxi 中文配音和 +18% 语速。时长约64.37秒，1080p/30fps，烧录中文字幕及独立SRT。

## 演示路径

初值 GPU 0–7 分别为1–8。逻辑环为0→1→2→3→4→5→6→7→0。

- 青色归约：0→1发送1，1算1+2=3；随后依次产生6、10、15、21、28、36。加法标在接收卡内部，中心文字同步指明卡号。
- 橙色传播：7→0→1→2→3→4→5→6。每次保存并转发36，不再加本地原值。
- 最终每卡36。此前部分和保留至被最终结果覆盖，已收到最终结果的卡不回退。

这是跟踪单个有效数据块的教学演示。大数组分块Ring的多个块同时流动，不在本片展示。不得从本片推出NCCL必然对一个标量选择Ring，或使用本片动画时间比较性能。四机八卡拓扑作为课程背景，本片放大S0内八卡。

## 证据

沿用课程 P02 对集合通信/训练语义的依据。经典算法背景见 [Rabenseifner, ICCS 2004](https://fs.hlrs.de/projects/rabenseifner/publ/myreduce_iccs2004_2.pdf)，原理与具体实现区分。

工程补充固定 NCCL commit `3e46c089f4ae4732722a419eb6096aead7e47a30` 的 [src/device/all_reduce.h](https://github.com/NVIDIA/nccl/blob/3e46c089f4ae4732722a419eb6096aead7e47a30/src/device/all_reduce.h)。本地证据在 `research/ring-reference/`，Ring部分依次发送、接收归约转发、完成本块归约并复制转发，最后接收完整结果。教学采用单块路径并循环重编号，使归约结果首先落在GPU7；不声称逐线程复刻NCCL调度。未运行训练或NCCL测试。

## 交付与检查

- 源码：`src/episodes/RingSample.tsx`，composition `E02-Ring-v1`。
- 讲稿、事件：`ring-v1-narration.md`、`ring-v1-timeline.json`。
- 输出：`out/E02/ring-v1/Ring.mp4`、`Ring.srt`。
- `node scripts/prepare-ring-sample.mjs` 生成声音、字幕和事件；`node scripts/check-ring-sample.mjs` 检查包值、环路、贡献不重复、最终结果、字幕及v4归档哈希；`node scripts/render-ring-sample.mjs` 导出和完整解码检查。
- 已查看卡内加法、仅GPU7完成归约、全卡最终结果的关键帧；完整实听未完成，教学观感待用户评审。

## 已认可版本留存

用户明确表示 All-Reduce v4 可用，已快照保存至 `releases/E02-AllReduce-v4-approved/`，包含视频、字幕、配音、时间轴、源码、制作脚本和依赖锁文件。`APPROVED.json` 记录用户确认和文件SHA-256。原v4文件也继续保留。快照依赖现有制作环境，不作为独立安装包；原Root注册表包含其他集的引用，仅作历史记录。
