/** Tiny DOM helpers. No styling, no framework: only structure and semantics. */

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === 'class') {
        el.className = value;
      } else if (key === 'dataset') {
        Object.assign(el.dataset, value);
      } else if (key === 'on') {
        for (const [eventName, handler] of Object.entries(value)) {
          if (typeof handler === 'function') el.addEventListener(eventName, handler);
        }
      } else if (key === 'style' && typeof value === 'object') {
        Object.assign(el.style, value);
      } else if (key in el && key !== 'list') {
        try {
          el[key] = value;
        } catch (error) {
          el.setAttribute(key, value === true ? '' : String(value));
        }
      } else {
        el.setAttribute(key, value === true ? '' : String(value));
      }
    }
  }
  appendAll(el, children);
  return el;
}

/**
 * Text children are wrapped in an inline `dir="auto"` span, so the text itself
 * keeps its own reading direction (English copy keeps its punctuation at the end,
 * Persian copy reads right-to-left) while the block around it keeps the shell
 * direction for alignment, list markers and table cells.
 */
const NO_BIDI_WRAP_TAGS = new Set(['OPTION', 'OPTGROUP', 'SELECT', 'TEXTAREA', 'SCRIPT', 'STYLE']);

function needsBidiSpan(parent) {
  if (!parent || !parent.tagName) return false;
  if (NO_BIDI_WRAP_TAGS.has(parent.tagName)) return false;
  // An explicit direction belongs to the parent; never override it.
  return !parent.hasAttribute('dir');
}

export function appendAll(parent, children) {
  const wrap = needsBidiSpan(parent);
  // Consecutive strings are merged first, so a sentence built from several parts
  // ("A" + " · " + "B") keeps its order instead of becoming separate runs that
  // an RTL container lays out right-to-left.
  const grouped = [];
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false || child === '') continue;
    const last = grouped[grouped.length - 1];
    if (typeof child !== 'object' && typeof last !== 'object' && last !== undefined) {
      grouped[grouped.length - 1] = String(last) + String(child);
    } else {
      grouped.push(child);
    }
  }
  for (const child of grouped) {
    if (child instanceof Node) {
      parent.appendChild(child);
    } else if (wrap) {
      parent.appendChild(h('span', { class: 'bidi-text', dir: 'auto' }, String(child)));
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }
  return parent;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

export function badge(text, kind = 'neutral') {
  return h('span', { class: `badge badge--${kind}` }, text);
}

export function block(title, note, ...children) {
  const el = h('section', { class: 'block' }, h('h2', {}, title));
  if (note) el.appendChild(h('p', { class: 'section-note' }, note));
  appendAll(el, children);
  return el;
}

export function fieldsetBlock(legend, ...children) {
  const el = h('fieldset', { class: 'fieldset' }, h('legend', {}, legend));
  appendAll(el, children);
  return el;
}

export function emptyState(text, ...actions) {
  const el = h('div', { class: 'empty-state' }, h('p', {}, text));
  if (actions.length) el.appendChild(h('div', { class: 'button-row' }, ...actions));
  return el;
}

export function definitionList(entries) {
  const dl = h('dl', { class: 'definition-list' });
  for (const [term, value] of entries) {
    if (value === undefined || value === null || value === '') continue;
    dl.appendChild(h('dt', {}, term));
    dl.appendChild(h('dd', {}, value));
  }
  return dl;
}

export function bulletList(items) {
  return h('ul', { class: 'bullet-list' }, items.map((item) => h('li', {}, item)));
}

export const SOURCE_META = {
  demo: { label: 'Demo data', kind: 'demo' },
  unsupported: { label: 'Unsupported', kind: 'unsupported' },
  local: { label: 'Recorded locally', kind: 'local' },
  confirmed: { label: 'Confirmed', kind: 'confirmed' },
  prediction: { label: 'Prediction', kind: 'prediction' },
  reference: { label: 'Reference data', kind: 'local' }
};

export function sourceBadge(source, labelOverride) {
  const entry = SOURCE_META[source] || SOURCE_META.demo;
  return badge(labelOverride || entry.label, entry.kind);
}
