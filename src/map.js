import { PLACES as BASE, FOODS } from "./data.js";
import { SETTINGS } from "./expenses.js";
import { MarkerClusterer, SuperClusterAlgorithm } from "@googlemaps/markerclusterer";

const PLACES = [...BASE, ...FOODS];

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";

const KIND = { 공항: "#0b7a86", 숙소: "#ff6b4a", 관광: "#16a37f", 맛집: "#e0a03a" };
const SPA = { 시내: "#b05cc4", 해변: "#3a6fd8", 깜란: "#d94f8c" };
const AREA_ORDER = { 시내: 0, 해변: 1, 깜란: 2 };
const FOOD = { 쌀국수: "#E0A03A", 반미: "#B5651D", "베트남 가정식": "#16A37F", "나트랑 명물": "#6E9A2A", 해산물: "#FF7A59", 한식: "#C2410C", "과일·간식": "#D97706", "루프탑·바": "#1F2A44", "카페·브런치": "#8A6E5A", "호텔 뷔페": "#5B6B8A" };
const FOOD_ORDER = Object.keys(FOOD);
const pinColor = (p) =>
  p.kind === "스파" ? SPA[p.area] || "#b05cc4" : p.kind === "맛집" ? FOOD[p.cat] || "#e0a03a" : KIND[p.kind] || "#8a8f86";
const typeOf = (p) => (p.kind === "맛집" ? p.cat : p.kind === "스파" ? "스파" : "");
const isBase = (p) => !typeOf(p);

// 가격대: 구글 지도의 1인 가격대(동)를 원으로 대략 환산
const rate = () => {
  try { return Number(JSON.parse(localStorage.getItem("nhatrang-local-v2") || "null")?.settings?.rate) || SETTINGS.rate; } catch { return SETTINGS.rate; }
};
const man = (v) => (v / 10000).toLocaleString("ko-KR");
const wonShort = (v) => {
  const w = (v * rate()) / 10000;
  return w < 10000 ? Math.round(w / 1000).toLocaleString("ko-KR") + "천원" : (Math.round(w / 1000) / 10).toLocaleString("ko-KR") + "만원";
};
const priceText = (pr) => {
  if (!pr) return "";
  const [a, b] = pr;
  if (b == null) return `1인 ${man(a)}만동 이상 (약 ${wonShort(a)}~)`;
  if (!a) return `1인 ~${man(b)}만동 (약 ${wonShort(b)} 이하)`;
  return `1인 ${man(a)}~${man(b)}만동 (약 ${wonShort(a)}~${wonShort(b)})`;
};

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
let fType = "";
let fArea = "";
let map = null;
let info = null;
let markers = new Map(); // id -> AdvancedMarkerElement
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
  const shown = PLACES.filter(
    (p) => isBase(p) || ((!fType || (fType === "ours" ? p.ours : typeOf(p) === fType)) && (!fArea || p.area === fArea)),
  );
  const TYPES = ["스파", ...FOOD_ORDER];
  const rank = (p) => (isBase(p) ? 0 : p.ours ? 1 + (TYPES.indexOf(typeOf(p)) + 1) / 100 : p.kind === "스파" ? 2 : 3 + FOOD_ORDER.indexOf(p.cat));
  return shown.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      (AREA_ORDER[a.area] ?? 3) - (AREA_ORDER[b.area] ?? 3) ||
      (a.o || 0) - (b.o || 0),
  );
};

const infoHtml = (p) =>
  `<div class="iw"><b>${p.ours ? "⭐ " : ""}${esc(p.name)}</b>` +
  (p.ours ? `<div class="iw-ours">우리 리스트</div>` : "") +
  (p.rating ? `<div>★ ${esc(p.rating)}${p.kind === "맛집" ? " · " + esc(p.cat) : ""}</div>` : "") +
  (p.price ? `<div>${esc(priceText(p.price))}</div>` : "") +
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

const BASE_ICON = { 공항: "✈", 숙소: "🏨", 관광: "🏖" };
function markerEl(p, n) {
  const el = document.createElement("div");
  if (isBase(p)) {
    el.className = "mk mk-base";
    el.style.background = pinColor(p);
    el.textContent = BASE_ICON[p.kind] || n;
  } else {
    el.className = "mk" + (p.ours ? " mk-ours" : "");
    if (!p.ours) el.style.background = pinColor(p);
    el.textContent = n;
  }
  return el;
}

let clusterer = null;
function drawMarkers(shown) {
  if (!map) return;
  const ids = new Set(shown.map((p) => p.id));
  const clustered = [];
  for (const [id, m] of markers) if (!ids.has(id)) m.map = null;
  shown.forEach((p, i) => {
    if (p.lat == null) return; // 좌표를 아직 못 찾은 곳은 목록에만
    let m = markers.get(p.id);
    if (!m) {
      m = new AdvancedMarkerElement({ position: { lat: p.lat, lng: p.lng }, title: p.name, gmpClickable: true });
      m.addListener("gmp-click", () => openPlace(p, false));
      markers.set(p.id, m);
    }
    m.content = markerEl(p, i + 1);
    m.zIndex = p.kind === "숙소" ? 1000 : isBase(p) ? 900 : p.ours ? 500 - i : 100 - i;
    if (isBase(p)) m.map = map;
    else clustered.push(m);
  });
  // 줌 아웃하면 가까운 핀끼리 묶어서 숫자로 보여 줘요
  if (!clusterer) {
    clusterer = new MarkerClusterer({
      map,
      algorithm: new SuperClusterAlgorithm({ radius: 48, maxZoom: 15 }),
      renderer: {
        render: ({ count, position }) => {
          const el = document.createElement("div");
          el.className = "mk-cl";
          el.textContent = count;
          return new AdvancedMarkerElement({ position, content: el, zIndex: 800 + count });
        },
      },
    });
  }
  clusterer.clearMarkers(true);
  clusterer.addMarkers(clustered);
}

function drawList(shown) {
  const sec = (t, arr) =>
    arr.length
      ? `<li class="ph">${esc(t)}</li>` +
        arr
          .map((p) => {
            const k = shown.indexOf(p) + 1;
            return `<li data-id="${esc(p.id)}"><span class="n${p.ours ? " star" : ""}" style="background:${p.ours ? "#FFC83D" : pinColor(p)}">${k}</span><span><button type="button" class="go" data-id="${esc(p.id)}"><b>${esc(p.name)}</b></button>${p.ours ? `<span class="tag ours">우리 리스트 · ${esc({ 시내: "시내", 해변: "해변", 깜란: "숙소 근처" }[p.area] || "")}</span>` : ""}${p.rating ? `<span class="tag">★ ${esc(p.rating)}</span>` : ""}${p.note ? `<div class="pm">${esc(p.note)}</div>` : ""}${p.kind === "맛집" ? `<div class="pm pr">${p.price ? esc(priceText(p.price)) : "가격대 정보 없음"}</div>` : ""}${p.addr ? `<div class="pm">위치: ${esc(p.addr)}</div>` : ""}${p.lat == null ? `<div class="pm">지도 핀 없음 (구글 지도 링크로 보기)</div>` : ""}</span><a href="${esc(gLink(p))}" target="_blank" rel="noopener">구글 지도</a></li>`;
          })
          .join("")
      : "";
  const AREA_LABEL = { 시내: "시내", 해변: "해변", 깜란: "숙소 근처(깜란)" };
  const groups = [["주요 장소", shown.filter(isBase)]];
  for (const t of ["스파", ...FOOD_ORDER]) {
    const arr = shown.filter((p) => p.ours && typeOf(p) === t);
    if (arr.length) groups.push([`⭐ 우리 리스트 · ${t === "스파" ? "마사지·스파" : t}`, arr]);
  }
  for (const t of ["스파", ...FOOD_ORDER])
    for (const a of ["시내", "해변", "깜란"]) {
      const arr = shown.filter((p) => !p.ours && typeOf(p) === t && p.area === a);
      if (arr.length) groups.push([`${t} · ${AREA_LABEL[a]}`, arr]);
    }
  $("places").innerHTML = groups.map(([t, arr]) => sec(t, arr)).join("");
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
  const syncView = (v) => {
    if (view === v) return;
    view = v;
    $("mView").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.dataset.c === v));
    fitView();
  };
  segInit($("mType"), (b) => {
    fType = b.dataset.v;
    draw();
  });
  segInit($("mArea"), (b) => {
    fArea = b.dataset.v;
    if (fArea === "깜란") syncView("cr");
    else if (fArea === "시내" || fArea === "해변") syncView("city");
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
    ({ AdvancedMarkerElement } = await google.maps.importLibrary("marker"));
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
