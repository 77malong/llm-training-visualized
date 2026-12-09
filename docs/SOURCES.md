# 论文、代码与证据登记

登记日期：2026-10-26。以下论文的标题、发表年份与 venue 已在课程规划时通过出版方/会议网站或作者论文核对。全文、具体章节/公式/图号与动画逐项映射尚未完成，不能把本表当作全文审稿完成证明。

## 核心论文

| ID | 论文 | 正式发表 | 适用内容与边界 |
|---|---|---|---|
| P01 | [Attention Is All You Need](https://proceedings.neurips.cc/paper_files/paper/2017/hash/3f5ee243547dee91fbd053c1c4a845aa-Abstract.html) | NeurIPS 2017（当时称 NIPS） | attention/Transformer 基础；原始 encoder-decoder 架构不能直接等同现代 decoder-only LLM |
| P02 | [PyTorch Distributed: Experiences on Accelerating Data Parallel Training](https://www.vldb.org/pvldb/vol13/p3005-li.pdf) | PVLDB 13(12), 2020 | DDP、副本一致性、梯度分桶、通信重叠；现代 Megatron 同步行为另核对代码 |
| P03 | [ZeRO: Memory Optimizations Toward Training Trillion Parameter Models](https://doi.org/10.1109/SC41405.2020.00024) | SC 2020 | 优化器状态/梯度/参数分片；明确三个阶段，不混同 TP |
| P04 | [PyTorch FSDP: Experiences on Scaling Fully Sharded Data Parallel](https://www.vldb.org/pvldb/vol16/p3848-huang.pdf) | PVLDB 16(12), 2023 | 分片、收集、释放；论文实现与 FSDP2、Megatron-FSDP 的差异须标注 |
| P05 | [Efficient Large-Scale Language Model Training on GPU Clusters Using Megatron-LM](https://cs.stanford.edu/~deepakn/assets/papers/megatron-sc21.pdf) | SC 2021；DOI 10.1145/3458817.3476209 | TP/PP/DP 组合、微批次和调度；2019 Megatron 预印本不冒充本篇已发表论文 |
| P06 | [GPipe: Efficient Training of Giant Neural Networks using Pipeline Parallelism](https://proceedings.neurips.cc/paper/2019/hash/093f65e080a295f8076b1c5722a46aa2-Abstract.html) | NeurIPS 2019 | 流水线、microbatch、累积；GPipe 与同步 1F1B 分开讲 |
| P07 | [Reducing Activation Recomputation in Large Transformer Models](https://proceedings.mlsys.org/paper_files/paper/2023/hash/80083951326cf5b35e5100260d64ed81-Abstract-mlsys2023.html) | MLSys 2023 | Megatron SP、选择性激活重计算；SP 不等同所有长序列并行方法 |
| P08 | [RingAttention with Blockwise Transformers for Near-Infinite Context](https://proceedings.iclr.cc/paper_files/paper/2024/hash/1119587863e78451f080da2a768c4935-Abstract-Conference.html) | ICLR 2024 | 分块注意力、环形通信；一种长上下文方案，CP 具体实现需代码证据 |
| P09 | [Switch Transformers: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity](https://jmlr.org/papers/v23/21-0998.html) | JMLR 23(120), 2022 | 稀疏专家、top-1 路由、均衡；top-k/丢弃策略与 Megatron dispatcher 行为分别核对 |

P01–P09 当前均为“元信息已核对，全文与动画映射待完成”。优化器、top-2 路由或新调度若需扩展理论来源，先补充正式发表论文并核实 venue。未正式发表报告可作实现背景，不能代替核心论文依据。

## 代码版本登记

- 主仓库：[NVIDIA/Megatron-LM](https://github.com/NVIDIA/Megatron-LM)。
- Megatron-LM：`core_v0.16.1`，commit `55ac7082517c3878ae653c07c09c534b8aed49f6`；本地只读参考。
- Transformer Engine：commit `5671fd3675906cda1ade26c24a65d3dedd88eb89`（主仓库 pyproject.toml 的源码依赖 pin）；本地只读参考。
- 不部署 PyTorch/NCCL/CUDA 训练环境，不执行训练；只核对配置约束及后端源码语义。
- 源码身份见 [implementation-lock.json](../research/implementation-lock.json)；配置约束审阅仍在进行。

| 核对方向 | 优先查找模块（路径按固定版本确认） | 必须回答的问题 |
|---|---|---|
| 训练主循环 | training、optimizer | 清梯度、前后向、归一化、梯度裁剪、优化器更新、学习率调度时机 |
| 进程组 | core/parallel_state.py | global rank 与 TP/PP/DP/CP/EP/expert DP 组如何对应 |
| DP/分片 | core/distributed、optimizer | 梯度桶与同步触发；参数/梯度/状态所有者 |
| TP/SP | core/tensor_parallel | 行列切分、前后向通信对偶、布局转换 |
| PP | core/pipeline_parallel | warmup/steady/cooldown、P2P 收发、microbatch 依赖 |
| CP | attention、transformer_engine 扩展及后端 | KV/梯度通信、mask、分块分配、参数梯度归约范围 |
| EP | core/transformer/moe | 路由、排序、dispatch/combine、反向、普通层与专家层分组 |

上述为研究入口，不是已完成源码审阅的清单。CP 若委托给 Transformer Engine，证据必须追踪到底层实现，不能只引用配置开关。

## 每个技术主张的证据格式

每集维护 `video-studio/content/E##/evidence.csv`：

`claim_id, claim, source_id, section_or_equation_or_figure, code_commit, code_path, symbol, validation_case, scene_id, status, caveat`

例如“某布局的反向需要 Reduce-Scatter”必须定位布局、维度和代码函数。不得仅凭库中存在该 collective 推断它在某一步一定执行。

状态：`pending / verified / disputed / excluded`。无法定位或存在论文与实现差异的主张在讲稿定稿前解决；简化条件要记录，不能当成一般结论。

## 正确性核对层次

2026-10-27 通信算法样片补充：单树、Ring、双二叉树的正式期刊论文、固定NCCL代码、逐项主张与教学边界见 [三种 All-Reduce 修订依据](../video-studio/content/E02/communication/evidence-revisions.md)。论文分别为 Thakur et al.（IJHPCA 2005）、Patarasuk & Yuan（JPDC 2009）、Sanders et al.（Parallel Computing 2009）；固定NCCL commit为 `3e46c089f4ae4732722a419eb6096aead7e47a30`。单树/环形已读取相关作者版章节；双树论文仅核对公开摘要与出版记录，工程解释补充核对官方说明和固定代码。三部视频均有来源栏与片尾出处页，不把文献中的树拓扑或性能模型直接当作实际八卡配置。

1. 论文：算法语义、数学关系、适用条件。
2. 固定源码：执行次序、分组、后端和配置限制。
3. 静态关系：形状、分组、公式与小数组手算表；不执行模型训练。
4. 动画事件：前后向依赖、通信参与者、数据所有权、step 完成条件。
5. 成片：画面和旁白是否正确表达已经验证的内容。

静态核对和动画示意不能冒充真实 32 卡运行；论文性能不能移植成本教学配置性能。片尾与随附资料提供论文和代码永久链接。
