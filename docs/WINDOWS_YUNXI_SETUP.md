# 在 Windows 上配置本地云希配音

这份教程用于在新电脑上重新生成 H100 CUDA 样片的配音。以下步骤适用于 x64 配置，已在 Windows 10 x64（内部版本 19045）上运行。Windows 11 x64 可按同一流程安装，再用试音验证。第三方适配器 NaturalVoiceSAPIAdapter v0.2.11 把本地云希 1.0.4.0 提供给本项目使用的 SAPI 5 和 `System.Speech`。本地合成无需 Azure 密钥或代理。

如果只是迁移同一版视频的配音，直接复制旧电脑 `video-studio/public/generated/` 下的 `E02-H100-ConnectivityCuda/` 和 `E02-H100-ConnectivityCudaV6/` 到新电脑的同一位置即可，两个目录共有 5 个 WAV。

## 1. 下载所需文件

| 下载 | 选哪个文件 |
| --- | --- |
| [PowerShell 7 官方安装说明](https://learn.microsoft.com/zh-cn/powershell/scripting/install/install-powershell-on-windows) | 稳定版 x64 MSI，例如安装页中的 `PowerShell-7.x.x-win-x64.msi`。已有 x64 PowerShell 7 可跳过。 |
| [NaturalVoiceSAPIAdapter v0.2.11 下载](https://github.com/gexgd0419/NaturalVoiceSAPIAdapter/releases/download/v0.2.11/NaturalVoiceSAPIAdapter_v0.2.11_x86_x64.zip) | `NaturalVoiceSAPIAdapter_v0.2.11_x86_x64.zip`，来自[适配器发布页](https://github.com/gexgd0419/NaturalVoiceSAPIAdapter/releases/tag/v0.2.11)。 |
| [云希 1.0.4.0 x64 MSIX 下载](https://dl.nvdacn.com/NVDA-Addons/TTS/NaturalVoices/MicrosoftWindows.Voice.zh-CN.Yunxi.1_1.0.4.0_x64__cw5n1h2txyewy.Msix) | `MicrosoftWindows.Voice.zh-CN.Yunxi.1_1.0.4.0_x64__cw5n1h2txyewy.Msix`。这是适配器维护者在 [兼容语音包列表](https://github.com/gexgd0419/NaturalVoiceSAPIAdapter/wiki/Narrator-natural-voice-download-links#the-last-working-version) 中指向的 NVDA 中文站镜像，文件由 Microsoft Windows 签名。 |

在两个下载文件所在的目录运行以下命令。语音包的签名应显示 `Valid`，签名者应包含 `CN=Microsoft Windows`。

```powershell
$adapterZip = 'NaturalVoiceSAPIAdapter_v0.2.11_x86_x64.zip'
$yunxiMsix = 'MicrosoftWindows.Voice.zh-CN.Yunxi.1_1.0.4.0_x64__cw5n1h2txyewy.Msix'
Get-FileHash -LiteralPath $adapterZip, $yunxiMsix -Algorithm SHA256
Get-AuthenticodeSignature -LiteralPath $yunxiMsix |
    Select-Object Status, @{Name = 'Publisher'; Expression = { $_.SignerCertificate.Subject }}
```

| 文件 | SHA-256 |
| --- | --- |
| 适配器 ZIP | `01A0D38E4B42750AF3CBD82A120215C83BEA9A5B1AE133805E0F82819C911994` |
| 云希 MSIX | `91720CD3BF0435879E9BD5ACE6DC10F816F47CE5A628F5EE9663EC0DEEEEBAF4` |

## 2. 解压并注册音色

1. 安装 x64 PowerShell 7。新开终端，运行 `pwsh`。`$PSVersionTable.PSVersion` 应显示 7.x，`[Runtime.InteropServices.RuntimeInformation]::ProcessArchitecture` 应显示 `X64`。
2. 选一个可写、路径只含 ASCII 字符的长期目录，例如 `C:\VoiceTools`。将适配器 ZIP 整包解压到 `C:\VoiceTools\adapter`。把云希 MSIX 当作压缩包解开，内容放到 `C:\VoiceTools\voices\yunxi`。解压后 `Tokens.xml` 应直接在 `yunxi` 下。可以用支持 MSIX 的解压工具，或把 MSIX 的副本改成 `.zip` 后再解压。

   ```text
   C:\VoiceTools\
   ├── adapter\
   │   ├── Installer.exe
   │   └── x64\
   └── voices\
       └── yunxi\
           ├── Tokens.xml
           └── 其他语音文件
   ```

3. 用今后制作视频的 Windows 账号打开 `adapter\Installer.exe`。点击 **安装 64 位（Install 64-bit）**，确认管理员授权，等 64 位一栏显示已安装。
4. 勾选 **启用讲述人自然语音（Enable Narrator natural voices）**。将 **本地语音路径（Local voice path）** 设为 `C:\VoiceTools\voices`，也就是 `yunxi` 的上一级。`voices` 里只放解压好的音色子目录。
5. 取消勾选 **启用 Microsoft Edge 在线语音** 和 **启用 Azure 在线语音**。关闭安装器保存，再打开一个新的 PowerShell 7 窗口。注册后请保留适配器和语音目录的位置。需要迁移适配器目录时，先用安装器卸载，再在新位置安装。[v0.2.11 安装说明](https://github.com/gexgd0419/NaturalVoiceSAPIAdapter/blob/v0.2.11/README.md#installation) · [安装器界面字段](https://github.com/gexgd0419/NaturalVoiceSAPIAdapter/blob/v0.2.11/Installer/Installer.rc)

## 3. 生成一段试音

先在 PowerShell 7 检查项目能否枚举到云希。

```powershell
Add-Type -AssemblyName System.Speech
$speaker = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try {
    $speaker.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Name -eq 'Microsoft Yunxi' } |
        Select-Object Enabled, @{Name = 'Voice'; Expression = { $_.VoiceInfo.Name }},
            @{Name = 'Id'; Expression = { $_.VoiceInfo.Id }}
} finally {
    $speaker.Dispose()
}
```

按上面的目录解压时，输出应显示 `Microsoft Yunxi`、`Enabled` 为 `True`，以及音色 ID `Local-yunxi`。接着进入仓库的 `video-studio` 目录，运行下面的试音。它调用项目实际使用的脚本，结果写入一个新的临时目录。

```powershell
$sampleDir = Join-Path $env:TEMP ('yunxi-check-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $sampleDir | Out-Null
$lesson = Join-Path $sampleDir 'lesson.json'
@{ scenes = @(@{ id = 'sample'; narration = '你好，我是云希。现在测试这台电脑的本地配音和字幕。' }) } |
    ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $lesson -Encoding utf8

& (Join-Path $PSHOME 'pwsh.exe') -NoProfile -File ./scripts/h100/synthesize-yunxi.ps1 `
    -Lesson $lesson -Output $sampleDir -Rate 1
if ($LASTEXITCODE -ne 0) { throw '云希试音失败，请查看上方报错。' }

$wav = Get-Item -LiteralPath (Join-Path $sampleDir 'sample.wav') -ErrorAction Stop
$progress = Get-Content -LiteralPath (Join-Path $sampleDir 'sample.progress.json') -Raw -ErrorAction Stop |
    ConvertFrom-Json
if ($wav.Length -le 44 -or $progress.Count -lt 2) { throw 'WAV 或语音进度数据不完整。' }
"试音文件：$($wav.FullName)"
"语音进度事件：$($progress.Count)"
```

打开输出的 `sample.wav`，听到完整中文旁白，就可以运行 [H100 配音与导出命令](../video-studio/WORKFLOW.md#导出-h100-cuda)。`sample.progress.json` 保存语音进度事件，制作脚本用它重新对齐中文字幕和动画。需要验证断网可用时，可以在下载和安装完成后断网，再运行同一段试音。

## 常见问题

| 现象 | 检查方法 |
| --- | --- |
| `pwsh` 找不到，或进程架构不是 `X64` | 确认装的是 x64 PowerShell 7，关闭旧终端后重新打开。 |
| 音色列表里没有 `Microsoft Yunxi` | 检查安装器的 64 位状态、当前 Windows 账号及本地语音路径。确认 `voices\yunxi\Tokens.xml` 存在，再关闭安装器并重开 PowerShell。 |
| 列表中有云希，但试音失败 | 核对 MSIX 的版本、哈希和签名，确认解压完整、路径只含 ASCII 字符。也可用适配器 `x64\TtsApplication.exe` 选择云希试读，继续定位是 SAPI 层还是项目脚本的问题。 |
| 试音成功，Studio 还是静音 | 试音文件在临时目录。运行 [制作命令](../video-studio/WORKFLOW.md#导出-h100-cuda) 生成项目需要的音轨，再重新打开 Studio。 |
