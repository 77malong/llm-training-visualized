# 三种 All-Reduce：动机、固定实现与片内出处

对应 Studio 入口 `E02-Tree-v5`、`E02-Ring-v6` 和 `E02-DoubleTree-v4`。三段都使用八卡，每卡两个数，完成后每卡得到 `[36,360]`。

## 动画中的算法

| 算法 | 为什么这样组织 | 画法与运行步骤 | 片内来源 |
|---|---|---|---|
| 单树 | 各分支可并行，沿树逐层归约与分发 | 按 `ncclGetBtree(8,rank)` 组织。卡 1 和 3 发给 2，卡 5 和 7 发给 6，再从卡 2 和 6 汇合到 4，由 4 发给 0。两格分别归约，随后沿反方向分发 | 论文、DOI、固定代码 |
| 单块 Ring | 逻辑环决定每次传给哪张卡。消息较大时可以分块，让多张卡同时推进 | 小例子中两个数同属一个有效块。该块沿环进行 7 次归约传递，再进行 7 次结果分发 | 论文 §4.1、固定 `runRing` |
| 双树 | 互补树各处理一格，转发任务分配到不同内部节点 | 两棵树按 `ncclGetBtree`、`ncclGetDtree` 的八卡镜像关系布置，分别汇总和分发两格 | 论文、DOI、固定代码 |

## 正式论文与已核查的内容

1. Thakur, Rabenseifner, Gropp. *Optimization of Collective Communication Operations in MPICH*. **International Journal of High Performance Computing Applications 19(1):49–66, 2005**. DOI [10.1177/1094342005051521](https://doi.org/10.1177/1094342005051521)。作者版 [ijhpca-coll.pdf](https://web.cels.anl.gov/~thakur/papers/ijhpca-coll.pdf)。通过网页PDF读取核对归约部分与§5（PDF页8及后文）：树归约后广播可实现Allreduce、对数步骤与长短消息的取舍。论文讨论的binomial tree不等于本片NCCL生成的具体二叉树；本片不把二者编号或代价公式混为一谈。终端下载遇到站点验证，未声称本地已保存该PDF。
2. Patarasuk, Yuan. *Bandwidth optimal all-reduce algorithms for clusters of workstations*. **Journal of Parallel and Distributed Computing 69(2):117–124, 2009**. DOI [10.1016/j.jpdc.2008.09.002](https://doi.org/10.1016/j.jpdc.2008.09.002)。已阅读 [作者版](https://www.cs.fsu.edu/~xyuan/paper/09jpdc.pdf) §4.1，涵盖逻辑环映射、将数据分为 N 段的 Reduce-Scatter 与 All-Gather，以及最优性所用的无争用和线性带宽假设。
3. Sanders, Speck, Träff. *Two-tree algorithms for full bandwidth broadcast, reduction and scan*. **Parallel Computing 35(12):581–594, 2009**. DOI [10.1016/j.parco.2009.09.001](https://doi.org/10.1016/j.parco.2009.09.001)。出版元信息和公开摘要已核对，机构全文链接失效，未完整核查全文；片尾明确这项边界。双树互补/各半数据的工程解释还对照已保存并阅读的 [NVIDIA NCCL 2.4 官方说明](https://developer.nvidia.com/blog/massively-scale-deep-learning-training-nccl-2-4/)。不在本片使用论文性能倍数或证明结论。

## 固定代码

统一 commit：`3e46c089f4ae4732722a419eb6096aead7e47a30`。

- `ncclGetBtree`、`ncclGetDtree` 给出两棵树的父节点数组 `[-1,2,4,2,0,6,4,6]` 和 `[1,3,1,7,5,3,5,-1]`。[src/graph/trees.cc](https://github.com/NVIDIA/nccl/blob/3e46c089f4ae4732722a419eb6096aead7e47a30/src/graph/trees.cc)
- `runRing`、`runTreeUpDown`、`runTreeSplit` 实现设备端通信。动画把源码中可融合的接收、相加和发送拆开讲解。[src/device/all_reduce.h](https://github.com/NVIDIA/nccl/blob/3e46c089f4ae4732722a419eb6096aead7e47a30/src/device/all_reduce.h)

图中的八个 GPU 编号对应逻辑参与者。实际 NCCL 路径还取决于硬件拓扑、通道和消息规模。关于 Ring 为什么只有一个有效块、统计包含哪些传输，以及如何静态验证，见 [双元素示例与检查命令](two-value-revision.md)。

## 讲稿

- [单树](tree-v5-narration.md)
- [Ring](ring-v6-narration.md)
- [双树](double-tree-v4-narration.md)
