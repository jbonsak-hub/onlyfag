export const styles=`<style>
@media(min-width:761px){.r2[data-lesson=fenomener] .r2-board{grid-template-columns:minmax(330px,1fr) minmax(0,1.72fr)}}
.f2-two{display:grid;grid-template-columns:86px 1fr 1fr;align-items:center;gap:8px;font-size:14.5px;font-weight:650}
:is(.f2-two,.f2-three) button{min-height:42px;padding:6px 10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:14.5px}
:is(.f2-two,.f2-three) button:hover{filter:none;border-color:var(--green);background:var(--green-soft)}
:is(.f2-two,.f2-three) button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:var(--surface)}
.f2-three{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.f2-names{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;font-size:13px;font-weight:650}
.f2-names li{padding:4px 10px;border:1px solid var(--line);border-radius:14px;color:var(--muted)}
.f2-names li[data-found]{border-color:var(--green);background:var(--green-soft);color:var(--green)}
.f2-names li[data-now]{border-color:var(--orange);color:var(--ink)}
.f2-spots{position:absolute;inset:0;pointer-events:none}
.f2-spots button{position:absolute;translate:-50% -50%;width:54px;height:54px;padding:0;border:2.5px solid #fff;border-radius:50%;background:#ffffff1f;box-shadow:0 0 0 2px #0006,inset 0 0 0 1px #0003;pointer-events:auto}
.f2-spots button:hover:not(:disabled),.f2-spots button:focus-visible{background:#ffffff55;filter:none}
.f2-spots button[data-found]{border-color:#6ff0a4;background:#6ff0a426;opacity:1}
.f2-spots button[data-wrong]{border-color:#ff8d7e}
@media(max-width:760px){.f2-spots button{width:46px;height:46px}}
</style>`;
