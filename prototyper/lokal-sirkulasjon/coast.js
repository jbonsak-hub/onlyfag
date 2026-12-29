// Coastal cross-section. Distances in the illustration are in a 1000 × 620 view.
const {sin, cos, PI, abs} = Math;
const seed = i => { const x = sin(i * 269.51 + 17.1) * 21843.6; return x - Math.floor(x); };
const clamp = x => Math.max(0, Math.min(1, x));
function mix(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const c = i => Math.round(parseInt(a.slice(i,i+2),16)*(1-t) + parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0');
  return '#' + c(1) + c(3) + c(5);
}
function paints(g, n) {
  // Early evening catches warm light on the west-facing surfaces.
  const color = (day, night, dusk) => dusk
    ? n < .53 ? mix(day, dusk, n/.53) : mix(dusk, night, (n-.53)/.47)
    : mix(day,night,n);
  function fill(c,d) { g.fillStyle=c; g.fill(new Path2D(d)); }
  function rect(c,x,y,w,h) { g.fillStyle=c; g.fillRect(x,y,w,h); }
  function oval(c,x,y,w,h=w) {
    g.fillStyle=c; g.beginPath(); g.ellipse(x,y,w,h,0,0,2*PI); g.fill();
  }
  function line(c,w,x1,y1,x2,y2) {
    g.strokeStyle=c; g.lineWidth=w; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke();
  }
  function ramp(y1,y2,...colors) {
    const gradient=g.createLinearGradient(0,y1,0,y2);
    colors.forEach((c,i) => gradient.addColorStop(i/(colors.length-1),c));
    return gradient;
  }
  return {color,fill,rect,oval,line,ramp};
}

function paintScene(g, n) {
  const {color:c,fill,rect,oval,line,ramp}=paints(g,n);
  const chalk=c('#fff9dc','#c0d5ea','#ffe2aa');
  rect(ramp(0,456,c('#87cbef','#101d48','#6887b9'),c('#b7e4f6','#213966','#be9da6'),
    c('#d8f2f7','#345b87','#ffbf8c'),c('#fff7d9','#6788a4','#ffd17d')),0,0,1000,457);
  const glow=g.createRadialGradient(127,102,28,127,102,168);
  const light=c('#ffed91','#aad9ff','#ffcb66');
  glow.addColorStop(0, light+'e3');
  glow.addColorStop(.23, light+'59');
  glow.addColorStop(.56, light+'21');
  glow.addColorStop(1, light+'00');
  oval(glow,127,102,168);
  oval(c('#fff9d2','#b9ddf3','#fffbde'),127,102,40);
  oval(ramp(62,142,c('#fff68d','#fdfdf5','#ffeda0'),c('#ffd043','#d6ebf6','#ff943f')),127,102,38.5);
  g.globalAlpha=clamp((n-.58)*2.38)*.35;
  for(const [x,y,r] of [[111,88,8],[126,116,9],[139,119,6],[145,82,4],[104,106,3],[115,130,3]]) oval('#80abc6',x,y,r);
  g.globalAlpha=1;

  // Successive headlands and sunlit rock faces around the bay.
  fill(c('#b2d6dd','#405e81','#c69a8b'),
    'M0 355l20 12 20 -3 19 3 21 15 12 1 35 22 12 -3 31 14 23 -2 42 14 25 -6 11 2 11 -5 19 3 15 -9 9 3 20 -7 15 1 7 -5 13 6 50 -11 16 -12 28 7 24 -13 22 4 15 -6 14 -11 16 2 17 -14 10 4 13 -12 15 7 14 13 32 4 24 14 19 -4 58 22 64 -23 48 -44 36 8 21 18 39 -26 13 2 17 -11 13 5 10 -6 22 5 9 -4 51 6V456H0Z');
  fill(c('#d8e9e7','#6883a1','#ffd095'),
    'M461 412l30 -13 29 -13 15 -6 14 -11 16 2 17 -14 10 4 13 -12 -5 11 -12 7 -13 15 1 -10 -26 12 -19 17 3 -10 -39 9Z');
  fill(c('#9ec5d1','#365574','#aa8386'),
    'M605 349l15 7 14 13 32 4 24 14 19 -4 58 22 -24 6 -55 -7 -43 -19 -22 -1 -8 -11Z');
  fill(c('#8ebacb','#28486a','#937888'),
    'M0 373l35 14 17 1 32 19 12 -1 16 8 39 9 33 14 32 -2 25 5 26 -3 17 6 50 -1 43 -12 16 4 25 -16 26 1 24 -10 29 -5 15 -5 33 8 27 -2 43 10 54 -24 35 -3 39 -29 13 5 37 -19 23 1 27 12 21 -2 27 9 38 -20 12 -1 34 -19 14 6 40 15 9 -5 14 -7 40 18V456H0Z');
  fill(c('#aeced3','#365574','#fba36e'),
    'M680 397l24 -9 39 -29 13 5 37 -19 -15 18 8 1 -51 27 7 -12 -32 17Z M891 365l38 -20 12 -1 34 -19 -12 14 -6 3 -14 22Z');
  fill(c('#649ab1','#203c5d','#735d72'),
    'M0 398l23 8 30 2 10 6 14 2 24 13 26 2 20 9 25 4 8 8H0Z M296 455l23 -5 45 -5 13 -2 29 -1 49 -12 18 -1 31 -10 38 1 47 -9 20 -1 46 -14 28 4 41 -9 31 -2 66 -13 63 14 58 -15 39 2 35 -15V457Z');

  rect(ramp(451,488,c('#79c3d6','#466d91','#f4b78d'),c('#49b1cb','#274e71','#a27888'),
    c('#2494b4','#1f4867','#696386')),0,451,1000,40);
  fill(c('#3e7784','#193350','#545172'),
    'M0 438l16 2 8 -3 24 2 16 12 22 2 12 5H0Z M253 455l19 -3 8 -3 26 1 14 -3 20 4 15 1 13 3Z M387 459l13 -4 21 -3 12 -6 35 -1 24 -10 14 2 43 -10 33 1 29 -8 55 -2 30 -5 21 -12 26 -6 24 1 33 -8 34 4 23 -10 38 -4 32 4 28 -4 50 -24V459Z');
  fill(c('#285960','#112c42','#403b59'),
    'M433 468l17 -7 19 -2 11 -5 26 -1 22 -7 22 -2 24 -7 23 2 45 -13 51 2 13 -4 44 -3 78 -20 66 13 27 -4 35 -14 47 -32V468Z');
  for(let i=0;i<100;i++){
    const x=502+seed(i)*490;
    const y=456-(x-465)*.144+sin(x*.04)*3;
    const size=4+seed(i+117)*14;
    fill(c('#285960','#112c42','#403b59'),`M${x} ${y-size}l${-size*.32} ${size}h${size*.64}Z`);
  }
  // A few skerries and the light at the entrance.
  const slate=c('#396274','#152b44','#483e59');
  fill(slate,'M21 466l10 -4 12 -1 10 -5 9 -2 9 1 7 3 10 1 4 4 13 1 7 2Z M317 466l8 -3 12 1 4 -2 9 1 7 3Z');
  fill(c('#ffeccf','#849cb1','#ffd097'),'M57 455l2 -19h8l2 19Z');
  fill(c('#aec1bf','#3f627b','#c98071'),'M64 455l-1 -19h4l2 19Z');
  rect(slate,57,436,12,2);
  rect(slate,59.5,431,7,5);
  rect(c('#fffbea','#ffe28f'),60.5,432,5,3);
  fill(c('#c24733','#7b4244'),'M57 431l6 -4 6 4Z');
  if(n>.4) {
    g.globalAlpha=(n-.4)*.9; oval('#ffe6a9',63,433,4); g.globalAlpha=1;
  }

  // Below the surface the warm shallows fall away into deep water.
  rect(ramp(487,620,c('#42cad2','#23738a','#57aab1'),c('#147fa4','#174865','#39648c'),
    c('#115b83','#11344e','#274369'),c('#104468','#0c253f','#1d3051')),0,487,510,134);
  g.save();
  g.globalAlpha=1-n*.59;
  rect(ramp(487,501,'#d4fff055','#d4fff000'),0,487,495,14);
  for(let i=0;i<25;i++){
    const x=seed(i)*500, size=3+seed(i+30)*24;
    fill(ramp(487,540+seed(i+8)*78,'#daffff24','#daffff00'),`M${x} 487h${size}l${size*.9+34} 133h${-size*1.7}Z`);
  }
  g.restore();
  rect(c('#e5fff8','#75bdd6','#fee2bd'),0,486,495,2);
  fill(c('#377f8a','#225269','#476680'),'M238 620l58 -32 42 -13 19 -17 43 -10 27 -24 23 -5 22 -14 18 -18H530V620Z');

  const rock=c('#5a585e','#28354d','#494358');
  fill(ramp(483,616,c('#99806b','#4d5269','#97655a'),rock,c('#404552','#202c41','#393347')),
    'M301 620l36 -29 36 -16 14 -19 31 -7 12 -14 12 -20 24 -9 11 -14 18 -6 39 -12 75 -5 137 -14 113 -16 155 -14V620Z');
  fill(c('#443f493d','#141a3a50'),
    'M379 620l45 -55 57 -22 16 -31 29 -14 32 2 -18 36 -43 21 -15 34 -48 29Z M621 620l40 -49 39 -21 18 -40 38 -14 -17 61 -13 9 -14 27 -27 27Z M839 620l33 -53 38 -27 16 -40 60 -22 -25 57 -31 34 -16 51Z');
  fill(c('#b5a08688','#69809855'),
    'M372 577l15 -21 31 -7 12 -14 12 -20 24 -9 -26 41 -20 12Z M554 606l50 -73 49 -18 -47 42Z M776 575l24 -42 59 -37 -40 42Z');
  // Upper soil and grass cap.
  fill(ramp(452,540,c('#8d583d','#403449','#724344'),c('#b48150','#505066','#98584c')),
    'M472 493l22 -9 85 -14 111 -12 102 -11 112 -12 96 -11v66l-33 9 -66 -1 -21 9 -46 -4 -52 9 -32 -3 -76 12 -39 -3 -45 6 -60 -7 -38 3 -40 -8L463 505Z');
  for(let i=0;i<140;i++){
    const x=485+seed(i)*515, y=490-(x-485)*.075+seed(530+i)*25;
    oval(i%3?'#15091224':'#ffe6893e',x,y,.8+seed(i+23)*4,.6+seed(i+488)*1.6);
  }
  fill(c('#533c31','#262e43','#54303a'),'M490 487l19 -7 97 -15 91 -8 112 -13 117 -13 74 -10v37l-59 1 -51 14 -50 -1 -57 10 -68 -3 -44 10 -49 -2 -84 10Z');
  fill(c('#46804e','#1e4650','#565441'),
    'M478 491l38 -17 33 -5 61 -4 43 -7 70 -4 26 -6 103 -10 62 -11 86 -12v32l-93 11 -52 7 -54 1 -42 5 -30 -1 -60 9 -43 -1 -83 9Z');
  fill(c('#8cba55','#32605c','#9d723f'),
    'M490 486l30 -12 32 -7 42 -10 60 -3 53 -13 105 -12 68 -7 120 -10v26l-60 3 -84 13 -60 1 -47 4 -59 13 -69 0 -64 8Z');
  fill(c('#c3d75e','#45716b','#d5a44e'),'M503 480l17 -6 42 -9 32 -8 60 -3 53 -13 105 -12 -41 13 -64 8 -28 8 -55 7 -57 4Z');

  function fir(x,y,h,tint) {
    g.save();g.translate(x,y);g.scale(h/100,h/100);
    rect(c('#69462e','#1d293b'),-2.6,-48,5.2,48);
    fill(tint,'M0 -100L-9 -74 -5 -75 -16 -54 -11 -55 -21 -34 -14 -37 -27 -13 -10 -16 -4 -12 9 -15 24 -14 12 -35 19 -33 10 -54 15 -51 5 -73 9 -70Z');
    fill(c('#f2ff7a35','#94d5d62a','#ffd67140'),'M0 -100L-9 -74 -5 -75 -16 -54 -10 -55 -21 -34 -14 -37 -27 -13 -15 -18 -3 -28 -9 -28 -1 -45 -7 -42 0 -60 -4 -58 1 -79 -3 -77Z');
    g.restore();
  }
  const evergreen=c('#18594c','#112d3e','#293e3d');
  const pine=c('#31775a','#1e4450','#485543');
  const forest=c('#123f3e','#0d2336','#222e37');
  for(const [x,y,h,tint] of [
    [593,459,28,pine],[606,459,41,evergreen],[625,457,25,pine],
    [682,448,28,pine],[706,445,50,evergreen],[720,445,38,forest],
    [765,439,52,pine],[785,436,61,evergreen],[801,436,39,forest],
    [878,434,62,pine],[905,434,43,evergreen],[919,431,70,pine],[937,430,92,evergreen],
    [960,428,68,pine],[978,428,89,evergreen],[997,428,104,forest]
  ]) fir(x,y,h,tint);

  // Curving footpath and timber cottage with a slate roof.
  fill(c('#f3dc93','#60757a','#d49a64'),
    'M811 444Q761 450 784 454Q806 460 694 463L662 466Q696 461 749 458Q784 457 774 454Q751 449 809 441Z');
  function house(x,y,s) {
    g.save();g.translate(x,y);g.scale(s,s);
    fill('#0a322a45','M-6 0L73 -3 115 1 88 6 4 3Z');
    rect(slate,0,-8,83,9);
    rect(c('#942f26','#522e3a','#7b3226'),37,-35,46,31);
    fill(c('#d84a30','#794250','#d0462a'),'M0 -4V-34L19 -52 38 -34V-4Z');
    for(let i=3;i<83;i+=4) rect('#430b192c',i,-33,1,29);
    rect('#4f10203e',37,-35,46,9);
    const timber=c('#fff6d6','#95b3bd','#ffcf98');
    for(const i of [0,37,81]) rect(timber,i,-34,2.1,30);
    rect(timber,0,-5,83,1.5);
    rect(slate,52,-54,7,15);
    rect(c('#a3866e','#465467'),52,-54,3,15);
    rect(slate,51,-55,9,2);
    fill(c('#263849','#162436'),'M-5 -30L19 -55H65L88 -31H40L19 -50L-5 -27Z');
    fill(c('#39576a','#263449'),'M20 -54H65L86 -33H41Z');
    for(let i=1;i<5;i++) line('#c9ddec30',1,21+i*4,-54+i*4,65+i*4,-54+i*4);
    fill(timber,'M-5 -32L19 -56L43 -32V-28L19 -51L-5 -27Z');
    rect(c('#4a433a','#233646'),24,-24,9,20);
    rect(timber,23,-25,11,1.6);
    rect(timber,23,-24,1.3,20);
    rect(timber,32,-24,1.3,20);
    rect('#b4ac98',22,-3.5,13,2);
    rect('#848779',20,-1.5,16,2);
    for(const [i,j,w,h] of [[7,-24,10,11],[15,-39,8,7],[46,-23,10,10],[66,-23,10,10]]){
      rect(timber,i-1.2,j-1.2,w+2.4,h+2.4);
      rect(c('#2e5d73','#ffdc88','#ffb348'),i,j,w,h);
      rect(timber,i+w/2-.55,j,1.1,h);
      rect(timber,i,j+h/2-.5,w,1);
    }
    g.restore();
  }
  house(646,455,.48);
  house(794,443,1.03);
  fir(904,442,63,forest); fir(931,440,47,evergreen);
  fir(955,440,73,forest); fir(990,444,86,evergreen);
  fir(752,452,42,evergreen); fir(735,453,29,pine);

  function stone(x,y,w,h) {
    g.save();g.translate(x,y);g.scale(w/33,h/18);
    fill(c('#57626a','#1a3448','#474251'),'M0 -2L6 -14 19 -18 29 -13 33 -3 22 0Z');
    fill(c('#93a099','#42556a','#956d60'),'M0 -2L6 -14 19 -18 24 -12 13 -9 9 -2Z');
    fill(c('#d3d1ae','#69879e','#e5a877'),'M6 -14L19 -18 26 -14 13 -13 4 -9Z');
    g.restore();
  }
  for(const [x,y,w,h] of [[470,491,23,10],[497,487,25,14],[484,492,21,10],[511,480,20,12],[520,483,12,7],
    [590,474,16,9],[603,474,10,5],[695,466,21,10],[883,449,25,12],[912,447,16,9],[946,449,41,19],[974,442,32,11]]) stone(x,y,w,h);

  for(let i=0;i<64;i++){
    const x=517+seed(i+230)*486;
    const y=476-(x-517)*.081-seed(i+239)*6;
    const h=3+seed(i+788)*6;
    const blade=i%4?evergreen:c('#cbd865','#53817c','#edac65');
    if(x>766&&x<880 || x>645&&x<695) continue;
    fill(blade,`M${x} ${y}l-4 ${-h*.85} 4 ${h*.5} 1 ${-h*.8} 1 ${h*.81} 4 ${-h*.52} -3 ${h*.9}Z`);
    if(i%4===0) oval(chalk,x+1,y-h,1.55);
  }
  oval('#07252c4a',572,472,12,1.5);
  rect(slate,564,407,2.7,65);
  rect(chalk,563.6,407,1.4,65);
  oval(chalk,565,407,2.3);
}

function movingDetails(g, n, time, breeze) {
  const {color:c,fill,rect,oval,line}=paints(g,n);
  const chalk=c('#ffffed','#bfd9fb','#fff0b4');
  const navy=c('#143f55','#102336','#252d41');
  const red=c('#ea4928','#ba5c4e','#e24521');
  // Reflections move in short crests, each with its own period.
  for (let i=0; i<115; i++) {
    const sun=i<32;
    const x=sun?127+(seed(143+i)-.5)*78:seed(i*27+19)*455;
    const y=452+seed(i+58)*33;
    if(y<459&&x>389 || y<468&&(x<108||x>422||x>310&&x<360) || y<457&&x>237) continue;
    const phase=seed(i+86)*6.28+time*(.75+seed(i)*1.3);
    const w=(.6+.4*cos(phase))*(sun?23:28)*seed(i+574)+2;
    g.globalAlpha=(sun?.76:.38)*(.65+.35*cos(phase));
    oval(sun?chalk:(i%3?chalk:navy),x+2*sin(phase),y,w/2,y<468?.46:.78);
  }
  g.globalAlpha=1;

  for(let i=0;i<12;i++) {
    const x=10+i*40+5*sin(time*1.7+i);
    const y=486+sin(time*2+i*.91)*.7;
    oval(chalk,x,y,13+5*cos(1.7*time+i),.88);
  }

  // Small day sailor, hove to offshore.
  const wave=time*1.65, bob=sin(wave)*1.25;
  oval('#14384966',186,482+bob*.45,34,1.7);
  g.save();g.translate(185,482+bob);
  g.rotate(.031*sin(wave+.4)+breeze*.023);
  rect(navy,-3,-64,1.8,59);
  fill(chalk,'M-4 -61Q-27 -31 -29 -15L-4 -14Z');
  fill(c('#e6dfc5','#69849d','#f5c087'),'M-4 -61Q-15 -36 -15 -19L-4 -14Z');
  fill(chalk,'M0 -55L27 -14L0 -18Z');
  fill(red,'M0 -44L9 -41L14 -34L0 -37Z');
  line(navy,1,-30,-13,-2,-13);
  fill(chalk,'M-21 -6L-15 -11H4L8 -7Z');
  rect(navy,-14,-10,7,3); rect(navy,-5,-10,7,3);
  fill(navy,'M-30 -8Q-2 -5 34 -10L23 -1Q7 2 -23 -1Z');
  fill(red,'M-28 -5Q0 -2 30 -7L27 -4Q0 1 -26 -3Z');
  line(chalk,1.6,-30,-8,34,-10);
  const reach=Math.tanh(breeze*3);
  fill(red,`M-2 -63l${reach*14} ${9-abs(reach)*7+sin(5*time)}L-2 -58Z`);
  g.restore();
  oval(chalk,186,482.7+bob,29+sin(wave)*5,.65);

  // Alternating bands stay attached as the windsock sags or turns.
  const gust=abs(breeze), heading=breeze<0?-1:1;
  const theta=PI*.5*(1-gust)+gust*(.06+.06*sin(4*time));
  g.save();g.translate(565,412);g.scale(heading,1);g.rotate(theta);
  line(navy,1.2,0,0,7,-7);line(navy,1.2,0,0,7,7);
  const point=(i,side)=>{
    const x=7+7*i;
    const y=side*(7-i*.71)+i*.52*gust*sin(time*5-i*.88)+i*.3*heading*sin(2*time);
    return x+' '+y;
  };
  for(let i=0;i<5;i++) {
    fill(i%2?chalk:red,`M${point(i,-1)}L${point(i+1,-1)}L${point(i+1,1)}L${point(i,1)}Z`);
    fill('#1420392b',`M${point(i,.38)}L${point(i+1,.38)}L${point(i+1,1)}L${point(i,1)}Z`);
  }
  line(navy,1.4,7,-7,7,7);
  g.restore();
}

// Store only the current still scenery. During sunset, render it directly.
let backdrop;
export function drawCoast(ctx, {time=0, night=0, breeze=0}) {
  const n=clamp(night);
  ctx.save();
  if((n===0 || n===1) && typeof OffscreenCanvas==='function') {
    const scale=Math.min(2.5,Math.max(1,Math.abs(ctx.getTransform().a)));
    const width=Math.ceil(1000*scale),height=Math.ceil(620*scale);
    if(!backdrop || backdrop.width!==width || backdrop.n!==n){
      const canvas=new OffscreenCanvas(width,height);
      const g=canvas.getContext('2d');
      g.scale(width/1000,height/620);
      paintScene(g,n);
      backdrop={canvas,width,n};
    }
    ctx.drawImage(backdrop.canvas,0,0,1000,620);
  } else paintScene(ctx,n);
  movingDetails(ctx,n,time,Math.max(-1,Math.min(1,breeze)));
  ctx.restore();
}
