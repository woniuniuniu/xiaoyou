// The hold bridges gaps between pointer samples. As soon as the user resumes
// typing we only wait for the end of the actual movement, not the full hold.
export function padInUse(now: number, lastPointer: number, lastKey: number): boolean {
  return now - lastPointer < (lastKey >= lastPointer ? 0.18 : 0.62);
}

export function typingPaw(
  onPad: boolean, now: number, leftAt: number, rightAt: number, keyX: number,
): 'L' | 'R' {
  if (onPad) return 'R';
  // Alternate through a run of letters, even if all keys are on one side.
  if (now - Math.max(leftAt, rightAt) < 0.48) return leftAt > rightAt ? 'R' : 'L';
  return keyX < -0.1 ? 'L' : 'R';
}

const controls: Record<string, number> = {
  Space: 32, Enter: 13, NumpadEnter: 13, Backspace: 8, Escape: 27, Tab: 9, Delete: 46,
  ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40,
  Comma: 188, Period: 190, Slash: 191, Semicolon: 186, Quote: 222, Backquote: 192,
  Minus: 189, Equal: 187, BracketLeft: 219, BracketRight: 221, Backslash: 220,
};

// During IME composition, key may be "Process" and keyCode may be 229 for
// every letter. Physical code is stable through composition and release.
export function physicalKey(e: Pick<KeyboardEvent, 'code' | 'keyCode'>): number {
  if (/^Key[A-Z]$/.test(e.code)) return e.code.charCodeAt(3);
  if (/^Digit[0-9]$/.test(e.code)) return e.code.charCodeAt(5);
  return controls[e.code] ?? (e.keyCode === 229 ? 0 : e.keyCode);
}

// Some WebViews report only composition updates. Never read the composed text.
// Coalesce an update with its preceding keydown to avoid a second paw stroke.
export function bindTyping(source: Window, stroke: (event?: KeyboardEvent) => void) {
  let lastKeyAt = -Infinity;
  source.addEventListener('keydown', (event) => {
    lastKeyAt = performance.now();
    stroke(event);
  }, true);
  source.addEventListener('compositionupdate', () => {
    if (performance.now() - lastKeyAt >= 50) stroke();
  }, true);
}
