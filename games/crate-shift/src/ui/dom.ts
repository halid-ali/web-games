/** Creates an element with its class, text and children. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: { class?: string; text?: string; html?: string; label?: string } = {},
  ...children: (HTMLElement | SVGElement)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (props.class) el.className = props.class;
  if (props.text !== undefined) el.textContent = props.text;
  // Only ever used with our own static icons and generated thumbnails.
  if (props.html !== undefined) el.innerHTML = props.html;
  if (props.label) el.setAttribute('aria-label', props.label);
  el.append(...children);
  return el;
}

export function button(cls: string, icon: string, text: string): HTMLButtonElement {
  const b = h('button', { class: cls, html: icon });
  b.type = 'button';
  b.append(h('span', { text }));
  return b;
}
