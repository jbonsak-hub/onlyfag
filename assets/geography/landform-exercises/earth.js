// Targets are in percent of the SVG viewBox, for button overlays at any size.
export const earthLabels = [
  { id: 'oceanic-crust', label: 'Havbunnsskorpe', x: 13, y: 8.8 },
  { id: 'sediments', label: 'Sedimenter', x: 41.3, y: 7.8 },
  { id: 'continental-crust', label: 'Kontinentskorpe', x: 87.1, y: 8.8 },
  { id: 'crust', label: 'Skorpe', x: 89.3, y: 23.5 },
  { id: 'lithosphere', label: 'Litosfære', x: 10.6, y: 28.5 },
  { id: 'asthenosphere', label: 'Astenosfære', x: 10.6, y: 43.6 },
  { id: 'upper-mantle', label: 'Øvre mantel', x: 89.3, y: 38.5 },
  { id: 'lower-mantle', label: 'Nedre mantel', x: 52.9, y: 56.7 },
  { id: 'outer-core', label: 'Ytre flytende kjerne', x: 52.9, y: 75.2 },
  { id: 'inner-core', label: 'Indre faste kjerne', x: 53.6, y: 90.6 },
];

export const earthFigure = `<svg class="landform-earth-figure" viewBox="0 0 700 660" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Forenklet snitt fra jordas overflate til sentrum">
  <defs>
    <linearGradient id="land-ex-earth-sea" x2="0" y2="1">
      <stop stop-color="#a3d6e9"/><stop offset="1" stop-color="#62adcc"/>
    </linearGradient>
    <linearGradient id="land-ex-earth-continent" x2="0" y2="1">
      <stop stop-color="#e8c993"/><stop offset="1" stop-color="#c49d65"/>
    </linearGradient>
    <linearGradient id="land-ex-earth-rigid" x2="0" y2="1">
      <stop stop-color="#829470"/><stop offset="1" stop-color="#667956"/>
    </linearGradient>
    <linearGradient id="land-ex-earth-upper" x2="0" y2="1">
      <stop stop-color="#f4c47a"/><stop offset="1" stop-color="#e9a05e"/>
    </linearGradient>
    <linearGradient id="land-ex-earth-lower" x2="0" y2="1">
      <stop stop-color="#eda56f"/><stop offset="1" stop-color="#d98151"/>
    </linearGradient>
    <linearGradient id="land-ex-earth-outer" x2="0" y2="1">
      <stop stop-color="#e4815f"/><stop offset="1" stop-color="#c45d46"/>
    </linearGradient>
    <linearGradient id="land-ex-earth-inner" x2="0" y2="1">
      <stop stop-color="#be563f"/><stop offset="1" stop-color="#92382d"/>
    </linearGradient>
  </defs>

  <path d="M169 150Q356 127 550 146L523 305Q347 268 221 312Z" fill="url(#land-ex-earth-upper)"/>
  <path d="M169 150Q356 127 550 146L541 194Q354 173 183 196Z" fill="url(#land-ex-earth-rigid)" stroke="#4f6045" stroke-width="1.5"/>
  <path d="M183 196Q354 173 541 194L533 233Q354 206 195 238Z" fill="#f0c06d"/>
  <path d="M195 238Q354 206 533 233" fill="none" stroke="#a77447" stroke-width="1.5" stroke-dasharray="6 5"/>
  <path d="M221 312Q347 268 523 305L474 465Q367 422 267 466Z" fill="url(#land-ex-earth-lower)" stroke="#a86243" stroke-width="1.5"/>
  <path d="M267 466Q367 422 474 465L426 571Q374 545 306 573Z" fill="url(#land-ex-earth-outer)" stroke="#954632" stroke-width="1.5"/>
  <path d="M306 573Q374 545 426 571L375 642Z" fill="url(#land-ex-earth-inner)" stroke="#773e34" stroke-width="1.5"/>
  <path d="M169 150L183 196 195 238 221 312 267 466 306 573 375 642 426 571 474 465 523 305 533 233 541 194 550 146" fill="none" stroke="#684d38" stroke-width="2" stroke-linejoin="round"/>

  <path d="M313 114Q331 106 355 104Q375 95 395 81L413 80 440 49 466 77 480 71 507 99 530 102 556 111 550 146Q429 136 304 144Z" fill="url(#land-ex-earth-continent)" stroke="#6f543b" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M440 49L447 73 460 90 466 77Z" fill="#9b7449" opacity=".45"/>
  <path d="M480 71L486 91 507 99Z" fill="#9b7449" opacity=".36"/>
  <path d="M160 124C204 126 257 121 313 114L304 144Q246 145 169 150Z" fill="#667687" stroke="#4b5465" stroke-width="1.8"/>
  <path d="M160 124C204 126 257 121 313 114Q339 106 355 104Q342 113 314 124Q267 131 163 132Z" fill="#ecd397" stroke="#8b7657" stroke-width="1.3"/>
  <path d="M151 98Q163 93 175 98T198 98T222 98T245 98T270 98T295 98T320 98T345 98L355 104Q330 109 313 114C257 121 204 126 160 124Z" fill="url(#land-ex-earth-sea)" stroke="#608da0" stroke-width="1.35"/>
  <text x="211" y="116" text-anchor="middle" fill="#214e66" font-family="system-ui, sans-serif" font-size="15" font-weight="650">Hav</text>

  <!-- Brackets distinguish the layers that overlap in depth. -->
  <path d="M558 112h11l-7 37h-11M149 123h-15l23 74h16M170 197h-14l13 42h15M554 149h17l-26 158h-17" fill="none" stroke="#705c45" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Thin features use leaders so students can place terms from outside the slice. -->
  <path d="M91 58H117L231 138M289 52H306L311 119M610 58H587L497 119M625 155H600L566 132M74 188H110L147 160M74 288H121L162 218M625 254H590L558 226" fill="none" stroke="#fffaf1" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M91 58H117L231 138M289 52H306L311 119M610 58H587L497 119M625 155H600L566 132M74 188H110L147 160M74 288H121L162 218M625 254H590L558 226" fill="none" stroke="#665846" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
  <g fill="#4d4237" stroke="#fff8ec" stroke-width="1.25">
    <circle cx="231" cy="138" r="4.5"/><circle cx="311" cy="119" r="4.5"/><circle cx="497" cy="119" r="4.5"/>
  </g>
</svg>`;
