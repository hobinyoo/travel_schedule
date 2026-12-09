import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./style.css";
import { CATS, PAYS } from "./data.js";
import { SETTINGS, EXPENSES } from "./expenses.js";
import { initMap } from "./map.js";
import { SCHEDULE } from "./schedule.js";

const $=id=>document.getElementById(id);
const setStatus=(t,w)=>{$("status").textContent=t;$("status").classList.toggle("warn",!!w)};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const won=n=>"₩"+Math.round(n).toLocaleString("ko-KR");
const dong=n=>Math.round(n).toLocaleString("ko-KR")+"₫";
const num=s=>{const v=parseFloat(String(s).replace(/[^\d.]/g,""));return isFinite(v)?v:0};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const catColor=c=>(CATS.find(x=>x[0]===c)||CATS[CATS.length-1])[1];

// 지출 기준은 레포의 src/expenses.js (모든 기기 동일). 이 기기에서 추가한 것만 localStorage에 따로 둬요.
const REPO=EXPENSES.map(x=>({...x,repo:true}));
const BASE=JSON.stringify(SETTINGS);
let settings={...SETTINGS}; // rate = KRW per 10,000 VND
let local=[];let items=[];
const LS="nhatrang-expenses-v1",LS2="nhatrang-local-v2";
const sync=()=>{items=[...REPO,...local]};
const saveLocal=()=>{sync();try{localStorage.setItem(LS2,JSON.stringify({base:BASE,settings,local}))}catch(e){setStatus("이 기기에 저장하지 못했어요. 저장 공간을 확인해 주세요.",true)}};
try{const s=JSON.parse(localStorage.getItem(LS2)||"null");if(s){local=Array.isArray(s.local)?s.local.filter(x=>!REPO.some(r=>r.id===x.id)):[];
  // 레포 설정이 바뀌었으면 이 기기에서 바꾼 예산·환율은 버리고 레포 값을 따라가요
  if(s.base===BASE&&s.settings)settings={...settings,...s.settings}}
}catch(e){}
// 예전 버전(기기 전체 저장)에서 이 기기에만 추가했던 지출은 옮겨 와요
try{const o=JSON.parse(localStorage.getItem(LS)||"null");if(o&&Array.isArray(o.items)){
  o.items.filter(x=>x&&x.id&&!REPO.some(r=>r.id===x.id)&&!local.some(l=>l.id===x.id)).forEach(x=>local.push(x));
  localStorage.setItem(LS2,JSON.stringify({base:BASE,settings,local}));localStorage.removeItem(LS)}}catch(e){}
sync();

const krwOf=it=>it.cur==="VND"?it.amt*settings.rate/10000:it.amt;
const toKrw=v=>v*settings.rate/10000, toVnd=k=>k*10000/settings.rate;

// form setup
const fillSel=(el,arr,all)=>{el.innerHTML=(all?`<option value="">${all}</option>`:"")+arr.map(p=>`<option>${esc(p)}</option>`).join("")};
fillSel($("fPay"),PAYS);fillSel($("ePay"),PAYS);fillSel($("qCat"),CATS.map(c=>c[0]),"전체 카테고리");
const chips=(el)=>{el.innerHTML=CATS.map(([c],i)=>`<button type="button" data-v="${esc(c)}" class="${i?"":"on"}">${esc(c)}</button>`).join("");
  el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))})};
chips($("fCat"));chips($("eCat"));
const getChip=el=>el.querySelector(".on")?.dataset.v||"기타";
const setChip=(el,v)=>el.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x.dataset.v===v));
const seg=(el,cb)=>el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));cb()});
const getSeg=el=>el.querySelector(".on")?.dataset.c||"VND";
const setSeg=(el,v)=>el.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x.dataset.c===v));
const showConv=(amtEl,segEl,out)=>{const v=num(amtEl.value);if(!v){out.textContent="";return}
  out.textContent=getSeg(segEl)==="VND"?"≈ "+won(toKrw(v)):"≈ "+dong(toVnd(v))};
const fmtInput=el=>el.addEventListener("input",()=>{const raw=el.value.replace(/[^\d.]/g,"");if(!raw){el.value="";return}const [a,b]=raw.split(".");el.value=Number(a).toLocaleString("ko-KR")+(b!==undefined?"."+b.slice(0,2):"")});
["fAmt","eAmt","cV","cK","sBudget"].forEach(i=>fmtInput($(i)));
$("fAmt").addEventListener("input",()=>showConv($("fAmt"),$("fCur"),$("fConv")));
$("eAmt").addEventListener("input",()=>showConv($("eAmt"),$("eCur"),$("eConv")));
seg($("fCur"),()=>{try{localStorage.setItem(LS+"-cur",getSeg($("fCur")))}catch(e){}showConv($("fAmt"),$("fCur"),$("fConv"))});
seg($("eCur"),()=>showConv($("eAmt"),$("eCur"),$("eConv")));
try{const c=localStorage.getItem(LS+"-cur");if(c)setSeg($("fCur"),c);const p=localStorage.getItem(LS+"-pay");if(p)$("fPay").value=p;const w=localStorage.getItem(LS+"-who");if(w)$("fWho").value=w}catch(e){}
$("fDate").value=today();

// converter
$("cV").addEventListener("input",()=>{const v=num($("cV").value);$("cK").value=v?Math.round(toKrw(v)).toLocaleString("ko-KR"):""});
$("cK").addEventListener("input",()=>{const v=num($("cK").value);$("cV").value=v?Math.round(toVnd(v)).toLocaleString("ko-KR"):""});

// render
// D-day
const ddayEl=$("dday");
const updateDday=()=>{if(!settings.start){ddayEl.hidden=true;return}ddayEl.hidden=false;
  const t=new Date(today()+"T00:00"),s=new Date(settings.start+"T00:00"),e=new Date((settings.end||settings.start)+"T00:00");
  const d=Math.round((s-t)/864e5);
  ddayEl.textContent=d>0?`D-${d}`:t<=e?`여행 ${Math.round((t-s)/864e5)+1}일차`:"여행 끝";};

// 일정
const KIND_ICON={move:"🚐",flight:"✈️",stay:"🏨",golf:"⛳",plan:"📝"};
const renderPlan=()=>{const wk="일월화수목금토",td=today();
  $("plan").innerHTML=SCHEDULE.map((d,i)=>{const dt=new Date(d.date+"T00:00");
    return `<article class="card day-card${d.date===td?" today":""}"><header class="dh"><span class="dn">DAY ${i+1}</span><b>${dt.getMonth()+1}.${dt.getDate()} (${wk[dt.getDay()]})</b><span class="dt">${esc(d.title)}</span>${d.date===td?'<span class="tag">오늘</span>':""}</header>
      <ol class="sch">${d.items.map(it=>{const ex=it.expense&&items.find(x=>x.id===it.expense);
        return `<li class="k-${esc(it.kind)}"><span class="st">${esc(it.time||"")}</span><span class="si" aria-hidden="true">${KIND_ICON[it.kind]||"•"}</span><span class="sb"><b>${esc(it.title)}</b>${it.note?`<small>${esc(it.note)}</small>`:""}${ex?`<small class="sx">${won(krwOf(ex))}${ex.cur==="VND"?" · "+dong(ex.amt):""}${ex.extra?" · 예산 외":""}</small>`:""}</span></li>`}).join("")}</ol></article>`}).join("")};
const render=()=>{
  updateDday();renderPlan();
  const inB=items.filter(i=>!i.extra);const spent=inB.reduce((s,it)=>s+krwOf(it),0), rem=settings.budget-spent;
  const used=settings.budget?spent/settings.budget:0;
  $("remain").textContent=(rem<0?"-":"")+won(Math.abs(rem));
  $("remLbl").textContent=rem<0?"예산 초과":"남은 예산";
  $("pct").textContent=`예산 ${won(settings.budget)} 중 ${Math.round(used*100)}% 사용`;
  $("hero").classList.toggle("over",rem<0);
  $("water").style.height=(rem<0?100:Math.max(8,(1-used)*100))+"px";
  $("sSpent").textContent=won(spent);
  const days=new Set(inB.map(i=>i.date)).size;
  $("sAvg").textContent=won(days?spent/days:0);
  $("sVnd").textContent=dong(Math.max(0,toVnd(rem)));
  if(settings.start&&settings.end){const left=Math.round((new Date(settings.end+"T00:00")-new Date(today()+"T00:00"))/864e5)+1;
    if(left>0&&rem>0)$("sAvg").parentElement.querySelector("span").textContent="하루 쓸 돈",$("sAvg").textContent=won(rem/left);
    else $("sAvg").parentElement.querySelector("span").textContent="하루 평균"}
  const exT=items.filter(i=>i.extra).reduce((s,it)=>s+krwOf(it),0);$("exsum").textContent=exT?`예산 외 지출 ${won(exT)}은 위 합계와 남은 예산에 포함하지 않았어요.`:"";
  $("rateNote").textContent=`현재 환율: 10,000동 = ${settings.rate.toLocaleString("ko-KR")}원 (설정에서 변경)`;
  // cats
  const by={};inB.forEach(it=>by[it.cat]=(by[it.cat]||0)+krwOf(it));
  const max=Math.max(1,...Object.values(by));
  const rows=CATS.map(c=>c[0]).filter(c=>by[c]).sort((a,b)=>by[b]-by[a]);
  $("cats").innerHTML=rows.length?rows.map(c=>`<div class="cat"><span>${esc(c)}</span><div class="bar"><i style="width:${by[c]/max*100}%;background:${catColor(c)}"></i></div><span class="v">${won(by[c])}<small>${Math.round(by[c]/(spent||1)*100)}%</small></span></div>`).join("")
    :`<div class="empty">아직 지출이 없어요. 첫 지출을 추가하면 여기에 카테고리별 합계가 보여요.</div>`;
  // list
  const q=$("q").value.trim().toLowerCase(), qc=$("qCat").value;
  const vis=items.filter(it=>(!qc||it.cat===qc)&&(!q||(it.title+" "+(it.memo||"")+" "+(it.who||"")).toLowerCase().includes(q)))
    .sort((a,b)=>b.date.localeCompare(a.date)||(b.ts||0)-(a.ts||0));
  if(!vis.length){$("list").innerHTML=`<div class="empty">${items.length?"조건에 맞는 내역이 없어요.":"지출을 추가하면 날짜별로 정리돼요."}</div>`;return}
  const groups={};vis.forEach(it=>(groups[it.date]=groups[it.date]||[]).push(it));
  const wk="일월화수목금토";
  $("list").innerHTML=Object.keys(groups).map(d=>{const dt=new Date(d+"T00:00");const tot=groups[d].filter(i=>!i.extra).reduce((s,it)=>s+krwOf(it),0);
    return `<div class="day"><b>${dt.getMonth()+1}월 ${dt.getDate()}일 (${wk[dt.getDay()]})</b><span>${won(tot)}</span></div>`+
    groups[d].map(it=>`<button class="it${it.extra?" ex":""}" data-id="${esc(it.id)}"><span class="dot" style="background:${catColor(it.cat)}">${esc(String(it.cat).slice(0,1))}</span>
      <span><div class="t">${esc(it.title)}${it.extra?'<span class="tag">예산 외</span>':""}${it.repo?"":'<span class="tag local">이 기기에만</span>'}</div><div class="m">${esc(it.cat)} · ${esc(it.pay)}${it.who?" · "+esc(it.who):""}${it.memo?" · "+esc(it.memo):""}</div></span>
      <span class="a">${won(krwOf(it))}${it.cur==="VND"?`<small>${dong(it.amt)}</small>`:""}</span></button>`).join("")}).join("");
};
$("q").addEventListener("input",render);$("qCat").addEventListener("change",render);

// persistence
const putItem=it=>{if(it.repo)return;const i=local.findIndex(x=>x.id===it.id);if(i>=0)local[i]=it;else local.push(it);saveLocal();render()};
const delItem=id=>{local=local.filter(x=>x.id!==id);saveLocal();render()};
const putSettings=()=>{saveLocal();render()};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

// add
$("f").addEventListener("submit",e=>{e.preventDefault();
  const amt=num($("fAmt").value);if(!amt){$("fAmt").focus();return}
  const it={id:newId(),date:$("fDate").value||today(),title:$("fTitle").value.trim(),cat:getChip($("fCat")),pay:$("fPay").value,cur:getSeg($("fCur")),amt,who:$("fWho").value.trim(),memo:$("fMemo").value.trim(),extra:$("fEx").checked,ts:Date.now()};
  try{localStorage.setItem(LS+"-pay",it.pay);localStorage.setItem(LS+"-who",it.who)}catch(e){}
  putItem(it);$("fTitle").value="";$("fAmt").value="";$("fMemo").value="";$("fEx").checked=false;$("fConv").textContent="";
  toast(`${it.title} ${it.cur==="VND"?dong(amt):won(amt)} 추가했어요`,()=>delItem(it.id));
});

// edit
let cur=null;
const open=id=>{$(id).classList.add("open")};const close=id=>$(id).classList.remove("open");
$("list").addEventListener("click",e=>{const b=e.target.closest(".it");if(!b)return;const it=items.find(x=>x.id===b.dataset.id);if(!it)return;
  if(it.repo){toast("공용 기록이라 여기서는 고칠 수 없어요. 채팅으로 말씀해 주세요.");return}cur=it;
  $("eDate").value=it.date;$("ePay").value=it.pay;$("eTitle").value=it.title;$("eAmt").value=it.amt.toLocaleString("ko-KR");setSeg($("eCur"),it.cur);setChip($("eCat"),it.cat);
  $("eWho").value=it.who||"";$("eMemo").value=it.memo||"";$("eEx").checked=!!it.extra;showConv($("eAmt"),$("eCur"),$("eConv"));open("edit");$("eTitle").focus()});
$("ef").addEventListener("submit",e=>{e.preventDefault();if(!cur)return;const amt=num($("eAmt").value);if(!amt)return;
  putItem({...cur,date:$("eDate").value,pay:$("ePay").value,title:$("eTitle").value.trim(),amt,cur:getSeg($("eCur")),cat:getChip($("eCat")),who:$("eWho").value.trim(),memo:$("eMemo").value.trim(),extra:$("eEx").checked});close("edit")});
$("eCancel").onclick=()=>close("edit");
$("eDel").onclick=()=>{if(!cur)return;const old=cur;delItem(old.id);close("edit");toast(`${old.title} 삭제했어요`,()=>putItem(old))};
// settings
$("setBtn").onclick=()=>{$("sBudget").value=settings.budget.toLocaleString("ko-KR");$("sRate").value=settings.rate;$("sStart").value=settings.start||"";$("sEnd").value=settings.end||"";open("setS")};
$("sCancel").onclick=()=>close("setS");
$("sf").addEventListener("submit",e=>{e.preventDefault();const b=num($("sBudget").value),r=num($("sRate").value);if(!b||!r)return;
  settings={budget:b,rate:r,start:$("sStart").value,end:$("sEnd").value};putSettings();close("setS")});
document.querySelectorAll(".sheet").forEach(s=>s.addEventListener("click",e=>{if(e.target===s)s.classList.remove("open")}));
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".sheet.open").forEach(s=>s.classList.remove("open"))});

// toast
let tt=null,undoFn=null;
const toast=(t,fn)=>{$("toastT").textContent=t;undoFn=fn;$("undo").style.display=fn?"":"none";$("toast").style.display="flex";clearTimeout(tt);tt=setTimeout(()=>$("toast").style.display="none",5000)};
$("undo").onclick=()=>{if(undoFn)undoFn();undoFn=null;$("toast").style.display="none"};


// 섹션 탭: 스크롤 위치에 맞춰 활성 탭 표시
const tabLinks=[...document.querySelectorAll("#tabs a")];
// scrollIntoView는 iOS에서 진행 중인 관성 스크롤을 끊어서, 탭 줄만 가로로 옮겨요.
const tabsEl=$("tabs");let curTab="";
const setTab=id=>{if(id===curTab)return;curTab=id;
  tabLinks.forEach(a=>{const on=a.getAttribute("href")==="#"+id;a.classList.toggle("on",on);
    if(on){const left=a.offsetLeft-(tabsEl.clientWidth-a.offsetWidth)/2;tabsEl.scrollTo({left:Math.max(0,left),behavior:"smooth"})}})};
const io=new IntersectionObserver(es=>{es.filter(e=>e.isIntersecting).forEach(e=>setTab(e.target.id))},{rootMargin:"-30% 0px -60% 0px"});
document.querySelectorAll("main .sec").forEach(s=>io.observe(s));

render();
setStatus("이 기기에 저장 중");
initMap();
