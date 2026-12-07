# All-Reduce 数组版样片

用户确认：先讲操作语义，不讲算法；删除递归倍增、三轮交换、接收区与贡献条。每卡使用三元素数组，补充任意维张量按对应位置归约。其他操作只列举，不演示。

八卡输入为 `[i+1, 2*(i+1), 1]`，i=0…7。逐位置求和得到 `[36,72,8]`，每卡都得到同样的完整数组。三种颜色绑定三个位置，显示的加法算式是数学关系，不是中央节点计算或真实通信路径。二维矩阵补充镜头采用两卡局部举例，主体仍为四机八卡背景下 S0 的八卡。

口播见 `allreduce-v3-narration.md`。约79秒，中文TTS和字幕。输出目录 `../../out/E02/allreduce-v3/`；Composition `E02-AllReduce-v3`。复现：运行 `node scripts/prepare-allreduce-v3.mjs` 和 `node scripts/render-allreduce-v3.mjs`。

## 依据及表述边界

课程正式论文依据沿用 docs/SOURCES.md 的 P02。补充核对 [NCCL 集合通信官方文档](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html) 与 [NVIDIA nccl-tests 元素级公式](https://github.com/NVIDIA/nccl-tests/blob/master/doc/PERFORMANCE.md)。All-Reduce 对每个元素位置跨 rank 归约，结果交给每个 rank。

这里约定各卡张量形状、类型和位置含义一致。底层 NCCL 处理给定 count 和 datatype 的连续缓冲区，不读取张量高维形状；“对应位置”须由调用方的布局保证。SUM 本身不等于平均，当前片段不演示梯度缩放。最大值、最小值和乘积仅作补充列举。

静态数组检查和媒体检查不等于执行分布式训练；本次不运行训练。完整实听尚未完成，观感待用户反馈。
