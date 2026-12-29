// Camera movement for the globe. A view is {lat, lon, zoom} in degrees.
const rad=Math.PI/180;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const turn=delta=>((delta%360)+540)%360-180;

export function angle(a,b){
  const x=Math.sin((b.lat-a.lat)*rad/2),y=Math.sin((b.lon-a.lon)*rad/2);
  return 2*Math.asin(Math.min(1,Math.sqrt(x*x+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*y*y)));
}

// One continuous movement that zooms out, travels and zooms in again.
// van Wijk & Nuij (2003), "Smooth and efficient zooming and panning".
export function flight(from,to,{pace=430,least=380,most=1900}={}){
  const rho=1.3,reach=2.2; // about the visible width at zoom 1, in radians
  const u=angle(from,to),w0=reach/from.zoom,w1=reach/to.zoom;
  const dLat=to.lat-from.lat,dLon=turn(to.lon-from.lon);
  let length,at;
  if(u<1e-4||u/Math.min(w0,w1)<.02){
    length=Math.abs(Math.log(w1/w0))/rho;
    at=t=>[t,w0*Math.exp(t*Math.log(w1/w0))];
  }else{
    const b=(w,sign)=>(w1*w1-w0*w0+sign*rho**4*u*u)/(2*w*rho*rho*u);
    const r=x=>Math.log(Math.sqrt(x*x+1)-x);
    const r0=r(b(w0,1)),r1=r(b(w1,-1));
    length=(r1-r0)/rho;
    const c=Math.cosh(r0),s=Math.sinh(r0);
    at=t=>{
      const k=rho*length*t+r0;
      return [w0/(rho*rho*u)*(c*Math.tanh(k)-s),w0*c/Math.cosh(k)];
    };
  }
  const floor=Math.min(from.zoom,to.zoom,1);
  return {
    to,duration:clamp(pace*length+330*u,least,most),
    view(t){
      if(t>=1)return to;
      const e=t*t*t*(t*(6*t-15)+10),[along,width]=at(e);
      return {lat:from.lat+dLat*along,lon:from.lon+dLon*along,zoom:Math.max(floor,reach/width)};
    }
  };
}

// Where the sun is overhead, to about a quarter of a degree.
export function overhead(date=new Date()){
  const days=date/864e5-10957.5; // from noon 1 January 2000
  const g=(357.529+.98560028*days)*rad,mean=280.459+.98564736*days;
  const l=(mean+1.915*Math.sin(g)+.02*Math.sin(2*g))*rad,tilt=23.439*rad;
  const lat=Math.asin(Math.sin(tilt)*Math.sin(l));
  const right=Math.atan2(Math.cos(tilt)*Math.sin(l),Math.cos(l))/rad;
  const equation=turn(mean-right);
  const hours=date.getUTCHours()+date.getUTCMinutes()/60+date.getUTCSeconds()/3600;
  return {lat:lat/rad,lon:turn((12-hours)*15-equation)};
}
