# All-Reduce 样片 v2：交换后在卡内相加

2026-10-27。针对用户指出的“中央求和像 PPT、看不清卡间通信”重做，保留旧样片供对比。约 83 秒；只制作本段。

## 画面与机制

八卡初值为 1–8。先推近 GPU 0、1：保留本地数，发送副本，接收对方数，分别在卡内相加。拉回八卡，再按递归倍增完成三轮。每张卡下方的贡献条表示当前合计包含哪些原始输入。四服务器定位图保留，本段为 S0 内八卡的局部演示。

| 轮次 | 配对规则（GPU 编号异或） | 轮后 GPU 0–7 的本地合计 |
|---|---|---|
| 初始 | — | 1, 2, 3, 4, 5, 6, 7, 8 |
| 1 | i XOR 1 | 3, 3, 7, 7, 11, 11, 15, 15 |
| 2 | i XOR 2 | 10, 10, 10, 10, 26, 26, 26, 26 |
| 3 | i XOR 4 | 36, 36, 36, 36, 36, 36, 36, 36 |

每轮发送上一轮结束时的数；合并双方不重叠的贡献集合。动画连线表示逻辑通信，时间用于讲解；不表示物理直连、真实运行耗时或 NCCL 必然选择的算法。当前是标量 SUM 示例，不将 SUM 自动称为平均梯度。

## 依据与核对边界

- Ruefenacht, Bull, Booth (2017), *Generalisation of Recursive Doubling for AllReduce: Now with Simulation*, **Parallel Computing**, pp. 24–44，DOI: 10.1016/j.parco.2017.08.004。[作者机构保存的同行评审版本](https://www.pure.ed.ac.uk/ws/portalfiles/portal/42138095/pagination_PARCO_2400_2.pdf)。本轮核读封面元信息与第 2 节关于逐轮交换和本地归约的说明，未宣称全文精读或验证性能结论。
- [MPICH 的递归倍增实现](https://raw.githubusercontent.com/pmodels/mpich/main/src/mpi/coll/allreduce/allreduce_intra_recursive_doubling.c)：伙伴编号异或 mask、Sendrecv、Reduce_local、mask 左移。仅作补充实现对照；此链接为可变 main 分支，不作为固定 Megatron 版本证据。
- `allreduce-v2-events.json` 保存静态消息与贡献集合。它是教学事件检查，不是真实分布式训练记录。

## 复现和交付

在 `video-studio` 运行：

```powershell
node scripts/prepare-allreduce-v2.mjs
npm run check
node scripts/render-allreduce-v2.mjs
```

成片及 SRT：`out/E02/allreduce-v2/`。Remotion composition：`E02-AllReduce-v2`。中文 TTS 按词边界生成字幕。渲染脚本输出媒体完整解码报告；关键帧人工查看不等于完整播放或实听。声音尚未完整实听，教学与观感仍待用户评审。
