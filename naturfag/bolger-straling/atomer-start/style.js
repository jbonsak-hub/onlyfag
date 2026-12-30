export const styles=`<style>
.r2 .el{color:#17794c;font-weight:750}.dark .r2 .el{color:#76eea4}
@media(min-width:761px){
  .r2[data-lesson=atomer] .r2-board{grid-template-columns:minmax(340px,1fr) minmax(0,1.72fr)}
}
.a2-say{left:0;right:0;bottom:clamp(12px,2.6svh,22px);display:grid;justify-items:center;padding:0 14px}
.a2-say:not(:empty) span,.a2-say span{max-width:46ch;padding:7px 14px;border-radius:18px;background:#0b2230e6;border:1px solid #35566a;font-size:14px;line-height:1.35;text-align:center;text-wrap:balance}
.a2-say:empty,.a2-say span:empty{display:none}
.a2-levels{display:grid;grid-template-columns:auto repeat(var(--n,4),minmax(0,1fr));gap:7px;align-items:center;font-size:14px;font-weight:650}
.a2-levels button{min-height:42px;padding:4px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:16px;font-weight:700}
.a2-levels button:hover{filter:none;border-color:var(--green);background:var(--green-soft)}
.a2-levels button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:var(--surface)}
.a2-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.a2-pair button{min-height:42px;padding:6px 10px;font-size:14.5px}
.a2-guess{display:grid;gap:7px}
.a2-guess button{display:grid;grid-template-columns:minmax(84px,44%) minmax(0,1fr);align-items:center;gap:12px;min-height:46px;padding:6px 10px 6px 7px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:14.5px;font-weight:650;text-align:left}
.a2-guess button:hover:not(:disabled){filter:none;border-color:var(--green);background:var(--green-soft)}
.a2-guess button[aria-pressed=true]{border-color:var(--green);background:var(--green-soft);box-shadow:inset 0 0 0 1px var(--green)}
.a2-guess button:disabled{opacity:.5}
.a2-guess i{height:32px;border-radius:5px}
.a2-chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:7px}
.a2-chips button{min-height:42px;padding:6px 8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:14.5px;font-weight:650}
.a2-chips button:hover{filter:none;border-color:var(--green)}
.a2-chips button[aria-pressed=true]{border-color:var(--green);background:var(--green-soft);box-shadow:inset 0 0 0 1px var(--green)}
.a2-end{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}
.a2-mid{bottom:auto;top:36%}
.a2-series{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;margin:7px 0}
.r2[data-lesson=atomer] .r2-pick.wide{grid-template-columns:repeat(2,minmax(0,1fr))}
.a2-camera{margin-top:8px}
.r2 .a2-green{color:#13804b}.r2 .a2-red{color:#c22f4b}.r2 .a2-pink{color:#b8359a}
.dark .r2 .a2-green{color:#6dffa0}.dark .r2 .a2-red{color:#ff8595}.dark .r2 .a2-pink{color:#ff9fe6}
</style>`;
