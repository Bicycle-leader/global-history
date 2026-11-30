(() => {
  "use strict";

  const home = {lat: 22, lng: 15, zoom: 2};
  const timeout = 10000;
  const leafletFiles = "https://unpkg.com/leaflet@1.9.4/dist/";
  const eoxTiles = "https://tiles.maps.eox.at/wmts/1.0.0/";
  const osmCredit = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
  const providers = {
    osm: {
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      maxNativeZoom: 19,
      attribution: osmCredit
    },
    localOsm: {
      url: eoxTiles + "osm_3857/default/g/{z}/{y}/{x}.jpg",
      maxNativeZoom: 18,
      attribution: osmCredit + ' · Rendering © <a href="https://maps.eox.at/" target="_blank" rel="noopener">EOX</a> and <a href="https://mapserver.org/" target="_blank" rel="noopener">MapServer</a>'
    },
    satellite: {
      url: eoxTiles + "s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg",
      maxNativeZoom: 14,
      attribution: 'EOxCloudless <a href="https://cloudless.eox.at" target="_blank" rel="noopener">https://cloudless.eox.at</a> by <a href="https://eox.at/" target="_blank" rel="noopener">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2025) · <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>'
    }
  };
  let leafletRequest;

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function button(className, text, action) {
    const node = element("button", className, text);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function loadLeaflet() {
    if (leafletRequest) return leafletRequest;
    const css = element("link");
    css.rel = "stylesheet";
    css.href = leafletFiles + "leaflet.css";
    css.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
    const script = element("script");
    script.src = leafletFiles + "leaflet.js";
    script.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
    const assets = [css, script];
    leafletRequest = new Promise((resolve, reject) => {
      let pending = assets.length;
      const timer = setTimeout(fail, timeout);
      function fail() {
        clearTimeout(timer);
        for (const asset of assets) asset.remove();
        reject(new Error("Leaflet을 불러오지 못했습니다."));
      }
      for (const asset of assets) {
        asset.crossOrigin = "anonymous";
        asset.onerror = fail;
        asset.onload = () => {
          if (--pending !== 0) return;
          if (!window.L?.map) { fail(); return; }
          clearTimeout(timer);
          resolve(window.L);
        };
        document.head.append(asset);
      }
    }).catch(error => {
      leafletRequest = undefined;
      throw error;
    });
    return leafletRequest;
  }

  function position({lat, lon} = {}) {
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    return {lat, lng: lon};
  }

  function heading(event) {
    return event.title || event.place || "역사 장소";
  }

  function mount(host, {provider = "osm", country = "WORLD", events = [], view, onSelect, onEvent, onStudy, onStatus} = {}) {
    const frame = element("div", "online-history-base");
    frame.inert = true;
    const canvas = element("div", "online-history-canvas");
    canvas.setAttribute("role", "group");
    canvas.setAttribute("aria-label", "세계지도. 방향 키로 이동하고 더하기와 빼기 키로 확대하거나 축소할 수 있습니다.");
    const overlay = element("div", "online-history-pins");
    const popup = element("div", "online-history-popup");
    popup.setAttribute("role", "region");
    popup.setAttribute("aria-label", "역사 장소");
    popup.hidden = true;
    frame.append(canvas, overlay, popup);
    host.append(frame);

    const worldView = () => ({...home, zoom: frame.clientWidth < 680 ? 1 : home.zoom});
    let currentView = view || worldView();
    let map, tiles, tileTimer, drawing, trigger, anchor, activeProvider, status;
    let stopped = false, request = 0;

    function setStatus(next) {
      if (next === status) return;
      status = next;
      frame.classList.toggle("online-history-ready", status === "ready");
      frame.inert = status !== "ready";
      onStatus?.(status);
    }

    function getView() {
      if (!map) return currentView;
      const center = map.getCenter().wrap();
      return {lat: center.lat, lng: center.lng, zoom: map.getZoom()};
    }

    function closePopup(restore = false) {
      popup.hidden = true;
      popup.replaceChildren();
      trigger?.setAttribute("aria-expanded", "false");
      if (restore && trigger?.isConnected) trigger.focus({preventScroll: true});
      trigger = anchor = null;
    }

    function placePopup() {
      if (popup.hidden) return;
      const point = project(anchor);
      if (!inside(point)) { closePopup(); return; }
      const left = Math.max(7, Math.min(point.x + 13, frame.clientWidth - popup.offsetWidth - 7));
      const top = Math.max(7, Math.min(point.y + 13, frame.clientHeight - popup.offsetHeight - 32));
      popup.style.left = `${left}px`;
      popup.style.top = `${top}px`;
    }

    function openPopup(group, source) {
      if (trigger === source) { closePopup(true); return; }
      closePopup();
      trigger = source;
      trigger.setAttribute("aria-expanded", "true");
      anchor = group.location;
      const header = element("div", "online-popup-header");
      const title = group.events.length > 1 ? `이 지점의 사건 ${group.events.length}건` : group.events[0].place || "역사 장소";
      const close = button("online-popup-close", "×", () => closePopup(true));
      close.setAttribute("aria-label", "장소 팝업 닫기");
      header.append(element("strong", "", title), close);
      popup.append(header);
      for (const event of group.events) {
        const row = element("article", "online-popup-event");
        const meta = [event.year, group.events.length > 1 ? event.place : ""].filter(Boolean).join(" · ");
        row.append(element("h3", "", heading(event)), element("p", "online-popup-period", meta));
        if (event.body) row.append(element("p", "online-popup-summary", event.body));
        const actions = element("div", "online-popup-actions");
        actions.append(button("outline", "사건 보기", () => { closePopup(true); onEvent?.(event); }));
        if (onStudy) actions.append(button("solid", "세부내용 보기", () => { closePopup(true); onStudy(event); }));
        row.append(actions);
        popup.append(row);
      }
      popup.hidden = false;
      placePopup();
      if (!popup.hidden) close.focus({preventScroll: true});
    }

    popup.addEventListener("keydown", event => {
      if (event.key === "Escape") { event.stopPropagation(); closePopup(true); }
    });

    function project(location) {
      const center = map.getCenter().lng;
      const lng = location.lng + 360 * Math.round((center - location.lng) / 360);
      return map.latLngToContainerPoint([location.lat, lng]);
    }

    function inside({x, y}, margin = 0) {
      return x >= -margin && y >= -margin && x <= frame.clientWidth + margin && y <= frame.clientHeight + margin;
    }

    function draw() {
      drawing = undefined;
      if (stopped || !map) return;
      const groups = [];
      for (const event of events) {
        const location = position(event);
        if (!location) continue;
        const point = project(location);
        if (!inside(point, 15)) continue;
        const nearby = groups.find(group => Math.hypot(group.point.x - point.x, group.point.y - point.y) < 26);
        if (nearby) nearby.events.push(event);
        else groups.push({point, location, events: [event]});
      }
      const focused = overlay.contains(document.activeElement) ? document.activeElement.dataset.eventIndex : undefined;
      const triggerIndex = trigger?.dataset.eventIndex;
      const fragment = document.createDocumentFragment();
      for (const group of groups) {
        const count = group.events.length;
        const title = count > 1 ? `이 지점의 사건 ${count}건 · ${heading(group.events[0])}` : heading(group.events[0]);
        const pin = button(`online-history-pin${count > 1 ? " online-history-cluster" : ""}`, count > 1 ? String(count) : "", () => openPopup(group, pin));
        pin.dataset.eventIndex = String(events.indexOf(group.events[0]));
        pin.setAttribute("aria-label", title);
        pin.setAttribute("aria-expanded", String(pin.dataset.eventIndex === triggerIndex));
        pin.title = title;
        pin.style.left = `${group.point.x}px`;
        pin.style.top = `${group.point.y}px`;
        fragment.append(pin);
      }
      overlay.replaceChildren(fragment);
      if (triggerIndex !== undefined) {
        trigger = [...overlay.children].find(pin => pin.dataset.eventIndex === triggerIndex);
        if (!trigger) closePopup();
      }
      if (focused !== undefined) [...overlay.children].find(pin => pin.dataset.eventIndex === focused)?.focus({preventScroll: true});
      placePopup();
    }

    function scheduleDraw() {
      if (!stopped && drawing === undefined) drawing = requestAnimationFrame(draw);
    }

    function select(code, center = true) {
      closePopup();
      if (!center) return;
      const selected = window.CountryMap?.countries.find(entry => entry.code === code);
      const location = selected && position(selected);
      currentView = location ? {...location, zoom: 5} : worldView();
      map?.setView(currentView, currentView.zoom, {animate: false});
    }

    function initialize(L) {
      map = L.map(canvas, {minZoom: 1, maxZoom: 19, worldCopyJump: true, zoomControl: false});
      L.control.zoom({position: "topright", zoomInTitle: "지도 확대", zoomOutTitle: "지도 축소"}).addTo(map);
      const reset = L.control({position: "topright"});
      reset.onAdd = () => {
        const control = button("online-reset", "⌂", () => select("WORLD"));
        control.title = "세계 전체 보기";
        control.setAttribute("aria-label", control.title);
        L.DomEvent.disableClickPropagation(control);
        return control;
      };
      reset.addTo(map);
      map.attributionControl.setPrefix(false);
      map.setView(currentView, currentView.zoom);
      map.on("move zoom viewreset resize", scheduleDraw);
      map.on("click", ({latlng}) => {
        closePopup();
        const point = latlng.wrap();
        const code = window.CountryMap?.countryAt(point.lng, point.lat);
        if (code && code !== "ATA") onSelect?.(code);
      });
      scheduleDraw();
    }

    function clearTiles() {
      clearTimeout(tileTimer);
      tiles?.off();
      tiles?.remove();
      tiles = undefined;
    }

    async function setProvider(next) {
      if (stopped || !Object.hasOwn(providers, next) || next === activeProvider && status !== "unavailable") return;
      const generation = ++request;
      activeProvider = next;
      clearTiles();
      closePopup();
      setStatus("loading");
      try {
        const L = await loadLeaflet();
        if (stopped || generation !== request) return;
        if (!map) initialize(L);
        // Browsers cannot send the referrer required by the OSM Foundation from a local file.
        const source = next === "osm" && location.protocol === "file:" ? providers.localOsm : providers[next];
        const {url, maxNativeZoom, attribution} = source;
        tiles = L.tileLayer(url, {maxZoom: 19, maxNativeZoom, attribution, referrerPolicy: "strict-origin-when-cross-origin"});
        tileTimer = setTimeout(() => setStatus("unavailable"), timeout);
        tiles.once("tileload", () => { clearTimeout(tileTimer); setStatus("ready"); });
        tiles.once("load", () => { if (status === "loading") { clearTimeout(tileTimer); setStatus("unavailable"); } });
        tiles.addTo(map);
      } catch {
        if (!stopped && generation === request) setStatus("unavailable");
      }
    }

    const observer = new ResizeObserver(() => {
      map?.invalidateSize({pan: false});
      scheduleDraw();
    });
    observer.observe(frame);
    if (!view && country !== "WORLD") select(country);
    void setProvider(provider);
    return {
      select, getView, setProvider,
      setEvents(next) { events = next; closePopup(); scheduleDraw(); },
      destroy() {
        stopped = true;
        observer.disconnect();
        if (drawing !== undefined) cancelAnimationFrame(drawing);
        clearTiles();
        map?.remove();
        frame.remove();
      }
    };
  }

  window.OnlineHistoryMap = {mount};
})();
