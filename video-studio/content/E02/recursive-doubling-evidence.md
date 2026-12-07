# 递归加倍 All-Reduce：依据与分镜

2026-10-28。八个逻辑参与者映射为八张 GPU，每卡两个数，SUM。属于四机八卡课程中的局部通信示意；不运行训练或 MPI，不将逻辑轮次等同于实测性能。

## 核实依据

- Thakur, Rabenseifner, Gropp. Optimization of Collective Communication Operations in MPICH. IJHPCA 19(1), 49–66 (2005). DOI: 10.1177/1094342005051521。作者全文 https://web.cels.anl.gov/~thakur/papers/ijhpca-coll.pdf ，本次核对 §4.5（PDF 第9页）关于 allreduce recursive doubling 的本地归约和成本公式，并结合 §4.1 的配对解释。没有把 allgather 的增长消息大小套到 allreduce。
- MPICH v4.3.0，commit `5335f4b8fc88962ed38a6d933832b7e8e96e5306`，`src/mpi/coll/allreduce/allreduce_intra_recursive_doubling.c`，函数 `MPIR_Allreduce_intra_recursive_doubling`。固定源码已下载至 research/recursive-doubling。代码先 `MPIC_Sendrecv` 发送 recvbuf、接收到 tmp_buf，再 `MPIR_Reduce_local`，`newrank ^ mask`，mask 左移。八参与者时 rem=0，newrank=rank。
- 固定代码：https://github.com/pmodels/mpich/blob/5335f4b8fc88962ed38a6d933832b7e8e96e5306/src/mpi/coll/allreduce/allreduce_intra_recursive_doubling.c
- 采用 MPI 代码解释逻辑算法，GPU 图标不表示运行了该 MPI 实现或 NCCL 采用了这段代码。此片只覆盖 2 的幂次参与者、可交换的 SUM；非二次幂额外步骤不展开。

## 事件与统计口径

初值 GPU i = [i+1, 10(i+1)]。

| 轮 | 配对（双向） | 本轮之后，每卡汇总的原始卡数 |
|---|---|---|
| 1，mask=1 | 0↔1、2↔3、4↔5、6↔7 | 2 |
| 2，mask=2 | 0↔2、1↔3、4↔6、5↔7 | 4 |
| 3，mask=4 | 0↔4、1↔5、2↔6、3↔7 | 8 |

各轮从不可变的轮前快照发送，两个贡献集合必须不相交，接收双方都进行本地加法。数组长度始终是2；翻倍的是覆盖的来源数，不是消息长度。GPU0轨迹 [1,10]→[3,30]→[10,100]→[36,360]。所有8卡终值[36,360]。

全体统计：每轮8次有向发送、16个传输元素、16次标量加法；3轮共24次发送、48个元素、48次加法。收包不重复记发送；一对互发算2次发送。每卡3次发送、发送6个元素、6次加法。重复计算是获得各卡结果的算法代价，不套用树的14次加法。消息头/协议/内存复制不计；轮次不代表物理网络时间；同步轮画法不声称代码使用全局 barrier。

## 分镜

| 场景 | 画面与动作 | 教学要点 |
|---|---|---|
| intro | 0–3上排、4–7下排，八卡两个格子 | 直接说明本片讲递归加倍 |
| why | 保持卡片，显示贡献覆盖1→2→4→8 | 每轮交换已有部分和，覆盖翻倍，数组长度不变 |
| r1 | 卡片重排为上下四对：0/1、2/3、4/5、6/7；包沿两个方向移动 | 每一对的双方都发送轮前数组；接收数在各卡内部按格相加 |
| r2 | 同一批卡重排为0/2、1/3、4/6、5/7；完整部分和互发 | 已有两卡贡献与另外两卡贡献合并，无重复来源 |
| r3 | 重排为0/4、1/5、2/6、3/7 | 10+26与100+260，在对应格写回36和360；所有卡都如此 |
| result | 八卡完整数组，显示来源0–7已齐 | 无额外广播；每一轮覆盖翻倍才是名字含义 |
| cost | 保留八卡结果，显示三轮/24发送/48元素/48加法 | 少轮次、每轮发完整数组；不是所有消息规模都最优 |
| refs | 正式论文信息与固定代码文件、函数、commit | 可追溯，不声称实测 |

口播从生成脚本同步到 recursive-doubling-v1-narration.md。Yunxi +18%；词边界字幕。首末轮重点讲，第二轮保留配对、关键两个位置的计算。所有轮均保留清楚的运动与结果停留。静态/媒体校验与实听分开记录。
