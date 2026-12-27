'use strict';

/**
 * urdu-short-captions
 * Convert SRT subtitles into short-form-friendly captions:
 * - splits long cues into short phrases (one idea per caption)
 * - exports styled ASS for 1080x1920 vertical video, inside the safe zone
 * - highlights keywords and numbers
 * - works with Urdu script, Roman Urdu, English, or a mix
 */

function parseTimestamp(value) {
  const match = value.trim().match(/(\d+):(\d{2}):(\d{2})[,.](\d{1,3})/);
  if (!match) throw new Error(`Invalid SRT timestamp: ${value}`);
  const [, h, m, s, ms] = match;
  return (
    Number(h) * 3600 +
    Number(m) * 60 +
    Number(s) +
    Number(ms.padEnd(3, '0')) / 1000
  );
}

function parseSrt(input) {
  const text = String(input).replace(/\r\n?/g, '\n').trim();
  if (!text) return [];
  return text
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split('\n').filter((line) => line.trim() !== '');
      const timingIndex = lines.findIndex((line) => line.includes('-->'));
      if (timingIndex === -1) return null;
      const [startRaw, endRaw] = lines[timingIndex].split('-->');
      return {
        start: parseTimestamp(startRaw),
        end: parseTimestamp(endRaw),
        text: lines.slice(timingIndex + 1).join(' ').trim(),
      };
    })
    .filter((cue) => cue && cue.text && cue.end > cue.start);
}

/** Split long cues into short phrases, spreading the cue time across them. */
function splitCues(cues, { maxWords = 5, maxChars = 42 } = {}) {
  const result = [];
  for (const cue of cues) {
    const words = cue.text.split(/\s+/).filter(Boolean);
    const phrases = [];
    let current = [];
    for (const word of words) {
      const candidate = [...current, word].join(' ');
      if (current.length && (current.length >= maxWords || candidate.length > maxChars)) {
        phrases.push(current.join(' '));
        current = [word];
      } else {
        current.push(word);
      }
    }
    if (current.length) phrases.push(current.join(' '));

    const totalWords = words.length || 1;
    const duration = cue.end - cue.start;
    let cursor = cue.start;
    phrases.forEach((phrase, index) => {
      const share = phrase.split(/\s+/).length / totalWords;
      const end = index === phrases.length - 1 ? cue.end : cursor + duration * share;
      result.push({ start: cursor, end, text: phrase });
      cursor = end;
    });
  }
  return result;
}

function formatAssTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const cs = Math.floor((seconds - Math.floor(seconds)) * 100);
  const pad = (n) => String(n).padStart(2, '0');
  return `${h}:${pad(m)}:${pad(s)}.${pad(cs)}`;
}

function formatVttTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.round((seconds - Math.floor(seconds)) * 1000);
  const pad = (n, len = 2) => String(n).padStart(len, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms, 3)}`;
}

const HIGHLIGHT = '{\\c&H1DFAD7&}'; // #d7fa1d in ASS BGR order
const RESET = '{\\c&HFFFFFF&}';

function highlightText(text, keywords = []) {
  const keywordSet = new Set(keywords.map((k) => k.toLowerCase()));
  return text
    .replace(/[{}]/g, '')
    .split(/(\s+)/)
    .map((token) => {
      const bare = token.replace(/[^\p{L}\p{N}%]/gu, '').toLowerCase();
      const isNumber = /\d/.test(token);
      return bare && (keywordSet.has(bare) || isNumber)
        ? `${HIGHLIGHT}${token}${RESET}`
        : token;
    })
    .join('');
}

const STYLES = {
  roman: {
    name: 'RomanUrdu',
    font: 'Montserrat',
    size: 64,
    // Alignment 2 = bottom-centre. MarginV 380 keeps captions above the
    // Shorts/Reels title, buttons and progress bar on a 1920px-tall frame.
    marginV: 380,
  },
  urdu: {
    name: 'Urdu',
    font: 'Jameel Noori Nastaleeq',
    size: 72,
    marginV: 400,
  },
};

function toAss(cues, { style = 'roman', keywords = [], fontSize } = {}) {
  const s = STYLES[style] || STYLES.roman;
  if (fontSize !== undefined && (!Number.isFinite(fontSize) || fontSize <= 0)) {
    throw new Error('fontSize must be a positive number');
  }
  const size = fontSize === undefined ? s.size : fontSize;
  const header = [
    '[Script Info]',
    'Title: Urdu Short Captions',
    'ScriptType: v4.00+',
    'PlayResX: 1080',
    'PlayResY: 1920',
    'WrapStyle: 0',
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    `Style: ${s.name},${s.font},${size},&H00FFFFFF,&H000000FF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,4,1,2,80,80,${s.marginV},1`,
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ];
  const events = cues.map(
    (cue) =>
      `Dialogue: 0,${formatAssTime(cue.start)},${formatAssTime(cue.end)},${s.name},,0,0,0,,${highlightText(cue.text, keywords)}`
  );
  return [...header, ...events, ''].join('\n');
}

function toVtt(cues) {
  const blocks = cues.map(
    (cue) => `${formatVttTime(cue.start)} --> ${formatVttTime(cue.end)}\n${cue.text}`
  );
  return ['WEBVTT', '', ...blocks, ''].join('\n');
}

module.exports = { parseSrt, splitCues, toAss, toVtt, highlightText, STYLES };
