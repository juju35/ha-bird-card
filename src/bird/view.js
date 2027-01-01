const scenes = new Map();
export function scene(night, active, waterside = false) {
  const key = Number(waterside) * 4 + Number(night) * 2 + Number(Boolean(active));
  if (!scenes.has(key)) scenes.set(key, drawGarden(night, active, waterside));
  return scenes.get(key);
}
function drawGarden(night, active, waterside) {
  const ink = night ? "#ffe2a0" : "#116951";
  return `<svg class="scene" viewBox="0 0 135 85" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
 <defs>
 <linearGradient id="plumage" x2=".2" y2="1"><stop stop-color="${night ? "#b9cbec" : "#98a5a3"}"/><stop offset=".42" stop-color="#597082"/><stop offset="1" stop-color="#273847"/></linearGradient>
 <radialGradient id="breast" cx=".28" cy=".38" r=".72"><stop stop-color="#ffc16b"/><stop offset="1" stop-color="${night ? "#c76d4b" : "#dc652a"}"/></radialGradient>
 <linearGradient id="hills" x2="0" y2="1"><stop stop-color="${night ? "#53648b" : "#bbd9cc"}"/><stop offset="1" stop-color="${night ? "#374e6d" : "#a1c9a7"}"/></linearGradient>
 </defs>
 <circle cx="105" cy="21" r="13" fill="${night ? "#ffefcc" : "#ffcf79"}"/>
 ${night ? '<path fill="#fff" d="M22 8h2v2h-2zm54 7h3v3h-3zm46 26h2v2h-2z"/>' : ""}
 ${night ? '<path fill="#becfe0" d="M10 19l1 3 3 1-3 1-1 3-1-3-3-1 3-1zm78-9h2v2h-2zm38 24h2v2h-2z"/>' : '<path fill="#fffdf3" stroke="#cfdddf" stroke-width=".6" d="M76 28q2-6 7-5 5-9 12-1 7-2 9 6z"/>'}
 <path d="M0 85Q16 56 41 63T96 64Q120 51 135 85Z" fill="url(#hills)"/>
 <path fill="${night ? "#1e404e" : "#6baa87"}" d="M18 85q9-12 15-8 9-14 17 2 14-9 28-4 18-17 32-5 11 2 18 15Z"/>
 ${
   waterside
     ? `
 <path d="M0 66Q26 57 70 66T135 59V85H0Z" fill="${night ? "#30526e" : "#78bbcf"}"/>
 <path d="M6 74h21m79 5h24M85 74h21m-95 6h9m62 1h16" stroke="${night ? "#83aec2" : "#d4f4f4"}" stroke-linecap="round"/>
 <path d="M113 85q-6-21 2-36m4 36q-1-18 9-27M8 85Q16 72 12 51" fill="none" stroke="#618355" stroke-width="2"/>
 <path d="M115 49l2-8m11 17 4-7M12 51l-2-9" stroke="#9e6843" stroke-width="5" stroke-linecap="round"/>
 <path d="M31 65h48v20H31Z" fill="#94664b"/>
 <path d="M33 66v19m6-17v9m11-10v18m18-18v15m9-14v17" stroke="#644932" stroke-width="2"/>
 <ellipse cx="55" cy="65" rx="25" ry="3" fill="#eaba80" stroke="#9d6651"/>
 <ellipse cx="55" cy="65" rx="15" ry="1.5" fill="none" stroke="#bb8657"/>
 `
     : ` <path d="M1 83Q42 55 132 64M86 63l29-21M29 70L10 47" fill="none" stroke="#825e46" stroke-width="5"/>
 <path d="M19 58Q0 59 2 36Q21 39 19 58M94 55Q94 29 111 32Q110 50 94 55M113 46Q117 26 134 34Q129 50 113 46M30 71Q9 63 7 76Q21 84 30 71" fill="#569475"/>
 <path d="M3 81Q42 54 130 63M90 59l21-16M25 67L7 43" stroke="#cb9968" fill="none" stroke-width="1.3"/>
 <path d="M72 65l15-1m-56 7 11-3m56-5 14 2" stroke="#583f32" stroke-linecap="round"/>
 <path d="M20 59L6 42M94 55l13-18m7 9 14-10M28 71l-16 3" fill="none" stroke="#9bc38c"/>
 <g fill="#c74a44" stroke="#933b36" stroke-width=".5"><circle cx="110" cy="50" r="3"/><circle cx="116" cy="53" r="3.5"/><circle cx="111" cy="56" r="2.8"/></g>
 <path d="M109 49h1m4.5 3h1m-6 3h1" stroke="#ffdaad" stroke-linecap="round"/>
`
 }
 ${
   active
     ? `<g class="bird"><path d="M49 54l3 5-2 6-5 2m5-2 5 1m5-12 4 4-1 5-6 2m6-2 4 1" stroke="#4c342e" stroke-width="1.6" stroke-linecap="round" fill="none"/>
 <path d="M69 37l30 19-28-4" fill="#41556b"/>
 <path d="M32 30C32 3 62 8 68 27L86 46Q74 63 51 59Q28 54 32 30" fill="url(#plumage)"/>
 <path d="M32 30Q44 21 55 33L76 52Q64 65 44 57Q30 49 32 30" fill="#fff1d2"/>
 <path d="M33 26Q50 12 55 32Q60 47 41 52Q28 44 33 26" fill="url(#breast)"/>
 <path d="M32 27L21 31 33 33" fill="#51443b"/>
 <circle cx="42" cy="23" r="4" fill="#182634"/><circle cx="43" cy="22" r="1.5" fill="#fff"/><g class="lid"><circle cx="42" cy="23" r="4.6" fill="#8a96a0"/><path d="M38 24q4 3 8 0" stroke="#33424f" stroke-width="1.2" fill="none"/></g>
 <path d="M56 31Q68 23 89 48Q56 52 56 31" fill="#394f62"/>
 <path d="M60 34q4 6 20 10m-15-11 13 6" stroke="#93acaf" stroke-width="1.5"/>
 <path d="M58 31q4 11 23 16M38 17q8-7 18-1M42 54q8 5 17 3" fill="none" stroke="#fff4cc" stroke-opacity=".65"/>
 <path d="M63 40l4 4m2-3 5 4m-21 1 4 3m-6 0 4 3" stroke="#b5bfbb" stroke-linecap="round"/></g>${[0, 1, 2].map((i) => `<g class="note n${i}"><ellipse cx="16" cy="26" rx="2.4" ry="1.8" fill="${ink}"/><path d="M18 26V16l4 2" stroke="${ink}" stroke-width="1.2" fill="none"/></g>`).join("")}`
     : ""
 }
 </svg>`;
}

const arrows = {
  expand:
    "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse:
    "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
};
export function zoomButton(open, messages) {
  const label = messages[open ? "zoom_out" : "zoom_in"];
  return `<button class="zoom" title="${label}" aria-label="${label}" aria-expanded="${open}">
    <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="${open ? arrows.collapse : arrows.expand}"/></svg>
  </button>`;
}
