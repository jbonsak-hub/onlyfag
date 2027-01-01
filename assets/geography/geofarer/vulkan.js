/* Vulkanutbrudd: tre filer som henger sammen til én fane (se trinn/samle.js). ?bit=2 viser bare den andre. */
import { samle } from '../trinn/samle.js?v=1';
const FILER = [() => import('./vulkan-inni.js?v=1'), () => import('./vulkan-typer.js?v=1'), () => import('./vulkan-farer.js?v=1')];
export default (rigg, ctx) => { const bit = +new URLSearchParams(location.search).get('bit') || 0; return samle(rigg, ctx, bit ? [FILER[bit - 1]] : FILER); };
