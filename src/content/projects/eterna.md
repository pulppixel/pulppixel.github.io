::lead 디스코드형 커뮤니티의 소셜 기능 전체를 6개월간 혼자 맡아, 소프트런칭 일정 안에 출시했습니다.

## SDK를 바꿔도 고칠 곳은 한 계층뿐이게 짰습니다

![아고라 채널 기록 UI](/images/et_agora2.jpg)

혼자 맡은 기능이라 구조가 어긋나면 바로잡아 줄 사람이 없었습니다. 그래서 기능보다 구조를 먼저 정했습니다. Tencent IM SDK는 Repository에서만 부르고, UI는 Service의 Observable만 구독하며, State는 로직 없는 저장소로 둡니다.

## 생성부터 권한까지, 아고라 기능을 실시간으로 묶었습니다

::youtube NqkNEjDdxw0 ETERNA 채널 접속과 삭제 대응

생성, 가입, 초대, 채널 관리, 알림, 검색, 권한을 이 구조 안에서 차례로 만들었습니다. 가입 신청은 실시간 알림으로 뜨고, 관리자가 그 화면에서 바로 승인합니다.

## 맞는 도구가 없으면 직접 만들었습니다

![NPC 대화의 음성 입력 화면](/images/et_dialog3.jpg)

Windows, Android, iOS를 한 번에 지원하는 음성 입력이 없어 Windows는 Whisper로, 모바일은 네이티브로 STT를 구현했습니다. 한글 조합이 잘리던 TMP InputField는 조합 상태를 직접 관리하는 컴포넌트로 바꿨습니다.

## 모바일 조작을 하나의 입력 흐름으로 다시 짰습니다

::youtube CYy0mqAkOOM ETERNA 모바일 이동

이동, 회전, 두 손가락 줌, 이동 중 회전이 Enhanced Input System 기반의 한 파이프라인에서 처리됩니다.

## 앱 전체를 Unity로 만들지 않아도 된다는 걸 검증했습니다

::youtube DW-QP3Gskfw UaaL 양방향 통신

Kotlin Compose 앱에 Unity를 라이브러리로 넣고(UaaL) 양쪽에서 메시지를 주고받게 연결했습니다. 3D 캐릭터는 Unity가, 채팅 UI와 메신저는 네이티브가 맡습니다.
