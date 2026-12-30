import { INTRO, TITLE } from '../data/texts.js';
import { SCALE } from '../data/scale.js';
import { MAJORS } from '../data/majors.js';
import { h, fa } from './dom.js';

export function introView({ onStart }) {
  const [welcome, ...rest] = INTRO;
  return h('section', { class: 'card intro' },
    h('h1', { tabindex: '-1' }, TITLE),
    h('p', { class: 'lead' }, welcome),
    rest.map((p) => h('p', {}, p)),
    h('h2', {}, 'گرایش‌های مورد بررسی'),
    h('ul', { class: 'chips' }, MAJORS.map((m) => h('li', {}, m.name))),
    h('h2', {}, 'مقیاس پاسخ‌دهی'),
    h('ul', { class: 'scale' },
      SCALE.map((s) => h('li', {}, h('span', { class: 'num' }, fa(s.value)), h('span', {}, s.label)))),
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'btn primary', onclick: onStart }, 'شروع آزمون')),
    h('p', { class: 'note' }, 'بدون ثبت‌نام. پاسخ‌ها فقط در مرورگر شما می‌مانند و به هیچ سروری فرستاده نمی‌شوند.'),
  );
}
