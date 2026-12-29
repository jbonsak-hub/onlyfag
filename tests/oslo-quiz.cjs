// Oslo-quizen: runder, svar, hint, kartlag, topp 10, tastatur og mobil. Kjør: node tests/oslo-quiz.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),rot=path.resolve(__dirname,'..'),mappe=path.join(rot,'assets/geography/oslo-quiz');
const data=JSON.parse(fs.readFileSync(path.join(mappe,'omrader.json'))),gammel=JSON.parse(fs.readFileSync(path.join(rot,'assets/geography/oslo-bydeler/oslo.json')));
const navn=data.omrader.map(o=>o.n),by=data.omrader.filter(o=>o.g==='by'&&o.n!=='Sentrum').map(o=>o.n),oyer=data.omrader.filter(o=>o.g==='oy').map(o=>o.n);
// Topp 10-tjenesten kjenner nøyaktig disse 43 navnene.
assert.equal(data.ruleset,'oslo-areas-v5');assert.deepEqual([...navn].sort(),gammel.states.map(s=>s.n).sort());assert.equal(by.length,15);assert.equal(oyer.length,9);
// Nettlesere med en eldre side i hurtiglageret henter fortsatt sitt eget kart.
for(const [f,n] of [['map.json',16],['oslo-00fc86a8a4bf.json',28],['oslo-fa9842cf0c7a.json',57],['oslo-8350eadb74db.json',35]])assert.equal(JSON.parse(fs.readFileSync(path.join(rot,'assets/geography/oslo-bydeler',f))).states.length,n);
const oversikt=JSON.parse(fs.readFileSync(path.join(mappe,'fliser/oversikt.json')));
for(const t of ['dag','natt'])for(const z in oversikt[t]){const n=2**z;assert.equal(oversikt[t][z].length,n*n);[...oversikt[t][z]].forEach((v,i)=>assert.equal(fs.existsSync(path.join(mappe,'fliser',t,`${z}-${i%n}-${Math.floor(i/n)}.webp`)),v==='1',`${t} ${z} ${i}`));}
const html=fs.readFileSync(path.join(rot,'geografi/oslo-bydeler.html'),'utf8'),v=html.match(/oslo-quiz\/quiz\.js(\?v=\w+)/)[1];
assert(html.includes('oslo-quiz/quiz.css'+v));assert(fs.readFileSync(path.join(mappe,'quiz.js'),'utf8').includes(`V='${v}'`),'Versjonen er lik i siden og modulen');
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const tjener=http.createServer((q,s)=>{const f=path.join(rot,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(rot+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return s.writeHead(404).end();s.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s);});
(async()=>{
  await new Promise(ok=>tjener.listen(0,'127.0.0.1',ok));const base='http://127.0.0.1:'+tjener.address().port;
  const b=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});const feil=[];
  async function side(valg={},{runde,mørk,nett}={}){
    const c=await b.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce',...valg}),p=await c.newPage();p.setDefaultTimeout(8000);p.sendt=[];
    p.on('pageerror',e=>feil.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)feil.push(r.status()+' '+r.url());});
    await p.route('**/*',r=>{
      const q=r.request(),u=new URL(q.url());if(q.url().startsWith(base)||/^(data|blob):/.test(q.url()))return r.continue();
      if(!nett||!/geography-scores/.test(u.host))return r.abort();
      const h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:h});
      const inn=q.method()==='POST'?q.postDataJSON():null;p.sendt.push([u.pathname,inn||u.searchParams.get('config')]);
      const svar=u.pathname==='/session'?{token:'t',config:inn,questions:navn.map((n,i)=>({id:'q'+i,target:n}))}:u.pathname==='/scores'?{rows:[]}:{total:0,complete:false};
      return r.fulfill({status:200,headers:h,contentType:'application/json',body:JSON.stringify(svar)});
    });
    await p.addInitScript(([r,m])=>{if(r)localStorage.setItem('onlyfag-oslo-runde',r);if(m)localStorage.setItem('geoDarkMode','1');},[runde,mørk]);
    await p.goto(base+'/geografi/oslo-bydeler.html');await p.waitForFunction(()=>document.body.dataset.klar==='ja');await p.waitForTimeout(150);
    p.mål=()=>p.evaluate(()=>OsloQuiz.mål);p.tall=async i=>Number(await p.locator('#'+i).textContent());
    p.punkt=n=>p.evaluate(n=>{const o=OsloQuiz.omrader().find(o=>o.n===n),v=document.getElementById('mapViewport').getBoundingClientRect(),s=OsloQuiz.tilSkjerm(...o.c);return [s[0]+v.left,s[1]+v.top];},n);
    p.svar=async n=>{const før=await p.tall('completed');await p.evaluate(n=>OsloQuiz.velg(n),n);if(await p.tall('completed')>før)await p.waitForFunction(m=>OsloQuiz.mål!==m,n);};
    return p;
  }
  try{await Promise.all([
    (async()=>{ // bydeler med ekte museklikk
      const p=await side();assert.equal(await p.locator('#total-count').textContent(),' / 15');assert.equal(await p.locator('#states .state').count(),43);assert.equal(await p.locator('#states .state:not(.utenfor)').count(),15);
      assert.equal((await p.locator('#mapViewport').innerText()).replace('© OpenStreetMap contributors','').trim(),'','Kartet viser ingen navn');assert(await p.locator('.kartkreditt').isVisible());
      assert(await p.locator('#statle-top-ten').isHidden());assert(!(await p.locator('#lupe').isVisible()));assert.equal(await p.locator('[data-lag]:visible').count(),3);
      await p.locator('#start').click();const spurt=[];let frogner=false;
      for(let i=0;i<15;i++){
        const m=await p.mål();spurt.push(m);
        if(i===0){await p.mouse.click(...await p.punkt('Sentrum'));assert.equal(await p.tall('mistakes'),0,'Sentrum er ikke en bydel og teller ikke som feil');
          const gal=by.filter(n=>n!==m);for(let j=0;j<3;j++){await p.mouse.click(...await p.punkt(gal[j]));assert.match(await p.locator('#feedback').textContent(),new RegExp('Det var '+gal[j]));}
          assert.equal(await p.tall('mistakes'),3);assert(await p.locator(`[data-state="${m}"]`).evaluate(e=>e.classList.contains('tips')),'Hint etter tre feil');}
        // Bygdøy er en del av bydel Frogner.
        await p.mouse.click(...await p.punkt(m==='Frogner'?'Bygdøy':m));if(m==='Frogner')frogner=true;
        assert.equal(await p.tall('completed'),i+1,m);assert.equal(await p.locator(`[data-state="${m}"]`).getAttribute('data-band'),i?'0':'3');await p.waitForFunction(m=>OsloQuiz.mål!==m,m);
      }
      assert(frogner);assert.deepEqual(spurt.sort(),[...by].sort());assert.match(await p.locator('#statle-score').textContent(),/1400 \/ 1500/);assert.deepEqual(await p.locator('.legend b').allTextContents(),['14','0','0','1']);
      await p.waitForFunction(()=>document.querySelectorAll('#navn .sted:not([hidden])').length===15);
      await p.locator('#repeat-practice-start').click();assert.equal(await p.locator('#total-count').textContent(),' / 1');await p.svar(await p.mål());assert.match(await p.locator('#targetName').textContent(),/Alle er grønne/);
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('onlyfag-oslo-rekord-bydeler')).p),1400,'Øvingsrunder endrer ikke rekorden');
    })(),
    (async()=>{ // alle: topp 10, lupe og kartlag
      const p=await side({},{runde:'alle',nett:true});assert.equal(await p.locator('#total-count').textContent(),' / 43');assert(await p.locator('#lupe').isVisible());await p.locator('#statle-top-ten').click();
      await p.waitForFunction(()=>/Ingen resultater/.test(document.querySelector('#geo-online-content')?.textContent));assert.equal(JSON.parse(p.sendt.at(-1)[1]).variant,'oslo-areas-v5');await p.locator('#geo-online-board button').click();
      await p.locator('#start').click();await p.waitForFunction(()=>document.body.dataset.phase==='playing');assert.equal(await p.mål(),navn[0],'Rekkefølgen kommer fra tjenesten');
      for(let i=0;i<4;i++)await p.svar(await p.mål());
      const før=await p.evaluate(()=>{OsloQuiz.zoom(1.4);return [OsloQuiz.mål,{...OsloQuiz.kam}];});for(const l of ['terreng','satellitt','modell']){await p.locator(`[data-lag=${l}]`).click();await p.waitForTimeout(l==='terreng'?700:200);assert.equal(await p.locator(`[data-lag=${l}]`).getAttribute('aria-pressed'),'true');}
      assert.deepEqual(await p.evaluate(()=>[OsloQuiz.mål,{...OsloQuiz.kam}]),før,'Kartlag endrer ikke runde eller utsnitt');assert.equal(await p.tall('completed'),4);
      // svar i lupen
      await p.evaluate(()=>OsloQuiz.fly(OsloQuiz.hjem,0));while(!oyer.includes(await p.mål()))await p.svar(await p.mål());
      const m=await p.mål(),o=data.omrader.find(o=>o.n===m),r=await p.locator('#lupe').boundingBox(),vb=(await p.locator('#lupe>svg').getAttribute('viewBox')).split(' ').map(Number),n=await p.tall('completed');
      await p.mouse.click(r.x+(o.c[0]-vb[0])/vb[2]*r.width,r.y+(o.c[1]-vb[1])/vb[3]*r.height);assert.equal(await p.tall('completed'),n+1,m+' i lupen');
      await p.waitForFunction(m=>OsloQuiz.mål!==m,m);while(await p.mål())await p.svar(await p.mål());assert.equal(p.sendt.filter(s=>s[0]==='/answer').length,43);assert.equal(p.sendt.filter(s=>s[0]==='/next').length,42);assert(p.sendt.filter(s=>s[0]==='/answer').every((s,i)=>s[1].choice===navn[i]));
    })(),
    (async()=>{ // tastatur, mørk modus og Vis navn
      const p=await side({},{runde:'oyer',mørk:true});assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');await p.locator('#local-show-names').check();await p.waitForTimeout(100);
      assert.deepEqual((await p.locator('#navn .sted:not([hidden])').allTextContents()).sort(),[...oyer].sort());await p.locator('#start').click();assert.equal(await p.locator('.sted').count(),0,'Navnene forsvinner når runden starter');
      const m=await p.mål();await p.locator(`[data-state="${m}"]`).focus();await p.keyboard.press('Enter');assert.equal(await p.tall('completed'),1);assert.equal(await p.locator('#states .state[tabindex="0"]').count(),9);
      const k=await p.evaluate(()=>OsloQuiz.kam.k);await p.mouse.move(800,400);await p.mouse.wheel(0,-300);await p.waitForTimeout(80);assert(await p.evaluate(k=>OsloQuiz.kam.k>k*1.2,k));
      const x=await p.evaluate(()=>OsloQuiz.kam.x);await p.mouse.down();await p.mouse.move(700,420,{steps:4});await p.mouse.up();assert(await p.evaluate(x=>OsloQuiz.kam.x>x+.5,x),'Dra flytter kartet');assert.equal(await p.tall('mistakes'),0,'Dra teller ikke som svar');
      await p.locator('#kart-hjem').click();await p.waitForTimeout(80);assert(await p.locator('#kart-hjem').isDisabled());await p.locator('#restart').click();assert(await p.locator('#overlay').isVisible());
    })(),
    (async()=>{ // telefon
      for(const [w,h] of [[390,844],[844,390]]){
        const p=await side({viewport:{width:w,height:h},hasTouch:true,isMobile:true},{runde:'alle'});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const kart=await p.locator('#mapViewport').boundingBox();
        for(const l of ['.kartlag','.kartzoom','#lupe']){const q=await p.locator(l).boundingBox();assert(q&&q.x>=kart.x-1&&q.x+q.width<=kart.x+kart.width+1&&q.y>=kart.y-1&&q.y+q.height<=kart.y+kart.height+1,l+' er innenfor kartet '+w);}
        await p.evaluate(()=>document.querySelector('[name=runde][value=bydeler]').click());await p.waitForTimeout(100);await p.locator('#start').tap();const m=await p.mål();await p.touchscreen.tap(...await p.punkt(m));assert.equal(await p.tall('completed'),1,m);await p.context().close();
      }
    })()
  ]);assert.deepEqual(feil,[]);console.log('Oslo-quizen: runder, svar, hint, topp 10, kartlag, lupe, tastatur og mobil er i orden.');}
  finally{await b.close();tjener.close();}
})().catch(e=>{console.error(e);process.exit(1);});
