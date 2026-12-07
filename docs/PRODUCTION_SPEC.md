# 制作与验证规范

版本：2026-10-26。本文是后续实现契约，未实现的 schema、验证器和组件均列入 TASKS.md。

讲解叙事、视觉连续性、动画与声音的一般要求见 [视频制作规范](VIDEO_STYLE_GUIDE.md)；通信样片另遵循 [通信视频要求](COMMUNICATION_VIDEO_REQUIREMENTS.md)。

## 项目边界

只制作动画讲解，不运行模型训练，不部署真实集群，也不以 CPU 模型训练作为制作前提。四机八卡是画面中的教学拓扑。论文和固定源码用于查证原理；小数组算术、shape/rank 和事件依赖检查只服务于动画，不是训练实测。允许执行 Remotion、TTS、字幕、FFmpeg 和媒体质量检查。

## 显卡统一外观（2026-10-27）

统一组件：`video-studio/src/components/GpuCard.tsx`。`GpuCard` 提供外框、标题栏和状态；`ScalarGpuCard` 在同一外框内绘制一个数据格与计算说明。数组镜头使用同一外框加多个数据格。

- 深蓝 `#203347` 标题栏、白色卡身、浅色 `#f5f7fb` 数据格；编号白色且固定在左上，状态固定在右上。
- GPU 身份始终跟随卡片移动。转为环或树时维持完整标题栏，不变成另一种卡片。
- 允许随镜头调整尺寸、排列和数据格数量。青色用于归约/部分和，橙色用于结果分发；状态通过边框与数值颜色强调，标题栏颜色保持一致。
- 卡内加法不得被标题栏遮挡；数值更新、完整数组和回填位置必须保持可读。
- 当前通信视频 AllReduceV4、RingSampleV3、TreeSampleV2 和 TopologyIntro 共用组件。历史草稿及已确认快照作为版本记录保留，后续制作不得复制旧卡片实现。
- 统一版视频输出到 `out/E02/allreduce-v4-unified/`、`ring-v3-unified/`、`tree-v2-unified/`。旁白、字幕与算法事件沿用对应版本。

## 目录和交付物

```text
docs/                              课程、来源、任务与制作约定
research/implementation-lock.json   后续固定源码与依赖版本
research/model-spec.json            后续确定教学模型、优化器、数据与精度
research/validation/                后续静态分组、形状、示意算术与事件检查报告
video-studio/content/E##/
  brief.md                         教学目标、先修知识、误区和本集范围
  evidence.csv                     主张到论文/源码/验证/镜头映射
  config.json                      rank、并行度、数据/模型/后端设置
  narration.md                     旁白、读音、停顿和术语解释
  storyboard.json                  镜头与事件、画面重点、字幕安全区
  events.json                      完整 step 的可验证事件
video-studio/src/episodes/E##/      对应 Remotion 实现
video-studio/src/components/        后续共享拓扑、张量、时间轴等组件
video-studio/public/generated/E##/ 后续音频与动画素材
video-studio/out/E##/              MP4、SRT、封面、报告、检查帧
```

没有执行的任务不创建伪造的成功报告。按阶段产生文件，目录为空不代表缺失已承诺的成片。

## 拓扑与模型

- cluster=4 servers × 8 GPUs；画面标明 local GPU、global rank 和组成员，映射由配置提供。
- 不能用物理 GPU 数直接代替 DP 数；普通层/专家层分别记录完整分组。
- 固定模型参数：层数、hidden、head、FFN、词表、序列长度、dtype、mask、norm、embedding/head 权重共享、dropout、优化器及超参数。
- 小矩阵示例使用便于手算的固定数值；精度、dropout 等只作为讲解假设，不创建模型训练基线。
- 各教学配置保持同初值、同有效 global batch、同 loss 归一化。对比改变序列长度/模型结构时明确说明，不能直接作性能比较。
- 将显存拆成参数、梯度、优化器状态、激活及通信/临时缓冲；不能只统计参数声称训练内存需求。
- 每个完整 step 显示参数版本，不能在单个 microbatch 反向结束后提前更新。

## 训练事件数据契约（待 I02 实现）

每个事件至少包含：

| 字段 | 含义 |
|---|---|
| eventId / stepId | 唯一事件与 optimizer step |
| kind | load、forward、loss、backward、collective、send、recv、accumulate、optimizer、clear 等 |
| ranks / groupId | 实际参与的 global rank 与通信组 |
| microbatchId / layerId | 所属数据片和模型层；不适用时显式为空 |
| inputs / outputs | 张量 ID、shape、dtype、分片维度、所有者、参数版本 |
| dependsOn | 必须完成的前驱事件，构成无环依赖图 |
| operation / reduction / scale | collective 类型、归约操作和缩放，避免把求和默认为平均 |
| phase | forward/backward/update；区分 dX、dW、激活和参数 |
| evidenceIds | 对应论文/源码主张 |
| displayStart / displayDuration | 仅用于可视化排布，不能默认为真实运行毫秒 |

静态验证必须检查：事件 ID 唯一、依赖存在且无环、通信收发匹配、集合通信参与者一致、张量维度匹配、数据不越组、梯度贡献完整、optimizer 依赖满足。允许真实的计算通信重叠，不人为添加无依据的全局同步。

## 静态关系与动画配置验收

- 依据公式和固定源码核对 loss、激活、dX、dW、累积与更新的依赖、形状、所有者；需要数字时提供小数组手算表。
- 不要求执行完整模型、自动微分或优化器，不产生训练误差报告；示意算术不能被描述为训练等价性实测。
- DP：局部样本计数/有效 token 权重、归约缩放与基线一致。
- TP：分片前后 shape、拼接/求和、前后向结果一致。
- PP：每个 microbatch 的 F/B 完整且依赖合法；同 step 参数版本一致；无提前更新。
- SP：完整 hidden 需求和序列布局正确，通信对偶与基线一致。
- CP：因果 mask、分块位置、注意力归一化和梯度汇总正确。
- EP：每个 token 的路由、权重、排序恢复、专家负载和丢弃策略正确；输入/专家/router 梯度分别核对，离散 top-k 索引不画成普通连续可微路径。
- 混合：普通层和专家层分组全覆盖、无无意重复/遗漏，布局转换前后数据语义不变。
- 报告仅记录论文/源码审阅、静态配置、示意算术、动画事件和媒体检查；不将训练执行作为交付门槛。

## 画面与声音

- 默认 1920×1080、30fps；可依画面需要调整，文字与公式保持正视，颜色同时配文字/形状标识。
- 四机位置图在交代整体、跨机关系或回到全景时提供方向；局部放大应能辨认对应服务器与 rank，不要求定位图每帧常驻。
- 先单 microbatch 慢放，再全 step 时间轴；每次镜头变化只新增必要信息。
- GPU 状态区分 compute / communication / wait；通信标明张量与方向，不用无意义光点代替语义。
- 每集开头直接交代场景或问题，训练正片结尾展示完整 step 完成状态；理解检查题按内容需要设置。通信基础短片遵循通信专题的独立范围。
- 中文旁白先定义缩写，再使用缩写；读音表涵盖 DP/TP/PP/SP/CP/EP、rank、microbatch、collective 等。
- 语音生成先分句，按实际时间戳对齐义群字幕与动作；留出理解和停顿时间，超时优先改稿或延长镜头。
- 背景音乐默认不使用；如加入，不能遮蔽配音或改变知识动作的时机。
- 关键帧检查标题、坐标、公式、字幕是否碰撞，完整播放检查运镜和字幕时机。
- 音频技术检查与人工实听分别记录；未实听不能声称发音和感知同步通过。

## 每集完成定义（DoD）

1. 主要技术主张有正式论文和固定源码证据；争议已解决或被清楚限定。
2. 配置、数据与模型规格固定；适用的事件/静态关系检查通过并保存真实报告。
3. 讲稿、分镜、事件、代码和成片一致；覆盖应教内容及完整 step。
4. 画面抽帧与完整播放检查通过；配音实听、字幕及术语核对完成。
5. 导出 MP4（H.264/AAC）、SRT、封面、讲稿、参考链接和验证报告。
6. 更新 TASKS.md 中该集状态；未完成的检查不以备注替代通过。

## 工具与自动化边界

Remotion+SVG 制作可验证动画，Python 标准库或 TypeScript 检查静态分组、形状和示意算术，TTS 提供中文语音和词时间戳，FFmpeg 合成/音量/编码检查。Manim 仅在有明确数学动画需求时再评估，不预先增加依赖。

当前保留的基础工具不等于新管线已完成；I05 将实现逐集参数化入口、缓存、失败退出和验证。端口冲突选择空闲端口，不停止其他程序。
