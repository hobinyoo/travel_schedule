# 나트랑 여행 경비

나트랑 여행(2026-12-11 ~ 12-14) 경비 기록 페이지예요. Vite(바닐라 JS)로 만들었고 Vercel에 배포해요.

- 남은 예산(바다 수위), 지출 추가·수정·삭제·되돌리기, 원/동 환산, 예산 외 지출, 결제수단·카테고리별 합계
- 항공편 정보, 환율 계산기
- Google Maps JavaScript API로 띄운 실제 지도: 숙소(멜리아 빈펄 깜란), 깜라인 공항, 쩐푸 해변, 시내·해변·깜란 스파 16곳

## 로컬 실행

```bash
npm install
cp .env.example .env.local   # VITE_GOOGLE_MAPS_API_KEY 채우기
npm run dev
```

## 환경변수

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `VITE_GOOGLE_MAPS_API_KEY` | 예 | Google Maps JavaScript API 키 |
| `VITE_GOOGLE_MAPS_MAP_ID` | 아니요 | 클라우드 지도 스타일 Map ID. 비우면 `DEMO_MAP_ID` |

`VITE_` 변수는 빌드할 때 번들에 들어가서 브라우저에 그대로 보여요. 그래서 Google Cloud 콘솔에서 키에 꼭 제한을 걸어 주세요.

1. API 제한: Maps JavaScript API만 허용
2. 애플리케이션 제한: HTTP 리퍼러에 `https://<프로젝트>.vercel.app/*`, `http://localhost:5173/*` 추가

## Vercel 배포

1. Vercel에서 이 레포를 Import (Framework Preset: Vite, 빌드 `npm run build`, 출력 `dist`는 자동 인식)
2. Settings → Environment Variables에 `VITE_GOOGLE_MAPS_API_KEY` 추가
3. 환경변수를 바꾼 뒤에는 Redeploy 해야 반영돼요

## 데이터 저장

지출과 설정은 브라우저 `localStorage`에 저장돼요(기기별). 처음 열면 아티팩트에 있던 지출 3건과 예산 설정이 들어 있어요. 지도 장소 목록은 `src/data.js`에서 고치면 돼요.
