// The widget uses the same cream fur, golden points and jade eyes as the 3D pet.
export const citrus = `<svg aria-hidden="true" viewBox="0 0 32 32">
  <defs><radialGradient id="citron-paint" cx=".35" cy=".28" r=".8"><stop stop-color="#fff792"/><stop offset=".55" stop-color="#f4d335"/><stop offset="1" stop-color="#edac1c"/></radialGradient></defs>
  <path d="M16 10C14 2 22 1 28 1Q26 10 16 10" fill="#508549"/>
  <path d="M15 11Q11 6 8 6" stroke="#756b2d" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M5 14C7 8 12 8 16 9C27 6 32 20 24 27C12 36 0 25 5 14" fill="url(#citron-paint)" stroke="#cf9419" stroke-width=".6"/>
  <ellipse cx="10" cy="14" rx="2.5" ry="1.4" transform="rotate(-33 10 14)" fill="#fff9c8"/>
</svg>`;

export const peek = `<svg aria-hidden="true" viewBox="0 0 140 104" fill="none">
 <defs>
  <radialGradient id="coat" cx=".45" cy=".38" r=".63">
   <stop stop-color="#fffff9"/><stop offset=".61" stop-color="#fffbea"/><stop offset=".86" stop-color="#fff1c8"/><stop offset="1" stop-color="#efcd82"/>
  </radialGradient>
  <linearGradient id="gold" x2=".2" y2="1"><stop stop-color="#ffe994"/><stop offset="1" stop-color="#ffd170"/></linearGradient>
  <linearGradient id="leaf" x2=".7" y2=".8"><stop stop-color="#a5ce63"/><stop offset="1" stop-color="#488750"/></linearGradient>
  <radialGradient id="iris" cx=".5" cy=".9" r=".8"><stop stop-color="#67bd9a"/><stop offset=".76" stop-color="#1d5747"/><stop offset="1" stop-color="#1d3731"/></radialGradient>
  <radialGradient id="blush"><stop stop-color="#ffad82" stop-opacity=".81"/><stop offset="1" stop-color="#ffac89" stop-opacity="0"/></radialGradient>
  <g id="eye"><ellipse cy="1" rx="7.6" ry="8.7" fill="url(#iris)"/><ellipse cy="-.3" rx="5.25" ry="6.5" fill="#203432"/><circle cx="-2.4" cy="-3.7" r="2.3" fill="white"/><circle cx="2" cy="3" r="1" fill="white"/></g>
  <g id="paw"><path d="M-13 1Q-12-11 0-11Q12-11 13 1C15 15-15 15-13 1Z" fill="url(#coat)" stroke="#dba347" stroke-opacity=".32"/><path d="M-4 9Q-5 6-4 5M4 9Q5 6 4 5" stroke="#c49953" stroke-opacity=".55" stroke-linecap="round"/></g>
  <g id="ear"><path d="M29 52Q21 9 31 11Q39 11 58 30" fill="url(#gold)" stroke="#f8d473" stroke-width="1.5"/>
  <path d="M33 41Q29 17 33 18Q37 18 49 32" fill="#f4b485"/></g>
 </defs>
 <path d="M11 37q0 8-7 8 7 0 7 8 0-8 7-8-7 0-7-8M126 23q0 6-6 6 6 0 6 6 0-6 6-6-6 0-6-6" fill="#fffef1"/>
 <circle cx="19" cy="28" r="1.8" fill="#fff"/><circle cx="129" cy="62" r="2.4" fill="#fff" opacity=".86"/>
 <g class="face">
 <use href="#ear"/><use href="#ear" transform="translate(140 0) scale(-1 1)"/>
 <path d="M22 58Q25 21 70 21Q115 21 118 58L122 62L118 64L121 68L117 69Q112 91 70 92Q28 91 23 69L19 68L22 64L18 62Z" fill="url(#coat)" stroke="#eed396" stroke-width="1"/>
 <path d="M32 39Q44 21 70 21Q97 21 108 40C98 48 88 47 80 41Q70 29 60 41Q45 51 32 39" fill="url(#gold)" opacity=".63"/>
 <path d="M64 22Q67 36 71 36Q76 35 78 22M50 25Q54 34 58 33Q60 32 60 22M82 22Q83 33 86 33Q89 35 94 26" fill="#eda939" opacity=".48"/>
 <path d="M69 23Q68 14 60 9" stroke="#688441" stroke-width="2.6" stroke-linecap="round"/>
 <path d="M69 21Q66 2 92 3Q87 21 69 21Z" fill="url(#leaf)"/><path d="M70 20L84 9" stroke="#41813e" stroke-opacity=".55" stroke-width="1.3"/>
 <ellipse cx="38" cy="67" rx="12" ry="6" fill="url(#blush)"/><ellipse cx="102" cy="67" rx="12" ry="6" fill="url(#blush)"/>
 <g class="open-eyes"><use href="#eye" x="48" y="56"/><use href="#eye" x="92" y="56"/></g>
 <path class="smile-eyes" d="M41 59Q48 51 55 59M85 59Q92 51 99 59" stroke="#304136" stroke-width="3" stroke-linecap="round"/>
 <path d="M65 62Q65 59 70 60Q75 59 75 62L70 66Z" fill="#ce775c"/>
 <path d="M70 65Q67 71 63 67M70 65Q73 71 77 67" stroke="#674330" stroke-width="1.65" stroke-linecap="round"/>
 <path d="M31 65L12 63M31 69L14 73M109 65L128 63M109 69L126 73" stroke="#806939" stroke-opacity=".53" stroke-linecap="round" stroke-width="1.1"/>
 </g>
 <g class="mittens"><use href="#paw" x="40" y="90"/><use href="#paw" x="100" y="90"/></g>
</svg>`;

export const emptyNote = `<svg viewBox="0 0 108 78" aria-hidden="true" fill="none">
 <ellipse cx="55" cy="69" rx="36" ry="4.5" fill="#7b8951" opacity=".1"/>
 <g transform="rotate(-12 49 42)"><rect x="26" y="15" width="49" height="49" rx="9" fill="#f1cd6c"/><rect x="26" y="12" width="49" height="49" rx="9" fill="#ffec9a"/></g>
 <g transform="rotate(8 58 42)">
 <rect x="35" y="16" width="48" height="50" rx="8" fill="#cddac6"/>
 <rect x="35" y="13" width="48" height="50" rx="8" fill="#fffef5" stroke="#6f8855" stroke-opacity=".18"/>
 <path stroke="#80a076" stroke-width="4" stroke-linecap="round" d="M46 10v7M71 10v7"/>
 <g fill="#91b18b" transform="translate(59 42)">
 <path d="M-9 3C-9 0-3-6 0-6C3-6 9 0 9 3Q9 9 3 7Q0 6-3 7Q-9 9-9 3"/>
 <ellipse rx="3" ry="3.8" cx="-11" cy="-5" transform="rotate(-24 -11 -5)"/><ellipse rx="3" ry="3.8" cx="11" cy="-5" transform="rotate(24 11 -5)"/>
 <ellipse rx="3" ry="4" cx="-4" cy="-11"/><ellipse rx="3" ry="4" cx="4" cy="-11"/></g></g>
 <path d="M14 32q0 7-6 7 6 0 6 7 0-7 6-7-6 0-6-7M92 6q0 6-5 6 5 0 5 6 0-6 5-6-5 0-5-6" fill="#efc454"/>
 <circle cx="81" cy="58" r="12" fill="#5f956e"/><path d="m76 58 3 3 7-7" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3"/>
</svg>`;
