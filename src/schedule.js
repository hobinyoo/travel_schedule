// 일자별 일정. kind: move(이동) | flight(비행) | stay(숙소) | golf(골프) | plan(계획)
// expense: 지출 내역 id와 연결하면 금액이 같이 보여요.
export const SCHEDULE = [
  {
    date: "2026-12-11",
    title: "출발 · 나트랑 도착",
    items: [
      { time: "03:30", kind: "move", title: "집 → 인천공항 밴 (예약)", note: "왕복 밴 예약, 세 가족 분담 · 항공편 변경으로 03:30 출발", expense: "home-airport-1211" },
      { time: "07:50", kind: "flight", title: "인천(ICN T1) 출발", note: "비엣젯항공 VJ835 · 기내식 불포함 (06:45에서 변경)" },
      { time: "11:00", kind: "flight", title: "깜라인 공항(CXR T2) 도착", note: "현지 시간 기준" },
      { time: "11:30", kind: "move", title: "공항 렌트 픽업 · 4시간 (예약)", note: "깜라인 공항 도착 후 차량 픽업", expense: "rent-1211" },
      { time: "점심", kind: "plan", title: "점심 · 안토이", note: "시내 03 Ngô Đức Kế, 쌀국수·반쎄오 (숙소에서 차로 약 43분)", expense: "anthoi-1211" },
      { time: "14:00", kind: "plan", title: "센 스파 · 마사지 (7명 예약)", note: "시내 북서쪽 241 Ngô Đến · 현장 3,360,000동 현금", expense: "sen-1211" },
      { time: "15:30", kind: "move", title: "시내 → 호텔 이동", note: "차로 약 43분" },
      { time: "", kind: "stay", title: "멜리아 빈펄 깜란 체크인", note: "깜란 바이자이(롱비치)" },
    ],
  },
  {
    date: "2026-12-12",
    title: "골프 · 담 시장 · 목 식당",
    items: [
      { time: "06:00", kind: "golf", title: "골프 (~13:00쯤)", note: "동완 · 지우 · 정음 · 끝나는 시간은 대략" },
      { time: "오후", kind: "plan", title: "담 시장 구경", note: "기념품·건어물·과일, 목 식당까지 차로 약 5분" },
      { time: "17:00", kind: "plan", title: "저녁 · 목 식당 (예약)", note: "시내 74-76 Hồng Bàng, 해산물", expense: "mok-1212" },
      { time: "저녁", kind: "plan", title: "바 · 셋 중 하나", note: "세일링 클럽 / 스카이라이트 / 파라다이스 클럽, 모두 해변로(쩐푸)" },
    ],
  },
  {
    date: "2026-12-13",
    title: "렌트 · 귀국 출발",
    items: [
      { time: "", kind: "move", title: "렌트 (예약)", note: "3일차 차량 렌트", expense: "rent-1213" },
      { time: "22:45", kind: "flight", title: "깜라인 공항(CXR T2) 출발", note: "비엣젯항공 VJ834 · 기내식 불포함" },
    ],
  },
  {
    date: "2026-12-14",
    title: "인천 도착",
    items: [
      { time: "05:35", kind: "flight", title: "인천(ICN T1) 도착", note: "한국 시간 기준" },
      { time: "06:40", kind: "move", title: "인천공항 → 집 밴 (예약)", note: "왕복 밴 예약 (12/11 지출에 포함)" },
    ],
  },
];
