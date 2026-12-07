param(
    [Parameter(Mandatory=$true)][string]$Lesson,
    [Parameter(Mandatory=$true)][string]$Output,
    [string]$Only = '',
    [int]$Rate = 1
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$refs = @([System.Speech.Synthesis.SpeechSynthesizer].Assembly.Location, (Join-Path $PSHOME 'ref/System.Runtime.dll'), (Join-Path $PSHOME 'ref/System.Collections.dll'))
Add-Type -ReferencedAssemblies $refs -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Speech.Synthesis;
using System.Speech.AudioFormat;
public class LocalProgress {
    public int start;
    public int length;
    public double ms;
    public string text;
}
public static class LocalSpeech {
    public static List<LocalProgress> Make(string text, string path, int rate) {
        var items = new List<LocalProgress>();
        using (var synth = new SpeechSynthesizer()) {
            synth.SelectVoice("Microsoft Kangkang");
            synth.Rate = rate;
            synth.SetOutputToWaveFile(path, new SpeechAudioFormatInfo(16000, AudioBitsPerSample.Sixteen, AudioChannel.Mono));
            synth.SpeakProgress += (sender, e) => items.Add(new LocalProgress {
                start=e.CharacterPosition, length=e.CharacterCount,
                ms=e.AudioPosition.TotalMilliseconds, text=e.Text
            });
            synth.Speak(text);
        }
        return items;
    }
}
'@
$lessonData = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $Lesson), [Text.Encoding]::UTF8) | ConvertFrom-Json
[IO.Directory]::CreateDirectory($Output) | Out-Null
foreach ($scene in $lessonData.scenes) {
    if ($Only -and $scene.id -ne $Only) { continue }
    $wave = Join-Path $Output ($scene.id + '.wav')
    $events = [LocalSpeech]::Make($scene.narration, $wave, $Rate)
    if ($events.Count -lt 2) { throw ('Missing speech progress events: ' + $scene.id) }
    $json = ConvertTo-Json -InputObject @($events) -Depth 4
    [IO.File]::WriteAllText((Join-Path $Output ($scene.id + '.progress.json')), $json, (New-Object Text.UTF8Encoding($false)))
    Write-Output ('Local TTS: ' + $scene.id + ' / progress events: ' + $events.Count)
}
