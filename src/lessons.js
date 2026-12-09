// Crop coordinates use the reference artwork's original 1672 × 941 canvas.
const lessons = [
  {
    title: "Gemini Chat vs Work",
    subtitle: "대화하며 해결하기 · 컴퓨터 작업 맡기기",
    layout: "compare",
    cards: [
      { label: "Chat", icon: "chat", title: "대화하며 함께 해결", lines: ["질문 · 설명 · 글쓰기 · 아이디어", "질문과 답변을 주고받으며 결과를 다듬기"], end: "예시 요청: “이 자료를 어떻게 정리하면 좋을까?”", box: [32,166,798,358] },
      { label: "Work", icon: "laptop", title: "목표를 맡기고 작업 진행", lines: ["자료 수집 · 파일 처리 · 결과물 제작", "도구를 활용해 여러 단계를 이어서 수행"], end: "예시 요청: “자료를 정리하고 결과 파일까지 만들어줘.”", box: [844,166,796,358] },
      { icon: "monitor", title: "원격 컴퓨터", lines: ["VM에서 코드 실행 · 파일 처리", "필요한 앱과 브라우저 활용"], box: [29,595,800,240], note: ["VM: 작업이 실행되는 컴퓨터 환경", "Computer Use: 화면의 버튼을 누르고, 입력하고, 페이지를 이동하는 조작 방식"] },
      { icon: "cycle", title: "멀티턴", lead: "실행 → 결과 확인 → 다음 단계", lines: ["AI가 작업 결과를 보고 반복 진행"], box: [844,595,800,240] }
    ],
    divider: "Work의 핵심 키워드",
    takeaway: "Chat도 멀티턴 대화와 도구 사용이 가능합니다.　Work는 여러 단계의 작업 실행에 초점을 둡니다.",
    source: "Work의 공식 명칭: Tasks　 |　 출처: Google Gemini 공식 문서"
  },
  {
    title: "AI에게 열어 주는 범위가 넓어진다",
    subtitle: "기능 사용에서, 내 작업 환경의 실행·제어까지",
    layout: "trio",
    cards: [
      { icon: "spark", title: "Gemini Chat", lead: "준비된 기능 사용", lines: ["첨부·연결 자료 활용", "검색·분석·콘텐츠 생성", "서비스 제공 도구 중심"], end: "제공된 기능 안에서", box: [32,210,509,532] },
      { icon: "laptop", title: "Gemini Work", label: "Task · 작업", lead: "원격 컴퓨터에서 작업", lines: ["원격 컴퓨터(VM) 활용", "멀티턴 실행·확인", "코드 실행·파일 처리"], end: "원격 환경에서 실행", box: [577,210,501,532] },
      { icon: "folder", title: "Antigravity", lead: "내 작업 환경까지 확장", lines: ["허용한 PC 폴더 직접 수정", "터미널 실행·도구 설치", "권한·승인 규칙 직접 설정"], end: "작업 환경과 권한 직접 구성", box: [1115,210,525,532] }
    ],
    takeaway: "작업 범위 · 권한 설정의 폭 · 도구 확장성　 →　 오른쪽으로 갈수록 확장",
    source: "웹 Chat·Work와 Antigravity 로컬 실행 비교 · 실제 범위는 연결·설정·허용한 권한에 따라 달라집니다.　 |　 출처: Google Gemini · Antigravity 공식 문서"
  },
  {
    title: "AI 에이전트는 어떻게 일을 할까?",
    subtitle: "Skill · MCP와 플러그인 · 하네스",
    layout: "trio",
    cards: [
      { label: "01　스킬", icon: "book", title: "Skill", lead: "일하는 방법", intro: "AI의 업무 매뉴얼", lines: ["작업 순서·기준 안내", "참고 자료·템플릿 제공", "필요한 스크립트 포함"], end: "어떻게 일할까?", box: [29,166,507,602] },
      { label: "02", icon: "plug", title: "MCP · 플러그인", lead: "도구와 기능 확장", lines: ["MCP　도구·자료 연결 규격", "플러그인　기능을 묶어 설치하는 확장팩"], end: "무엇을 사용할까?", box: [553,166,544,602] },
      { label: "03　하네스", icon: "harness", title: "Harness", lead: "실행과 관리", intro: "AI의 작업 진행 시스템", lines: ["모델 요청에 따라 도구 실행", "실행 결과를 모델에 전달", "작업 흐름·맥락·승인 관리"], end: "어떻게 실행하고 이어 갈까?", box: [1114,166,531,602] }
    ],
    takeaway: "방법을 알려 주고 · 도구를 연결하고 · 실행을 이어 간다",
    source: "플러그인에는 스킬·MCP 서버 설정 등이 포함될 수 있습니다. (Antigravity 기준)　 |　 출처: Agent Skills · MCP · Google Antigravity 공식 문서"
  },
  {
    title: "피클은 어떻게 일을 대신할까?",
    subtitle: "요청을 이해하고, 브라우저와 전화로 실제 작업을 이어 갑니다.",
    label: "Pickle　/　설명용 시연 화면",
    layout: "pickle",
    cards: [
      { label: "01", title: "앱에서 부탁하기", image: [74,186,319,497], alt: "피클에게 내일 저녁 7시, 2명 예약을 부탁하고 예약 조건을 승인하는 앱 대화", end: "요청·조건 확인·승인", box: [68,138,330,588] },
      { label: "02　요청", title: "원격 브라우저에서 실행", regions: [["예약 정보 입력", [480,428,409,199]], ["피클의 작업", [892,351,229,250]]], image: [470,203,664,445], alt: "식당 예약 예시. 내일 19:00, 2명. 조건 확인, 예약 정보 입력, 전화로 최종 확인", end: "AI 모델이 판단 · 하네스가 실행·확인", detail: "실행 결과를 보고 다음 행동으로", box: [467,141,671,588] },
      { label: "03　실행·확인", title: "전화 확인과 결과 보고", image: [1230,187,401,524], alt: "식당에 전화해 내일 오후 7시 두 분 예약을 확인하고 예약 확인 완료를 보고", end: "결과 보고", box: [1227,140,410,575] }
    ],
    strip: ["Skill 관점: 업무 지침", "MCP·플러그인 관점: 도구·기능 확장", "하네스: 실행·관리"],
    takeaway: "앱을 닫아도, 원격 환경에서 작업이 이어집니다.",
    source: "공식 로고·앱 화면을 참고해 재구성한 작동 예시입니다. Skill·플러그인은 역할 비교입니다.　 |　 자료: Pickle 공식 프레스킷·도움말"
  },
  {
    title: "CLI란? 글자로 명령하는 컴퓨터 사용법",
    subtitle: "CLI = Command Line Interface · 명령줄 인터페이스",
    layout: "shell",
    cards: [
      { label: "① 명령어 입력", title: "바탕화면에서 PowerShell을 연 상태", image: [30,439,734,236], alt: 'Windows PowerShell. PS C:\\Users\\User\\Desktop> mkdir "연습"', end: "mkdir = 폴더를 만들어라　·　연습 = 새 폴더의 이름", box: [14,303,764,485] },
      { label: "② 실행", title: "Enter ↵", box: [790,382,207,270] },
      { label: "③ 결과 확인", title: "바탕화면에 ‘연습’ 폴더 생성", image: [1008,378,642,332], alt: "Windows 바탕화면에 생성된 연습 폴더", box: [998,303,660,487] }
    ],
    intro: "명령어를 입력하고 Enter를 누르면 컴퓨터가 실행합니다.",
    takeaway: "준비: 파일 탐색기에서 바탕화면을 열고 → 주소창에 powershell 입력 → Enter",
    source: "Windows PowerShell 기준 · 설명용 예시 화면　 |　 출처: Microsoft Learn"
  },
  {
    title: "AI Agent, IDE와 CLI의 차이",
    subtitle: "보면서 협업하는 IDE · 명령으로 실행·자동화하는 CLI",
    layout: "interfaces",
    cards: [
      { title: "IDE", label: "통합 개발 환경", lead: "보면서 협업", intro: "파일과 수정 내용을 눈으로 보며 AI와 함께 작업하는 환경", regions: [["파일 목록", [26,343,217,335]], ["변경 내용", [243,343,333,335]], ["AI 대화", [575,343,235,335]]], image: [25,299,787,382], alt: "탐색기 파일 목록, 보고서.md 변경 내용, AI 대화 및 적용 버튼", lines: ["장점　작업 과정과 결과를 시각적으로 확인하고 수정하기 쉽다.", "단점　화면과 부가 기능으로 추가 메모리·실행 자원이 필요할 수 있다."], box: [24,161,793,715] },
      { title: "CLI", label: "명령줄 인터페이스", lead: "실행·반복·자동화", intro: "터미널에서 AI에게 작업을 지시하고 실행하는 환경", image: [883,299,763,382], alt: "문서를 요약해 보고서.md로 저장해 줘. 문서 읽기, 내용 요약, 보고서 저장", lines: ["장점　화면을 띄울 필요가 적고, 반복 작업과 도구 연결을 자동화하기 편하다.", "단점　파일 구조와 변경 내용을 한눈에 파악하기 어려워 초보자에게 낯설다."], box: [883,161,765,715] }
    ],
    source: "실제 성능과 권한은 모델·도구·설정에 따라 달라집니다.　 |　 설명용 예시 화면 · 출처: Gemini CLI · Microsoft 공식 문서"
  },
  {
    title: "안티그래비티 IDE vs CLI",
    subtitle: "보면서 협업하는 IDE · 명령으로 실행·자동화하는 CLI",
    layout: "interfaces",
    cards: [
      { title: "Antigravity IDE", lead: "보면서 협업·검토", intro: "파일과 코드를 보며 AI와 함께 작업하는 개발 프로그램", regions: [["파일 목록", [56,336,204,296]], ["수정 내용", [260,336,287,296]], ["AI 대화", [547,336,257,296]]], image: [55,304,752,331], alt: "class-project 파일 목록, index.html 수정 내용, AI 대화와 적용하기", detail: "시작: 프로그램에서 폴더 열기 → AI에 요청", lines: ["장점　수정 내용을 눈으로 확인하고 직접 고치기 쉽다.", "단점　편집 화면·부가 기능으로 자원 부담이 늘 수 있다."], box: [23,166,806,663] },
      { title: "Antigravity CLI", lead: "실행·반복·자동화", intro: "터미널에서 agy로 시작해 AI에게 작업을 맡기는 도구", regions: [["AI 시작 명령어", [920,345,655,88]], ["실행 확인", [921,435,670,176]]], image: [883,303,736,330], alt: "agy로 시작해 학급 안내 웹페이지를 만들어 줘. 파일 만들기, 코드 작성, 실행 확인", detail: "시작: 터미널에서 agy 실행 → 한국어로 작업 지시", lines: ["장점　반복 실행·스크립트 연동·자동화에 편리하다.", "단점　텍스트 중심이라 처음에는 작업 파악이 낯설 수 있다."], box: [846,166,805,663] }
    ],
    takeaway: "공통: AI가 파일을 읽고 수정하며 도구를 실행합니다.",
    source: "공통 에이전트 기반(하네스)을 공유하며, 세부 기능·설정은 다를 수 있습니다.　 |　 공식 자료 기반 재구성 · antigravity.google · Google Cloud Blog"
  },
  {
    title: "자주 쓰는 명령어",
    label: "GEMINI CLI",
    subtitle: "기본 명령어 5개 · 단축키 2개 · 원격 제어 1개",
    layout: "commands",
    cards: [
      { title: "/init", lead: "프로젝트 지침 만들기", detail: "프로젝트를 분석해 GEMINI.md 생성", box: [25,232,399,297] },
      { title: "/model", lead: "사용할 모델 선택", detail: "작업에 맞는 모델로 변경", box: [437,232,392,297] },
      { title: "/compress", lead: "긴 대화 압축", detail: "대화를 요약해 문맥 사용량 줄이기", box: [843,232,393,297] },
      { title: "/resume", lead: "이전 대화 이어가기", detail: "저장된 대화를 불러와 계속 작업", box: [1250,232,394,297] },
      { title: "/rewind", lead: "이전 단계로 되돌리기", detail: "대화·AI의 파일 편집을 선택해 복원", box: [25,555,399,285] },
      { title: "/remote-control", label: "Antigravity CLI", lead: "다른 기기에서 원격 제어", detail: "휴대폰·웹에서 진행 중인 작업 이어가기", box: [437,555,398,285] },
      { title: "Shift + Tab", lead: "승인 모드 전환", detail: "기본 → 편집 자동 승인 → 계획", box: [846,555,390,285] },
      { title: "Ctrl + Y", lead: "전체 자동 승인 전환", detail: "YOLO 모드 켜기·끄기", box: [1250,555,394,285] }
    ],
    takeaway: "명령어는 입력창에 입력 · 단축키는 키보드로 실행",
    source: "※ 원격 제어 카드는 Antigravity CLI 기준입니다.　 |　 출처: geminicli.com/docs · antigravity.google/docs/remote-control"
  }
];

export default lessons;
