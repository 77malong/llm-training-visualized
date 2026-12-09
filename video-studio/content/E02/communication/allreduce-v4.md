# All-Reduce v4：连续动作与逐格更新

2026-10-27。回应用户指出的静态画面、慢语速、引入生硬，以及第一格算完仍保留原数的问题。

## 本次改动

开头从八卡局部梯度汇总需求引入全归约。继续使用八个三元素数组，SUM 结果为 `[36,72,8]`。每个位置依次高亮、取出副本、对齐成加法、合成结果，再分出八份结果块落入每张卡对应格子。落位后显示结果和勾号；后续位置开始处理时，已更新的格子保持结果，不退回原值。

视频按位置展示归约的数学关系。各卡的张量形状、类型和位置含义一致，由调用方保证元素对应关系。NCCL 接收元素数与数据类型，按缓冲区中对应位置归约，每个 rank 都获得完整结果。DP 中的平均梯度还需要按训练配置做缩放。[NCCL 集合通信文档](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html)

每个位置固定一种颜色；加入取数位移、相加收拢、结果回填、落位扩散、卡片进场，以及矩阵对应位置移动示意。MAX、MIN、PROD 只列举。未恢复递归倍增、通信轮次或贡献条。

## 声音与节奏

中文 TTS 从 `-5%` 调为 `+18%`，词边界重新生成；每段音频前留白由0.5秒改为0.2秒，总段落补白由1.5秒改为0.55秒。文案也压缩，总时长从约79秒变为约56秒。该比例是TTS配置，不是对实际字速的测量。讲稿为 `allreduce-v4-narration.md`。

## 验收

- 类型检查通过；字幕文本与旁白一致，时间在各场景内且不重叠。
- 静态数组求和为 `[36,72,8]`；不运行训练。
- 人工查看取数、相加、第一格更新、第二格取数时保留36、最终完整结果的关键帧；Studio第532帧查看第一格结果回填途中。
- 完整媒体解码报告由渲染脚本生成；完整实听尚未完成，教学效果由用户评审。

## 复现

在 `video-studio` 运行 `node scripts/communication/prepare-allreduce-v4.mjs`，然后 `node scripts/communication/render-allreduce-v4.mjs`。源码 `src/episodes/communication/AllReduceV4.tsx`，Studio 入口 `E02-AllReduce-v4`，输出 `out/E02/allreduce-v4/AllReduce.mp4`，字幕在同目录。
