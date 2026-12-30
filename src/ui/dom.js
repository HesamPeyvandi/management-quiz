const fmt = new Intl.NumberFormat('fa-IR', { useGrouping: false });
export const fa = (n) => fmt.format(n);

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.flat().filter((c) => c !== false && c != null));
  return el;
}

// دکمهٔ شروع مجدد با تأیید دومرحله‌ای، تا پاسخ‌ها اتفاقی پاک نشوند.
export function restartButton(onRestart, label = 'شروع مجدد', cls = 'btn quiet') {
  let armed = false;
  let timer;
  const button = h('button', {
    type: 'button',
    class: cls,
    onclick: () => {
      if (armed) return onRestart();
      armed = true;
      button.textContent = 'پاسخ‌ها پاک شوند؟ دوباره بزنید';
      timer = setTimeout(() => {
        armed = false;
        button.textContent = label;
      }, 4000);
    },
  }, label);
  return button;
}
