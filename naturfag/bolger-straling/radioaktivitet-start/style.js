// Nuclides and reaction equations.
export const styles=`<style>
@media(min-width:761px){
  .r2-board[data-shown=likninger]{grid-template-columns:minmax(380px,1fr) minmax(0,1.32fr)}
  .r2-board[data-shown=likninger] .r2-panel{padding-inline:clamp(20px,2.2vw,32px)}
  .r2-board[data-shown=likninger] .r2-panel :is(p,.r2-task,.r2-learn){font-size:15.5px}
  .r2-board[data-shown=likninger] .r2-mode button{font-size:12px;padding-inline:1px;white-space:nowrap;letter-spacing:-.01em}
  .r2-board[data-shown=likninger] .r2-pick button{font-size:14.5px}
}
@media(min-width:761px) and (max-height:740px){
  .r2-board[data-shown=likninger] .r2-panel :is(p,.r2-task,.r2-learn){font-size:14.5px}
}
#r2-eqset{display:grid;gap:8px}#r2-eqset .r2-stepper{grid-template-columns:minmax(0,1fr) 46px 3.3ch 46px}#r2-eqset:empty{display:none}
.r2-nuclide{display:inline-grid;grid-template:auto auto/auto auto;column-gap:.08em;align-items:center;vertical-align:middle;font-weight:750;line-height:1}
.r2-nuclide sup,.r2-nuclide sub{font-size:.6em;line-height:1.05;text-align:right;vertical-align:baseline;position:static}
.r2-nuclide sup{grid-area:1/1}.r2-nuclide sub{grid-area:2/1}.r2-nuclide span{grid-area:1/2/3/3}
.r2-equation{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.25em .42em;font-size:clamp(19px,2.2vw,27px);font-weight:700}
.r2-pick .r2-nuclide{font-size:19px}
.r2-charged sup{font-size:.62em;position:relative;top:-.52em;vertical-align:baseline;line-height:0}
.r2-eq{left:0;right:0;bottom:clamp(14px,5svh,46px);display:grid;grid-template-columns:auto minmax(0,1fr) auto minmax(0,1fr) auto minmax(0,1fr);align-items:center;justify-items:center;gap:clamp(5px,1.3svh,12px) clamp(3px,.8vw,12px);padding:0 clamp(10px,2.2vw,32px);font-variant-numeric:tabular-nums}
.r2-eq .eqterm{display:grid;place-items:center;min-width:2.3em;padding:.13em .22em;border:2px solid transparent;border-radius:.22em;font-size:clamp(25px,3.5vw,50px);font-weight:750;line-height:1.1}
.r2-eq .eqterm[data-open]{border:2px dashed #6d94a6;background:#0d2433}
.r2-eq .eqterm .r2-nuclide sub,.r2-eq .z{color:#ffb287}
.r2-eq .unknown{color:#8fb0bf}
.r2-eq .arrow{font-size:clamp(20px,2.5vw,36px);font-weight:600;color:#cfe0e8}
.r2-eq .eqname{justify-self:start;font-size:13px;color:#a9c3ce}
.r2-eq :is(.eqname~span:not(.eqname),.eqname~b){font-size:clamp(16px,1.6vw,22px);font-weight:700}
.r2-eq .sign[data-even=true]{color:#6fe0b0}
.r2-eq .sign[data-even=false]{color:#ff9f86}
.r2-eq.practice .eqterm{font-size:calc(var(--fit,1) * clamp(21px,min(4.4svw,calc(15cqi / (var(--n) - .4) * 1.5)),46px));display:inline-flex;align-items:center;justify-content:center;gap:.12em;white-space:nowrap}
.r2-eq.practice.long{column-gap:clamp(1px,.5cqi,6px);padding-inline:clamp(6px,2cqi,20px)}
.r2-eq.practice.long .eqterm{min-width:0;padding-inline:.08em}
.r2-eq .many{font-size:.72em}
.r2-eq .eqterm[data-write]{border-color:transparent;background:none;padding:0}
.r2-eq .r2-nuclide.open{column-gap:.14em;row-gap:4px}
.r2-eq input{width:calc(3ch + 14px);height:auto;margin:0;padding:2px 5px;border:1.5px solid #7fb0c6;border-radius:7px;background:#f4fbfd;color:#0b2636;font:inherit;font-size:max(16px,.5em);font-weight:750;line-height:1.25;text-align:center;pointer-events:auto;font-variant-numeric:tabular-nums}
.r2-eq input[data-in=a],.r2-eq input[data-in=count]{grid-area:1/1}.r2-eq input[data-in=z]{grid-area:2/1;color:#a5420f}
.r2-eq input:focus{outline:3px solid #ffd47f;outline-offset:1px}
.r2-eq input[aria-invalid=true]{border-color:#ff8f76;background:#ffe9e3}
.r2-eq .eqterm[data-found]{border-color:#4fc79a;background:#0f3a33;animation:r2-found .5s ease-out}
@keyframes r2-found{0%{transform:scale(.86)}60%{transform:scale(1.05)}}
@container (max-width:500px){
  .r2-eq.practice.long .eqname{grid-column:1/-1;font-size:11px;line-height:1;margin-bottom:-3px}
  .r2-eq.practice.long>span:first-child{display:none}
}
.r2-route{left:0;width:27%;top:calc(42% + clamp(76px,17svh,140px));display:grid;justify-items:center}
.r2-route .r2-equation{font-size:clamp(14px,1.45vw,20px);flex-wrap:nowrap}
@media(max-width:760px){
  .r2-eq .eqname{font-size:11.5px}
  .r2-route{top:auto;bottom:7px;width:100%}.r2-route .r2-equation{font-size:18px}
  .r2-bottom.half .r2-equation{font-size:17px}
}
@media(prefers-reduced-motion:reduce){.r2-eq .eqterm[data-found]{animation:none}}
</style>`;
