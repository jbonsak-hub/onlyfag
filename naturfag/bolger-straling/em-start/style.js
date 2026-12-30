export const styles=`<style>
@media(min-width:761px){.r2[data-lesson=em] .r2-board{grid-template-columns:minmax(330px,1fr) minmax(0,1.72fr)}}
.r2[data-lesson=em]{--radio:#5d93b8;--mikro:#3f9d90;--ir:#cf5a3f;--synlig:#8b9a45;--uv:#8558cf;--rontgen:#5c7cc2;--gamma:#93a83a}
.e2-cams{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
.e2-cams button{min-height:46px;padding:4px 2px;border:1px solid var(--line);border-bottom:5px solid var(--c);background:var(--surface);color:var(--ink);font-size:13px;font-weight:650;letter-spacing:-.01em}
.e2-cams button:hover{filter:none;background:var(--bg)}
.e2-cams button[aria-pressed=true]{border-color:var(--c);background:color-mix(in srgb,var(--c) 26%,var(--surface))}
/* Two or three lamps share the row. */
.e2-lamps,.e2-three{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
.e2-lamps button,.e2-three button{font-size:14.5px}
</style>`;
