// 아티팩트 공유 데이터(2026-12-09 기준)에서 옮겨 온 초기 값이에요.

export const CATS = [
  ["식비", "#ff6b4a"], ["카페·간식", "#e0a03a"], ["숙소", "#0b7a86"], ["교통", "#3a6fd8"],
  ["관광·액티비티", "#16a37f"], ["마사지·스파", "#b05cc4"], ["쇼핑", "#d94f8c"], ["항공", "#5b6b8a"], ["기타", "#8a8f86"],
];

export const PAYS = ["현금(동)", "트래블카드", "신용카드", "현금(원)", "기타"];

// rate = 10,000동당 원
export const DEFAULT_SETTINGS = { budget: 2400000, rate: 540, start: "2026-12-11", end: "2026-12-14" };

export const SEED_ITEMS = [
  { id: "home-airport-1211", date: "2026-12-11", title: "집 ↔ 공항 왕복 이동 (예약)", cat: "교통", pay: "기타", cur: "KRW", amt: 200000,
    who: "호빈네·동완네·문현네", memo: "왕복 분담: 호빈네 8만 · 동완네 8만 · 문현네 4만", extra: true, ts: 1796616700000 },
  { id: "cxr-hotel-1211", date: "2026-12-11", title: "공항 → 숙소 이동", cat: "교통", pay: "현금(원)", cur: "KRW", amt: 25000,
    who: "", memo: "", extra: false, ts: 1796774400000 },
  { id: "rent-1213", date: "2026-12-13", title: "렌트 (3일차, 예약)", cat: "교통", pay: "현금(동)", cur: "VND", amt: 2500000,
    who: "", memo: "", extra: false, ts: 1796774401000 },
];

const gm = (cid) => `https://maps.google.com/?cid=${cid}`;

// kind: 공항 | 숙소 | 관광 | 스파, area(스파만): 시내 | 해변 | 깜란
export const PLACES = [
  { id: "cxr", name: "깜라인 국제공항 (CXR)", kind: "공항", lat: 11.998, lng: 109.219, note: "시내까지 약 35km, 차로 40분 안팎", q: "Cam Ranh International Airport" },
  { id: "hotel", name: "멜리아 빈펄 깜란 (숙소)", kind: "숙소", lat: 12.076636, lng: 109.192766,
    note: "깜란 바이자이(롱비치). 공항에서 약 12km, 나트랑 시내까지 차로 약 43분(28km)",
    addr: "Lot D6B2 & D7A1, Zone 2, Cam Ranh Peninsula Tourist Area, Cam Lam, Khanh Hoa", q: "Melia Vinpearl Cam Ranh Beach Resort" },
  { id: "city", name: "쩐푸 해변 (시내 중심)", kind: "관광", lat: 12.2388, lng: 109.1967, note: "해변 산책로와 시내 중심", q: "Tran Phu Beach Nha Trang" },

  // 시내 스파
  { id: "spa-j", name: "제이 스파", kind: "스파", area: "시내", o: 1, lat: 12.239651, lng: 109.1914036, rating: "4.9 (16,697)", note: "리뷰 최다, 핫스톤+아로마 J스페셜", addr: "62 Đống Đa", url: gm("16786970247252171991") },
  { id: "spa-well", name: "웰스파", kind: "스파", area: "시내", o: 2, lat: 12.2395076, lng: 109.1923391, rating: "4.9 (13,925)", note: "카톡 한국어 예약, 짐보관·샤워, 아침 할인", addr: "63 Tô Hiến Thành", url: gm("5702343966136087686") },
  { id: "spa-lounge", name: "라운지 스파", kind: "스파", area: "시내", o: 3, lat: 12.2413642, lng: 109.1916403, rating: "4.9 (7,829)", note: "12월 전원 30%, 오전 9~12시 40% 할인", addr: "73 Võ Trứ", url: gm("2247458360487805024") },
  { id: "spa-mandarin", name: "만다린 스파", kind: "스파", area: "시내", o: 4, lat: 12.2421608, lng: 109.1932956, rating: "4.8 (1,350)", note: "족욕, 짐보관·샤워·사우나, 사전예약 20% 할인", addr: "1A Nguyễn Thiện Thuật", url: gm("11197563841264986337") },
  { id: "spa-orchid", name: "오키드 스파", kind: "스파", area: "시내", o: 5, lat: 12.2434728, lng: 109.1938118, rating: "4.6 (1,343)", note: "여행자거리 로컬 스파, 저렴한 편", addr: "160 Hoàng Hoa Thám", url: gm("10457112980385220862") },
  { id: "spa-sen", name: "센 스파", kind: "스파", area: "시내", o: 6, lat: 12.2683508, lng: 109.1871341, rating: "4.9 (5,041)", note: "시내 외곽, 북서쪽 3km 정원형 대형 스파", addr: "241 Ngô Đến", url: gm("11908128842071734977") },

  // 해변 스파
  { id: "spa-coconut", name: "코코넛 마사지", kind: "스파", area: "해변", o: 1, lat: 12.2480883, lng: 109.195995, rating: "4.7 (2,016)", note: "해변로에서 리뷰가 가장 많은 로컬 마사지숍", addr: "20 Trần Phú (2층)", url: gm("9893993310766686069") },
  { id: "spa-shine", name: "샤인 스파 (쉐라톤)", kind: "스파", area: "해변", o: 2, lat: 12.2463918, lng: 109.1961149, rating: "4.9 (234)", note: "5성 호텔 스파, 가격은 비싼 편", addr: "26-28 Trần Phú (쉐라톤 호텔 내)", url: gm("4896107716337002946") },
  { id: "spa-langsen", name: "랑센 스파", kind: "스파", area: "해변", o: 3, lat: 12.2426748, lng: 109.1966476, rating: "4.7 (343)", note: "해변로 중심, 로컬 스파", addr: "38 Trần Phú", url: gm("4761322681737136252") },
  { id: "spa-cherry", name: "체리스파", kind: "스파", area: "해변", o: 4, lat: 12.2366508, lng: 109.1968028, rating: "4.7 (234)", note: "한국어 간판 스파", addr: "60 Trần Phú", url: gm("13196841179860073184") },
  { id: "spa-komodo", name: "코모도 스파", kind: "스파", area: "해변", o: 5, lat: 12.2309658, lng: 109.1977603, rating: "5.0 (157)", note: "고층 오션뷰 스파", addr: "86A Trần Phú (27층)", url: gm("3000766683076105345") },
  { id: "spa-tuyen", name: "뚜옌 스파", kind: "스파", area: "해변", o: 6, lat: 12.2275408, lng: 109.1988624, rating: "4.9 (151)", note: "해변로 남쪽 끝 소형 로컬 스파", addr: "96B Trần Phú", url: gm("3670029098424648427") },

  // 숙소 근처 스파 (깜란)
  { id: "spa-seoul", name: "서울스파", kind: "스파", area: "깜란", o: 1, lat: 12.0739663, lng: 109.1584565, rating: "5.0 (6,605)", note: "깜란 최다 리뷰, 카톡 예약·픽업", addr: "Đinh Tiên Hoàng, Cam Lâm", url: gm("16150681701198829907") },
  { id: "spa-busan", name: "부산스파", kind: "스파", area: "깜란", o: 2, lat: 12.0767682, lng: 109.1744072, rating: "4.9 (1,395)", note: "숙소에서 가장 가까운 편(약 2km)", addr: "215 Đinh Tiên Hoàng", url: gm("6811580238793258238") },
  { id: "spa-korea", name: "KOREA SPA", kind: "스파", area: "깜란", o: 3, lat: 12.0749629, lng: 109.1656854, rating: "5.0 (1,510)", note: "마사지+네일", addr: "Đinh Tiên Hoàng", url: gm("14097806007450047226") },
  { id: "spa-hermes", name: "헤르메스 스파", kind: "스파", area: "깜란", o: 4, lat: 12.1145138, lng: 109.1895784, rating: "5.0 (1,693)", note: "숙소 북쪽 해안도로변", addr: "KĐT Golden Bay, Nguyễn Tất Thành", url: gm("13329832491062374279") },
];
