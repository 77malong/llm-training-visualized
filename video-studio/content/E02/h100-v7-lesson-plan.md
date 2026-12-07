# H100 v7 动画讲解：依据与分镜

基于用户认可的 `H100OverviewV7`，不使用原始架构图、照片或散热图。H100 SXM5 80 GB 数据见 [NVIDIA Hopper 架构说明](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/)及 [H100 架构白皮书](https://dam-cdn.nvd.orangelogic.com/AssetLink/705n6ur546g0uk43w0117r17n8042d73.pdf)：132 SM、5 HBM3 堆栈、80 GB、50 MB L2、NVLink 与 PCIe。五组堆栈形状/编号仅示意，SM 内核数的图标非实物比例。

训练机制依据 [GPipe，NeurIPS 2019 §2.2–2.3](https://papers.neurips.cc/paper/8305-gpipe-efficient-training-of-giant-neural-networks-using-pipeline-parallelism.pdf) 和固定 Megatron-LM `55ac7082517c3878ae653c07c09c534b8aed49f6` `megatron/core/pipeline_parallel/p2p_communication.py`：跨流水线阶段传激活。优化器梯度/状态与更新只是演示一种常见本地处理，不说所有训练都放在同一张卡。完整 step 与跨机器通信仍在相应课程正片中呈现；本片是局部放大。

动画依赖：前向先从HBM读取输入/参数→经过缓存等层次到计算单元→计算产生活动值→写回HBM以备后续与反向；反向从下游梯度和前向保存激活计算参数梯度→结果写回；需要跨卡汇总时需先完成必要通信→优化器读取相关梯度与状态更新参数。不是每个内存访问都必经全部层级或每个算子都经Tensor Core。数据符号是示意、不是性能和精度测量。

分镜：整体引入→供电与封装→HBM内数据→SM与Tensor Core/CUDA Core→寄存器、共享内存和L2、显存控制器→NVLink/PCIe与网卡→前向读取与写回→反向使用激活与输出梯度→参数更新与跨卡边界→来源。按词边界触发数据包运动，字幕遵循旁白，复用用户认可的图和统一 GPU 外框。
