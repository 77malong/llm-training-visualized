# H100 v9：删除指定旁白

根据用户要求，从 v8 的 HBM 口播和字幕删除「模型参数包括训练中需要更新的权重和偏置」。保持 HBM 数据列表的既有图示及说明；其余画面、讲稿与 v8 相同。只重新生成 HBM 的云希配音，其余 13 段音频与 v8 哈希一致；字幕和动画时间随新配音重新排列。

交付 Studio `/E02-H100-Lesson-v9`、`video-studio/out/E02/h100-lesson-v9/H100-lesson-v9.mp4` 及 SRT，时长约 233.54 秒。TypeScript、事件范围、字幕时序、13 张关键帧生成和完整音视频解码检查通过；没有完整实听或用户验收。Tensor Core 和 CUDA Core 动画未修改，下一步的方案见 `h100-tensor-cuda-animation-plan.md`。未运行训练。
