# 빈 코트 찾기 (테니스장 실시간 조회)

[![Deployed on Vercel](https://img.shields.io/badge/Live-tennis--court--checker--mauve.vercel.app-2f6f4f?logo=vercel&logoColor=white)](https://tennis-court-checker-mauve.vercel.app/)

**🔗 배포 주소: <https://tennis-court-checker-mauve.vercel.app/>**

용인시립테니스장 / 광주 양벌테니스돔의 빈 코트 현황을 한 페이지에서
조회하는 Next.js 프로젝트입니다.

## 현재 상태

- **용인시립테니스장**: `lib/scrapers/yongin.ts` — 실제로 사이트에 요청해서
  시설별 "접수중 / 접수마감" 상태를 가져오는 1차 구현이 되어 있습니다.
  단, 이건 **월단위 선착순 접수 상태**이지 "몇 시~몇 시가 비어있다"는
  시간대별 정보는 아닙니다. 확인해보니 실제 시간대별 예약 캘린더는
  **휴대폰 본인인증(SMS) 로그인 필수**라 자동화가 불가능하고, 로그인 세션
  쿠키를 재사용하는 방식으로만 접근 가능합니다 (아래 "용인 로그인 세션
  붙이기" 참고). 광주돔과 동일한 날짜×시간대 표 형태로 만들려면 이 세션
  쿠키를 이용해 실제 캘린더 응답 구조를 먼저 확인해야 합니다.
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

즉 지금 배포하면 **UI/UX와 전체 흐름은 바로 확인 가능**하지만, 실제
"빈 코트 여부"가 정확히 나오는 건 용인시(그것도 제한적으로)뿐입니다.

## 다음 단계: 용인 로그인 세션 붙이기

용인시 사이트는 ID/PW가 아니라 **휴대폰 본인인증(SMS)** 로그인이라 로그인
자체는 자동화할 수 없습니다. 대신 이미 로그인된 세션의 쿠키를 재사용하는
방식으로 접근합니다. (세션이 만료되면 다시 로그인해서 쿠키를 갱신해야
해요 — 자동 폴링 금지, 낮은 빈도로만 사용.)

1. 브라우저에서 `https://publicsports.yongin.go.kr` 접속 → 휴대폰
   본인인증으로 로그인
2. 개발자도구(F12) → Network 탭에서 `publicsports.yongin.go.kr`로 가는
   아무 요청이나 클릭 → Request Headers의 `Cookie:` 값 전체를 복사
3. 터미널에서 진단 스크립트 실행 (쿠키는 어디에도 저장되지 않고, 응답
   HTML만 `tmp/`에 저장됩니다 — git에 커밋 안 됨):
   ```bash
   YONGIN_SESSION_COOKIE='복사한 쿠키 값' npm run yongin:inspect
   # 특정 코트만 보고 싶다면: npm run yongin:inspect -- 13432
   ```
4. 출력된 요약(로그인 성공 여부, 발견된 `.do`/AJAX URL 등)이나
   `tmp/yongin-apply-*.html`의 관련 부분(쿠키 값 제외!)을 저에게
   공유해주시면, 그 구조에 맞춰 `lib/scrapers/yongin.ts`에 실제
   날짜×시간대 파싱 로직을 이어서 구현하고 광주돔과 같은 주간 표로
   붙일게요.

목록에 등장하는 용인 테니스장별 `resveId`(1차 확인분, 코트 구성이 매년
바뀔 수 있어 참고용):

| resveId      | 코트                               |
| ------------ | ---------------------------------- |
| 13431~13435  | 기흥 테니스장 7코트 / A / B / D 등 |
| 13439, 13440 | (목록에서 추가 확인 필요)          |
| 13671        | (목록에서 추가 확인 필요)          |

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
