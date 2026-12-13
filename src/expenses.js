// ───────── 공용 지출 기록 ─────────
// 모든 기기에서 똑같이 보이는 기준 데이터예요. 채팅으로 지출을 알려 주면 여기에 추가해서 배포해요.
// 필드: id(고유), date(YYYY-MM-DD), title, cat(카테고리), pay(결제수단), cur("VND"|"KRW"), amt(숫자),
//       who(결제한 사람), memo, extra(true면 예산 외 지출, 예산에서 빼지 않음), ts(정렬용 시각)
// 카테고리: 식비, 카페·간식, 숙소, 교통, 관광·액티비티, 마사지·스파, 쇼핑, 항공, 기타
// 결제수단: 현금(동), 트래블카드, 신용카드, 현금(원), 기타

// rate = 10,000동당 원
// 공용 통장 시작 잔액 = budget(2,400,000원). 2026-12-11 ATM에서 20,000,000동을 1,025,362원에 인출(1만동≈513원).
// 2026-12-12 공용 통장에서 840,000원을 16,200,000동으로 환전(1만동≈519원).
// 2026-12-13 마사지 계좌이체 6만원 중 3만원은 아직 미지급(지우에게 줘야 함, 통장에 남아 있음). 남은 통장 차액 7,400원은 클럽 금액으로 처리(사용자 요청).
// 2026-12-13 공용 통장에 600,000원 추가 충전. 충전 후 잔액 약 770,000원(사용자 확인).
export const SETTINGS = { budget: 2400000, rate: 540, start: "2026-12-11", end: "2026-12-14" };

export const EXPENSES = [
  { id: "home-airport-1211", date: "2026-12-11", title: "집 ↔ 공항 왕복 이동 (예약)", cat: "교통", pay: "기타", cur: "KRW", amt: 200000,
    who: "호빈네·동완네·문현네", memo: "왕복 분담: 호빈네 8만 · 동완네 8만 · 문현네 4만", extra: true, ts: 1796616700000 },
  { id: "rent-1211", date: "2026-12-11", title: "공항 렌트 픽업 4시간 (예약)", cat: "교통", pay: "현금(동)", cur: "VND", amt: 2200000,
    who: "", memo: "11:30 깜라인 공항 픽업 · 기사 팁 200,000동 포함 총액", extra: false, ts: 1796774400000 },
  { id: "sen-dep-1211", date: "2026-12-11", title: "센 스파 예약 보증금", cat: "마사지·스파", pay: "기타", cur: "KRW", amt: 83232,
    who: "", memo: "예약 시 먼저 결제", extra: false, ts: 1796774400400 },
  { id: "sen-1211", date: "2026-12-11", title: "센 스파 마사지 × 7명 (현장 결제)", cat: "마사지·스파", pay: "현금(동)", cur: "VND", amt: 3360000,
    who: "", memo: "현장에서 실제 낸 금액 (예약 시 잔액 안내는 3,024,000동)", extra: false, ts: 1796774400500 },
  { id: "anthoi-1211", date: "2026-12-11", title: "점심 · 안토이", cat: "식비", pay: "현금(동)", cur: "VND", amt: 2150000,
    who: "", memo: "", extra: false, ts: 1796774400600 },
  { id: "sen-tip-1211", date: "2026-12-11", title: "센 스파 마사지 팁", cat: "마사지·스파", pay: "현금(동)", cur: "VND", amt: 700000,
    who: "", memo: "", extra: false, ts: 1796774400700 },
  { id: "mart-1211", date: "2026-12-11", title: "장보기 · 박호아싼 마트", cat: "카페·간식", pay: "기타", cur: "KRW", amt: 26000,
    who: "", memo: "토스 카드, 원화 통장에서 출금 (현지 511,300동) · 과자·음료·야쿠르트·소시지·아이스크림", extra: false, ts: 1796774400900 },
  { id: "fruit-1211", date: "2026-12-11", title: "과일", cat: "카페·간식", pay: "현금(동)", cur: "VND", amt: 520000,
    who: "", memo: "", extra: false, ts: 1796774401000 },
  { id: "dinner-1211", date: "2026-12-11", title: "저녁 · 몽억 해산물", cat: "식비", pay: "현금(동)", cur: "VND", amt: 4180000,
    who: "", memo: "소주, 타이거새우 구이·마늘볶음, 가리비 치즈구이, 맛조개 2종, 오징어튀김, 다금바리 찜 1.7kg, 볶음밥, 소고기볶음면, 짜조", extra: false, ts: 1796774401100 },
  { id: "dinner-tip-1211", date: "2026-12-11", title: "저녁 팁", cat: "식비", pay: "현금(동)", cur: "VND", amt: 50000,
    who: "", memo: "몽억 해산물", extra: false, ts: 1796774401200 },
  { id: "extra-food-1212", date: "2026-12-12", title: "따로 먹은 것 (경비 외)", cat: "식비", pay: "현금(동)", cur: "VND", amt: 260000,
    who: "", memo: "공용 경비와 별도, 예산에서 빼지 않음", extra: true, ts: 1796860800000 },
  { id: "coffee-1212", date: "2026-12-12", title: "커피 (경비 외)", cat: "카페·간식", pay: "현금(동)", cur: "VND", amt: 90000,
    who: "", memo: "공용 경비와 별도, 예산에서 빼지 않음", extra: true, ts: 1796860801000 },
  { id: "massage-transfer-1212", date: "2026-12-12", title: "마사지 (계좌이체)", cat: "마사지·스파", pay: "기타", cur: "KRW", amt: 60000,
    who: "", memo: "계좌이체 · 이 중 3만원은 아직 안 줌, 지우에게 통장에서 줘야 함", extra: false, ts: 1796860802000 },
  { id: "massage-cash-1212", date: "2026-12-12", title: "마사지 (현금)", cat: "마사지·스파", pay: "현금(동)", cur: "VND", amt: 3000000,
    who: "", memo: "", extra: false, ts: 1796860802100 },
  { id: "massage-tip-1212", date: "2026-12-12", title: "마사지 팁", cat: "마사지·스파", pay: "현금(동)", cur: "VND", amt: 700000,
    who: "", memo: "", extra: false, ts: 1796860802200 },
  { id: "pizza-1212", date: "2026-12-12", title: "레스토랑 · 피자·맥주", cat: "식비", pay: "기타", cur: "KRW", amt: 207000,
    who: "", memo: "토스 카드 결제", extra: false, ts: 1796860802300 },
  { id: "taxi-1212", date: "2026-12-12", title: "택시", cat: "교통", pay: "현금(동)", cur: "VND", amt: 650000,
    who: "", memo: "", extra: false, ts: 1796860803000 },
  { id: "mok-1212", date: "2026-12-12", title: "저녁 · 목 식당", cat: "식비", pay: "현금(동)", cur: "VND", amt: 3640000,
    who: "", memo: "Mộc Quán · 영수증 2장 중 최종 3,640,000동 (앞 출력본은 3,625,000동)", extra: false, ts: 1796860804000 },
  { id: "club-1212", date: "2026-12-12", title: "클럽", cat: "관광·액티비티", pay: "현금(동)", cur: "VND", amt: 13550000,
    who: "", memo: "현금 · 정확한 금액 몰라서 남은 현금 기준으로 역산(1,500만동보다 적게 나옴)", extra: false, ts: 1796860805000 },
  { id: "club-adj-1212", date: "2026-12-12", title: "클럽 (통장 차액 보정)", cat: "관광·액티비티", pay: "기타", cur: "KRW", amt: 7400,
    who: "", memo: "통장 잔액 맞추기용 · 3만원 이체 반영 후 남은 차액을 클럽으로 처리", extra: false, ts: 1796860803500 },
  { id: "taxi2-1212", date: "2026-12-12", title: "택시 (클럽 이동)", cat: "교통", pay: "현금(동)", cur: "VND", amt: 600000,
    who: "", memo: "약 60만동", extra: false, ts: 1796860806000 },
  { id: "smoothie-1213", date: "2026-12-13", title: "맥주 · 망고 스무디", cat: "카페·간식", pay: "기타", cur: "KRW", amt: 11000,
    who: "", memo: "카드 결제", extra: false, ts: 1796947200000 },
  { id: "card-1213", date: "2026-12-13", title: "룸서비스", cat: "식비", pay: "기타", cur: "VND", amt: 1635000,
    who: "", memo: "카드 결제 · 원화 통장에서 출금(약 83,000~85,000원)", extra: false, ts: 1796947200100 },
  { id: "massage-dep-1213", date: "2026-12-13", title: "마사지 예약금", cat: "마사지·스파", pay: "기타", cur: "KRW", amt: 77780,
    who: "", memo: "공용 통장에서 결제", extra: false, ts: 1796947200200 },
  { id: "coffee-1213", date: "2026-12-13", title: "커피 (개인, 경비 외)", cat: "카페·간식", pay: "기타", cur: "KRW", amt: 23453,
    who: "", memo: "개인적으로 쓴 것 · 공용 통장에 채워 넣을 예정", extra: true, ts: 1796947200300 },
  { id: "rent-1213", date: "2026-12-13", title: "렌트 (3일차, 예약)", cat: "교통", pay: "현금(동)", cur: "VND", amt: 2500000,
    who: "", memo: "", extra: false, ts: 1796774401000 },
];

