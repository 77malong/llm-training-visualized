# Send / Recv 样片依据与分镜

- Huang 等，《GPipe: Efficient Training of Giant Neural Networks using Pipeline Parallelism》，NeurIPS 2019，§2.2–2.3：相邻模型分区在边界传递数据，前向传递激活张量。已查阅论文相关段落：https://papers.neurips.cc/paper/8305-gpipe-efficient-training-of-giant-neural-networks-using-pipeline-parallelism.pdf
- Megatron-LM core_v0.16.1，commit `55ac7082517c3878ae653c07c09c534b8aed49f6`，`megatron/core/pipeline_parallel/p2p_communication.py`：`_batched_p2p_ops` 使用 `torch.distributed.isend` / `irecv`；`P2PCommunicator.send_forward` 与 `recv_forward` 承接相邻流水线阶段。示意教学，不声称实际运行或完整还原所有异步细节。
- NCCL 点对点文档：https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/p2p.html 。发送与接收调用配对，peer 指通信组中的 rank；底层路径由实现和拓扑决定。本片绘制逻辑连接。

## 事件设计

四台机器各八卡，先放大一台的 0–7 号；仅 0→1 参与本例。GPU0 的发送缓冲区包含 [3, 6]，GPU1 的两个接收位置起始为空；空表示尚未接收，不代表真实显存必然为空。双方约定来源、目标、元素数量和类型，并发起对应收发。两数从源发送缓冲区移动到接收卡的缓冲区，接收完成后 GPU1 可用 [3,6]，GPU0 仍保留原数组。动画中两数依次抵达只是讲解节奏，不声明实际传输顺序或原子性。箭头是逻辑关系，不等于物理连线。流水线例子是示意激活，并非实际模型计算。

分镜：总拓扑→八卡→放大 0、1 与各自缓冲区→两数移动并回填→解释一次发送对应一次接收、rank 和等待完成→流水线前向的相邻阶段传递→参考。配音与字幕通过词边界对齐。回到八卡组保持其他六卡不变；不暗示所有卡都发起此消息。

## 复现

在 `video-studio` 下运行下列命令。第一条使用在线 TTS 生成配音与字幕，第二条输出关键帧和成片。

```powershell
node scripts/communication/prepare-send-recv.mjs
node scripts/communication/render-send-recv.mjs --render
```
