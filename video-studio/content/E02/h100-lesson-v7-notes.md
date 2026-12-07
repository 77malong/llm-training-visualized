# H100 v7：恢复云希配音

2026-10-29，用户不满意 Kokoro 本地音色，要求删除新增环境与权重并重试原配音服务。`.tts-venv` 和 `video-studio/models/kokoro-82m` 已移入 Windows 回收站；其他图片与视频保留。

Microsoft `zh-CN-YunxiNeural`、`+18%` 恢复可用。v7 保留 v5 画面与讲稿，重新生成 intro、flow、cluster 三段，其余段复用 v4 云希配音，按服务词边界重新生成字幕及事件时间。项目图和访问路径为教学示意；历史 v5/v6 保留。

交付 `video-studio/out/E02/h100-lesson-v7/H100-lesson-v7.mp4`、对应 SRT、`media-check.json` 和 Studio `/E02-H100-Lesson-v7`，时长约 233.28 秒。TypeScript、12 个事件范围、字幕时序、8 个关键帧生成及完整音视频解码通过；没有完整实听，教学效果及用户验收待确认，没有运行训练。
