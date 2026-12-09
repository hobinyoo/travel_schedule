import { PLACES } from "./data.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";

const KIND = { 공항: "#0b7a86", 숙소: "#ff6b4a", 관광: "#16a37f", 맛집: "#e0a03a" };
const SPA = { 시내: "#b05cc4", 해변: "#3a6fd8", 깜란: "#d94f8c" };
const AREA_ORDER = { 시내: 0, 해변: 1, 깜란: 2 };
const pinColor = (p) => (p.kind === "스파" ? SPA[p.area] || "#b05cc4" : KIND[p.kind] || "#8a8f86");

const VIEWS = {
  city: { north: 12.275, south: 12.215, west: 109.165, east: 109.215 },
  cr: { north: 12.125, south: 12.055, west: 109.14, east: 109.215 },
  all: { north: 12.3, south: 11.97, west: 109.1, east: 109.32 },
};

const gLink = (p) =>
  p.url && /^https:\/\//.test(p.url)
    ? p.url
    : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.q || `${p.lat},${p.lng}`);

let view = "city";
let filt = "";
let map = null;
let info = null;
let markers = new Map(); // id -> AdvancedMarkerElement
let PinElement = null;
let AdvancedMarkerElement = null;

// 구글 공식 동적 로더(부트스트랩) 방식: 필요한 라이브러리만 importLibrary로 불러와요.
function loadGoogleMaps(key) {
  if (window.google?.maps?.importLibrary) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const params = new URLSearchParams({ key, v: "weekly", language: "ko", region: "KR", callback: "__gmReady", loading: "async" });
    window.__gmReady = () => resolve();
    const s = document.createElement("script");
    s.src = "https://maps.googleapis.com/maps/api/js?" + params;
    s.async = true;
    s.onerror = () => reject(new Error("Google Maps 스크립트를 불러오지 못했어요"));
    document.head.appendChild(s);
  });
}

const shownPlaces = () => {
  const shown = PLACES.filter((p) => !filt || p.kind !== "스파" || p.area === filt);
  return shown.sort(
    (a, b) =>
      (a.kind === "스파") - (b.kind === "스파") ||
      (AREA_ORDER[a.area] ?? 3) - (AREA_ORDER[b.area] ?? 3) ||
      (a.o || 0) - (b.o || 0),
  );
};

const infoHtml = (p) =>
  `<div class="iw"><b>${esc(p.name)}</b>` +
  (p.rating ? `<div>★ ${esc(p.rating)}</div>` : "") +
  (p.note ? `<div>${esc(p.note)}</div>` : "") +
  (p.addr ? `<div>위치: ${esc(p.addr)}</div>` : "") +
  `<a href="${esc(gLink(p))}" target="_blank" rel="noopener">구글 지도에서 열기</a></div>`;

function openPlace(p, pan) {
  const m = markers.get(p.id);
  if (!map || !m) {
    window.open(gLink(p), "_blank", "noopener");
    return;
  }
  if (pan) {
    map.panTo({ lat: p.lat, lng: p.lng });
    if (map.getZoom() < 15) map.setZoom(15);
  }
  info.setContent(infoHtml(p));
  info.open({ map, anchor: m });
  document.querySelectorAll("#places li").forEach((li) => li.classList.toggle("sel", li.dataset.id === p.id));
}

function drawMarkers(shown) {
  if (!map) return;
  const ids = new Set(shown.map((p) => p.id));
  for (const [id, m] of markers) m.map = ids.has(id) ? map : null;
  shown.forEach((p, i) => {
    let m = markers.get(p.id);
    const pin = new PinElement({
      background: pinColor(p),
      borderColor: "#ffffff",
      glyphColor: "#ffffff",
      glyphText: String(i + 1),
      scale: p.kind === "숙소" ? 1.25 : 1,
    });
    if (!m) {
      m = new AdvancedMarkerElement({ map, position: { lat: p.lat, lng: p.lng }, title: p.name, gmpClickable: true });
      m.addListener("gmp-click", () => openPlace(p, false));
      markers.set(p.id, m);
    }
    m.content = pin.element ?? pin;
    m.zIndex = p.kind === "숙소" ? 1000 : 100 - i;
  });
}

function drawList(shown) {
  const sec = (t, arr) =>
    arr.length
      ? `<li class="ph">${esc(t)}</li>` +
        arr
          .map((p) => {
            const k = shown.indexOf(p) + 1;
            return `<li data-id="${esc(p.id)}"><span class="n" style="background:${pinColor(p)}">${k}</span><span><button type="button" class="go" data-id="${esc(p.id)}"><b>${esc(p.name)}</b></button>${p.rating ? `<span class="tag">★ ${esc(p.rating)}</span>` : ""}${p.note ? `<div class="pm">${esc(p.note)}</div>` : ""}${p.addr ? `<div class="pm">위치: ${esc(p.addr)}</div>` : ""}</span><a href="${esc(gLink(p))}" target="_blank" rel="noopener">구글 지도</a></li>`;
          })
          .join("")
      : "";
  const spas = shown.filter((p) => p.kind === "스파");
  $("places").innerHTML =
    sec("주요 장소", shown.filter((p) => p.kind !== "스파")) +
    sec("시내 스파 · 골목, 가격 부담 적음", spas.filter((p) => p.area === "시내")) +
    sec("해변 스파 · 쩐푸 해변로·리조트", spas.filter((p) => p.area === "해변")) +
    sec("숙소 근처 스파 · 깜란", spas.filter((p) => p.area === "깜란"));
}

function draw() {
  const shown = shownPlaces();
  drawList(shown);
  drawMarkers(shown);
}

function fitView() {
  if (map) map.fitBounds(VIEWS[view], 0);
}

function segInit(el, cb) {
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    el.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    cb(b);
  });
}

export async function initMap() {
  segInit($("mView"), (b) => {
    view = b.dataset.c;
    fitView();
  });
  segInit($("mFilt"), (b) => {
    filt = b.dataset.v;
    if (filt === "깜란" && view === "city") {
      view = "cr";
      $("mView").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.dataset.c === "cr"));
      fitView();
    } else if ((filt === "시내" || filt === "해변") && view === "cr") {
      view = "city";
      $("mView").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.dataset.c === "city"));
      fitView();
    }
    draw();
  });
  $("places").addEventListener("click", (e) => {
    const b = e.target.closest(".go");
    if (!b) return;
    const p = PLACES.find((x) => x.id === b.dataset.id);
    if (p) {
      openPlace(p, true);
      $("map").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  drawList(shownPlaces());

  const box = $("map");
  if (!API_KEY) {
    box.innerHTML = `<div class="mapmsg">구글 지도 API 키가 설정되지 않았어요.<br>VITE_GOOGLE_MAPS_API_KEY 환경변수를 넣고 다시 배포해 주세요.<br>아래 목록의 "구글 지도" 링크는 그대로 쓸 수 있어요.</div>`;
    return;
  }
  // 키가 틀렸거나 도메인 제한에 걸리면 구글이 이 함수를 불러요.
  window.gm_authFailure = () => {
    box.innerHTML = `<div class="mapmsg">구글 지도 API 키 인증에 실패했어요.<br>키 값과 HTTP 리퍼러(허용 도메인) 제한을 확인해 주세요.</div>`;
  };
  try {
    await loadGoogleMaps(API_KEY);
    const { Map: GMap, InfoWindow } = await google.maps.importLibrary("maps");
    ({ AdvancedMarkerElement, PinElement } = await google.maps.importLibrary("marker"));
    box.innerHTML = "";
    map = new GMap(box, {
      mapId: MAP_ID,
      center: { lat: 12.245, lng: 109.19 },
      zoom: 14,
      gestureHandling: "cooperative",
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
    });
    info = new InfoWindow();
    fitView();
    draw();
  } catch (e) {
    console.error(e);
    box.innerHTML = `<div class="mapmsg">지도를 불러오지 못했어요. API 키와 허용 도메인 설정을 확인해 주세요.</div>`;
  }
}
