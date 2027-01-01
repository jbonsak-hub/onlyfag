/* Snittet øverst på siden. Tallene er enheter i bildet (1700 × 1040). Havflaten ligger i y = 348. */
export const B = [1700, 1040];
/* Delene som har navn: [navn, tema, x, y for navnet] */
export const DELER = [
  ['Hotspot', 'grenser', 150, 300], ['Midthavsrygg', 'grenser', 396, 300], ['Havbunnsplate', 'platene', 520, 438], ['Dyphavsgrop', 'grenser', 610, 372], ['Jordskjelv', 'jordskjelv', 800, 620],
  ['Vulkanrekke', 'vulkaner', 800, 120], ['Fjellkjede', 'grenser', 1040, 62], ['Riftdal', 'grenser', 1270, 120], ['Norge', 'norge', 1490, 72], ['Kontinent', 'skorpa', 940, 372], ['Mantelen er varm, men fast', 'jorda', 420, 720],
];
/* Det som lyser opp for hvert tema: ellipser [x, y, rx, ry] */
export const LYS = {
  jorda: [[850, 800, 1100, 330]], platene: [[300, 420, 330, 70], [560, 420, 200, 70], [1150, 400, 620, 90]], skorpa: [[500, 400, 90, 40], [960, 370, 90, 60]],
  grenser: [[150, 350, 90, 90], [396, 350, 70, 90], [640, 370, 60, 90], [1040, 300, 110, 130], [1268, 330, 70, 100]], vulkaner: [[816, 300, 80, 130], [150, 350, 90, 70]],
  jordskjelv: [[690, 410, 90, 70]], bergarter: [[816, 360, 60, 60], [1040, 370, 90, 70], [1640, 380, 80, 50]], norge: [[1480, 290, 130, 130]],
};
