import { TAU, motionPref } from "./environment.js";
const chatButton = document.querySelector("#chat-example");
const chatResult = document.querySelector("#chat-result");
const replies = [
  ["답변 보기", chatResult.textContent],
  [
    "“비율도 보여 줄까?” 묻기",
    "같은 주제끼리 묶고 표가 많은 순서로 정렬해 보세요. 가장 많이 선택된 주제가 먼저 보입니다.",
  ],
  [
    "처음부터 보기",
    "네. 전체 6표 중 웹앱은 3표이므로 50%입니다. 득표수 옆에 비율을 쓰면 비교하기 쉽습니다.",
  ],
];
let reply = 0;
chatButton.onclick = () => {
  reply = (reply + 1) % replies.length;
  [chatButton.textContent, chatResult.textContent] = replies[reply];
};
const votes = ["웹앱", "게임", "웹앱", "시각화", "게임", "웹앱"];
const runWork = document.querySelector("#work-example"),
  workStatus = document.querySelector("#work-status");
const tally = document.querySelector("#vote-tally"),
  csvLink = document.querySelector("#csv-result");
const beat = () =>
  new Promise((resolve) => setTimeout(resolve, motionPref.matches ? 0 : 480));
runWork.onclick = async () => {
  runWork.disabled = true;
  tally.replaceChildren();
  csvLink.hidden = true;
  if (csvLink.hasAttribute("href")) {
    URL.revokeObjectURL(csvLink.href);
    csvLink.removeAttribute("href");
  }
  try {
    workStatus.textContent = "투표 " + votes.length + "개 읽는 중…";
    await beat();
    const counts = new Map();
    for (const topic of votes) counts.set(topic, (counts.get(topic) || 0) + 1);
    const rows = [...counts].sort((a, b) => b[1] - a[1]);
    workStatus.textContent = "주제별 집계 완료 · 합계 확인 중…";
    await beat();
    const sum = rows.reduce((n, row) => n + row[1], 0);
    if (sum !== votes.length) throw new Error("집계 합계를 확인해 주세요.");
    const csv = [["주제", "득표수"], ...rows]
      .map((row) => row.join(","))
      .join("\r\n");
    csvLink.href = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
    );
    for (const [topic, count] of rows) {
      const row = document.createElement("div");
      row.className = "tally-row";
      const name = document.createElement("span"),
        bar = document.createElement("i"),
        value = document.createElement("span");
      name.textContent = topic;
      value.textContent = count + "표";
      bar.style.setProperty("--pct", (count / rows[0][1]) * 100 + "%");
      bar.setAttribute("aria-hidden", "true");
      row.append(name, bar, value);
      tally.append(row);
    }
    workStatus.textContent = sum + "표 확인 · 결과 파일 완성";
    csvLink.hidden = false;
    runWork.textContent = "다시 집계";
  } catch (error) {
    workStatus.textContent = error.message;
  } finally {
    runWork.disabled = false;
  }
};
for (const glyph of document.querySelectorAll(".cmp-icon")) {
  const ctx = glyph.getContext("2d"),
    isWork = glyph.closest(".work");
  const gradient = ctx.createLinearGradient(0, 0, 390, 192);
  gradient.addColorStop(0, "#926756");
  gradient.addColorStop(0.39, "#ffca96");
  gradient.addColorStop(0.67, "#bc8581");
  gradient.addColorStop(1, "#887a9b");
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 1.7;
  for (let j = 0; j < 16; j++) {
    ctx.beginPath();
    for (let i = 0; i <= 150; i++) {
      const t = i / 150,
        phase = t * TAU,
        f = j / 15,
        x = 14 + t * 360;
      const y = isWork
        ? 105 +
          37 * Math.sin(phase - 0.9) * (1 - t) +
          (f - 0.5) * (38 + 68 * t) -
          41 * t
        : 94 + 40 * Math.sin(phase * 1.15 + f * 3) + (f - 0.5) * 53;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
