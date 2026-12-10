/** Reusable panels: status, AI responses, dialogue, uploads, dialogs, notices. */
import { h, badge, sourceBadge, emptyState, definitionList, appendAll } from './dom.js';
import { button, buttonRow } from './formControls.js';
import { modeLabel, languageLabel, languageDirection, platformLabel } from '../data/catalog.js';

export const STATUS_KINDS = {
  Ready: 'ready',
  Running: 'running',
  Paused: 'paused',
  Error: 'error',
  Unsupported: 'unsupported'
};

export function statusIndicator({ status, source, value, detail }) {
  const kind = STATUS_KINDS[status] || 'ready';
  const parts = [badge(status, kind)];
  if (source && source !== 'unsupported') parts.push(sourceBadge(source));
  if (value !== undefined && value !== null) parts.push(h('span', { class: 'muted' }, value));
  const wrapper = h('span', { class: 'status-indicator' }, parts);
  if (detail) wrapper.title = detail;
  return wrapper;
}

function formatDuration(seconds) {
  const total = Math.max(0, Math.round(seconds || 0));
  const minutes = Math.floor(total / 60);
  return `${minutes}m ${String(total % 60).padStart(2, '0')}s`;
}

export function demoNote(text) {
  return h(
    'p',
    { class: 'demo-note' },
    badge('Demo', 'demo'),
    h('span', {}, text)
  );
}

export function unsupportedNote(text) {
  return h(
    'p',
    { class: 'demo-note' },
    badge('Unsupported', 'unsupported'),
    h('span', {}, text)
  );
}

/**
 * A structured AI response. `source` declares where the content came from:
 * demo fixture, unsupported service, recorded local data or analytic prediction.
 */
export function aiResponse({ title, source = 'demo', body, items, footer, tone }) {
  const wrapper = h('div', { class: tone ? `ai-response ai-response--${tone}` : 'ai-response' });
  const header = h('div', { class: 'ai-response__header' });
  if (title) header.appendChild(h('h4', {}, title));
  header.appendChild(sourceBadge(source));
  wrapper.appendChild(header);
  if (body) wrapper.appendChild(h('p', {}, body));
  if (items && items.length) {
    wrapper.appendChild(
      h(
        'ul',
        { class: 'bullet-list' },
        items.map((item) => h('li', {}, item))
      )
    );
  }
  if (footer) wrapper.appendChild(h('div', { class: 'ai-response__footer' }, footer));
  return wrapper;
}

export function dialogueSegment({ segment, correction, actions }) {
  const editing = correction && correction.segmentId === segment.id;
  const wrapper = h('li', { class: 'dialogue-segment' });
  const sourceDir = languageDirection(segment.sourceLanguage);
  const targetDir = languageDirection(segment.targetLanguage);

  wrapper.appendChild(
    h(
      'div',
      { class: 'dialogue-segment__header' },
      h('strong', {}, segment.speaker),
      h('span', { class: 'muted' }, `${segment.sourceLanguage} → ${segment.targetLanguage}`),
      segment.translationStatus === 'demo'
        ? badge('Demo translation', 'demo')
        : segment.translationStatus === 'corrected'
          ? badge('Corrected', 'confirmed')
          : badge('No demo translation', 'unsupported')
    )
  );

  wrapper.appendChild(
    h(
      'p',
      { class: 'dialogue-segment__original bidi-text', dir: sourceDir, lang: segment.sourceLanguage },
      segment.original
    )
  );
  wrapper.appendChild(
    h(
      'p',
      {
        class: 'dialogue-segment__translation bidi-text',
        dir: targetDir,
        lang: segment.targetLanguage
      },
      segment.translation || 'Translation unavailable in demo mode for this target language.'
    )
  );

  wrapper.appendChild(
    h(
      'div',
      { class: 'dialogue-segment__meta' },
      h('span', { class: 'muted' }, `Audio: ${segment.audioStatus}`),
      segment.detectedSource
        ? h('span', { class: 'muted' }, ` · Source detected: English (demo)`)
        : null
    )
  );

  if (actions) {
    if (editing) {
      const area = h('textarea', {
        id: `correction-${segment.id}`,
        rows: 2,
        dir: 'auto',
        lang: segment.targetLanguage
      });
      area.value = correction.text;
      area.addEventListener('input', (event) =>
        actions.setCorrectionText(event.target.value)
      );
      wrapper.appendChild(
        h(
          'div',
          { class: 'correction' },
          h('label', { for: `correction-${segment.id}` }, 'Correct the translation'),
          area,
          correction.error
            ? h('p', { class: 'error', role: 'alert' }, correction.error)
            : null,
          buttonRow([
            button({
              label: 'Save correction',
              variant: 'primary',
              onClick: () => actions.saveCorrection()
            }),
            button({ label: 'Cancel', onClick: () => actions.cancelCorrection() })
          ])
        )
      );
    } else {
      wrapper.appendChild(
        button({
          label: 'Correct translation',
          onClick: () => actions.startCorrection(segment.id, segment.translation || '')
        })
      );
    }
  }

  return wrapper;
}

export function toolPanel({ id, title, description, onClose, children }) {
  return h(
    'section',
    { id, class: 'tool-panel', 'aria-label': title },
    h(
      'div',
      { class: 'tool-panel__header' },
      h('div', {}, h('h3', {}, title), description ? h('p', { class: 'section-note' }, description) : null),
      onClose ? button({ label: 'Close panel', onClick: onClose }) : null
    ),
    h('div', { class: 'tool-panel__body' }, children)
  );
}

export function imageUploader({ id, label, image, onSelect, onClear, error, hint, disabled }) {
  const input = h('input', {
    id,
    type: 'file',
    accept: 'image/*',
    disabled
  });
  input.addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onSelect({ error: 'Choose an image file.' });
      return;
    }
    const url = URL.createObjectURL(file);
    onSelect({ name: file.name, url, error: null });
  });

  const wrapper = h('div', { class: 'image-uploader' });
  wrapper.appendChild(h('label', { for: id }, label));
  wrapper.appendChild(input);
  if (hint) wrapper.appendChild(h('p', { class: 'hint' }, hint));
  if (error) wrapper.appendChild(h('p', { class: 'error', role: 'alert' }, error));

  if (image) {
    wrapper.appendChild(
      h(
        'figure',
        { class: 'image-preview' },
        h('img', { src: image.url, alt: `Preview of ${image.name}`, class: 'image-preview__img' }),
        h('figcaption', {}, image.name)
      )
    );
    wrapper.appendChild(button({ label: 'Remove image', onClick: onClear }));
  } else {
    wrapper.appendChild(h('p', { class: 'empty-state' }, 'No image selected yet.'));
  }

  return wrapper;
}

export function sessionSummary({ session, actions }) {
  return h(
    'article',
    { class: 'session-summary' },
    h(
      'header',
      { class: 'session-summary__header' },
      h('h3', {}, session.gameTitle),
      sourceBadge(session.source || 'local')
    ),
    definitionList([
      ['Started', new Date(session.startedAt).toLocaleString()],
      [
        'Language pair',
        `${session.sourceLanguage === 'auto' ? 'Auto-detect' : languageLabel(session.sourceLanguage)} → ${languageLabel(session.targetLanguage)}`
      ],
      ['Mode', modeLabel(session.mode)],
      ['Platform', session.platform ? platformLabel(session.platform) : 'Not recorded'],
      ['Dialogue segments', String(session.segmentCount)],
      ['Recorded length', formatDuration(session.durationSeconds)]
    ]),
    session.summary && session.summary.length
      ? h('ul', { class: 'bullet-list' }, session.summary.map((line) => h('li', {}, line)))
      : null,
    session.segments && session.segments.length
      ? null
      : h(
          'p',
          { class: 'hint' },
          'This session stored no dialogue snapshots, so resuming it shows an empty dialogue panel.'
        ),
    h(
      'p',
      { class: 'hint' },
      'Recorded by this app on this device. Game progress and story notes are not read from the game.'
    ),
    actions
      ? buttonRow([
          button({
            label: 'Continue this game in Live Studio',
            onClick: () => actions.resumeSession(session.id)
          })
        ])
      : null
  );
}

export function noticeBar(notice, onDismiss) {
  if (!notice) return null;
  return h(
    'div',
    {
      class: `notice notice--${notice.kind || 'info'}`,
      role: notice.kind === 'error' ? 'alert' : 'status'
    },
    h('span', {}, notice.text),
    onDismiss ? button({ label: 'Dismiss', onClick: onDismiss }) : null
  );
}

let activeDialogClose = null;

/** Closes any open confirmation dialog, e.g. when the route changes. */
export function closeActiveDialog() {
  const close = activeDialogClose;
  activeDialogClose = null;
  if (close) close();
}

export function confirmationDialog({
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel
}) {
  const root = document.getElementById('dialog-root');
  if (!root) return null;

  function close(callback) {
    activeDialogClose = null;
    document.removeEventListener('keydown', onKeyDown);
    root.replaceChildren();
    if (callback) callback();
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close(onCancel);
    }
  }

  const confirmButton = button({
    label: confirmLabel,
    variant: 'destructive',
    onClick: () => close(onConfirm)
  });

  const dialog = h(
    'div',
    { class: 'dialog-backdrop' },
    h(
      'div',
      { class: 'dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('h2', {}, title),
      h('p', {}, message),
      h(
        'div',
        { class: 'button-row' },
        button({ label: cancelLabel, onClick: () => close(onCancel) }),
        confirmButton
      )
    )
  );

  document.addEventListener('keydown', onKeyDown);
  root.replaceChildren(dialog);
  activeDialogClose = () => close();
  confirmButton.focus();
  return dialog;
}

export function statusTable(rows) {
  return h(
    'table',
    { class: 'status-table' },
    h(
      'thead',
      {},
      h(
        'tr',
        {},
        h('th', { scope: 'col' }, 'Check'),
        h('th', { scope: 'col' }, 'Status'),
        h('th', { scope: 'col' }, 'Details')
      )
    ),
    h(
      'tbody',
      {},
      rows.map((row) =>
        h(
          'tr',
          {},
          h('th', { scope: 'row' }, row.label),
          h('td', {}, statusIndicator({ status: row.status, source: row.source, value: row.value })),
          h('td', { class: 'muted' }, row.detail)
        )
      )
    )
  );
}

export function keyValueList(title, items, emptyText) {
  const wrapper = h('div', { class: 'kv' });
  if (title) wrapper.appendChild(h('h4', {}, title));
  if (!items || !items.length) {
    wrapper.appendChild(emptyState(emptyText || 'Nothing recorded yet.'));
  } else {
    wrapper.appendChild(h('ul', { class: 'bullet-list' }, items.map((item) => h('li', {}, item))));
  }
  return wrapper;
}

/**
 * Expandable section. Open state is kept in component memory so a re-render (the
 * demo engine ticks every few seconds) does not collapse a panel the user opened.
 */
const openSections = new Map();

export function accordion({ id, title, summary, children, open = false }) {
  const details = h('details', {
    class: 'disclosure',
    id,
    open: openSections.has(id) ? openSections.get(id) : open || null
  });
  details.addEventListener('toggle', () => openSections.set(id, details.open));
  details.appendChild(
    h(
      'summary',
      {},
      h('span', { class: 'disclosure__title' }, title),
      summary ? h('span', { class: 'disclosure__summary' }, summary) : null
    )
  );
  appendAll(details, [children]);
  return details;
}
