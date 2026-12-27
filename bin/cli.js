#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const { parseSrt, splitCues, toAss, toVtt } = require('../src/index');

function usage() {
  console.log(`urdu-short-captions — SRT to short-form Urdu / Roman Urdu captions

Usage:
  urdu-short-captions <input.srt> [options]

Options:
  --style <roman|urdu>     Caption style (default: roman)
  --format <ass|vtt>       Output format (default: ass)
  --keywords <a,b,c>       Words to highlight (numbers are always highlighted)
  --max-words <n>          Max words per caption (default: 5)
  --font-size <n>          ASS caption font size (default depends on style)
  -o, --output <file>      Write to file instead of stdout
  -h, --help               Show this help

Example:
  urdu-short-captions video.srt --style roman --keywords free,offer -o captions.ass
`);
}

function parseArgs(argv) {
  const args = { style: 'roman', format: 'ass', keywords: [], maxWords: 5 };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') args.help = true;
    else if (arg === '--style') args.style = argv[++i];
    else if (arg === '--format') args.format = argv[++i];
    else if (arg === '--keywords') args.keywords = argv[++i].split(',').map((k) => k.trim()).filter(Boolean);
    else if (arg === '--max-words') args.maxWords = Number(argv[++i]);
    else if (arg === '--font-size') args.fontSize = Number(argv[++i]);
    else if (arg === '-o' || arg === '--output') args.output = argv[++i];
    else if (!arg.startsWith('-')) args.input = arg;
    else throw new Error(`Unknown option: ${arg}`);
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.input) {
    usage();
    process.exit(args.help ? 0 : 1);
  }
  if (!['roman', 'urdu'].includes(args.style)) throw new Error('--style must be "roman" or "urdu"');
  if (!['ass', 'vtt'].includes(args.format)) throw new Error('--format must be "ass" or "vtt"');
  if (args.fontSize !== undefined && (!Number.isFinite(args.fontSize) || args.fontSize <= 0)) {
    throw new Error('--font-size must be a positive number');
  }

  const cues = splitCues(parseSrt(fs.readFileSync(args.input, 'utf8')), {
    maxWords: args.maxWords,
  });
  if (!cues.length) throw new Error('No captions found in the input file.');

  const output =
    args.format === 'vtt'
      ? toVtt(cues)
      : toAss(cues, { style: args.style, keywords: args.keywords, fontSize: args.fontSize });

  if (args.output) {
    fs.writeFileSync(args.output, output);
    console.error(`Wrote ${cues.length} captions to ${args.output}`);
  } else {
    process.stdout.write(output);
  }
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}
