#!/usr/bin/env python3
"""
Clip Studio: pick sound bites out of videos for the game.  Runs on your Mac only.

Double-click "Clip Studio.command" in the game folder, or run
  /Library/Frameworks/Python.framework/Versions/3.12/bin/python3 tools/clipper/server.py
and open http://localhost:8765

What it does
  - lists the videos in reference/video/ (add more with a YouTube link, or drop
    .mp4 files in that folder and press Refresh)
  - transcribes a video with Whisper (word timings)
  - you drag across words to select a bit, adjust start/end, preview it,
    name it, tick the game moments it plays on, and Save
  - Save cuts assets/audio/<name>.mp3 and updates tools/audio/clip_list.json
    and config/clips.js (which the game reads)
  - when you're done with a video you can delete it; its clips stay

Nothing is uploaded anywhere. The page only listens on this computer.
"""
import json, os, re, subprocess, sys, threading, time, glob, shutil, urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'audio'))
import clips as C  # noqa: E402
import mouths  # noqa: E402

VID, TR, AUDIO, LIST = C.VID, C.TR, C.OUT, C.LIST
GAME_CLIPS = os.path.join(ROOT, 'config', 'clips.js')
VOICES = os.path.join(ROOT, 'config', 'voices.js')
PORT = int(os.environ.get('PORT', 8765))
STARTED = time.time()
lock = threading.Lock()
jobs = {}   # video key -> status text


# ---------------------------------------------------------------- data
def video_key(fn):
    m = re.search(r'\[([\w-]{6,})\]', fn)
    return m.group(1) if m else os.path.splitext(fn)[0]


def videos():
    out = []
    lst = load_list()
    for f in sorted(glob.glob(os.path.join(VID, '*.mp4')), key=os.path.getmtime, reverse=True):
        fn = os.path.basename(f)
        k = video_key(fn)
        base = os.path.splitext(fn)[0]
        out.append({'key': k, 'file': fn, 'title': re.sub(r'\s*\[[\w-]+\]$', '', base),
                    'transcribed': os.path.exists(os.path.join(TR, base + '.json')),
                    'job': jobs.get(k), 'clips': sum(1 for c in lst if c['video'] == k),
                    'mb': round(os.path.getsize(f) / 1e6, 1)})
    return out


def video_file(key):
    for f in glob.glob(os.path.join(VID, '*.mp4')):
        if video_key(os.path.basename(f)) == key:
            return f
    return None


def transcript(key):
    f = video_file(key)
    if not f:
        return None
    p = os.path.join(TR, os.path.splitext(os.path.basename(f))[0] + '.json')
    return json.load(open(p)) if os.path.exists(p) else None


def load_list():
    return json.load(open(LIST)) if os.path.exists(LIST) else []


def save_list(lst):
    json.dump(lst, open(LIST, 'w'), indent=1)
    write_game_config(lst)


def events():
    """Moment names + labels, read from config/voices.js."""
    src = open(VOICES).read()
    return [{'id': m.group(1), 'label': m.group(2)} for m in re.finditer(r"'([\w:]+)':\s*\{\s*label:\s*'([^']*)'", src)]


def is_sided(clip):
    """Is it picked for a sound effect that comes from one door?"""
    sided = re.findall(r"'(sound:[\w:]+)':.*sided: true", open(VOICES).read())
    return any(e in sided for e in clip.get('events', []))


def sync_sides(lst):
    """Keep a left-ear and a right-ear copy of every clip that comes from one door."""
    wanted = set()
    for c in filter(is_sided, lst):
        src = os.path.join(AUDIO, c['slot'] + '.mp3')
        if not os.path.exists(src):
            continue
        for side, mix in (('left', 'c0=c0|c1=0.1*c0'), ('right', 'c0=0.1*c0|c1=c0')):
            dst = os.path.join(AUDIO, f"{c['slot']}__{side}.mp3")
            wanted.add(dst)
            if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', 'pan=stereo|' + mix,
                                '-codec:a', 'libmp3lame', '-q:a', '5', dst], check=True)
    for side in ('left', 'right'):
        for f in set(glob.glob(os.path.join(AUDIO, f'*__{side}.mp3'))) - wanted:
            os.remove(f)


# Whisper's usual misspellings of show names, fixed in subtitles.
FIXES = [(r'\bRed ?[Bb]and\b', 'Redban'), (r'\bRedman\b', 'Redban'), (r'\bHill Ton(ing|y)\b', 'Kill Tony'),
         (r'\bTimmy No[- ]?(Bricks|Breaks)\b', 'Timmy No Brakes'), (r'\bMagoo\b', 'Magoo')]


def fix_text(t):
    for a, b in FIXES:
        t = re.sub(a, b, t)
    return t


def write_game_config(lst):
    sync_sides(lst)
    mouths.write(lst)
    rows = []
    for c in lst:
        if not os.path.exists(os.path.join(AUDIO, c['slot'] + '.mp3')):
            continue
        row = {'sound': c['slot'], 'text': fix_text(c.get('text', '')), 'events': c.get('events', [])}
        if c.get('who'):
            row['who'] = c['who']
        if is_sided(c):
            row['sides'] = True
        rows.append(row)
    body = ',\n'.join('  ' + json.dumps(r, ensure_ascii=False) for r in rows)
    open(GAME_CLIPS, 'w').write(
        '// =====================================================================\n'
        '// CLIPS: generated by Clip Studio (tools/clipper/server.py). Edit them\n'
        '// there; hand edits here are overwritten the next time a clip is saved.\n'
        '//   sound   assets/audio/<sound>.mp3\n'
        '//   text    subtitle (who: "text")\n'
        '//   events  the moments it plays on (see config/voices.js)\n'
        '//   sides   also has <sound>__left.mp3 and <sound>__right.mp3\n'
        '// =====================================================================\n'
        'window.KTConfig = window.KTConfig || {};\n\n'
        'KTConfig.clips = [\n' + body + '\n];\n')


# ---------------------------------------------------------------- jobs
_model = None


def transcribe_job(key):
    global _model
    try:
        jobs[key] = 'loading Whisper...'
        import whisper
        if _model is None:
            _model = whisper.load_model(os.environ.get('WHISPER_MODEL', 'small.en'))
        f = video_file(key)
        jobs[key] = 'transcribing (about a third of the video length)...'
        r = _model.transcribe(f, word_timestamps=True, fp16=False, language='en',
                              initial_prompt='Kill Tony podcast. Tony Hinchcliffe, Redban, bucket pull, golden ticket, '
                                             'William Montgomery, Pat O\'Neill, Dedrick Flynn, Frankie Magoo, Timmy No Brakes, Donnell Rawlings, Shane Gillis, Joe Rogan, Fiona Cauley, James McCann, Hans Kim, Ari Matti.')
        segs = [{'start': s['start'], 'end': s['end'], 'text': s['text'].strip(),
                 'words': [{'w': w['word'].strip(), 's': w['start'], 'e': w['end']} for w in s.get('words', [])]}
                for s in r['segments']]
        base = os.path.splitext(os.path.basename(f))[0]
        os.makedirs(TR, exist_ok=True)
        json.dump({'file': os.path.basename(f), 'segments': segs}, open(os.path.join(TR, base + '.json'), 'w'), indent=1)
        jobs.pop(key, None)
    except Exception as e:  # shown in the page
        jobs[key] = 'failed: ' + str(e)[:200]


# Plain 'mp4' can pick a silent, video-only file, so always ask for an audio track too.
WITH_SOUND = 'bv*[vcodec^=avc1]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b'


def download_job(url):
    key = 'download'
    try:
        jobs[key] = 'downloading...'
        os.makedirs(VID, exist_ok=True)
        ytdlp = shutil.which('yt-dlp') or os.path.expanduser('~/.local/bin/yt-dlp')
        r = subprocess.run([ytdlp, '-f', WITH_SOUND, '--merge-output-format', 'mp4',
                            '-o', os.path.join(VID, '%(title)s [%(id)s].%(ext)s'), '--no-playlist', url],
                           capture_output=True, text=True, timeout=1800)
        if r.returncode != 0:
            jobs[key] = 'failed: ' + (r.stderr.strip().splitlines() or ['yt-dlp error'])[-1][:200]
        else:
            jobs.pop(key, None)
    except Exception as e:
        jobs[key] = 'failed: ' + str(e)[:200]


# ---------------------------------------------------------------- http
class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send_json(self, obj, code=200):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def send_file(self, path, ctype):
        if not path or not os.path.exists(path):
            self.send_error(404); return
        size = os.path.getsize(path)
        rng = self.headers.get('Range')
        start, end = 0, size - 1
        if rng:
            m = re.match(r'bytes=(\d*)-(\d*)', rng)
            if m:
                if m.group(1): start = int(m.group(1))
                if m.group(2): end = min(int(m.group(2)), size - 1)
                elif not m.group(1): start = size - int(m.group(2) or 0)
        self.send_response(206 if rng else 200)
        self.send_header('Content-Type', ctype)
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(end - start + 1))
        if rng:
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.end_headers()
        with open(path, 'rb') as fh:
            fh.seek(start)
            left = end - start + 1
            try:
                while left > 0:
                    chunk = fh.read(min(1 << 16, left))
                    if not chunk: break
                    self.wfile.write(chunk)
                    left -= len(chunk)
            except (BrokenPipeError, ConnectionResetError):
                pass

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        q = dict(urllib.parse.parse_qsl(u.query))
        if u.path in ('/', '/index.html'):
            return self.send_file(os.path.join(HERE, 'studio.html'), 'text/html; charset=utf-8')
        if u.path == '/api/state':
            return self.send_json({'videos': videos(), 'clips': load_list(), 'events': events(),
                                   'outdated': os.path.getmtime(__file__) > STARTED,
                                   'download': jobs.get('download'), 'ytdlp': bool(shutil.which('yt-dlp') or os.path.exists(os.path.expanduser('~/.local/bin/yt-dlp')))})
        if u.path == '/api/transcript':
            return self.send_json(transcript(q.get('video', '')) or {'segments': []})
        if u.path.startswith('/media/'):
            return self.send_file(video_file(urllib.parse.unquote(u.path[7:])), 'video/mp4')
        if u.path.startswith('/audio/'):
            name = os.path.basename(urllib.parse.unquote(u.path[7:]))
            return self.send_file(os.path.join(AUDIO, name), 'audio/mpeg')
        self.send_error(404)

    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0)
        try:
            d = json.loads(self.rfile.read(n) or b'{}')
        except ValueError:
            return self.send_json({'error': 'bad json'}, 400)
        p = urllib.parse.urlparse(self.path).path
        with lock:
            try:
                return self.send_json(self.post(p, d))
            except ValueError as e:
                return self.send_json({'error': str(e)}, 400)

    def post(self, p, d):
        if p == '/api/transcribe':
            k = d['video']
            if not video_file(k): raise ValueError('no such video')
            if jobs.get(k) and not jobs[k].startswith('failed'): return {'ok': True}
            threading.Thread(target=transcribe_job, args=(k,), daemon=True).start()
            return {'ok': True}
        if p == '/api/download':
            url = d.get('url', '').strip()
            if not re.match(r'https?://', url): raise ValueError('paste a full link (https://...)')
            threading.Thread(target=download_job, args=(url,), daemon=True).start()
            return {'ok': True}
        if p == '/api/clip':
            slot = re.sub(r'[^a-z0-9_]', '', d.get('slot', '').lower().replace(' ', '_').replace('-', '_'))
            if not slot: raise ValueError('give the clip a name')
            start, end = float(d['start']), float(d['end'])
            if end - start < 0.2: raise ValueError('clip is too short')
            if end - start > 30: raise ValueError('clip is longer than 30 s')
            if not video_file(d['video']): raise ValueError('that video is gone')
            lst = load_list()
            old = d.get('oldSlot') or slot
            if slot != old and any(c['slot'] == slot for c in lst):
                raise ValueError(f'a clip called {slot} already exists')
            C.cut(slot, d['video'], start, end, float(d.get('gain') or 0))
            if slot != old and os.path.exists(os.path.join(AUDIO, old + '.mp3')):
                os.remove(os.path.join(AUDIO, old + '.mp3'))
            entry = {'slot': slot, 'video': d['video'], 'start': round(start, 2), 'end': round(end, 2),
                     'text': d.get('text', '').strip(), 'who': d.get('who', '').strip().upper(),
                     'events': d.get('events', [])}
            if float(d.get('gain') or 0): entry['gain'] = float(d['gain'])
            idx = next((i for i, c in enumerate(lst) if c['slot'] == old), None)
            if idx is None: lst.append(entry)
            else: lst[idx] = entry
            save_list(lst)
            return {'ok': True, 'slot': slot, 't': time.time()}
        if p == '/api/clip/events':
            lst = load_list()
            for c in lst:
                if c['slot'] == d['slot']:
                    c['events'] = d.get('events', [])
                    c['text'] = d.get('text', c.get('text', ''))
                    c['who'] = d.get('who', c.get('who', '')).upper()
            save_list(lst)
            return {'ok': True}
        if p == '/api/clip/delete':
            lst = [c for c in load_list() if c['slot'] != d['slot']]
            f = os.path.join(AUDIO, os.path.basename(d['slot']) + '.mp3')
            if os.path.exists(f): os.remove(f)
            save_list(lst)
            return {'ok': True}
        if p == '/api/video/delete':
            f = video_file(d['video'])
            if not f: raise ValueError('no such video')
            os.remove(f)   # the transcript stays, so its clips keep their text
            return {'ok': True}
        raise ValueError('unknown action')


if __name__ == '__main__':
    write_game_config(load_list())
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H)
    print(f'Clip Studio running: http://localhost:{PORT}   (Ctrl+C to stop)')
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
