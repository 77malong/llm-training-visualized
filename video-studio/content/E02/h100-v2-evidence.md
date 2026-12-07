# H100 SXM5 显卡入门样片：依据与边界

固定实例：NVIDIA 2022 年发布的 H100 SXM5 80 GB HBM3 版本。其他 H100 型号和后续容量配置不与此混用。

## 依据

- NVIDIA 官方 [Hopper Architecture In-Depth](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/)，Figure 1 的 SXM5 官方模块图作为外观参照；图片源：https://developer-blogs.nvidia.com/wp-content/uploads/2022/03/SXM5-White-4-NEW-FINAL-625x291.jpg 。该图是 NVIDIA 的产品示意图，片中标明来源；不是本机实拍、也不是已拆封实物照片。第三方文章的早期工程样图只能帮助观察大致板级器件，不能据此确认量产模块内部堆栈的启用情况。
- [NVIDIA H100 Tensor Core GPU Architecture 白皮书](https://dam-cdn.nvd.orangelogic.com/AssetLink/705n6ur546g0uk43w0117r17n8042d73.pdf)，H100 SXM5 的配置部分：80 GB、5 个 HBM3 堆栈、132 个 SM、每 SM 4 个第四代 Tensor Core、50 MB L2、NVLink 和 PCIe。论文是厂商架构资料，非同行评议论文；GPU 结构属于工程资料，训练数据边界另以正式论文与代码支撑。
- [GPipe](https://papers.neurips.cc/paper/8305-gpipe-efficient-training-of-giant-neural-networks-using-pipeline-parallelism.pdf)，NeurIPS 2019，§2.2–2.3：分区间传递数据，前向保留边界激活；固定 Megatron-LM `55ac7082517c3878ae653c07c09c534b8aed49f6` 的 `megatron/core/pipeline_parallel/p2p_communication.py` 中 `send_forward` / `recv_forward` 用作训练通信例子。没有执行训练。

## 绘制规则

- 基于官方模块图画外观，不把示意 PCB 的小元件数量当成准确电路图。模块无风扇外形不等于无散热系统；底部连接器不可见，以旁注解释而不虚构接脚位置。
- 模块大封装旁边画出 5 个 HBM 区块用于解释配置，**其位置、外形与任一实体堆栈的对应关系仅作示意**，不标称具体哪一颗生效；不根据六个视觉外形推断哪一堆禁用。
- 芯片内部用放大的架构示意，8 个图标仅代表许多 SM，不表示只有 8 个；明确 132 个。单个 SM 中 Tensor Core / CUDA core / 寄存器和共享内存是逻辑图，不是显微照片；L2 在芯片内，HBM 在封装上的独立存储堆栈，不画成 CPU 内存。
- 参数、激活、梯度、优化器状态是显存中逻辑数据而不是独立硬件芯片；典型示例可分片/卸载，不能说所有训练都全放在一张卡上。输入/参数读到 GPU、计算输出写回显存仅为简化逻辑数据路径，存在缓存和片上存储。
- NVLink / PCIe 是通信接口与连接体系；具体使用路径取决于机器拓扑，不能画成卡与所有 GPU 直接连线或跨机就用 NVLink。

## 分镜

真实型号引入与官方外观→板级模块与供电散热位置→GPU封装中芯片与 HBM3→SM、Tensor Core、CUDA core 和片上存储→HBM里训练数据→训练数据流→接口与四机八卡→参考页。声音沿用 Yunxi +18%，按词边界生成字幕。项目既有卡片外框与八卡视角不变；此片内侧绘制具体型号。
