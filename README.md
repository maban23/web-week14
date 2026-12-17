# 방명록 사이트 2차 과제 (web-week14)

## 1. 공개 주소

- GitHub Pages: [https://maban23.github.io/web-week14/](https://maban23.github.io/web-week14/)
- 방명록은 localhost에서 실행한다.

## 2. 실행 방법

1. 이 저장소를 클론하거나 다운로드한다.
2. `config.example.json` 파일을 복사해서 `config.json`을 만든다.
3. `config.json`에 본인 API 정보를 입력한다. 키 값은 공개하지 않는다.
4. 정적 서버를 실행한다.

```bash
npx serve .
```

## 3. 기능과 캡처

### 주요 기능

- 반응형 메뉴 (375px에서 접힘)
- 홈: 인사 바꾸기, 다크 모드, 클릭 횟수
- 방명록: 글 저장
- 방명록: 목록 보기 + 새로고침 후에도 유지
- 방명록: 글 수정
- 방명록: 글 삭제

### 캡처

![캡처1 - 다크모드와 클릭 횟수](screenshots/capture1.png)

![캡처2 - 글 저장과 번호](screenshots/capture2.png)

![캡처3 - 수정 후 목록](screenshots/capture3.png)

## 4. 코드 설명

### 요청을 보내는 코드

`js/guestbook.js`에서 `fetch`를 사용하여 서버에 요청을 보낸다.  
글 저장(POST), 목록 조회(GET), 수정(PUT), 삭제(DELETE) 요청을 각각 처리한다.  
API 주소와 키는 `config.json`에서 읽어온다.

### 응답을 화면에 반영하는 코드

서버에서 받은 응답 데이터를 화면에 표시한다.  
목록을 받아오면 글 목록 영역에 번호를 포함해 렌더링하고,  
수정/삭제 후에는 확인 메시지와 함께 목록을 다시 불러와 화면을 갱신한다.

## 5. 해결한 문제

- config.json이 저장소에 올라가지 않도록 `.gitignore`에 추가했다.
- 모바일(375px)에서 메뉴가 제대로 접히지 않던 문제를 수정했다.
- 수정/삭제 후 화면에 확인 메시지와 글 번호가 보이도록 처리했다.
