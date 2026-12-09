# 统一为每卡两个数据

2026-10-27 用户纠正：三个样片都应每卡两个数据，不能只在片尾归一，更不能为 Ring 加到八格。

单树、Ring 和双树的主例及片尾比较均使用八卡。GPU (i) 的初始数组为 `[i+1, 10(i+1)]`，最后每卡得到 `[36,360]`。

## Ring 的适用范围

本版展示一个非空块包含两个 FP32 元素的单通道逻辑路径。按固定 NCCL commit `3e46c089f4ae4732722a419eb6096aead7e47a30`，`src/device/all_reduce.h` 的 `runRing`：

```
if (remCount < loopCount)
  chunkCount = alignUp(divUp(remCount, nranks), 16 / sizeof(T));
```

令通道剩余元素 remCount=2、nranks=8、T=float（4字节），则 chunkCount=alignUp(1,4)=4；只有 chunk 0 含两个有效元素，其余块越过数据末尾。沿源码的块索引顺序，唯一有效块由 rank 1 发给 2，沿环累计，最后到 rank 0；结果再由 0 发至 1，最终传至 7。初始七次传递归约、后七次分发。

动画只计有效数据的逻辑发送，不计空块调用、协议动作、同步、包头或对齐填充。真实路径还取决于选择的算法、通道、精度和协议，不声称 NCCL 实际一定为两个数选择 Ring。此例不能用于证明大数组带宽或均匀负载；大数组的多块并行仅在旁白中简述。八个逻辑参与者不表示机器物理接线。

代码见 [固定版本 runRing](https://github.com/NVIDIA/nccl/blob/3e46c089f4ae4732722a419eb6096aead7e47a30/src/device/all_reduce.h)。论文和树生成代码见 [三种算法的依据](evidence-revisions.md)。

## 统一计数（全部八卡合计）

| 方式 | 每次有效发送元素 | 有效发送 | 标量加法 | 发送元素总量 | 各卡发送元素 |
|---|---:|---:|---:|---:|---|
| 单树 | 2 | 14 | 14 | 28 | 2,2,6,2,6,2,6,2 |
| 单块 Ring | 2 | 14 | 14 | 28 | 2,4,4,4,4,4,4,2 |
| 双树 | 1 | 28 | 14 | 28 | 2,4,4,4,4,4,4,2 |

每个位置汇合八个输入需七次二元加法，两个位置共十四次。比较阶段数仍为单树3层上行+3层下行、单块环7次归约传递+7次分发、双树各3+3且假设两树并行。这里只是依赖层级，不是实测时间。

## 镜头和配音调整

- Tree：所有卡改为青/橙两格；整组移动；接收侧分别展开两列算式。叶子求和镜头按新旁白重新设置结果时刻，先讲GPU 2，转到另一分支时再切右侧算式。
- Ring：由八格改为两格；一次只有一个有效数组块沿环移动。头尾详细讲两个位置的加法，中间五跳快进，分发时每卡两个位置一起回填。
- DoubleTree：保留已有双元素分工，更新共同成本比较，避免再出现八元素口径。
- 比较段：所有输入固定两元素，三段分别14×2、14×2、28×1；加法统一14次，传输元素统一28。不再把单块环描述为八卡均匀分担大数组传输。
- 中文配音沿用 Yunxi +18%，新语句重新生成词边界和字幕，原片尾论文及代码页保留。

## 检查与复现

在 `video-studio` 下执行以下命令。第一条使用在线 TTS 生成语音和字幕，并按新时长调整事件时间。第二条可直接检查仓库的时间轴及 [逻辑计数](two-value-cost-counts.json)。第三条导出关键帧，加 `--render` 可导出有声 MP4 并完整解码。

```powershell
node scripts/communication/prepare-two-values.mjs
node scripts/communication/check-two-values.mjs
node scripts/communication/render-two-values.mjs
```

三份 MP4 输出到 `out/E02/` 下的 `tree-v5/Tree.mp4`、`ring-v6/Ring.mp4` 和 `double-tree-v4/DoubleTree.mp4`。开场两排显卡变成逻辑拓扑的起点取自字幕语句。
