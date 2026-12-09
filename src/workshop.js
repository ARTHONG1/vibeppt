const byId = (id) => document.getElementById(id);
const write = (id, value) => {
  byId(id).textContent = value;
};

// Each selector is a local, mutually exclusive choice inside one slide.
function choices(attribute, changed) {
  const buttons = [...document.querySelectorAll("[data-" + attribute + "]")];
  function select(button) {
    buttons.forEach((item) =>
      item.setAttribute("aria-pressed", String(item === button)),
    );
    changed(button.dataset[attribute]);
  }
  buttons.forEach((button) =>
    button.addEventListener("click", () => select(button)),
  );
  select(buttons[0]);
}

const scopes = [
  [
    "첨부 자료 · 연결한 서비스",
    "설문 문항을 다듬어 줘.",
    "첨부한 초안에서 모호한 질문을 찾아 고칩니다. 검색·분석·생성에는 서비스가 제공하는 도구를 활용합니다.",
  ],
  [
    "Gemini Tasks · 원격 컴퓨터",
    "응답을 집계해 표로 만들어 줘.",
    "원격 환경에서 파일을 열고 코드를 실행합니다. 집계 합계가 원본과 맞는지 확인한 뒤 결과 파일을 만듭니다.",
  ],
  [
    "Antigravity · 허용한 프로젝트",
    "결과를 우리 반 웹앱에 넣어 줘.",
    "허용한 폴더의 파일을 수정하고 터미널에서 실행해 봅니다. 도구 설치와 명령 실행에는 프로젝트의 권한·승인 설정이 적용됩니다.",
  ],
];
choices("scope", (index) => {
  const [where, task, detail] = scopes[index];
  document.querySelector(".scope-map").dataset.level = index;
  write("scope-location", where);
  write("scope-task", task);
  write("scope-info", detail);
});

const components = [
  [
    "SKILL.md",
    "투표 집계 지침 읽기",
    [
      "응답을 한 표씩 읽는다.",
      "같은 주제를 묶고 득표순으로 정렬한다.",
      "원본 표 수와 집계 합계가 일치하는지 확인한다.",
    ],
    "스킬은 순서와 기준을 알려 줍니다. 참고 자료, 템플릿, 스크립트도 함께 담을 수 있습니다.",
  ],
  [
    "MCP 서버 · 플러그인",
    "필요한 도구 연결하기",
    [
      "MCP 서버가 표를 읽는 도구를 제공합니다.",
      "에이전트가 도구 이름과 입력 형식을 확인합니다.",
      "플러그인은 스킬과 서버 설정 등을 한 묶음으로 배포할 수 있습니다.",
    ],
    "MCP는 도구·자료를 연결하는 규격이고, 플러그인은 기능을 묶는 확장 방식입니다.",
  ],
  [
    "실행 기록",
    "결과를 보고 다음 단계 정하기",
    [
      "모델이 요청한 집계 도구를 허용 범위에서 실행합니다.",
      "원본 6표와 집계 5표의 차이를 모델에 돌려줍니다.",
      "누락된 응답을 다시 읽고 6표가 맞으면 결과를 저장합니다.",
    ],
    "하네스는 도구 실행, 맥락, 승인, 결과 전달을 관리합니다.",
  ],
];
choices("component", (index) => {
  const [file, title, lines, note] = components[index];
  write("engine-file", file);
  write("engine-detail-title", title);
  byId("engine-check").hidden = index !== "2";
  byId("engine-check").disabled = false;
  write("engine-note", note);
  byId("engine-lines").replaceChildren(
    ...lines.map((line, i) => {
      const row = document.createElement("p"),
        number = document.createElement("strong");
      number.textContent = String(i + 1).padStart(2, "0");
      row.append(number, line);
      return row;
    }),
  );
});

byId("engine-check").onclick = () => {
  const votes = ["웹앱", "게임", "웹앱", "시각화", "게임", "웹앱"];
  const counts = new Map();
  for (const topic of votes) counts.set(topic, (counts.get(topic) || 0) + 1);
  const sum = [...counts.values()].reduce((a, b) => a + b, 0);
  write(
    "engine-note",
    [...counts].map(([topic, n]) => topic + " " + n + "표").join(" · ") +
      "　합계 " +
      sum +
      "표. 원본과 일치합니다.",
  );
  byId("engine-check").disabled = true;
};

const time = byId("res-time"),
  people = byId("res-people");
function reserve(step) {
  const details = "내일 " + time.value + " · " + people.value;
  time.disabled = people.disabled = step > 0;
  byId("res-screen").hidden = step === 0;
  if (step === 0) setPhoneClosed(false);
  byId("res-approve").disabled = step > 0;
  byId("res-call").disabled = step !== 1;
  byId("res-reset").disabled = step === 0;
  write(
    "res-web",
    step === 0
      ? "요청이 도착하면 조건을 입력합니다."
      : details + " 입력 완료. 최종 확정은 식당에 전화로 확인합니다.",
  );
  write("res-ticket", ["대기 중", "확인 중", "예약 확인"][step]);
  write(
    "res-report",
    step === 2
      ? details + " 예약 가능. 식당 확인 내용을 앱으로 전달했습니다."
      : step === 1
        ? details + " 조건이 원격 브라우저로 전달됐습니다."
        : "전화 확인 결과가 여기에 표시됩니다.",
  );
}
byId("res-approve").onclick = () => reserve(1);
byId("res-call").onclick = () => reserve(2);
byId("res-reset").onclick = () => reserve(0);
function setPhoneClosed(closed) {
  document.querySelector(".phone").classList.toggle("closed", closed);
  byId("res-screen").setAttribute("aria-pressed", String(closed));
  write("res-screen", closed ? "앱 다시 열기" : "앱 화면 닫기");
}
byId("res-screen").onclick = () =>
  setPhoneClosed(byId("res-screen").getAttribute("aria-pressed") !== "true");

const folders = new Set();
byId("mkdir-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const command = byId("mkdir-command").value.trim();
  const match = /^mkdir\s+(?:"([^"]+)"|([^\s"]+))$/i.exec(command);
  const name = match && (match[1] || match[2]);
  if (
    !name ||
    !name.trim() ||
    name.length > 18 ||
    /[<>:"/\\|?*\x00-\x1f]/.test(name) ||
    /[. ]$/.test(name) ||
    /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(name)
  ) {
    write(
      "mkdir-message",
      '예시: mkdir "연습 자료" · 이 실습에서는 18자 이내의 폴더 이름 하나를 입력하세요.',
    );
    return;
  }
  const key = name.toLocaleLowerCase();
  if (folders.has(key)) {
    write(
      "mkdir-message",
      "같은 이름의 폴더가 있습니다. 다른 이름을 입력해 보세요.",
    );
    return;
  }
  if (folders.size >= 8) {
    write(
      "mkdir-message",
      "실습 폴더 8개를 모두 만들었습니다. 초기화하면 다시 시작할 수 있습니다.",
    );
    return;
  }
  if (!folders.size) byId("folder-list").replaceChildren();
  folders.add(key);
  const item = document.createElement("div");
  item.className = "folder-item";
  item.textContent = name;
  byId("folder-list").append(item);
  write(
    "mkdir-message",
    "가상 바탕 화면에 “" + name + "” 폴더를 만들었습니다.",
  );
});
byId("mkdir-reset").onclick = () => {
  folders.clear();
  byId("folder-list").textContent = "아직 폴더가 없습니다.";
  byId("mkdir-command").value = 'mkdir "연습"';
  write("mkdir-message", "mkdir 뒤에 새 폴더의 이름을 적습니다.");
};

let applied = false;
byId("diff-apply").onclick = () => {
  applied = !applied;
  document.querySelector(".diff-view .minus").hidden = applied;
  document.querySelector(".diff-view .plus").textContent =
    (applied ? "" : "+ ") + "세 모둠 모두 실습을 마쳤다.";
  write(
    "diff-result",
    applied
      ? "보고서.md에 새 문장을 반영했습니다."
      : "수정 전후를 읽고 반영할지 결정합니다.",
  );
  write("diff-apply", applied ? "원문 복원" : "변경 적용");
};
const batch = [
  "A · 제목 바꾸기 완료",
  "B · 계획표 작성 완료",
  "C · 표 집계 완료",
];
byId("batch-run").onclick = () => {
  const node = byId("batch-lines");
  const done = node.dataset.done === "true";
  node.dataset.done = String(!done);
  write("batch-run", done ? "세 파일 요약" : "초기화");
  node.replaceChildren();
  if (done) {
    node.textContent = "모둠 A.txt　모둠 B.txt　모둠 C.txt";
    return;
  }
  batch.forEach((line) => {
    const row = document.createElement("div");
    row.textContent = "✓ " + line;
    node.append(row);
  });
};

const agyPaths = {
  ide: [
    [
      "class-project / Explorer",
      "학급 프로젝트 폴더를 엽니다.\n파일 목록에서 index.html을 선택하세요.",
      "폴더 열기",
    ],
    [
      "class-project / index.html",
      "요청  “우리 반 안내판을 만들어 줘.”\n변경 전  <main></main>",
      "변경 보기",
    ],
    [
      "class-project / 변경 검토",
      "+ <h1>우리 반 안내판</h1>\n+ <p>금요일에는 과학실에서 만나요.</p>",
      "변경 적용",
    ],
    [
      "class-project / index.html",
      "✓ 파일 저장\n✓ 미리보기에서 제목과 안내 문구 확인",
      "다시 실행",
    ],
  ],
  cli: [
    ["PowerShell", "PS C:\\class-project> agy", "agy 시작"],
    ["Antigravity CLI", "› 우리 반 안내판을 만들어 줘.", "요청 실행"],
    ["Antigravity CLI", "✓ index.html 작성\n✓ 안내 문구 추가", "실행 확인"],
    [
      "Antigravity CLI",
      "✓ 페이지 열기\n✓ 제목과 안내 문구 확인 완료",
      "다시 실행",
    ],
  ],
};
let agyMode = "ide",
  agyStep = 0;
function showAgy() {
  const [where, transcript, action] = agyPaths[agyMode][agyStep];
  write("agy-location", where);
  write("agy-transcript", transcript);
  write("agy-step", action);
  const ready = agyStep === 3;
  byId("class-site").classList.toggle("ready", ready);
  write("site-title", ready ? "우리 반 안내판" : "빈 페이지");
  write(
    "site-body",
    ready
      ? "금요일에는 과학실에서 만나요."
      : "변경을 적용하면 안내판이 나타납니다.",
  );
}
choices("agy", (mode) => {
  agyMode = mode;
  agyStep = 0;
  showAgy();
});
byId("agy-step").onclick = () => {
  agyStep = (agyStep + 1) % 4;
  showAgy();
};
byId("agy-reset").onclick = () => {
  agyStep = 0;
  showAgy();
};

const commands = [
  [
    "/init",
    "프로젝트를 분석해 다음 작업에 쓸 GEMINI.md 지침을 준비합니다.",
    [
      "프로젝트 읽기 → GEMINI.md 생성\n지침 예시: 한국어로 답하고 변경 결과를 확인한다.",
    ],
  ],
  [
    "/model",
    "작업에 쓸 모델의 설정을 확인하거나 선택합니다.",
    ["모델 선택 화면 열기\n사용 가능한 모델은 계정과 설정에 따라 다릅니다."],
  ],
  [
    "/compress",
    "긴 대화 내용을 요약해 이후 작업에 쓸 문맥을 줄입니다.",
    [
      "이전 대화 → 목표·결정·남은 일로 요약\n다음 요청은 압축된 문맥을 이어받습니다.",
    ],
  ],
  [
    "/resume",
    "저장된 대화 목록에서 이어 갈 세션을 선택합니다.",
    ["이전 세션: 학급 안내판 만들기\n선택 → 마지막 요청부터 대화 재개"],
  ],
  [
    "/rewind",
    "이전 대화 지점을 골라 대화, 파일 변경 또는 둘 다 복원할 수 있습니다.",
    ["시점 선택 → 복원 범위 선택\n예시: 제목 변경 전의 파일로 복원"],
  ],
  [
    "Shift + Tab",
    "승인 모드를 순환합니다. 다시 눌러 각 모드를 확인하세요.",
    [
      "편집 자동 승인 · 파일 편집을 자동 승인",
      "계획 · 읽기 전용으로 계획 작성",
      "기본 · 필요한 작업마다 승인 요청",
    ],
  ],
  [
    "Ctrl + Y",
    "도구 호출 자동 승인(YOLO) 모드를 전환합니다.",
    ["YOLO 켜짐 · 도구 호출 자동 승인", "YOLO 꺼짐 · 이전 승인 방식으로 복귀"],
  ],
  [
    "/remote-control",
    "실행 중인 Antigravity CLI 세션을 다른 기기에서 이어 가는 연결을 엽니다.",
    [
      "현재 agy 세션 → 원격 연결 준비\n연결된 기기에서 같은 세션을 이어 갑니다.",
    ],
  ],
];
let commandIndex = 0,
  runIndex = 0;
choices("cmd", (id) => {
  commandIndex = Number(id);
  runIndex = 0;
  const [command, help] = commands[id];
  write(
    "cmd-product",
    id === "7" ? "Antigravity CLI · 모의 세션" : "Gemini CLI · 모의 세션",
  );
  write("cmd-name", command);
  write("cmd-help", help);
  write("cmd-output", "실행 전");
  write("cmd-run", "예시 실행");
});
byId("cmd-run").onclick = () => {
  const results = commands[commandIndex][2];
  write("cmd-output", results[runIndex % results.length]);
  runIndex++;
  write("cmd-run", results.length > 1 ? "한 번 더 누르기" : "다시 실행");
};
