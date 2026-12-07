# H100 讲解：顺序与存储动画优化

## 本版变化

- 教学顺序调整为 HBM → GPU/SM → L2 → 显存控制器 → 放大 SM → Tensor Core → CUDA Core → 寄存器 → 共享内存，再回到数据流和互连。L2 和控制器第一次出现时先在整体图突出其位置。
- L2 示例固定同一份数据 A：SM 1 请求，假设 L2 未命中，经过显存控制器访问 HBM；数据返回时在 L2 留下一份副本并送给 SM 1；SM 2 后续请求时，假设该副本仍然存在，从 L2 读取。实际缓存行为可不同；画面省略 L1 等环节。
- 共享内存示例：同一线程块内，线程 1 从 HBM 读取数据 A，写入共享内存；示意完成线程同步，确保写入后，再展示线程 1 与线程 2 读取同一份数据，并保留共享内存中的数据。线程块同步是此示例的保障，具体同步方式由程序实现决定。
- 两段重新写稿，用本机云希重新合成，Windows Speech Rate 为 -1；其他 12 段复用前版本音频，哈希一致。不同引擎和不同文本的速度不可直接换算；动作由旁白事件驱动并分段停留。

## 时间和检查

字幕基于 24 kHz 本地语音的 SpeakProgress 开始时间生成，词尾、缺失事件和部分字符的时间以相邻事件插值；同时间事件合并。它不是强制对齐的逐字精确结果，声音、术语发音、字幕与动作的主观同步尚需完整实听。

- TypeScript、14 个音轨/字幕、23 个事件范围、两组数据移动事件先后顺序检查通过。
- 保存 9 张事件中点关键帧并检查部分画面；帧图不等于完整视频观看。
- 视频与音轨完整解码的结果见输出目录的 `media-check.json`。未运行训练；硬件数据流与拓扑是教学示意，不代表实测。
- 参考 NVIDIA [CUDA Programming Guide：共享内存和缓存](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html)，特别是同线程块共享与线程同步，以及 L2 在 SM 之间共享的描述。

## 复现

在 `video-studio` 目录：

```powershell
node scripts/prepare-h100-yunxi-v2-audio.mjs
node scripts/prepare-h100-yunxi-v2.mjs
npm run check
node scripts/render-h100-yunxi-v2.mjs --render
```

Studio：`/E02-H100-YunxiLocal-v2`；输出：`out/E02/h100-lesson-yunxi-v2/`。历史视频不覆盖。
