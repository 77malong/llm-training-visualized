# Ring v3 / Tree v2：逻辑通信关系开场

两段均从两排八张卡开始，同一 GPU 的编号和输入值随卡片移动，再显示逻辑通信连线。沿用 Yunxi +18% 语速。Ring 下排采用 7、6、5、4 的排列以减少变形时的交叉，输入仍为 GPU i 上的 i+1。

Ring 旁白：“它把参与通信的显卡，按通信顺序组织成一个逻辑环。”

Tree 旁白：“它把参与通信的显卡，按汇总和分发关系组织成一棵逻辑树。”

这里的逻辑关系指算法中参与者的前驱、后继或父子关系。画面移动只用来展现这些关系；实际数据路径受物理互连拓扑影响。两排初始布局本身也仅是展示布局。示例树不代表 NCCL 固定采用该树，单块环示例的教学边界沿用 ring-v2.md。

工程依据沿用 research/ring-reference 中固定 commit 3e46c089f4ae4732722a419eb6096aead7e47a30 的 NCCL all_reduce.h：runRing 使用 ring 的 prev/next；树路径使用 tree 的 up/down。完整来源和算法边界参见 ring-v1.md、tree-v1.md。

新版本入口 E02-Ring-v3、E02-Tree-v2；原版本和已确认的 All-Reduce v4 快照保留。只重新生成开场配音，后续分段配音复用；按新开场时长重新计算全部事件与字幕时间。

复现：运行 scripts/prepare-ring-v3.mjs / prepare-tree-v2.mjs，随后 check-ring-v3.mjs / check-tree-v2.mjs，再运行 render-ring-v3.mjs / render-tree-v2.mjs。共享开场实现为 src/episodes/TopologyIntro.tsx。未运行训练。
