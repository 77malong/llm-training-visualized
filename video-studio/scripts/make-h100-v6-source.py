from pathlib import Path

root = Path(__file__).resolve().parents[1]
prep = (root / 'scripts/prepare-h100-lesson-v5.mjs').read_text(encoding='utf-8')
prep = prep.replace('E02-H100-Lesson-v5','E02-H100-Lesson-v6').replace('h100-lesson-v5','h100-lesson-v6').replace('H100-lesson-v5','H100-lesson-v6')
start = prep.index('for(const s of scenes.filter(')
end = prep.index('const norm=', start)
prep = prep[:start] + "fs.writeFileSync(path.join(dir,'lesson.json'),JSON.stringify({voice:'kokoro-zm_yunjian',rate:'1.3',scenes},null,2));\nconst localPython=path.resolve(root,'../.tts-venv/Scripts/python.exe');\nrun(localPython,[path.join(root,'scripts/kokoro-local-narration.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});\n" + prep[end:]
prep = prep.replace("preview:process.argv.includes('--silent-preview')", "preview:false,alignment:'local-clause-audio'")
prep = prep.replace("process.argv.includes('--silent-preview')?'H100-lesson-v6-estimated-preview.srt':'H100-lesson-v6.srt'", "'H100-lesson-v6.srt'")
(root / 'scripts/prepare-h100-lesson-v6.mjs').write_text(prep, encoding='utf-8')
source = (root / 'src/episodes/H100LessonV5.tsx').read_text(encoding='utf-8')
source = source.replace('h100-lesson-v5-timeline.json','h100-lesson-v6-timeline.json').replace('E02-H100-Lesson-v5','E02-H100-Lesson-v6').replace('H100LessonV5','H100LessonV6')
(root / 'src/episodes/H100LessonV6.tsx').write_text(source, encoding='utf-8')
