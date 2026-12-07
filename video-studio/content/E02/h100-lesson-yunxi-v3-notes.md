# H100 本地云希 v3 制作记录

Studio 入口为 `/E02-H100-YunxiLocal-v3`。源时间轴为 `h100-lesson-yunxi-v3-timeline.json`，导出目录为 `video-studio/out/E02/h100-lesson-yunxi-v3/`。

| 起点 | 镜头 |
| --- | --- |
| 00:00 | 在同一张 GPU 图上介绍 HBM、训练数据和 SM。 |
| 00:38 | 两次读同一份数据。第一次 L1、L2 都未命中，控制器安排从 HBM 读取。返回时，本例在 L2 和 SM 1 的 L1 保留副本。SM 2 自己的 L1 仍为空，通过 L2 取得副本。 |
| 01:22 | 在同一张图上选中 SM 1，放大后展开四个处理分区，以及 L1 指令缓存、L1 数据缓存和共享内存。 |
| 01:35 | 分别高亮 Tensor Core、普通运算单元和寄存器。Tensor Core 与普通运算单元配有计算示例。 |
| 02:18 | 同一线程块的线程加载、写入、同步及分别读取数据。共享内存中的值持续可见。 |
| 02:54 | 回顾训练数据流，再讲 NVLink、PCIe 和四机八卡。 |

图中显存控制器位于 GPU 芯片内，显示 5 组 HBM3 和分组后的控制器图标，标明实际规模为 10 个 512 位控制器。线条表达功能关系。两次读取采用允许使用 L1 数据缓存的访问，并假设数据保留至后续请求。共享内存动画只展示一个线程块中的两个线程，同步适用于该线程块的全部线程。依据为 [NVIDIA Hopper 架构](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/)、[H100 架构白皮书](https://resources.nvidia.com/en-us-hopper-architecture/nvidia-h100-tensor-c)、[CUDA 编程指南](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html)、[Nsight Compute 缓存模型](https://docs.nvidia.com/nsight-compute/ProfilingGuide/#caches)和 [Hopper 调优指南](https://docs.nvidia.com/cuda/hopper-tuning-guide/#unified-shared-memory-l1-texture-cache)。

配音包含 14 段 24 kHz WAV。修改后的 SM、缓存读取、放大、Tensor Core 和共享内存共 5 段用本地 Microsoft 云希重新合成，其余 9 段与 v2 WAV 逐字节一致。字幕依语音事件计时，部分边界使用插值。`audio-check.json`、`still-frames.json` 和 `media-check.json` 分别记录音频检查、抽帧帧号和成片检查。关键帧核对与自动解码记录不等同于完整实听。

在 `video-studio` 下生成配音、检查并导出：

```powershell
node scripts/prepare-h100-yunxi-v3.mjs
npm run check
node scripts/render-h100-yunxi-v3.mjs --render
```
