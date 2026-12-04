::lead 멀티플레이 메타버스를 3개월간 혼자 개발해 2023 K-메타버스 경진대회 장려상을 받았습니다. 매치메이킹부터 Linux 전용 서버까지 직접 구축했습니다.

## 실행 모드 분리

::youtube 5xdDs5nPkOY Nomads Planet 시연

클라이언트, 호스트, 서버 실행 모드를 코드 단계에서 분리했습니다. 모드마다 GameManager를 따로 두고, Dedicated Server 빌드는 전처리기로 나눴습니다.

## 매치메이킹

![1인칭 차량 시점의 인게임 화면](/images/nomads_incar.jpg)

Unity Matchmaker로 매칭 요청, 서버 할당, 빈 슬롯 채우기(Backfill)까지 연동했습니다. 취소, 오류, 시간 초과 상황을 하나씩 확인했습니다. 차량 움직임은 조작감을 위해 클라이언트 권한으로 동기화했습니다.

## NPC 교통, 리더보드

NPC 차량이 신호등에 맞춰 차선별로 멈추고, 곡선 도로를 따라 회전합니다. 코인, 실시간 리더보드, 부스터 존은 서버가 관리합니다.

## 멀티 플랫폼

![경진대회 장려상](/images/nomads_awards.jpg)

Addressable로 모바일 초기 용량을 줄였습니다. 영어와 한국어, PC와 모바일 입력을 지원합니다. macOS, Android, iOS 클라이언트와 Linux 서버 환경에서 시연했습니다.
