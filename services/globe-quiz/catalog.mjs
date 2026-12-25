import targets from '../../assets/geography/globe-quiz/targets.json' with {type:'json'};
import {mapwizCatalog,currentLevels,globeSnapshot} from '../../assets/geography/globe-quiz/game.js';

// Public read-only alias of /jb/levels, shared with MapWiz. No editor login,
// admin credentials or access to the statistics database are needed.
let latest={revision:-1,values:null};
export async function catalog(env,values) {
  if (env.CATALOG) return {data:env.CATALOG,source:'test'};
  if (values===undefined) {
    const settings=await currentLevels('https://onlyfag.no/stat/mapwiz-levels',targets);
    if (Number.isSafeInteger(settings?.revision) && settings.revision>=latest.revision &&
        mapwizCatalog(targets,globeSnapshot(targets,settings))!==targets) latest=settings;
    values=globeSnapshot(targets,latest);
  }
  // Keep the original deck size for games started before this rollout.
  const snapshot=[842,992,1093].includes(values?.length) ? targets.filter(t=>t.levelIndex<values.length) : targets;
  return {data:mapwizCatalog(snapshot,values),values,source:values?'mapwiz':'snapshot'};
}

