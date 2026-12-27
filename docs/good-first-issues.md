# Good first issues

Starter tasks for new contributors. Each one is small, real, and testable.
Open these as GitHub issues with the `good first issue` label after publishing.

1. Add a `--font-size` CLI option.
2. Add a `--margin-v` option to move captions up or down.
3. Add a `--highlight-color` option (hex) for keyword highlighting.
4. Support WebVTT as input, not only SRT.
5. Add a `podcast` style preset (larger text, centre placement).
6. Add a `ugc` style preset (bold, high-contrast, lower-third).
7. Add tests for malformed SRT input.
8. Add tests for cues with Urdu + English mixed text.
9. Preserve line breaks inside a cue as ASS `\N` when `--keep-lines` is passed.
10. Add `--max-chars` CLI option (already supported in the library).
11. Warn when a caption is shorter than 0.4 seconds (unreadable flash).
12. Add a `--uppercase` option for Roman Urdu captions.
13. Add example SRT files: podcast clip, product ad, educational video.
14. Document FFmpeg burn-in commands for Windows, macOS and Linux in the README.
15. Add a GitHub Actions workflow that runs `npm test` on push.
16. Add TypeScript type definitions (`index.d.ts`).
17. Support Whisper JSON word timestamps as input.
18. Add karaoke word-by-word ASS output (`\k` tags).
19. Add an Urdu → Roman Urdu transliteration dictionary for common words.
20. Build a small static web demo page (paste SRT, download ASS).
