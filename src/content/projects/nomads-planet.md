::lead 매치메이킹부터 Linux Dedicated Server까지 멀티플레이 인프라를 혼자 3개월에 구축해 2023 K-메타버스 경진대회 장려상을 받았습니다.

## 클라이언트, 호스트, 서버를 코드에서부터 나눴습니다

::youtube 5xdDs5nPkOY Nomads Planet 시연

실행 모드를 판별하는 컨트롤러 아래에 Client, Host, Server 싱글톤이 각자의 GameManager를 갖습니다. Dedicated Server 빌드는 전처리기로 분리했습니다.

## Matchmaker 티켓부터 Backfill까지 실패 경우를 하나씩 확인했습니다

![1인칭 차량 시점의 인게임 화면](/images/nomads_incar.jpg)

Unity Matchmaker 티켓 생성부터 Multiplay 서버 할당, 빈자리를 채우는 Backfill까지 취소, 오류, 시간 초과 경우를 하나씩 확인하며 연동했습니다. 차량 움직임은 조작감을 우선해 클라이언트 권한으로 동기화했습니다.

## 도시가 살아 있게 교통과 경쟁을 넣었습니다

신호등 상태에 따라 NPC 차량이 차선별로 멈추고 곡선을 따라 회전합니다. 코인과 실시간 리더보드, 부스터 존은 서버에서 관리하고 동기화합니다.

## 네 플랫폼에서 시연할 수 있게 마감했습니다

![경진대회 장려상](/images/nomads_awards.jpg)

Addressable로 모바일 초기 용량을 줄이고 영어와 한국어를 지원하고 PC와 모바일 입력을 나눴습니다. macOS, Android, iOS, Linux 서버에서 크로스플랫폼 시연을 마쳤습니다.
