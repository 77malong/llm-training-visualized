# 课程制作工程

本工程专用于 [11 集四机八卡并行训练课程](../docs/COURSE_PLAN.md)。现已实现 E03 的 P00 样片 Composition：四机八卡、完整 DP step、中文配音与字幕。完整课程仍在制作中。

## 当前可用命令

在 video-studio 目录运行：

```powershell
npm run check       # TypeScript 检查
npm run lint        # ESLint 和 TypeScript
npm run build       # 打包工程；不等于渲染课程视频
npm run dev         # 启动/复用 Studio，选择 E03-P00
npm run make:e03    # 静态检查 → TTS/字幕 → 类型检查 → 抽帧 → MP4/技术检查
npm run prepare:e03 # 仅更新配音、字幕和语音时间线
npm run frames:e03  # 仅导出八个关键帧
npm run render:e03  # 使用已准备的语音时间线渲染
npm run normalize -- 'D:\path\to\episode.mp4'
```

normalize 要求明确输入视频路径；将交付颜色格式统一为 BT.709/YUV420P，必要时将原视频保存到 .cache/normalization/ 下。它不生成课程动画。

Studio 以终端实际输出的地址为准，冲突时选择空闲端口。不按进程名或端口终止任何用户服务。

## 预览和导出 H100 CUDA v6

执行 `npm ci` 和 `npm run dev` 后，在 Studio 选择 `E02-H100-Connectivity-Cuda-v6`。仓库中的时间轴可以直接预览动画和中文字幕。

需要配音时，在 Windows 上准备 PowerShell 7（`pwsh.exe`）和 `System.Speech` 可识别的本地 `Microsoft Yunxi` 音色。在 `video-studio` 下依次运行：

```powershell
node scripts/prepare-h100-connectivity.mjs --with-cuda
node scripts/prepare-h100-cuda-v5.mjs --voice-optimized
npx remotion render E02-H100-Connectivity-Cuda-v6 out/E02/h100-connectivity-cuda-v6/H100.mp4
```

第一条命令生成 v6 复用的开头和四机通信音轨，第二条生成 CUDA 讲解段的配音和 SRT。WAV 位于 `public/generated/`，SRT 与示例 MP4 位于 `out/E02/h100-connectivity-cuda-v6/`。重新合成时，字幕和动画按本机语音事件重新配时，时间轴文件可能变化。

## 保留的通用工具

- scripts/tts.py：依据输入 JSON 的 voice、rate、scenes[{id,narration}] 生成带缓存的中文语音与词时间戳。
- scripts/lib.mjs：工作目录、本机 Python/浏览器查找、FFmpeg/FFprobe 及子进程封装；没有默认课程或隐式读取讲稿。
- scripts/studio.mjs：Studio 启动器。
- scripts/normalize.mjs：已有成片的色彩与像素格式规范化。
- src/basic-captions.tsx：通用字幕组件，后续可按课程安全区调整。
- Remotion、React、TypeScript、edge-tts 依赖与本机环境。

TTS 使用在线服务，首次生成需要联网，成功结果可以缓存。服务不可用或无时间戳时应明确失败，不能输出无配音的假成功结果。

## 尚待实现

当前管线支持 E03/P00：从 content/E03/narration.md 生成分镜语音，使用服务词时间戳对齐义群字幕，按实际音频时长生成 timeline.json，导出 out/E03/P00.mp4、P00.srt 和检查帧。语音按句段缓存，改一段只重生成对应音频。

可泛化的逐集入口、逐层 shape 检查、生产事件 schema、全部课程组件，以及完整播放/实听审查，继续由 [TASKS.md 的 I01–I06](../docs/TASKS.md) 跟踪。渲染脚本独立选择空闲端口，不停止 Studio。

旧样片的固定时长制作命令已移除。请使用带 :e03 后缀的新入口；旧的 make、prepare、frames 入口不恢复。

## 环境与安装

本机已有依赖。重新部署需要 Node.js（版本见 package.json）、Python 3.10+、Chrome 或 Edge；运行 bootstrap.ps1 安装。

```powershell
.\bootstrap.ps1
# 或指定 Python：
.\bootstrap.ps1 -PythonPath 'C:\Python312\python.exe'
```

可通过 REMOTION_PYTHON 与 REMOTION_BROWSER 指定解释器和浏览器。FFmpeg/FFprobe 来自 Remotion 随附的 Windows 包。当前是 Windows 制作环境；导出的 MP4 可跨平台播放。

## 开始制作前

1. 阅读 ../AGENTS.md 和课程、证据、制作规范。
2. 按 TASKS.md 从 R01/R02 开始，尽早核验 E11 的组合约束。
3. 固定源码版本、模型、数据和证据，再生成可验证事件。
4. 满足单集 G1–G5 后，才将成片登记为已完成。
