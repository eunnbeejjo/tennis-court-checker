# 빈 코트 찾기 (테니스장 실시간 조회)

[![Deployed on Vercel](https://img.shields.io/badge/Live-tennis--court--checker--mauve.vercel.app-2f6f4f?logo=vercel&logoColor=white)](https://tennis-court-checker-mauve.vercel.app/)

**🔗 배포 주소: <https://tennis-court-checker-mauve.vercel.app/>**

광주 양벌테니스돔의 빈 코트를 시간대별 코트 번호로 보여주는 Next.js
프로젝트입니다. 아이폰 홈 화면에 추가하면 웹앱으로 쓸 수 있습니다
(Safari → 공유 → 홈 화면에 추가).

## 현재 상태

- **광주 양벌테니스돔**: `lib/scrapers/gwangju.ts` — 캘린더가 실제로 호출하는
  JSON API(`gjcenter.gjcs.or.kr/rest/facilities/place_time_state_list`)를
  직접 불러와서 코트별·시간대별 예약 가능 여부를 그대로 보여줍니다.
  로그인 없이도 조회되는 공개 API입니다. 다만 코트 2~12번의 `place_code`는
  1번 코트(25)에서 순차적으로 추정한 값(25~36)이라 실제와 다를 수 있어요.
  다른 코트 클릭 시 뜨는 `place_code`를 확인해서 필요하면 보정해주세요.
  **개인적으로, 낮은 빈도로 쓰는 용도로만 사용하세요.**
- **성남시립테니스장**: 지원하지 않습니다. 예약 사이트(`res.isdc.co.kr`)의
  WAF가 비정상 접근으로 판단해 계정/세션을 반복 차단해서 안정적인 실시간
  조회가 어렵다고 판단해 제외했습니다.

- **네이버 예약 테니스장** (용인베스트, 파미르, 용인플렉스, 필킨스, 분당테니스클럽): `lib/scrapers/naver.ts` —
  예약 화면이 쓰는 비공식 GraphQL을 사용합니다. 예고 없이 막히거나 바뀔 수
  있어요. 추가하려면 예약 페이지 주소의 `bizes/숫자`를 `lib/venues.ts`에
  넣으면 됩니다.

## 스크래핑 관련 원칙

이 프로젝트는 개인이 낮은 빈도로 직접 사용하는 걸 전제로 만들어졌습니다.
공식 공개 API가 없는 사이트라도 실제 캘린더가 호출하는 내부 API를 직접
불러오는 방식으로 구현했지만, 요청 빈도는 항상 낮게 유지해주세요 (예:
자동 폴링/크론잡으로 몇 초/몇 분 간격 반복 호출 금지). 여러 사람이 함께
쓰는 서비스로 확장할 계획이라면, 그때는 각 사이트에 문의하거나 공식
API 제공 여부를 다시 확인하는 걸 권장합니다.

## 로컬 실행

\`\`\`bash
npm install
npm run dev
\`\`\`

http://localhost:3000 에서 확인.

## GitHub + Vercel 배포

\`\`\`bash

# 1. Git 초기화 & 첫 커밋

git init
git add .
git commit -m "init: 테니스장 빈 코트 조회 프로젝트"

# 2. GitHub 레포 생성 (gh CLI가 있다면)

gh repo create tennis-court-checker --public --source=. --push

# gh CLI가 없다면: github.com에서 새 레포 만든 뒤

git remote add origin <레포 URL>
git branch -M main
git push -u origin main
\`\`\`

이후 [vercel.com](https://vercel.com) → **Add New Project** →
방금 만든 GitHub 레포 선택 → Framework Preset이 Next.js로 자동 인식됨 →
Deploy 누르면 끝입니다. 이후 `main` 브랜치에 push할 때마다 자동
재배포됩니다.
