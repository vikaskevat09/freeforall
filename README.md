# SaveClip — Instagram & YouTube Video Downloader

A small Flask + `yt-dlp` web app to download public Instagram Reels and YouTube
videos. Pick a quality (up to 4K) or extract audio (MP3/M4A). Clean single-page
UI, no login, no watermark.

> For **public content only**. Downloading copyrighted material may violate
> YouTube/Instagram Terms of Service. Use responsibly.

## Tech

- **Backend:** Python, Flask, [`yt-dlp`](https://github.com/yt-dlp/yt-dlp)
- **Frontend:** single `index.html` (vanilla JS + CSS)

## Run locally

```bash
# 1. Install dependencies (the -U flag is important to get the latest yt-dlp)
pip install -U -r requirements.txt

# 2. (Recommended) Install FFmpeg for HD (1080p+) merging and MP3 conversion
#    Windows: winget install ffmpeg
#    macOS:   brew install ffmpeg
#    Linux:   sudo apt install ffmpeg

# 3. Start the server
python app.py
```

Then open <http://localhost:5000>.

## Notes & troubleshooting

- **Keep `yt-dlp` updated.** YouTube changes its player often; an outdated
  `yt-dlp` is the most common reason downloads break. Run `pip install -U yt-dlp`.
- **"Sign in to confirm you're not a bot"** — export a Netscape-format
  `cookies.txt` from your logged-in browser and place it next to `app.py`.
  The app picks it up automatically. (It is git-ignored, never commit it.)
- Without FFmpeg, HD merging and MP3 conversion are disabled; the app falls
  back to progressive video and M4A audio.
