# All-Reduce 样片

只制作 E02 的 All-Reduce 标量求和示例，未制作其余通信操作。

- 画面：1920×1080、30 fps；八卡输入1–8，数学求和36，每卡接收36；保留源输入。
- 语音：edge-tts zh-CN-YunxiNeural，rate=-5%；五段语音，字幕依据服务返回的词级时间戳生成并逐字符核对。
- 时间：1778帧，约59.27秒；包含阅读停顿。
- 语义：逻辑计算关系演示，不代表中心节点、实际物理网络路径或Ring算法；本例为SUM，不取平均。
- 四机八卡定位图保留；当前示例组为服务器0内八卡。

## 可复现命令

在项目根目录执行：

```powershell
node video-studio/scripts/prepare-allreduce.mjs
node video-studio/scripts/render-allreduce.mjs
```

Studio composition：E02-AllReduce。
输出：`out/E02/AllReduce.mp4`、`out/E02/AllReduce.srt`。

## 校核范围

类型检查通过。已人工查看输入、求和、分发完成和终态的关键帧，确认数字与标签不遮挡。求和高亮按字幕时间锚点触发。媒体完整解码等检查见输出目录中的allreduce-media-check.json。

尚未完成整段声音实听；技术检查不能代替语气、发音及教学效果验收。未运行模型训练。
