'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseSrt, splitCues, toAss, toVtt } = require('../src/index');

const SAMPLE = `1
00:00:00,000 --> 00:00:03,000
Yeh offer sirf aaj ke liye hai aur bilkul free hai

2
00:00:03,000 --> 00:00:05,500
ابھی آرڈر کریں
`;

test('parseSrt reads cues with timings', () => {
  const cues = parseSrt(SAMPLE);
  assert.equal(cues.length, 2);
  assert.equal(cues[0].start, 0);
  assert.equal(cues[0].end, 3);
  assert.match(cues[1].text, /آرڈر/);
});

test('splitCues breaks long cues into short phrases', () => {
  const cues = splitCues(parseSrt(SAMPLE), { maxWords: 5 });
  assert.ok(cues.length > 2);
  for (const cue of cues) {
    assert.ok(cue.text.split(/\s+/).length <= 5);
    assert.ok(cue.end > cue.start);
  }
  assert.equal(cues[0].start, 0);
});

test('toAss produces a 1080x1920 safe-zone style and highlights keywords', () => {
  const ass = toAss(splitCues(parseSrt(SAMPLE)), {
    style: 'roman',
    keywords: ['free'],
  });
  assert.match(ass, /PlayResX: 1080/);
  assert.match(ass, /PlayResY: 1920/);
  assert.match(ass, /Style: RomanUrdu,Montserrat,64/);
  assert.match(ass, /\{\\c&H1DFAD7&\}free\{\\c&HFFFFFF&\}/);
});

test('toAss urdu style uses a Nastaleeq font', () => {
  const ass = toAss(parseSrt(SAMPLE), { style: 'urdu' });
  assert.match(ass, /Jameel Noori Nastaleeq/);
});

test('toVtt produces valid WebVTT timings', () => {
  const vtt = toVtt(parseSrt(SAMPLE));
  assert.match(vtt, /^WEBVTT/);
  assert.match(vtt, /00:00:00\.000 --> 00:00:03\.000/);
});
