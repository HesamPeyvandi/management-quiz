import { SCALE } from '../data/scale.js';
import { h, fa, restartButton } from './dom.js';

export function reviewView({ questions, order, answers, onEdit, onBack, onSubmit, onRestart }) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  return h('section', { class: 'card' },
    h('h1', { tabindex: '-1' }, 'مرور پاسخ‌ها'),
    h('p', {}, 'برای تغییر هر پاسخ، روی آن بزنید. وقتی مطمئن شدید، پایین صفحه نتیجه را ببینید.'),
    h('ol', { class: 'review' },
      order.map((id, i) =>
        h('li', {},
          h('button', { type: 'button', onclick: () => onEdit(i) },
            h('span', { class: 'num' }, fa(i + 1)),
            h('span', { class: 'q' }, byId.get(id).text),
            h('span', { class: 'a' }, `${fa(answers[id])} · ${SCALE[answers[id] - 1].label}`))))),
    h('div', { class: 'actions spread' },
      h('button', { type: 'button', class: 'btn', onclick: onBack }, 'سؤال قبلی'),
      h('button', { type: 'button', class: 'btn primary', onclick: onSubmit }, 'تأیید و مشاهده نتیجه')),
    h('div', { class: 'foot' }, restartButton(onRestart)),
  );
}
