# H100 讲解 v10：优化预览

状态：**不完整预览，尚非正式成片**。沿用 v9 的音色和语速；新写的 NVLink、PCIe、四服务器三段尚无配音，时间线和字幕在这三段按字数估算。画面右上角有显著标记。其他未改旁白复用 v9 对应音频及词边界。尚未完整播放或实听，也未获得用户验收。

## 这版调整

- 开头移除供电电路和 SXM 模块的介绍及示意块；H100 SXM5 80 GB 仍作为具体型号标识。
- 保留 HBM、SM、寄存器、共享内存、L2、显存控制器和计算数据流的既有讲解；HBM 先在整体图聚焦，再展示五类数据。
- Tensor Core 镜头用二维矩阵的第一行与第一列说明左上角结果，其他结果按矩阵乘法出现；CUDA Core 镜头用数组相加展示对应位置的数据进入计算和结果落位。动画是计算示意，不表示具体内部电路或线程与核心一一对应。
- NVLink 镜头限定 HGX H100 八 GPU 配置；显示八张卡连接四颗 NVSwitch，以及 GPU 0 经其中一颗交换芯片向 GPU 1 传送数据。连线为多条 NVLink 的束状示意，不表示物理走线或执行 All-Reduce。
- PCIe 镜头展示主机内存、CPU、PCIe 交换层、GPU 和服务器网卡；分别动画说明输入传到 GPU 和在支持直接访问的配置下，网卡读取 GPU 显存并发往网络。拓扑是示例，不指代所有平台。
- 四台服务器、每台八卡的镜头展示 GPU → 本机网卡 → 服务器网络 → 对方网卡 → 目标 GPU 的简化路径。数据是否经其他环节取决于系统配置。

## 主要依据和核查范围

- [NVIDIA Fabric Manager User Guide](https://docs.nvidia.com/hgx-platforms/fabric-manager-user-guide/index.html)：HGX H100 GPU Baseboard 一节及拓扑表，8 张 GPU、4 颗 NVSwitch；每张 GPU 分别连接四颗交换芯片。画面未画真实线束数、端口编号及物理位置。
- [NVIDIA GPUDirect RDMA](https://docs.nvidia.com/cuda/gpudirect-rdma/index.html)：支持的第三方设备通过 PCIe 直接访问 GPU 内存，以及相关拓扑条件。画面只示意一种支持的配置。
- [NVIDIA GPU Performance Background](https://docs.nvidia.com/deeplearning/performance/dl-performance-gpu-background/index.html)：Tensor Core 的矩阵乘加与 CUDA Core 的通用数值计算；具体运算映射取决于算子和实现。
- H100 SXM5 80 GB 的 SM/HBM 数量及存储层次继续沿用 v9 的 NVIDIA Hopper 架构和 CUDA 文档依据。

## 预览与复现

在 `video-studio` 目录运行 `node scripts/prepare-h100-lesson-v10.mjs --silent-preview` 生成当前预览，Studio 为 `/E02-H100-Lesson-v10`。`out/E02/h100-lesson-v10/H100-lesson-v10-estimated-preview.srt` 的新增三段字幕是估算时间。

微软语音服务直连多次超时，使用系统已配置的代理重试仍在连接阶段超时；未改系统网络配置。服务恢复后执行 `node scripts/prepare-h100-lesson-v10.mjs` 重新生成新增配音和词边界字幕，再执行 `node scripts/check-h100-lesson-v10.mjs --render` 导出完整成片；该命令会拒绝把静音预览作为正式视频渲染。

本轮继续检查：实际重新调用云希配音，新增 NVLink 段仍连接超时。对语音服务的直连及系统代理 HTTPS 检查均在 TLS 握手阶段超时；微软主站、Bing 和 Cloudflare 的直连也超时，百度直连成功。系统 DNS 对语音域名返回 198.18.x.x 地址；使用 HTTPS DNS 取得其他地址后分别尝试，TLS 仍超时。这些结果只能说明当前路径存在连通问题，不能确定具体故障环节或微软服务整体状态。未修改系统网络配置；三个静音预览片段保留。

检查覆盖：TypeScript、17 个事件时间范围、字幕时间范围、矩阵和数组算术、11 个关键帧；不代表已验证教学效果或声音。未执行模型训练。
