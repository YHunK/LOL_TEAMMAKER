# TFT Meta Local (No DB / No Server)

개인용 TFT 메타 조회를 위한 로컬 프로젝트입니다.

## 특징
- DB 없이 `data/*.json` 파일로 데이터 관리
- Playwright로 `https://lolchess.gg/meta` 페이지 데이터를 수집
- 조건부 갱신 스크립트(`MIN_INTERVAL_HOURS`) 제공
- 원자적 저장(`*.tmp -> rename`)으로 파일 손상 위험 완화

## 시작

```bash
cd tft-meta-local
npm install
npx playwright install chromium
npm run init-state
npm run scrape
```

수집 결과:
- `data/meta.latest.json` (최신 데이터)
- `data/meta.history/*.json` (스냅샷)
- `public/meta.json` (프론트에서 직접 사용 가능)
- `data/state.json` (갱신 상태)

## 조건부 갱신

```bash
npm run update
# 또는
MIN_INTERVAL_HOURS=12 npm run update
```

## 주의
- 현재 스크립트는 **프로토타입용 일반 셀렉터**를 사용합니다.
- 페이지 구조가 바뀌면 셀렉터를 업데이트해야 합니다.
- 개인용/비상업적 사용이라도 대상 사이트 정책(robots/약관)을 확인하세요.
