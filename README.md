# Through Many Eyes · v11

광장에서 출발하는 다섯 이야기와 마을 산책을 담은 정적 웹 프로젝트다. 작업본 v11(3c0c64a)을 기준으로 구성했다.

## 로컬 실행

Node.js 22 이상과 npm이 필요하다. Node.js 24에서 확인했다. 별도로 설치할 패키지는 없다. 압축을 풀고 package.json이 있는 폴더에서 실행한다.

```sh
npm run dev
```

브라우저에서 [마을 열기](http://127.0.0.1:3000/)를 선택한다. 자바스크립트 모듈을 불러오려면 HTTP 서버가 필요하다. 서버는 Ctrl+C로 종료한다.

- Stories A–E에서 이야기를 고르거나 Village walks에서 목적지를 선택한다.
- W와 S 또는 위아래 방향키로 걷고 드래그로 둘러본다. 입구에서 E를 누르거나 화면 버튼을 선택한다.
- [그림책](http://127.0.0.1:3000/illustrations.html)과 [독립 공간](http://127.0.0.1:3000/village.html)도 열 수 있다.

## 배포 파일 미리보기

개발 서버를 종료한 뒤 아래 순서로 실행한다.

```sh
npm run build
npm run preview
```

빌드할 때 JS 파일의 문법을 확인하고 dist 폴더를 새로 생성한다. 미리보기 주소는 개발 서버와 같다. 서버 포트는 PORT 환경 변수로 변경할 수 있다.

## GitHub와 Vercel

1. 압축을 풀고 이 폴더의 내용을 GitHub 저장소에 올린다. 저장소 최상위에 package.json과 vercel.json이 있어야 한다. 숨김 파일인 .gitignore도 포함한다.
2. Vercel에서 Add New → Project를 선택하고 GitHub 저장소를 가져온다.
3. 아래 설정을 확인하고 Deploy를 누른다. 빌드 명령과 출력 폴더는 vercel.json에도 지정했다.

| 항목 | 값 |
| --- | --- |
| Root Directory | 저장소 루트 (.) |
| Framework Preset | Other |
| Build Command | npm run build |
| Output Directory | dist |
| Install Command | 기본값 |
| Node.js | 24.x 권장 |
| 환경 변수 | 필요 없음 |

## 파일 구성

- src/에 편집 가능한 HTML, CSS, JavaScript와 원본 PNG 15개, WebP 8개, favicon.svg가 있다. src/places/의 인물과 장소 파일도 함께 유지한다.
- 각 페이지를 기준으로 상대 경로를 사용한다. 파일명 대소문자와 폴더 구조를 유지한다.
- v11은 시스템 글꼴을 사용해 운영체제에 따라 글자 모양이 조금 다를 수 있다. 별도 폰트나 사운드 파일은 사용하지 않는다. 일부 소품과 그림은 SVG 및 Canvas 코드로 그린다.
- scripts/에 로컬 서버와 빌드 코드가 있다. dist/와 node_modules/는 저장소에 포함하지 않는다.
