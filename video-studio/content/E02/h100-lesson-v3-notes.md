# H100 讲解视频 v3：修改与依据

对照 `h100-lesson-v2-review.md` 修订，保留原版 v2 和 H100 v7 静态图，不覆盖历史快照。本版以 H100 SXM5 80 GB 和一张卡上的线性层为例，不是完整的四机训练 step。

## 核心改动

- 复制出 H100OverviewV8：保留既有显卡样式，去掉 SM 单元内可能被误读为数量的装饰方块；说明 SXM 模块经底板的 NVLink、PCIe 通路，网卡位于服务器侧；将“位置和比例是示意”移入可读区域。
- 前后向切换到同一张 GPU 的局部关系视图，给 X、W、Y、dY、dW、dX 稳定名称与去向。用显存内持久槽位显示 X、Y、dW，读取 X 是读取已保留的输入激活，不把本层输出 Y 误当成算 dW 必需的输入。
- 线性层仅示意不带 bias 的矩阵乘法：X 为 N×D，W 为 D×O，Y = XW 为 N×O；传回 dY 为 N×O，dW = XᵀdY 为 D×O，dX = dYWᵀ 为 N×D。后续层产生 loss 与传回梯度为逻辑关系，不代表图中物理位置或总是跨卡通信。
- 更新为本地优化器示意；如方案需要汇总，则更新前完成必要通信，通信可以与反向重叠。未试图把此局部动画说成完整同步数据并行或四机 step。
- 所有路径为概念示例，内存与缓存访问、激活保存/重计算、算子融合、权重及优化器状态位置依实现变化。配音使用 zh-CN-YunxiNeural +18%；不修改的语音复用 v1 缓存，改写段落重新合成；依语音词时间对齐字幕与事件。

## 依据与核查范围

- [NVIDIA H100 白皮书 v1.04，第 15、18–22、38–39 页](https://dam-cdn.nvd.orangelogic.com/AssetLink/705n6ur546g0uk43w0117r17n8042d73.pdf)：SXM5、132 SM、80 GB HBM3/五堆栈、Tensor Core、NVLink 和 PCIe；图上模块的比例、位置和连接仅作示意。
- [NVIDIA Hopper Tuning Guide](https://docs.nvidia.com/cuda/archive/12.3.0/hopper-tuning-guide/index.html)：SM 寄存器、共享内存、缓存和 TMA；本片不推断实际缓存命中或硬件访存路径。
- [PyTorch Extending: LinearFunction](https://docs.pytorch.org/docs/stable/notes/extending.html)：反向算子同时展示输入梯度与参数梯度；其权重排布与本片矩阵 W 的定义转置，公式需按各自排布解释。
- [PyTorch Distributed，PVLDB 2020](https://www.vldb.org/pvldb/vol13/p3005-li.pdf)：同步数据并行及反向通信重叠，不声称所有训练方案都采用该实现。

上述只核查列出的事实与相关段落，不代表全文审核或实际训练验证。旧版列出的 Megatron 流水线点对点代码与本片主题不直接对应，本版参考页移除该条；课程其他并行专题仍需固定版本源码与正式论文证据。

## 交付与边界

`scripts/prepare-h100-lesson-v3.mjs` 产生旁白、字幕和事件时间；`scripts/render-h100-lesson-v3.mjs` 检查事件次序、字幕时间及关键帧，并可渲染视频。输出在 `out/E02/h100-lesson-v3/`。静态关系、编码和抽帧检查不等于完整播放、实际听配音或训练实测；分别记录未完成的人工与用户验收。
