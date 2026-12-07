# H100 讲解：本地男声试听版

**更正：用户期望的是本地云希。本试听版是误用 Kangkang 生成的，不符合用户要求，不能作为云希版交付或替代原版。**

以 H100 v10 的讲稿和画面为基础，使用本机已安装的 Microsoft Kangkang 中文男声重新配音全部 14 段，供用户试听；不是云希，也不是此前下载的本地模型。语速为 Windows Speech `Rate = 2`，与在线云希 `+18%` 不属于同一个速度标尺；开头音频约 10.34 秒，v9 云希约 9.70 秒。未修改系统语音设置，也未下载安装语音权重或训练模型。

## 文件及预览

- Studio：`/E02-H100-Local`。
- 完整试听成片：`out/E02/h100-lesson-local/H100-lesson-local.mp4`。
- 字幕及讲稿：`out/E02/h100-lesson-local/H100-lesson-local.srt` 与 `narration.md`。
- 各段 WAV 与语音进度事件：`public/generated/E02-H100-Local/`。

## 字幕与画面同步

调用 Windows `System.Speech` 的 `SpeakProgress` 取得每个朗读片段对应的原文位置和音频开始时间。片段结束时间按下一个片段的开始时间估算，片段内部的字符时间按均匀间隔插值；字幕和画面事件据此重新安排。字幕切分与词尾不是逐字实测。选择 16 kHz 输出，使事件的音频时间与 WAV 采样率一致；检查每段事件有序、事件覆盖讲稿且落在音频时长内。未实际听审，因此音色、发音和字幕同步的主观效果待用户确认。

## 复现与检查

在 `video-studio`：

```powershell
pwsh.exe -NoProfile -File scripts/tts-h100-local.ps1 -Lesson public/generated/E02-H100-Lesson-v10/lesson.json -Output public/generated/E02-H100-Local -Rate 2
node scripts/prepare-h100-local.mjs
node scripts/render-h100-local.mjs --render
```

TypeScript、14 个音频文件、非静音峰值、字幕和 17 个动画事件范围检查通过，关键镜头已生成抽帧。独立成片须检查 `media-check.json` 中的完整解码结果。未完整播放和实听，不声称术语发音或最终效果通过。历史 v9 和 v10 预览未替换。
