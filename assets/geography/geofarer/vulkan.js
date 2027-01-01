/* Vulkanutbrudd: tre filer som henger sammen til én fane (se trinn/samle.js). ?bit=2 viser bare den andre. */
import { samle } from '../trinn/samle.js?v=2';
const FILER = [() => import('./vulkan-inni.js?v=2'), () => import('./vulkan-typer.js?v=2'), () => import('./vulkan-farer.js?v=2')];
// Steget hvert avsnitt begynner på
const AVSNITT = [[1, 'Inni vulkanen'], [13, 'Utbrudd'], [17, 'Vulkantyper'], [25, 'Farene'], [37, 'Varsling']];
export default async (rigg, ctx) => { const bit = +new URLSearchParams(location.search).get('bit') || 0, d = await samle(rigg, ctx, bit ? [FILER[bit - 1]] : FILER); if (!bit) d.avsnitt = AVSNITT.map(([n, navn]) => ({ navn, fra: n - 1 })); return d; };
