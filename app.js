(function historyAtlas(){
"use strict";
const main=document.querySelector("main"),dialog=document.querySelector("#reader"),reader=document.querySelector("#reader-body");
const eras=(window.HISTORY_ERAS||[]).sort((a,b)=>a.id-b.id);
const objects=window.HISTORY_OBJECTS||[];
const periodLabels=["~ 기원전 3500년","기원전 3500~500년","기원전 500년~서기 500년","500~1000년","1000~1300년","1300~1500년","1500~1650년","1650~1800년","1800~1914년","1914~1945년","1945~1991년","1991년~현재"];
const legacyEvents=eras.flatMap(e=>e.events.map((item,i)=>({kind:"event",key:`event:${e.id}:${i}`,era:e.id,item})));
const newEvents=(window.STAGE_PINS||[]).map(item=>({kind:"event",key:"pin:"+item.id,era:item.era,item}));
const eventItems=[...legacyEvents,...newEvents].sort((a,b)=>(a.item.sortYear??window.EVENT_YEARS[a.item.title]??0)-(b.item.sortYear??window.EVENT_YEARS[b.item.title]??0));
const eraItems=eras.map(item=>({kind:"era",key:`era:${item.id}`,era:item.id,item}));
const artItems=objects.map(item=>({kind:"art",key:`art:${item.id}`,era:Number(item.era),item}));
const items=[...eraItems,...eventItems,...artItems],byKey=new Map(items.map(x=>[x.key,x]));
const iconPaths={
  home:'<path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',book:'<path d="M3 4c4-.4 6 0 9 2.5C15 4 17 3.6 21 4v15c-3.7-.4-6.4.3-9 2-2.6-1.7-5.3-2.4-9-2zM12 6.5V21"/>',
  layers:'<path d="m12 3 9.5 5L12 13 2.5 8zM3 12l9 4.7 9-4.7M3 16l9 4.7 9-4.7"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7.5h14M5 16.5h14"/>',
  map:'<path d="m2.5 5.5 6-2 7 2 6-2v15l-6 2-7-2-6 2zM8.5 3.5v15m7-13v15"/>',
  pin:'<path d="M19 10c0 5.1-7 11-7 11S5 15.1 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2.3"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
  x:'<path d="m5 5 14 14M19 5 5 19"/>',check:'<path d="m4 12 5 5L20 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
  gallery:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m4 18 6-6 4 4 3-4 4 4"/>',
  temple:'<path d="m2 8 10-5 10 5H2zm1 13h18M4 18h16M6 10v7m4-7v7m4-7v7m4-7v7"/>',
  quiz:'<path d="m3 17 1 4 4-1L20 8l-5-5zM12.5 5.5l5 5"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5z"/>',
  external:'<path d="M13 4h7v7m0-7-9 9M10 5H5v14h14v-5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
  archive:'<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8M10 12h4"/>'
};
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[n]||""}</svg>`;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dataAttr=v=>esc(v);
const safeURL=v=>{try{const u=new URL(v,location.href);return /^(https?:)$/.test(u.protocol)?u.href:""}catch{return ""}};
function getSaved(){try{const v=JSON.parse(localStorage.getItem("sidaejido:v1")||"{}");return {era:Number.isInteger(v.era)&&eras.some(x=>x.id===v.era)?v.era:2,marks:Array.isArray(v.marks)?v.marks.filter(k=>byKey.has(k)):[],done:Array.isArray(v.done)?v.done.filter(k=>eras.some(e=>e.id===k)):[],quiz:v.quiz&&typeof v.quiz==="object"?v.quiz:{},studyAnswers:v.studyAnswers&&typeof v.studyAnswers==="object"?v.studyAnswers:{}}}catch{return {era:2,marks:[],done:[],quiz:{},studyAnswers:{}}}}
const saved=getSaved();
const state={view:"home",era:saved.era,category:"전체",theme:"사회",timelineEra:"all",timelinePeriod:"all",scope:"전체",galleryEra:"all",country:"WORLD",period:"all",section:"events",open:false,worldContext:false};
let lastDialog=null,toastTimer,quizChoice=null,mapController=null;
const eraBy=id=>eras.find(e=>e.id===Number(id));
const selected=()=>eraBy(state.era);
const eventSet=id=>eventItems.filter(x=>x.era===id);
const artSet=id=>artItems.filter(x=>x.era===id);
const isMarked=key=>saved.marks.includes(key);
function persist(){try{localStorage.setItem("sidaejido:v1",JSON.stringify(saved))}catch{notify("이 브라우저에서는 학습 기록이 현재 창에만 보관됩니다.")}}
function notify(msg){const el=document.querySelector("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200)}
function markBtn(key,compact=false){const yes=isMarked(key),label=yes?"저장 해제":(key.startsWith("era:")?"시대 저장":"서재에 저장");return `<button class="outline ${compact?"top-archive":""} ${yes?"is-saved":""}" data-mark="${dataAttr(key)}" aria-label="${label}" aria-pressed="${yes}">${icon(yes?"check":"bookmark")}<span>${label}</span></button>`}
function link(label,url){const u=safeURL(url);return u?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon("external")}</a>`:""}
function dot(k){return `<i aria-hidden="true" class="event-dot" style="--dot:${k?"#ac5e37":"#4f7967"}"></i>`}
function cleanRange(e){return periodLabels[e.id]||e.range}
function nameOf(x){return x.item.title||x.item.name}
function typeName(x){return {event:"지도 사건",era:"시대",art:"유물·작품"}[x.kind]}
function row(x){return `<button class="result-row" data-key="${dataAttr(x.key)}"><span><b>${esc(nameOf(x))}</b><small>${esc(typeName(x))} · ${esc(eraBy(x.era).name)}${x.kind==="event"?" · "+esc(x.item.year):""}</small></span>${icon("chevron")}</button>`}
function photoSrc(obj){return obj.image||obj.remoteImage||obj.fallback||""}
function artVisual(obj,detail=false){const src=photoSrc(obj);if(!src)return `<div class="art-image no-image" aria-label="작품 해설">${icon("gallery")}</div>`;const img=`<img ${detail?'class="art-detail"':'loading="lazy"'} src="${esc(src)}" alt="${esc(obj.title)}" data-art-image="${esc(obj.id)}" ${obj.fallback?`data-fallback="${esc(obj.fallback)}"`:""}>`;return detail?img:`<div class="art-image">${img}</div>`}
function artCard(x){const o=x.item;return `<button class="object-card" data-key="${dataAttr(x.key)}">${artVisual(o)}<div class="object-copy"><span class="small-meta">${esc(o.date)} · ${esc(o.place)}</span><h3>${esc(o.title)}</h3><p>${esc(o.material)}</p></div></button>`}
function options(id){return `<option value="all">모든 시대</option>`+eras.map(e=>`<option value="${e.id}" ${String(id)===String(e.id)?"selected":""}>${esc(e.name)}</option>`).join("")}
function renderEraBand(){return `<section class="era-band" aria-label="시대 선택"><div class="wrap era-pad"><div class="row"><h2 class="era-title">${icon("layers")} 시대 선택 <small>선사에서 오늘까지</small></h2><div class="era-controls"><button class="plain" data-action="era-menu">전체 시대 ${icon("down")}</button><button class="round" data-action="track-prev" aria-label="이전 시대로 스크롤">${icon("left")}</button><button class="round" data-action="track-next" aria-label="다음 시대로 스크롤">${icon("chevron")}</button></div></div><div class="era-track">${eras.map(e=>`<button class="era-step" data-era="${e.id}" aria-pressed="${e.id===state.era}"><strong>${esc(e.name)}</strong><small>${esc(cleanRange(e))}</small></button>`).join("")}</div></div></section>`}
function atlasPage(){const e=selected();return `<section class="hero" aria-label="역사 아틀라스"><div class="wrap hero-inner"><div class="hero-kicker">세계사 × 한국사</div><h1>지도로 읽는<br><span>세계의 역사</span></h1><p>한반도에서 지중해까지, 같은 시대를 살아간<br class="desktop-break"> 사람들의 삶과 문화를 지도 위에서 만나보세요.</p></div><button class="photo-note" data-action="credits">${icon("pin")}<span id="hero-caption">이탈리아 · 로마</span></button></section>${renderEraBand()}<div class="wrap atlas-content" id="atlas-reading"><section aria-labelledby="era-heading"><div class="section-head"><div class="title-pair"><h2 id="era-heading">${esc(e.name)}</h2><span class="date-tag">${esc(cleanRange(e))}</span></div>${markBtn("era:"+e.id,true)}</div><div class="atlas-grid"><div class="panel map-panel"><div class="panel-head"><h3>${icon("globe")} 세계 사건 지도</h3><label><select class="selection" id="cat" aria-label="지도와 사건 주제">${["전체","정치","사회","경제","문화","예술"].filter(c=>c==="전체"||e.events.some(v=>v.cat===c)).map(c=>`<option value="${c}" ${state.category===c?"selected":""}>${c==="전체"?"모든 주제":c}</option>`).join("")}</select></label></div><div class="map-mount" id="map"></div></div><aside class="panel event-panel" aria-labelledby="events-title"><div class="panel-head"><h3 id="events-title">${icon("list")} 이 시대의 주요 사건</h3><span class="count" id="event-count"></span></div><div class="event-list" id="evlist"></div><button class="list-tail" data-action="current-timeline">${icon("clock")} 이 시대 연표 보기</button></aside></div></section>
<section class="flow-section"><div class="between"><h2 class="module-title">같은 시대, 한국과 세계</h2></div><div class="era-brief"><h3>${esc(e.headline)}</h3><p>${esc(e.intro)}</p></div><div class="compare-grid"><article class="panel learn-card"><h3>${icon("map")} 한반도에서는</h3><p>${esc(e.korea)}</p></article><article class="panel learn-card"><h3>${icon("globe")} 세계에서는</h3><p>${esc(e.world)}</p></article></div><div class="connector"><b>함께 생각하기</b>${esc(e.connection)}</div></section>
<section class="flow-section learn-grid"><article class="panel theme-panel"><h3>${icon("book")} 주제로 읽는 시대</h3><div class="seg" aria-label="학습 주제">${Object.keys(e.themes).map(t=>`<button data-theme="${esc(t)}" aria-pressed="${t===state.theme}">${esc(t)}</button>`).join("")}</div><p id="theme-text">${esc(e.themes[state.theme])}</p></article><article class="panel learn-card quiz-preview"><h3>${icon("quiz")} 한 문제로 복습하기</h3><p>${esc(e.quiz.q)}</p><button class="solid" data-quiz="${e.id}">${saved.quiz[e.id]===true?"다시 풀기":"문제 풀기"}</button></article></section>
<section class="flow-section"><div class="between"><h2 class="module-title">이 시대의 유물과 작품</h2><button class="plain" data-action="current-gallery">갤러리 보기 ${icon("gallery")}</button></div><div class="collection">${artSet(e.id).map(artCard).join("")}</div></section>
<div class="dialog-actions"><button class="outline" data-done="${e.id}" aria-pressed="${saved.done.includes(e.id)}">${icon("check")} ${saved.done.includes(e.id)?"학습 완료 취소":"이 시대 학습 완료"}</button>${e.id<eras.length-1?`<button class="outline" data-next-era="${e.id+1}">다음 시대 학습</button>`:""}</div></div>`}
function renderMap(){const result=eventSet(state.era).filter(x=>state.category==="전체"||x.item.cat===state.category);
 document.querySelector("#event-count").textContent=`${result.length}건`;
 document.querySelector("#evlist").innerHTML=result.map(x=>{const v=x.item;return `<button class="event-row" data-key="${x.key}">${dot(v.region==="한국")}<span class="body"><span class="ev-meta"><em>${esc(v.year)}</em> · ${esc(v.place)}</span><span class="ev-name">${esc(v.title)}</span></span>${icon("chevron")}</button>`}).join("");
 if(window.HistoryMap){mapController=window.HistoryMap.render(document.querySelector("#map"),result.map(x=>x.item),v=>{const entry=result.find(x=>x.item===v);if(entry)showEntry(entry)})}
}
function timelinePage(){
  const filtered=eras.filter(e=>state.timelineEra==="all"||e.id===Number(state.timelineEra));
  const levels=window.HISTORY_PERIODS.filter(p=>p.era===Number(state.timelineEra));
  const period=levels.find(p=>p.id===state.timelinePeriod);
  const levelOptions=levels.map(p=>`<option value="${p.id}" ${p===period?"selected":""}>${esc(p.name)}</option>`).join("");
  const groups=filtered.map(e=>{
    const entries=eventSet(e.id).filter(x=>{
      if(state.scope!=="전체"&&(x.item.region==="한국")!==(state.scope==="한국사"))return false;
      if(!period)return true;
      if(x.item.period)return period.id===x.item.period;
      const year=window.EVENT_YEARS[x.item.title];
      return year>=period.from&&year<=period.to;
    });
    return `<section class="timeline-group"><div><span class="date-tag">${esc(cleanRange(e))}</span><h2>${esc(period?.name||e.name)}</h2>
      <button class="plain" ${period?"data-search-period='"+period.id+"'":"data-next-era='"+e.id+"'"}>${icon("map")} 시대 지도</button></div>
      <div>${entries.map(x=>`<button class="timeline-event" data-key="${x.key}"><span class="when">${esc(x.item.year)}</span><b>${dot(x.item.region==="한국")}${esc(x.item.title)}</b><span class="where">${esc(x.item.region)}</span></button>`).join("")||'<p class="study-empty">선택 범위의 연표 자료가 없습니다.</p>'}</div></section>`;
  }).join("");
  return `<div class="wrap subpage"><h1>역사 연표</h1><p class="intro">같은 시기의 사건을 나란히 읽고, 사건을 선택해 장소와 배경을 살펴보세요.</p>
    <div class="filters"><select class="selection" id="timeline-era" aria-label="연표 시대">${options(state.timelineEra)}</select>
    ${levels.length?`<select class="selection" id="timeline-period" aria-label="연표 세부 시기"><option value="all">큰 시대 전체</option>${levelOptions}</select>`:""}
    ${["전체","한국사","세계사"].map(label=>`<button data-scope="${label}" aria-pressed="${state.scope===label}">${label}</button>`).join("")}</div>${groups}</div>`;
}
function galleryPage(){const group=artItems.filter(x=>state.galleryEra==="all"||x.era===Number(state.galleryEra));return `<div class="wrap subpage"><h1>유물 갤러리</h1><p class="intro">유물의 재료와 무늬, 작품의 구도를 관찰하며 그 시대 사람들의 생활을 읽어보세요.</p><div class="filters"><select class="selection" id="gallery-era" aria-label="갤러리 시대">${options(state.galleryEra)}</select><span class="small-meta">${group.length}점</span></div><div class="collection">${group.map(artCard).join("")}</div></div>`}
function libraryPage(){const marks=saved.marks.map(k=>byKey.get(k)).filter(Boolean),passed=eras.filter(e=>saved.quiz[e.id]===true).length,practice=Object.values(saved.studyAnswers||{});return `<div class="wrap subpage"><h1>나의 서재</h1><p class="intro">저장한 자료와 학습 기록을 이 브라우저에서 이어 보세요.</p><div class="library-summary"><div class="stat"><b>${marks.length}</b><small>저장한 자료</small></div><div class="stat"><b>${saved.done.length} / ${eras.length}</b><small>학습한 시대</small></div><div class="stat"><b>${practice.filter(Boolean).length} / ${practice.length}</b><small>풀어본 시험 유형 문제 중 정답</small></div><div class="stat"><b>${passed} / ${eras.length}</b><small>맞힌 비교 읽기 문제</small></div></div><div class="progress-line" aria-label="시대 학습 진도"><span style="width:${saved.done.length/eras.length*100}%"></span></div><section class="flow-section"><h2 class="module-title">저장한 자료</h2>${marks.length?marks.map(row).join(""):`<div class="empty">${icon("bookmark")}<p>다시 보고 싶은 시대나 사건, 유물을 서재에 저장해 보세요.</p><button class="outline" data-view="explore">지도 탐험하기</button></div>`}</section><section class="flow-section"><h2 class="module-title">시대별 학습 기록</h2>${eras.map(e=>`<button class="result-row" data-next-era="${e.id}"><span><b>${esc(e.name)}</b><small>${esc(cleanRange(e))}</small></span><span class="small-meta">${saved.done.includes(e.id)?"학습 완료":"학습하기"}${saved.quiz[e.id]===true?" · 복습 정답":""}</span></button>`).join("")}</section></div>`}
const study=window.HistoryStudy({eras,main,esc,icon,link,range:cleanRange,getEvents:eventSet,getArt:artSet,openEntry:showEntry,openImage:showStudyImage,artCard,saved,persist,route:routeStudy});
const exams=window.HistoryExams({main,esc,link,icon});
const viewLabels={home:"세계사와 한국사",atlas:"시대 비교",explore:"지도 탐험",world:"중·고등 세계사",korea:"한능검·수능 한국사",timeline:"역사 연표",gallery:"유물 갤러리",library:"나의 서재",exams:"기출문제"};
let routeSeen="";
function showView(){if(mapController?.destroy)mapController.destroy();mapController=null;
 study.unmount();
 study.setModel(state);
 document.body.classList.toggle("exploring",state.view==="explore");
 main.innerHTML=({home:study.home,atlas:atlasPage,explore:study.explore,world:study.curriculum,korea:study.curriculum,timeline:timelinePage,gallery:galleryPage,library:libraryPage,exams:exams.page}[state.view])();
 document.querySelectorAll(".site-head [data-view],.mobile-nav [data-view]").forEach(b=>b.setAttribute("aria-current",b.dataset.view===state.view?"page":"false"));
 document.title=viewLabels[state.view]+" | 시대지도";
 if(["explore","world","korea"].includes(state.view))study.mount();
 if(state.view==="exams")exams.mount();
 if(state.view==="home")setHero();
 if(state.view==="atlas"){renderMap();const track=document.querySelector(".era-track");const active=track.querySelector("[aria-pressed=true]");const left=active.offsetLeft-track.firstElementChild.offsetLeft;track.scrollLeft=left+active.clientWidth>track.clientWidth?Math.max(0,left-(track.clientWidth-active.clientWidth)/2):0;const update=()=>{document.querySelector('[data-action="track-prev"]').disabled=track.scrollLeft<3;document.querySelector('[data-action="track-next"]').disabled=track.scrollWidth-track.clientWidth-track.scrollLeft<4};track.addEventListener("scroll",update,{passive:true});update();setHero()}
}
function routeStudy(next){
  const {view,era,country,period,reuse}=next;
  let hash="#"+view;
  if(["atlas","world","korea","explore"].includes(view))hash+="/"+era;
  if(view==="explore")hash+="/"+country;
  if(period!=="all"&&["world","korea","explore"].includes(view))hash+="/"+period;
  const priorView=state.view;
  if(state.era!==era){state.category="전체";state.theme="사회"}
  if(priorView!==view)state.worldContext=false;
  Object.assign(state,next,{reuse:false});saved.era=era;persist();
  if(location.hash!==hash)history.pushState(null,"",hash);
  routeSeen=location.hash;
  if(reuse)return;
  if(dialog.open)dialog.close();
  const previousScroll=window.scrollY;
  showView();
  if(next.scroll!==false){
    const preserve=priorView===view&&["world","korea"].includes(view);
    window.scrollTo({top:preserve?Math.min(previousScroll,main.querySelector(".chapter-select").offsetTop):0,behavior:"instant"});
  }
}
function changeRoute(view,era=state.era,scroll=true){
  routeStudy({view,era,scroll,country:"WORLD",period:"all",section:"events",open:false,worldContext:false});
}
function restoreRoute(){
  const [view,e,c,p]=location.hash.slice(1).split("/");
  if(view==="content")return;
  state.view=Object.hasOwn(viewLabels,view)?view:"home";
  if(e!==undefined&&eraBy(e))state.era=Number(e);
  state.country=state.view==="explore"&&study.hasCountry(c)?c:"WORLD";
  const periodId=state.view==="explore"?p:c;
  state.period=window.HISTORY_PERIODS.some(x=>x.era===state.era&&x.id===periodId)?periodId:"all";
  state.open=state.country!=="WORLD"||state.period!=="all";
  Object.assign(state,{category:"전체",theme:"사회",section:"events",worldContext:false});
  routeSeen=location.hash;saved.era=state.era;persist();
  if(dialog.open)dialog.close();
  showView();
}
function goEra(id,scrollPlace){const already=state.view==="atlas";changeRoute("atlas",Number(id),!already);if(scrollPlace==="reading")document.querySelector("#atlas-reading").scrollIntoView({block:"start"});else if(already&&scrollPlace==="era")document.querySelector(".era-band").scrollIntoView({block:"start"})}
function modal(kicker,title,html,opts={}){reader.innerHTML=`<div class="dialog-inner"><div class="dialog-top"><div class="dialog-kicker">${esc(kicker)}</div><button class="close" aria-label="닫기" data-action="close">${icon("x")}</button></div><h2 id="reader-title">${esc(title)}</h2>${html}</div>`;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;if(opts.focus)reader.querySelector(opts.focus)?.focus()}
function openMobileMenu(){
  lastDialog=null;
  const destinations=[
    ["explore","map","지도 탐험"],["timeline","clock","연표"],["world","globe","세계사"],["korea","book","한국사"],
    ["atlas","layers","시대 비교"],["gallery","gallery","유물 갤러리"],["exams","quiz","기출문제"],["library","bookmark","나의 서재"]
  ];
  const links=destinations.map(([view,symbol,label])=>
    `<button type="button" data-view="${view}" aria-current="${view===state.view?"page":"false"}">${icon(symbol)} ${label}</button>`
  ).join("");
  modal("시대지도","전체 메뉴",`<nav class="mobile-menu-grid" aria-label="전체 메뉴">${links}</nav>`);
}
function showStudyImage(work,image){
  lastDialog=null;
  const credit=esc(image.credit);
  const license=typeof image.license==="string"&&image.licenseUrl?link(image.license,image.licenseUrl):esc(image.license);
  modal("유물·작품",work.title,`<figure class="study-photo-view"><img class="art-detail" src="${esc(image.src)}" alt="${esc(image.alt||work.title)}" data-study-thumb="true">
    ${image.caption?`<figcaption>${esc(image.caption)}</figcaption>`:""}</figure>
    <p class="small-meta">${credit}${credit&&license?" · ":""}${license}</p>
    <p class="reader-text">${esc(work.description)}</p>
    <div class="reader-source">${link("소장·해설 자료",work.url)} ${image.source!==work.url?link("이미지 출처",image.source):""}</div>`);
}
function satelliteLink(place) {
  const {lat, lon}=place;
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return "";
  const map=new URL("https://www.google.com/maps/@");
  map.search=new URLSearchParams({api:"1",map_action:"map",center:`${lat},${lon}`,zoom:"17",basemap:"satellite"});
  return `<div class="reader-satellite">
    <a class="solid" href="${esc(map.href)}" target="_blank" rel="noopener noreferrer">${icon("map")} Google 지도 위성·항공사진 ${icon("external")}</a>
    <p class="small-meta">선택한 위치의 현재 위성·항공영상을 새 탭에서 봅니다.</p>
  </div>`;
}
function showEntry(x){if(x.kind==="era"){goEra(x.era,"reading");return}lastDialog=x;
 if(x.kind==="event"){
   const v=x.item;
   modal(v.cat+" · "+eraBy(x.era).name,v.title,`<div class="reader-meta">${icon("clock")} ${esc(v.year)} &nbsp; ${icon("pin")} ${esc(v.place)}</div>
     <p class="reader-text">${esc(v.body)}</p>
     <div class="dialog-actions"><button type="button" class="solid" data-event-study="${dataAttr(x.key)}">세부내용 보기 ${icon("chevron")}</button>${markBtn(x.key)}</div>
     ${satelliteLink(v)}<div class="reader-source">${link(v.source,v.url)}</div>`);
   return
 }
 const o=x.item;modal("유물 갤러리 · "+eraBy(x.era).name,o.title,`<div class="reader-meta">${esc(o.date)} · ${esc(o.place)} · ${esc(o.material)}</div>${artVisual(o,true)}<div class="small-meta" data-credit-for="${esc(o.id)}">${esc(o.credit||"")}</div><h3>이 작품이 전하는 역사</h3><p>${esc(o.story)}</p><h3>눈여겨볼 부분</h3><p>${esc(o.look)}</p><div class="reader-source">${link(o.source,o.url)}</div><div class="dialog-actions">${markBtn(x.key)}<button class="outline" data-next-era="${x.era}">같은 시대 지도</button></div>`)}
function openSearch(){lastDialog=null;modal("시대지도","역사 자료 검색",`<input class="search-input" type="search" id="query" placeholder="시대, 장소, 사건, 유물 검색" aria-label="검색어"><div id="search-results"></div>`,{focus:"#query"});searchFor("")}
function searchFor(raw){
  const normalize=text=>String(text??"").toLowerCase().replace(/\s+/g,"");
  const q=normalize(raw);
  const matches=(...fields)=>fields.some(field=>normalize(field).includes(q));
  const hits=q?items.filter(x=>matches(nameOf(x),x.item.place,x.item.year,x.item.date,x.item.region,x.item.material,x.item.cat,x.item.body,x.item.story,eraBy(x.era).name)):[...eraItems];
  const stages=q?window.HISTORY_PERIODS.filter(p=>matches(p.name,p.clue)):[];
  const lessons=q?["korea","world"].flatMap(view=>Object.entries(view==="korea"?window.KOREA_SCHOOL:window.WORLD_SCHOOL).flatMap(([era,c])=>{
    const entries=[...(c.events||[]).map(e=>e.title),...(c.terms||[]).map(t=>t.term)];
    return entries.filter(e=>matches(e)).map(title=>({view,era,title}));
  })):[];
  const result=stages.map(p=>`<button class="result-row" data-search-period="${p.id}"><span><b>${esc(p.name)}</b><small>세부 시기 · ${esc(p.clue)}</small></span>${icon("chevron")}</button>`).join("")+
    lessons.map(l=>`<button class="result-row" data-lesson="${l.view}" data-lesson-era="${l.era}"><span><b>${esc(l.title)}</b><small>${esc(viewLabels[l.view])} · ${esc(eraBy(l.era).name)}</small></span>${icon("chevron")}</button>`).join("")+hits.map(row).join("");
  document.querySelector("#search-results").innerHTML=`<div class="small-meta">${q?"검색 결과 "+(hits.length+stages.length+lessons.length)+"건":"시대별로 둘러보기"}</div>${result||'<p class="empty">일치하는 자료가 없습니다. 다른 지명이나 사건명으로 검색해 보세요.</p>'}`;
}
function eraMenu(){lastDialog=null;modal("지도 탐험","전체 시대",`<div class="era-menu">${eras.map(e=>`<button data-era="${e.id}" aria-pressed="${e.id===state.era}"><b>${esc(e.name)}</b><small>${esc(cleanRange(e))}</small></button>`).join("")}</div>`)}
function quiz(id,choice=null){const e=eraBy(id),q=e.quiz;lastDialog=null;quizChoice=choice;modal(e.name,"한 문제로 복습하기",`<p>${esc(q.q)}</p><div class="answers">${q.options.map((o,i)=>`<button ${choice!==null?"disabled":""} data-answer="${i}" data-question="${id}" class="${choice!==null&&i===q.answer?"correct":choice===i?"chosen":""}">${esc(o)}</button>`).join("")}</div>${choice===null?"":`<div class="answer-note"><b>${q.answer===choice?"정답입니다.":"정답은 ‘"+esc(q.options[q.answer])+"’입니다."}</b><p>${esc(q.why)}</p></div><div class="dialog-actions"><button class="outline" data-quiz="${id}">다시 풀기</button><button class="solid" data-action="close">학습으로 돌아가기</button></div>`}`)}
let photos=[];
function setHero(){
  const hero=document.querySelector(".hero");
  if(!hero)return;
  const cover=photos.find(p=>p.id===state.era);
  const file=cover?.filename||"forum.jpg";
  hero.style.backgroundImage=`url("assets/photos/${encodeURIComponent(file)}")`;
  hero.style.backgroundPosition=state.era===10?"center 43%":"center 51%";
  document.querySelector("#hero-caption").textContent=cover?.subject||"로마 포룸";
  if(cover)document.querySelector(".photo-note").title=cover.alt+" · 이미지 출처 보기";
 }
function photoCredit(p){
  const license=p.licenseURL?link(p.license,p.licenseURL):esc(p.license);
  return `<article class="credit-item"><h4>${esc(p.subject)}</h4><p>${esc(p.alt)}</p><p class="small-meta">${esc(p.creator)} · ${license}</p><div class="reader-source">${link("원본 이미지",p.source)}</div></article>`;
 }
function credits(){
  lastDialog=null;
  const current=photos.find(p=>p.id===state.era);
  modal("시대지도","자료와 출처",`<h3>시대를 읽는 기준</h3><p>연표의 12개 구간은 지역별 역사를 같은 시간축에서 비교하기 위한 학습 구분입니다. 지역마다 도시, 국가, 산업화가 시작된 시기는 다릅니다. 사건과 작품을 열면 해당 자료를 설명하는 박물관·기록관 등의 원문을 확인할 수 있습니다.</p><h3>세계지도</h3><p>현대 해안선 위에 사건의 대표 지점을 표시했습니다. 같은 시대로 묶인 사건도 실제 연도에는 차이가 있으므로 지점에 표시된 연대를 함께 읽어 보세요.</p><div class="reader-source">${link("Natural Earth 지형 자료","https://www.naturalearthdata.com/")}</div><h3>이 시대의 표지</h3>${current?photoCredit(current):""}<details class="photo-credits"><summary>시대별 표지 이미지 전체 ${photos.length}점</summary>${photos.map(photoCredit).join("")}</details><p class="small-meta">표지 이미지는 웹 표시를 위해 크기와 압축률을 조정했으며 화면 비율에 따라 일부가 잘려 보일 수 있습니다.</p><h3>표제 글꼴</h3><p class="small-meta">나눔명조를 바탕으로 구성한 Atlas Title Serif · <a class="credit-link" href="assets/fonts/OFL.txt" target="_blank" rel="noopener">SIL Open Font License 1.1</a></p><h3>학습 기록</h3><p>서재와 복습 기록은 현재 기기와 브라우저에 저장됩니다.</p>`);
 }
document.addEventListener("error",ev=>{const el=ev.target;if(el.tagName!=="IMG"||!el.dataset.artImage)return;const fallback=el.dataset.fallback;if(fallback&&!el.dataset.triedFallback&&el.getAttribute("src")!==fallback){el.dataset.triedFallback="yes";el.src=fallback;el.alt+=" 관찰 도해";const c=reader.querySelector("[data-credit-for]");if(c&&c.dataset.creditFor===el.dataset.artImage)c.textContent="작품의 특징을 설명하는 관찰 도해";return}const host=el.parentElement;if(host.classList.contains("art-image")){host.classList.add("no-image");host.innerHTML=icon("gallery")}else el.hidden=true},true);
document.addEventListener("input",ev=>{if(ev.target.id==="query")searchFor(ev.target.value)});
document.addEventListener("change",ev=>{const el=ev.target;if(el.id==="cat"){state.category=el.value;renderMap()}if(el.id==="timeline-era"){state.timelineEra=el.value;state.timelinePeriod="all";showView()}if(el.id==="timeline-period"){state.timelinePeriod=el.value;showView()}if(el.id==="gallery-era"){state.galleryEra=el.value;showView()}});
document.addEventListener("click",ev=>{if(ev.target===dialog){const b=dialog.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)dialog.close();return}
 const b=ev.target.closest("button,a.brand");if(!b)return;const d=b.dataset;
 if(d.eventStudy){
   const entry=byKey.get(d.eventStudy);
   if(entry?.kind==="event"){
     dialog.close();
     study.studyPlace(entry.item,entry.era);
   }
   return
 }
 if(d.searchPeriod){const period=window.HISTORY_PERIODS.find(x=>x.id===d.searchPeriod);routeStudy({view:"explore",era:period.era,country:"WORLD",period:period.id,section:"events",open:true});return}
 if(d.lesson){changeRoute(d.lesson,Number(d.lessonEra));return}
 if(b.matches("a.brand")){ev.preventDefault();changeRoute("home");return}
 if(d.action==="mobile-menu"){openMobileMenu();return}
 if(d.view){if(d.view==="gallery")state.galleryEra="all";if(d.view==="timeline"){state.timelineEra="all";state.timelinePeriod="all";state.scope="전체"}if(d.view==="exams")exams.setGroup(d.examGroup||"all");changeRoute(d.view);return}
 if(d.era!==undefined){goEra(Number(d.era));return}if(d.nextEra!==undefined){
   const entry=lastDialog?.item;
   const country=entry?.country||(entry&&(window.EVENT_COUNTRIES[entry.title]||window.OBJECT_COUNTRIES[entry.id])?.[0])||"WORLD";
   routeStudy({view:"explore",era:Number(d.nextEra),country:study.hasCountry(country)?country:"WORLD",period:entry?.period||"all",section:"events",open:true});return
 }
 if(d.key){const x=byKey.get(d.key);if(x)showEntry(x);return}
 if(d.mark){const had=isMarked(d.mark);saved.marks=had?saved.marks.filter(k=>k!==d.mark):[d.mark,...saved.marks];persist();if(dialog.open&&lastDialog)showEntry(lastDialog);if(state.view==="library")showView();else if(!dialog.open)b.outerHTML=markBtn(d.mark,d.mark.startsWith("era:"));notify(had?"서재에서 삭제했습니다.":"나의 서재에 저장했습니다.");return}
 if(d.scope){state.scope=d.scope;showView();return}
 if(d.theme){state.theme=d.theme;document.querySelectorAll("[data-theme]").forEach(n=>n.setAttribute("aria-pressed",n.dataset.theme===state.theme));document.querySelector("#theme-text").textContent=selected().themes[state.theme];return}
 if(d.done!==undefined){const id=Number(d.done);saved.done=saved.done.includes(id)?saved.done.filter(v=>v!==id):[...saved.done,id];persist();b.textContent=saved.done.includes(id)?"학습 완료 취소":"이 시대 학습 완료";b.setAttribute("aria-pressed",saved.done.includes(id));notify(saved.done.includes(id)?"학습 완료로 기록했습니다.":"학습 완료 기록을 해제했습니다.");return}
 if(d.quiz!==undefined){quiz(Number(d.quiz));return}if(d.answer!==undefined){const id=Number(d.question),choice=Number(d.answer);if(quizChoice===null&&choice===eraBy(id).quiz.answer){saved.quiz[id]=true;persist()}quiz(id,choice);return}
 switch(d.action){case "search":openSearch();break;case "close":dialog.close();break;case "credits":credits();break;case "era-menu":eraMenu();break;case "track-next":case "track-prev":{const tr=document.querySelector(".era-track");tr.scrollBy({left:Math.round(tr.clientWidth*.84)*(d.action==="track-next"?1:-1),behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});break}
 case "current-timeline":state.timelineEra=String(state.era);state.timelinePeriod="all";state.scope="전체";changeRoute("timeline");break;case "current-gallery":state.galleryEra=String(state.era);changeRoute("gallery");break}
});
dialog.addEventListener("close",()=>{lastDialog=null});
window.addEventListener("popstate",()=>{if(routeSeen!==location.hash)restoreRoute()});
window.addEventListener("hashchange",()=>{if(routeSeen!==location.hash)restoreRoute()});
document.querySelectorAll("[data-icon]").forEach(n=>n.innerHTML=icon(n.dataset.icon));
restoreRoute();
fetch("assets/photos/credits.json").then(r=>r.ok?r.json():[]).then(result=>{photos=Array.isArray(result)?result:(result.photos||result.images||[]);setHero()}).catch(()=>{});
})();
