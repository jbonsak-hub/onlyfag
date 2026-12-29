// Simple drawings shared by the models and exercises about ionising radiation.

// A standing person seen from the front, centred at x and y.
export function drawPerson(c,x,y,height,{skin='#e8b48c',shirt='#4f86b8',legs='#33465e',hair='#5a3a26',ghost=false}={}) {
  c.save();c.translate(x,y);c.scale(height/400,height/400);
  if (ghost) {skin=shirt=legs=hair=ghost;}
  c.lineCap='round';c.lineJoin='round';
  const line=(color,width,...p)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(p[0],p[1]);for (let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1]);c.stroke();};
  line(legs,34,-19,46,-21,120,-22,176);line(legs,34,19,46,21,120,22,176);
  c.fillStyle=ghost||'#20242e';c.beginPath();c.roundRect(-46,178,40,17,8);c.roundRect(6,178,40,17,8);c.fill();
  line(skin,20,-54,-78,-64,-14,-58,46);line(skin,20,54,-78,64,-14,58,46);
  c.fillStyle=skin;c.beginPath();c.roundRect(-13,-128,26,34,10);c.fill();
  line(shirt,29,-49,-84,-59,-32);line(shirt,29,49,-84,59,-32);
  c.fillStyle=shirt;c.beginPath();c.moveTo(-54,-92);c.quadraticCurveTo(0,-112,54,-92);c.lineTo(40,50);c.quadraticCurveTo(0,62,-40,50);c.closePath();c.fill();
  c.fillStyle=skin;c.beginPath();c.ellipse(0,-155,30,37,0,0,7);c.fill();
  c.fillStyle=hair;c.beginPath();c.ellipse(0,-163,33,34,0,Math.PI*1.02,Math.PI*1.98);c.quadraticCurveTo(12,-176,-8,-172);c.quadraticCurveTo(-26,-170,-33,-160);c.fill();
  c.restore();
}
// Line icons in a 24 x 24 box, used both in HTML and on canvas.
export const icons={
  banana:'M5 4c0 9 5 15 15 14M5 4c-3 8 2 18 12 18 3 0 4-2 3-4M5 4l-1-2h3l1 3c1 6 5 10 12 13',
  tooth:'M12 5c-3-3-8-2-8 3 0 4 2 5 2 9 0 5 4 6 4 0 0-3 4-3 4 0 0 6 4 5 4 0 0-4 2-5 2-9 0-5-5-6-8-3Z',
  plane:'M10 14 2 11l2-2 8 1 5-6c2-2 5-3 5-1s-1 3-2 4l-6 5 1 8-2 2-3-8-4 4v3l-2 1-1-4-4-1 1-2h3Z',
  chest:'M12 3v18M12 7H8M12 7h4M12 11c-3-1-6 0-7 2M12 11c3-1 6 0 7 2M12 15c-3-1-5 0-6 2M12 15c3-1 5 0 6 2M4 3h16v18H4Z',
  house:'M3 11 12 3l9 8M5 10v11h14V10M9 21v-7h6v7',
  scanner:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 16v6M7 22h10',
  worker:'M4 16a8 8 0 0 1 16 0M2 16h20v3H2ZM9 8v5M15 8v5M10 5h4',
  warning:'M12 3 22 21H2ZM12 9v6M12 17.8v.4',
  phone:'M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5ZM10.5 18.5h3',
  bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z',
  remote:'M8.5 8h7v13.5h-7ZM12 12v.01M12 15v.01M12 18v.01M8.4 5a5.5 5.5 0 0 1 7.2 0M6 2.6a9.5 9.5 0 0 1 12 0',
  microwave:'M2.5 5.5h19v13h-19ZM5 8h10v8H5ZM18 9v.01M18 12v.01M18 15v.01',
  gas:'M3 7c3-3 5 3 9 0s6 3 9 0M3 12.5c3-3 5 3 9 0s6 3 9 0M3 18c3-3 5 3 9 0s6 3 9 0',
  source:'M12 10.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 1 0 0-3.6M9.8 8.2 7.2 3.7A9.6 9.6 0 0 0 2.4 12h5.2a4.4 4.4 0 0 1 2.2-3.8ZM14.2 8.2l2.6-4.5A9.6 9.6 0 0 1 21.6 12h-5.2a4.4 4.4 0 0 0-2.2-3.8ZM9.8 15.8l-2.6 4.5a9.6 9.6 0 0 0 9.6 0l-2.6-4.5a4.4 4.4 0 0 1-4.4 0Z',
  stone:'M4 17 3 12l4-6 6-2 6 3 2 6-2 5-6 2-6-1ZM7 6l3 5 8-4M10 11l1 8',
  boat:'M3 15h18l-3 5H6ZM12 15V3M12 4l6 8h-6M12 6l-5 6h5',
  mountain:'M2 20 9 7l4 6 2-3 7 10ZM7 10.7l2 1.6 1.7-2',
  cellar:'M3 10 12 4l9 6M5 9v12h14V9M5 14h14M9 17.5h6',
  sun:'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  hand:'M7 12.5V6.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V5.5a1.5 1.5 0 0 1 3 0V12V8.5a1.5 1.5 0 0 1 3 0V15a6.5 6.5 0 0 1-6.5 6.5c-3 0-4.5-1.5-6-4L3.8 14a1.5 1.5 0 0 1 2.5-1.6L7 13.2',
  mouth:'M3 12c3-4 6-4 9-2 3-2 6-2 9 2-3 5-6 7-9 7s-6-2-9-7ZM3 12c5 1.5 13 1.5 18 0',
  box:'M3 8l9-5 9 5v9l-9 5-9-5ZM3 8l9 5 9-5M12 13v9',
  mushroom:'M3 12a9 8 0 0 1 18 0ZM9 12v7a3 3 0 0 0 6 0v-7M8 8v.01M13 7v.01M16 9.5v.01',
  syringe:'M15 3l6 6M18 6l-2.5 2.5M12.5 4.5l7 7M14.5 6.5 6 15v3h3l8.5-8.5M6 18l-4 4M10 11l2 2M12.5 8.5l2 2',
  atom:'M12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 1 0 0-3M12 7c5.5 0 10 2.2 10 5s-4.5 5-10 5S2 14.8 2 12s4.5-5 10-5ZM7.7 9.5c2.7-4.7 6.9-7.5 9.3-6.1s2 6.4-.7 11.1-6.9 7.5-9.3 6.1-2-6.4.7-11.1Z',
  reactor:'M4 21c2-4 2-9 1-13h8c-1 4-1 9 1 13ZM15 21v-8h6v8M2 21h20M7 5c1-2 3-2 4-1',
  bone:'M8.5 15.5l7-7M15 9c-1.5-2 0-5 2-4 .5-2 4-1 3 1.5 2 1 .5 4-2 3.5-1 .3-2 0-3-1ZM9 15c1.5 2 0 5-2 4-.5 2-4 1-3-1.5-2-1-.5-4 2-3.5 1-.3 2 0 3 1Z',
  head:'M9 21v-3H7a2 2 0 0 1-2-2v-2.5L3.5 13 5 10a7 7 0 1 1 11.5 5.5V21M12 8.5v5M9.5 11h5',
  search:'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13M15.5 15.5 21 21',
  cookie:'M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 1 0 0-18.4M8.5 8.5v.01M14.5 7.5v.01M16.5 13v.01M11 12.5v.01M8 15.5v.01M13.5 17v.01',
  fingers:'M7 21v-5l-3-4a1.5 1.5 0 0 1 2.4-1.7L8.5 13V4.5a1.5 1.5 0 0 1 3 0V11V3.5a1.5 1.5 0 0 1 3 0V11V5a1.5 1.5 0 0 1 3 0v7V8a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-3 5v1Z',
  leaf:'M4 20C5 8 11 4 20 4c0 9-4 15-13 14M4 20c2-5 5-8 10-10',
  barrel:'M6 3h12v18H6ZM6 8h12M6 16h12M12 10v4M10 12h4',
  coin:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M15 9c-1-2-6-2-6 .5S15 11.5 15 14s-5 2.5-6 .5M12 6v12',
  drop:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z',
  heart:'M12 21C2 14 2 9 4 6c2-3 6-2 8 1 2-3 6-4 8-1 2 3 2 8-8 15ZM4 12h4l2-3 3 6 2-3h5'
};
export function drawIcon(c,name,x,y,size,color,width=1.6) {
  c.save();c.translate(x-size/2,y-size/2);c.scale(size/24,size/24);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(icons[name]));c.restore();
}
export const iconSvg=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
