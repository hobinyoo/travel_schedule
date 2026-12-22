import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "../style.css";
import "./style.css";
import { TRIP, TODOS, DAYS, PACK, BAN, PORTS, SHIP, FOOD, BOOK } from "./data.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const at = (d) => new Date(d + "T00:00");
const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const daysFrom = (a, b) => Math.round((b - a) / 864e5);
const WK = "일월화수목금토";

// 글씨 크게 보기: 이 기기에 기억하고, 주소 뒤에 ?big 을 붙이면 처음부터 크게 열려요 (부모님께 보내는 링크)
const LS_BIG = "okinawa-cruise-big";
const setBig = (on) => {
  document.documentElement.classList.toggle("lg", on);
  $("bigBtn").setAttribute("aria-pressed", String(on));
  $("bigBtn").textContent = on ? "글씨 보통" : "글씨 크게";
  try { localStorage.setItem(LS_BIG, on ? "1" : ""); } catch { /* 기억만 못 해요 */ }
};
let big = new URLSearchParams(location.search).has("big");
try { big ||= localStorage.getItem(LS_BIG) === "1"; } catch { /* 저장소를 못 쓰면 보통 크기 */ }
setBig(big);
$("bigBtn").addEventListener("click", () => {
  const on = !document.documentElement.classList.contains("lg");
  setBig(on);
  // ?big 링크로 열었어도 보통으로 바꾸면 새로고침 뒤에 그대로 유지
  if (!on && new URLSearchParams(location.search).has("big")) history.replaceState(null, "", location.pathname + location.hash);
});

// 움직임 줄이기를 켠 기기에서는 배를 나하에 세워 둬요
if (matchMedia("(prefers-reduced-motion: reduce)").matches) $("route").pauseAnimations?.();

// 예전 버전이 남긴 체크 기록 지우기
try { localStorage.removeItem("okinawa-cruise-v1"); } catch { /* 없어도 그만 */ }

// D-day
const left = daysFrom(today, at(TRIP.start));
$("dday").textContent = left > 0 ? `D-${left}` : today <= at(TRIP.end) ? `여행 ${1 - left}일차` : "여행 끝";

const item = (title, { note = "", due = "", link } = {}) =>
  `<li><div class="ci"><span><b>${esc(title)}</b>${note ? `<small>${esc(note)}</small>` : ""}</span>${due ? `<em>${esc(due)}</em>` : ""}</div>${link ? `<a href="${esc(link[1])}" target="_blank" rel="noopener">${esc(link[0])}</a>` : ""}</li>`;

$("todo").innerHTML = TODOS.map((t) => item(t.title, t)).join("");
$("pack").innerHTML = PACK.map((s) => `<h3>${esc(s.name)}${s.hint ? `<small>${esc(s.hint)}</small>` : ""}</h3><ul class="items">${s.items.map(([title, note]) => item(title, { note })).join("")}</ul>`).join("");

// 일정: 하루씩 보기. 여행 중에는 오늘이 먼저 열려요.
const ICON = { move: "🚌", flight: "✈️", stay: "🏨", ship: "🛳️", food: "🍽️", see: "📍", warn: "⏰" };
let cur = Math.max(0, DAYS.findIndex((d) => +at(d.date) === +today));
const drawDay = () => {
  $("dayPick").innerHTML = DAYS.map((d, i) => {
    const dt = at(d.date);
    return `<button type="button" data-i="${i}" aria-pressed="${i === cur}"><small>${WK[dt.getDay()]}</small>${dt.getDate()}</button>`;
  }).join("");
  const d = DAYS[cur], dt = at(d.date);
  $("day").innerHTML = `<article class="card day-card"><header class="dh"><span class="dn">DAY ${cur + 1}</span><b>${dt.getMonth() + 1}.${dt.getDate()} (${WK[dt.getDay()]})</b><span class="dt">${esc(d.title)}</span></header>
    <ol class="sch">${d.items.map((it) => `<li class="k-${it.kind}"><span class="st">${esc(it.time)}</span><span class="si" aria-hidden="true">${ICON[it.kind]}</span><span class="sb"><b>${esc(it.title)}</b>${it.note ? `<small>${esc(it.note)}</small>` : ""}</span></li>`).join("")}</ol>
    ${d.port ? `<a class="more" href="#port-${d.port}">셔틀과 갈 만한 곳 보기</a>` : ""}</article>`;
};
$("dayPick").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  cur = Number(b.dataset.i);
  drawDay();
  $("dayPick").children[cur].focus({ preventScroll: true });
});

const row = ([name, note, url]) =>
  `<li>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>` : `<b>${esc(name)}</b>`}<small>${esc(note)}</small></li>`;
const facts = (list) => list.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");

$("ban").innerHTML = BAN.map((x) => `<li>${esc(x)}</li>`).join("");
$("ports").innerHTML = PORTS.map((p) => `<article class="card port" id="port-${p.id}">
  <header><h3>${esc(p.name)}</h3><span class="sub">${esc(p.when)}</span></header>
  <p class="back"><b>${esc(p.back)}</b>까지는 배로 복귀 <span>출항 2시간 전</span></p>
  <p class="state">${esc(p.status)}</p>
  <dl class="facts">${facts(p.facts)}</dl>
  <h4>갈 만한 곳</h4><ul class="rows">${p.spots.map(row).join("")}</ul>
  ${p.skip ? `<p class="sub">${esc(p.skip)}</p>` : ""}</article>`).join("");
$("ship").innerHTML = SHIP.map((s) => `<article class="card"><h3>${esc(s.name)}</h3><ul class="rows">${s.list.map(row).join("")}</ul></article>`).join("");
$("food").innerHTML = FOOD.map((s) => `<h3>${esc(s.name)}</h3><ul class="rows">${s.list.map(row).join("")}</ul>`).join("") + `<p class="sub">연초에는 쉬거나 시간이 바뀔 수 있어요. 가기 전에 지도에서 확인해 주세요.</p>`;
$("book").innerHTML = facts(BOOK);

drawDay();

// 섹션 탭: 스크롤 위치에 맞춰 활성 탭 표시 (탭 줄만 가로로 옮겨요)
const tabs = $("tabs"), links = [...tabs.querySelectorAll("a")];
const io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach((e) => {
  links.forEach((a) => {
    const on = a.getAttribute("href") === "#" + e.target.id;
    a.classList.toggle("on", on);
    if (on) tabs.scrollTo({ left: Math.max(0, a.offsetLeft - (tabs.clientWidth - a.offsetWidth) / 2), behavior: "smooth" });
  });
}), { rootMargin: "-30% 0px -60% 0px" });
document.querySelectorAll("main .sec").forEach((s) => io.observe(s));
