const ceSigma = 5.670374419e-8;
const ceWien = 2897.771955;
const ceNiceUpper = value => {
  const decade = 10 ** Math.floor(Math.log10(value));
  const relative = value / decade;
  return (relative <= 1 ? 1 : relative <= 2 ? 2 : relative <= 3 ? 3 : relative <= 5 ? 5 : 10) * decade;
};

/** Physical surface emission: Mλ = πBλ, in W m⁻² µm⁻¹. */
export const blackbodyPhysics = Object.freeze({
  spectralExitance(wavelengthUm, temperature) {
    if (!(wavelengthUm > 0 && temperature > 0)) return 0;
    const wavelength = wavelengthUm * 1e-6;
    const h = 6.62607015e-34, c = 299792458, k = 1.380649e-23;
    const exponent = h * c / (wavelength * k * temperature);
    if (exponent > 700) return 0;
    return 2 * Math.PI * h * c * c / (wavelength ** 5 * Math.expm1(exponent)) * 1e-6;
  },
  totalExitance: temperature => ceSigma * temperature ** 4,
  peakWavelength: temperature => ceWien / temperature,
  visibleExitance(temperature) {
    let result = 0;
    const count = 120, step = .4 / count;
    for (let i = 0; i <= count; i++) {
      result += (i === 0 || i === count ? 1 : i % 2 ? 4 : 2) * blackbodyPhysics.spectralExitance(.38 + i * step, temperature);
    }
    return result * step / 3;
  },
  adaptiveLimits(current, temperature, force = false) {
    const peak = ceWien / temperature;
    const height = blackbodyPhysics.spectralExitance(peak, temperature) / 1e6;
    const xFraction = peak / current.xMax, yFraction = height / current.yMax;
    return {
      xMax: force || xFraction < .12 || xFraction > .65 ? ceNiceUpper(peak * 4.2) : current.xMax,
      yMax: force || yFraction < .2 || yFraction > .86 ? ceNiceUpper(height * 1.4) : current.yMax
    };
  },
  easing(current, target, dt) {
    const fraction = 1 - Math.exp(-Math.min(.1, Math.max(0, dt)) / .24);
    return Math.exp(Math.log(current) + (Math.log(target) - Math.log(current)) * fraction);
  }
});

const clamp = (value,min,max)=>Math.min(max,Math.max(min,value));
const axisLimits = {
  linear:{
    x:{min:0,max:500,minSpan:.005},
    y:{min:0,max:1e7,minSpan:1e-9}
  },
  log:{
    x:{min:-3,max:Math.log10(500),minSpan:.06},
    y:{min:-24,max:7,minSpan:.06}
  }
};
const defaultDomain = {minX:0,maxX:3,minY:0,maxY:150};

function boundedAxis(start, span, {min,max,minSpan}) {
  const safeSpan = clamp(span,Math.max(minSpan,Math.abs(start)*1e-12),max-min);
  const minimum = clamp(start,min,max-safeSpan);
  return [minimum,minimum+safeSpan];
}

function axisRange(start,end,axis,kind,pan=0,scale=1) {
  const minimum=kind==='log'?Math.log10(start):start;
  const maximum=kind==='log'?Math.log10(end):end;
  const span=maximum-minimum;
  const range=boundedAxis(minimum+span*pan,span*scale,axisLimits[kind][axis]);
  return kind==='log'?range.map(value=>10**value):range;
}

function boundedDomain({minX,maxX,minY,maxY},kind='linear') {
  if (![minX,maxX,minY,maxY].every(Number.isFinite) || maxX<=minX || maxY<=minY ||
      (kind==='log'&&(minX<=0||minY<=0))) {
    throw new RangeError('Invalid Planck chart domain');
  }
  const [x0,x1] = axisRange(minX,maxX,'x',kind);
  const [y0,y1] = axisRange(minY,maxY,'y',kind);
  return {minX:x0,maxX:x1,minY:y0,maxY:y1};
}

/** Extend the active curve's automatic domain to fit comparison peaks on the same physical axes. */
export function fitComparisonAxes(automatic, temperatures) {
  const valid = temperatures.filter(temperature=>Number.isFinite(temperature)&&temperature>0);
  if (valid.length<2) return {...automatic};
  const longestPeak = blackbodyPhysics.peakWavelength(Math.min(...valid));
  const hottest = Math.max(...valid);
  const highestPeak = blackbodyPhysics.spectralExitance(blackbodyPhysics.peakWavelength(hottest),hottest)/1e6;
  return boundedDomain({
    minX:0,
    maxX:automatic.maxX>=longestPeak*1.2?automatic.maxX:ceNiceUpper(longestPeak*1.2),
    minY:0,
    maxY:automatic.maxY>=highestPeak*1.15?automatic.maxY:ceNiceUpper(highestPeak*1.4)
  });
}

/** Include every comparison peak on both positive logarithmic axes. */
export function fitLogComparisonAxes(temperatures) {
  const valid=temperatures.filter(temperature=>Number.isFinite(temperature)&&temperature>0);
  if(!valid.length) return fitLogComparisonAxes([5800]);
  const coldest=Math.min(...valid),hottest=Math.max(...valid);
  const longest=blackbodyPhysics.peakWavelength(coldest),shortest=blackbodyPhysics.peakWavelength(hottest);
  const lowest=blackbodyPhysics.spectralExitance(longest,coldest)/1e6;
  const highest=blackbodyPhysics.spectralExitance(shortest,hottest)/1e6;
  return boundedDomain({
    minX:10**Math.floor(Math.log10(shortest*.27)),
    maxX:ceNiceUpper(longest*3.6),
    minY:10**Math.floor(Math.log10(lowest*.012)),
    maxY:ceNiceUpper(highest*1.55)
  },'log');
}

/** Positive fractions move the viewport towards larger data values. */
export function panBlackbodyDomain(domain, xFraction, yFraction, kind='linear') {
  const {minX,maxX,minY,maxY}=domain;
  const [x0,x1]=axisRange(minX,maxX,'x',kind,xFraction);
  const [y0,y1]=axisRange(minY,maxY,'y',kind,yFraction);
  return {minX:x0,maxX:x1,minY:y0,maxY:y1};
}

/** The low end of the selected axis is the pivot for scaling. */
export function scaleBlackbodyDomain(domain, axis, factor, kind='linear') {
  const {minX,maxX,minY,maxY}=domain;
  if (axis==='x') {
    const [x0,x1]=axisRange(minX,maxX,'x',kind,0,factor);
    return {...domain,minX:x0,maxX:x1};
  }
  const [y0,y1]=axisRange(minY,maxY,'y',kind,0,factor);
  return {...domain,minY:y0,maxY:y1};
}

export function niceTicks(min, max, count = 5) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max<=min) return [];
  const approximate = (max-min)/clamp(Math.round(count)||5,1,20);
  const base = 10**Math.floor(Math.log10(approximate));
  const factor = [1,2,2.5,5,10].find(value=>value>=approximate/base-1e-12) ?? 10;
  const step = factor*base;
  const first = Math.ceil(min/step-1e-9), last = Math.floor(max/step+1e-9);
  return Array.from({length:Math.max(0,last-first+1)},(_,index)=>Number(((first+index)*step).toPrecision(15)));
}

export function niceLogTicks(min,max,count=5) {
  if(!(min>0&&max>min&&Number.isFinite(max)))return [];
  const start=Math.log10(min),end=Math.log10(max);
  const within=value=>value>=min*(1-1e-9)&&value<=max*(1+1e-9);
  const first=Math.ceil(start-1e-9),last=Math.floor(end+1e-9);
  const stride=Math.max(1,Math.ceil((last-first+1)/Math.max(1,count)));
  const powers=[];
  for(let exponent=first;exponent<=last;exponent+=stride)powers.push(10**exponent);
  if(end-start<3&&stride===1){
    const subdivisions=[];
    for(let exponent=Math.floor(start);exponent<=last;exponent++){
      for(const factor of [1,2,5]){
        const value=factor*10**exponent;
        if(within(value))subdivisions.push(value);
      }
    }
    if(subdivisions.length>=2&&subdivisions.length<=count)return subdivisions;
  }
  return powers.length>=2?powers:niceTicks(min,max,count).filter(within);
}

function screenTransform(svg) {
  const matrix=svg.getScreenCTM?.();
  if (!matrix) return null;
  const scaleX=Math.hypot(matrix.a,matrix.b), scaleY=Math.hypot(matrix.c,matrix.d);
  if (!(scaleX>0 && scaleY>0 && matrix.a*matrix.d!==matrix.b*matrix.c)) return null;
  return {inverse:matrix.inverse(),scaleX,scaleY};
}

function pointerPosition(svg,event,{inverse}) {
  const point=svg.createSVGPoint();
  point.x=event.clientX;
  point.y=event.clientY;
  return point.matrixTransform(inverse);
}

function gestureZone(point, plot, {scaleX,scaleY}) {
  const {x,y}=point, {left,right,top,bottom}=plot;
  const xAxis = x>=left && x<=right && y>=bottom-7/scaleY && y<=bottom+23/scaleY;
  const yAxis = y>=top && y<=bottom && x>=left-23/scaleX && x<=left+7/scaleX;
  if (xAxis && yAxis) return Math.abs(y-bottom)*scaleY <= Math.abs(x-left)*scaleX ? 'x' : 'y';
  if (xAxis) return 'x';
  if (yAxis) return 'y';
  return x>=left && x<=right && y>=top && y<=bottom ? 'pan' : null;
}

export function mountBlackbodyViewport(svg, {getPlot,onChange,initial=defaultDomain}) {
  let automatic=boundedDomain(initial), domain=automatic, manual=false;
  let kind='linear';
  let drag=null, hover=null;
  const originalCursor=svg.style.cursor;
  const view=svg.ownerDocument?.defaultView;
  const cleanup=[];
  svg.setAttribute('data-planck-manual','false');
  svg.setAttribute('data-planck-scale',kind);

  function listen(target,type,listener) {
    if (!target?.addEventListener) return;
    target.addEventListener(type,listener);
    cleanup.push(()=>target.removeEventListener(type,listener));
  }

  function publish(next, asManual) {
    const unchanged = Object.keys(domain).every(key=>domain[key]===next[key]);
    if (unchanged && (asManual || !manual)) return;
    domain=next;
    manual=asManual;
    svg.setAttribute('data-planck-manual',String(manual));
    onChange?.({...domain},manual);
  }

  function affordance(usingShift) {
    const transform=usingShift && hover ? screenTransform(svg) : null;
    const zone=drag?.zone ?? (transform ? gestureZone(pointerPosition(svg,hover,transform),getPlot(),transform) : null);
    if (zone) svg.setAttribute('data-planck-target',zone);
    else svg.removeAttribute('data-planck-target');
    const cursors={pan:drag?'grabbing':'grab',x:'ew-resize',y:'ns-resize'};
    svg.style.cursor=cursors[zone] ?? originalCursor;
  }

  function stopDrag() {
    if (drag) {
      const {pointer}=drag;
      drag=null;
      if (svg.hasPointerCapture?.(pointer)) svg.releasePointerCapture(pointer);
    }
    svg.removeAttribute('data-planck-gesture');
  }

  function setAutomatic(next, {keepManual=false} = {}) {
    automatic=boundedDomain(next,kind);
    if (keepManual && manual) return;
    stopDrag();
    affordance(false);
    publish(automatic,false);
  }

  function setScale(mode,next) {
    kind=mode;
    svg.setAttribute('data-planck-scale',kind);
    setAutomatic(next);
  }

  function pan(xFraction,yFraction) {
    publish(panBlackbodyDomain(domain,xFraction,yFraction,kind),true);
  }

  function scale(axis,factor) {
    publish(scaleBlackbodyDomain(domain,axis,factor,kind),true);
  }

  listen(svg,'pointerdown',event=>{
    if (drag || !event.shiftKey || event.button!==0 || event.pointerType==='touch') return;
    const transform=screenTransform(svg);
    if (!transform) return;
    const plot=getPlot(), start=pointerPosition(svg,event,transform);
    const zone=gestureZone(start,plot,transform);
    if (!zone) return;
    event.preventDefault();
    svg.focus({preventScroll:true});
    svg.setPointerCapture?.(event.pointerId);
    hover=event;
    drag={pointer:event.pointerId,zone,start,plot,transform,domain};
    svg.setAttribute('data-planck-gesture',zone);
    affordance(true);
  });
  listen(svg,'pointermove',event=>{
    if (event.pointerType==='touch') return;
    hover=event;
    if (!drag) {
      affordance(event.shiftKey);
      return;
    }
    if (event.pointerId!==drag.pointer) return;
    const point=pointerPosition(svg,event,drag.transform);
    const dx=(point.x-drag.start.x)/(drag.plot.right-drag.plot.left);
    const dy=(point.y-drag.start.y)/(drag.plot.bottom-drag.plot.top);
    if (drag.zone==='pan') publish(panBlackbodyDomain(drag.domain,-dx,dy,kind),true);
    else {
      const relative=drag.zone==='x'?-dx:dy;
      publish(scaleBlackbodyDomain(drag.domain,drag.zone,Math.exp(clamp(relative,-4,4)*2),kind),true);
    }
  });

  function release(event) {
    if (event.pointerId!==drag?.pointer) return;
    stopDrag();
    hover=event.type==='pointerup'?event:null;
    affordance(event.shiftKey);
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture']) listen(svg,type,release);
  listen(svg,'pointerleave',()=>{
    hover=null;
    affordance(false);
  });
  listen(svg,'dblclick',event=>{
    if (event.sourceCapabilities?.firesTouchEvents) return;
    const transform=screenTransform(svg);
    if (!transform || !gestureZone(pointerPosition(svg,event,transform),getPlot(),transform)) return;
    event.preventDefault();
    setAutomatic(automatic);
  });
  listen(svg,'keydown',event=>{
    if (event.target!==svg || event.ctrlKey || event.metaKey || event.altKey || drag) return;
    if (event.key==='Home') {
      event.preventDefault();
      setAutomatic(automatic);
      return;
    }
    const direction={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[event.key];
    if (!direction) return;
    event.preventDefault();
    const [x,y]=direction;
    if (event.shiftKey) scale(x?'x':'y',x+y>0?.82:1/.82);
    else pan(x,y);
  });
  listen(view,'keydown',event=>{if(event.key==='Shift')affordance(true);});
  listen(view,'keyup',event=>{if(event.key==='Shift')affordance(false);});
  listen(view,'blur',()=>{
    hover=null;
    stopDrag();
    affordance(false);
  });

  return {
    get domains(){return {...domain};},
    get manual(){return manual;},
    setAutomatic,
    setScale,
    reset:()=>setAutomatic(automatic),
    pan,
    scale,
    destroy(){
      stopDrag();
      affordance(false);
      svg.removeAttribute('data-planck-manual');
      svg.removeAttribute('data-planck-scale');
      cleanup.forEach(remove=>remove());
    }
  };
}
