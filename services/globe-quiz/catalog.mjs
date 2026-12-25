import targets from '../../assets/geography/globe-quiz/targets.json' with {type:'json'};
import {mapwizCatalog,readLevels} from '../../assets/geography/globe-quiz/game.js';

// Public read-only alias of /jb/levels, shared with MapWiz. No editor login,
// admin credentials or access to the statistics database are needed.
let latest={revision:-1,values:null};
export async function catalog(env,values) {
  if (env.CATALOG) return {data:env.CATALOG,source:'test'};
  if (values===undefined) {
    const settings=await readLevels('https://onlyfag.no/stat/mapwiz-levels?v=4');
    if (Number.isSafeInteger(settings?.revision) && settings.revision>=latest.revision &&
        mapwizCatalog(targets,settings.values)!==targets) latest=settings;
    values=latest.values;
  }
  const snapshot=values?.length===842 ? targets.filter(t=>t.levelIndex<842) : targets;
  return {data:mapwizCatalog(snapshot,values),values,source:values?'mapwiz':'snapshot'};
}

