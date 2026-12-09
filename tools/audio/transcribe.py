#!/usr/bin/env python3
"""
Transcribes every video in reference/video/ with Whisper (runs locally, nothing
is uploaded) and writes, per video, into reference/transcripts/:
   <name>.txt   readable transcript with [mm:ss] timestamps per line
   <name>.json  segments + word timings (used by find_clips.py)
Already-transcribed videos are skipped, so it's safe to re-run.

Run with the Python that has whisper installed, e.g.:
  /Library/Frameworks/Python.framework/Versions/3.12/bin/python3 tools/audio/transcribe.py
"""
import json, os, sys, glob, time
import whisper

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
VID = os.path.join(ROOT, 'reference', 'video')
OUT = os.path.join(ROOT, 'reference', 'transcripts')
os.makedirs(OUT, exist_ok=True)

model = whisper.load_model(os.environ.get('WHISPER_MODEL', 'small.en'))
files = sorted(glob.glob(os.path.join(VID, '*.mp4')), key=os.path.getsize)
for f in files:
    base = os.path.splitext(os.path.basename(f))[0]
    jp = os.path.join(OUT, base + '.json')
    if os.path.exists(jp):
        print('skip', base); continue
    t0 = time.time()
    r = model.transcribe(f, word_timestamps=True, fp16=False, language='en',
                         initial_prompt='Kill Tony podcast. Tony Hinchcliffe, Redban, bucket pull, golden ticket, William Montgomery, Pat O\'Neill, Dedrick Flynn, Frankie Magoo, Timmy No Brakes.')
    segs = [{'start': s['start'], 'end': s['end'], 'text': s['text'].strip(),
             'words': [{'w': w['word'].strip(), 's': w['start'], 'e': w['end']} for w in s.get('words', [])]}
            for s in r['segments']]
    json.dump({'file': os.path.basename(f), 'segments': segs}, open(jp, 'w'), indent=1)
    with open(os.path.join(OUT, base + '.txt'), 'w') as fh:
        for s in segs:
            m, sec = divmod(s['start'], 60)
            fh.write(f"[{int(m):02d}:{sec:05.2f}] {s['text']}\n")
    print(f'done {base} in {time.time() - t0:.0f}s', flush=True)
print('ALL DONE')
