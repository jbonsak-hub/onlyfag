// Web Mercator images. Bounds in WGS84 [west,south,east,north]. All points are [lon,lat].
// © Kartverket (CC BY 4.0), topographic map WMS topo, relief, land cover, elevation bands, water, roads and large buildings. Recoloured and composited, December 2026.
// NVE Vannkraft1 (NLOD), December 2026. Selected reservoir outlines at highest regulated level highlighted in blue on regional map. Volumes and levels change during the year.
// Waterway centre lines include the short pressure section at the north end of the Aura tunnel. Named places and the quay are illustrative markers.
export const auraMap={
  region:{"url":"aura-region.webp","bounds":[7.3,62.13,9.82,62.89]},
  town:{"url":"aura-town.webp","bounds":[8.469,62.649,8.619,62.701]},
  points:{
    elv:[8.18912,62.47226],
    eikesdalen:[8.15345,62.47911],
    gaut:[8.77369,62.24833],
    gryn:[8.69466,62.31513],
    aura:[8.51497,62.66426],
    osbu:[8.47332,62.50816],
    inntak:[8.47327,62.5225],
    aursjoen:[8.62855,62.36221],
    osbuvatn:[8.562,62.469],
    holbuvatnet:[8.469,62.515],
    reinsvatnet:[8.393,62.546],
    dam:[8.53842,62.4016],
    hydro:[8.553,62.6798],
    kai:[8.541,62.6805],
    tettsted:[8.561,62.674],
    fjord:[8.529,62.69],
    driva:[8.576,62.6691],
  },
  lines:{
    tunnel:[[8.47327,62.5225],[8.46395,62.53227],[8.47425,62.56894],[8.49816,62.6095],[8.49936,62.62065],[8.50456,62.65889],[8.51497,62.66426]],
    overforing:[[8.54146,62.40493],[8.54088,62.41197],[8.56835,62.44836]],
    utlop:[[8.51497,62.66426],[8.5202,62.66632],[8.52361,62.66764]],
    osbu:[[8.47861,62.5076],[8.47332,62.50816]],
    takrenne:[[8.29925,62.40273],[8.35125,62.39256],[8.40644,62.39482],[8.43194,62.39041],[8.44685,62.39024],[8.4616,62.38926],[8.4844,62.38789],[8.50535,62.38632],[8.54185,62.39599]],
  },
  sources:[
    ["Kartverket · Sentralt stedsnavnregister","https://ws.geonorge.no/stedsnavn/v1/"],
    ["© Kartverket · topografi og terrengskygge, bearbeidet","https://www.kartverket.no/api-og-data/vilkar-for-bruk"],
    ["Kartverkets lisens · CC BY 4.0","https://creativecommons.org/licenses/by/4.0/"],
    ["NVE · kraftverk, vannveier og magasinomriss","https://kart.nve.no/enterprise/rest/services/Vannkraft1/MapServer"],
    ["NVE · norsk lisens for offentlige data","https://www.nve.no/kart/kartdata/"],
  ],
};
export const placeNames={
 gaut:'Gautsjøen',gryn:'Grynningen',elv:'Elva Aura',eikesdalen:'Eikesdalen',
 aura:'Aura kraftverk',osbu:'Osbu kraftverk',inntak:'Inntaket',aursjoen:'Aursjøen',osbuvatn:'Osbuvatnet',holbuvatnet:'Holbuvatnet',reinsvatnet:'Reinsvatnet',dam:'Aursjødammen',hydro:'Hydro Sunndal',kai:'Kaia',tettsted:'Sunndalsøra',fjord:'Sunndalsfjorden',driva:'Driva'
};