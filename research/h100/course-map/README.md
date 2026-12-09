# H100 SXM5 显卡结构讲解图

[PNG 成图](H100-SXM5-course-map.png) · [可编辑 SVG](H100-SXM5-course-map.svg)

教学对象为 H100 SXM5 80 GB，读图顺序为 GPU 与显存、一个 SM、两次读取、GPU 与外部设备。蓝色标注计算区域，紫色标注缓存或组合存储资源，青色标注 HBM、显存控制器及共享内存，橙色标注 NVLink 和读取请求，粉色标注 PCIe 与网卡。框和线表达功能关系，芯片位置、尺寸和布线经过简化。

| 图块 | 核对内容 | 来源 |
| --- | --- | --- |
| 01 整卡 | SXM5 启用 8 个 GPC、66 个 TPC、132 个 SM。HBM3 为 5 个堆栈、共 80 GB，显存控制器共有 10 个、每个 512 位。L2 为 50 MB。官方图 3 画的是完整 GH100，规格数值按 SXM5 核对。 | [NVIDIA Hopper 架构介绍](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/) |
| 02 SM | 四分区各有 warp 调度器、寄存器和执行单元。L1 指令缓存与 L1 数据缓存功能分开。L1 数据、纹理缓存和共享内存使用每 SM 256 KB 的组合资源。共享内存每 SM 的最大配置为 228 KB。 | [Hopper 架构图 4](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/) · [Hopper Tuning Guide](https://docs.nvidia.com/cuda/hopper-tuning-guide/#unified-shared-memory-l1-texture-cache) · [Nsight Compute](https://docs.nvidia.com/nsight-compute/ProfilingGuide/#streaming-multiprocessor) |
| 03 读取 | 以允许 L1 缓存的只读访问为例，数据在本卡 HBM。示例假设第一次访问填充 L1/L2，第二次访问时数据仍留在 L2。其他读指令或缓存策略可以采用不同路径。 | [PTX 缓存操作符](https://docs.nvidia.com/cuda/parallel-thread-execution/#cache-operators) |
| 04 通信 | 选取 HGX H100 转发路径中的一个 NVSwitch，示例机器有 8 张卡和 4 颗 NVSwitch。跨机路线选用网卡可直接访问 GPU 显存的配置，实际连接视服务器而定。 | [Fabric Manager 用户指南](https://docs.nvidia.com/datacenter/tesla/fabric-manager-user-guide/index.html) · [GPUDirect RDMA](https://docs.nvidia.com/cuda/gpudirect-rdma/) |

在项目根目录运行以下命令可重新生成图。

```powershell
node research/h100/draw-h100-course-map.mjs
magick -background white research/h100/course-map/H100-SXM5-course-map.svg research/h100/course-map/H100-SXM5-course-map.png
```
