// Centre of the resting eyes in the fixed Neo camera. Both desktop hit testing
// and the embedded canvas supply *unclamped* fractions of the pet's window.
export function notebookGaze(x: number, y: number) {
  const dx = x - .36, dy = .35 - y;
  // A soft angular limit preserves direction even many windows away. A small
  // independent component makes vertical motion legible on wide displays.
  const distance = Math.hypot(.31, dx, dy);
  return {
    x: .77 * dx / distance + .23 * Math.tanh(2 * dx),
    y: .77 * dy / distance + .23 * Math.tanh(2 * dy),
  };
}
