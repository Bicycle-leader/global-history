(function studyModule(){
"use strict";
window.HistoryStudy = function createStudy(ctx) {
  const {eras,main,esc,icon,link,range,getEvents,getArt,openEntry,openImage,artCard,saved,persist,route}=ctx;
  const periods=window.HISTORY_PERIODS;
  const world=window.WORLD_SCHOOL||{},korea=window.KOREA_SCHOOL||{},countries=window.COUNTRY_HISTORY||{};
  const map=window.CountryMap;
  const onlineMap=window.OnlineHistoryMap;
  const nations=(map?.countries||[]).filter(c=>c.code!=="ATA").sort((a,b)=>a.name.localeCompare(b.name,"ko"));
  const names=new Map(nations.map(c=>[c.code,c.name]));
  const countryName=c=>c==="WORLD"?"세계 전체":names.get(c)||c;
  const related=window.EVENT_COUNTRIES||{},dates=window.EVENT_YEARS||{},artifactPlaces=window.OBJECT_COUNTRIES||{};
  const curriculumSource={label:"교육부 사회과 교육과정",url:"https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=141&boardSeq=93458&lev=0&m=040401&s=moe"};
  const artwork={...(window.STUDY_ART_EXISTING||{}),...(window.STUDY_ART_LINKS||{}),...(window.STUDY_ART_BACKUP||{}),...(window.STUDY_ART_COUNTRIES||{}),...(window.STUDY_ART_MAIN||{})};
  const labels={world:"중·고등 세계사",korea:"한능검·수능 한국사"};
  const tabs={events:"주요 사건",themes:"사회·경제·문화·예술",works:"유물·작품",quiz:"문제 풀이"};
  const basemapNames={osm:"OpenStreetMap",satellite:"항공·위성사진"};
  const model={view:"home",era:2,country:"WORLD",period:"all",section:"events",open:false,worldContext:false};
  let controller,answer=null,index=0,quizType="all";
  let offlineController,previousView,basemap="osm";
  const current=()=>periods.find(p=>p.id===model.period);
  const currentEra=()=>eras.find(e=>e.id===model.era);
  const koreanCountry=()=>model.country==="KOR" || model.country==="PRK" && model.era<10;
  const inCountry=x=>x.item.country===model.country||(related[x.item.title]||[]).includes(model.country)||model.country==="KOR"&&x.item.region==="한국";
  function events(){
    const p=current();
    return getEvents(model.era).filter(x=>!p || (x.item.period?x.item.period===p.id:dates[x.item.title]>=p.from && dates[x.item.title]<=p.to));
  }
  function group(){
    if(model.view==="korea")return korea[model.era];
    if(model.view==="world"||model.country==="WORLD"||model.worldContext)return world[model.era];
    return koreanCountry()?korea[model.era]:countries[model.country]?.[model.era];
  }
  const go=partial=>route({...model,...partial});
  function pickTime(){
    const big=eras.map(e=>`<option value="${e.id}" ${e.id===model.era?"selected":""}>${esc(e.name)} · ${esc(range(e))}</option>`).join("");
    const fine=periods.filter(p=>p.era===model.era).map(p=>`<option value="${p.id}" ${p.id===model.period?"selected":""}>${esc(p.name)}</option>`).join("");
    return `<label><span>큰 시대</span><select class="selection" data-study-select="era">${big}</select></label>
      <label><span>세부 시기</span><select class="selection" data-study-select="period"><option value="all">큰 시대 전체</option>${fine}</select></label>`;
  }
  function chronology(){
    return `<section class="chapter-flow"><h2 class="module-title">시대의 흐름</h2>${eras.map(e=>`<section><h3>${esc(e.name)}</h3><div>${periods.filter(p=>p.era===e.id).map(p=>`<button data-period-go="${p.id}">${esc(p.name)}</button>`).join("")}</div></section>`).join("")}</section>`;
  }
  function home(){
    return `<section class="hero new-home"><div class="wrap hero-inner"><div class="hero-kicker">세계사 × 한국사</div>
      <h1>지도로 읽는<br><span>세계의 역사</span></h1><p>구석기부터 현대까지, 같은 시대 여러 지역의 역사를 지도와 연표에서 나란히 읽어보세요.</p>
      <button class="solid home-cta" data-view="explore">${icon("map")} 세계지도 열기</button></div>
      <button class="photo-note" data-action="credits">${icon("pin")}<span id="hero-caption">로마 포룸</span></button></section>
      <div class="wrap atlas-content"><div class="home-tracks">
      <button class="panel study-track" data-view="world"><span>${icon("globe")} 세계사</span><strong>중·고등 세계사 핵심</strong><small>문명과 제국의 탄생부터 전쟁·혁명·세계화까지</small></button>
      <button class="panel study-track" data-view="korea"><span>${icon("book")} 한국사</span><strong>한능검·수능 한국사</strong><small>시대 흐름, 사료 단서, 제도와 사건의 순서</small></button>
      <button class="panel study-track" data-view="atlas"><span>${icon("layers")} 비교 읽기</span><strong>같은 시대, 다른 지역</strong><small>한국과 세계의 사회·경제·문화·예술 비교</small></button>
      </div>${chronology()}</div>`;
  }
  function explore(){
    const favorites=["CHN","JPN","IND","EGY","GRC","ITA","GBR","FRA","DEU","USA","MEX"];
    const available=[...new Set([...favorites,...Object.keys(countries)])].filter(code=>countries[code]?.[model.era]);
    const quick=["KOR",...available,...favorites.filter(code=>!available.includes(code))].slice(0,12);
    return `<section class="explorer" aria-label="세계지도 탐험">
      <div class="explore-toolbar"><div class="map-title"><h1>지도 탐험</h1><span>${periods.length}개 세부 시기</span></div>
      <div class="map-inputs">${pickTime()}<label><span>나라·지역</span><select class="selection country-select" data-study-select="country">
      <option value="WORLD">세계 전체</option>${nations.map(c=>`<option value="${c.code}" ${c.code===model.country?"selected":""}>${esc(c.name)}</option>`).join("")}</select></label>
      <label class="basemap-select"><span>바탕지도</span><select class="selection" data-study-select="basemap" ${onlineMap?"":"disabled"}>
      ${Object.entries(basemapNames).map(([id,label])=>`<option value="${id}" ${id===basemap?"selected":""}>${label}</option>`).join("")}</select></label></div>
      <button class="outline map-full" data-study-action="full" aria-pressed="false">${icon("map")} <span>전체 화면</span></button></div>
      <p class="basemap-notice" role="status" hidden></p>
      <div class="map-window"><div class="map-surface">
      <div class="map-quick" role="group" aria-label="자주 찾는 나라">${quick.filter(c=>names.has(c)).map(c=>`<button data-country-go="${c}" aria-pressed="${c===model.country}">${esc(countryName(c))}</button>`).join("")}</div>
      <div id="country-map" role="region" aria-label="나라를 선택하는 세계지도" data-basemap="${basemap}"><div class="offline-map-host"></div></div>
      <div class="map-actions"><div class="map-legend"><span><i></i> 사건 위치</span><span data-map-borders>현재 국경 기준</span></div>
      <button class="solid map-show-study" data-study-action="toggle" aria-controls="study-drawer" aria-expanded="${model.open}">${icon("book")} ${model.open?"학습 창 닫기":"시대 자료 열기"}</button></div></div>
      <aside id="study-drawer" class="study-drawer" aria-label="나라와 시대 학습 자료" ${model.open?"":"hidden"}></aside></div></section>`;
  }
  function curriculum(){
    return `<div class="wrap subpage curriculum"><div class="chapter-top"><div><h1>${labels[model.view]}</h1>
      <p class="intro">${model.view==="korea"?"사료와 제도, 사건의 앞뒤를 익히고 한능검·수능 유형 문제를 풀어보세요.":"중학교 필수 개념부터 고등학교의 비교·사료 해석까지 시대 흐름을 따라 살펴보세요."}</p></div>
      <button class="outline" data-study-action="subject-map">${icon("map")} 이 시대 지도</button></div>
      <div class="chapter-select">${pickTime()}</div><div id="study-chapter"></div>${chronology()}</div>`;
  }
  function periodContext(){
    const p=current();if(!p)return "";
    const i=periods.indexOf(p);
    const moves=[periods[i-1],periods[i+1]].map((row,j)=>row?`<button class="outline" data-period-go="${row.id}"><span>${j?"다음 시기":"이전 시기"}</span><b>${esc(row.name)}</b></button>`:"").join("");
    return `<article class="time-context"><div class="small-meta">${esc(p.clue)}</div><h3>${esc(p.name)}</h3>
      <p><b>세계</b> ${esc(p.world)}</p><p><b>한반도</b> ${esc(p.korea)}</p>
      ${(window.PERIOD_SOURCES?.[p.id]||[]).map(s=>link(s.label,s.url)).join(" · ")}</article>
      <nav class="period-rail" aria-label="시기 이어 보기">${moves}</nav>`;
  }
  const record=(date,title,body,url)=>`<article class="study-record"><small>${esc(date)}</small><h4>${esc(title)}</h4><p>${esc(body)}</p>${url?`<div class="study-sources">${link("소장·해설 자료",url)}</div>`:""}</article>`;
  function workCard(work,index){
    const image=artwork[work.title];
    return `<article class="study-record study-work">
      ${image?.src?`<button class="study-work-thumb" data-study-work-image="${index}" aria-label="${esc(work.title)} 이미지 확대">
        <img loading="lazy" decoding="async" src="${esc(image.src)}" alt="${esc(image.alt||work.title)}">
        <span>${icon("gallery")} 확대</span></button>`:""}
      <div class="study-work-copy"><small>${esc(work.date)}</small><h4>${esc(work.title)}</h4><p>${esc(work.description)}</p>
      ${work.url?`<div class="study-sources">${link("소장·해설 자료",work.url)}</div>`:""}</div></article>`;
  }
  function sectionEvents(content){
    const mapped=events().filter(x=>model.view==="world" || (model.view==="korea" ? x.item.region==="한국" : model.country==="WORLD"||inCountry(x)));
    return `${mapped.length?`<h4 class="study-label">${current()?"선택한 세부 시기의 지도 사건":"이 시대의 지도 사건"}</h4>${mapped.map(x=>`<button class="event-row study-event" data-key="${esc(x.key)}"><span class="body"><span class="ev-meta"><em>${esc(x.item.year)}</em> · ${esc(x.item.place)}</span><span class="ev-name">${esc(x.item.title)}</span></span>${icon("chevron")}</button>`).join("")}`:""}
      ${content?.events?.length?`<h4 class="study-label">${current()?"큰 시대의 핵심 흐름":"핵심 흐름"}</h4>${content.events.map(x=>record(x.year,x.title,x.body)).join("")}`:""}
      ${!mapped.length&&!content?.events?.length?`<p class="study-empty">이 선택에 연결된 사건이 아직 없습니다. 같은 시대 세계사를 열거나 다른 시기를 골라보세요.</p>`:""}
      ${content?.terms?.length?`<h4 class="study-label">기억할 단서</h4><dl class="study-terms">${content.terms.map(t=>`<div><dt>${esc(t.term)}</dt><dd>${esc(t.clue)}</dd></div>`).join("")}</dl>`:""}`;
  }
  function sectionWorks(content){
    const filter=model.view==="korea"?["KOR","PRK"]:model.view==="world"||model.country==="WORLD"?null:[model.country];
    const arts=getArt(model.era).filter(x=>!filter||filter.some(code=>(artifactPlaces[x.item.id]||[]).includes(code)));
    const records=content?.works||[];
    return `${arts.length?`<div class="collection study-art">${arts.map(artCard).join("")}</div>`:""}
      ${records.map(workCard).join("")}
      ${!arts.length&&!records.length?`<p class="study-empty">이 선택에 연결된 작품 자료가 없습니다.</p><button class="outline" data-action="current-gallery">같은 시대 유물 갤러리</button>`:""}`;
  }
  function questions(content){
    const p=current();const bank=content?.quizzes||[];
    if(!p || (model.view==="explore"&&model.country!=="WORLD"&&!koreanCountry()))return bank;
    const i=periods.indexOf(p);
    const options=[-1,1,4].map(d=>periods[(i+d+periods.length)%periods.length].clue);
    options.splice(i%4,0,p.clue);
    return [{type:"세부 시기 · 시대 흐름",q:"다음 시기의 특징을 바르게 묶은 것은?",stem:p.name,options,answer:i%4,why:p.world+" "+p.korea},...bank];
  }
  function questionPanel(content){
    const bank=questions(content);
    if(!bank.length)return `<p class="study-empty">이 선택에 연결된 복습 문항이 없습니다. 같은 시대의 세계사 문제를 풀어보세요.</p>`;
    const types=[...new Set(bank.map(q=>q.type))];
    const all=quizType==="all"?bank:bank.filter(q=>q.type===quizType);
    const q=all[index];
    return `<section class="study-quiz"><div class="between"><span class="chip">${esc(q.type)}</span><span class="small-meta">${index+1} / ${all.length}문제</span></div>
      ${types.length>1?`<label class="quiz-filter">문제 유형 <select class="selection" data-study-select="quiz-type"><option value="all">전체 유형</option>${types.map(type=>`<option value="${esc(type)}" ${quizType===type?"selected":""}>${esc(type)}</option>`).join("")}</select></label>`:""}
      <div class="progress-line" aria-hidden="true"><span style="width:${Math.round((index+1)/all.length*100)}%"></span></div>
      <h4>${esc(q.q)}</h4>${q.stem?`<blockquote>${esc(q.stem)}</blockquote>`:""}
      <div class="answers">${q.options.map((o,i)=>`<button data-study-answer="${i}" class="${answer!==null&&i===q.answer?"correct":i===answer?"chosen":""}" ${answer!==null?"disabled":""}><span>${i+1}.</span> ${esc(o)}</button>`).join("")}</div>
      ${answer!==null?`<div class="answer-note" role="status" tabindex="-1"><b>${answer===q.answer?"정답입니다.":"정답은 "+(q.answer+1)+"번입니다."}</b><p>${esc(q.why)}</p></div>`:""}
      <div class="dialog-actions"><button class="outline" data-study-action="previous-question" ${index===0?"disabled":""}>이전 문제</button><button class="outline" data-study-action="retry">다시 풀기</button><button class="solid" data-study-action="next-question" ${index+1>=all.length?"disabled":""}>다음 문제</button></div>
      <p class="small-meta">공개 기출의 출제 범위와 교육과정을 참고해 만든 연습 문제입니다.</p></section>`;
  }
  function sourceLinks(content){
    const all=[...(content?.sources||[]),curriculumSource];
    const unique=all.filter((s,i)=>s?.url&&!/historyexam\.go\.kr|kice\.re\.kr|suneung\.re\.kr/i.test(s.url)&&all.findIndex(x=>x.url===s.url)===i);
    const examGroup=model.view==="korea"||koreanCountry()?"han":"csat";
    return `<details class="study-reference"><summary>학습 출처</summary><div class="study-sources">${unique.map(s=>link(s.label,s.url)).join("")}</div></details>
      <button class="plain study-exam-link" data-view="exams" data-exam-group="${examGroup}">${icon("archive")} 공식 기출문제 자료실</button>`;
  }
  function render(){
    const host=main.querySelector("#study-drawer, #study-chapter");if(!host)return;
    const c=group(),isMap=model.view==="explore";
    const bodies={events:()=>sectionEvents(c),works:()=>sectionWorks(c),quiz:()=>questionPanel(c),
      themes:()=>c?.themes?`<div class="study-themes">${Object.entries(c.themes).map(([k,v])=>record("",k,v)).join("")}</div>`:`<p class="study-empty">이 나라의 사회·경제·문화·예술 해설은 아직 수록되지 않았습니다.</p>`};
    host.innerHTML=`<div class="study-content"><div class="between study-title"><div><div class="small-meta">${esc(isMap?countryName(model.country):labels[model.view])}</div><h2>${esc(current()?.name||currentEra().name)}</h2></div>
      ${isMap?`<button class="close" data-study-action="toggle" aria-label="학습 창 닫기">${icon("x")}</button>`:""}</div>
      ${(!c||model.worldContext)&&isMap?`<div class="study-subject-links"><button class="outline" aria-pressed="${model.worldContext}" data-study-action="world-same">${model.worldContext?"나라 자료로 돌아가기":"같은 시대 세계사 함께 보기"}</button><button class="outline" data-study-action="country-periods">자료 있는 시기</button></div>`:""}
      ${model.worldContext?'<p class="small-meta">같은 시대 세계사 자료</p>':""}
      <div class="study-tabs" role="group" aria-label="학습 내용">${Object.entries(tabs).map(([k,v])=>`<button data-study-tab="${k}" aria-pressed="${model.section===k}">${v}</button>`).join("")}</div>
      ${model.section==="events"?`${periodContext()}${c?`<p class="study-overview"><b>${current()?"큰 시대 개요 · ":""}${esc(c.headline)}</b>${esc(c.overview)}</p>`:""}`:""}
      ${current()&&["themes","works"].includes(model.section)?`<p class="small-meta">아래는 ${esc(currentEra().name)} 전체의 자료입니다.</p>`:""}
      <div class="study-section">${bodies[model.section]()}</div>${sourceLinks(c)}
      ${isMap?`<p class="small-meta boundary-note">현재 국경은 위치를 찾기 위한 기준입니다. 당시 왕국과 제국의 범위는 해설과 사료에서 확인하세요.</p>`:""}</div>`;
  }
  function studyPlace(event,era=model.era){
    const candidates=[event.country,...(related[event.title]||[]),map?.countryAt(event.lon,event.lat)];
    const country=candidates.find(code=>names.has(code))||"WORLD";
    if(model.view==="explore" && model.era===era && events().some(entry=>entry.item===event)){
      selectCountry(country,false,true);
    }else{
      const year=dates[event.title];
      const period=event.period||periods.find(p=>p.era===era && p.from<=year && year<=p.to)?.id||"all";
      go({view:"explore",era,country,period,section:"events",open:true,worldContext:false});
    }
    focusStudy();
  }
  function mountMap(){
    const host=main.querySelector("#country-map");
    const fallback=host.querySelector(".offline-map-host");
    const notice=main.querySelector(".basemap-notice");
    const borders=main.querySelector("[data-map-borders]");
    const entries=events();
    const options={country:model.country,era:model.era,events:entries.map(x=>x.item),
      onSelect:country=>selectCountry(country,false),
      onEvent:event=>{
        const entry=entries.find(x=>x.item===event||x.item.title===event?.title);
        if(entry)openEntry(entry);
      }
    };
    function onStatus(status){
      if(!host.isConnected)return;
      const ready=status==="ready";
      const name=basemapNames[basemap];
      fallback.hidden=ready;
      borders.hidden=ready&&basemap==="satellite";
      host.setAttribute("aria-label",(ready?name:"역사 지도")+" · 나라와 사건 위치");
      let message="";
      if(status==="loading")message=`${name}을 불러오는 중입니다.`;
      if(status==="unavailable")message=`${name}을 불러오지 못해 역사 지도를 표시합니다.`;
      notice.textContent=message;
      notice.hidden=ready;
    }
    offlineController=map?.mount(fallback,options);
    const view=previousView?.country===model.country?previousView.view:undefined;
    onStatus(onlineMap?"loading":"unavailable");
    controller=onlineMap?.mount(host,{...options,provider:basemap,view,onStudy:studyPlace,onStatus});
  }
  function mount(){
    index=0;answer=null;quizType="all";
    if(model.view==="explore")mountMap();
    render();
  }
  function showDrawer(){
    const drawer=main.querySelector("#study-drawer"),button=main.querySelector(".map-show-study");
    drawer.hidden=!model.open;button.setAttribute("aria-expanded",model.open);
    button.innerHTML=icon("book")+" "+(model.open?"학습 창 닫기":"시대 자료 열기");
    if(model.open){render();drawer.scrollTop=0}
  }
  function focusStudy(){
    const drawer=main.querySelector("#study-drawer");
    drawer.querySelector('[data-study-tab="'+model.section+'"]')?.focus({preventScroll:true});
    drawer.scrollIntoView({block:"nearest"});
  }
  function selectCountry(code,center=true,open=code!=="WORLD"){
    if(!names.has(code)&&code!=="WORLD")return;
    Object.assign(model,{country:code,open,section:"events",worldContext:false});index=0;answer=null;quizType="all";
    go({reuse:true});
    main.querySelector(".country-select").value=code;
    main.querySelectorAll("[data-country-go]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.countryGo===code)));
    const mapCountry=code==="WORLD"?"":code;
    controller?.select(mapCountry,center);
    offlineController?.select(mapCountry,center);
    showDrawer();
  }
  function availablePeriods(){
    const host=main.querySelector(".study-subject-links");
    const old=host.parentElement.querySelector(".available-periods");
    if(old){old.remove();return}
    const list=eras.filter(e=>countries[model.country]?.[e.id]||getEvents(e.id).some(inCountry)||model.country==="KOR"||model.country==="PRK"&&e.id<10);
    const box=document.createElement("div");box.className="available-periods";
    box.innerHTML=list.length?list.map(e=>`<button class="outline" data-study-era="${e.id}">${esc(e.name)}</button>`).join(""):"<p class='study-empty'>이 나라와 연결된 시대 자료가 아직 없습니다.</p>";
    host.after(box);
  }
  function screen(button){
    const target=main.querySelector(".explorer");
    if(document.fullscreenElement){document.exitFullscreen();return}
    const fallback=()=>{const expanded=target.classList.toggle("study-expanded");button.setAttribute("aria-pressed",expanded);button.querySelector("span").textContent=expanded?"전체 화면 닫기":"전체 화면"};
    const root=document.documentElement;
    if(root.requestFullscreen)root.requestFullscreen().catch(fallback);else fallback();
  }
  document.addEventListener("fullscreenchange",()=>{
    const button=main.querySelector(".map-full");if(!button)return;
    const full=Boolean(document.fullscreenElement);button.setAttribute("aria-pressed",full);button.querySelector("span").textContent=full?"전체 화면 닫기":"전체 화면";
  });
  main.addEventListener("error",event=>{
    const button=event.target.closest?.(".study-work-thumb");
    if(button)button.hidden=true;
  },true);
  main.addEventListener("click",event=>{
    const b=event.target.closest("button");if(!b)return;
    const d=b.dataset;
    if(d.studyWorkImage!==undefined){
      const work=group()?.works?.[Number(d.studyWorkImage)];
      const image=work&&artwork[work.title];
      if(image)openImage(work,image);
      return;
    }
    if(d.periodGo){
      const p=periods.find(p=>p.id===d.periodGo);
      go({view:model.view==="home"?"explore":model.view,era:p.era,period:p.id,open:true,section:"events"});return;
    }
    if(d.studyEra!==undefined){go({era:Number(d.studyEra),period:"all",open:true,section:"events"});return}
    if(d.countryGo){selectCountry(d.countryGo);return}
    if(d.studyTab){model.section=d.studyTab;render();main.querySelector('[data-study-tab="'+d.studyTab+'"]')?.focus();return}
    if(d.studyAnswer!==undefined&&answer===null){
      const q=questions(group()).filter(q=>quizType==="all"||q.type===quizType)[index];if(!q)return;answer=Number(d.studyAnswer);
      const subject=model.view==="world"||model.country==="WORLD"&&model.view==="explore"||model.worldContext?"world":model.view==="korea"||koreanCountry()?"korea":model.country;
      const key=[subject,model.era,q.stem||"",q.q].join(":");
      saved.studyAnswers||={};saved.studyAnswers[key]=saved.studyAnswers[key]===true||answer===q.answer;
      persist();render();main.querySelector(".answer-note")?.focus();return;
    }
    switch(d.studyAction){
      case "toggle":
        model.open=!model.open;showDrawer();
        if(model.open)focusStudy();
        else main.querySelector(".map-show-study").focus();
        break;
      case "world-same":model.worldContext=!model.worldContext;index=0;answer=null;quizType="all";render();break;
      case "country-periods":availablePeriods();break;
      case "subject-map":go({view:"explore",country:model.view==="korea"?"KOR":"WORLD",open:true,section:"events"});break;
      case "previous-question":case "next-question":case "retry":
        index+=d.studyAction==="previous-question"?-1:d.studyAction==="next-question"?1:0;
        answer=null;render();main.querySelector("[data-study-answer]")?.focus();break;
      case "full":screen(b);break;
    }
  });
  main.addEventListener("change",event=>{
    const field=event.target.dataset.studySelect,value=event.target.value;
    if(field==="country"){selectCountry(value);return}
    if(field==="basemap"&&Object.hasOwn(basemapNames,value)){
      basemap=value;
      main.querySelector("#country-map").dataset.basemap=value;
      controller?.setProvider(value);
      return;
    }
    if(field==="quiz-type"){quizType=value;index=0;answer=null;render();main.querySelector('[data-study-select="quiz-type"]')?.focus();return}
    if(field==="era")go({era:Number(value),period:"all",section:"events",worldContext:false});
    if(field==="period")go({period:value,section:"events",open:model.view==="explore"||model.open});
  });
  function unmount(){
    if(controller){
      previousView={country:model.country,view:controller.getView()};
      controller.destroy();
      controller=null;
    }
    offlineController?.destroy();
    offlineController=null;
  }
  return {home,explore,curriculum,mount,unmount,studyPlace,setModel:next=>Object.assign(model,next),hasCountry:code=>names.has(code)};
};
})();
