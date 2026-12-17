# 방명록 사이트 2차 과제 (web-week14)

## 1. 공개 주소

- GitHub Pages: https://maban23.github.io/web-week14/
- 방명록은 localhost에서 실행한다.

## 2. 실행 방법

1. 이 저장소를 클론하거나 다운로드한다.
2. `config.example.json`을 `config.json`으로 복사한다. (키 값은 이 문서에 적지 않는다.)

   ```
   cp config.example.json config.json
   ```

   (Windows 명령 프롬프트에서는 `copy config.example.json config.json`)
3. `config.json`에 본인 API 정보를 입력한다.
4. 정적 서버를 실행한다.

   ```
   npx serve .
   ```

5. 브라우저에서 `http://localhost:3000`(터미널에 표시된 주소)으로 접속한다. 방명록은 이 주소에서 동작한다.

공개 주소(홈 화면 확인용): https://maban23.github.io/web-week14/

## 3. 기능과 캡처

### 필수 기능

- 반응형 메뉴 (375px에서 접힘)
- 홈: 인사 바꾸기, 다크 모드, 클릭 횟수
- 방명록: 글 저장
- 방명록: 목록 보기 + 새로고침 후에도 유지
- 방명록: 글 수정
- 방명록: 글 삭제

### 캡처

**캡처 1. 다크 모드를 켜고 클릭 횟수가 오른 홈 화면 (Pages 주소 표시)**

![캡처 1: 홈 화면](screenshots/capture1.png)

**캡처 2. 저장한 글과 글 번호 (localhost)**

![캡처 2: 글 저장](screenshots/capture2.png)

**캡처 3. 같은 번호를 수정한 뒤의 목록 (또는 삭제 뒤 같은 번호 조회 결과 `[]`)**

![캡처 3: 수정/삭제 결과](screenshots/capture3.png)

## 4. 코드 설명

### 요청을 보내는 코드

`js/guestbook.js`에서 `fetch`로 서버에 요청을 보낸다.
글 저장(POST), 목록 조회(GET), 수정(PUT), 삭제(DELETE)를 각각 처리한다.
API 주소와 키는 `config.json`에서 읽어온다.

### 응답을 화면에 반영하는 코드

서버에서 받은 응답 데이터를 화면에 표시한다.
목록을 받아오면 글 목록 영역에 번호를 포함해 그려 주고,
수정·삭제 후에는 확인 메시지를 보여 준 뒤 목록을 다시 불러와 화면을 갱신한다.

## 5. 해결한 문제

- `config.json`이 저장소에 올라가지 않도록 `.gitignore`에 추가했다.
- 모바일(375px)에서 메뉴가 제대로 접히지 않던 문제를 수정했다.
- 수정/삭제 후 화면에 확인 메시지와 글 번호가 보이도록 처리했다.
