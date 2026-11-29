(() => {
  "use strict";
  const owner = new WeakMap();
  const widthAt = [1,.9986,.9954,.99,.9822,.973,.96,.9427,.9216,.8962,.8679,.835,.7986,.7597,.7186,.6732,.6213,.5722,.5322];
  const heightAt = [0,.062,.124,.186,.248,.31,.372,.434,.4958,.5571,.6176,.6769,.7346,.7903,.8435,.8936,.9394,.9761,1];
  const regionNames = [
    [-105,55,"북아메리카"],[-61,-16,"남아메리카"],[19,58,"유럽"],[20,0,"아프리카"],
    [87,56,"아시아"],[135,-26,"오세아니아"],[-35,8,"대서양",true],
    [-138,-12,"태평양",true],[77,-28,"인도양",true]
  ];
  const source = new URL("assets/history-basemap.svg", document.currentScript?.src || document.baseURI).href;
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  function project(lon, lat) {
    const t = Math.min(18, Math.abs(lat) / 5);
    const i = Math.min(17, Math.floor(t)), fraction = t-i;
    return [500+lon*498/180*(widthAt[i]+(widthAt[i+1]-widthAt[i])*fraction),
            229-Math.sign(lat)*225*(heightAt[i]+(heightAt[i+1]-heightAt[i])*fraction)];
  }
  function node(tag, className, label) {
    const n = document.createElement(tag);
    n.className = className;
    if (label !== undefined) n.textContent = label;
    return n;
  }
  function control(label, icon, action) {
    const b = node("button", "hm-tool", icon);
    b.type = "button"; b.title = label; b.setAttribute("aria-label", label);
    b.addEventListener("click", action);
    return b;
  }
  function render(host, rawEvents, onSelect = () => {}) {
    owner.get(host)?.destroy();
    const shell = node("div","hm-shell");
    const stage = node("div","hm-stage");
    stage.tabIndex = 0;
    stage.setAttribute("role","region");
    stage.setAttribute("aria-label","시대별 세계지도. 사건 표시를 선택하세요. 방향 키로 이동하고 더하기와 빼기 키로 확대 또는 축소할 수 있습니다.");
    const artwork = node("div","hm-art");
    const bg = node("img","hm-basemap"); bg.src=source; bg.alt=""; bg.draggable=false;
    artwork.append(bg);
    const labels = node("div","hm-labels"); labels.setAttribute("aria-hidden","true");
    const pins = node("div","hm-pins");
    const compass = node("div","hm-compass");
    compass.setAttribute("aria-hidden","true");
    compass.innerHTML = '<span>N</span><svg viewBox="0 0 24 30"><path d="M12 1 21 27 12 20Z" fill="#84988b"/><path d="M12 1 3 27 12 20Z" fill="#395c50"/></svg>';
    const nav = node("div","hm-tools");
    const zoomIn = control("지도 확대", "+", () => zoomBy(1.5));
    const zoomOut = control("지도 축소", "−", () => zoomBy(1/1.5));
    const reset = control("세계지도 전체 보기","", () => { zoom=1; cx=500; cy=200; closePopup(); draw(); });
    reset.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    nav.append(zoomIn,zoomOut,reset);
    const legend = node("div","hm-legend");
    legend.append(node("span","hm-legend-k","한국사"),node("span","hm-legend-w","세계사"));
    const popup = node("div","hm-popup"); popup.hidden=true;
    stage.append(artwork,labels,pins,compass,nav,legend,popup);
    const foot = node("div","hm-attrib");
    const a = node("a","", "Natural Earth"); a.href="https://www.naturalearthdata.com/downloads/110m-physical-vectors/"; a.target="_blank"; a.rel="noopener noreferrer";
    foot.append("현대 해안선 기준 · 사건의 대표 위치 표시 · ",a);
    shell.append(stage,foot); host.replaceChildren(shell);
    const points = (rawEvents || []).filter(e => e && Number.isFinite(Number(e.lon)) && Number.isFinite(Number(e.lat))).map(e => ({e, p:project(Number(e.lon),Number(e.lat))}));
    const regionLabels = regionNames.map(([lon,lat,text,sea]) => {
      const el = node("span",sea?"hm-ocean":"hm-region",text); labels.append(el);
      return {el,p:project(lon,lat)};
    });
    let zoom=1,cx=500,cy=200,boxW=0,boxH=0,scale=1,drag=null, lastPin=null;
    const screen = ([x,y])=>[(x-cx)*scale+boxW/2,(y-cy)*scale+boxH/2];
    function closePopup(restore=false) {
      popup.hidden=true;
      if (restore && lastPin?.isConnected) lastPin.focus();
    }
    function draw() {
      if (!stage.isConnected) return;
      const previousPins = [...pins.children];
      boxW=stage.clientWidth; boxH=stage.clientHeight;
      if (!boxW || !boxH) return;
      scale = Math.min(boxW/1000,boxH/400)*zoom;
      const halfX = Math.min(boxW/(2*scale),500), halfY=Math.min(boxH/(2*scale),200);
      cx=clamp(cx,halfX,1000-halfX); cy=clamp(cy,halfY,400-halfY);
      const [left,top]=screen([0,0]);
      artwork.style.transform="translate("+left+"px,"+top+"px) scale("+scale+")";
      for (const label of regionLabels) {
        const [x,y]=screen(label.p);
        label.el.style.left=x+"px"; label.el.style.top=y+"px";
        label.el.style.visibility=(x<18||x>boxW-18||y<9||y>boxH-9)?"hidden":"visible";
      }
      const groups=[];
      // Close sites stay independently selectable through a grouped callout.
      for (const item of points) {
        const [x,y]=screen(item.p);
        if (x<-5 || y<-5 || x>boxW+5 || y>boxH+5) continue;
        const nearby=groups.find(g=>Math.hypot(g.x-x,g.y-y)<(boxW<560?24:22));
        if (nearby) nearby.items.push(item);
        else groups.push({x,y,items:[item]});
      }
      pins.replaceChildren();
      const occupied=[];
      for (const group of groups.slice().sort((a,b)=>Number(b.items.some(i=>i.e.region==="한국"))-Number(a.items.some(i=>i.e.region==="한국")))) {
        const {items,x,y}=group, e=items[0].e;
        const hasKorea=items.some(i=>i.e.region==="한국");
        const b=node("button","hm-pin"+(hasKorea?" hm-korea":""));
        b.type="button"; b.style.left=x+"px"; b.style.top=y+"px";
        const descriptor=items.length>1 ? items.map(i=>i.e.title).join(", ") : (e.place+" · "+e.title);
        b.setAttribute("aria-label",descriptor); b.title=descriptor;
        const dot=node("span","hm-dot",items.length>1?String(items.length):"");dot.setAttribute("aria-hidden","true"); b.append(dot);
        const word=items.length>1&&hasKorea?"한국사":String(e.place||"").split(/[（(,·]/)[0].trim();
        const crowded=groups.some(g=>g!==group&&g.x>x&&g.x<x+90&&Math.abs(g.y-y)<23);
        if ((items.length===1||hasKorea) && word && word.length<=12 && x<boxW-(hasKorea?42:76) && x>16 && y>28 && !crowded && (hasKorea || boxW>520) && occupied.every(l=>Math.abs(l[0]-x)>85||Math.abs(l[1]-y)>23)) {
          const name=node("span","hm-place",word);name.setAttribute("aria-hidden","true");b.append(name);occupied.push([x,y]);
        }
        b.addEventListener("click",()=>openPopup(group,b)); pins.append(b);
      }
      if (previousPins.includes(lastPin)) closePopup();
      zoomIn.disabled=zoom>=5.999; zoomOut.disabled=zoom<=1.001;
      stage.classList.toggle("hm-can-pan",zoom>1.001);
    }
    function openPopup(group,button) {
      lastPin=button;
      popup.replaceChildren(); popup.hidden=false;
      const head=node("div","hm-popup-head",group.items.length>1?"이곳의 사건 "+group.items.length+"개":"지도 속 사건");
      const close=control("사건 창 닫기","×",()=>closePopup(true)); head.append(close); popup.append(head);
      for (const item of group.items) {
        const e=item.e, entry=node("button","hm-entry");
        entry.type="button";
        entry.append(node("small","",e.year+" · "+e.place),node("strong","",e.title));
        entry.addEventListener("click",()=>{ closePopup(true); onSelect(e); });
        popup.append(entry);
      }
      const w=popup.offsetWidth,h=popup.offsetHeight;
      popup.style.left=clamp(group.x-w/2,8,Math.max(8,boxW-w-8))+"px";
      const vert=group.y>h+21 ? group.y-h-13 : group.y+15;
      popup.style.top=clamp(vert,8,Math.max(8,boxH-h-8))+"px";
      popup.querySelector(".hm-entry")?.focus({preventScroll:true});
    }
    function zoomBy(factor, point) {
      const next=clamp(zoom*factor,1,6);
      if(next===zoom)return;
      if(point){
        const nextScale=scale*next/zoom;
        cx+=(point.x-boxW/2)*(1/scale-1/nextScale);
        cy+=(point.y-boxH/2)*(1/scale-1/nextScale);
      }
      zoom=next; closePopup(); draw();
    }
    stage.addEventListener("wheel",e=>{
      if(e.target.closest(".hm-tools,.hm-popup")||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
      const step=e.deltaMode===1?16:e.deltaMode===2?boxH:1;
      const delta=clamp(e.deltaY*step,-260,260);
      const factor=Math.exp(-delta*.0022);
      if(clamp(zoom*factor,1,6)===zoom)return;
      const bounds=stage.getBoundingClientRect();
      e.preventDefault();
      zoomBy(factor,{x:e.clientX-bounds.left,y:e.clientY-bounds.top});
    },{passive:false});
    function key(e) {
      if(e.key==="Escape"){if(!popup.hidden){e.preventDefault();closePopup(true);}return;}
      if(e.target!==stage) return;
      if(e.key==="+" || e.key==="=") zoomBy(1.5);
      else if(e.key==="-") zoomBy(1/1.5);
      else if(e.key==="Home") reset.click();
      else if(zoom>1 && ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){
        cx+=({"ArrowLeft":-60,"ArrowRight":60}[e.key]||0)/scale;
        cy+=({"ArrowUp":-45,"ArrowDown":45}[e.key]||0)/scale;
        closePopup();draw();
      }else return;
      e.preventDefault();
    }
    stage.addEventListener("keydown",key);
    stage.addEventListener("pointerdown",e=>{
      if(e.target.closest("button,.hm-popup")||e.button!==0)return;
      closePopup(); if(zoom<=1)return;
      drag={x:e.clientX,y:e.clientY,cx,cy,id:e.pointerId};
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("hm-dragging");
    });
    stage.addEventListener("pointermove",e=>{
      if(!drag||e.pointerId!==drag.id)return;
      cx=drag.cx-(e.clientX-drag.x)/scale;cy=drag.cy-(e.clientY-drag.y)/scale;draw();
    });
    const stop=()=>{drag=null;stage.classList.remove("hm-dragging");};
    stage.addEventListener("pointerup",stop); stage.addEventListener("pointercancel",stop);
    const outside=(e)=>{if (!popup.hidden && !stage.contains(e.target)) closePopup();};
    document.addEventListener("pointerdown",outside);
    const observer=typeof ResizeObserver==="function" ? new ResizeObserver(draw) : null;
    observer?.observe(stage);
    window.addEventListener("resize",draw);
    draw();
    const api={destroy:()=>{observer?.disconnect();window.removeEventListener("resize",draw);document.removeEventListener("pointerdown",outside);}};
    owner.set(host,api);
    return api;
  }
  window.HistoryMap={render};
})();
