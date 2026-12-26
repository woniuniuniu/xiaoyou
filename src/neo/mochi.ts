// Shared linework for the large illustration, toolbar and quick menu.
const face = (smile = false) => `<g class="cat-lines">
  <path fill="#fffefa" d="M9 63C8 51 11 45 14 40L16 14Q17 7 24 11L42 23Q55 19 69 23L88 11Q95 8 95 16L97 41C109 58 106 78 90 84Q57 98 24 85Q10 80 9 63Z"/>
  <path fill="#ffc953" d="M69 23L88 11Q95 8 95 16L97 41Q80 44 69 23Z"/>
  <path fill="#ffc953" d="M14 40L16 14Q17 7 24 11L42 23Q33 39 14 40Z"/>
  <path fill="#fe9470" d="M20 28L21 17 30 23ZM81 23L90 17 91 29Z"/>
  <path fill="#26342a" d="M56 24Q52 8 71 7Q71 22 56 24"/>
  <path fill="#89bf2e" d="M56 24Q39 26 40 12Q55 12 56 24"/>
  <g class="poppy">
    <g class="blink">${smile ?
      '<path stroke="currentColor" stroke-width="3.2" fill="none" stroke-linecap="round" d="M29 55q5-8 10 0m33 0q5-8 10 0"/>' :
      '<g fill="#1f2026"><ellipse cx="34" cy="53" rx="4.6" ry="6.8"/><ellipse cx="77" cy="53" rx="4.6" ry="6.8"/></g>'}
    </g>
    <path fill="#202027" d="M52 56Q55 55 59 56L56 59H55Z"/>
    <path stroke="#202027" stroke-width="1.85" fill="none" stroke-linecap="round" d="M49 60Q52 64 55.5 59Q59 64 62 60"/>
    <g fill="#ffac8b"><ellipse cx="24" cy="62" rx="6" ry="3"/><ellipse cx="87" cy="62" rx="6" ry="3"/></g>
  </g></g>`;
export const avatar = `<svg class="mochi" viewBox="0 0 112 99" aria-hidden="true">${face()}</svg>`;
export function meadow(smile: boolean) {
  return `<svg class="meadow" aria-hidden="true" viewBox="0 0 312 154">
    <defs>
      <linearGradient id="sky" x2=".25" y2="1"><stop stop-color="#a6dfff"/><stop offset="1" stop-color="#d6faf0"/></linearGradient>
      <linearGradient id="hill" x2=".85" y2=".5"><stop stop-color="#edff64"/><stop offset="1" stop-color="#bbef4f"/></linearGradient>
    </defs>
    <g class="sky">
      <path d="M82 85a71 71 0 1 1 142 0v34H82Z" fill="url(#sky)"/>
      <circle cx="206" cy="47" r="33" fill="#ffcc39"/>
      <path fill="#9b8aff" d="M36 108Q65 32 121 98L130 123H42Z"/>
      <path fill="#4c69ff" d="M171 102Q256 5 288 114L269 127H168Z"/>
      <path fill="#ff794b" d="M209 109Q244 58 275 79Q298 95 287 121Z"/>
      <path fill="#65d7bd" d="M28 130Q3 60 85 89Q121 103 166 114Z"/>
      <path fill="#96df58" d="M93 110Q125 27 181 91Q191 110 227 120Z"/>
    </g>
    <g class="peek"><g transform="translate(89 17) scale(1.18)">${face(smile)}</g></g>
    <path fill="url(#hill)" d="M16 121Q26 76 116 99Q158 111 203 98Q274 81 296 121Q303 139 271 139H40Q12 139 16 121"/>
    <path fill="#68d2bd" d="M159 139Q228 95 285 107Q302 113 296 128Q292 139 269 139Z"/>
    <path fill="#526df8" d="M22 135Q51 98 128 134L139 139H39Q27 139 22 135"/>
    <g fill="#fffefa"><ellipse cx="116" cy="101" rx="13" ry="10"/><ellipse cx="193" cy="102" rx="13" ry="10"/></g>
    <path fill="none" stroke="#5e702c" stroke-width="1.6" stroke-linecap="round" d="M71 113l-2-6m6 6 3-4m143 13 4-4m-8 2-1-5"/>
    <path class="twinkle" fill="#23242a" d="M69 29Q70 41 80 42Q70 43 69 55Q67 43 58 42Q68 41 69 29ZM259 36Q260 44 267 45Q260 46 259 54Q258 46 251 45Q258 44 259 36Z"/>
    <circle cx="85" cy="21" r="4" fill="#ff7955"/><circle cx="277" cy="59" r="3.2" fill="#9980ff"/>
  </svg>`;
}
export function snack(big:boolean) {
  return `<svg class="snack" width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">${big ?
    '<g transform="rotate(-12 16 16)"><path d="M3 9h26v15c0 6-26 6-26 0Z" fill="#fa6a43"/><ellipse fill="#ffad68" cx="16" cy="9" rx="13" ry="4"/><path stroke="#bd4022" stroke-width="2.4" stroke-linecap="round" d="M12 9h6"/><path fill="white" d="M9 20q5-7 11-1l3-2v6l-3-2q-6 5-11-1"/></g>':
    '<g transform="rotate(23 16 16)"><path fill="#19b495" d="M9 2h14l-1 4v20l1 4H9l1-4V6Z"/><path stroke="#a2f7ce" stroke-width="2" d="M10 6h12m-12 20h12"/><path fill="white" d="M16 20c-9-6-3-10 0-6 3-4 9 0 0 6"/></g>'}
  </svg>`;
}
