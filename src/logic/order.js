// ترتیب تصادفی که هیچ‌گاه دو سؤال از یک گرایش را پشت سر هم نمی‌آورد:
// پنج دور ساخته می‌شود و هر دور از هر گرایش دقیقاً یک سؤال دارد.
function shuffle(list, random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createOrder(questions, random = Math.random) {
  const groups = new Map();
  for (const q of questions) groups.set(q.major, [...(groups.get(q.major) ?? []), q]);
  const queues = new Map([...groups].map(([k, v]) => [k, shuffle(v, random)]));
  const order = [];
  let previous = null;
  while (order.length < questions.length) {
    const round = shuffle([...queues.keys()].filter((k) => queues.get(k).length), random);
    if (round.length > 1 && round[0] === previous) round.push(round.shift());
    for (const major of round) order.push(queues.get(major).pop().id);
    previous = round.at(-1);
  }
  return order;
}
