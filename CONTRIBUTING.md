# Contributing

Thanks for helping make Urdu captions better for creators.

## Setup

```bash
git clone <repo-url>
cd urdu-short-captions
npm test
node bin/cli.js examples/sample.srt --style roman --keywords free,offer
```

No dependencies to install — the tool is plain Node.js (18+).

## Good places to start

See [docs/good-first-issues.md](docs/good-first-issues.md). Comment on an issue before starting so two people don't build the same thing.

## Pull requests

- Keep changes small and focused.
- Add or update tests in `test/` for behaviour changes.
- Run `npm test` before opening the PR.
- Describe what changed and why, with a before/after caption example if relevant.

## Caption rules this project follows

- Urdu script must stay correctly connected and right-to-left; never break or reverse letters.
- Roman Urdu should read like natural spoken Pakistani Urdu.
- English words, brand names and product names stay in English.
- Captions stay inside the vertical-video safe zone.
