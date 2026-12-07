param([string]$Lesson,[string]$Output)
Add-Type -AssemblyName System.Speech
$spec = Get-Content -Raw -Encoding UTF8 $Lesson | ConvertFrom-Json
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice('Microsoft Kangkang')
$synth.Rate = 2
foreach ($scene in $spec.scenes) {
  $clauses = [regex]::Matches($scene.narration, '[^，。！？；：]+[，。！？；：]?')
  $manifest = @()
  $index = 0
  foreach ($clause in $clauses) {
    $wav = Join-Path $Output ($scene.id + '-' + $index + '.wav')
    $synth.SetOutputToWaveFile($wav)
    $synth.Speak($clause.Value)
    $synth.SetOutputToNull()
    $manifest += @{ text=$clause.Value; file=$wav }
    $index++
  }
  $manifest | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 (Join-Path $Output ($scene.id + '-clauses.json'))
}
$synth.Dispose()
