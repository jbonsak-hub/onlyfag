/* Det brede bildet på åpningssiden. Tallene er enheter i bildet (1700 × 1390), der 1 enhet er 1 piksel i forkant av snittet.
   Horisonten ligger i y = 228 og havflaten i y = 530. Skriptet sources/snitt.py skriver ut plasseringen av hver del. */
export const B = [1700, 1390];
/* Delene som har navn: [navn, adresse, x, y for navnet, x, y for det navnet peker på] */
export const DELER = [
  ['Hotspot', 'grenser-hotspot', 150, 462], ['Midthavsrygg', 'grenser-rygg', 396, 500], ['Dyphavsgrop', 'grenser-havkont', 606, 468, 637, 588], ['Vulkaner', 'vulkaner', 745, 352], ['Fjellkjede', 'grenser-kontkont', 965, 290],
  ['Riftdal', 'grenser-rift', 1180, 352], ['Norge', 'norge', 1452, 372], ['Jordskjelv', 'jordskjelv', 905, 700, 772, 690], ['Havbunnsplate', 'platene', 532, 622], ['Kontinent', 'skorpa', 1152, 562], ['Fast, varm mantel', 'jorda', 400, 800],
];
/* Det som lyser opp i det lille bildet når et tema er valgt: ellipser [x, y, rx, ry]. Sider uten egen linje bruker den for temaet. */
export const LYS = {
  jorda: [[850, 760, 960, 105]], platene: [[320, 620, 360, 95], [780, 720, 150, 130]], skorpa: [[520, 600, 130, 75], [1090, 570, 190, 90]],
  grenser: [[150, 530, 110, 120], [396, 570, 90, 90], [650, 590, 90, 90], [1040, 520, 150, 150], [1268, 540, 100, 120]], vulkaner: [[816, 510, 120, 190], [150, 540, 120, 120]],
  jordskjelv: [[745, 660, 130, 110]], bergarter: [[816, 575, 90, 90], [1060, 520, 170, 110], [1640, 590, 110, 80]], norge: [[1480, 500, 170, 170]],
  'platene-hvorfor': [[430, 580, 170, 90], [690, 640, 140, 130]], 'platene-havbunnen': [[396, 575, 230, 80]], 'platene-pangea': [[1130, 510, 340, 170]],
  'grenser-havkont': [[650, 590, 110, 100], [816, 500, 110, 190]], 'grenser-havhav': [[650, 590, 110, 100]], 'grenser-kontkont': [[1040, 510, 180, 170]], 'grenser-rygg': [[396, 575, 130, 90]], 'grenser-rift': [[1268, 520, 120, 140]], 'grenser-hotspot': [[150, 540, 130, 150]],
  'grenser-glide': [[850, 620, 3000, 3000]], // finnes ikke i det store bildet, så her er hele bildet lyst
  'vulkaner-magma': [[150, 570, 100, 160], [396, 590, 90, 90], [816, 560, 100, 180]], 'vulkaner-utbrudd': [[816, 470, 130, 180]], 'jordskjelv-tsunami': [[610, 545, 200, 110]],
};
