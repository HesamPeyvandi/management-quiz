import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { QUESTIONS } from '../src/data/questions.js';
import { MAJORS } from '../src/data/majors.js';
import { SCALE } from '../src/data/scale.js';
import { INTRO, WEAK_MESSAGE, TECH_VS_IS } from '../src/data/texts.js';
import { scoreMajors, rank, interpret, levelFor, isValidAnswer } from '../src/logic/scoring.js';
import { createOrder } from '../src/logic/order.js';

const source = readFileSync(new URL('../docs/quiz-source.md', import.meta.url), 'utf8');
const answersWith = (raws) => {
  // توزیع امتیاز خام هر گرایش میان پنج سؤال آن
  const out = {};
  for (const m of MAJORS) {
    let left = (raws[m.id] ?? 5) - 5;
    for (const q of QUESTIONS.filter((x) => x.major === m.id)) {
      const add = Math.min(4, left);
      out[q.id] = 1 + add;
      left -= add;
    }
  }
  return out;
};
const run = (raws) => {
  const ranked = rank(scoreMajors(answersWith(raws), QUESTIONS, MAJORS));
  return { ranked, info: interpret(ranked) };
};

test('35 unique questions, five per major, text identical to the source', () => {
  assert.equal(QUESTIONS.length, 35);
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, 35);
  for (const m of MAJORS) assert.equal(QUESTIONS.filter((q) => q.major === m.id).length, 5);
  for (const q of QUESTIONS) {
    assert.ok(source.includes(`| ${q.id} | ${q.text} |`), q.id);
    assert.equal(q.major, q.id[0]);
  }
});

test('other content comes from the source', () => {
  const all = [...SCALE.map((s) => s.label), ...INTRO, WEAK_MESSAGE, ...TECH_VS_IS,
    ...MAJORS.flatMap((m) => [m.name, m.description, m.activities])];
  for (const t of all) assert.ok(source.includes(t), t);
  assert.equal(TECH_VS_IS.length, 2);
});

test('only integers 1..5 are accepted', () => {
  for (const v of [1, 2, 3, 4, 5]) assert.ok(isValidAnswer(v));
  for (const v of [0, 6, 2.5, '3', undefined]) assert.ok(!isValidAnswer(v));
  assert.throws(() => scoreMajors({}, QUESTIONS, MAJORS));
});

test('every raw score maps correctly for every major', () => {
  for (const m of MAJORS) {
    for (let raw = 5; raw <= 25; raw += 1) {
      const r = scoreMajors(answersWith({ [m.id]: raw }), QUESTIONS, MAJORS);
      for (const x of r) assert.equal(x.score, x.id === m.id ? (raw - 5) * 5 : 0);
    }
  }
});

test('level boundaries', () => {
  const cases = { 0: 'بسیار کم', 24: 'بسیار کم', 25: 'نسبتاً کم', 49: 'نسبتاً کم', 50: 'متوسط', 74: 'متوسط', 75: 'زیاد', 100: 'زیاد' };
  for (const [score, level] of Object.entries(cases)) assert.equal(levelFor(Number(score)), `علاقه ${level}`);
});

test('gap rules', () => {
  assert.equal(run({ S: 20, F: 20 }).info.gap, 'combined');
  assert.equal(run({ S: 20, F: 19 }).info.gap, 'combined');
  assert.equal(run({ S: 20, F: 18 }).info.gap, 'slight');
  assert.equal(run({ S: 20, F: 17 }).info.gap, 'clear');
});

test('ties share a rank and are never dropped', () => {
  const { ranked, info } = run({ S: 22, F: 20, M: 18, O: 18 });
  assert.deepEqual(ranked.slice(0, 4).map((r) => r.rank), [1, 2, 3, 3]);
  assert.equal(info.featured.length, 4);
  assert.equal(run({ S: 20, F: 20, M: 20 }).info.combined.length, 3);
  assert.equal(run({ S: 20, F: 19, M: 19 }).info.combined.length, 3);
});

test('weak result below 50', () => {
  assert.equal(run({ S: 14 }).info.weak, true); // 45
  assert.equal(run({ S: 15 }).info.weak, false); // 50
});

test('random order is complete and never repeats a major back to back', () => {
  const seen = new Set();
  for (let i = 0; i < 5000; i += 1) {
    const order = createOrder(QUESTIONS);
    assert.equal(new Set(order).size, 35);
    for (let j = 1; j < 35; j += 1) assert.notEqual(order[j][0], order[j - 1][0]);
    seen.add(order.join());
  }
  assert.ok(seen.size > 4900);
});
