#!/usr/bin/env python3
"""
Find and cut sound clips from the reference videos.  Runs locally.

  search  "words"              find a phrase in the transcripts (with timestamps)
  laughs  [video-substring]    find loud moments with nobody talking (laughs, cheers, groans)
  cut     slot video start end [--gain dB]
                               cut assets/audio/<slot>.mp3 (fades, levelled, mono)
  check   slot                 transcribe the cut clip again, to confirm what it says
  find    video "words" [near] print where a whole phrase starts and ends (word-accurate)
  build                        cut every clip listed in tools/audio/clip_list.json, then check them

clip_list.json entries give either exact times ("start"/"end") or a
"phrase" (+ optional "near" seconds) that is looked up in the transcript.
Phrase clips get padding: "padStart" (default 0.25 s) before the first word
and "padEnd" (default 0.6 s) after the last one, stopping short of the next
word, so sentences never get clipped.

Use the Python that has whisper installed:
  PY=/Library/Frameworks/Python.framework/Versions/3.12/bin/python3
  $PY tools/audio/clips.py search "redban"

Transcripts come from tools/audio/transcribe.py (reference/transcripts/).
Video names can be any unique part of the file name, e.g. "Downfall".
"""
import glob, json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
VID = os.path.join(ROOT, 'reference', 'video')
TR = os.path.join(ROOT, 'reference', 'transcripts')
OUT = os.path.join(ROOT, 'assets', 'audio')
LIST = os.path.join(os.path.dirname(__file__), 'clip_list.json')


def find_video(part):
    hits = [f for f in glob.glob(os.path.join(VID, '*.mp4')) if part.lower() in os.path.basename(f).lower()]
    if len(hits) != 1:
        sys.exit(f'"{part}" matches {len(hits)} videos: be more specific')
    return hits[0]


def transcripts():
    for f in sorted(glob.glob(os.path.join(TR, '*.json'))):
        yield json.load(open(f))


def fmt(t):
    m, s = divmod(t, 60)
    return f'{int(m):02d}:{s:05.2f}'


def norm(w):
    return re.sub(r"[^a-z0-9']", '', w.lower().replace('\u2019', "'"))


def words_of(part):
    hits = [tr for tr in transcripts() if part.lower() in tr['file'].lower()]
    if len(hits) != 1:
        sys.exit(f'"{part}" matches {len(hits)} transcripts')
    return [w for s in hits[0]['segments'] for w in s['words'] if norm(w['w'])]


def find_phrase(part, phrase, near=None, pad_start=0.25, pad_end=0.6):
    """(start, end) to cut for a phrase: whole words plus padding, not touching the neighbours."""
    ws = words_of(part)
    # Match on letters only (Whisper splits "y'all" into "y" + "'all").
    keys = [norm(w['w']).replace("'", '') for w in ws]
    text, owner = '', []
    for k, key in enumerate(keys):
        text += key
        owner += [k] * len(key)
    want = re.sub(r'[^a-z0-9]', '', phrase.lower().replace('\u2019', "'").replace("'", ''))
    cands, pos = [], text.find(want)
    while pos >= 0:
        cands.append((owner[pos], owner[pos + len(want) - 1]))
        pos = text.find(want, pos + 1)
    if not cands:
        sys.exit(f'phrase not found in {part}: {phrase}')
    if near is not None:
        cands.sort(key=lambda c: abs(ws[c[0]]['s'] - float(near)))
    i, j = cands[0]
    prev_end = ws[i - 1]['e'] if i > 0 else 0
    next_start = ws[j + 1]['s'] if j + 1 < len(ws) else ws[j]['e'] + 5
    start = max(ws[i]['s'] - pad_start, prev_end + 0.03 if prev_end < ws[i]['s'] else ws[i]['s'] - 0.05, 0)
    end = min(ws[j]['e'] + pad_end, max(next_start - 0.05, ws[j]['e'] + 0.2))
    return round(start, 2), round(end, 2)


def search(q):
    q = q.lower()
    for tr in transcripts():
        for s in tr['segments']:
            if q in s['text'].lower():
                words = [w for w in s['words'] if any(p in w['w'].lower() for p in q.split())]
                ws = f"  words {fmt(words[0]['s'])}-{fmt(words[-1]['e'])}" if words else ''
                print(f"{tr['file'][:48]:48}  {fmt(s['start'])}-{fmt(s['end'])}{ws}  {s['text']}")


def envelope(video, rate=100):
    """Loudness per 1/rate s as a list of dB values (mono, 8 kHz)."""
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
    n = 8000 // rate
    a = a[: len(a) // n * n].reshape(-1, n)
    rms = np.sqrt((a ** 2).mean(axis=1) + 1e-9)
    return 20 * np.log10(rms)


def laughs(part=''):
    """Loud stretches (>= 0.8 s) where the transcript has no words: crowd reactions."""
    import numpy as np
    for tr in transcripts():
        if part.lower() not in tr['file'].lower():
            continue
        video = os.path.join(VID, tr['file'])
        db = envelope(video)
        speech = np.zeros(len(db), bool)
        for s in tr['segments']:
            for w in s['words']:
                speech[int(w['s'] * 100): int(w['e'] * 100) + 1] = True
        loud = (db > np.percentile(db, 70)) & ~speech
        runs, start = [], None
        for i, v in enumerate(list(loud) + [False]):
            if v and start is None:
                start = i
            elif not v and start is not None:
                if i - start >= 80:
                    runs.append((start / 100, i / 100, float(db[start:i].mean())))
                start = None
        if runs:
            print('===', tr['file'][:70])
            for a, b, m in runs:
                print(f'   {fmt(a)}-{fmt(b)}  ({b - a:.1f}s, {m:.1f} dB)')


def cut(slot, part, start, end, gain=0.0, pan=None):
    video = find_video(part)
    os.makedirs(OUT, exist_ok=True)
    start, end = float(start), float(end)
    dur = end - start
    fade = min(0.08, dur / 4)
    af = f'afade=t=in:d={fade},afade=t=out:st={dur - fade:.3f}:d={fade},loudnorm=I=-16:TP=-1.5:LRA=11'
    if gain:
        af += f',volume={gain}dB'
    ac = ['-ac', '1']
    if pan == 'left':
        af = 'pan=mono|c0=c0+c1,' + af + ',pan=stereo|c0=c0|c1=0*c0'; ac = []
    elif pan == 'right':
        af = 'pan=mono|c0=c0+c1,' + af + ',pan=stereo|c0=0*c0|c1=c0'; ac = []
    dst = os.path.join(OUT, slot + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{start:.3f}', '-t', f'{dur:.3f}', '-i', video, '-vn', *ac,
                    '-ar', '44100', '-af', af, '-codec:a', 'libmp3lame', '-q:a', '5', dst], check=True)
    print(f'cut {slot}.mp3  ({dur:.2f}s from {os.path.basename(video)[:40]} @ {fmt(start)})')
    return dst


_model = None


def check(slot):
    global _model
    import whisper
    if _model is None:
        _model = whisper.load_model('small.en')
    f = os.path.join(OUT, slot + '.mp3')
    r = _model.transcribe(f, fp16=False, language='en')
    text = r['text'].strip() or '(no words: music / laughter / noise)'
    print(f'check {slot}: {text}')
    return text


def build():
    clips = json.load(open(LIST))
    report = []
    for c in clips:
        if c.get('skip'):
            continue
        if not any(c['video'] in os.path.basename(f) for f in glob.glob(os.path.join(VID, '*.mp4'))):
            print(f"kept {c['slot']}.mp3 (source video was deleted)")
            continue
        if 'phrase' in c and 'start' not in c:
            c['start'], c['end'] = find_phrase(c['video'], c['phrase'], c.get('near'),
                                               c.get('padStart', 0.25), c.get('padEnd', 0.6))
        cut(c['slot'], c['video'], c['start'], c['end'], c.get('gain', 0), c.get('pan'))
    for c in clips:
        if c.get('skip'):
            continue
        heard = check(c['slot'])
        report.append({'slot': c['slot'], 'want': c.get('says', c.get('phrase', '')), 'heard': heard,
                       'start': c.get('start'), 'end': c.get('end')})
    json.dump(report, open(os.path.join(os.path.dirname(__file__), 'clip_report.json'), 'w'), indent=1)


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__); sys.exit()
    cmd = a[0]
    if cmd == 'search': search(' '.join(a[1:]))
    elif cmd == 'laughs': laughs(a[1] if len(a) > 1 else '')
    elif cmd == 'cut':
        gain = float(a[a.index('--gain') + 1]) if '--gain' in a else 0
        cut(a[1], a[2], a[3], a[4], gain)
    elif cmd == 'check': check(a[1])
    elif cmd == 'find': print(find_phrase(a[1], a[2], a[3] if len(a) > 3 else None))
    elif cmd == 'build': build()
    else: print(__doc__)
