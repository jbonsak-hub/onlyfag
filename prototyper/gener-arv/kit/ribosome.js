// The ribosome that reads mRNA. The picture is a function of one number, so the
// same drawing can be stepped by a student or played and rewound as a film.
//   u from -1 to 0: the parts meet. From i to i+1: amino acid number i+2 is added.
//   After the last one: a stop codon, and everything lets go.
import {art,picture,tinted,has,drawBase,tube,ball,label,clamp,lerp,smooth,easeInOut,easeOut,rnaPair,mix,light,dark,ink,tau} from './paint.js?v=20261230-ga1';
import {aminoColor,codons,readAll} from './code.js?v=20261230-ga1';

export const ribosomeArt=['ribo-large-back','ribo-large-front','ribo-small-back','ribo-small-front','trna-p','trna-a'];
export const ribosomeColor='#6d8fe6',smallColor='#2fb391';
const step=22.2,pitch=step/3,centre={large:[-14,54],p:[-22.52,36],a:[8.49,36]},size={large:[840/3.05,1010/3.05],trna:[220/3.05,320/3.05]};
const tip={p:[-17.5,75],a:[-9.3,74]};
export const phases={arrive:.36,check:.5,bond:.7};

// The way out for the chain: up through the tunnel, and then freely.
const way=(()=>{
  const out=[[-13,75]];let heading=Math.PI/2;
  for (let s=1;s<520;s++) {
    const [x,y]=out[s-1],free=s-128;
    heading=free<0?Math.PI/2+.16*Math.sin(s/19):Math.PI/2-1.75*smooth(0,70,free)+.75*Math.sin(free/17)*smooth(10,60,free);
    out.push([x+Math.cos(heading),y+Math.sin(heading)]);
  }
  return out;
})();
export const chainAt=s=>way[Math.round(clamp(s,0,way.length-1))];

export class Ribosome {
  constructor(rna) {
    this.rna=rna;this.codons=codons(rna);this.acids=readAll(rna).filter(a=>a!=='Stopp');
    this.stops=this.acids.length<this.codons.length;
    this.view={x:-10,y:46,scale:2};this.cut=1;this.time=0;this.visitor=null;this.lit=-1;this.front=1;
  }
  // The last amino acid is in place, and the stop codon is next.
  get last(){return this.acids.length-1;}
  screen(w,h) {const {x,y,scale}=this.view;return (px,py)=>[w/2+(px-x)*scale,h/2-(py-y)*scale];}
  // Where the student should look: the codon in the A site.
  site(w,h,x=11.1,y=0) {return this.screen(w,h)(x,y);}
  part(c,at,name,[cx,cy],[sx,sy],{dx=0,dy=0,angle=0,alpha=1,color}={}) {
    const [x,y]=at(cx+dx,cy+dy),k=this.view.scale;
    picture(c,name,x,y,sx*k,{h:sy*k,angle,alpha,color});
  }
  acid(c,x,y,r,short,{alpha=1}={}) {
    ball(c,x,y,r,aminoColor(short),alpha);
    if (r>9) label(c,short,x,y+.5,{size:Math.min(13,r*.78),weight:800,color:'#0b2130',halo:false,alpha});
  }
  trna(c,at,codon,{place='a',dx=0,dy=0,angle=0,alpha=1,blend=0,short,loaded=true,letters=true,release=false,dim=0}={}) {
    const k=this.view.scale,color=release?'#ff6b6b':mix(light(aminoColor(short),.34),'#27414f',dim);
    const name=place==='a'?'trna-a':'trna-p',home=centre[place];
    if (blend>0&&blend<1) {
      if (blend<.62) this.part(c,at,'trna-a',centre.a,size.trna,{dx:dx-step*blend,dy,angle,alpha,color});
      if (blend>.3) this.part(c,at,'trna-p',centre.p,size.trna,{dx:dx+step*(1-blend),dy,angle,alpha:alpha*smooth(.3,.62,blend),color});
    } else this.part(c,at,name,home,size.trna,{dx,dy,angle,alpha,color});
    if (letters) {
      const foot=(place==='a'?11.1:-11.1)-(blend>0&&blend<1?step*blend:0),turn=(px,py)=>{
        const [hx,hy]=home,rx=px-hx,ry=py-hy;return at(hx+dx+rx*Math.cos(-angle)-ry*Math.sin(-angle),hy+dy+rx*Math.sin(-angle)+ry*Math.cos(-angle));
      };
      [...codon].forEach((letter,i)=>{const [x,y]=turn(foot+(i-1)*pitch,7.4);drawBase(c,release?letter:rnaPair[letter],x,y,pitch*k*.94,11.2*k,{alpha:alpha*(release?0:1),angle});});
      if (release) {const [x,y]=turn(foot,2);label(c,'stopp',x,y,{size:Math.max(11,6.4*k),weight:800,color:'#ffe1e1',alpha});}
    }
    if (loaded&&short) {
      const t=blend>0&&blend<1?[lerp(tip.a[0],tip.p[0]+0,blend),74.6]:tip[place],[hx,hy]=home,rx=t[0]-hx,ry=t[1]-hy;
      const [x,y]=at(hx+dx+rx*Math.cos(-angle)-ry*Math.sin(-angle),hy+dy+rx*Math.sin(-angle)+ry*Math.cos(-angle));
      this.acid(c,x,y,6.7*k,short,{alpha});
    }
  }
  strand(c,at,w,slide,{alpha=1,sag=0}={}) {
    const k=this.view.scale,text=this.rna,y0=-15.5,x0=-11.1-step/2-slide*step,line=[],top=i=>{const x=x0+(i+.5)*pitch;return y0-sag*(Math.abs(x)*.02)-Math.max(0,Math.abs(x+0)-62)**2*.0016*(1+.15*Math.sin(this.time*.7+i*.3));};
    const lead=9,tail=9;
    for (let i=-lead;i<=text.length+tail;i++) line.push(at(x0+i*pitch,top(i)-1.5));
    c.save();c.globalAlpha*=alpha;tube(c,line,3.6*k,'#e58bd0');
    for (let i=0;i<text.length;i++) {
      const [x,y]=at(x0+(i+.5)*pitch,top(i));if (x<-30||x>w+30) continue;
      const codon=Math.floor(i/3),near=clamp(1-(Math.abs(x0+(i+.5)*pitch)-36)/46);
      drawBase(c,text[i],x,y,pitch*k*.94,11.2*k,{up:true,dim:.46*(1-near),lit:codon===this.lit?.8:0});
    }
    c.restore();
  }
  // s is the distance from the place where the bonds are made.
  chain(c,at,list,{gap=10.6,offset=0,alpha=1,loose=0}={}) {
    const k=this.view.scale,n=list.length,points=[];
    for (let i=0;i<n;i++) {
      const s=(n-1-i)*gap+offset,[x,y]=chainAt(s),free=smooth(110,190,s)*3+loose*3,wx=-12+(i-(n-1)/2)*Math.min(10.6,190/n),wy=112+17*Math.sin(i*.85);
      points.push(at(lerp(x,wx,loose)+free*Math.sin(this.time*1.1+i*.7),lerp(y,wy,loose)+free*Math.cos(this.time*.9+i*.5)));
    }
    c.save();c.globalAlpha*=alpha;
    if (n>1) {c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=3.6*k;c.lineCap=c.lineJoin='round';c.strokeStyle='#e9f0f3';c.stroke();}
    points.forEach(([x,y],i)=>this.acid(c,x,y,6.1*k,list[i]));
    c.restore();
    return points;
  }
  draw(c,w,h,u) {
    const at=this.screen(w,h),N=this.acids.length,front=clamp(1-this.cut)*this.front;
    const start=u<0,meet=clamp(u+1),i=clamp(Math.floor(u),0,N-1),f=start?0:u>=N-1&&!this.stops?0:u-i,ending=!start&&u>=N-1&&this.stops;
    // The large part comes last, and leaves first.
    const land=start?1-easeOut(smooth(.62,1,meet)):ending?smooth(.72,1,f):0,away=start?1-smooth(.0,.24,meet):0;
    const big={dx:land*(ending?150:46),dy:land*(ending?70:128),alpha:1-land*(start?1:.78)},small={dx:0,dy:-away*90-(ending?land*34:0),alpha:1-away-(ending?land*.45:0)};
    this.part(c,at,'ribo-large-back',centre.large,size.large,big);
    this.part(c,at,'ribo-small-back',centre.large,size.large,small);
    const move=ending||start?0:smooth(phases.bond,.96,f),slide=i+move,joined=!start&&!ending&&f>=lerp(phases.check,phases.bond,.55);
    this.strand(c,at,w,slide,{alpha:start?smooth(.05,.3,meet):1});
    if (start) {
      const come=easeInOut(smooth(.28,.6,meet));
      if (come>0) this.trna(c,at,this.codons[0],{place:'p',dx:lerp(-70,0,come),dy:lerp(80,0,come),angle:lerp(-.5,0,come),alpha:smooth(.28,.38,meet),short:this.acids[0]});
    } else if (ending) {
      const come=easeInOut(smooth(0,.34,f)),free=smooth(.46,1,f),leave=smooth(.7,1,f);
      this.trna(c,at,this.codons[i],{place:'p',short:this.acids[i],loaded:false,dx:-leave*70,dy:leave*20,angle:-leave*.4,alpha:1-leave});
      if (f>0) this.trna(c,at,this.codons[i+1],{place:'a',release:true,loaded:false,dx:lerp(80,0,come)+leave*60,dy:lerp(46,0,come),angle:lerp(.45,0,come),alpha:smooth(0,.12,f)*(1-leave)});
      this.chain(c,at,this.acids.slice(0,i+1),{offset:free*40,loose:easeInOut(free)});
    } else {
      const come=easeInOut(smooth(0,phases.arrive,f)),hop=smooth(phases.check,phases.bond,f),next=this.acids[i+1];
      // The empty tRNA goes out on the left.
      if (i>0&&f<.3) {const out=smooth(0,.3,f);this.trna(c,at,this.codons[i-1],{place:'p',short:this.acids[i-1],loaded:false,dx:-step-out*64,dy:out*24,angle:-out*.42,alpha:1-out,letters:out<.05});}
      this.trna(c,at,this.codons[i],{place:'p',short:this.acids[i],loaded:false,dx:-step*move,dy:0});
      if (next&&f>0) this.trna(c,at,this.codons[i+1],{place:'a',short:next,loaded:!joined,dx:lerp(86,0,come),dy:lerp(48,0,come),angle:lerp(.48,0,come),alpha:smooth(0,.1,f),blend:move});
      const list=this.acids.slice(0,i+1);
      // The chain is moved over to the new amino acid, which becomes the last one.
      if (joined) this.chain(c,at,[...list,next]);
      else this.chain(c,at,list,{offset:hop*10});
    }
    if (this.visitor) this.trna(c,at,this.visitor.codon,this.visitor);
    if (front>0) {
      this.part(c,at,'ribo-small-front',centre.large,size.large,{...small,alpha:small.alpha*front});
      this.part(c,at,'ribo-large-front',centre.large,size.large,{...big,alpha:big.alpha*front});
    }
  }
}
