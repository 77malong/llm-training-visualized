# 动画预览与制作

## 预览

从仓库根目录进入 `video-studio`，运行：

```powershell
npm ci
npm run check
npm run dev
```

用终端打印的 URL 打开 Remotion Studio，左侧可以按显卡硬件、通信操作和归约算法查找样片。首次克隆即可看动画与中文字幕。Studio 使用可用端口，渲染与 Studio 可以独立运行。

`npm run build` 打包 Studio，`npm run lint` 检查源码。当前 Composition 清单见 [仓库首页](../README.md#本地预览)。

## 导出 H100 CUDA

换电脑后，先按 [Windows 本地云希安装与试音](../docs/WINDOWS_YUNXI_SETUP.md) 配置 x64 PowerShell 7 和 `System.Speech` 可识别的 `Microsoft Yunxi` 音色。试音通过后，在 `video-studio` 下运行：

```powershell
node scripts/h100/prepare-connectivity.mjs
node scripts/h100/prepare-cuda.mjs
npx remotion render E02-H100-Connectivity-Cuda-v6 out/E02/h100-connectivity-cuda-v6/H100.mp4
```

先生成开头和四机通信音轨，再生成 CUDA 讲解段的配音和 SRT。WAV 存在 `public/generated/`，成片和 SRT 存在 `out/E02/h100-connectivity-cuda-v6/`。重新合成以本机语音事件校准字幕和动画，可能更新时间轴。

## 通信样片

通信样片的 [讲稿和证据](content/E02/communication/) 与 [制作脚本](scripts/communication/) 集中在各自主题目录。配音和导出可参照 [All-Reduce 逐格汇总](content/E02/communication/allreduce-v4.md)、[单树、Ring 和双树](content/E02/communication/two-value-revision.md) 以及 [递归加倍](content/E02/communication/recursive-doubling-v1-production.md)。Send / Recv 使用 `prepare-send-recv.mjs` 和 `render-send-recv.mjs`。

使用内置时间轴核对八卡样例，可以在 `video-studio` 下运行：

```powershell
node scripts/communication/check-two-values.mjs
node scripts/communication/check-recursive-doubling.mjs
```

## 文件位置

| 位置 | 用途 |
| --- | --- |
| `content/E02/h100/` | H100 讲稿、时间轴和分镜 |
| `content/E02/communication/` | 通信讲稿、时间轴和算法证据 |
| `content/E03/` | DP 完整讲稿和制作所需的配置、事件 |
| `src/episodes/` | 按主题划分的 Remotion 动画源码 |
| `src/components/` | 通用显卡、引用页和配音组件 |
| `public/generated/`、`out/` | 本机配音、成片及检查产物 |

如果通信配音脚本需要在线 TTS，可运行 `./bootstrap.ps1` 初始化 Python 环境。可以用 `REMOTION_PYTHON` 和 `REMOTION_BROWSER` 指定本机 Python 与浏览器。当前媒体制作脚本使用 Remotion 的 Windows FFmpeg/FFprobe。课程制作与验收要求见 [制作规范](../docs/PRODUCTION_SPEC.md) 和 [任务看板](../docs/TASKS.md)。
