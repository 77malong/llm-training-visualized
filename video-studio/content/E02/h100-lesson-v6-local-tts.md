# H100 v6 本地中文配音

2026-10-29 更新：用户不满意本地音色，要求删除新建环境及下载的权重。`.tts-venv` 和 `video-studio/models/kokoro-82m` 已移入 Windows 回收站，不能继续通过这些路径生成本地配音。已导出的视频、试听和项目图片保留；下文为制作记录。

沿用 H100 v5 的画面和讲稿，整片改为本地 [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) v1.0、用户选择的中文男声 `zm_yunjian`，速度参数 1.3。权重经 ModelScope 的 `hexgrad/Kokoro-82M` 下载；SHA256 为 `496dba118d1a58f5f3db2efc88dbdc216e0483fc89fe6e47ee1f2c53f18ad1e4`，与作者模型卡一致。模型许可为 Apache-2.0，详细内容见模型卡。

依赖放在项目独立环境 `.tts-venv`；模型和两种试听音色在 `video-studio/models/kokoro-82m/`。本机实际检测到 RTX 4060 8 GB；本次使用现有 CPU 版 PyTorch 2.9.0 推理，未使用 GPU 加速，也未执行模型训练。中文用 Misaki 发音，专业英文术语用本地 eSpeak 转音素；模型输入、合成和音频均在本地。音色与原 Microsoft 云希不同。

为字幕与画面建立实际时间，每个字幕短句独立合成；检测并缩短模型生成的片段首尾长静音，同时保留语音前后边距和句间停顿，按处理后的音频样本长度记录短句起止；不是强制对齐或真实逐词时间戳。字幕和事件按短句时间编排，尚需实听以核查截断风险、缩写、语速、句间停顿与同步。整个版本约 238.53 秒；v5 的部分静音预览约 231.87 秒，未经用户验收。

生成步骤：`python scripts/make-h100-v6-source.py` 后运行 `node scripts/prepare-h100-lesson-v6.mjs`；前者需要项目原有 Python，后者使用 `.tts-venv`。合成脚本在 `scripts/kokoro-local-narration.py`；构图与语音时间线保存在独立 v6 文件中，不覆盖 v5。`npm run check`、14 段音频非零、12 个动画事件范围、字幕顺序和 8 张关键帧生成通过。导出 `video-studio/out/E02/h100-lesson-v6/H100-lesson-v6.mp4`（238.549 秒），音视频完整解码通过；见同目录 `media-check.json`。模型、术语发音和全片未完整实听，用户尚未验收。
