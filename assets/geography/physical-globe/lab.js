// Experimental satellite view. The quiz and navigation stay in welcome.js.
// Keep one complete equirectangular image behind the close-up mosaic.
import {source} from './satellite.js?v=g34-6533affc';

async function atlas(z){
  const rows=2**z, cols=rows*2;
  const image=document.createElement('canvas');
  image.width=cols*256;image.height=rows*256;
  const ctx=image.getContext('2d',{alpha:false});
  let cursor=0;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  async function load(){
    while(cursor<cols*rows){
      const i=cursor++, x=i%cols,y=Math.floor(i/cols);
      const res=await fetch(source+z+'/'+y+'/'+x+'.jpg',{mode:'cors',signal:controller.signal,
        credentials:'omit',referrerPolicy:'no-referrer'});
      if(!res.ok)throw Error('Satellittbildet er utilgjengelig');
      const bitmap=await createImageBitmap(await res.blob());
      ctx.drawImage(bitmap,x*256,y*256);
      bitmap.close();
    }
  }
  try {await Promise.all(Array.from({length:4},load));return image;}
  finally{controller.abort();clearTimeout(timeout);}
}

// The four components are land shading, elevation tint, depth tint and
// seafloor relief. The last one uses the same image and tiles as Terreng.
const uniforms=`uniform sampler2D worldMask,localMask,ocean;
  uniform vec4 effects;
  uniform float hasWorld,hasLocal,hasOcean;`;
function shader(sample){
  return `${sample}
    vec2 delta=uv-bounds.xy;
    delta.x-=floor(delta.x+.5);
    vec2 st=delta*bounds.zw+.5;
    float edge=max(abs(st.x-.5),abs(st.y-.5));
    float fine=showSatellite*(1.-smoothstep(.483,.501,edge));
    if(fine>0.)land=mix(land,texture2D(satellite,st).rgb,fine);
    vec3 c=land*(1.73-.73*land);
    vec4 m=vec4(.50196,0.,0.,.50196);
    if(any(greaterThan(effects.xyz,vec3(0.)))){
      if(hasWorld>0. && (fine<1. || hasLocal<.5))m=texture2D(worldMask,vec2(fract(uv.x),uv.y));
      if(fine>0.&&hasLocal>0.)m=mix(m,texture2D(localMask,st),fine);
      float polar=smoothstep(.028,.083,min(uv.y,1.-uv.y));
      float h=m.g, depth=m.b;
      float shade=effects.x*(m.r*255.-128.)/128.;
      if(effects.y>0.){
        vec3 tint=mix(vec3(.38,.65,.34),vec3(.95,.76,.39),min(1.,h*4.));
        tint=mix(tint,vec3(.86,.45,.26),clamp((h-.25)*2.5,0.,1.));
        tint=mix(tint,vec3(.96,.91,.85),clamp((h-.65)/.35,0.,1.));
        c=mix(c,tint,.56*effects.y*min(1.,h*90.));
      }
      if(effects.z>0.){
        vec3 sea=mix(vec3(.23,.76,.81),vec3(.045,.35,.59),min(1.,depth*3.));
        sea=mix(sea,vec3(.014,.085,.23),clamp(1.5*depth-.5,0.,1.));
        c=mix(c,sea,min(1.,.82*effects.z)*polar*min(1.,depth*55.));
        shade+=effects.z*(m.a*255.-128.)/128.;
      }
      c+=shade*(shade<0. ? .54*c : .43*(1.-c));
    }
    if(effects.w>0. && hasOcean>0.){
      vec3 bed;
      if(detail<.5 || !terrainDetail(uv,ocean,bed))bed=texture2D(ocean,uv).rgb;
      // Accept blue relief pixels only where the photo also shows water.
      // This protects snow, dry basins and islands near a coarse depth cell.
      float mask=clamp((bed.b-bed.r-.07)*9.,0.,1.)*clamp((bed.b-bed.g+.006)*16.,0.,1.);
      mask*=clamp((land.b-land.r)*15.,0.,1.);
      // Retain the shaded structures even when the user turns up depth tint.
      float contrast=(bed.g-.39)*(.15+1.15*max(0.,effects.w-1.));
      bed+=vec3(.8,1.,.94)*contrast;
      float weight=min(1.,effects.w)*(1.-.26*min(1.,effects.z));
      c=mix(c,bed,mask*weight);
    }
    gl_FragColor=vec4(c*gain,coverage);`;
}

const unit=x=>Math.min(1,Math.max(0,x));
// Canvas fallback uses the same palette and the same georeferenced detail tiles.
function colorize(rgba,[shadow,tint,sea,relief],world,local,ocean,tiles){
  if(!shadow&&!tint&&!sea&&!relief)return null;
  return (k,u,v,x,y)=>{
    const fine=x!==undefined&&local, data=fine||world;
    const blue=rgba[k+2]-rgba[k];
    if(data&&(shadow||tint||sea)){
      const {width,height,mask}=data;
      const j=4*(Math.floor((fine?y:v)*height)*width+Math.floor((fine?x:u)*width));
      let shade=shadow*(mask[j]-128)/128;
      const h=mask[j+1]/255,depth=mask[j+2]/255;
      let r=0,g=0,b=0,a=0;
      if(tint&&h){
        const t=Math.min(1,h*4),s=unit((h-.25)*2.5),q=Math.max(0,(h-.65)/.35);
        r=((.38+.57*t)*(1-s)+.86*s)*(1-q)+.96*q;
        g=((.65+.11*t)*(1-s)+.45*s)*(1-q)+.91*q;
        b=((.34+.05*t)*(1-s)+.26*s)*(1-q)+.85*q;
        a=.56*tint*Math.min(1,h*90);
      }else if(sea&&depth){
        const t=Math.min(1,depth*3),s=Math.max(0,1.5*depth-.5);
        r=(.23-.185*t)*(1-s)+.014*s;
        g=(.76-.41*t)*(1-s)+.085*s;
        b=(.81-.22*t)*(1-s)+.23*s;
        const pole=unit((Math.min(v,1-v)-.028)/.055);
        a=Math.min(1,.82*sea)*Math.min(1,depth*55)*pole*pole*(3-2*pole);
        shade+=sea*(mask[j+3]-128)/128;
      }
      const f=1+shade*(shade<0 ? .54 : -.43),l=Math.max(0,shade)*109.65;
      rgba[k]=(rgba[k]*(1-a)+255*a*r)*f+l;
      rgba[k+1]=(rgba[k+1]*(1-a)+255*a*g)*f+l;
      rgba[k+2]=(rgba[k+2]*(1-a)+255*a*b)*f+l;
    }
    if(!relief||!ocean||blue<=0)return;
    const tx=Math.floor(u*24),ty=Math.floor(v*12),tile=tiles?.[ty*24+tx];
    const rgb=tile||ocean.data;
    const j=tile ? 4*((Math.floor(v*10800)-ty*900+2)*904+Math.floor(u*21600)-tx*900+2)
                 : 4*(Math.floor(v*ocean.height)*ocean.width+Math.floor(u*ocean.width));
    const wet=unit((rgb[j+2]-rgb[j]-17.85)*9/255)*unit((rgb[j+2]-rgb[j+1]+1.53)*16/255)*unit(blue/24);
    const a=wet*Math.min(1,relief)*(1-.26*Math.min(1,sea));
    const extra=(rgb[j+1]-99.45)*(.15+1.15*Math.max(0,relief-1));
    rgba[k]+=(rgb[j]+.8*extra-rgba[k])*a;
    rgba[k+1]+=(rgb[j+1]+extra-rgba[k+1])*a;
    rgba[k+2]+=(rgb[j+2]+.94*extra-rgba[k+2])*a;
  };
}

export function createLab(home,redraw){
  const find=selector=>home.querySelector(selector);
  const buttons=home.querySelectorAll('[data-style]');
  const strength=find('#power'), info=find('#blend'), status=find('.tools [role=status]');
  const world={id:0,world:true,bounds:[.5,.5,1,1],width:2048,height:1024};
  const combined=find('#combined'), knobs=[...combined.querySelectorAll('input')];
  const effects=new Float32Array(4);
  const levels=[0,100,100,100,110];
  let local, owner, seq=0, worker, style=0;
  let ocean, oceanPixels, oceanLoading=false, oceanError=false;
  const needsHeight=()=>style!==0 && style!==4;
  function requestOcean(){
    if(ocean||oceanLoading||!effects[3])return;
    oceanLoading=true;oceanError=false;
    const image=new Image();
    image.src=new URL('earth-relief.webp?v=20261201-2',import.meta.url).href;
    image.decode().then(()=>{ocean=image;},()=>{oceanError=true;})
      .finally(()=>{oceanLoading=false;report();redraw();});
  }
  function update(){
    const a=+strength.value/100;
    if(style===5){
      knobs.forEach((input,i)=>{effects[i]=+input.value/100;});
    }else{
      levels[style]=+strength.value;
      effects.set([style>=1&&style<=3 ? a:0, style===2 ? a:0, style===3 ? a:0, style===4 ? a:0]);
    }
    requestOcean();
    redraw();
  }
  let detail='',close=false,wait,ready=false,unavailable=false;
  function report(){
    clearTimeout(wait);
    if(!ready)return;
    const current=close&&local?local:world;
    const failure=needsHeight()&&(unavailable||current.error);
    status.textContent='';
    if(effects[3]&&oceanError)status.textContent='Kunne ikke hente havbunnskartet';
    else if(failure)status.textContent='Detaljerte høydedata mangler her';
    else if(detail==='loading'||(needsHeight()&&!current.mask)||(effects[3]&&oceanLoading)){
      wait=setTimeout(()=>{status.textContent=detail==='loading'?'Henter satellittbilde …':
        effects[3]&&oceanLoading?'Henter havbunn …':'Henter høyder …';},600);
    }else if(detail==='fallback'&&local){
      status.textContent='Viser oversiktsbildet';
      wait=setTimeout(()=>{status.textContent='';},2200);
    }
  }
  function request(job){
    if(!job||job.mask||job.pending||unavailable||!needsHeight())return;
    try{
      if(!worker){
        worker=new Worker(new URL('height-worker.js?v=g34-5f1880d8',import.meta.url),{type:'module'});
        worker.onerror=()=>{unavailable=true;worker.terminate();report();};
        worker.onmessage=({data})=>{
          const target=data.world?world:local;
          if(!target||target.id!==data.id)return;
          target.pending=false;
          target.error=data.error;
          target.mask=data.mask;
          report();redraw();
        };
      }
      job.pending=true;
      job.error=false;
      worker.postMessage(job);
    }catch{unavailable=true;}
  }
  return {
    uniforms,shader,
    get seafloor(){return effects[3]>0;},
    async world(){
      const cover=find('#loading');
      try{
        let image;
        try{image=await atlas(1);}catch{image=await atlas(0);}
        ready=true;cover?.remove();report();
        return image;
      }catch(e){
        if(!cover)throw e;
        cover.textContent='Fikk ikke hentet satellittbilder. ';
        const retry=document.createElement('button');
        retry.textContent='Prøv igjen';retry.onclick=()=>location.reload();cover.append(retry);
        throw e;
      }
    },
    improve:()=>atlas(2),
    controls(jump,zoom){
      const selector=find('#places');
      selector.onchange=()=>{
        if(selector.value)jump(...selector.value.split(',').map(Number));
        selector.selectedIndex=0;
      };
      find('#closer').onclick=()=>zoom(1.6);
      find('#further').onclick=()=>zoom(1/1.6);
      for(const button of buttons)button.onclick=()=>{
        style=+button.dataset.style;
        for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
        info.hidden=!style||style===5;
        combined.hidden=style!==5;
        strength.value=levels[style]??100;
        update();
        find('#legend').textContent=button.title;
        if(style){
          if(close)request(local);
          request(world);
        }
        report();redraw();
      };
      strength.oninput=combined.oninput=update;
    },
    hasSheet(renderer,ratio,w,h){
      if(owner!==renderer)return false;
      // While panning we can still show the overlapping part of the last
      // mosaic. Don't leave a tiny rectangle behind when zooming way out.
      const span=Math.PI*ratio*Math.min(w,h);
      return span/local.bounds[3]>h*.50 && 2*span/local.bounds[2]>w*.50;
    },
    detailStatus(state){
      detail=state;
      close=!!state;
      if(!state&&local?.pending){
        worker.postMessage({world:false,cancel:true});
        local.pending=false;
      }
      if(state==='ready'&&local&&!local.error)request(local);
      report();
    },
    sheet(renderer,{width,height},bounds){
      owner=renderer;
      local={world:false,id:++seq,width,height,bounds};
      request(local);
    },
    gpu(gl,program,textureUnit){
      textureUnit('worldMask',4,gl.LINEAR);
      textureUnit('localMask',5,gl.LINEAR);
      textureUnit('ocean',6,gl.LINEAR);
      const loc=name=>gl.getUniformLocation(program,name);
      const mix=loc('effects'),bed=loc('hasOcean'),global=loc('hasWorld'),detail=loc('hasLocal');
      let hasOcean=false;
      let base=-1,last=-1;
      function upload(slot,{width,height,mask,id}){
        gl.activeTexture(gl.TEXTURE0+slot);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(mask.buffer));
        gl.activeTexture(gl.TEXTURE0);
        return id;
      }
      return photo=>{
        if(world.mask&&base!==world.id)base=upload(4,world);
        if(photo&&local.mask&&last!==local.id)last=upload(5,local);
        gl.uniform1f(global,base>=0?1:0);
        gl.uniform1f(detail,photo&&last===local.id?1:0);
        if(!hasOcean && ocean && effects[3]){
          gl.activeTexture(gl.TEXTURE6);
          const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
          let src=ocean;
          if(ocean.width>max){
            src=document.createElement('canvas');
            src.width=max;src.height=max/2;
            src.getContext('2d').drawImage(ocean,0,0,max,max/2);
          }
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.activeTexture(gl.TEXTURE0);
          hasOcean=true;
        }
        gl.uniform1f(bed,hasOcean?1:0);
        gl.uniform4fv(mix,effects);
      };
    },
    software(photo,data,tiles){
      if(!style)return null;
      if(effects[3]&&ocean&&!oceanPixels){
        const c=document.createElement('canvas');
        c.width=ocean.width;c.height=ocean.height;
        const ctx=c.getContext('2d',{willReadFrequently:true});
        ctx.drawImage(ocean,0,0);
        oceanPixels=ctx.getImageData(0,0,c.width,c.height);
        c.width=c.height=1;
      }
      return colorize(data,effects,world.mask&&world,photo&&local.mask&&local,oceanPixels,tiles);
    }
  };
}
