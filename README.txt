[GitHub 올리기 주의]
압축을 푼 폴더 안의 내용 전체(파일 + data, icons, lib, mel 폴더)를 PC에서 한꺼번에 끌어다 올리세요.
폴더 구조가 그대로 유지되어야 합니다. 아이패드 파일 선택으로 올리면 폴더가 풀려서 파일이 꼬일 수 있습니다.
올린 뒤 저장소 맨 위에 index.html, sw.js, app.js 가 있고 mel 폴더 안에 melapp.html 이 있는지 확인하세요.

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

[MEL / CDL — v9부터]
- 이 패키지에는 회사 MEL·CDL 자료가 들어 있지 않습니다(GitHub 공개 저장소에 회사 문서가 올라가지 않도록).
- 앱 맨 위 MEL 버튼 → 입력·백업 탭 → "MEL PDF 선택", "CDL PDF 선택"으로 한 번만 불러오면
  그 기기에 저장되고, 운항 정보의 MEL/CDL 칸도 그 자료로 자동 조회됩니다.

[실시간 정보 (게이트·기체 직전 편)]
- AeroDataBox(RapidAPI) 무료 키가 필요합니다: rapidapi.com 에서 "AeroDataBox" 검색 → Basic(무료) 구독 → 키 복사
- 운항 정보 오른쪽 "실시간 정보" 칸에 키를 붙여넣고 저장하면, 인터넷이 될 때 30분마다 다시 찾습니다.
- GATE 칸에 직접 쓰면 "수동"이 되어 자동 찾기가 그 칸을 덮어쓰지 않습니다. 칸을 비우면 다시 자동으로 돌아갑니다.

[v10 추가]
- MEL 앱은 사진 조회(인터넷 없이 글자 읽기) 기능이 있는 버전입니다. mel/ocr 폴더도 꼭 함께 올리세요.
- 공항 기상 ↻: 인터넷이 될 때 NOAA(aviationweather.gov)에서 최신 TAF·METAR를 받습니다.
  접속이 막히면 ATIS 칸 아래 "기상 서버 키"에 CheckWX 무료 키를 넣으면 그 서버로 받습니다.
- ATIS: 디지털 ATIS는 미국 공항만 공개되어 있어, 그 밖의 공항은 최신 METAR로 대신 보여줍니다.


[ATIS 글자 받기 - 선택 사항]
ATIS 칸의 "ATIS 받기"를 누르면 ATIS.guru의 D-ATIS 글자를 가져와 보여줍니다.
ATIS.guru는 다른 사이트에서 직접 읽는 것을 막을 수 있어서, 앱은 공용 중계 서버를 거쳐 받아옵니다.
공용 중계 서버가 느리거나 막히면, 본인 Cloudflare Worker로 중계 주소를 만들어 "ATIS 중계 주소"에 넣으세요.
Cloudflare 대시보드 > Workers > 새 Worker 만들기 > 아래 코드 붙여넣기 > 배포 > 주소(https://이름.계정.workers.dev)를 앱에 저장

export default {
  async fetch(req) {
    const ic = (new URL(req.url).searchParams.get('icao') || '').toUpperCase();
    if (!/^[A-Z]{4}$/.test(ic)) return new Response('icao?', { status: 400 });
    const r = await fetch('https://atis.guru/atis/' + ic, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    return new Response(await r.text(), { status: r.status, headers: {
      'Content-Type': 'text/html; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'max-age=60' } });
  }
};

ATIS.guru 자료는 항공기가 요청한 D-ATIS를 모은 참고용입니다. 운항 판단은 공식 ATIS로 하세요.
