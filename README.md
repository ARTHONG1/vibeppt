# AI AGENT로 바이브코딩하기

[발표 열기](https://arthong1.github.io/vibeppt/)

슬라이드 마크업은 `index.html`, 디자인은 `styles/deck.css`에 있습니다. `src` 안의 `cover.js`, `galaxy.js`, `comparison.js`는 각 장의 시각화와 실습을 담당합니다. 키보드 이동, 전체 화면, 확대와 빨간 펜은 `presenter.js`에서 관리합니다.

## 로컬 실행

저장소 루트에서 `python -m http.server 8000`을 실행하고 브라우저에서 `http://localhost:8000`을 엽니다. 브라우저가 ES 모듈을 직접 로드합니다.

## 발표 조작

방향키로 장을 이동하고, F로 전체 화면을 전환합니다. P는 빨간 펜, Ctrl+Z는 획 취소, +와 −는 확대와 축소, 0은 원래 크기입니다. T를 누르거나 포인터를 화면 아래로 옮기면 발표 도구가 나타납니다.

GitHub Pages는 `main` 브랜치의 루트에서 배포합니다. `/#2`와 `/#3` 형식의 주소로 원하는 장을 바로 열 수 있습니다.
