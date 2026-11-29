(function implementation(){
"use strict";
const GEOMETRY = window.HISTORY_COUNTRY_GEOMETRY || [];
const WIDTH = 1200;
const HEIGHT = 516;
const SY = HEIGHT / 2;
const SVG_NS = "http://www.w3.org/2000/svg";
const widthByLatitude = [1,.9986,.9954,.99,.9822,.973,.96,.9427,.9216,.8962,.8679,.835,.7986,.7597,.7186,.6732,.6213,.5722,.5322];
const heightByLatitude = [0,.062,.124,.186,.248,.31,.372,.434,.4958,.5571,.6176,.6769,.7346,.7903,.8435,.8936,.9394,.9761,1];
const localized = new Intl.DisplayNames(["ko"], {type:"region"});
const displayOverrides = {KOR:"대한민국",PRK:"북한",CYN:"북키프로스 지역",SOL:"소말릴란드 지역",CZE:"체코",VAT:"바티칸 시국",PSE:"팔레스타인",TWN:"타이완",XKX:"코소보",ESH:"서사하라",TLS:"동티모르"};
const geographic = new Map();
const mounts = new WeakMap();
function point(lon, lat) {
  const normalized = Math.min(Math.abs(lat),90) / 5;
  const i = Math.min(17, Math.floor(normalized));
  const step = normalized - i;
  const horizontal = widthByLatitude[i] + (widthByLatitude[i+1] - widthByLatitude[i]) * step;
  const vertical = heightByLatitude[i] + (heightByLatitude[i+1] - heightByLatitude[i]) * step;
  return [WIDTH/2 + lon * ((WIDTH-8)/360) * horizontal, SY - Math.sign(lat) * (SY-6) * vertical];
}
function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}
function bounds(ring) {
  let west = Infinity, east = -Infinity, south = Infinity, north = -Infinity;
  for(let i = 0; i < ring.length; i += 2){
    west = Math.min(west,ring[i]); east = Math.max(east,ring[i]);
    south = Math.min(south,ring[i+1]); north = Math.max(north,ring[i+1]);
  }
  return [west,south,east,north];
}
function contains(box, x, y, margin = 0) {
  return x >= box[0]-margin && y >= box[1]-margin && x <= box[2]+margin && y <= box[3]+margin;
}
function inRing(ring, x, y) {
  let inside = false;
  for(let i = 0, prev = ring.length-2; i < ring.length; prev = i, i += 2){
    const ax=ring[prev], ay=ring[prev+1], bx=ring[i], by=ring[i+1];
    if((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax)inside = !inside;
  }
  return inside;
}
function edgeDistance(ring, x, y, xFactor) {
  let result = Infinity;
  for(let i=0,prev=ring.length-2;i<ring.length;prev=i,i+=2){
    const ax=(ring[prev]-x)*xFactor, ay=ring[prev+1]-y, bx=(ring[i]-x)*xFactor, by=ring[i+1]-y;
    const dx=bx-ax, dy=by-ay, length=dx*dx+dy*dy;
    const distance=length?clamp(-(ax*dx+ay*dy)/length,0,1):0;
    result=Math.min(result,Math.hypot(ax+dx*distance,ay+dy*distance));
  }
  return result;
}
function countryAt(lon, lat) {
  if(!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>90)return null;
  const x=lon*100, y=lat*100;
  let nearPoint = null, dotDistance = 9;
  for(const country of geographic.values()){
    if(country.rings.length)continue;
    const d=Math.hypot(x-country.lon*100,y-country.lat*100);
    if(d<dotDistance){dotDistance=d;nearPoint=country.code}
  }
  if(nearPoint)return nearPoint;
  let nearby = null, nearest = 85;
  const xFactor = Math.max(.36,Math.cos(lat*Math.PI/180));
  for(const country of geographic.values()){
    let inside = false;
    for(const {ring, box} of country.rings){
      if(!contains(box,x,y,nearest/xFactor))continue;
      if(contains(box,x,y) && inRing(ring,x,y))inside = !inside;
      const d = edgeDistance(ring,x,y,xFactor);
      if(d<nearest){nearest=d;nearby=country.code}
    }
    if(inside)return country.code;
  }
  return nearby;
}
function tight(n){return Math.round(n*10)/10}
function ringPath(ring) {
  const points = [];
  for(let i=0;i<ring.length;i+=2){
    const [x,y]=point(ring[i]/100,ring[i+1]/100);
    points.push(`${tight(x)},${tight(y)}`);
  }
  return "M"+points.join("L")+"Z";
}
for(const [code,iso2,english,region,lon,lat,rings] of GEOMETRY){
  geographic.set(code,{code,iso2,name:displayOverrides[code]||(iso2?localized.of(iso2):english)||english,region,lon,lat,
    center:point(lon,lat),rings:rings.map(ring=>({ring,box:bounds(ring)})),path:rings.map(ringPath).join("")});
}
const countries = Array.from(geographic.values(),({code,iso2,name,region,lon,lat,rings})=>({code,iso2,name,region,lon,lat,locator:!rings.length}))
  .filter(country=>country.code!=="ATA").sort((a,b)=>a.name.localeCompare(b.name,"ko"));
const commonView = {x:0,y:0,width:WIDTH,height:HEIGHT};
const labels = [
  [-105,49,"북아메리카","continent"],[-59,-16,"남아메리카","continent"],[15,51,"유럽","continent"],[19,4,"아프리카","continent"],
  [89,46,"아시아","continent"],[136,-26,"오세아니아","continent"],[-145,17,"태평양","ocean"],[-33,3,"대서양","ocean"],[76,-27,"인도양","ocean"]
];
const iconGeometry = {
  plus:"M12 5v14M5 12h14", minus:"M5 12h14", reset:"M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"
};
function layer(tag, attrs={}) {
  const el = document.createElementNS(SVG_NS,tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  return el;
}
function element(tag, css, label="") {
  const el = document.createElement(tag);
  el.className = css;
  if(label)el.textContent = label;
  return el;
}
function control(name, symbol, action) {
  const button = element("button","cm-tool");
  button.type = "button";
  button.setAttribute("aria-label",name);
  button.title = name;
  const graphic = layer("svg",{viewBox:"0 0 24 24","aria-hidden":"true"});
  graphic.append(layer("path",{d:iconGeometry[symbol]}));
  button.append(graphic);
  button.addEventListener("click",action);
  return button;
}
function graticule() {
  const grid = layer("g",{class:"cm-graticule","aria-hidden":"true"});
  for(let lat=-60;lat<=80;lat+=20){
    const points=[];
    for(let lon=-180;lon<=180;lon+=4)points.push(point(lon,lat).map(tight).join(","));
    grid.append(layer("path",{d:"M"+points.join("L")}));
  }
  for(let lon=-180;lon<=180;lon+=30){
    const points=[];
    for(let lat=-90;lat<=90;lat+=3)points.push(point(lon,lat).map(tight).join(","));
    grid.append(layer("path",{d:"M"+points.join("L")}));
  }
  return grid;
}
function pointerView(svg,x,y) {
  const transform=svg.getScreenCTM();
  if(!transform)return [WIDTH/2,HEIGHT/2];
  const adjusted=new DOMPoint(x,y).matrixTransform(transform.inverse());
  return [adjusted.x,adjusted.y];
}
function mount(container,{country="",era,events=[],onSelect=()=>{},onEvent=()=>{}}={}) {
  mounts.get(container)?.destroy();
  const stage=element("div","cm-stage");
  const world=layer("svg",{class:"cm-world",role:"group","aria-label":"세계지도. 나라를 선택하세요. 마우스 휠이나 확대·축소 버튼으로 지도를 확대하거나 축소할 수 있습니다."});
  const borders=layer("g",{class:"cm-countries"});
  const small=layer("g",{class:"cm-locators"});
  const names=layer("g",{class:"cm-labels","aria-hidden":"true"});
  const markers=layer("g",{class:"cm-events","aria-label":"이 시대의 지도 사건"});
  const buttons=element("div","cm-tools");
  const popup=element("div","cm-event-popup");
  popup.hidden=true;
  popup.setAttribute("role","region");
  popup.setAttribute("aria-label","가까운 위치의 사건");
  const status=element("div","cm-tooltip");
  status.hidden=true;
  const focusedLabel=element("div","cm-selection");
  focusedLabel.hidden=true;
  const source=element("small","cm-attribution");
  const sourceLink=element("a","","Natural Earth");
  sourceLink.href="https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/";
  sourceLink.target="_blank";
  sourceLink.rel="noopener noreferrer";
  source.append("현대 경계 기준 · 소국은 위치점 표시 · ",sourceLink);
  const nodes=new Map();
  let current=null;
  let view={...commonView};
  let movement=null, suppressClick=false, returnFocus="KOR";
  let eventList=[], markerScale=0, activeMarker=null;
  const plus=control("지도 확대","plus",()=>zoom(1.45));
  const minus=control("지도 축소","minus",()=>zoom(1/1.45));
  const reset=control("세계 전체 보기","reset",()=>updateView(commonView));
  buttons.append(plus,minus,reset);
  world.append(graticule(),borders,names,small,markers);
  stage.append(world,buttons,status,focusedLabel,source,popup);
  container.replaceChildren(stage);

  for(const feature of geographic.values()){
    const {code,name,path,center}=feature;
    const shape=path?layer("path",{d:path,class:"cm-country"}):layer("circle",{cx:center[0],cy:center[1],r:3.9,class:"cm-locator"});
    if(code!=="ATA"){
      shape.dataset.country=code;
      shape.setAttribute("role","button");
      shape.setAttribute("aria-label",name);
      shape.setAttribute("aria-pressed","false");
      shape.setAttribute("tabindex",code===returnFocus?"0":"-1");
      const title=layer("title");title.textContent=name;shape.append(title);
      nodes.set(code,shape);
    }else{
      shape.classList.add("cm-polar");
    }
    (path?borders:small).append(shape);
  }
  for(const [lon,lat,tag,css] of labels){
    const [x,y]=point(lon,lat);
    const name=layer("text",{x,y,class:"cm-"+css,"text-anchor":"middle","dominant-baseline":"middle"});
    name.textContent=tag;
    names.append(name);
  }
  function updateView(request) {
    view={
      width:clamp(request.width,WIDTH/7,WIDTH),
      height:clamp(request.height,HEIGHT/7,HEIGHT)
    };
    view.x=clamp(request.x,0,WIDTH-view.width);
    view.y=clamp(request.y,0,HEIGHT-view.height);
    world.setAttribute("viewBox",[view.x,view.y,view.width,view.height].join(" "));
    stage.classList.toggle("cm-zoomed",view.width<WIDTH-1);
    plus.disabled=view.width<=WIDTH/7+1;
    minus.disabled=view.width>=WIDTH-1;
    refreshDetail();
    closePopup();
    drawEvents();
  }
  function zoom(factor,anchor=[view.x+view.width/2,view.y+view.height/2]) {
    const width=clamp(view.width/factor,WIDTH/7,WIDTH);
    if(width===view.width)return;
    const scale=width/view.width;
    updateView({x:anchor[0]-(anchor[0]-view.x)*scale,y:anchor[1]-(anchor[1]-view.y)*scale,width,height:view.height*scale});
  }
  function focusCode(code) {
    nodes.get(returnFocus)?.setAttribute("tabindex","-1");
    nodes.get(code)?.setAttribute("tabindex","0");
    returnFocus=code;
  }
  function select(code,center=false) {
    if(code && !geographic.has(code))return false;
    nodes.get(current)?.setAttribute("aria-pressed","false");
    closePopup();
    current=code||null;
    if(current){
      nodes.get(current)?.setAttribute("aria-pressed","true");
      focusCode(current);
    }
    if(center && current){
      const [x,y]=geographic.get(current).center;
      const scale=Math.min(3.3,Math.max(1.8,WIDTH/view.width));
      updateView({x:x-WIDTH/scale/2,y:y-HEIGHT/scale/2,width:WIDTH/scale,height:HEIGHT/scale});
    }else{
      refreshDetail();
    }
    return true;
  }
  function refreshDetail() {
    if(!current){focusedLabel.hidden=true;return}
    const feature=geographic.get(current);
    if(feature){
      focusedLabel.hidden=false;
      focusedLabel.textContent=feature.name;
    }
  }
  function selectFromMap(code) {
    if(!select(code))return;
    onSelect(code, countries.find(entry=>entry.code===code));
  }
  function tooltip(target, event) {
    const code=target?.dataset.country;
    const label=code?geographic.get(code)?.name:target?.dataset.caption;
    if(!label){status.hidden=true;return}
    const box=stage.getBoundingClientRect();
    status.textContent=label;
    status.hidden=false;
    status.style.left=clamp(event.clientX-box.left,76,box.width-76)+"px";
    status.style.top=clamp(event.clientY-box.top-11,25,box.height-21)+"px";
  }
  function moveFocus(from,direction) {
    const existing=geographic.get(from);
    if(!existing)return;
    const [cx,cy]=existing.center;
    let near=null, smallest=Infinity;
    for(const candidate of countries){
      if(candidate.code===from)continue;
      const [x,y]=geographic.get(candidate.code).center;
      const dx=x-cx, dy=y-cy;
      if(direction[0]*dx+direction[1]*dy<=0)continue;
      const perpendicular=Math.abs(direction[1]*dx-direction[0]*dy);
      const score=Math.hypot(dx,dy)+2.4*perpendicular;
      if(score<smallest){smallest=score;near=candidate.code}
    }
    if(near){
      focusCode(near);
      nodes.get(near).focus({preventScroll:true});
    }
  }
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  world.addEventListener("click",event=>{
    if(suppressClick)return;
    closePopup();
    const code=event.target.closest("[data-country]")?.dataset.country;
    if(code)selectFromMap(code);
  });
  world.addEventListener("pointermove",event=>{
    if(movement?.pan){
      status.hidden=true;
      return;
    }
    tooltip(event.target.closest("[data-country],[data-caption]"),event);
  });
  world.addEventListener("pointerleave",()=>{status.hidden=true});
  world.addEventListener("keydown",event=>{
    const code=event.target.closest("[data-country]")?.dataset.country;
    const direction=directions[event.key];
    if(code&&(event.key==="Enter"||event.key===" ")){
      event.preventDefault();
      selectFromMap(code);
    }else if(code&&direction&&!event.shiftKey){
      event.preventDefault();
      moveFocus(code,direction);
    }else if(direction){
      event.preventDefault();
      updateView({...view,x:view.x+direction[0]*view.width*.10,y:view.y+direction[1]*view.height*.12});
    }else if(event.key==="+"||event.key==="="){
      event.preventDefault(); zoom(1.45);
    }else if(event.key==="-"||event.key==="_"){
      event.preventDefault(); zoom(1/1.45);
    }else if(event.key==="Home"){
      event.preventDefault(); updateView(commonView);
    }
  });
  world.addEventListener("pointerdown",event=>{
    if(event.button!==0||view.width>=WIDTH-1||event.target.closest("[data-caption]"))return;
    const ratio=world.getScreenCTM()?.a||1;
    movement={id:event.pointerId,clientX:event.clientX,clientY:event.clientY,ratio,previous:{...view},pan:false};
  });
  world.addEventListener("pointermove",event=>{
    if(!movement||event.pointerId!==movement.id)return;
    const dx=event.clientX-movement.clientX;
    const dy=event.clientY-movement.clientY;
    if(!movement.pan&&Math.hypot(dx,dy)<6)return;
    if(!movement.pan){
      movement.pan=true;
      world.setPointerCapture(event.pointerId);
      stage.classList.add("cm-dragging");
    }
    updateView({...movement.previous,x:movement.previous.x-dx/movement.ratio,y:movement.previous.y-dy/movement.ratio});
  });
  const release=()=>{
    if(movement?.pan){
      suppressClick=true;
      setTimeout(()=>{suppressClick=false},0);
    }
    movement=null;
    stage.classList.remove("cm-dragging");
  };
  world.addEventListener("pointerup",release);
  world.addEventListener("pointercancel",release);
  world.addEventListener("wheel",event=>{
    const {deltaMode,deltaX,deltaY}=event;
    if(!Number.isFinite(deltaY)||!deltaY||Math.abs(deltaX)>Math.abs(deltaY))return;
    // Listening on the SVG leaves wheels over the callout and map controls alone.
    event.preventDefault();
    status.hidden=true;
    const unit=deltaMode===WheelEvent.DOM_DELTA_LINE?16:
      deltaMode===WheelEvent.DOM_DELTA_PAGE?world.clientHeight:1;
    const delta=clamp(deltaY*unit,-180,180);
    const [x,y]=pointerView(world,event.clientX,event.clientY);
    const anchor=[clamp(x,view.x,view.x+view.width),clamp(y,view.y,view.y+view.height)];
    zoom(Math.exp(-delta/500),anchor);
  },{passive:false});

  function closePopup(restore=false) {
    if(popup.hidden)return;
    popup.hidden=true;
    activeMarker?.setAttribute("aria-expanded","false");
    if(restore)activeMarker?.focus({preventScroll:true});
    activeMarker=null;
  }
  popup.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();closePopup(true)}
  });
  function openEvents(group,trigger) {
    if(trigger===activeMarker){closePopup(true);return}
    closePopup();
    activeMarker=trigger;
    trigger.setAttribute("aria-expanded","true");
    const heading=element("strong","","가까운 위치의 사건 "+group.length+"건");
    const close=element("button","cm-popup-close","×");
    close.type="button";
    close.setAttribute("aria-label","사건 목록 닫기");
    close.addEventListener("click",()=>closePopup(true));
    const bar=element("div","cm-popup-heading");
    bar.append(heading,close);
    const list=element("div","cm-popup-list");
    for(const event of group){
      const choice=element("button","cm-popup-event",event.title||event.name||"지도 사건");
      choice.type="button";
      if(event.year)choice.prepend(element("small","",event.year));
      choice.addEventListener("click",()=>{closePopup(true);onEvent(event)});
      list.append(choice);
    }
    popup.replaceChildren(bar,list);
    popup.hidden=false;
    const anchor=trigger.getBoundingClientRect(), position=stage.getBoundingClientRect();
    popup.style.left=clamp(anchor.left+anchor.width/2-position.left-popup.offsetWidth/2,8,Math.max(8,position.width-popup.offsetWidth-8))+"px";
    popup.style.top=clamp(anchor.bottom-position.top+8,8,Math.max(8,position.height-popup.offsetHeight-8))+"px";
    list.querySelector("button")?.focus({preventScroll:true});
  }
  function drawEvents(force=false) {
    const {width,height}=world.getBoundingClientRect();
    const scale=Math.min(width/view.width,height/view.height);
    if(!scale||(!force&&Math.abs(scale-markerScale)<.0001))return;
    markerScale=scale;
    const groups=[];
    for(const {event,x,y} of eventList){
      const group=groups.find(item=>Math.hypot(item.x-x,item.y-y)*scale<25);
      if(group)group.events.push(event);
      else groups.push({x,y,events:[event]});
    }
    let refocus=null;
    const previous=document.activeElement;
    markers.replaceChildren();
    for(const {events,x,y} of groups){
      const clustered=events.length>1;
      const event=events[0];
      const title=clustered?`가까운 위치의 사건 ${events.length}건`:event.title||event.name||"지도 사건";
      const label=!clustered&&event.year?`${event.year} · ${title}`:title;
      const marker=layer("g",{class:"cm-marker"+(clustered?" cm-cluster":""),transform:`translate(${x} ${y}) scale(${1/scale})`,tabindex:"0",role:"button","aria-label":label});
      marker.dataset.caption=title;
      if(clustered)marker.setAttribute("aria-expanded","false");
      const hit=layer("circle",{r:11,class:"cm-hit"});
      const ring=layer("circle",{r:clustered?9.4:5.2,class:"cm-mark-ring"});
      const ink=layer(clustered?"text":"circle",clustered?{class:"cm-mark-count","text-anchor":"middle",y:3.5}:{r:1.65,class:"cm-mark-core"});
      if(clustered)ink.textContent=events.length;
      const hint=layer("title"); hint.textContent=title;
      marker.append(hit,ring,ink,hint);
      const activate=e=>{
        e.stopPropagation();
        if(clustered)openEvents(events,marker);
        else{closePopup();onEvent(event)}
      };
      marker.addEventListener("click",activate);
      marker.addEventListener("keydown",e=>{
        if(e.key!=="Enter"&&e.key!==" ")return;
        e.preventDefault();
        activate(e);
      });
      if(previous?.getAttribute("aria-label")===label)refocus=marker;
      markers.append(marker);
    }
    refocus?.focus({preventScroll:true});
  }
  function setEvents(points=[]) {
    closePopup();
    eventList=points.filter(event=>Number.isFinite(event?.lon)&&Number.isFinite(event?.lat)).map(event=>{
      const [x,y]=point(event.lon,event.lat);
      return {event,x,y};
    });
    drawEvents(true);
  }
  updateView(commonView);
  select(country);
  setEvents(events);
  const observer=typeof ResizeObserver==="function"?new ResizeObserver(()=>{closePopup();drawEvents()}):null;
  observer?.observe(world);
  const api={select,setEvents,destroy(){observer?.disconnect();stage.remove();mounts.delete(container)}};
  mounts.set(container,api);
  return api;
}
window.CountryMap={mount,countries,countryAt,project:point};
})();
