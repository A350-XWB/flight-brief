FLIGHT BRIEF — 아이패드 홈 화면 앱(PWA) 설치 안내

이 폴더 전체를 HTTPS 주소로 올려야 홈 화면 앱이 인터넷 없이 동작합니다.
(파일 앱에서 index.html을 직접 열면 PDF 엔진이 막혀 동작하지 않습니다.)

[올리는 방법 예시 — 둘 중 하나]
1) Cloudflare Pages: dash.cloudflare.com → Workers & Pages → 만들기 → Pages → "Upload assets"
   → 이 폴더(index.html이 들어 있는 폴더)를 끌어다 놓기 → 배포 → https://이름.pages.dev 주소 생성
2) GitHub Pages: 새 저장소에 폴더 내용 전체 업로드 → Settings → Pages → Branch: main / root

[아이패드에 설치]
1) Safari로 위 주소 열기 (처음 한 번은 인터넷 필요 — 이때 모든 파일이 기기에 저장됨)
2) 공유 버튼 → "홈 화면에 추가"
3) 이후에는 비행기 모드에서도 홈 화면 아이콘으로 실행 가능

[업데이트할 때]
파일을 바꿔 올린 뒤 sw.js 첫 줄의 버전(flight-brief-v1)을 v2, v3…로 올리면
다음 실행 때 새 파일로 바뀝니다.

[저장되는 것]
- 마지막으로 연 PDF의 텍스트(“최근 자료 다시 열기”), A 이름, 화면 설정: 이 기기 브라우저에만 저장
- PDF는 어디에도 전송되지 않습니다.
