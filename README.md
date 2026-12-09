# 动画讲解大模型并行训练

以四台服务器、每台八张 GPU 为例，动画演示训练时数据如何划分和传输，以及各张卡怎样完成一次前向、反向和参数更新。示例用于教学，可以在本地预览，无需 GPU 集群。

- **已实现的动画**：H100 的 CUDA 任务分工、SM 取数和 GPU 互连、Send / Recv、All-Reduce、Ring、单树、双树、递归加倍，以及四机八卡 DP 的验证片段。
- **课程安排**：11 集，从一次训练 step 和通信基础，讲到 DP、ZeRO/FSDP、TP、PP、SP、CP、EP 和混合并行。其余正片在制作中。

[课程目录](docs/COURSE_PLAN.md) · [通信学习顺序](docs/COMMUNICATION_LEARNING_ORDER.md) · [论文和代码依据](docs/SOURCES.md) · [任务看板](docs/TASKS.md)

## 本地预览

安装符合 [package.json](video-studio/package.json) 要求的 Node.js 后，在仓库根目录运行：

~~~powershell
cd video-studio
npm ci
npm run check
npm run dev
~~~

在浏览器打开终端打印的 Remotion Studio 地址。可以从以下 Composition 开始：

| Composition | 内容 |
| --- | --- |
| `E02-H100-Connectivity-Cuda-v6` | 从数组加法讲 Thread、Block 和 Grid，追踪 SM 取数与写回，再拉远到四机八卡通信 |
| `E02-H100-YunxiLocal-v3` | H100 结构、L1/L2/HBM 读取、SM 里的共享内存，以及多卡互连 |
| `E02-SendRecv-v1` | 点对点发送与接收 |
| `E02-AllReduce-v4` | 八张 GPU 按数组位置汇总 |
| `E02-RecursiveDoubling-v1` | 八卡全归约的递归加倍算法 |
| `E03-P00` | 四机八卡数据并行的完整训练 step 验证片段 |

首次克隆可直接看动画和字幕。配音文件需要在本机生成，放在 `video-studio/public/generated/`。需要合成语音或导出时，请参照 [制作命令](video-studio/WORKFLOW.md)。

[H100 课程总览图](research/h100/course-map/README.md) · [H100 GPU 整体图](research/h100/architecture-sxm5/01-gpu-overview.png) · [单个 SM 内部图](research/h100/architecture-sxm5/02-sm-detail.png)

## 许可

版权所有 © 2026 77malong。

- 原创动画源码和制作工具采用 [PolyForm Noncommercial 1.0.0](LICENSE)。允许为许可证规定的非商业目的使用、修改和再分发，分发时需保留许可证或链接以及 [NOTICE](NOTICE) 中的声明。
- 原创课程文字、讲稿、字幕内容和架构图采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans)。允许非商业分享和改编，需署名、链接许可证并标明修改。
- 第三方依赖、论文与引用资料沿用各自条款。Remotion 适用其 [独立许可](https://www.remotion.dev/docs/license/faq)。
