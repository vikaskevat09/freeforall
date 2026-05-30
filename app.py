# ─────────────────────────────────────────────────────────────────────────────
# SaveClip — Instagram Reel & YouTube Video Downloader (Backend)
# Disclaimer: Only for public content. Downloading copyrighted material may
# violate YouTube/Instagram Terms of Service. Use responsibly.
# ─────────────────────────────────────────────────────────────────────────────

from flask import Flask, request, jsonify, send_from_directory, Response, send_file
import os
import sys
import re
import uuid
import base64
import tempfile
import shutil
import requests as http_req
from yt_dlp import YoutubeDL

app = Flask(__name__, static_folder='.')

# Temp directory for downloads (inside project, cleaned up after send)
TEMP_DIR = os.path.join(tempfile.gettempdir(), 'saveclip_tmp')
os.makedirs(TEMP_DIR, exist_ok=True)

# Detect if FFmpeg is available on the system
HAS_FFMPEG = shutil.which('ffmpeg') is not None

# Optional: a Netscape-format cookies file placed next to app.py.
# If present, it is used for both info + download. This is the most reliable
# way to get past YouTube's "Sign in to confirm you're not a bot" wall.
COOKIES_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cookies.txt')

# A realistic browser User-Agent helps avoid some bot checks.
BROWSER_UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
              '(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36')


# ── Helpers ─────────────────────────────────────────────────────────────────

def base_ydl_opts(extra=None):
    """
    Shared yt-dlp options used for BOTH info extraction and downloading so the
    two stages behave consistently.

    Key fixes vs. the old code:
      * Adds YouTube `player_client` fallbacks (ios/android/web) which dodge a
        lot of the "Sign in to confirm you're not a bot" / signature failures
        that made the actual download fail (while info still succeeded).
      * Sends a real browser User-Agent.
      * Uses a cookies.txt file automatically if one exists.
    """
    opts = {
        'quiet': True,
        'no_warnings': True,
        'no_playlist': True,
        'socket_timeout': 20,
        'retries': 3,
        'http_headers': {'User-Agent': BROWSER_UA},
        'extractor_args': {
            # Try multiple YouTube clients; the first that works wins.
            'youtube': {'player_client': ['ios', 'android', 'web']},
        },
    }
    if os.path.exists(COOKIES_FILE):
        opts['cookiefile'] = COOKIES_FILE
    if extra:
        opts.update(extra)
    return opts


def human_size(nbytes):
    """Convert bytes to human-readable string like '12.4 MB'."""
    if not nbytes or nbytes <= 0:
        return ''
    for unit in ('B', 'KB', 'MB', 'GB'):
        if abs(nbytes) < 1024:
            return f"{nbytes:.1f} {unit}" if unit != 'B' else f"{int(nbytes)} B"
        nbytes /= 1024
    return f"{nbytes:.1f} TB"


def clean_filename(title, ext='mp4'):
    """Create a filesystem-safe filename from a video title."""
    name = re.sub(r'[\\/*?:"<>|]', '', title or 'video')
    name = name.strip()[:120] or 'video'
    return f"{name}.{ext}"


def detect_platform(url):
    """Return 'youtube', 'instagram', or None."""
    if re.search(r'(youtube\.com/(watch|shorts|embed|live|v/)|youtu\.be/)', url, re.I):
        return 'youtube'
    if re.search(r'instagram\.com/(reel|reels|p|tv)/', url, re.I):
        return 'instagram'
    return None


def format_duration(seconds):
    """Convert seconds to 'M:SS' string."""
    if not seconds:
        return None
    m, s = divmod(int(seconds), 60)
    return f"{m}:{s:02d}"


def _stream_file_and_cleanup(file_path, job_dir, title, ext, mimetype):
    """Streams a file to the client and deletes the job folder once done."""
    filename = clean_filename(title, ext)
    file_size = os.path.getsize(file_path)

    def generate():
        try:
            with open(file_path, 'rb') as f:
                while True:
                    chunk = f.read(81920)  # 80KB chunks
                    if not chunk:
                        break
                    yield chunk
        finally:
            # Clean up the directory when the client finishes downloading or disconnects
            try:
                shutil.rmtree(job_dir, ignore_errors=True)
            except Exception:
                pass

    return Response(
        generate(),
        mimetype=mimetype,
        headers={
            'Content-Disposition': f'attachment; filename="{filename}"',
            'Content-Length': str(file_size)
        }
    )


# ── Routes ──────────────────────────────────────────────────────────────────

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')


# ── Thumbnail Proxy (bypass CORS / Instagram CDN restrictions) ──────────────
@app.route('/api/thumb')
def proxy_thumb():
    encoded = request.args.get('u', '')
    try:
        img_url = base64.urlsafe_b64decode(encoded).decode('utf-8')
    except Exception:
        return '', 400
    if not img_url:
        return '', 400
    try:
        r = http_req.get(img_url, timeout=10, stream=True, headers={
            'User-Agent': BROWSER_UA
        })
        return Response(
            r.iter_content(chunk_size=8192),
            content_type=r.headers.get('Content-Type', 'image/jpeg'),
            headers={'Cache-Control': 'public, max-age=3600'}
        )
    except Exception:
        return '', 502


# ── API: Get video info ────────────────────────────────────────────────────
@app.route('/api/info', methods=['POST'])
def get_info():
    data = request.get_json(silent=True) or {}
    url  = data.get('url', '').strip()

    if not url:
        return jsonify({'error': 'URL is required.'}), 400

    platform = detect_platform(url)
    if not platform:
        return jsonify({'error': 'Only Instagram and YouTube links are supported.'}), 400

    try:
        ydl_opts = base_ydl_opts({'skip_download': True})

        with YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)

        if not info:
            return jsonify({'error': 'Could not fetch video info.'}), 400

        title    = info.get('title') or 'Untitled'
        uploader = info.get('uploader') or info.get('channel') or 'Unknown'
        duration = format_duration(info.get('duration'))

        # ── Proxy thumbnail ────────────────────────────────────────────────
        thumb_raw = info.get('thumbnail')
        thumbnail = None
        if thumb_raw:
            enc = base64.urlsafe_b64encode(thumb_raw.encode('utf-8')).decode('ascii')
            thumbnail = f"/api/thumb?u={enc}"

        # ── Build format list ──────────────────────────────────────────────
        formats_out = []

        if platform == 'youtube':
            formats_out = _build_youtube_formats(info, url)
        else:
            formats_out = _build_instagram_formats(info)

        return jsonify({
            'platform':  platform,
            'title':     title,
            'uploader':  uploader,
            'thumbnail': thumbnail,
            'duration':  duration,
            'formats':   formats_out,
            'ffmpeg_missing': not HAS_FFMPEG
        })

    except Exception as e:
        err = str(e).lower()
        if 'login' in err or 'private' in err or 'sign in' in err or 'bot' in err:
            return jsonify({'error': 'This content needs sign-in (private or bot-check). '
                                     'Only public posts can be downloaded.'}), 403
        if 'not found' in err or '404' in err:
            return jsonify({'error': 'Video not found. Check the URL.'}), 404
        return jsonify({'error': f'Failed to fetch: {str(e)[:150]}'}), 500


def _build_youtube_formats(info, url):
    """Build quality options for YouTube: unique resolutions + MP3."""
    raw_formats = info.get('formats') or []

    # Collect best filesize estimate per resolution height
    seen_heights = {}
    for fmt in raw_formats:
        h = fmt.get('height')
        if not h or h < 144:
            continue
        vcodec = fmt.get('vcodec', 'none')
        acodec = fmt.get('acodec', 'none')
        if vcodec == 'none':
            continue
        # If ffmpeg is missing, only progressive formats can be downloaded
        if not HAS_FFMPEG and acodec == 'none':
            continue
        # Prefer formats with filesize info
        fs = fmt.get('filesize') or fmt.get('filesize_approx') or 0
        if h not in seen_heights or fs > seen_heights[h]['size']:
            seen_heights[h] = {'size': fs}

    # Standard resolution order (descending)
    standard = [2160, 1440, 1080, 720, 480, 360, 240, 144]
    formats_out = []

    from urllib.parse import quote
    encoded_url = quote(url, safe='')

    for h in standard:
        if h in seen_heights:
            label = f"{h}p"
            if h >= 2160:
                label = "4K"
            elif h >= 1440:
                label = "1440p"

            size_str = human_size(seen_heights[h]['size'])
            formats_out.append({
                'label': label,
                'url':   f"/api/download?url={encoded_url}&res={h}",
                'ext':   'mp4',
                'type':  'video',
                'size':  size_str,
            })

    # Add Audio option
    audio_size = 0
    for fmt in raw_formats:
        if fmt.get('acodec', 'none') != 'none' and fmt.get('vcodec', 'none') == 'none':
            fs = fmt.get('filesize') or fmt.get('filesize_approx') or 0
            if fs > audio_size:
                audio_size = fs

    if HAS_FFMPEG:
        formats_out.append({
            'label': 'MP3 Audio',
            'url':   f"/api/download?url={encoded_url}&audio=1",
            'ext':   'mp3',
            'type':  'audio',
            'size':  human_size(audio_size),
        })
    else:
        formats_out.append({
            'label': 'M4A Audio',
            'url':   f"/api/download?url={encoded_url}&audio=1",
            'ext':   'm4a',
            'type':  'audio',
            'size':  human_size(audio_size),
        })

    return formats_out


def _build_instagram_formats(info):
    """Build format list for Instagram: pick best progressive MP4."""
    raw_formats = info.get('formats') or []

    best_url    = None
    best_height = 0

    for fmt in raw_formats:
        ext = fmt.get('ext', '')
        if ext not in ('mp4', 'mov'):
            continue
        vcodec = fmt.get('vcodec', 'none')
        acodec = fmt.get('acodec', 'none')
        if vcodec == 'none' or acodec == 'none':
            continue
        h = fmt.get('height') or 0
        if h > best_height:
            best_height = h
            best_url    = fmt.get('url')

    if not best_url:
        best_url = info.get('url') or info.get('webpage_url')

    if not best_url:
        return []

    label = f"{best_height}p" if best_height else "Video"
    return [{
        'label': label,
        'url':   best_url,
        'ext':   'mp4',
        'type':  'video',
        'size':  '',
    }]


# ── API: Download (YouTube merge / MP3 convert) ───────────────────────────
@app.route('/api/download')
def download_video():
    url   = request.args.get('url', '').strip()
    res   = request.args.get('res', '720')
    audio = request.args.get('audio', '0')

    if not url:
        return jsonify({'error': 'Missing url parameter.'}), 400

    # Create unique temp folder for this download
    job_id  = str(uuid.uuid4())[:8]
    job_dir = os.path.join(TEMP_DIR, job_id)
    os.makedirs(job_dir, exist_ok=True)

    try:
        if audio == '1':
            # ── Audio download ─────────────────────────────────────────
            out_template = os.path.join(job_dir, '%(title)s.%(ext)s')
            if HAS_FFMPEG:
                ydl_opts = base_ydl_opts({
                    'format': 'bestaudio/best',
                    'outtmpl': out_template,
                    'postprocessors': [{
                        'key': 'FFmpegExtractAudio',
                        'preferredcodec': 'mp3',
                        'preferredquality': '192',
                    }],
                })
            else:
                ydl_opts = base_ydl_opts({
                    'format': 'bestaudio/best',
                    'outtmpl': out_template,
                })

            with YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=True)

            title = info.get('title', 'audio')

            # Find download output
            out_file = None
            if HAS_FFMPEG:
                out_file = _find_output(job_dir, '.mp3')
            else:
                for ext in ['.m4a', '.webm', '.aac', '.mp3', '.ogg']:
                    out_file = _find_output(job_dir, ext)
                    if out_file:
                        break
            if not out_file:
                out_file = _find_output(job_dir, None)

            if not out_file:
                shutil.rmtree(job_dir, ignore_errors=True)
                return jsonify({'error': 'Audio download failed.'}), 500

            ext = os.path.splitext(out_file)[1].lstrip('.') or 'm4a'
            mimetype = 'audio/mpeg' if ext == 'mp3' else ('audio/mp4' if ext == 'm4a' else 'audio/webm')

            return _stream_file_and_cleanup(out_file, job_dir, title, ext, mimetype)

        else:
            # ── Video download (merge video+audio) ─────────────────────────
            height = int(res) if res.isdigit() else 720
            out_template = os.path.join(job_dir, '%(title)s.%(ext)s')

            if HAS_FFMPEG:
                fmt_str = f"bestvideo[height<={height}]+bestaudio/best[height<={height}]/best"
                ydl_opts = base_ydl_opts({
                    'format': fmt_str,
                    'merge_output_format': 'mp4',
                    'outtmpl': out_template,
                })
            else:
                # Direct progressive MP4 download fallback (no merge needed)
                fmt_str = f"best[height<={height}][vcodec!=none][acodec!=none]/best"
                ydl_opts = base_ydl_opts({
                    'format': fmt_str,
                    'outtmpl': out_template,
                })

            with YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=True)

            title = info.get('title', 'video')
            out_file = _find_output(job_dir, '.mp4')
            if not out_file:
                out_file = _find_output(job_dir, None)
            if not out_file:
                shutil.rmtree(job_dir, ignore_errors=True)
                return jsonify({'error': 'Download failed.'}), 500

            ext = os.path.splitext(out_file)[1].lstrip('.') or 'mp4'
            mimetype = 'video/mp4' if ext == 'mp4' else f'video/{ext}'

            return _stream_file_and_cleanup(out_file, job_dir, title, ext, mimetype)

    except Exception as e:
        try:
            shutil.rmtree(job_dir, ignore_errors=True)
        except Exception:
            pass
        err = str(e).lower()
        if 'sign in' in err or 'bot' in err or 'login' in err or 'private' in err:
            return jsonify({'error': 'YouTube is asking to sign in (bot-check). '
                                     'Add a cookies.txt next to app.py to fix this.'}), 403
        return jsonify({'error': f'Download failed: {str(e)[:150]}'}), 500


def _find_output(directory, ext):
    """Find the first file in directory matching the extension."""
    for f in os.listdir(directory):
        fpath = os.path.join(directory, f)
        if os.path.isfile(fpath):
            # Skip partial/temp files yt-dlp leaves behind
            if f.endswith('.part') or f.endswith('.ytdl'):
                continue
            if ext is None or f.lower().endswith(ext):
                return fpath
    return None


# ── Run ────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    print(f"\n>>  SaveClip server running: http://localhost:{port}\n")
    app.run(debug=True, host='0.0.0.0', port=port)
