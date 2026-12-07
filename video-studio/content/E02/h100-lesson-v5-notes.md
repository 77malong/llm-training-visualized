# H100 v5：数据复用与流动预览

在 v4 基础上，参考 `research/ai-infra-book-main/manuscripts/04-加速器架构.md` 的 4.1.2、4.2 和 4.3.2，以及第 10 章 10.1.2 的训练状态描述，保留 H100 SXM5 80 GB 型号和用户认可的 H100OverviewV8。芯片配置和硬件主张仍以 [NVIDIA Hopper Tuning Guide](https://docs.nvidia.com/cuda/archive/12.3.0/hopper-tuning-guide/index.html)、[GPU Performance Background](https://docs.nvidia.com/deeplearning/performance/dl-performance-gpu-background/index.html) 与 v4 证据记录为准。

优化：增加具体矩阵块和逐位置加法画面；将输入、参数、共享内存复用、Tensor Core、寄存器和结果写回连接成示意流程；新增四台服务器各八卡的硬件连接概览。GPU 编号在各服务器内从 0 重新编号。单次数据流是示例，不是必经路径，不是训练数值实测或完整 optimizer step；训练数据是否保存和放置取决于方案。保留 v4 的寄存器、共享内存、L2、显存控制器及板级说明。

## 交付状态

- **仅部分静音预览，不是完整成片**：intro、flow、cluster 的新旁白未生成；其他片段复用 v4 的 Yunxi +18% 配音。
- 预览文件：`video-studio/out/E02/h100-lesson-v5/H100-v5-partial-silent-preview.mp4`，约 231.9 秒；音视频完整解码通过。
- Microsoft `speech.platform.bing.com` 在本轮多次连接时 TLS 握手被重置，未取得新增语音。静音片段的字幕时间按字数估算，不是词边界对齐。
- 2026-10-29 重试：直连语音服务超时；使用系统已配置的本机代理重试语音服务时 TLS 握手仍被重置。分别访问微软主站的直连和代理请求也未完成 TLS 连接；这不能确定故障具体位于哪一环。未改动系统网络设置。`tts-h100-v3.py` 支持通过可选的 `H100_TTS_PROXY` 环境变量指定 HTTP 代理，默认不变。
- `h100-lesson-v5-timeline.json` 的 `preview` 标记为 true；预览中的静音镜头有醒目标识。`H100-lesson-v5-estimated-preview.srt` 不能作为最终字幕。
- `npm run check`、12 个动画事件范围、字幕时序检查和 8 张关键帧生成通过；已查看 flowcompute 和 cluster 关键帧。没有完整实听或用户验收，没有运行训练。
- 补齐语音：连接恢复后在 `video-studio` 下运行 `node scripts/prepare-h100-lesson-v5.mjs`，确认 3 段均成功并重新检查字幕及动画对齐，再运行 `node scripts/check-h100-lesson-v5.mjs --render`。生成完整成片后须解码检查、抽帧、听音，更新本记录。预览不可作为完整成片。
