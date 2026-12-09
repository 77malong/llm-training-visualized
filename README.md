# 动画讲解大模型并行训练

以四台服务器、每台八张 GPU 为例，动画演示训练时数据如何划分和传输，以及各张卡怎样完成一次前向、反向和参数更新。示例用于教学，可以在本地预览，无需 GPU 集群。

课程共 11 集，从一次训练 step 和通信基础，讲到 DP、ZeRO/FSDP、TP、PP、SP、CP、EP 和混合并行。[课程目录](docs/COURSE_PLAN.md) · [通信学习顺序](docs/COMMUNICATION_LEARNING_ORDER.md) · [论文和代码依据](docs/SOURCES.md)

## 本地预览

安装符合 [package.json](video-studio/package.json) 要求的 Node.js 后，在仓库根目录运行：

~~~powershell
cd video-studio
npm ci
npm run check
npm run dev
~~~

打开终端打印的 Remotion Studio 地址。左侧按主题分组，每个主题提供一条动画预览。

| 主题 | Studio 入口 | 状态 |
| --- | --- | --- |
| H100 硬件与 CUDA | `E02-H100-Connectivity-Cuda-v6` | 待确认 |
| Send / Recv | `E02-SendRecv-v1` | 待确认 |
| All-Reduce 逐格汇总 | `E02-AllReduce-v4` | 已确认 |
| 单树 All-Reduce | `E02-Tree-v5` | 待确认 |
| 递归加倍 | `E02-RecursiveDoubling-v1` | 待确认 |
| Ring All-Reduce | `E02-Ring-v6` | 待确认 |
| 双二叉树 All-Reduce | `E02-DoubleTree-v4` | 待确认 |

首次克隆可预览动画和中文字幕。配音在本机生成。[Windows 云希安装与试音](docs/WINDOWS_YUNXI_SETUP.md) · [配音和导出命令](video-studio/WORKFLOW.md)

## 找讲稿和源码

- `docs/` 存放课程计划、制作规范和任务看板。[任务看板](docs/TASKS.md)
- `video-studio/content/` 按集存放讲稿、字幕时间轴和算法依据。[H100 分镜](video-studio/content/E02/h100/storyboard.md) · [通信资料](video-studio/content/E02/communication/) · [DP 讲稿](video-studio/content/E03/narration.md)
- `video-studio/src/episodes/` 按主题存放动画，通用显卡外观在 `src/components/`。
- `research/` 存放技术依据、架构图和静态验证工具。[H100 课程总览图](research/h100/course-map/README.md) · [芯片及 SM 细节图](research/h100/architecture-sxm5/README.md)

后续更新沿用同一主题入口，旧稿可以从 Git 提交记录找回。[整理前的快照](https://github.com/77malong/llm-training-visualized/tree/dbb722f056a8281c26c22cb14d097cb70393cae7)

## 许可

版权所有 © 2026 77malong。

- 原创动画源码和制作工具采用 [PolyForm Noncommercial 1.0.0](LICENSE)。允许为许可证规定的非商业目的使用、修改和再分发，分发时需保留许可证或链接以及 [NOTICE](NOTICE) 中的声明。
- 原创课程文字、讲稿、字幕内容和架构图采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans)。允许非商业分享和改编，需署名、链接许可证并标明修改。
- 第三方依赖、论文与引用资料沿用各自条款。Remotion 适用其 [独立许可](https://www.remotion.dev/docs/license/faq)。
