// The original pages and Geokampen share the same map frame and game state.
(() => {
  // Merchandise exports for the bundled 2024 profiles, in millions of USD.
  // WTO via ACCIÓ country tables (https://tradeportal.accio.gencat.cat/ca/mercats-potencials/)
  // and https://data.worldbank.org/indicator/TX.VAL.MRCH.CD.WT. Online
  // profiles keep the exact total supplied alongside their own trade data.
  const exports2024 = {
    Norge:167983,Sverige:195663,Danmark:133335,Finland:78037,Tyskland:1676408,Frankrike:640518,
    Storbritannia:524286,Italia:673478,Spania:428505,Nederland:920540,Belgia:554582,Sveits:446648,
    Malta:3782,USA:2061691,Canada:567744,Mexico:617677,Brasil:337046,Colombia:49564,Chile:99164,
    Bolivia:9059,Panama:13181,Cuba:1607,Jamaica:1867,Kina:3575795,Japan:707009,'Sør-Korea':683609,
    India:442886,Singapore:505658,Qatar:95044,Kasakhstan:82471,Nepal:1316,Jordan:13534,
    Australia:340827,'New Zealand':42289,Fiji:1133,Kenya:8237,Ghana:19165,Tanzania:8702,
    Zimbabwe:7432,Lesotho:991,Georgia:6559,Burundi:175,'Sør-Afrika':110076,Nigeria:53320,
    Egypt:42247,Russland:433634,'Saudi-Arabia':305499,'De forente arabiske emirater':605580,
    Tyrkia:261778,Argentina:79703,Peru:74713,Indonesia:264706,Thailand:300740
  };

  function install(w,{regionalFocus=false}={}) {
    if (w.TradeRoute) return w.TradeRoute;
    const d=w.document, el=id=>d.getElementById(id), game=w.state.tradle, geo=w.d3.geo;
    const style=d.createElement('link');
    style.rel='stylesheet';
    style.href='trade-route.css?v=trade3';
    const ready=new Promise(resolve=>{style.onload=style.onerror=resolve});
    d.head.append(style);
    const en=()=>w.QuizLanguage?.language==='en' || d.documentElement.lang==='en';
    w.TRADLE_DATA.forEach(p=>{
      if(exports2024[p.country]) p.totalB=exports2024[p.country]/1000;
    });
    w.formatExportTotal=b=>{
      const n=(b<1?b*1000:b).toLocaleString(en()?'en':'nb-NO',{maximumSignificantDigits:3});
      return n+(en()?(b<1?' million':' billion'):(b<1?' mill.':' mrd.'))+' USD';
    };
    if(game.target?.totalB) el('tradleScale').textContent=w.formatExportTotal(game.target.totalB);

    const popup=el('tradleGlobePopup'), globe=el('tradleHelpGlobe');
    const chart=d.querySelector('#tradle .tradle-chart-panel'), toggle=el('tradleGlobeHelp');
    // Distances are between borders, so even a wrong guess may be 0 km.
    // Green is reserved for an exact match. Map, history and key use one scale.
    const palette=['#bc2039','#e8522c','#f59028','#efbe42','#63acc9','#4278ca','#5146a8'];
    const heat=w.d3.scale.linear().domain([0,400,1200,2600,5000,9500,17000]).range(palette).clamp(true);
    const tone=g=>g.correct?'#28a267':Number.isFinite(g.distance)?heat(g.distance):'#899793';
    const history=w.renderTradleHistory;
    w.renderTradleHistory=()=>{
      history();
      [...el('tradleHistory').children].forEach((row,i)=>row.style.setProperty('--trade-color',tone(game.guesses[i])));
    };

    // The text list is independent of the main map / treemap switch.
    const listButton=d.createElement('button'), items=d.createElement('div');
    listButton.type='button';
    listButton.className='trade-list-toggle';
    items.className='trade-items';
    items.id='tradleProducts';
    items.tabIndex=0;
    items.setAttribute('role','region');
    listButton.setAttribute('aria-controls',items.id);
    toggle.setAttribute('aria-controls',popup.id);
    toggle.before(listButton);
    toggle.after(items);
    function setList(open){
      items.hidden=!open;
      listButton.setAttribute('aria-expanded',String(open));
      if(!open)return;
      const rows=w.tradleItems(game.target).items.map(item=>{
        const row=d.createElement('div'), value=d.createElement('strong');
        value.textContent=item.share.toLocaleString(en()?'en':'nb-NO',{minimumFractionDigits:1,maximumFractionDigits:1})+' %';
        row.append(item.name,value);
        return row;
      });
      items.replaceChildren(...rows);
      items.scrollTop=0;
    }
    setList(false);
    listButton.onclick=()=>{if(game.target)setList(items.hidden)};

    const bar=d.createElement('div');
    bar.className='trade-controls';
    bar.innerHTML='<strong></strong><span class="trade-scale"><span></span><i></i><span></span></span><button type="button" data-out>−</button><button type="button" data-in>+</button><button type="button" data-center></button><button type="button" data-dismiss></button>';
    const label=bar.firstChild, minus=bar.querySelector('[data-out]'), plus=bar.querySelector('[data-in]');
    const center=bar.querySelector('[data-center]'), close=bar.lastChild;
    const key=bar.querySelector('.trade-scale');
    key.querySelector('i').style.background='linear-gradient(to right,'+palette.slice().reverse().join(',')+')';
    popup.prepend(bar);
    chart.append(popup);
    const view=w.tradleHelpGlobeState, contacts=new Map();
    let advance=null, radius=1;
    const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
    const latest=()=>game.guesses[0]?.profile;
    const maxZoom=64, focusLimit=regionalFocus?3:13;
    view.zoom=1;
    function draw(){
      if(popup.hidden) return;
      const width=globe.clientWidth, height=globe.clientHeight;
      if(!width || !height) return;
      radius=Math.min(width,height)*.47*view.zoom;
      const projection=geo.orthographic().scale(radius).translate([width/2,height/2])
        .rotate(view.rotate).clipAngle(90).clipExtent([[0,0],[width,height]]).precision(.4);
      const path=geo.path().projection(projection).pointRadius(5);
      const svg=w.d3.select(globe);
      svg.attr('viewBox','0 0 '+width+' '+height);
      function layer(name,data){
        let node=svg.select('.'+name);
        if(node.empty()) node=svg.append('path').attr('class',name);
        node.attr('d',path(data));
      }
      layer('tradle-help-sphere',{type:'Sphere'});
      layer('tradle-help-graticule',w.graticule());
      layer('tradle-help-land',w.worldCollection);
      const guesses=svg.selectAll('.tradle-help-guess').data(game.guesses.slice().reverse());
      guesses.exit().remove();
      guesses.enter().append('path').attr('class','tradle-help-guess');
      guesses.classed('correct',g=>g.correct).attr('data-country',g=>g.profile.country).style('fill',tone)
        .attr('d',g=>{
          const feature=w.tradleFeature(g.profile), point=feature?null:w.tradleCoord(g.profile);
          // Preserve the location of tiny islands on a regional overview.
          if(regionalFocus && feature && geo.area(feature)*radius*radius<20){
            return path({type:'Point',coordinates:geo.centroid(feature)});
          }
          return feature?path(feature):point?path({type:'Point',coordinates:point}):null;
        });
      minus.disabled=view.zoom<=1;
      plus.disabled=view.zoom>=maxZoom;
    }
    function queueDraw(){
      if(!view.raf) view.raf=w.requestAnimationFrame(()=>{view.raf=0;draw()});
    }
    // The competition iframe can grow when a guess adds a row to the history.
    // Render at the new SVG size so the projected map fills the panel.
    new w.ResizeObserver(()=>{if(!popup.hidden)queueDraw()}).observe(globe);
    function focus(){
      const country=latest();
      let main=country && w.tradleFeature(country)?.geometry;
      // Overseas territories can pull the visual centre far out to sea.
      if(main?.type==='MultiPolygon'){
        main=main.coordinates.map(c=>({type:'Polygon',coordinates:c})).sort((a,b)=>geo.area(b)-geo.area(a))[0];
      }
      const position=main?geo.centroid(main):country && w.tradleCoord(country);
      const [lon,lat]=position || [15,22];
      view.rotate=[-lon,-lat,0];
      view.zoom=main?clamp(.55/Math.sqrt(geo.area(main)),1.25,focusLimit):country?Math.min(12,focusLimit):1;
      label.textContent=country?.country || (en()?'Globe':'Globus');
      label.classList.toggle('correct',!!game.guesses[0]?.correct);
      label.classList.toggle('trade-selected',!!country);
      if(country)label.style.setProperty('--trade-color',tone(game.guesses[0]));
      draw();
    }
    function zoom(factor){
      view.zoom=clamp(view.zoom*factor,1,maxZoom);
      queueDraw();
    }
    popup.removeEventListener('wheel',w.zoomTradleHelpGlobe);
    popup.addEventListener('wheel',e=>{
      e.preventDefault();
      e.stopPropagation();
      zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-160,160)*.003));
    },{passive:false});
    function distance(){
      const [a,b]=contacts.values();
      return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
    }
    globe.onpointerdown=e=>{
      contacts.set(e.pointerId,e);
      globe.setPointerCapture(e.pointerId);
    };
    globe.onpointermove=e=>{
      const a=contacts.get(e.pointerId);
      if(!a) return;
      const old=contacts.size===2?distance():0;
      contacts.set(e.pointerId,e);
      if(old) zoom(distance()/old);
      const k=180/Math.PI/radius/contacts.size;
      view.rotate[0]+=(e.clientX-a.clientX)*k;
      view.rotate[1]=clamp(view.rotate[1]-(e.clientY-a.clientY)*k,-89.99,89.99);
      queueDraw();
    };
    globe.onpointerup=globe.onpointercancel=globe.onlostpointercapture=e=>contacts.delete(e.pointerId);
    minus.onclick=()=>zoom(1/1.6);
    plus.onclick=()=>zoom(1.6);
    center.onclick=focus;
    function updateLabels(){
      const english=en();
      listButton.textContent=english?'Product list':'Vareliste';
      items.setAttribute('aria-label',english?'Product groups':'Varegrupper');
      toggle.setAttribute('aria-expanded',String(!popup.hidden));
      toggle.textContent=popup.hidden?(english?'Show map':'Vis kart'):(english?'Show exports':'Vis varegrupper');
      globe.setAttribute('title',english?'Drag to rotate · scroll or pinch to zoom':'Dra for å rotere · rull eller knip for å zoome');
      minus.setAttribute('aria-label',english?'Zoom out':'Zoom ut');
      plus.setAttribute('aria-label',english?'Zoom in':'Zoom inn');
      center.textContent=english?'Center':'Sentrer';
      close.hidden=!advance;
      close.textContent=english?'Next':'Neste';
      key.hidden=!!advance;
      key.firstChild.textContent=english?'Far':'Langt unna';
      key.lastChild.textContent=english?'Near':'Nær';
      key.title=english?'Warmer colours mean closer. Green is correct.':'Varmere farge betyr nærmere. Grønt er riktig land.';
    }
    w.addEventListener('quiz-language-change',()=>{
      updateLabels();
      if(!items.hidden)setList(true);
      if(!popup.hidden)focus();
    });
    updateLabels();
    function hide(){
      contacts.clear();
      popup.hidden=true;
      if(advance)chart.append(popup);
      advance=null;
      updateLabels();
    }
    // Only the mobile streak needs a Next button after a correct guess.
    close.onclick=()=>{
      const next=advance;
      hide();
      next?.();
    };
    w.drawTradleHelpGlobe=draw;
    w.closeTradleHelpGlobe=()=>{if(!advance)hide()};
    w.openTradleHelpGlobe=()=>{
      popup.hidden=false;
      updateLabels();
      focus();
      queueDraw();
    };
    const submit=w.submitTradleGuess, reset=w.resetTradleUi;
    w.resetTradleUi=()=>{hide();setList(false);reset()};
    w.submitTradleGuess=el('tradleSubmit').onclick=()=>{
      const before=game.guesses.length;
      submit();
      if(game.guesses.length===before)return;
      if(game.guesses[0].correct) w.openTradleHelpGlobe();
      else if(!popup.hidden) focus();
    };
    function mobileTotal(profile){
      const meta=d.querySelector('#tradle .mobile-streak-meta');
      if(!meta || !profile?.totalB)return;
      let total=meta.querySelector('.mobile-trade-total');
      if(!total){total=d.createElement('span');total.className='mobile-trade-total';meta.append(total)}
      total.textContent=w.formatExportTotal(profile.totalB);
    }
    function mobileWin(profile,next){
      game.guesses=[{profile,correct:true,distance:0,arrow:''}];
      game.solved=true;
      advance=next;
      d.querySelector('#tradle .mobile-streak-visual').append(popup);
      w.openTradleHelpGlobe();
    }
    mobileTotal(game.target);
    w.matchMedia('(max-width:700px),(max-width:1000px) and (max-height:500px)').addEventListener('change',e=>{
      if(!e.matches && advance){hide();reset()}
    });
    w.TradeRoute={mobileWin,mobileTotal,ready};
    return w.TradeRoute;
  }
  window.installTradeRoute=install;
  const frame=document.getElementById('maplab-frame');
  if(frame){
    const setup=()=>{if(frame.contentWindow?.state) install(frame.contentWindow)};
    frame.addEventListener('load',setup);
    setup();
  }
})();
