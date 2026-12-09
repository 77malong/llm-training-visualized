# 递归加倍样片 v1 制作记录

## 交付与复现

- Studio 入口 `E02-RecursiveDoubling-v1`。
- 输出目录：`out/E02/recursive-doubling-v1/`，MP4、SRT、章节时间、关键帧、静态检查与媒体检查。
- 时长：4184帧，30fps，约139.47秒；1920×1080。使用原有 GpuCard；旧样片保持不变。
- 声音：`zh-CN-YunxiNeural`，`+18%`；继续使用项目现有 TTS，不切换声音。字幕由服务词边界对齐原稿，没有用均匀字速猜时间。
- 数据：GPU0–7分别[1,10]至[8,80]。mask=1/2/4；每轮完整数组交换，覆盖来源翻倍。相加发生在双方卡内，最后各卡[36,360]。

在 video-studio 目录执行：

```powershell
node scripts/communication/prepare-recursive-doubling.mjs
node scripts/communication/check-recursive-doubling.mjs
npm run check
node scripts/communication/render-recursive-doubling.mjs --render
```

仅出关键帧时省略 `--render`。生成脚本自带缓存；渲染脚本自行选择空闲临时端口。Studio 通过 `npm run dev` 启动，使用打印出的实际地址，不停止其他进程。

## 验收范围

- 静态回放：从轮前快照重新推导双向交换，检查配对覆盖、来源不重复、每格结果及每轮依赖。
- 独立累计24次有向发送、48个发送元素、48次标量加法；收包不重复计发送。计数条在数据到达/格子完成时更新。
- 类型检查与字幕文本/时间顺序/场景范围校验。
- 检查首轮传输、第二轮接收、逐格更新、末轮完整结果和参考页；修正三位数算式挤占间距。Studio 实际打开并检查第一格完成时的状态。
- 完整 MP4 解码与音视频规格检查通过，结果另存 `media-check.json`；1080p/30fps、AAC音轨，约139.5秒。交付视频转换为 yuv420p / BT.709 / TV 范围，保留原始渲染缓存。
- 没有完整实听，不将文字/词边界核对等同于音频实听。没有运行训练、MPI 或性能测试，教学效果待用户评审。

## 教学边界

卡片位置只表逻辑伙伴；上下重排不表示物理接线。为便于逐格讲解，两位置分先后写回，不声称实际实现串行逐标量执行。分轮画法不声称实现有全局 barrier。未画非二次幂额外步骤；本片是可交换 SUM。MPI 源码提供算法依据，不声称该代码就是 NCCL GPU 实现。

依据和逐景设计见 `recursive-doubling-evidence.md`；最终口播见 `recursive-doubling-v1-narration.md`。第2轮可在以后精简重复解释，但不得删掉伙伴变化、数据来源互不重叠的解释。
