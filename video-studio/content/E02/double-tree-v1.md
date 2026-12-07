# 双二叉树：八卡双元素样片

时长 88.53 秒，1080p/30fps；Yunxi 中文 +18%，逐段配音、烧录字幕和独立 SRT。使用共享 GpuCard，保留两排八卡开场与结尾。

## 教学内容与证据

- 正式论文：Sanders, Speck, Träff, *Two-tree algorithms for full bandwidth broadcast, reduction and scan*, **Parallel Computing 35(12), 581–594 (2009)**，DOI [10.1016/j.parco.2009.09.001](https://doi.org/10.1016/j.parco.2009.09.001)。已核对作者机构页、出版元数据与出版社公开摘要，支持两棵二叉树都覆盖参与者并并行通信的基本思想。机构全文链接本次返回404，未声称全文审阅或核验其中性能证明。
- 实现说明：[NVIDIA NCCL 2.4 官方文章](https://developer.nvidia.com/blog/massively-scale-deep-learning-training-nccl-2-4/)，已获取并阅读 Double binary trees 段，说明互补中间节点、各树处理一半数据、reduce 后 broadcast 构成 allreduce。原页面存于 `research/double-tree/nvidia-nccl24.html`。
- 固定代码：[NCCL trees.cc](https://github.com/NVIDIA/nccl/blob/3e46c089f4ae4732722a419eb6096aead7e47a30/src/graph/trees.cc)，commit `3e46c089f4ae4732722a419eb6096aead7e47a30`；本地保存 `research/double-tree/trees.cc`。按 ncclGetBtree 与偶数情况下 ncclGetDtree 镜像规则生成本例父节点。底层归约/分发依赖继续参考同commit的 `research/ring-reference/all_reduce.h`。

本片是将八个逻辑参与者画成 GPU 的算法教学。真实 NCCL 还会结合节点、通道、拓扑和消息大小决定路径；两个标量只是两份数据块的缩小例子，不声称 NCCL 对 count=2 实际会选择这条执行路径。同步动画不是网络实测时序，不作性能倍数承诺。没有训练运行。

## 两树分工

每卡 GPU i 输入 `[i+1, 10(i+1)]`。树A负责位置0，树B负责位置1；两者覆盖相同八个参与者。

| 树 | 根 | 父节点数组（按GPU 0～7） | 有子节点的GPU |
|---|---|---|---|
| A | 0 | [-1,2,4,2,0,6,4,6] | 0、2、4、6 |
| B | 7 | [1,3,1,7,5,3,5,-1] | 1、3、5、7 |

树A：GPU2算3+2+4=9，GPU6算7+6+8=21；GPU4算5+9+21=35；GPU0算1+35=36。

树B：GPU5算60+70+50=180，GPU1算20+30+10=60；GPU3算40+180+60=280；GPU7算80+280=360。

分发沿各树反向边进行，仅复制完整位置结果。每个输出位置的贡献集合必须恰好包含0～7，没有重复，最终每卡 `[36,360]`。

## 分镜

| 段落 | 画面与动作 | 口播目的 |
|---|---|---|
| intro | 两排八卡，两格初始值青/橙区分 | 直接点题和输入 |
| split | 同一组卡展开为左右两套逻辑视图，显现两树 | 每棵树负责一个位置，两侧不是十六张卡 |
| roles | 两侧GPU2同时描边，左为中间节点，右为叶子 | 展示转发分工 |
| leaf | 彩色数据包从子节点对应格移动到接收卡；下方标明哪张卡内相加，结果写入格子 | 一次具体归约 |
| middle | 部分和继续移动；父节点保留本地数并求和 | 多层依赖 |
| root | 两根分别形成36和360；另一个位置未完成时保持当前值 | 两个结果来自不同树 |
| down | 两树箭头反向；结果包沿边传递，每次落入对应格；转发仅在收到结果后开始 | 两部分分别分发 |
| end | 两套视图合回八卡两排，所有卡显示完整数组 | 完成All-Reduce |

口播见 `double-tree-v1-narration.md`。时间轴和全部数据事件见 `double-tree-v1-timeline.json`。渲染：`node scripts/render-double-tree-v1.mjs`；静态检查：`node scripts/check-double-tree-v1.mjs`。完整实听未完成。
