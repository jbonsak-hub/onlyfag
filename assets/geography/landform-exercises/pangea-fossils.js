// Schematic fossil regions after the USGS fossil-evidence map, also shown in the present-day figure.
export const pangeaFossils = [
  {
    name: 'Cynognathus', color: '#db6c38', outline: '#85391f',
    regions: [
      { plateId: 'southAmerica', ring: [[-71,-29],[-67,-29],[-66,-32],[-65,-36],[-67,-38],[-70,-35]] },
      { plateId: 'africa', ring: [[25,-29],[29,-27],[30,-28],[28,-31],[27,-33],[24,-32],[23,-31]] },
    ],
  },
  {
    name: 'Mesosaurus', color: '#438fcb', outline: '#1c5383',
    regions: [
      { plateId: 'southAmerica', ring: [[-58,-28],[-56,-22],[-51,-21],[-48,-24],[-50,-28],[-51,-32],[-55,-34],[-57,-33]] },
      { plateId: 'africa', ring: [[14,-25],[16,-23],[19,-24],[21,-27],[22,-30],[20,-33],[16,-31],[15,-28]] },
    ],
  },
  {
    name: 'Glossopteris', color: '#73a844', outline: '#416726',
    regions: [
      { plateId: 'southAmerica', ring: [[-63,-43],[-66,-46],[-69,-50],[-70,-54],[-66,-55],[-63,-52],[-61,-47],[-60,-45]] },
      { plateId: 'southAmerica', ring: [[-56,-19],[-55,-16],[-50,-17],[-45,-20],[-46,-22],[-51,-23],[-54,-21]] },
      { plateId: 'africa', ring: [[25,-24],[28,-23],[32,-24],[32,-27],[30,-29],[28,-28],[27,-27],[24,-27]] },
      { plateId: 'india', ring: [[76,19],[79,17],[83,17],[86,19],[88,21],[86,22],[82,22],[79,21]] },
      { plateId: 'australia', ring: [[146,-22],[149,-20],[152,-22],[153,-26],[152,-30],[151,-35],[149,-37],[146,-35],[147,-31],[145,-26]] },
      { plateId: 'australia', ring: [[145,-40],[149,-39],[150,-43],[146,-45],[144,-42]] },
      { plateId: 'antarctica', ring: [[148,-80],[170,-76],[178,-79],[169,-83],[153,-84],[143,-83]] },
    ],
  },
  {
    name: 'Lystrosaurus', color: '#ad8663', outline: '#624128',
    regions: [
      { plateId: 'africa', ring: [[20,-30],[23,-27],[26,-27],[27,-29],[24,-32],[22,-33],[20,-32]] },
      { plateId: 'india', ring: [[83,23],[85,22],[88,22],[89,23.7],[87,25.4],[84,25]] },
      { plateId: 'antarctica', ring: [[144,-84],[157,-82.8],[171,-82.7],[177,-84.3],[169,-86.3],[151,-85.7]] },
    ],
  },
];
