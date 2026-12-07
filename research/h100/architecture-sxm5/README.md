# H100 SXM5 架构示意与核对记录

范围：H100 SXM5 80 GB。两张图均为根据公开资料重新绘制的功能结构示意，不是晶体管级照片或真实布线图。H100 PCIe 的启用规格不同，不能直接套用。

## 图 01：GPU 与显存

- NVIDIA 的 [Hopper Architecture In-Depth](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/) 的 “Introducing the NVIDIA H100 GPU” 列出 H100 SXM5 的 8 GPC、66 TPC、132 SM、5 个 HBM3 堆栈、10 个 512-bit HBM 控制器和 50 MB L2；图 3 是完整 GH100，并不是 132 SM 成品的物理版图。每个 HBM 16 GB 是根据 80 GB / 5 等分的教学表示。
- 图中的 8 个 GPC 各只画一个代表性 TPC，不表示所有 TPC 数量或每个 GPC 启用数相同。片上互连、L2 分区数量及摆放、控制器位置和连接线是功能表达，不代表对应物理走线；公开资料不足以绘出实际线路。HBM 与 GPU 芯片是不同芯片，处在同一封装；图中未画封装轮廓。
- GPC 是计算集群；TPC 包含两个 SM；SM 执行线程和计算。L2 是片上缓存，多个 SM 可以访问。HBM 控制器安排 HBM 访问；HBM 保存模型参数、激活、梯度等数据。
- PCIe 支持 GPU 与主机及其他设备的连接；NVLink 支持 GPU 高速互连。实际系统拓扑依服务器而定。

## 图 02：一个 SM

- 结构依据 NVIDIA [H100 GPU 架构白皮书](https://resources.nvidia.com/en-us-hopper-architecture/nvidia-h100-tensor-c)，GH100 SM 架构图（不同版本图号可能有差异）；公开的 2022 版白皮书印刷页码 21 图 7 可在 [白皮书副本](https://www.advancedclustering.com/wp-content/uploads/2022/03/gtc22-whitepaper-hopper.pdf) 核对。图里是四个处理分区；每个分区均包含 L0 指令缓存、warp 调度器、指令分发单元、16,384 个 32 位寄存器、常规数值运算单元、一个 Tensor Core、加载/存储与特殊功能单元。4 个分区总计 65,536 个 32 位寄存器、4 个 Tensor Core、128 个 FP32 CUDA Core。
- FP32 / INT32 / FP64 框将多类数值计算单元合并表示；并不意味着三类计算资源完全独立、能同时达到各自峰值。
- L1 指令缓存用于指令；L1 数据缓存用于数据，两者不能混为一谈。按照 [Hopper Tuning Guide 12.2](https://docs.nvidia.com/cuda/archive/12.2.2/hopper-tuning-guide/index.html)，L1 数据缓存、纹理缓存与共享内存构成每个 SM 256 KB 的组合资源，共享内存 carveout 最高 228 KB/SM；228 KB 是共享内存部分的最大配置，并非额外加在 256 KB 上。
- 寄存器保存线程使用的操作数与中间结果，分配和生命周期由编译器与执行情况决定；共享内存可由同一线程块内线程协作使用，同一线程块内写后读取一般需要适当同步。Hopper 的 thread-block cluster 支持在满足相应条件时访问其他 SM 的分布式共享内存。
- Tensor Core 执行矩阵乘加类运算；一般数值运算单元可执行浮点或整数计算；TMA 支持全局内存与共享内存等之间的异步张量搬运。图上的框为功能归类，不代表内部物理数据通路已全部公开。

## 读取路径边界

以适用 L1 缓存策略的普通全局内存读取为例，L1 未命中后请求可到 L2；L2 命中可无需访问 HBM；L2 未命中才需经显存系统读取 HBM。但不同指令、访问类型、缓存策略与 TMA/异步拷贝有不同路径；不可将示意图当作所有访问都会依次经过的固定线路。参见 [NVIDIA Nsight Compute 硬件模型](https://docs.nvidia.com/nsight-compute/ProfilingGuide/) 与 [Compute Triage Guide](https://docs.nvidia.com/nsight-compute/ComputeTriage/)。

## 生成与检查

- 可编辑 SVG 与 PNG 位于本目录；源代码为 `../draw-h100-architecture.mjs`。
- 使用 ImageMagick 从 SVG 生成 PNG，核对两张图片的文字、边界、布局与主要数量。未进行视频动画、配音或显卡实机验证。
