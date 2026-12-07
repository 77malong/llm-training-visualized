# H100 硬件入门 v4：讲解与依据

本版根据用户反馈，仅讲硬件模块及训练中常见的数据使用，移除 v3 的线性层、loss 和梯度公式示例。保留 v3 与更早版本；硬件和局部数据流是示意，不作为完整训练 step，也不声称实测性能。

## 内容

- HBM：以参数、输入、激活、梯度和优化器状态解释训练数据含义；实际是否分片、放在哪里取决于训练方案。
- Tensor Core：矩阵乘加，例如模型输入与权重的矩阵乘法；CUDA Core：通用数值计算，例如逐元素加法。两者都参与计算，实际使用取决于实现、数据类型等。
- 寄存器：SM 内每线程使用的临时数据，例如尚未完成的中间结果，通常由编译器分配；资源容量有限。
- 共享内存：SM 内的有限容量，常见场景同一线程块内的线程共享并复用一小块数据，存续期为线程块执行期间；H100 的线程块集群另有跨块访问机制，本视频不展开。与之对比，HBM 容量大，可承载跨计算阶段所需训练数据。
- L2：多个 SM 可访问的片上缓存，示例展示一个 SM 读过的数据仍在缓存时，另一个 SM 可以复用；不保证命中。
- 显存控制器：管理 HBM 读写，包括按地址定位数据及安排读写；缓存未命中时从 HBM 取回数据仅为本例，不将该路径说成唯一方式。具体映射和调度策略不在本片推断。
- 保留 NVLink、PCIe 和服务器侧网卡的基本连接关系；数据流动概览展示一次未命中的读取、片上暂存与必要结果回写，属于教学抽象。

## 对照资料及查阅范围

- [NVIDIA H100 白皮书 v1.04，第 15、18–22、38–39 页](https://dam-cdn.nvd.orangelogic.com/AssetLink/705n6ur546g0uk43w0117r17n8042d73.pdf)：SXM5、132 SM、80 GB HBM3/五堆栈、Tensor Core、NVLink、PCIe。
- [NVIDIA Hopper Tuning Guide](https://docs.nvidia.com/cuda/archive/12.3.0/hopper-tuning-guide/index.html)：每 SM 寄存器与共享内存、HBM 和 L2；未对实际访存路径做硬件测试。
- [CUDA Programming Guide: Programming Model](https://docs.nvidia.com/cuda/archive/13.2.2/cuda-programming-guide/01-introduction/programming-model.html)：SM 内寄存器、共享内存和线程块作用域。
- [NVIDIA GPU Performance Background](https://docs.nvidia.com/deeplearning/performance/dl-performance-gpu-background/index.html)：Tensor Core 矩阵块运算及 CUDA Core 逐元素加法例子。
- [NVIDIA Hopper Architecture In-Depth](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/)：共享缓存、HBM 及相关硬件结构。
- [Chatterjee 等，Architecting an Energy-Efficient DRAM System for GPUs，HPCA 2017](https://research.nvidia.com/sites/default/files/pubs/2017-02_Architecting-an-Energy-Efficient/chatterjee.hpca2017.pdf)：用于理解 GPU 显存请求按地址导向通道并调度的一般原理，不声称论文研究的是 H100 的具体调度策略。

资料只对照本片相应主张，不表示已全文审查。视频、字幕及媒体检查位于 `out/E02/h100-lesson-v4/`，音频使用 Yunxi +18%，未改段落复用 v3。自动检查与人工完整播放、实听及用户认可分别记录；没有执行训练或测量性能。
