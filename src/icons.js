/**
 * Simple line icons used as button backgrounds. They are generic drawings, not
 * official brand marks: replace a value here with an approved logo when one exists.
 */
const svg = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;

export const ICONS = {
  playstation: svg('<path d="M7 9h10a4 4 0 0 1 3.6 5.7l-1.3 2.6a2 2 0 0 1-3.4.2L14 15h-4l-1.9 2.5a2 2 0 0 1-3.4-.2l-1.3-2.6A4 4 0 0 1 7 9z"/><path d="M8 11.5v3M6.5 13h3"/>'),
  xbox: svg('<circle cx="12" cy="12" r="9"/><path d="M6.5 6.5c3 2.5 3 8.5 0 11M17.5 6.5c-3 2.5-3 8.5 0 11"/>'),
  camera: svg('<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7l1.5-2h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/>'),
  tv: svg('<rect x="2" y="5" width="20" height="13" rx="2"/><path d="M8 21h8"/>'),
  monitor: svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'),
  link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  key: svg('<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M18 12v3M21 12v2"/>'),
  game: svg('<path d="M4 9h16v8H4z"/><path d="M8 11v4M6 13h4"/><circle cx="16" cy="13" r="1"/>'),
  setup: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
  live: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'),
  stop: svg('<rect x="7" y="7" width="10" height="10" rx="2"/>')
};
