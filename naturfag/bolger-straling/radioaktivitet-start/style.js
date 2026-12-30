export const styles=`<style>
.r2{--stage:#0a1b27;--proton:#c4551b;--neutron:#1f6fae;display:grid;gap:10px;max-width:none}
.dark .r2{--proton:#ff9d66;--neutron:#79bdf7}
.embedded .page-head:has(+#topic-content .r2){margin-bottom:10px;min-height:0}
.embedded .page-head:has(+#topic-content .r2) h1{font-size:22px}
.r2-path{display:flex;margin:0;padding:0;list-style:none;counter-reset:chapter}
.r2-path li{flex:1 1 0;min-width:0;position:relative}
.r2-path li+li::before{content:"";position:absolute;top:14px;right:calc(50% + 17px);left:calc(-50% + 17px);height:2px;background:var(--line)}
.r2-path li[data-reached]::before{background:var(--green)}
.r2-path button{position:relative;display:grid;justify-items:center;gap:3px;width:100%;padding:1px 2px 4px;border:0;background:none;color:var(--muted);font-size:12px;font-weight:600;line-height:1.2;text-align:center}
.r2-path b{display:grid;place-items:center;width:27px;height:27px;border-radius:50%;border:2px solid var(--line);background:var(--surface);color:var(--muted);font-size:12.5px;font-variant-numeric:tabular-nums}
.r2-path button:hover{filter:none;color:var(--ink)}
.r2-path button:hover b{border-color:var(--green)}
.r2-path [data-done] b{background:var(--green-soft);border-color:var(--green);color:var(--green)}
.r2-path [aria-current] b{background:var(--green);border-color:var(--green);color:var(--surface)}
.r2-path [aria-current]{color:var(--green);font-weight:750}
.r2-board{display:grid;grid-template-columns:minmax(292px,1fr) minmax(0,2.15fr);min-height:clamp(470px,calc(100svh - 176px),720px);border:1px solid var(--line);border-radius:14px;background:var(--surface);overflow:hidden}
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
.r2-panel{display:flex;flex-direction:column;min-width:0;padding:clamp(14px,2.2svh,24px) clamp(16px,1.7vw,24px) 14px}
.r2-body{display:flex;flex-direction:column;justify-content:center;gap:clamp(11px,2svh,19px);flex:1;padding-bottom:clamp(8px,2svh,20px)}
.r2-board[data-steady] .r2-body{justify-content:flex-start;padding-top:clamp(0px,1.6svh,22px)}
.r2-panel h2{margin:0;font-size:clamp(19px,1.75vw,23px);line-height:1.22;letter-spacing:-.015em;text-wrap:balance}
.r2-panel h2:focus{outline:none}
.r2-panel p{margin:0;font-size:14.5px;line-height:1.5;text-wrap:pretty}
.r2-panel p+p{margin-top:8px}
.r2-body>div:empty{display:none}
.r2 .pr{color:var(--proton);font-weight:750}.r2 .ne{color:var(--neutron);font-weight:750}
.r2-controls{display:grid;gap:10px}
.r2-stepper{display:grid;grid-template-columns:minmax(0,1fr) 46px 2.2ch 46px;align-items:center;gap:8px;font-size:15px;font-weight:650}
.r2-stepper span{display:flex;align-items:center;gap:8px}
.r2-stepper i{flex:none;width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#ffd0ab,#f58a4e 45%,#a4461c)}
.r2-stepper i.n{background:radial-gradient(circle at 34% 28%,#cbe7ff,#54a9f0 45%,#1c5796)}
.r2-stepper output{text-align:center;font-size:19px;font-weight:750;font-variant-numeric:tabular-nums}
.r2-stepper button{height:44px;padding:0;font-size:23px;line-height:1}
.r2-stepper .locked{grid-column:2/-1;justify-self:end;display:flex;align-items:center;gap:7px;color:var(--muted);font-size:14px;font-weight:600}
.r2-stepper .locked svg{width:15px;height:15px}
.r2-row{display:flex;flex-wrap:wrap;gap:7px;align-items:center}
.r2-row button{min-height:40px;padding:6px 13px;font-size:14px}
.r2-pick{display:grid;gap:7px;justify-items:start}
.r2-pick.wide{grid-template-columns:repeat(2,minmax(0,1fr));justify-items:stretch}
.r2-pick.wide button{padding:6px 9px;font-size:13px}
.r2-pick button,.r2-chip{min-height:40px;padding:6px 14px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:14px;font-weight:600;text-align:left}
.r2-pick button:hover,.r2-chip:hover{filter:none;border-color:var(--green);background:var(--green-soft)}
.r2-chip[aria-pressed=true],.r2-chip[aria-pressed=true]:hover{background:var(--green);border-color:var(--green);color:var(--surface)}
.r2-pick button[data-result=right]{border-color:var(--green);background:var(--green-soft);color:var(--green)}
.r2-pick button[data-result=wrong]{border-color:var(--red)}
.r2-mode{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.r2-mode.three{grid-template-columns:repeat(3,minmax(0,1fr))}
.r2-mode.five{grid-template-columns:repeat(5,minmax(0,1fr))}
#r2-eqset{display:grid;gap:8px}#r2-eqset .r2-stepper{grid-template-columns:minmax(0,1fr) 46px 3.3ch 46px}#r2-eqset:empty{display:none}
.r2-mode button{position:relative;display:grid;justify-items:center;gap:1px;min-height:52px;padding:5px 2px;border:1px solid var(--line);border-bottom:4px solid var(--c);background:var(--surface);color:var(--ink);font-size:11.5px;font-weight:600;line-height:1.2}
.r2-mode button b{font-size:19px;line-height:1.15}
.r2-mode button:hover{filter:none;background:var(--bg)}
.r2-mode button[aria-pressed=true]{background:color-mix(in srgb,var(--c) 26%,var(--surface));border-color:var(--c)}
.r2-mode button[data-done]::after{content:"✓";position:absolute;top:4px;right:5px;font-size:12px;line-height:1;color:var(--green);font-weight:800}
.r2-range{display:grid;gap:3px;font-size:14px;font-weight:650}
.r2-range input{width:100%;height:32px;margin:0;accent-color:var(--green)}
.r2-task{display:grid;grid-template-columns:22px minmax(0,1fr);gap:4px 10px;padding:11px 13px;border:1px solid var(--line);border-left:4px solid var(--orange);border-radius:9px;background:var(--bg);font-size:14.5px;line-height:1.42}
.r2-task[data-done]{border-left-color:var(--green);background:var(--green-soft)}
.r2-task>i{width:20px;height:20px;margin-top:1px;border:2px solid var(--orange);border-radius:50%;font-style:normal}
.r2-task[data-done]>i{border-color:var(--green);background:var(--green);color:var(--surface);display:grid;place-items:center;font-size:12px;font-weight:800;line-height:1}
.r2-task[data-done]>i::before{content:"✓"}
.r2-task .r2-hint{grid-column:2;color:var(--red);font-size:13.5px;font-weight:600}
.r2-task .r2-hint:empty{display:none}
.r2-task .r2-pick{grid-column:2;margin-top:6px}
.r2-learn{font-size:14.5px;line-height:1.5;padding-left:13px;border-left:4px solid var(--green);animation:r2-in .45s ease-out}
.r2-learn p{font-size:14.5px}
.r2-learn strong{color:var(--green)}
.r2-learn .r2-small,.r2-small{font-size:12.5px;line-height:1.45;color:var(--muted)}
.r2-reveal{justify-self:start;align-self:flex-start;padding:2px 0;border:0;background:none;color:var(--muted);font-size:13px;font-weight:600;text-decoration:underline;text-underline-offset:3px}
@keyframes r2-in{from{opacity:0;transform:translateY(8px)}}
.r2-foot{display:flex;gap:10px;justify-content:space-between;padding-top:12px;border-top:1px solid var(--line)}
.r2-foot button{min-height:42px;padding:8px 16px;font-size:14px}
.r2-foot button[data-ready]{animation:r2-ready 1.1s ease-out 1}
.r2-foot [hidden]{display:block;visibility:hidden}
@keyframes r2-ready{40%{box-shadow:0 0 0 7px color-mix(in srgb,var(--green) 26%,transparent)}}
.r2-stage{container-type:inline-size;position:relative;min-width:0;background:var(--stage);color:#eaf4f6}
.topic-page .r2-stage canvas{position:absolute;inset:0;display:block;width:100%;height:100%;max-height:none;border-radius:0;touch-action:pan-y;outline-offset:-4px}
.r2-stage canvas[data-grab]{touch-action:none;cursor:grab}
.r2-stage canvas[data-tap]{cursor:pointer}
.r2-over{position:absolute;pointer-events:none;line-height:1.25}
.r2-over :is(button,a){pointer-events:auto}
.r2-id{top:clamp(12px,2.6svh,24px);left:clamp(14px,2vw,28px);display:grid;gap:3px}
.r2-id>strong{font-size:clamp(21px,2.5vw,33px);line-height:1.1;letter-spacing:-.02em}
.r2-id>span{font-size:14px;color:#bcd0d9}
.r2-key{right:clamp(12px,1.6vw,20px);top:clamp(12px,2.4svh,20px);display:flex;gap:14px;font-size:13px;color:#d5e4ea}
.r2-key span{display:flex;align-items:center;gap:6px}
.r2-key i{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#ffd0ab,#f58a4e 45%,#a4461c)}
.r2-key i.n{background:radial-gradient(circle at 34% 28%,#cbe7ff,#54a9f0 45%,#1c5796)}
.r2-key i.sq{border-radius:3px;background:var(--c)}
.r2-key.column{display:grid;gap:5px;top:auto;right:auto;left:clamp(14px,2vw,28px);bottom:clamp(14px,3svh,26px)}
@media(max-width:760px){.r2-key.column{display:flex;gap:9px;left:auto;right:12px;top:14px;bottom:auto}}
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
.r2-check{grid-column:2;margin-top:9px}
.r2-check button{min-height:42px;min-width:104px;padding:8px 20px;font-size:14.5px}
.r2-check button:disabled{opacity:.45}
.r2-count{margin-left:auto;color:var(--green);font-size:14px;font-weight:700}
.r2-sums{display:grid;grid-template-columns:auto 1fr;gap:2px 14px;font-variant-numeric:tabular-nums}
.r2-sums>:nth-child(odd){color:var(--muted)}
.r2-sums+p{margin-top:8px}
.r2-route{left:0;width:27%;top:calc(42% + clamp(76px,17svh,140px));display:grid;justify-items:center}
.r2-route .r2-equation{font-size:clamp(14px,1.45vw,20px);flex-wrap:nowrap}
.r2-stagebuttons{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.r2-stagebuttons button{min-height:42px;padding:8px 18px;border:1px solid #8fe3c4;background:#b6f0d9;color:#08362d;font-size:14.5px;font-weight:700;border-radius:21px;box-shadow:0 4px 18px #0006}
.r2-stagebuttons button.quiet{background:#0f2b3bcc;border-color:#406175;color:#e4f1f5}
.r2-stagebuttons button:disabled{opacity:.45}
.r2-bottom{left:0;right:0;bottom:clamp(12px,2.4svh,22px);display:grid;justify-items:center;gap:10px;padding:0 12px}
.r2-end{display:grid;gap:7px;justify-items:start}
.r2-end a{font-weight:650}
@media(min-width:761px) and (max-height:740px){
  .r2-panel{padding-top:12px;padding-bottom:10px}.r2-body{gap:9px;padding-bottom:8px}
  .r2-panel p,.r2-task,.r2-learn,.r2-learn p{font-size:13.5px;line-height:1.42}.r2-panel p+p{margin-top:5px}.r2-task{padding:8px 11px}
  .r2-learn .r2-small,.r2-small{font-size:12px;line-height:1.38}.r2-foot{padding-top:9px}
}
@media(max-width:1000px){
  .r2-path button span{display:none}
  .r2-path [aria-current] span{display:block;position:absolute;top:100%;left:50%;translate:-50% -3px;white-space:nowrap}
  .r2-path li:first-child [aria-current] span{left:0;translate:0 -3px}.r2-path li:last-child [aria-current] span{left:auto;right:0;translate:0 -3px}
  .r2-path{padding-bottom:13px}
}
@media(max-width:760px){
  .r2-board{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;min-height:0}
  .r2-board{overflow:clip}
  .r2-stage{order:-1;position:sticky;top:0;z-index:2;height:clamp(280px,44svh,430px)}
  .r2-body{justify-content:flex-start;min-height:210px}
  .r2-key{left:12px;flex-wrap:wrap;justify-content:flex-end;gap:3px 9px;font-size:11.5px;white-space:nowrap}
  .r2-eq .eqname{font-size:11.5px}
  .r2-route{top:auto;bottom:7px;width:100%}.r2-route .r2-equation{font-size:18px}
  .r2-bottom.half{bottom:calc(50% + 6px)}
  .r2-bottom.half .r2-equation{font-size:17px}
  .r2-stagebuttons button{padding:7px 14px;font-size:14px}
}
@media(max-width:420px){.r2-pick.wide{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.r2-eq .eqterm[data-found],.r2-learn,.r2-foot button[data-ready]{animation:none}}
@media print{.r2-foot,.r2-path{display:none}}
</style>`;
