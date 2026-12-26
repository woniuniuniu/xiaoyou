const icons: Record<string, string> = {
  film: '<rect x="2" y="6" rx="3" width="14" height="12"/><path d="m16 10 5-3v10l-5-3"/>',
  play: '<path d="m7 4 13 8-13 8Z" fill="currentColor"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  replay: '<path d="M4 4v6h6M4 10a8.4 8.4 0 1 1 1.4 7"/>',
  keyboard: '<rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M5.5 9h.1m4.2 0h.1m4.2 0h.1m4.2 0h.1M5.5 12h.1m4.2 0h.1m4.2 0h.1m4.2 0h.1M8 15h8"/>',
  frame: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 9h18M10 17l7-5m-4 0h4v4"/>',
  glass: '<path d="M12 2C9 6 4.6 10.1 4.6 14a7.4 7.4 0 0 0 14.8 0C19.4 10.1 15 6 12 2Z"/><path d="M8 14a4 4 0 0 0 3 3.9"/>',
  moon: '<path d="M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z"/><path d="M17 3v6m-3-3h6"/>',
  priority: '<path d="M5 21V4c5-5 9 4 15 0v11c-6 4-10-5-15 0"/>',
  daily: '<path d="m14 2 4 4-4 4M18 6H8a5 5 0 0 0-5 5m7 11-4-4 4-4m-4 4h10a5 5 0 0 0 5-5"/>',
  laptop: '<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M2 19h20M10 14h4"/>',
  steps: '<path d="M9 5h12M9 12h12M9 19h12M2 5l1 1 2-2M2 12l1 1 2-2M2 19l1 1 2-2"/>',
  today: '<circle cx="12" cy="12" r="4.8"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20m0-16-1.5 1.5m-13 13L4 20"/>',
  future: '<rect x="3" y="4.5" width="18" height="16.5" rx="4"/><path d="M3 10h18M8 2v5m8-5v5M8 14h1m3 0h1m3 0h.1M8 17.5h1m3 0h1"/>',
  done: '<circle cx="12" cy="12" r="9.4"/><path d="m7.8 12 2.9 2.9 5.8-6"/>',
  pantry: '<path d="M2 12h20l-1.7 5.8A3 3 0 0 1 17.4 20H6.6a3 3 0 0 1-2.9-2.2zM4 12a4 4 0 0 1 4-4 4.3 4.3 0 0 1 8 0 4 4 0 0 1 4 4M10 16h4"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  walk: '<path d="M3.6 11 3 4.5Q3 3 4.4 3.8l4 2.6a15 15 0 0 1 7.2 0l4-2.6Q21 3 21 4.5l-.6 6.5C24 24 0 24 3.6 11Z"/><g class="eyes"><path d="M7.7 11.8v1.7m8.6-1.7v1.7"/></g><path d="M11 14.4h2l-1 .9Z" stroke-width="1.1" fill="currentColor"/>',
  big: '<ellipse cx="12" cy="6" rx="8.7" ry="3.6"/><path d="M3.3 6v11.3c0 4.9 17.4 4.9 17.4 0V6M10 6h4"/><path d="M8.5 14c1.8-2.5 4-2.5 6-.5l2-1v4l-2-1q-3.2 2.6-6-1.5" fill="currentColor" stroke="none"/>',
  small:
    '<g transform="rotate(26 12 12)"><path d="M8.3 2h7.4l-.6 4.2v11.6l.6 4.2H8.3l.6-4.2V6.2ZM9 6h6M9 18h6"/><path d="M12 10v4" stroke-width="2.6"/></g>',
  settings:
    '<path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
  fold: '<path d="M5 12H19"/>',
  plus: '<path d="M5 12H19M12 5V19"/>',
  brain: '<path d="M9.5 4Q10 12 17 13Q10 14 9.5 21Q8 14 2 13Q8 12 9.5 4ZM18 2v6m-3-3h6"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
  pin: '<path d="M6 3h12l-2 3v5l3 4H5l3-4V6zM12 15v6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
};
export const icon = (key: string) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true">${icons[key]}</svg>`;
export function food(big: boolean) {
  return `<svg width="29" height="29" viewBox="0 0 40 40" aria-hidden="true">${
    big
      ? `
 <g transform="rotate(-9 20 20)"><path fill="#819199" d="M4 13h32v18c-1 7-31 7-32 0Z"/><path fill="#ff9d64" d="M4 14h32v14c-1 7-31 7-32 0Z"/>
 <path fill="#fff2ce" d="M11 24q7-8 14-1l5-3v9l-5-3q-7 7-14-2"/><circle cx="16" cy="24" r="1.2" fill="#b25936"/>
 <ellipse cx="20" cy="13" rx="16" ry="5.8" fill="#dfe4da" stroke="#99a6a1"/><ellipse cx="20" cy="13" rx="12" ry="3.6" fill="#abb7b1"/>
 <ellipse cx="24" cy="11" rx="5" ry="2.9" fill="none" stroke="#fffce6" stroke-width="2"/></g>`
      : `
 <g transform="rotate(29 20 20)"><path fill="#47b89b" d="M13 2h14l-1 7v22l1 7H13l1-7V9Z"/><path fill="#a0ead1" d="M14 8h12v23H14Z"/>
 <path fill="#fffdf1" d="M20 16c-7-6-9 4 0 9 9-5 7-15 0-9"/><path stroke="#fffdf1" d="M14 6h12m-12 28h12"/></g>`
  }</svg>`;
}
