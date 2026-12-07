# 训练入门：一张显卡里有什么

本片为 E02 之前的局部基础示意，不替代四机八卡整体或并行训练完整 step。讲一张 NVIDIA 训练 GPU 的常见概念，不对应某一块物理卡的芯片位置、比例或配置。

## 依据与边界

- [CUDA Programming Guide 1.2](https://docs.nvidia.com/cuda/archive/13.2.1/cuda-programming-guide/01-introduction/programming-model.html)：GPU 附近 DRAM 作为设备全局内存；SM 有寄存器与共享内存。显存、片上缓存、寄存器分层，不画成同一种存储。
- [NVIDIA A100 架构白皮书](https://images.nvidia.com/aem-dam/en-zz/Solutions/data-center/nvidia-ampere-architecture-whitepaper.pdf)：SM、Tensor Core 和矩阵运算；仅说明支持的 NVIDIA GPU 具有 Tensor Core，不暗示所有 GPU 或所有运算均使用它。硬件细节随架构不同。
- [GPipe，NeurIPS 2019 §2.2–2.3](https://papers.neurips.cc/paper/8305-gpipe-efficient-training-of-giant-neural-networks-using-pipeline-parallelism.pdf)：模型分区间传激活及反向使用激活；展示的是与课程有关的训练示例，非对 GPU 电路的证据。
- 固定代码 Megatron-LM `55ac7082517c3878ae653c07c09c534b8aed49f6`，`megatron/core/pipeline_parallel/p2p_communication.py` 的 `send_forward` / `recv_forward`，展示训练中张量跨阶段发送与接收，不声称代码决定硬件布局。

数据流是逻辑示意：参数、输入和激活/梯度位于 GPU 可访问的存储时，计算使用数据并产生结果；访问通常经缓存/寄存器等层次，本片不承诺每一次访问都直达显存。优化器状态通常占用内存，但可分片或卸载，本片明确采用本地存放的简单情形；优化器实现可不同。通信图示意 CPU/其他 GPU/网络经合适互连，实际服务器拓扑及连接因机器而异，不把 NVLink 与所有机器的物理网络等同。

## 分镜

卡片放大→卡片内部 GPU 芯片与显存→显存存参数、输入、激活、梯度与优化器状态→芯片 SM 和 Tensor Core 并行计算→前向输入与参数送至计算单元，产生激活并写回→反向使用激活产生梯度，优化器更新参数→卡外通信与回到四机八卡。所有数据值和时间只作示意。
