export const styles=`<style>
@media(min-width:761px){.r2[data-lesson=kommunikasjon] .r2-board{grid-template-columns:minmax(330px,1fr) minmax(0,1.72fr)}}
.k2-row{display:flex;flex-wrap:wrap;gap:9px}.k2-row button{flex:1 1 auto}.k2-row button[aria-pressed=true]{border-color:var(--green);background:var(--green);color:var(--surface)}
.k2-note{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums}
.k2-lamps{inset:3% 5% auto;display:grid;grid-template-columns:repeat(var(--n),minmax(0,86px));justify-content:center;gap:clamp(5px,1.6vw,16px)}
.k2-lamp{display:grid;justify-items:center;gap:3px;min-height:58px;padding:5px 3px 3px;border:1.5px solid #ffffff40;border-radius:13px;background:#ffffff12;color:#fff;line-height:1}
.k2-lamp:hover{border-color:#ffe08a;background:#ffffff1f;filter:none}.k2-lamp i{width:clamp(26px,5.4vh,46px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 36% 32%,#8b98a5,#4c5965 70%);transition:.15s}
.k2-lamp[aria-pressed=true] i{background:radial-gradient(circle at 40% 36%,#fffdf0,#ffd34d 72%);box-shadow:0 0 24px 7px #ffd34d99}.k2-lamp b{font-size:clamp(15px,2.6vh,21px)}
.k2-bits{inset:auto 4% 11%;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:clamp(3px,.7vw,8px)}
.k2-bits button{min-width:0;min-height:clamp(46px,10vh,68px);padding:0;border:1.5px solid #ffffff55;border-radius:11px;background:#ffffff14;color:#fff;font-size:clamp(20px,3.6vh,30px);font-weight:780}
.k2-bits button:hover:not(:disabled){border-color:#ffe08a;background:#ffffff24;filter:none}.k2-bits button[data-one],.k2-bits button[data-one]:hover:not(:disabled){border-color:#ffe08a;background:#ffe08a;color:#2a2100}.k2-bits button:disabled{opacity:.5}
@media(max-width:760px){.k2-lamp{min-height:0;gap:2px;padding:4px 2px 3px}.k2-lamp i{width:26px}.k2-lamp b{font-size:15px}}
</style>`;
