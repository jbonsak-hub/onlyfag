// The globe on WebGL 2. One shader finds the position of every pixel on the
// sphere and looks it up in three tile pyramids: photo, terrain and heights.
// Tiles stream in one by one, also while the globe moves. A coarser tile is
// shown until the sharp one is ready, so the map never waits for a full view.
//
// Levels 1-5 come from tiles/ on this site (scripts/build-globe-tiles.py).
// Close-ups continue with EOX Sentinel-2, Mapzen terrain and the JRC map of
// surface water in the same grid.
const eox='https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/';
// Aerial photos for chosen places, only below the finest satellite level.
const aerial='https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/';
const eoxUrl=(z,x,y)=>eox+z+'/'+y+'/'+x+'.jpg',aerialUrl=(z,x,y)=>aerial+z+'/'+y+'/'+x;
const heightSource='https://elevation-tiles-prod.s3.amazonaws.com/terrarium/';
const jrc='https://storage.googleapis.com/global-surface-water/tiles2021/occurrence/';
// The water map ends at 78 degrees north and 59 south.
const mapped=(z,y)=>y>=9*2**(z-6)&&y<45*2**(z-6);
const local=new URL('tiles/',import.meta.url).href, version='?v=1';
const size=256, mips=5, grid=128, tau=2*Math.PI;
const fadeTime=260;

// Optional terrain view, used by the oral exercises. The height pyramid then holds
// metres, slope and shade in half floats, so the view can be coloured by the
// highest and lowest ground on screen, and flat land gets a stronger light.
const terrainView={
  uniforms:`uniform float terrain,joined;uniform vec3 relief;   // lowest and highest metre, exaggeration
vec3 tint(float t){
  vec3 c=mix(vec3(.420,.590,.390),vec3(.640,.735,.480),smoothstep(0.,.18,t));
  c=mix(c,vec3(.850,.810,.600),smoothstep(.14,.40,t));
  c=mix(c,vec3(.800,.665,.465),smoothstep(.36,.62,t));
  c=mix(c,vec3(.655,.500,.385),smoothstep(.58,.84,t));
  return mix(c,vec3(.560,.460,.420),smoothstep(.82,1.,t));
}
vec3 sound(float d){
  vec3 c=mix(vec3(.610,.800,.870),vec3(.520,.740,.840),smoothstep(0.,180.,d));
  c=mix(c,vec3(.330,.590,.745),smoothstep(180.,1400.,d));
  c=mix(c,vec3(.205,.465,.660),smoothstep(1400.,3600.,d));
  c=mix(c,vec3(.115,.330,.545),smoothstep(3600.,5600.,d));
  return mix(c,vec3(.030,.120,.270),smoothstep(5600.,9500.,d));
}
float slopeLight(vec2 g,vec2 from){return max(0.,(dot(g,from)*.71+.71)/sqrt(1.+dot(g,g)));}
float hillLight(vec2 g){return .62*slopeLight(g,vec2(.707,.707))+.2*slopeLight(g,vec2(1.,.1))+.18*slopeLight(g,vec2(.1,1.));}
`,
  read:`vec4 fine=tile(heightMap,heightIndex,q,dx,dy,heightCell,heightAt);
  // The photo takes a softer shade than the bare ground, so cliffs do not glitter.
  float soften=terrain<1. ? mix(tile(heightMap,heightIndex,q,dx*2.6,dy*2.6,heightCell,heightAt).a,fine.a,terrain) : fine.a;
  // The joined view keeps the full shade of the front page globe. The plain photo keeps little.
  soften=mix(soften,mix(128./255.,fine.a,joined),(1.-terrain)*mix(.72*smoothstep(4.,9.,zoomLevel),1.,joined));
  vec2 height=vec2(soften,(128.+127.*sign(fine.r)*sqrt(min(1.,fine.r>0. ? fine.r/5000. : -fine.r/6000.)))/255.);
  vec3 atlasBed=ground.rgb;float atlasLake=ground.a;`,
  paint:`if(terrain<1.){
      // Dark forest and shaded valleys are lifted by how dark the wider area is.
      vec3 around=blurred(q,dx*24.,dy*24.);
      float lift=mix(1.,clamp(.27/max(.06,dot(around,vec3(.3,.59,.11))),1.,1.65),(1.-wet)*smoothstep(5.,9.,zoomLevel));
      lift=1.+(lift-1.)*mix(.55,.34,joined);
      c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.-.42*(lift-1.))*lift;
      // Close up, gentle slopes get the light of the terrain view, so ravines and terraces show.
      if(joined>0.){
        vec2 g=fine.gb*min(relief.z,2.2)*pow(length(fine.gb)+.012,-.33);
        float light=clamp(hillLight(g)/.71*.8,0.,1.3),shown=joined*smoothstep(40.,260.,zoomLevel)*.7*(1.-wet);
        c*=mix(vec3(1.),mix(vec3(.30,.34,.46),vec3(1.30,1.27,1.20),light),shown);
      }
      // Snow keeps its shape instead of turning into one white field.
      float top=max(c.r,max(c.g,c.b));
      if(top>.66)c*=mix(1.,(.66+.32*(1.-exp((.66-top)/.32)))/top,smoothstep(5.,9.,zoomLevel));
    }
    if(terrain>0.){
      float close=smoothstep(6.5,11.,zoomLevel);
      vec3 view=atlasBed*(1.16-.16*atlasBed);
      if(close>0.){
        // Gentle slopes get more contrast than steep ones, so moraines and terraces show beside mountains.
        vec2 g=fine.gb*relief.z*pow(length(fine.gb)+.008,-.33);
        float light=hillLight(g);
        // Some satellite tiles have no clear sea colour. No dry land lies this deep.
        // Dark lava on steep slopes can be mistaken for water. The bottoms of the largest lakes are below sea level, but they are not sea.
        float slope=length(fine.gb),still=wet*(1.-smoothstep(.22,.42,slope)*smoothstep(6.,30.,fine.r));
        float sea=max(still,smoothstep(-450.,-600.,fine.r)),under=sea*smoothstep(4.,-1.,fine.r)*(1.-smoothstep(.2,.8,atlasLake));
        vec3 ground=tint(pow(clamp((fine.r-relief.x)/(relief.y-relief.x),0.,1.),.72));
        // Snow and ice are white over a wider area. Towns and quarries are not.
        vec3 wide=blurred(q,dx*10.,dy*10.);
        float ice=smoothstep(.60,.88,min(land.r,min(land.g,land.b)))*smoothstep(.55,.72,min(wide.r,min(wide.g,wide.b)));
        ground=mix(ground,vec3(.93,.965,.99),ice*.85);
        ground=mix(ground,vec3(.300,.560,.730),sea*(1.-under));
        float depth=max(0.,-fine.r);
        vec2 floorGrade=fine.gb*mix(3.,14.,smoothstep(30.,900.,depth));
        float seabed=mix(1.,.38+.87*(.7*slopeLight(floorGrade,vec2(.707,.707))+.3*slopeLight(floorGrade,vec2(1.,.1)))/.71*.72,smoothstep(20.,260.,depth));
        vec3 shade=mix(vec3(.30,.33,.42),vec3(1.09,1.07,1.02),clamp(light/.71*.78,0.,1.25));
        ground*=mix(shade,vec3(1.),sea*(1.-under)*.9);
        // Fjords without soundings get the same blue as lakes when close.
        vec3 water=mix(vec3(.300,.560,.730),sound(depth),max(smoothstep(0.,25.,depth),1.-smoothstep(30.,90.,zoomLevel)));
        view=mix(view,mix(ground,water*seabed,under),close);
      }
      c=mix(c,view,terrain*(1.-polar));
    }`,
  copy:`{
    float shade=texelFetch(sheet,i+ivec2(0,1056),0).r,h=(plane(at,vec2(0.,1584.))*255.-128.)/127.;
    float steep=(shade*255.-128.)/122.*.02;
    color=vec4(h*abs(h)*(h>0. ? 5000. : 6000.),steep,steep,shade);
  }`
};

const vertex=`#version 300 es
in vec2 point;uniform vec2 view;uniform float radius;
void main(){gl_Position=vec4(point*2.*(radius*1.16+2.)/view,0.,1.);}`;

const fragment=(composition,detail)=>`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp usampler2D;
uniform sampler2DArray photoMap,bedMap,heightMap,waterMap;
uniform usampler2D photoIndex,bedIndex,heightIndex,waterIndex;
uniform sampler2D caps,lights;
uniform vec2 view;
uniform float radius,zoomLevel,terrainOnly,night,halo,dusky,drought;
uniform vec4 pole;            // sin and cos of the centre latitude and longitude
uniform vec3 sun;
uniform ivec3 photoCell,bedCell,heightCell,waterCell;   // centre cell and level
uniform vec2 photoAt,bedAt,heightAt,waterAt;            // centre inside that cell
uniform vec4 effects;
uniform vec2 landStyle;
${detail?terrainView.uniforms:''}out vec4 color;
const float hasOcean=1.;

vec4 part(sampler2DArray map,ivec2 cell,vec2 at,vec2 dx,vec2 dy,uint layer,uint depth){
  int d=int(depth);
  float k=1./float(1<<d);
  vec2 st=(vec2(cell&((1<<d)-1))+at)*k;
  return textureGrad(map,vec3(st,float(layer)),dx*k,dy*k);
}
vec3 blurred(vec2 q,vec2 dx,vec2 dy){
  float n=float(1<<photoCell.z);
  int last=(1<<photoCell.z)-1;
  vec2 at=q*n+photoAt,whole=floor(at);
  ivec2 cell=photoCell.xy+ivec2(whole);
  cell.y=clamp(cell.y,0,last);cell.x&=last;
  uvec4 e=texelFetch(photoIndex,cell&${grid-1},0);
  return part(photoMap,cell,at-whole,dx*n,dy*n,e.r,e.g).rgb;
}
vec4 tile(sampler2DArray map,usampler2D index,vec2 q,vec2 dx,vec2 dy,ivec3 centre,vec2 inside){
  float n=float(1<<centre.z);
  int last=(1<<centre.z)-1;
  vec2 at=q*n+inside,whole=floor(at);
  ivec2 cell=centre.xy+ivec2(whole);
  at-=whole;
  if(cell.y<0){cell.y=0;at.y=0.;}
  if(cell.y>last){cell.y=last;at.y=1.;}
  cell.x&=last;
  uvec4 e=texelFetch(index,cell&${grid-1},0);
  dx*=n;dy*=n;
  uint fade=e.a>>4u;
  vec4 fine=part(map,cell,at,dx,dy,e.r,e.g);
  if(fade<15u)fine=mix(part(map,cell,at,dx,dy,e.b,e.a&15u),fine,float(fade)/15.);
  return fine;
}
// Exact for the tiny angles of a close-up, where atan and log lose digits.
float arc(float y,float x){
  float t=y/x;
  return x>0.&&abs(t)<.06 ? t*(1.-t*t*(1./3.-t*t*(.2-t*t/7.))) : atan(y,x);
}
float artanh(float t){
  return abs(t)<.06 ? t*(1.+t*t*(1./3.+t*t*(.2+t*t/7.))) : .5*log((1.+t)/(1.-t));
}
void main(){
  vec2 p=(gl_FragCoord.xy-view*.5)/radius;
  float d=length(p);
  float coverage=clamp((1.-d)*radius+.5,0.,1.);
  // A thin, faint atmosphere against the night sky, and none on a light page.
  vec3 sky=vec3(.42,.66,.95);
  float lit=mix(1.,smoothstep(-.35,.3,dot(vec3(p/max(d,1e-4),0.),sun)),night);
  float glow=halo*lit*dusky*.40*exp(-max(0.,d-1.)*55.)*(1.-smoothstep(1.03,1.08,d));
  if(d>.99998)p*=.99998/d;
  float dd=dot(p,p),z=sqrt(1.-dd);
  vec3 n=vec3(p,z);
  float forward=z*pole.y-p.y*pole.x;
  float rise=p.y*pole.y-pole.x*dd/(1.+z);
  float north=clamp(pole.x+rise,-1.,1.);
  vec2 q=vec2(arc(p.x,forward),-artanh(clamp(rise/(pole.y*pole.y-pole.x*rise),-.99999,.99999)))/6.283185307;
  vec2 dx=dFdx(q),dy=dFdy(q);
  dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
  if(coverage<=0.){
    if(glow<.004)discard;
    color=vec4(sky*glow,glow);
    return;
  }
  dx*=.78;dy*=.78;
  vec3 land=tile(photoMap,photoIndex,q,dx,dy,photoCell,photoAt).rgb;
  vec4 ground=tile(bedMap,bedIndex,q,dx,dy,bedCell,bedAt);
  ${detail?terrainView.read:'vec2 height=tile(heightMap,heightIndex,q,dx,dy,heightCell,heightAt).rg;'}
  vec3 bed=ground.rgb;
  // Web Mercator ends at 85 degrees. Two small images cover the poles.
  float polar=smoothstep(.9917,.9956,abs(north));
  if(polar>0.){
    vec2 a=vec2(p.x*pole.w+forward*pole.z,forward*pole.w-p.x*pole.z);
    float r=length(a),s=.5*asin(min(1.,r))/.19634954/max(r,1e-5);
    vec2 st=(.5+a*s)*.5;
    if(north<0.)st.x+=.5;
    land=mix(land,textureLod(caps,st,0.).rgb,polar);
    bed=mix(bed,textureLod(caps,st+vec2(0.,.5),0.).rgb,polar);
    height=mix(height,vec2(128./255.),polar);
  }
  float gain=.68+.40*max(0.,dot(n,vec3(-.40,.44,.805)));
  vec3 c=land*(1.73-.73*land);
  float water=0.;
  if(terrainOnly>.5)c=bed;
  else if(any(greaterThan(effects,vec4(0.)))||landStyle.y!=0.||landStyle.x!=1.){
    vec2 uv=vec2(0.,.5-asin(north)/3.141592654);
    float overview=1.-smoothstep(4.,20.,zoomLevel);
    float mapped=ground.a*(1.-smoothstep(3.5,10.,zoomLevel));
    float level=(height.g*255.-128.)/127.;
    // The terrain model follows bedrock under the ice sheets, partly below sea level,
    // and has a hole in Lake Superior. Neither ice nor a mapped lake is sea.
    level=mix(level,max(level,.02),max(smoothstep(.55,.7,min(land.r,min(land.g,land.b))),smoothstep(.2,.8,ground.a)));
    // Close-ups: the water map knows what is water, so dark forest and lava stay
    // land. Before that the atlas tells the sea from land below sea level.
    float near=smoothstep(3.5,10.,zoomLevel),wet=0.,fill=0.,bright=max(land.r,land.g);
    float atlas=clamp((bed.b-bed.r-.07)*9.,0.,1.);
    if(near>0.){
      wet=smoothstep(.28,.62,tile(waterMap,waterIndex,q,dx,dy,waterCell,waterAt).r);
      // Among skerries the map is too coarse, but the photo has one blue for the sea.
      fill=clamp((land.b-land.r-.10)*14.,0.,1.)*clamp((land.b-land.g-.05)*20.,0.,1.);
      wet=max(wet,fill*(1.-smoothstep(.36,.46,land.b))*(1.-smoothstep(.06,.12,level)));
      // Without the water map: below sea level and almost black in the photo.
      wet=max(wet,drought*smoothstep(-.002,-.02,level)*(1.-smoothstep(.09,.17,bright)));
      // The water map has holes far out at sea. No dry land lies this deep.
      wet=max(wet,1.-smoothstep(-.42,-.32,level));
      if(north>.9783||north<-.856)wet=smoothstep(-.004,-.016,level)*(1.-smoothstep(.3,.5,bright));
    }
    float drowned=mix(atlas,wet,near);
    level=mix(max(level,0.),level,drowned);
    float up=mix(1.,smoothstep(-.012,.012,level),drowned);
    vec4 m=vec4(mix(128./255.,height.r,up),max(0.,level)*level,max(0.,-level)*-level,mix(height.r,128./255.,up));
    // The depth and the photo give the water its colour.
    vec3 waters=vec3(0.);
    if(near>0.){
      m.r=mix(m.r,128./255.,.35*smoothstep(60.,250.,zoomLevel));
      float sea=smoothstep(0.,.05,-level),deep=m.b;
      float broad=smoothstep(.45,.95,tile(waterMap,waterIndex,q,dx*14.,dy*14.,waterCell,waterAt).r);
      waters=mix(vec3(.050,.125,.165),vec3(.062,.172,.245),broad);
      waters=mix(waters,vec3(.092,.262,.365),sea);
      waters=mix(waters,vec3(.055,.180,.298),smoothstep(.01,.30,deep));
      waters=mix(waters,vec3(.026,.098,.200),smoothstep(.30,1.,deep));
      float relief=1.5*effects.z*(m.a*255.-128.)/128.*smoothstep(.006,.035,deep);
      waters+=relief*(relief<0. ? .62*waters : vec3(.10,.19,.25));
      // Silt, algae and reefs keep the colour they have in the photo. The open sea
      // does not: there the photo only shows the edges between satellite passes.
      vec3 soft=blurred(q,dx*6.,dy*6.);
      float silt=smoothstep(mix(.10,.19,sea),mix(.32,.42,sea),bright)*(1.-smoothstep(.02,.10,deep))*(1.-fill);
      vec3 seen=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.68)*.88;
      waters=mix(waters+.4*soft*(1.-sea),seen,silt);
      // Let the shared formula draw plain land on one side and plain sea on the other.
      bed=mix(bed,mix(vec3(.35,.34,.28),mix(vec3(.33,.57,.67),bed,atlas),wet),near);
      land=mix(land,vec3(.08,.17,.25),wet*near);
    }
    ${composition}
    c=mix(c,waters,wet*mix(near,smoothstep(3.,11.,zoomLevel),smoothstep(0.,.05,-level)));
    ${detail?terrainView.paint:''}
  }
  c*=gain;
  // Sunlight glitters faintly in open water, and the air turns blue at the edge.
  float glint=pow(max(0.,dot(n,vec3(-.2105,.2316,.9498))),90.);
  c+=vec3(1.,.96,.86)*glint*.08*water*(1.-smoothstep(1.4,3.2,zoomLevel))*(1.-night)*halo;
  if(night>0.){
    float day=smoothstep(-.10,.13,dot(n,sun));
    vec2 at=vec2(atan(p.x*pole.w+forward*pole.z,forward*pole.w-p.x*pole.z)/6.283185307+.5,.5-asin(north)/3.141592654);
    vec2 gx=vec2(dx.x,dFdx(at.y)),gy=vec2(dy.x,dFdy(at.y));
    float lamp=textureGrad(lights,at,gx,gy).r;
    vec3 dark=c*vec3(.085,.11,.17)+vec3(.004,.009,.022)+vec3(1.,.78,.45)*lamp*(1.2+1.1*(1.-smoothstep(1.,4.,zoomLevel)));
    float dusk=smoothstep(-.14,.02,dot(n,sun))*(1.-smoothstep(.02,.24,dot(n,sun)));
    c=mix(c,mix(dark,c*1.06,day)+vec3(.20,.085,.02)*dusk*.55,night);
  }
  float rim=pow(1.-z,3.);
  c=mix(c,vec3(.34,.62,.93)*(.35+.65*lit),halo*(.02*(1.-z)+.30*rim)*lit);
  // The canvas has premultiplied alpha, the default. Some browsers ignore a
  // request for the other kind, and then a faint glow turns into a solid ring.
  color=vec4(mix(sky*glow,clamp(c,0.,1.),coverage),mix(glow,1.,coverage));
}`;

// Copy the four map tiles of one local image into the four pyramids.
const copy=detail=>`#version 300 es
precision highp float;
uniform sampler2D sheet;uniform ivec2 quarter;uniform int kind;
out vec4 color;
float plane(vec2 at,vec2 from){
  // Half resolution planes. Never read across the edge of the plane.
  vec2 st=clamp(at*.5,vec2(.5),vec2(255.5))+from;
  return textureLod(sheet,st/vec2(textureSize(sheet,0)),0.).r;
}
void main(){
  vec2 at=gl_FragCoord.xy+vec2(quarter*${size});
  ivec2 i=ivec2(at);
  if(kind==0)color=vec4(texelFetch(sheet,i,0).rgb,1.);
  else if(kind==1)color=vec4(texelFetch(sheet,i+ivec2(0,528),0).rgb,plane(at,vec2(0.,1856.)));
  else if(kind==2)${detail?terrainView.copy:'color=vec4(texelFetch(sheet,i+ivec2(0,1056),0).r,plane(at,vec2(0.,1584.)),0.,1.);'}
  else if(kind==3){
    // Water until the detailed map arrives: lakes, and everything below the sea.
    vec3 bed=texelFetch(sheet,i+ivec2(0,528),0).rgb;
    float sea=step(plane(at,vec2(0.,1584.)),.4975)*step(.12,bed.b-bed.r);
    color=vec4(max(sea,plane(at,vec2(0.,1856.))),0.,0.,1.);
  }
  else if(kind==4)color=vec4(texelFetch(sheet,i,0).rgb,plane(at,vec2(0.,528.)));
  else color=vec4(texelFetch(sheet,i,0).b,0.,0.,1.);
}`;

function compile(gl,vs,fs){
  const program=gl.createProgram();
  for(const [type,text] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,text);gl.compileShader(shader);
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program,0,'point');
  gl.linkProgram(program);
  return program;
}
function uniforms(gl,program){
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'Shaderfeil');
  const out={};
  for(let i=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){
    const {name}=gl.getActiveUniform(program,i);
    out[name]=gl.getUniformLocation(program,name);
  }
  return out;
}

const keyOf=(z,x,y)=>(z*262144+y)*262144+x;
const nodes=new Map();
// Centre, bounding sphere and lowest latitude of a map tile.
export function node(z,x,y){
  const key=keyOf(z,x,y);
  let t=nodes.get(key);
  if(t)return t;
  const n=2**z,lat=v=>Math.atan(Math.sinh(Math.PI*(1-2*v/n)));
  const top=lat(y),bottom=lat(y+1),west=x/n*tau-Math.PI,east=(x+1)/n*tau-Math.PI;
  const at=(a,b)=>[Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b),Math.sin(a)];
  const mid=(top+bottom)/2,axis=(west+east)/2,v=at(mid,axis);
  let reach=0;
  for(const a of [top,mid,bottom])for(const b of [west,axis,east]){
    const w=at(a,b);
    reach=Math.max(reach,Math.hypot(w[0]-v[0],w[1]-v[1],w[2]-v[2]));
  }
  t={z,x,y,key,v,reach:Math.min(2,reach*1.02),scale:Math.max(Math.cos(top),Math.cos(bottom))};
  if(top>0&&bottom<0)t.scale=1;
  if(nodes.size>9000)nodes.clear();
  nodes.set(key,t);
  return t;
}

// Visible tiles, coarser towards the edge of the globe where they are seen
// from the side. radius, width and height are in device pixels. `close` is a
// circle where finer tiles exist: {v,r,max}, with r as a chord on a unit globe.
export function select({lat,lon,radius,width,height},{sharp,max,close}){
  const st=Math.sin(lat),ct=Math.cos(lat),sl=Math.sin(lon),cl=Math.cos(lon);
  const right=width/2/radius,top=height/2/radius,out=[];
  function visit(z,x,y){
    const t=node(z,x,y),[a,b,c]=t.v,forward=a*cl+b*sl;
    const depth=forward*ct+c*st;
    if(depth< -t.reach)return;
    const dx=Math.abs(b*cl-a*sl),dy=Math.abs(c*ct-forward*st);
    if(dx-t.reach>right||dy-t.reach>top)return;
    const tilt=Math.min(1,Math.max(.05,depth+t.reach));
    const end=z<max||!close||Math.hypot(a-close.v[0],b-close.v[1],c-close.v[2])>close.r+t.reach?max:close.max;
    if(z<end && tau*radius*t.scale*Math.sqrt(tilt)>sharp*size*2**z){
      for(let i=0;i<4;i++)visit(z+1,2*x+(i&1),2*y+(i>>1));
    }else{
      t.distance=dx*dx+dy*dy;
      out.push(t);
    }
  }
  for(let i=0;i<4;i++)visit(1,i&1,i>>1);
  return out;
}

class Pyramid{
  constructor(gl,unit,{format,layout,sharp,max,layers}){
    Object.assign(this,{gl,unit,layout,sharp,max,layers});
    this.tiles=new Map();this.free=Array.from({length:layers},(_,i)=>layers-1-i);
    this.wanted=new Set();this.leaves=[];this.level=1;
    this.cells=new Uint8Array(grid*grid*4);
    this.map=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.map);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY,mips,format,size,size,layers);
    const set=(name,value)=>gl.texParameteri(gl.TEXTURE_2D_ARRAY,name,value);
    set(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);set(gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    set(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);set(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
    if(aniso)set(aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    this.index=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit+1);
    gl.bindTexture(gl.TEXTURE_2D,this.index);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8UI,grid,grid);
    for(const name of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,name,gl.NEAREST);
  }
  choose(camera,frame){
    let sharp=this.sharp;
    // A very large screen asks for more tiles than there is room for.
    do{this.leaves=select(camera,{sharp,max:this.max,close:this.close});sharp*=1.25;}while(this.leaves.length>this.layers-44);
    this.wanted.clear();
    for(let z=1;z<=2;z++)for(let i=0;i<4**z;i++)this.want(z,i%2**z,Math.floor(i/2**z),frame);
    for(const {z,x,y} of this.leaves){
      this.want(z,x,y,frame);
      if(z>4)this.want(z-2,x>>2,y>>2,frame);
    }
  }
  want(z,x,y,frame){
    const key=keyOf(z,x,y);
    this.wanted.add(key);
    const tile=this.tiles.get(key);
    if(tile)tile.used=frame;
  }
  // A layer for a new tile, taken from the tile that has been unused longest.
  room(key,now){
    if(!this.free.length){
      let oldest,old;
      for(const [k,t] of this.tiles)if(!this.wanted.has(k)&&(!old||t.used<old.used)){oldest=k;old=t;}
      if(!old)return -1;
      this.tiles.delete(oldest);this.free.push(old.layer);
    }
    const layer=this.free.pop();
    this.tiles.set(key,{layer,born:now,used:0});
    return layer;
  }
  ancestor(z,x,y,from,now){
    for(let d=from;d<z;d++){
      const tile=this.tiles.get(keyOf(z-d,x>>d,y>>d));
      if(tile&&(d===0||now-tile.born>=fadeTime))return {tile,d};
    }
    for(let d=from;d<z;d++){
      const tile=this.tiles.get(keyOf(z-d,x>>d,y>>d));
      if(tile)return {tile,d};
    }
    return null;
  }
  // Fill the page table: which layer covers each cell of the finest level.
  resolve(cx,cy,now){
    const list=[];
    let level=1,fading=false;
    const add=(z,x,y,deep)=>{
      if(!this.tiles.has(keyOf(z,x,y))&&deep&&z<(this.close?.max||this.max)){
        // While zooming out, keep finer tiles until the coarser one is ready.
        const children=[0,1,2,3].filter(i=>this.tiles.has(keyOf(z+1,2*x+(i&1),2*y+(i>>1))));
        if(children.length===4){for(const i of children)add(z+1,2*x+(i&1),2*y+(i>>1),false);return;}
      }
      const fine=this.ancestor(z,x,y,0,now);
      if(!fine)return;
      let coarse=fine,fade=15;
      const age=now-fine.tile.born;
      if(age<fadeTime){
        const older=this.ancestor(z,x,y,fine.d+1,now);
        if(older){coarse=older;fade=Math.max(0,Math.floor(15*age/fadeTime));fading=true;}
      }
      level=Math.max(level,z);
      list.push([z,x,y,fine.tile.layer,fine.d,coarse.tile.layer,coarse.d,fade]);
    };
    for(const {z,x,y} of this.leaves)add(z,x,y,true);
    this.level=level;
    const n=2**level,{cells}=this;
    const left=Math.floor(cx*n)-grid/2+1,above=Math.floor(cy*n)-grid/2+1;
    for(const [z,x,y,layer,d,below,e,fade] of list){
      const k=level-z,span=2**k;
      for(let j=Math.max(y*span,above);j<Math.min((y+1)*span,above+grid);j++)for(let i=0;i<span;i++){
        const col=x*span+i;
        // Ignore cells on the far side when a close-up level spans the world.
        if(n>grid&&((col-left)%n+n)%n>=grid)continue;
        const at=4*((j&grid-1)*grid+(col&grid-1));
        cells[at]=layer;cells[at+1]=d+k;cells[at+2]=below;cells[at+3]=e+k|fade<<4;
      }
    }
    const {gl}=this;
    gl.activeTexture(gl.TEXTURE0+this.unit+1);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,grid,grid,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,cells);
    return fading;
  }
}

export function createTiles(gl,{canvas,radiusFraction,composition,effects,redraw,detail=false}){
  detail=detail&&!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
  const program=compile(gl,vertex,fragment(composition,detail)),copier=compile(gl,`#version 300 es
    in vec2 point;void main(){gl_Position=vec4(point,0.,1.);}`,copy(detail));
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const small=Math.max(screen.width,screen.height)*Math.min(2,devicePixelRatio||1)<1900;
  const photo=new Pyramid(gl,0,{format:gl.RGBA8,sharp:1.12,max:detail?14:13,layers:small?160:240});
  const bed=new Pyramid(gl,2,{format:gl.RGBA8,sharp:1.35,max:6,layers:small?112:144});
  const height=new Pyramid(gl,4,detail?{format:gl.RGBA16F,sharp:1.35,max:14,layers:small?96:128}:{format:gl.RG8,sharp:1.9,max:12,layers:small?112:144});
  const water=new Pyramid(gl,9,{format:gl.R8,sharp:1.6,max:12,layers:small?112:144});
  const all=[photo,bed,height,water],names=['photo','bed','height','water'];
  function plain(unit,filter){
    const texture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([20,40,60,255]));
    return texture;
  }
  plain(6,gl.LINEAR);plain(7,gl.LINEAR);plain(8,gl.LINEAR);
  const source=gl.createFramebuffer(),target=gl.createFramebuffer();
  let at,to;
  // Let the driver compile in the background while the first tiles arrive.
  const compiling=gl.getExtension('KHR_parallel_shader_compile');
  function finish(){
    if(compiling&&![program,copier].every(p=>gl.getProgramParameter(p,compiling.COMPLETION_STATUS_KHR)))return false;
    at=uniforms(gl,program);to=uniforms(gl,copier);
    gl.useProgram(copier);gl.uniform1i(to.sheet,8);
    gl.useProgram(program);
    all.forEach((p,i)=>{gl.uniform1i(at[names[i]+'Map'],p.unit);gl.uniform1i(at[names[i]+'Index'],p.unit+1);});
    gl.uniform1i(at.caps,6);gl.uniform1i(at.lights,7);
    return true;
  }

  // Box filter each layer on its own. generateMipmap would redo the whole array.
  function shrink(pyramid,layer){
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,source);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,target);
    for(let i=1;i<mips;i++){
      gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,pyramid.map,i-1,layer);
      gl.framebufferTextureLayer(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,pyramid.map,i,layer);
      const s=size>>i;
      gl.blitFramebuffer(0,0,2*s,2*s,0,0,s,s,gl.COLOR_BUFFER_BIT,gl.LINEAR);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  function store(pyramid,key,image,layout){
    if(pyramid.tiles.has(key))return;
    const layer=pyramid.room(key,performance.now());
    if(layer<0)return;
    gl.activeTexture(gl.TEXTURE0+pyramid.unit);
    if(image.stat)pyramid.tiles.get(key).stat=image.stat;
    if(image.stat)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,layer,size,size,1,gl.RGBA,gl.FLOAT,image.pixels);
    else if(layout)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,layer,size,size,1,layout,gl.UNSIGNED_BYTE,image);
    else gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,layer,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,image);
    shrink(pyramid,layer);
  }
  function unpack({n,x,y},image,terrain){
    gl.activeTexture(gl.TEXTURE8);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    for(let i=0;i<4;i++)for(let kind=0;kind<4;kind++){
      if(terrain&&kind!==1)continue;
      const pyramid=all[kind],key=keyOf(n+1,2*x+(i&1),2*y+(i>>1));
      if(pyramid.tiles.has(key)||(!pyramid.wanted.has(key)&&pyramid.free.length<24))continue;
      paint(pyramid,key,i,terrain?4:kind);
    }
    gl.useProgram(program);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  function paint(pyramid,key,i,kind){
    const layer=pyramid.room(key,performance.now());
    if(layer<0)return;
    gl.useProgram(copier);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,pyramid.map,0,layer);
    gl.viewport(0,0,size,size);
    gl.uniform2i(to.quarter,i&1,i>>1);
    gl.uniform1i(to.kind,kind);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    shrink(pyramid,layer);
  }
  // The water map is coloured from red to blue. Blue is the share of the time
  // with water, and one channel is all the globe needs.
  function flood(key,image){
    if(water.tiles.has(key))return;
    gl.activeTexture(gl.TEXTURE8);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    paint(water,key,0,5);
    gl.useProgram(program);
    gl.viewport(0,0,canvas.width,canvas.height);
  }

  // One queue for all sources, ordered by what is missing most on screen.
  const jobs=new Map(),arrived=[];
  let frame=0,active=0,worker,workerFailed=false,started=performance.now(),ready=false,paused=false,wake,drought=false;
  const options={premultiplyAlpha:'none',colorSpaceConversion:'none'};
  async function image(url,signal,remote){
    const response=await fetch(url,remote?{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal}:{signal});
    if(!response.ok)throw Error('Kartflisen mangler');
    return createImageBitmap(await response.blob(),options);
  }
  function heights(job){
    if(!worker){
      worker=new Worker(new URL('tile-heights.js?v=2',import.meta.url),{type:'module'});
      worker.waiting=new Map();
      worker.onerror=()=>{workerFailed=true;for(const fail of worker.waiting.values())fail({error:true});};
      worker.onmessage=({data})=>{worker.waiting.get(data.id)?.(data);worker.waiting.delete(data.id);};
    }
    return new Promise((resolve,reject)=>{
      worker.waiting.set(job.id,data=>data.error?reject(Error('Høydedata mangler')):resolve(data.stat?data:data.pixels));
      job.controller.signal.addEventListener('abort',()=>{
        worker.postMessage({id:job.id,cancel:true});worker.waiting.delete(job.id);reject(Error('Avbrutt'));
      },{once:true});
      worker.postMessage({id:job.id,z:job.n,x:job.x,y:job.y,detail});
    });
  }
  // Above level 14 only aerial photos exist. A place can ask for them earlier where the satellite photo is poor.
  function photoUrl(z,x,y){
    const c=photo.close;
    if(z>14)return aerialUrl(z,x,y);
    if(!c||z<c.from)return eoxUrl(z,x,y);
    const n=2**z,lon=(x+.5)/n*2*Math.PI-Math.PI,lat=Math.atan(Math.sinh(Math.PI*(1-2*(y+.5)/n))),k=Math.cos(lat);
    return k*Math.cos(lon)*c.v[0]+k*Math.sin(lon)*c.v[1]+Math.sin(lat)*c.v[2]>Math.cos(c.r)?aerialUrl(z,x,y):eoxUrl(z,x,y);
  }
  function begin(job){
    active++;
    job.state='loading';
    const controller=job.controller=new AbortController(),{signal}=controller;
    const timer=setTimeout(()=>controller.abort(),15000);
    const {kind,n,x,y}=job;
    const load=kind==='height'?heights(job):image(
      kind==='photo'?photoUrl(n,x,y):kind==='water'?jrc+n+'/'+x+'/'+y+'.png':
        local+(kind==='bed'?'bed/':'')+n+'-'+x+'-'+y+'.webp'+version,signal,kind==='photo'||kind==='water');
    load.then(data=>{
      if(jobs.get(job.id)!==job){data.close?.();return;}
      job.state='arrived';job.data=data;arrived.push(job);redraw();
    },()=>{
      if(jobs.get(job.id)!==job)return;
      if(kind==='water')drought=true;
      // Try again a little later, but only if the tile is still on screen.
      job.state='failed';job.tries=(job.tries||0)+1;
      job.retry=performance.now()+Math.min(60000,1500*4**(job.tries-1));
      clearTimeout(wake);wake=setTimeout(redraw,1600);
    }).finally(()=>{clearTimeout(timer);active--;pump();});
  }
  function request(kind,n,x,y,priority){
    if(kind==='height'&&workerFailed)return;
    const id=kind+n+'/'+x+'/'+y;
    let job=jobs.get(id);
    if(!job)jobs.set(id,job={id,kind,n,x,y,state:'waiting',since:performance.now()});
    if(job.seen!==frame){job.seen=frame;job.priority=priority;}
    else job.priority=Math.min(job.priority,priority);
  }
  function pump(){
    if(paused)return;
    const now=performance.now(),limit=ready?12:16;
    if(active>=limit)return;
    const queue=[];
    let soon=false;
    for(const job of jobs.values()){
      if(job.state==='failed'&&job.retry<=now)job.state='waiting';
      if(job.state!=='waiting')continue;
      // Skip levels that only flash by during a fast zoom.
      if(ready&&now-job.since<70)soon=true;
      else queue.push(job);
    }
    queue.sort((a,b)=>a.priority-b.priority);
    for(const job of queue){if(active>=limit)break;begin(job);}
    if(soon){clearTimeout(wake);wake=setTimeout(redraw,75);}
  }
  function plan(camera,zoom){
    frame++;
    const economy=navigator.connection?.saveData?1.8:1;
    all.forEach((pyramid,i)=>{
      const kind=names[i];
      pyramid.sharp=[1.12,1.35,detail&&(wantTerrain||wantJoined)?1.25:1.9,1.6][i]*economy;
      if(kind==='water')pyramid.max=zoom<3.5?5:12;
      pyramid.choose(camera,frame);
      const missing=(z,x,y,priority)=>{
        if(pyramid.tiles.has(keyOf(z,x,y))||(kind==='water'&&z>5&&!mapped(z,y)))return;
        if(z<=5)request('base',z-1,x>>1,y>>1,priority);
        else if(kind==='bed')request('bed',z-1,x>>1,y>>1,priority+2);
        else request(kind,z,x,y,priority+(kind==='photo'?0:1));
      };
      for(let n=0;n<4;n++){missing(1,n&1,n>>1,-9);}
      for(let i=0;i<16;i++)missing(2,i%4,i>>2,-8);
      for(const {z,x,y,distance} of pyramid.leaves){
        if(z>4)missing(z-2,x>>2,y>>2,-4+distance);
        missing(z,x,y,distance);
      }
    });
    for(const [id,job] of jobs)if(job.seen!==frame&&job.n>1){
      jobs.delete(id);
      if(job.state==='loading')job.controller.abort();
      else if(job.state==='arrived')job.data.close?.();
    }
  }
  // Keep each frame short: a few tiles at a time while the globe is moving.
  function receive(moving){
    const end=performance.now()+(ready?moving?3:9:60);
    arrived.sort((a,b)=>a.priority-b.priority);
    while(arrived.length){
      const job=arrived.shift();
      if(jobs.get(job.id)!==job)continue;
      jobs.delete(job.id);
      const {kind,n,x,y,data}=job;
      if(kind==='base'||kind==='bed')unpack(job,data,kind==='bed');
      else if(kind==='photo')store(photo,keyOf(n,x,y),data);
      else if(kind==='water'){drought=false;flood(keyOf(n,x,y),data);}
      else store(height,keyOf(n,x,y),data,gl.RG);
      data.close?.();
      if(performance.now()>end)break;
    }
    return arrived.length>0;
  }
  function still(name,unit,then){
    image(name.startsWith('/')?name:local+name+version).then(bitmap=>{
      gl.activeTexture(gl.TEXTURE0+unit);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
      bitmap.close();then?.();redraw();
    }).catch(()=>{});
  }
  still('caps.webp',6);
  // The terrain view fades in, and its colours follow the ground on screen.
  let terrain=0,wantTerrain=false,joined=0,wantJoined=false;
  const range={lo:0,hi:1000,gain:2,set:false};
  function survey(step){
    const lows=[],highs=[],rough=[];
    for(const {key} of height.leaves){
      const stat=height.tiles.get(key)?.stat;
      if(stat&&stat[1]>0){lows.push(stat[0]);highs.push(stat[1]);if(stat[2]>0)rough.push(stat[2]);}
    }
    if(!lows.length)return false;
    const by=(a,b)=>a-b;lows.sort(by);highs.sort(by);rough.sort(by);
    const lo=Math.max(0,lows[Math.floor(lows.length*.08)]),hi=highs[Math.floor((highs.length-1)*.94)],span=Math.max(36,hi-lo);
    // The local slope decides the light: plains are lifted, steep mountains are not.
    const goal={lo:lo-span*.04,hi:lo+span*1.04,gain:Math.max(.8,Math.min(3.4,.62/Math.pow(Math.max(.004,rough[Math.floor(rough.length*.55)]||.2),.52)*.62))};
    const k=range.set?1-Math.exp(-step/260):1;
    range.set=true;
    let far=0;
    for(const n of ['lo','hi','gain']){far=Math.max(far,Math.abs(goal[n]-range[n])/(n==='gain'?goal.gain:span));range[n]+=(goal[n]-range[n])*k;}
    return far>.004;
  }
  let dayNight=0,wantNight=false,lamps=false,previous=0;
  // Fetch the tiles of a coming view into the browser cache, a few at a time.
  let coming=0;
  async function prime(lat,lon,zoom){
    const turn=++coming,rest=Math.min(2,devicePixelRatio||1),width=canvas.clientWidth*rest,height=canvas.clientHeight*rest;
    if(navigator.connection?.saveData)return 0;
    const camera={lat,lon,radius:Math.min(width,height)*radiusFraction*zoom,width,height},list=new Map();
    for(const [pyramid,url] of [[photo,photoUrl],[height,(z,x,y)=>heightSource+z+'/'+x+'/'+y+'.png']]){
      for(const {z,x,y,distance} of select(camera,pyramid)){
        for(const up of [2,0]){
          const n=z-up,a=x>>up,b=y>>up;
          if(n>5&&!pyramid.tiles.has(keyOf(n,a,b)))list.set(url(n,a,b),distance-up*4);
        }
      }
    }
    const urls=[...list].sort((a,b)=>a[1]-b[1]).slice(0,80).map(([url])=>url);
    let done=0;
    await Promise.all(Array.from({length:5},async()=>{
      while(urls.length&&turn===coming){
        try{const r=await fetch(urls.shift(),{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',priority:'low'});await r.arrayBuffer();done++;}catch{return;}
      }
    }));
    return done;
  }
  const sun=[0,0,1];
  function complete(){
    return all.every(p=>p.leaves.every(({key,z,y})=>p.tiles.has(key)||(p===water&&z>5&&!mapped(z,y))));
  }
  return {
    streams:true,
    get ready(){return ready;},
    get complete(){return ready&&!jobs.size&&complete();},
    busy:false,
    pause(){
      paused=true;clearTimeout(wake);
      for(const [id,job] of jobs)if(job.state==='loading'){jobs.delete(id);job.controller.abort();}
    },
    get detail(){return detail;},
    // Sharper photos within km of a place, or null. `aerial` tells when they are on screen.
    setClose(place){
      const c=place&&Math.cos(place.lat);
      photo.close=place&&{v:[c*Math.cos(place.lon),c*Math.sin(place.lon),Math.sin(place.lat)],r:place.km/6371,max:place.max||17,from:place.from||15};
      redraw();
    },
    get aerial(){return photo.level>=(photo.close?.from||15);},
    prime,
    // The satellite photo lit by the terrain.
    setJoined(on,now){wantJoined=on;if(now)joined=on?1:0;redraw();},
    setTerrain(on,now){wantTerrain=on;if(now)terrain=on?1:0;if(!on||now)range.set=false;redraw();},
    setNight(on){
      wantNight=on;
      if(on&&!lamps){
        lamps=true;
        still('lights.webp',7,()=>{
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
        });
      }
      redraw();
    },
    draw(lat,lon,zoom,{ratio,moving,dark=false,sunLat=0,sunLon=0}){
      const compiled=!!at||finish();
      paused=false;
      const now=performance.now(),step=previous?Math.min(60,now-previous):16;
      previous=now;
      const w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
      const radius=Math.min(w,h)*radiusFraction*zoom;
      // Choose tiles for the resolution at rest, not for a reduced moving frame.
      const rest=Math.max(ratio,Math.min(2,devicePixelRatio||1)),k=rest/ratio;
      plan({lat,lon,radius:radius*k,width:w*k,height:h*k},zoom);
      const more=compiled?receive(moving):arrived.length>0;
      pump();
      const cx=lon/tau+.5,cy=.5-Math.atanh(Math.max(-.99999999,Math.min(.99999999,Math.sin(lat))))/tau;
      let fading=false;
      if(!ready){
        const pinned=all.every(p=>p.tiles.size>=20);
        if(pinned&&(complete()||now-started>2600)){
          ready=true;
          for(const p of all)for(const t of p.tiles.values())t.born=-1e9;
        }
      }
      const goal=wantNight?1:0;
      if(dayNight!==goal)dayNight=Math.abs(goal-dayNight)<.004?goal:dayNight+(goal-dayNight)*(1-Math.exp(-step/220));
      const relief=wantTerrain?1:0;
      if(terrain!==relief)terrain=Math.abs(relief-terrain)<.01?relief:terrain+(relief-terrain)*(1-Math.exp(-step/130));
      const lit=wantJoined?1:0;
      if(joined!==lit)joined=Math.abs(lit-joined)<.01?lit:joined+(lit-joined)*(1-Math.exp(-step/130));
      const adapting=detail&&(terrain>0||joined>0)&&zoom>4&&survey(step);
      this.busy=more||!compiled||dayNight!==goal||terrain!==relief||joined!==lit||adapting;
      gl.clear(gl.COLOR_BUFFER_BIT);
      if(!ready)return radius;
      for(const [i,p] of all.entries()){
        const name=names[i];
        if(p.resolve(cx,cy,now))fading=true;
        const n=2**p.level,x=cx*n,y=cy*n;
        gl.uniform3i(at[name+'Cell'],Math.floor(x),Math.floor(y),p.level);
        gl.uniform2f(at[name+'At'],x-Math.floor(x),y-Math.floor(y));
      }
      if(fading)this.busy=true;
      const st=Math.sin(lat),ct=Math.cos(lat);
      gl.uniform2f(at.view,w,h);
      gl.uniform1f(at.radius,radius);
      gl.uniform1f(at.zoomLevel,zoom);
      gl.uniform4f(at.pole,st,ct,Math.sin(lon),Math.cos(lon));
      gl.uniform1f(at.night,dayNight);
      gl.uniform1f(at.dusky,dark?1:0);
      gl.uniform1f(at.drought,drought?1:0);
      gl.uniform1f(at.halo,effects.terrainOnly?0:1);
      gl.uniform1f(at.terrainOnly,effects.terrainOnly?1:0);
      gl.uniform4fv(at.effects,effects.layers);
      gl.uniform2fv(at.landStyle,effects.landStyle);
      if(detail){gl.uniform1f(at.terrain,terrain);gl.uniform1f(at.joined,joined);gl.uniform3f(at.relief,range.lo,range.hi,range.gain);}
      const a=sunLon-lon,forward=Math.cos(sunLat)*Math.cos(a);
      sun[0]=Math.cos(sunLat)*Math.sin(a);
      sun[1]=Math.sin(sunLat)*ct-forward*st;
      sun[2]=forward*ct+Math.sin(sunLat)*st;
      gl.uniform3fv(at.sun,sun);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      return radius;
    }
  };
}
