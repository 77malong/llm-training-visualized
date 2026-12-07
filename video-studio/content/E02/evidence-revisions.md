# 三种 All-Reduce：动机、固定实现与片内出处

本轮新增入口：E02-Tree-v3、E02-Ring-v4、E02-DoubleTree-v2。沿用共享 GpuCard、Yunxi +18%、中文烧录字幕。旧视频保留。

## 修改范围

| 版本 | 为什么这样组织 | 画法与运行步骤 | 片内来源 |
|---|---|---|---|
| 单树 v3 | 分支可并行、逐层汇总，所选树高度随规模对数增长；实际时间还取决于消息与硬件 | 按 ncclGetBtree(8,rank) 生成；1/3→2，5/7→6，2/6→4，4→0；归约得9、21、35、36，再反向分发 | 持续来源栏与独立片尾参考页 |
| Ring v4 | 数组分块，各卡同时发送接收，分担通信量；大消息有利于带宽，轮次并不最少 | 每卡8格A～H，各格代表一个块；7轮归约+7轮复制。块索引与固定runRing的单通道逻辑对应 | 同上，明确论文§4.1与runRing |
| 双树 v2 | 一棵树的内部节点承担更多转发；互补树各处理半份数据，让不同节点分担工作 | 保留原版两元素数组，两棵树父节点遵循ncclGetBtree/ncclGetDtree偶数镜像；结果[36,360] | 同上，显示期刊论文、DOI、代码路径及固定commit |

## 正式论文与已核查的内容

1. Thakur, Rabenseifner, Gropp. *Optimization of Collective Communication Operations in MPICH*. **International Journal of High Performance Computing Applications 19(1):49–66, 2005**. DOI [10.1177/1094342005051521](https://doi.org/10.1177/1094342005051521)。作者版 [ijhpca-coll.pdf](https://web.cels.anl.gov/~thakur/papers/ijhpca-coll.pdf)。通过网页PDF读取核对归约部分与§5（PDF页8及后文）：树归约后广播可实现Allreduce、对数步骤与长短消息的取舍。论文讨论的binomial tree不等于本片NCCL生成的具体二叉树；本片不把二者编号或代价公式混为一谈。终端下载遇到站点验证，未声称本地已保存该PDF。
2. Patarasuk, Yuan. *Bandwidth optimal all-reduce algorithms for clusters of workstations*. **Journal of Parallel and Distributed Computing 69(2):117–124, 2009**. DOI [10.1016/j.jpdc.2008.09.002](https://doi.org/10.1016/j.jpdc.2008.09.002)。已阅读 [作者版](https://www.cs.fsu.edu/~xyuan/paper/09jpdc.pdf) §4.1：分N段、N−1轮环形Reduce-Scatter及All-Gather；逻辑环映射与最优性假设。作者稿本地存于 `research/collective-revision/ring-jpdc-author.pdf`。不把论文特定无争用/线性带宽模型的最优性推广成任何硬件上最快。
3. Sanders, Speck, Träff. *Two-tree algorithms for full bandwidth broadcast, reduction and scan*. **Parallel Computing 35(12):581–594, 2009**. DOI [10.1016/j.parco.2009.09.001](https://doi.org/10.1016/j.parco.2009.09.001)。出版元信息和公开摘要已核对，机构全文链接失效，未完整核查全文；片尾明确这项边界。双树互补/各半数据的工程解释还对照已保存并阅读的 [NVIDIA NCCL 2.4 官方说明](https://developer.nvidia.com/blog/massively-scale-deep-learning-training-nccl-2-4/)。不在本片使用论文性能倍数或证明结论。

## 固定代码

统一 commit：`3e46c089f4ae4732722a419eb6096aead7e47a30`。

- [src/graph/trees.cc](https://github.com/NVIDIA/nccl/blob/3e46c089f4ae4732722a419eb6096aead7e47a30/src/graph/trees.cc)：ncclGetBtree、ncclGetDtree。保存于 `research/double-tree/trees.cc`。单树父节点 `[-1,2,4,2,0,6,4,6]`，双树另一份 `[1,3,1,7,5,3,5,-1]`。
- [src/device/all_reduce.h](https://github.com/NVIDIA/nccl/blob/3e46c089f4ae4732722a419eb6096aead7e47a30/src/device/all_reduce.h)：runRing、runTreeUpDown、runTreeSplit。保存于 `research/ring-reference/all_reduce.h`。Ring归约第j轮（j从0开始）rank u发送块(u−j−1) mod 8；7轮结束rank u持有块u的完整结果；复制第j轮发送块(u−j) mod 8。源码将部分收/算/发操作融合，本片拆成便于观看的同步逻辑轮次。

把生成函数的八个逻辑参与者标成GPU，是教学映射。NCCL实际会按节点、GPU互连、通道和块大小确定布局；不能由本片推断一台八卡机器一定采用这个物理或通道拓扑。Ring每块一个数仅代表算法状态，未模拟真实chunk的字节对齐、协议和调度。所有时间是动画时序，无训练或通信基准运行。

## 讲稿、分镜与复现

- 单树：intro两排→代码树；why按层强调并行分支；layout列出父子关系；leaf/middle/root展示包移动和卡内相加；down逐层复制；end总结取舍；refs列出出处。逐字口播见 `tree-v3-narration.md`。
- Ring：intro两排→环；why解释分块；first详讲A块2+3=5且其余块同时动；middle加速5轮；last详讲A块35+1=36；collect只复制完整块直到每卡八格全齐；end与refs。口播见 `ring-v4-narration.md`。
- 双树：保留既有两视图与回填动画，扩写roles的分工动机，末尾加入refs。口播见 `double-tree-v2-narration.md`。

配音准备：`prepare-tree-v3.mjs`、`prepare-ring-v4.mjs`、`prepare-double-tree-v2.mjs`。

静态核对：`node scripts/check-evidence-revisions.mjs`。检查每次发送的值在当时已准备、树边/环顺序合法、来源集合没有重复、各输出包含全部8个输入、字幕无重叠且文字匹配。每段都有独立参考场景。结果分别保存在输出目录的static-check.json。

渲染：`render-tree-v3.mjs`、`render-ring-v4.mjs`、`render-double-tree-v2.mjs`，输出各版本MP4、SRT、关键帧、媒体完整解码记录。未完整实听，不将静态检查描述为真实NCCL运行。
