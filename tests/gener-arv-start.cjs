// Works through every chapter in Kom i gang. The walker presses whatever can be
// pressed, tries each answer and each piece until something fits, and stops when
// the chapter is marked as done. On the way it measures every step.
//   node tests/gener-arv-start.cjs [topic|topic/chapter,…] [--mobile] [--dark] [--reduced] [--size=1280x680] [--shots=folder] [--wait=ms]
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve(__dirname,'..'),args=process.argv.slice(2),flag=name=>args.find(a=>a.startsWith('--'+name)),value=name=>flag(name)?.split('=')[1],mobile=!!flag('mobile'),shots=value('shots'),wait=Number(value('wait')??90),size=(value('size')??'1366x768').split('x').map(Number);
const wanted=(args.find(a=>!a.startsWith('--'))??'celler,protein,deling,mutasjon,arv,evolusjon,biotek').split(',');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try {const file=path.join(root,decodeURIComponent(new URL(req.url,'http://x').pathname));res.setHeader('Content-Type',types[path.extname(file)]??'application/octet-stream');res.end(fs.readFileSync(file));} catch {res.writeHead(404).end();}});

// Puzzles where trying at random takes too long.
const letter=n=>`[aria-label="Bokstav ${n}"]`,known={
  'mutasjon/tre-og-tre':[letter(2),'[data-next]',letter(1),'[data-next]',letter(1),letter(1),'[data-pick="1"]'],
  'mutasjon/endre':[letter(6),'[data-base="A"]','[data-next]',letter(19),'[data-base="T"]','[data-next]',letter(4),'[data-cut]'],
  'biotek/gjær':[36,'[data-run]']
};
// Chooses the next thing to press, and marks it with data-walk.
function choose(memory) {
  const seen=memory.seen??={},shown=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>3&&r.height>3&&s.visibility!=='hidden'&&s.pointerEvents!=='none'&&!e.closest('[hidden]');};
  document.querySelector('[data-walk]')?.removeAttribute('data-walk');
  const board=document.querySelector('.r2-board'),all=[...board.querySelectorAll('button,input[type=range]')].filter(e=>!e.disabled&&shown(e)&&!e.closest('.r2-foot')&&!(e.matches('[data-pick]')&&e.closest('[data-done]')));
  const key=e=>[document.querySelector('.r2-panel h2')?.textContent,e.dataset.chip??'',e.dataset.spot??'',e.dataset.base??'',e.className,[...e.attributes].map(a=>a.name).join(),e.textContent.trim()].join('|'),least=(list,k=key)=>{let best=null,low=Infinity;for (const e of list) {const n=(seen[k(e)]??0)+Math.random()*.5+(/^(Zoom ut|Slett|Forrige|Tilbake)/.test(e.textContent.trim())?25:0);if (n<low) {low=n;best=e;}}return best;};
  const take=(e,kind,extra={})=>{seen[key(e)]=(seen[key(e)]??0)+1;e.dataset.walk='';return {kind,...extra,text:e.textContent.trim().slice(0,40)||e.getAttribute('aria-label')};};
  const picks=all.filter(e=>e.matches('[data-pick]')),chips=all.filter(e=>e.matches('.cy-chip')),spots=all.filter(e=>e.matches('.cy-spot')),ranges=all.filter(e=>e.type==='range'),rest=all.filter(e=>!e.matches('[data-pick],.cy-chip,.cy-spot,input'));
  if (picks.length) return take(least(picks),'press');
  if (memory.chip) {const id=memory.chip;memory.chip=null;if (spots.length&&board.querySelector('.cy-chip[aria-pressed=true]')) {const s=least(spots,e=>'pair'+id+'>'+e.dataset.spot);seen['pair'+id+'>'+s.dataset.spot]=(seen['pair'+id+'>'+s.dataset.spot]??0)+1;return take(s,'press');}}
  const turn=memory.turn=(memory.turn??0)+1;
  if (ranges.length&&turn%3) {const e=ranges[turn%ranges.length],k=memory.slide=((memory.slide??0)+.137)%1;e.dataset.walk='';return {kind:'slide',value:String(Number(e.min||0)+(Number(e.max||100)-Number(e.min||0))*(turn%5===0?1:k))};}
  if (chips.length&&(turn%6||!rest.length)) {const e=least(chips);memory.chip=e.dataset.chip;return take(e,'press');}
  if (rest.length) return take(least(rest),'press');
  return null;
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/prototyper/gener-arv.html`,browser=await chromium.launch(),problems=[],log=[];let count=0;
  const chapters=Object.fromEntries(wanted.map(w=>w.split('/')[0]).map(t=>[t,[]]));
  const open=async()=>{const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:size[0],height:size[1]},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,reducedMotion:flag('reduced')?'reduce':'no-preference'}),page=await context.newPage();await page.route(u=>!u.href.startsWith('http://127.0.0.1'),r=>r.abort());if (flag('dark')) await page.addInitScript(()=>{if (location.protocol!=='about:') localStorage.setItem('chemTheme','dark');});return page;};
  try {
    const first=await open();for (const t of Object.keys(chapters)) {await first.goto(`${base}#${t}/kom-i-gang`);await first.reload();await first.waitForSelector('[data-chapter]');chapters[t]=await first.$$eval('[data-chapter]',l=>[...new Set(l.map(b=>b.dataset.chapter))]);}await first.context().close();
    const jobs=Object.entries(chapters).flatMap(([t,list])=>list.map(id=>[t,id])).filter(([t,id])=>wanted.includes(t)||wanted.includes(t+'/'+id));
    const work=async()=>{const page=await open();let at='';page.on('pageerror',e=>problems.push(`${at}: ${e.message}`));
      for (let job;job=jobs.shift();) {
        const [topic,id]=job;at=`${topic}/${id}`;count++;await page.goto('about:blank');await page.goto(`${base}#${topic}/kom-i-gang`);await page.waitForSelector('[data-chapter]');await page.locator(`[data-chapter="${id}"]`).first().click();await page.waitForTimeout(500);
        for (const selector of known[at]??[]) {if (typeof selector==='number') {await page.locator('.r2-board input[type=range]').evaluate((b,v)=>{b.value=v;b.dispatchEvent(new Event('input',{bubbles:true}));},selector);continue;}await page.locator(`.r2-board ${selector}`).first().click({timeout:2500}).catch(e=>problems.push(`${at}: ${selector} ${e.message.split('\n')[0]}`));await page.waitForTimeout(350);}
        let memory={},done=false,steps=0,worst={},last='',same=0;const start=Date.now();
        while (!done&&steps<600&&Date.now()-start<95000) {
          const r=await page.evaluate(([source,memory])=>{const move=eval('('+source+')')(memory);return {move,memory,done:document.querySelector(`[data-chapter][aria-current]`)?.hasAttribute('data-done'),tall:document.documentElement.scrollHeight-innerHeight,wide:document.documentElement.scrollWidth-innerWidth,title:document.querySelector('.r2-panel h2').textContent};},[choose.toString(),memory]);
          memory=r.memory;done=r.done;steps++;if (r.wide>0||(!mobile&&r.tall>0)) {const k=r.title;if ((worst[k]??0)<Math.max(r.wide,r.tall)) {worst[k]=Math.max(r.wide,r.tall);if (shots) await page.screenshot({path:`${shots}/${topic}-${id}-tall.png`,fullPage:true});}}
          if (done) break;
          if (r.move) {const e=page.locator('[data-walk]').first(),text=r.move.text??r.move.value;same=text===last?same+1:0;last=text;if (r.move.kind==='slide') await e.evaluate((b,v)=>{b.value=v;b.dispatchEvent(new Event('input',{bubbles:true}));b.dispatchEvent(new Event('change',{bubbles:true}));},r.move.value).catch(()=>{});else await e.click({timeout:900}).catch(()=>{});}
          await page.waitForTimeout(r.move?Math.min(4000,wait*2**same):300);
        }
        await page.waitForTimeout(700);if (shots) await page.screenshot({path:`${shots}/${topic}-${id}.png`,fullPage:mobile});
        const tall=mobile?0:await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight);if (tall>0) worst.end=tall;
        if (!done) problems.push(`${at}: not finished after ${steps} steps (last: ${last})`);for (const [k,v] of Object.entries(worst)) problems.push(`${at}: ${v} px too large at «${k}»`);log.push(`${at} ${steps}`);
      }
      await page.context().close();};
    await Promise.all(Array.from({length:3},work));
  } finally {await browser.close();server.close();}
  if (flag('log')) console.log(log.join('\n'));assert.deepEqual(problems,[]);console.log(`${count} chapters finished`);
})().catch(error=>{console.error(error.message);process.exit(1);});
