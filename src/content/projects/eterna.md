::lead 디스코드형 커뮤니티의 소셜 기능 전체를 6개월간 단독 개발해 소프트런칭 일정에 맞춰 출시했습니다.

## 3계층 구조

![아고라 채널 기록 UI](/images/et_agora2.jpg)

기능을 만들기 전에 구조부터 정했습니다. Tencent IM SDK는 Repository에서만 호출하고, UI는 Service에서만 데이터를 받습니다. State는 로직 없이 데이터만 저장합니다. SDK를 바꾸더라도 Repository만 수정하면 됩니다.

## 아고라 기능

::youtube NqkNEjDdxw0 ETERNA 채널 접속과 삭제 대응

아고라는 디스코드의 서버와 같은 커뮤니티 단위입니다. 생성, 가입, 초대, 채널 관리, 알림, 검색, 권한을 구현했습니다. 가입 신청이 들어오면 관리자에게 실시간 알림이 뜨고, 알림 화면에서 바로 승인할 수 있습니다.

## 음성 입력, 한글 입력

![NPC 대화의 음성 입력 화면](/images/et_dialog3.jpg)

Windows, Android, iOS를 모두 지원하는 음성 인식 도구가 없어 직접 구현했습니다. Windows는 Whisper를, 모바일은 OS 기본 음성 인식을 씁니다. TMP InputField에서 한글 조합 중 글자가 잘리는 문제는 조합 상태를 관리하는 컴포넌트로 해결했습니다.

## 모바일 조작

::youtube CYy0mqAkOOM ETERNA 모바일 이동

이동, 회전, 두 손가락 줌을 Enhanced Input System으로 구현했습니다. 이동하면서 동시에 화면을 돌릴 수 있습니다.

## 네이티브 앱과 Unity 연동

::youtube DW-QP3Gskfw UaaL 양방향 통신

Kotlin Compose 앱 안에 Unity를 라이브러리로 넣고(UaaL), 양쪽이 메시지를 주고받도록 연결했습니다. 3D 캐릭터는 Unity가, 채팅 UI와 메신저는 네이티브 앱이 담당합니다. 앱 전체를 Unity로 만들지 않아도 되는 구조입니다.
