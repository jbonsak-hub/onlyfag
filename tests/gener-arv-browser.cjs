// Answers every exercise in the bank the way a student does: a wrong answer
// first, and then the right one. Run it for all topics, or for some of them:
//   node tests/gener-arv-browser.cjs [topic,topic] [--mobile] [--dark] [--size=1280x680] [--shots=folder]
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve(__dirname,'..'),args=process.argv.slice(2),flag=name=>args.find(a=>a.startsWith('--'+name)),mobile=!!flag('mobile'),dark=!!flag('dark'),size=(flag('size')?.split('=')[1]??'1366x768').split('x').map(Number),shots=flag('shots')?.split('=')[1];
const topics=(args.find(a=>!a.startsWith('--'))??'celler,protein,deling,mutasjon,arv,evolusjon,biotek').split(',');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try {const file=path.join(root,decodeURIComponent(new URL(req.url,'http://x').pathname));res.setHeader('Content-Type',types[path.extname(file)]??'application/octet-stream');res.end(fs.readFileSync(file));} catch {res.writeHead(404).end();}});
// The page is served with one extra line, so that the test can read the answer.
const peek=['store.see(q.id);stage.wake();','store.see(q.id);stage.wake();globalThis.bankNow={q,kind,ctx,get done(){return ctx.solved;}};'];

async function answer(page,right) {
  // Returns false when there is no wrong answer to give.
  const press=selector=>page.locator('.bk '+selector).first().click({timeout:2500});
  const carry=async(id,spot)=>{await press(`[data-chip="${id}"]`);const s=page.locator(`.bk .cy-spot[data-spot="${spot}"]`);await s.scrollIntoViewIfNeeded();await s.click({timeout:2500,position:{x:9,y:9}});};
  const {kind,...q}=await page.evaluate(()=>{const {q,kind,ctx}=globalThis.bankNow,list=q.pick?.(ctx).map(p=>p.id),places=q.chips?.spots(ctx).map(p=>p.id);return {kind,id:q.id,right:q.right,n:q.a?.length,rows:q.rows?.map(r=>r[1]),cols:q.cols?.length??2,num:q.num,code:q.code,letters:q.letters??'AUGC',order:q.order?.length,pairs:q.pairs?.map(p=>p[1]),items:q.sort?.items.map(([id,,to])=>[id,to]),groups:q.sort?.groups.map(g=>g[0]),list,anyOf:q.anyOf,places,chips:q.chips?.items.map(i=>i[0])};});
  if (kind==='choice') return press(`[data-i="${right?0:1}"]`);
  if (kind==='several') {
    if (!right) {await press(`[data-i="${q.n-1}"]`);return press('[data-check]');}
    for (let i=0;i<q.n;i++) {const b=page.locator(`.bk [data-i="${i}"]`);if ((await b.getAttribute('aria-pressed')==='true')!==i<q.right) await b.click();}
    return press('[data-check]');
  }
  if (kind==='rows') {for (const [i,k] of q.rows.entries()) await press(`[data-row="${i}"] [data-k="${right?k:(k+1)%q.cols}"]`);return press('[data-check]');}
  if (kind==='number') {await page.locator('.bk .bk-number input').fill(String(right?q.num[0]:q.num[0]+(q.num[2]??0)*3+7).replace('.',','));return press('.bk-number button');}
  if (kind==='letters') {
    const text=right?q.code:q.code.slice(0,-1)+[...q.letters].find(x=>x!==q.code.at(-1));
    const typed=await page.locator('.bk .bk-typed .g-letter, .bk .bk-typed .g-code>*').count().catch(()=>0);
    if (right) {await page.waitForTimeout(560);while (await page.evaluate(()=>globalThis.bankNow.ctx.typed.length)) await press('[data-undo]');}
    for (const x of text) await press(`[data-base="${x}"]`);return typed;
  }
  if (kind==='order'||kind==='pairs') {const n=q.order??q.pairs.length;if (!right) {const other=[...Array(n).keys()].find(k=>k&&q.pairs?.[k]!==q.pairs?.[0]||k&&q.order);return carry(0,other);}for (let i=0;i<n;i++) await carry(i,i);return;}
  if (kind==='sort') {
    const to=v=>typeof v==='number'?q.groups[v]:v;
    if (!right) {const [id,v]=q.items[0];return carry(id,q.groups.find(g=>g!==to(v)));}
    for (const [id,v] of q.items) await carry(id,to(v));return;
  }
  if (kind==='pick') {
    const good=[q.right??[]].flat().map(String),spot=id=>page.locator(`.bk .g-spot[data-spot="${id}"]`),click=async id=>{const s=spot(id);await s.scrollIntoViewIfNeeded();await s.click({timeout:2500});};
    if (!right) {const id=q.list.find(x=>!good.includes(String(x))&&!q.anyOf?.includes(x));if (id===undefined) return false;return click(id);}
    for (const id of q.anyOf?[q.anyOf[0]]:good) await click(id);return;
  }
  if (kind==='chips') {
    // fits() may look at what is placed already, so the page is asked each time.
    const free=()=>page.evaluate(()=>{const {q,ctx}=globalThis.bankNow,used=Object.values(ctx.home),out={};for (const s of q.chips.spots(ctx)) {if (ctx.home[s.id]) continue;for (const [id] of q.chips.items) {if (used.includes(id)) continue;const ok=q.chips.fits(id,s.id,ctx.home)===true;out[ok?'good':'bad']??=[id,s.id];}}return out;});
    if (!right) {const {bad}=await free();if (!bad) return false;return carry(...bad);}
    for (let i=0;i<q.places.length;i++) {const {good}=await free();if (!good) break;await carry(...good);}return;
  }
  if (kind==='own') {if (!right) return false;return press('[data-compare]');}
  throw new Error('Unknown kind '+kind);
}

(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/prototyper/gener-arv.html`,browser=await chromium.launch(),problems=[];let count=0;
  try {
    await Promise.all(topics.map(async topic=>{
      const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:size[0],height:size[1]},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1}),page=await context.newPage();let at=topic;
      page.on('pageerror',e=>problems.push(`${at}: ${e.message}`));
      if (dark) await page.addInitScript(()=>localStorage.setItem('chemTheme','dark'));
      await page.route(u=>!u.href.startsWith('http://127.0.0.1'),r=>r.abort());
      await page.route('**/kit/bank.js*',async r=>{const text=fs.readFileSync(path.join(root,'prototyper/gener-arv/kit/bank.js'),'utf8');assert.ok(text.includes(peek[0]));r.fulfill({contentType:'text/javascript',body:text.replace(...peek)});});
      await page.goto(`${base}#${topic}/oppgaver`);await page.waitForSelector('[data-bank-open]');
      const ids=await page.$$eval('[data-bank-open]',list=>list.map(b=>b.dataset.bankOpen));let judged=0,good=0;
      for (const id of ids) {
        at=id;count++;await page.locator(`[data-bank-open="${id}"]`).click();await page.waitForFunction(x=>globalThis.bankNow?.q.id===x,id);await page.waitForTimeout(220);
        const read=()=>page.evaluate(()=>({done:globalThis.bankNow.done,kind:globalThis.bankNow.kind,say:document.querySelector('.bk-say').textContent,why:document.querySelector('[data-slot="why"]').textContent.length,hasWhy:!!globalThis.bankNow.q.why,wide:document.documentElement.scrollWidth-innerWidth,tall:document.documentElement.scrollHeight-innerHeight,show:!document.querySelector('.bk [data-show]').hidden}));
        try {
          // Every other exercise is answered right at once, so that the score can be checked.
          const first=count%2,wrong=first?await answer(page,false):false;
          if (wrong!==false) {const s=await read();if (s.done||!s.say||!s.show) problems.push(`${id} (${s.kind}): a wrong answer was not handled ${JSON.stringify(s)}`);}
          await answer(page,true);await page.waitForTimeout(260);const s=await read();
          if (!s.done||(s.hasWhy&&!s.why)) problems.push(`${id} (${s.kind}): the right answer was not accepted ${JSON.stringify(s)}`);
          if (s.wide>0||(!mobile&&s.tall>0)) problems.push(`${id}: too large ${s.wide} ${s.tall}`);
          if (s.kind!=='own') {judged++;good+=wrong===false;}
          if (shots) await page.screenshot({path:`${shots}/${id}.png`,fullPage:mobile});
          const again=page.locator('.bk [data-again]');if (await again.isVisible()) {await again.click();await page.waitForTimeout(120);if (await page.evaluate(()=>globalThis.bankNow.done)) problems.push(`${id}: a new version starts solved`);}
        } catch (error) {problems.push(`${id}: ${error.message.split('\n').slice(0,2).join(' ')}`);}
      }
      const {results,done}=await page.evaluate(()=>JSON.parse(localStorage.getItem('onlyfag-gener-v2')));
      if (judged>=1&&results[topic]?.length!==Math.min(20,judged)) problems.push(`${topic}: ${results[topic]?.length} results for ${judged} exercises`);
      if (judged<=20&&results[topic]?.reduce((a,b)=>a+b,0)!==good) problems.push(`${topic}: wrong score`);
      if (done.length!==ids.length) problems.push(`${topic}: ${done.length} of ${ids.length} are marked as solved`);
      await context.close();
    }));
  } finally {await browser.close();server.close();}
  assert.deepEqual(problems,[]);console.log(`${count} exercises answered`);
})().catch(error=>{console.error(error.message);process.exit(1);});
