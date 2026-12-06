const colors = {
  air: '#ecf5f8',
  sea: '#9bcbdc',
  oceanCrust: '#526f7c',
  continent: '#deb37a',
  mantle: '#e9b18b',
  magma: '#be5637',
  outline: '#203d49'
};

function path(d, fill = 'none', stroke = colors.outline, width = 1.6) {
  return '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
}

function arrow(x, y, dx, dy, color = colors.outline) {
  const endX = x + dx;
  const endY = y + dy;
  const length = Math.hypot(dx, dy);
  const backX = endX - 5.5 * dx / length;
  const backY = endY - 5.5 * dy / length;
  const wingX = 3.5 * dy / length;
  const wingY = 3.5 * dx / length;
  return path(
    'M' + x + ' ' + y + 'L' + endX + ' ' + endY +
    'M' + (backX + wingX) + ' ' + (backY - wingY) +
    'L' + endX + ' ' + endY + 'L' + (backX - wingX) + ' ' + (backY + wingY),
    'none',
    color,
    2.1
  );
}

function figure(alt, body, background = colors.air) {
  return {
    alt,
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 104" width="180" height="104" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">' +
      '<rect width="180" height="104" fill="' + background + '"/>' + body + '</svg>'
  };
}

const mantle = path('M0 43H180V104H0Z', colors.mantle, 'none');
const seaLevel = path('M0 25H180', 'none', '#477e94', 1.6);
const sea = (seafloor) => path('M0 25H180' + seafloor + 'Z', colors.sea, 'none');
const magmaArrow = (x, y, dx, dy) => arrow(x, y, dx, dy, '#9c3524');

const sideBySide = figure(
  'Sett ovenfra. To flater møtes langs en kant, med piler mot hver sin side parallelt med kanten.',
  path('M0 0H94L86 30L98 59L89 104H0Z', '#cdddc5', 'none') +
  path('M94 0H180V104H89L98 59L86 30Z', '#e6c895', 'none') +
  path('M94 0L86 30L98 59L89 104', 'none', colors.outline, 2.5) +
  path('M0 47C22 36 42 42 56 55S77 64 96 65M98 43C110 46 119 49 133 44S162 34 180 46', 'none', '#4a8ba3', 2.6) +
  arrow(54, 77, -8, -37) +
  arrow(124, 27, 8, 37)
);

const spreading = figure(
  'To piler peker utover fra midten. Et smalt oransje felt stiger opp mellom sidene under vann.',
  mantle + sea('V61L143 57L115 49L96 42L90 45L84 42L65 49L37 57L0 61') +
  path('M0 61L37 57L65 49L84 42L88 49L80 72L43 76L0 78Z', colors.oceanCrust) +
  path('M180 61L143 57L115 49L96 42L92 49L100 72L137 76L180 78Z', colors.oceanCrust) +
  path('M87 99L89 60L88 47L90 45L92 47L91 60L95 99Z', '#d8764b', 'none') +
  seaLevel +
  arrow(66, 13, -23, 0) + arrow(114, 13, 23, 0) +
  magmaArrow(91, 90, 0, -28)
);

const oceanContinent = figure(
  'Vann til venstre og bredt land med en spiss topp til høyre. Et mørkt bånd bøyer seg ned under landet.',
  mantle + path('M0 25H110L97 38L85 45L74 53Q64 45 50 45H0Z', colors.sea, 'none') +
  path('M0 45H50Q64 45 74 53Q109 72 146 104H128Q95 77 70 66Q61 57 50 57H0Z', colors.oceanCrust) +
  path('M74 53L85 45L97 38L110 25L117 26L128 12L139 25L151 18L168 23L180 22V62L153 65L128 62L102 62Z', colors.continent) +
  path('M117 26L128 12L139 29L130 26L126 29Z', '#f5e0c7', 'none') +
  path('M0 25H110', 'none', '#477e94', 1.5) +
  arrow(28, 15, 23, 0) + arrow(166, 12, -19, 0) +
  magmaArrow(123, 69, 5, -33)
);

const islandArc = figure(
  'Vann på begge sider av to små topper. Et mørkt bånd bøyer seg ned under toppene.',
  mantle + sea('V47L152 41L143 23L134 40L126 38L115 20L100 41L83 47L70 55Q63 45 51 45H0') +
  path('M0 45H51Q62 45 70 55Q97 70 128 104H110Q83 79 67 67Q60 57 51 57H0Z', colors.oceanCrust) +
  path('M70 55L83 47L100 41L115 20L126 38L134 40L143 23L152 41L180 47V62L144 58L112 55L89 61Z', colors.oceanCrust) +
  path('M99 42L115 20L126 38L134 40L143 23L152 41L132 49L112 47Z', colors.continent) +
  path('M0 25H110M119 25H140M145 25H180', 'none', '#477e94', 1.5) +
  arrow(27, 14, 22, 0) + arrow(160, 13, -22, 0) +
  magmaArrow(113, 72, 4, -31)
);

const trench = figure(
  'Havoverflaten er rett. Havbunnen har en smal, dyp fordypning i midten.',
  path('M0 23H180V103H0Z', colors.sea, 'none') +
  path('M0 51L37 53L63 50L76 60L93 91L105 68L120 51L147 56L180 48V104H0Z', '#c5ab8f', colors.outline, 2.2) +
  path('M0 25H180', 'none', '#477e94', 1.6) +
  '<path d="M55 70H131" fill="none" stroke="#56859a" stroke-width="1.3" stroke-dasharray="3 4"/>'
);

const foldedMountains = figure(
  'To piler peker innover mot høye tinder. Buede striper ligger under tindene.',
  mantle +
  path('M0 45L37 48L54 39L65 32L76 37L91 12L113 36L125 24L148 44L180 47V64L140 68L122 81L101 94L80 90L62 74L36 65L0 63Z', colors.continent) +
  path('M79 30L91 12L105 31L96 29L91 32L87 27Z', '#f5e0c7', 'none') +
  path('M0 54Q41 59 59 49Q73 39 87 51Q97 61 109 50Q117 41 135 49Q151 55 180 53M22 59Q57 62 70 56Q80 52 94 64Q104 70 119 58Q127 52 159 58M40 65Q65 65 79 74Q100 85 119 67Q132 61 148 62', 'none', '#845a39', 1.6) +
  arrow(16, 23, 32, 0) + arrow(166, 23, -32, 0)
);

const quake = figure(
  'Buede linjer sprer seg fra et punkt langs en skrå sprekk.',
  mantle + path('M0 25H99L91 43L76 53Q64 45 47 45H0Z', colors.sea, 'none') +
  path('M0 45H47Q64 45 76 53L150 104H127L68 65Q60 57 47 57H0Z', colors.oceanCrust) +
  path('M76 53L91 43L99 25L111 23L130 21L145 15L156 22L180 20V72L145 77L109 72Z', colors.continent) +
  path('M0 25H99', 'none', '#477e94', 1.6) +
  '<g fill="none" stroke="#9c3524" stroke-width="1.5"><circle cx="101" cy="71" r="10"/><circle cx="101" cy="71" r="17"/><circle cx="101" cy="71" r="24"/></g>' +
  '<circle cx="101" cy="71" r="3.7" fill="#9c3524" stroke="#fff" stroke-width="1"/>'
);

const volcanoChain = figure(
  'Flere små topper ligger på ett sammenhengende bånd. En oransje søyle stiger opp under den ene enden.',
  mantle + sea('V56L158 44L139 16L119 44L105 46L93 34L74 50L65 44L49 53L40 47L20 58H0') +
  path('M0 58L20 58L40 47L49 53L65 44L74 50L93 34L105 46L119 44L139 16L158 44L180 56V69H0Z', colors.oceanCrust) +
  path('M118 45L139 16L158 44L145 47Z', colors.continent) +
  path('M0 25H133M145 25H180', 'none', '#477e94', 1.6) +
  path('M124 104L135 53L141 45L147 54L156 104Z', '#d8764b', 'none') +
  arrow(99, 16, -34, 0) + magmaArrow(141, 89, 0, -27)
);

const raisedRidge = figure(
  'To piler peker utover. Et bredt felt stikker opp over vannet, med en oransje søyle under midten.',
  mantle + sea('V63L138 56L119 41L105 26L94 17L90 26L87 16L74 26L61 42L42 56L0 63') +
  path('M0 63L42 56L61 42L74 26L87 16L90 26L87 69L49 73L0 79Z', colors.oceanCrust) +
  path('M180 63L138 56L119 41L105 26L94 17L91 26L93 69L131 73L180 79Z', colors.oceanCrust) +
  path('M63 40L74 26L87 16L90 26L94 17L105 26L120 41L98 48L83 47Z', colors.continent) +
  path('M0 25H75M105 25H180', 'none', '#477e94', 1.6) +
  path('M66 104C76 93 79 72 83 54L88 34L90 26L93 29L95 48C101 72 104 94 115 104Z', '#d8764b', 'none') +
  arrow(64, 14, -20, 0) + arrow(116, 14, 20, 0) +
  magmaArrow(91, 90, 0, -32)
);

export const plateColumns = [
  'Plategrense eller plassering',
  'Figur',
  'Hva skjer?',
  'Landform',
  'Eksempel'
];

export const plateRows = [
  {
    id: 'sideforskyvning',
    clue: 4,
    cells: [
      'To plater glir sidelengs forbi hverandre.',
      sideBySide,
      'Bevegelsen langs bruddsonen forskyver landskapet sideveis.',
      'Sideveis forkastning',
      'San Andreas-forkastningen'
    ]
  },
  {
    id: 'havbunnsspredning',
    clue: 0,
    cells: [
      'To havbunnsplater går fra hverandre.',
      spreading,
      'Magma stiger opp mellom platene og størkner til ny havbunn.',
      'Midthavsrygg',
      'Den midtatlantiske ryggen'
    ]
  },
  {
    id: 'havbunn-under-kontinent',
    clue: 1,
    cells: [
      'En havbunnsplate møter en kontinentplate.',
      oceanContinent,
      'Havbunnsplata synker inn under kontinentet. Delvis smelting i mantelen kan gi vulkaner på land.',
      'Dyphavsgrop og fjellkjede med vulkaner',
      'Peru–Chilegropa og Andesfjellene'
    ]
  },
  {
    id: 'vulkansk-oybue',
    clue: 4,
    cells: [
      'To havbunnsplater møtes i en kollisjonssone.',
      islandArc,
      'Den ene plata synker under den andre. Magma kan bygge vulkaner som etter hvert når over havoverflaten.',
      'Dyphavsgrop og vulkansk øybue',
      'Japan'
    ]
  },
  {
    id: 'dyphavsgrop',
    clue: 3,
    cells: [
      'Forkanten av en havbunnsplate bøyer seg ned ved en subduksjonssone.',
      trench,
      'Der den ene plata begynner å synke, dannes en smal og dyp forsenkning i havbunnen.',
      'Dyphavsgrop',
      'Marianergropa i det vestlige Stillehavet'
    ]
  },
  {
    id: 'kontinentkollisjon',
    clue: 2,
    cells: [
      'To kontinentplater møtes.',
      foldedMountains,
      'Kontinentene presses sammen. Jordskorpa blir tykkere og skyves opp.',
      'Foldet fjellkjede',
      'Himalaya'
    ]
  },
  {
    id: 'jordskjelv',
    clue: 2,
    cells: [
      'En låst del av grensa der en havbunnsplate synker under et kontinent.',
      quake,
      'Spenning bygger seg opp ved plategrensa. Når den låste delen plutselig glipper, sendes jordskjelvbølger ut.',
      'Forskyvning av berggrunnen langs en forkastning',
      'Jordskjelvet ved Valdivia i Chile'
    ]
  },
  {
    id: 'varmepunkt-pa-havbunnsplate',
    clue: 0,
    cells: [
      'Midt på en havbunnsplate.',
      volcanoChain,
      'Plata beveger seg over et varmepunkt (hotspot). Over tid dannes en kjede av vulkaner med ulik alder.',
      'Rekke av vulkanske øyer',
      'Hawaii'
    ]
  },
  {
    id: 'varmepunkt-pa-rygg',
    clue: 4,
    cells: [
      'På en spredningsrygg som ligger over et varmepunkt (hotspot).',
      raisedRidge,
      'Platene beveger seg fra hverandre der ekstra magma når overflaten. Det vulkanske området bygger seg opp over havet.',
      'Vulkansk øy på en midthavsrygg',
      'Island'
    ]
  }
];

