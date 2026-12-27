# urdu-short-captions

Turn SRT subtitles into short, safe-zone **Urdu and Roman Urdu captions** for vertical video — YouTube Shorts, Instagram Reels and TikTok (1080×1920).

Most caption tools are built for English. They break Urdu script, place text under the platform buttons, and show whole sentences at once. This tool fixes that:

- **Short phrases, not sentences** — long cues are split into captions of up to 5 words, with timing spread across the original cue.
- **Safe-zone placement** — styled ASS output positioned above the Shorts/Reels title, buttons and progress bar.
- **Keyword highlighting** — highlight offers, prices and calls to action; numbers are highlighted automatically.
- **Urdu script support** — a Nastaleeq style for Urdu text, and a bold style for Roman Urdu. Mixed Urdu + English captions work as-is.
- **No dependencies** — plain Node.js, works offline.

## Usage

```bash
npx urdu-short-captions video.srt --style roman --keywords free,offer -o captions.ass
```

Then burn the `.ass` file into your video with FFmpeg:

```bash
ffmpeg -i video.mp4 -vf "ass=captions.ass" -c:a copy captioned.mp4
```

Or use it as a library:

```js
const { parseSrt, splitCues, toAss } = require('urdu-short-captions');

const cues = splitCues(parseSrt(srtText), { maxWords: 5 });
const ass = toAss(cues, { style: 'roman', keywords: ['free', 'offer'] });
```

### Options

| Option | Description |
| --- | --- |
| `--style roman\|urdu` | Caption style (default `roman`) |
| `--format ass\|vtt` | Output format (default `ass`) |
| `--keywords a,b,c` | Words to highlight |
| `--max-words n` | Max words per caption (default `5`) |
| `--font-size n` | ASS caption font size (uses the style default when omitted) |
| `-o file` | Write to a file instead of stdout |

Try the included example:

```bash
node bin/cli.js examples/sample.srt --style roman --keywords free,offer,abhi
```

## Roadmap

- [ ] Word-by-word karaoke timing from Whisper JSON
- [ ] Urdu → Roman Urdu transliteration helper
- [ ] More caption style presets (podcast, UGC ad, educational)
- [ ] VTT/SRT input auto-detection
- [ ] Web demo

## Contributing

Contributions are welcome — especially from Pakistani creators and developers who caption Urdu content. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [good first issues](docs/good-first-issues.md) list.

## License

MIT
