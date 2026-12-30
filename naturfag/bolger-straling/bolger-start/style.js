export const styles=`<style>
@media(min-width:761px){.r2[data-lesson=bolger] .r2-board{grid-template-columns:minmax(330px,1fr) minmax(0,1.72fr)}}
.w2-range{display:grid;gap:4px;font-size:14.5px;font-weight:650}
.w2-range input{width:100%;min-height:30px;margin:0}
.w2-row{display:flex;flex-wrap:wrap;gap:8px}
.w2-row button{min-height:42px;padding:7px 16px;font-size:14.5px}
.w2-row button[aria-pressed=true]{border-color:var(--green);background:var(--green-soft);color:var(--ink)}
.w2-big{min-height:54px!important;padding-inline:26px!important;border-radius:27px!important;font-size:17px!important;font-weight:750;touch-action:manipulation}
.w2-sum{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:8px 0}
.w2-sum dt{font-weight:750}.w2-sum dd{margin:0}
.w2-answer{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin-top:9px}
.w2-answer input{width:112px;min-height:44px;padding:6px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font-size:17px;font-weight:650}
.w2-answer button{min-height:44px;padding:6px 18px}
.w2-facts{display:grid;gap:3px;margin:0 0 10px;padding:0;list-style:none;font-weight:650}
.r2 .w2-red{color:#c2352b;font-weight:750}.dark .r2 .w2-red{color:#ff9a8c}
.r2 .w2-orange{color:#b35a00;font-weight:750}.dark .r2 .w2-orange{color:#ffb45e}
.r2-canvas[data-hold]{cursor:grabbing}
.r2 .r2-task[data-done] .r2-pick.row{display:block}
/* The wrong choices leave when the task is solved, so the explanation gets their room. */
.r2 .r2-task[data-done] .r2-pick button:not([data-result=right]){display:none}
</style>`;
