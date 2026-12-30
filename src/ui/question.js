import { SCALE } from '../data/scale.js';
import { h, fa, restartButton } from './dom.js';

export function questionView({ question, order, index, answers, fromReview, onAnswer, onPrev, onNext, onRestart }) {
  const total = order.length;
  const last = index === total - 1;
  const answered = () => order.filter((id) => answers[id]).length;
  const allDone = () => answered() === total;

  const count = h('span', { class: 'muted' });
  const ticks = order.map((id, i) => h('i', { class: i === index ? 'now' : '' }));
  const bar = h('div', { class: 'ticks', role: 'progressbar', 'aria-label': 'پیشرفت آزمون', 'aria-valuemin': '0', 'aria-valuemax': String(total) }, ticks);

  const next = h('button', { type: 'submit', class: 'btn primary' },
    fromReview ? 'بازگشت به مرور' : last ? 'مرور پاسخ‌ها' : 'سؤال بعدی');

  const refresh = () => {
    const n = answered();
    count.textContent = `${fa(n)} پاسخ از ${fa(total)}`;
    bar.setAttribute('aria-valuenow', String(n));
    order.forEach((id, i) => ticks[i].classList.toggle('done', Boolean(answers[id])));
    next.disabled = !answers[question.id] || (fromReview && !allDone());
  };

  const options = SCALE.map((s) =>
    h('label', { class: 'option' },
      h('input', {
        type: 'radio',
        name: 'answer',
        value: String(s.value),
        checked: answers[question.id] === s.value,
        onchange: () => {
          onAnswer(question.id, s.value);
          refresh();
        },
      }),
      h('span', { class: 'num' }, fa(s.value)),
      h('span', {}, s.label)));

  refresh();

  return h('section', { class: 'card' },
    h('div', { class: 'progress-head' },
      h('strong', {}, `سؤال ${fa(index + 1)} از ${fa(total)}`),
      count),
    bar,
    h('form', {
      onsubmit: (e) => {
        e.preventDefault();
        if (!next.disabled) onNext();
      },
    },
      h('fieldset', { class: 'enter' },
        h('legend', { tabindex: '-1' }, question.text),
        options),
      h('div', { class: 'actions spread' },
        h('button', { type: 'button', class: 'btn', onclick: onPrev, disabled: index === 0 }, 'سؤال قبلی'),
        next)),
    h('div', { class: 'foot' }, restartButton(onRestart)),
  );
}
