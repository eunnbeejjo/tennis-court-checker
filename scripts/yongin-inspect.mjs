// 용인시 공공체육시설 예약 사이트의 "로그인 후" 캘린더 페이지 구조를 확인하기 위한
// 1회성 진단 스크립트입니다. 실제 파싱 로직(lib/scrapers/yongin.ts)을 만들기 전에,
// 로그인된 세션 쿠키로 실제 응답이 어떻게 생겼는지 먼저 눈으로 확인하는 용도입니다.
//
// 사용법:
//   1. 브라우저에서 https://publicsports.yongin.go.kr 로 이동해 휴대폰 본인인증으로 로그인
//   2. 개발자도구(F12) > Network 탭에서 publicsports.yongin.go.kr로 가는 아무 요청이나 클릭
//      > Request Headers에서 "Cookie:" 값 전체를 복사
//   3. 터미널에서:
//        YONGIN_SESSION_COOKIE='복사한 쿠키 값' node scripts/yongin-inspect.mjs [resveId]
//      (resveId 생략 시 기본값 13432 = 기흥 테니스장(D코트))
//
// 결과 HTML은 tmp/ 폴더에 저장되고(커밋 안 됨), 요약 정보가 터미널에 출력됩니다.
// 쿠키 자체는 어디에도 저장하지 않습니다.

import { writeFile, mkdir } from "node:fs/promises";

const cookie = process.env.YONGIN_SESSION_COOKIE;
const resveId = process.argv[2] ?? "13432";

if (!cookie) {
  console.error(
    "YONGIN_SESSION_COOKIE 환경변수가 없어요. 사용법 주석을 참고해주세요."
  );
  process.exit(1);
}

const url = `https://publicsports.yongin.go.kr/publicsports/sports/selectFcltyRceptResveApplyListU.do?key=4292&searchResveId=${resveId}`;

const res = await fetch(url, {
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    Cookie: cookie,
  },
});

const html = await res.text();

await mkdir("tmp", { recursive: true });
const outPath = `tmp/yongin-apply-${resveId}.html`;
await writeFile(outPath, html, "utf-8");

// "잘못된 접근입니다..." 메시지는 encodeURIComponent로 인코딩된 채 내려오므로
// 안내메시지 리다이렉트 페이지의 고정 타이틀로 판별합니다.
const bounced = html.includes("<title>안내메시지");
const ajaxCalls = [...html.matchAll(/\$\.ajax\(\{[^}]*url\s*:\s*["']([^"']+)["']/g)].map(
  (m) => m[1]
);
const doCalls = [...new Set([...html.matchAll(/["']([\w./]+\.do)[^"']*["']/g)].map((m) => m[1]))];

console.log("HTTP status:", res.status);
console.log("응답 길이:", html.length, "chars");
console.log("로그인 튕김(잘못된 접근) 여부:", bounced ? "예 (쿠키가 없거나 만료됨)" : "아니오");
console.log("발견된 $.ajax url:", ajaxCalls);
console.log("발견된 *.do 링크들:", doCalls);
console.log("저장 위치:", outPath);
