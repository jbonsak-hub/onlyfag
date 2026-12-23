import {drawPlaces, entries, estimated, nameOf} from '../../prototyper/gateblikk-360/selection.js';
import {km, points} from '../../prototyper/gateblikk/places.js';

// Pin each photo, initial view and answer once, when the game is created.
// No player or external photo service can redraw a question or submit points.
export function generate(mode,count,random) {
  return drawPlaces(count,[],random).map(key=>{
    const row=entries.get(key);
    const [,,,lat,lon]=row;
    const secret={lat,lon,city:nameOf(row),country:row[2],estimated:estimated.has(key)};
    return {public:{key,yaw:row[5]},secret};
  });
}

export function skip(mode,{secret}) {
  const {city,country,estimated}=secret;
  const label=city===country?city:city+', '+country;
  return {...secret,feedback:label+(estimated?' · Omtrentlig posisjon':'')};
}

export function grade(mode,q,answer) {
  const {lat,lon}=answer || {};
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)
    throw Error('invalid_answer');
  const distance=km({lat,lon},q.secret);
  const result=skip(mode,q);
  const formatted=distance<1?Math.round(distance*1000)+' m':Math.round(distance).toLocaleString('nb-NO')+' km';
  return {...result,km:distance,points:points(distance),feedback:result.feedback+' · '+formatted+' unna'};
}
